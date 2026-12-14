# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): cf09ab8725b4d272c3fc95b57979a617252a472d65b56afdc5712b0752fd118a
"""Datenmodell, Empfang, Zwischenspeicher und Ereignisse des Ecowitt Managers.

Zwei Datenquellen:
* ``webhook``: Der Manager empfängt die Daten des Gateways selbst (Ecowitt-Protokoll, „Customized“ im
  Gateway) und legt alle Sensoren selbst an.
* ``ecowitt``: Der Manager liest die Entitäten der offiziellen Ecowitt-Integration mit. Am Gateway muss
  nichts geändert werden, Sensoren legt er dann nur für die Übersicht an.
"""
from __future__ import annotations

import hashlib
import logging
import time
from collections import deque
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any

from aiohttp import web

from homeassistant.components import webhook
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import STATE_OFF, STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import catalog
from .catalog import DEVICE_TYPES, OUTDOOR_MODELS, battery_info, canonical, describe, slot_channel, slot_type
from .const import (
    CONF_BATTERY_CRITICAL,
    CONF_BATTERY_LOW,
    CONF_ECOWITT_ENTRY,
    CONF_EVENTS_ENABLED,
    CONF_OFFLINE_DELAY,
    CONF_SOURCE,
    CONF_UNKNOWN_SENSORS,
    CONF_WEBHOOK_ID,
    DEFAULT_BATTERY_CRITICAL,
    DEFAULT_BATTERY_LOW,
    DEFAULT_EVENTS_ENABLED,
    DEFAULT_OFFLINE_DELAY,
    DEFAULT_UNKNOWN_SENSORS,
    DOMAIN,
    ECOWITT_DOMAIN,
    EVENT_LOG_SIZE,
    EXPERIMENTAL_FEATURES,
    FLUSH_DELAY,
    SOURCE_ECOWITT,
    SOURCE_WEBHOOK,
    STORE_SAVE_DELAY,
    STORE_VERSION,
    TICK_SECONDS,
    VERSION,
)
from .parser import convert, extract_station
from .update_check import UpdateChecker

_LOGGER = logging.getLogger(__name__)

SIGNAL_UPDATE = f"{DOMAIN}_update_{{}}"        # entry_id: neue Werte
SIGNAL_NEW_KEYS = f"{DOMAIN}_new_keys_{{}}"    # entry_id: neue Schlüssel (Entitäten anlegen)

# Werte, die die offizielle Integration umrechnet und die für die Logik zurückgerechnet werden
_CORE_PERCENT_LEVEL = ("wh57batt", "co2_batt")
_RAIN_RATE_KEYS = ("rrain_piezomm", "rainratemm")


def station_id(key: str) -> str:
    """Kurze, nicht umkehrbare Kennung der Station für Karte, Diagnose und Ereignisse."""
    return hashlib.sha256(key.encode("utf-8")).hexdigest()[:10]


def _float(v: Any) -> float | None:
    try:
        return None if v is None else float(v)
    except (TypeError, ValueError):
        return None


class EcowittManager:
    """Ein Manager je Config Entry."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.source: str = entry.data.get(CONF_SOURCE, SOURCE_WEBHOOK)
        self.closing = False
        self._listeners: list[Callable[[], None]] = []
        self._flush_unsub: CALLBACK_TYPE | None = None
        self._unsubs: list[CALLBACK_TYPE] = []
        self._store: Store = Store(hass, STORE_VERSION, f"{DOMAIN}.{entry.entry_id}")
        # Stationen: key -> Angaben; Werte und Zeitpunkte je Schlüssel
        self.stations: dict[str, dict[str, Any]] = {}
        self.values: dict[str, dict[str, Any]] = {}
        self.seen: dict[str, dict[str, float]] = {}
        self.known_keys: dict[str, set[str]] = {}       # aus dem Speicher und neu gesehen
        self.known_slots: dict[str, set[str]] = {}
        self.unknown_keys: dict[str, set[str]] = {}
        self.created: set[tuple[str, str]] = set()       # (station, key) mit Entität (webhook)
        self.posts = 0
        self.last_post: float | None = None
        self.last_error: str | None = None
        # Zustände für Ereignisse
        self._status: dict[tuple[str, str], str] = {}
        self._battery_level: dict[tuple[str, str], str] = {}
        self._raining: dict[str, bool] = {}
        self._lightning: dict[str, tuple[Any, Any]] = {}
        self.events: deque[dict[str, Any]] = deque(maxlen=EVENT_LOG_SIZE)
        # Quelle „ecowitt“: entity_id -> (station, key)
        self._core_entities: dict[str, tuple[str, str]] = {}
        self._entity_ids: dict[tuple[str, str], str] = {}
        self.update = UpdateChecker(hass, self.async_schedule_flush)
        self.started = time.time()

    # ------------------------------------------------------------------ Optionen
    def opt(self, key: str, default: Any) -> Any:
        if key in self.entry.options:
            return self.entry.options[key]
        return self.entry.data.get(key, default)

    @property
    def battery_low(self) -> int:
        return int(self.opt(CONF_BATTERY_LOW, DEFAULT_BATTERY_LOW))

    @property
    def battery_critical(self) -> int:
        return min(int(self.opt(CONF_BATTERY_CRITICAL, DEFAULT_BATTERY_CRITICAL)), self.battery_low)

    @property
    def offline_delay(self) -> int:
        return int(self.opt(CONF_OFFLINE_DELAY, DEFAULT_OFFLINE_DELAY))

    @property
    def events_enabled(self) -> bool:
        return bool(self.opt(CONF_EVENTS_ENABLED, DEFAULT_EVENTS_ENABLED))

    @property
    def unknown_sensors(self) -> bool:
        return bool(self.opt(CONF_UNKNOWN_SENSORS, DEFAULT_UNKNOWN_SENSORS))

    # ------------------------------------------------------------------ Start und Ende
    async def async_setup(self) -> None:
        stored = await self._store.async_load() or {}
        for skey, st in (stored.get("stations") or {}).items():
            self.stations[skey] = dict(st.get("info") or {})
            self.stations[skey].pop("last_seen", None)
            self.known_keys[skey] = set(st.get("keys") or [])
            self.known_slots[skey] = set(st.get("slots") or [])
            self.values.setdefault(skey, {})
            self.seen.setdefault(skey, {})
        for ev in (stored.get("events") or [])[-EVENT_LOG_SIZE:]:
            self.events.append(ev)

        if self.source == SOURCE_WEBHOOK:
            webhook.async_register(
                self.hass, DOMAIN, "Ecowitt Manager", self.entry.data[CONF_WEBHOOK_ID], self._async_handle_webhook,
                local_only=True,
            )
        else:
            self._scan_core()
            self._unsubs.append(
                self.hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, self._registry_updated)
            )
        self._unsubs.append(
            async_track_time_interval(self.hass, self._tick, timedelta(seconds=TICK_SECONDS))
        )
        self.update.async_start(self.entry)

    async def async_shutdown(self) -> None:
        self.closing = True
        if self.source == SOURCE_WEBHOOK:
            webhook.async_unregister(self.hass, self.entry.data[CONF_WEBHOOK_ID])
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._flush_unsub:
            self._flush_unsub()
            self._flush_unsub = None
        for cb in list(self._listeners):
            cb()
        await self._store.async_save(self._store_data())

    def _store_data(self) -> dict[str, Any]:
        return {
            "stations": {
                skey: {
                    "info": {k: v for k, v in info.items() if k != "last_seen"},
                    "keys": sorted(self.known_keys.get(skey, set())),
                    "slots": sorted(self.known_slots.get(skey, set())),
                }
                for skey, info in self.stations.items()
            },
            "events": list(self.events),
        }

    @callback
    def _save(self) -> None:
        self._store.async_delay_save(self._store_data, STORE_SAVE_DELAY)

    # ------------------------------------------------------------------ Empfang (webhook)
    async def _async_handle_webhook(self, hass: HomeAssistant, webhook_id: str, request: web.Request) -> web.Response:
        if request.method != "POST":
            return web.Response(status=405)
        try:
            data = await request.post()
            raw = {k: data.get(k) for k in data.keys()}
            if not raw.get("PASSKEY"):
                self.last_error = "no_passkey"
                self.async_schedule_flush()
                return web.Response(status=400, text="missing PASSKEY")
            self.async_process(raw)
        except Exception:  # noqa: BLE001 - ein fehlerhafter Datensatz darf den Empfang nie beenden
            _LOGGER.exception("Ecowitt-Daten konnten nicht verarbeitet werden")
            self.last_error = "parse_error"
            self.async_schedule_flush()
            return web.Response(status=500)
        return web.Response(text="OK")

    @callback
    def async_process(self, raw: dict[str, Any]) -> None:
        """Einen Datensatz des Gateways verarbeiten (auch für Tests)."""
        info = extract_station(raw)
        skey = info.pop("key")
        now = time.time()
        values = convert(raw)
        station = self.stations.setdefault(skey, {})
        station.update({k: v for k, v in info.items() if v not in (None, {}, "")})
        station["last_seen"] = now
        station.setdefault("first_seen", now)
        self.posts += 1
        self.last_post = now
        self.last_error = None
        vals = self.values.setdefault(skey, {})
        seen = self.seen.setdefault(skey, {})
        known = self.known_keys.setdefault(skey, set())
        new_keys: list[str] = []
        unknown = self.unknown_keys.setdefault(skey, set())
        for key, value in values.items():
            vals[key] = value
            seen[key] = now
            desc = describe(key)
            if desc is None:
                unknown.add(key)
                if not self.unknown_sensors:
                    continue
            if key not in known:
                known.add(key)
                self._save()
            if (skey, key) not in self.created:
                new_keys.append(key)
        self._after_values(skey, now)
        if new_keys:
            async_dispatcher_send(self.hass, SIGNAL_NEW_KEYS.format(self.entry.entry_id), skey, new_keys)
        async_dispatcher_send(self.hass, SIGNAL_UPDATE.format(self.entry.entry_id), skey)
        self.async_schedule_flush()

    def pending_entities(self) -> list[tuple[str, str]]:
        """Schlüssel aus dem Speicher, für die beim Start sofort Entitäten angelegt werden."""
        out = []
        for skey, keys in self.known_keys.items():
            for key in keys:
                if describe(key) is None and not self.unknown_sensors:
                    continue
                out.append((skey, key))
        return out

    def key_available(self, skey: str, key: str) -> bool:
        ts = self.seen.get(skey, {}).get(key)
        return ts is not None and time.time() - ts <= self.offline_delay

    # ------------------------------------------------------------------ Quelle „ecowitt“
    def core_entry(self) -> ConfigEntry | None:
        return self.hass.config_entries.async_get_entry(self.entry.data.get(CONF_ECOWITT_ENTRY, ""))

    @callback
    def _registry_updated(self, event: Event) -> None:
        eid = event.data.get("entity_id", "")
        if eid in self._core_entities or eid.startswith(("sensor.", "binary_sensor.")):
            ent = er.async_get(self.hass).async_get(eid)
            if eid in self._core_entities or (ent is not None and ent.platform == ECOWITT_DOMAIN):
                self._scan_core()

    @callback
    def _scan_core(self) -> None:
        core = self.core_entry()
        ent_reg = er.async_get(self.hass)
        dev_reg = dr.async_get(self.hass)
        mapping: dict[str, tuple[str, str]] = {}
        if core is not None:
            for ent in er.async_entries_for_config_entry(ent_reg, core.entry_id):
                uid = str(ent.unique_id or "")
                if "-" not in uid:
                    continue
                skey, raw_key = uid.split("-", 1)
                mapping[ent.entity_id] = (skey, canonical(raw_key))
                if skey not in self.stations:
                    self.stations[skey] = {}
                if ent.device_id and "model" not in self.stations[skey]:
                    dev = dev_reg.async_get(ent.device_id)
                    if dev is not None:
                        self.stations[skey]["model"] = dev.model or "Ecowitt"
                        if dev.sw_version:
                            self.stations[skey]["sensor_firmware"] = {"ws90": dev.sw_version}
        self._core_entities = mapping
        self._entity_ids = {v: k for k, v in mapping.items()}
        for unsub in getattr(self, "_core_unsubs", []):
            unsub()
        self._core_unsubs = []
        if mapping:
            self._core_unsubs.append(
                async_track_state_change_event(self.hass, list(mapping), self._core_state_changed)
            )
        for eid in mapping:
            self._read_core_state(eid)
        for skey in self.values:
            self._after_values(skey, time.time(), initial=True)
        self.async_schedule_flush()

    def _read_core_state(self, eid: str) -> None:
        skey, key = self._core_entities[eid]
        state = self.hass.states.get(eid)
        vals = self.values.setdefault(skey, {})
        seen = self.seen.setdefault(skey, {})
        self.known_keys.setdefault(skey, set()).add(key)
        if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            vals.setdefault(key, None)
            return
        vals[key] = self._core_value(key, state.state)
        reported = getattr(state, "last_reported", None) or state.last_updated
        seen[key] = reported.timestamp()
        st = self.stations.setdefault(skey, {})
        st["last_seen"] = max(st.get("last_seen") or 0, seen[key])

    @staticmethod
    def _core_value(key: str, state: str) -> Any:
        if state == STATE_ON:
            return 1
        if state == STATE_OFF:
            return 0
        num = _float(state)
        if num is None:
            return state
        if key in _CORE_PERCENT_LEVEL or key.startswith(("pm25batt", "leakbatt")):
            return int(round(num / 20))   # die offizielle Integration zeigt Stufe × 20 %
        return num

    @callback
    def _core_state_changed(self, event: Event) -> None:
        eid = event.data["entity_id"]
        if eid not in self._core_entities:
            return
        self._read_core_state(eid)
        skey = self._core_entities[eid][0]
        self._after_values(skey, time.time())
        self.async_schedule_flush()

    # ------------------------------------------------------------------ Geräte
    def slots(self, skey: str) -> dict[str, list[str]]:
        """Gerät -> Schlüssel einer Station."""
        out: dict[str, list[str]] = {"gateway": []}
        for key in sorted(self.known_keys.get(skey, set()) | set(self.values.get(skey, {}))):
            desc = describe(key)
            slot = desc.slot if desc else "gateway"
            out.setdefault(slot, []).append(key)
        return out

    def outdoor_model(self, skey: str) -> str:
        keys = self.known_keys.get(skey, set()) | set(self.values.get(skey, {}))
        for key, model in OUTDOOR_MODELS:
            if key in keys:
                return model
        return DEVICE_TYPES["outdoor"][0]

    def slot_model(self, skey: str, slot: str) -> str:
        typ = slot_type(slot)
        if typ == "gateway":
            return str(self.stations.get(skey, {}).get("model") or "Gateway")
        if typ == "outdoor":
            return self.outdoor_model(skey)
        if typ == "rain":
            keys = self.known_keys.get(skey, set())
            return "WN20" if "wn20batt" in keys else "WH40"
        return DEVICE_TYPES.get(typ, DEVICE_TYPES["unknown"])[0]

    def slot_name(self, skey: str, slot: str) -> str:
        """Name für Ereignisse und Attribute (in der Karte übersetzt die Karte selbst)."""
        dev = self.ha_device(skey, slot)
        if dev is not None:
            return dev.name_by_user or dev.name or slot
        model = self.slot_model(skey, slot)
        ch = slot_channel(slot)
        return f"{model} CH{ch}" if ch else model

    def ha_device(self, skey: str, slot: str) -> dr.DeviceEntry | None:
        dev_reg = dr.async_get(self.hass)
        if self.source == SOURCE_WEBHOOK:
            ident = skey if slot == "gateway" else f"{skey}_{slot}"
            return dev_reg.async_get_device(identifiers={(DOMAIN, ident)})
        if slot == "gateway":
            return dev_reg.async_get_device(identifiers={(ECOWITT_DOMAIN, skey)})
        return None

    def slot_last_seen(self, skey: str, slot: str, keys: list[str]) -> float | None:
        if slot == "gateway":
            return self.stations.get(skey, {}).get("last_seen")
        seen = self.seen.get(skey, {})
        stamps = [seen[k] for k in keys if k in seen and not (describe(k) and describe(k).derived)]
        return max(stamps) if stamps else None

    def slot_status(self, last_seen: float | None) -> str:
        if last_seen is None:
            return "unknown"
        return "online" if time.time() - last_seen <= self.offline_delay else "offline"

    def slot_battery(self, skey: str, keys: list[str]) -> dict[str, Any] | None:
        vals = self.values.get(skey, {})
        for key in keys:
            if not catalog.is_battery_key(key):
                continue
            info = battery_info(key, vals.get(key))
            if info is None:
                continue
            pct = info.get("percent")
            if info["kind"] == "binary":
                level = "low" if info["low"] else "ok"
            elif pct is not None and pct <= self.battery_critical:
                level = "critical"
            elif (pct is not None and pct <= self.battery_low) or info.get("low"):
                level = "low"
            else:
                level = "ok"
            return {**info, "key": key, "level": level, "estimated": info["kind"] == "voltage"}
        return None

    # ------------------------------------------------------------------ Logik nach neuen Werten
    @callback
    def _after_values(self, skey: str, now: float, initial: bool = False) -> None:
        vals = self.values.get(skey, {})
        slots = self.slots(skey)
        known_slots = self.known_slots.setdefault(skey, set())
        baseline = initial or now - self.started < 5
        for slot, keys in slots.items():
            if slot not in known_slots and any(vals.get(k) is not None for k in keys):
                known_slots.add(slot)
                self._save()
                if not baseline and self.stations.get(skey, {}).get("first_seen", now) < now - 1:
                    self._fire("device_joined", skey, slot)
            bat = self.slot_battery(skey, keys)
            if bat is not None:
                prev = self._battery_level.get((skey, slot))
                self._battery_level[(skey, slot)] = bat["level"]
                if prev == "ok" and bat["level"] in ("low", "critical"):
                    self._fire("battery_low", skey, slot, {"level": bat["level"], "percent": bat.get("percent")})
        self._check_status(skey)
        # Regen
        rate = max((_float(vals.get(k)) or 0.0) for k in _RAIN_RATE_KEYS)
        raining = bool(rate > 0 or vals.get("srain_piezo") == 1)
        if any(k in vals for k in (*_RAIN_RATE_KEYS, "srain_piezo")):
            prev = self._raining.get(skey)
            self._raining[skey] = raining
            if prev is not None and prev != raining:
                self._fire("rain_started" if raining else "rain_stopped", skey, "outdoor", {"rate": rate})
        # Blitz
        if "lightning_num" in vals or "lightning_time" in vals:
            cur = (vals.get("lightning_num"), str(vals.get("lightning_time")))
            prev_l = self._lightning.get(skey)
            self._lightning[skey] = cur
            if prev_l is not None and cur != prev_l:
                count_up = (_float(cur[0]) or 0) > (_float(prev_l[0]) or 0)
                if count_up or (cur[1] != prev_l[1] and cur[1] not in ("None", "")):
                    self._fire("lightning_detected", skey, "wh57",
                               {"distance_km": vals.get("lightning"), "count": vals.get("lightning_num")})

    @callback
    def _check_status(self, skey: str) -> None:
        for slot, keys in self.slots(skey).items():
            status = self.slot_status(self.slot_last_seen(skey, slot, keys))
            prev = self._status.get((skey, slot))
            self._status[(skey, slot)] = status
            if prev in ("online", "offline") and status in ("online", "offline") and prev != status:
                self._fire("device_offline" if status == "offline" else "device_online", skey, slot)

    async def _tick(self, _now: datetime) -> None:
        if self.source == SOURCE_ECOWITT:
            for eid in self._core_entities:
                self._read_core_state(eid)
        for skey in list(self.values):
            self._check_status(skey)
        async_dispatcher_send(self.hass, SIGNAL_UPDATE.format(self.entry.entry_id), None)
        self.async_schedule_flush()

    def _fire(self, kind: str, skey: str, slot: str, extra: dict[str, Any] | None = None) -> None:
        data = {
            "entry_id": self.entry.entry_id,
            "station": station_id(skey),
            "device": slot,
            "name": self.slot_name(skey, slot),
            "model": self.slot_model(skey, slot),
            **(extra or {}),
        }
        self.events.appendleft({"type": kind, "t": dt_util.utcnow().isoformat(), "device": slot,
                                "name": data["name"], **(extra or {})})
        self._save()
        if self.events_enabled:
            self.hass.bus.async_fire(f"{DOMAIN}_{kind}", data)

    # ------------------------------------------------------------------ Karte
    def add_listener(self, cb: Callable[[], None]) -> Callable[[], None]:
        self._listeners.append(cb)

        def _remove() -> None:
            if cb in self._listeners:
                self._listeners.remove(cb)

        return _remove

    @callback
    def async_schedule_flush(self) -> None:
        if self._flush_unsub is not None or self.closing:
            return

        @callback
        def _run(_now: Any) -> None:
            self._flush_unsub = None
            for cb in list(self._listeners):
                cb()

        self._flush_unsub = async_call_later(self.hass, FLUSH_DELAY, _run)

    def entity_id_for(self, skey: str, key: str) -> str | None:
        if self.source == SOURCE_ECOWITT:
            return self._entity_ids.get((skey, key))
        cached = self._entity_ids.get((skey, key))
        if cached:
            return cached
        eid = er.async_get(self.hass).async_get_entity_id(
            "binary_sensor" if (describe(key) and describe(key).platform == "binary_sensor") else "sensor",
            DOMAIN, f"{skey}_{key}",
        )
        if eid:
            self._entity_ids[(skey, key)] = eid
        return eid

    def _reading(self, skey: str, key: str) -> dict[str, Any]:
        desc = describe(key)
        kind = desc.kind if desc else "unknown"
        value = self.values.get(skey, {}).get(key)
        unit = catalog.KINDS.get(kind, (None,))[0] if kind in catalog.KINDS else None
        eid = self.entity_id_for(skey, key)
        state = self.hass.states.get(eid) if eid else None
        if state is not None and state.state not in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            num = _float(state.state)
            value = num if num is not None else state.state
            unit = state.attributes.get("unit_of_measurement", unit)
        if isinstance(value, datetime):
            value = value.isoformat()
        cat = catalog.KINDS.get(kind, (None,) * 6)[5] if kind in catalog.KINDS else None
        return {
            "key": key,
            "kind": kind,
            "value": value,
            "unit": unit,
            "entity": eid,
            "derived": bool(desc and desc.derived),
            "diag": cat == "diagnostic" or (desc is not None and desc.platform == "binary_sensor" and kind == "battery_low"),
            "binary": bool(desc and desc.platform == "binary_sensor"),
        }

    def devices(self) -> list[dict[str, Any]]:
        out = []
        for skey in self.stations:
            sid = station_id(skey)
            for slot, keys in self.slots(skey).items():
                last = self.slot_last_seen(skey, slot, keys)
                typ = slot_type(slot)
                dev = self.ha_device(skey, slot)
                fw = None
                if typ == "gateway":
                    fw = self.stations[skey].get("firmware")
                elif typ == "outdoor":
                    fw = next(iter((self.stations[skey].get("sensor_firmware") or {}).values()), None)
                readings = [self._reading(skey, k) for k in keys]
                out.append({
                    "device": f"{sid}:{slot}",
                    "station": sid,
                    "slot": slot,
                    "type": typ,
                    "channel": slot_channel(slot),
                    "model": self.slot_model(skey, slot),
                    "name": (dev.name_by_user or dev.name) if dev is not None else None,
                    "custom_name": bool(dev is not None and dev.name_by_user),
                    "ha_device": dev.id if dev is not None else None,
                    "firmware": fw,
                    "frequency": self.stations[skey].get("frequency") if typ == "gateway" else None,
                    "status": self.slot_status(last),
                    "last_seen": dt_util.utc_from_timestamp(last).isoformat() if last else None,
                    "battery": self.slot_battery(skey, keys),
                    "order": DEVICE_TYPES.get(typ, DEVICE_TYPES["unknown"])[2] * 100 + (slot_channel(slot) or 0),
                    "readings": readings,
                    "unknown": sorted(k for k in keys if describe(k) is None),
                })
        out.sort(key=lambda d: (d["station"], d["order"]))
        return out

    def stats(self, devices: list[dict[str, Any]]) -> dict[str, Any]:
        return {
            "total": len(devices),
            "offline": sum(1 for d in devices if d["status"] == "offline"),
            "battery_low": sum(1 for d in devices if d["battery"] and d["battery"]["level"] in ("low", "critical")),
            "battery_critical": sum(1 for d in devices if d["battery"] and d["battery"]["level"] == "critical"),
            "unknown_keys": sum(len(d["unknown"]) for d in devices),
        }

    def source_info(self, admin: bool) -> dict[str, Any]:
        info: dict[str, Any] = {
            "source": self.source,
            "posts": self.posts,
            "last_post": dt_util.utc_from_timestamp(self.last_post).isoformat() if self.last_post else None,
            "last_error": self.last_error,
            "stations": [
                {
                    "station": station_id(k),
                    "model": s.get("model"),
                    "firmware": s.get("firmware"),
                    "frequency": s.get("frequency"),
                    "last_seen": dt_util.utc_from_timestamp(s["last_seen"]).isoformat() if s.get("last_seen") else None,
                    "interval": self.values.get(k, {}).get("interval"),
                }
                for k, s in self.stations.items()
            ],
        }
        if self.source == SOURCE_ECOWITT:
            core = self.core_entry()
            info["ecowitt_entry"] = core.title if core else None
            info["ecowitt_state"] = (
                "missing" if core is None else ("loaded" if core.state is ConfigEntryState.LOADED else str(core.state.value))
            )
            info["ecowitt_entities"] = len(self._core_entities)
        if admin and self.source == SOURCE_WEBHOOK:
            info["webhook_path"] = webhook.async_generate_path(self.entry.data[CONF_WEBHOOK_ID])
        return info

    def snapshot(self, admin: bool = False) -> dict[str, Any]:
        devices = self.devices()
        u = self.update.result
        return {
            "app": {
                "version": VERSION,
                "latest_version": u.get("latest"),
                "release_url": u.get("release_url"),
                "update_available": bool(u.get("update_available")),
                "checked_at": u.get("checked_at"),
                "check_failed": bool(u.get("check_failed")),
            },
            "source": self.source_info(admin),
            "devices": devices,
            "stats": self.stats(devices),
            "options": {
                "battery_low": self.battery_low,
                "battery_critical": self.battery_critical,
                "offline_delay": self.offline_delay,
                "events_enabled": self.events_enabled,
                "unknown_sensors": self.unknown_sensors,
            },
            "events": list(self.events)[:50],
            "experimental": sorted(EXPERIMENTAL_FEATURES),
        }

    @callback
    def forget(self, ident: str) -> None:
        """Gerät (Kennung aus der Geräteregistrierung) vergessen: Schlüssel, Werte und Entitäten-Merker."""
        for skey in list(self.stations):
            if ident == skey:
                slot = "gateway"
            elif ident.startswith(f"{skey}_"):
                slot = ident[len(skey) + 1:]
            else:
                continue
            keys = self.slots(skey).get(slot, [])
            for key in keys:
                self.known_keys.get(skey, set()).discard(key)
                self.values.get(skey, {}).pop(key, None)
                self.seen.get(skey, {}).pop(key, None)
                self.created.discard((skey, key))
                self._entity_ids.pop((skey, key), None)
            self.known_slots.get(skey, set()).discard(slot)
            if slot == "gateway" and not any(self.known_keys.get(skey, set())):
                self.stations.pop(skey, None)
            self._save()
            self.async_schedule_flush()

    # ------------------------------------------------------------------ Aktionen
    async def async_action(self, action: str, _params: dict[str, Any]) -> dict[str, Any]:
        if action == "check_update":
            await self.update.async_check()
            return {"ok": True}
        if action == "clear_events":
            self.events.clear()
            self._save()
            self.async_schedule_flush()
            return {"ok": True}
        raise ValueError("unknown_action")
