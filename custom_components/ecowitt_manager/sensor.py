# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): 81e7c3c0c3f06648e65de9c253759a81a7b98080dec1e940c7f3cb402ee2dfad
"""Sensoren: alle Messwerte (Quelle „webhook“) und die Übersicht (beide Quellen)."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from . import EcowittManagerConfigEntry
from .catalog import CARDINALS, KINDS, battery_info, describe, is_battery_key
from .const import SOURCE_WEBHOOK
from .entity import EcowittValueEntity, overview_device_info
from .manager import SIGNAL_NEW_KEYS, SIGNAL_UPDATE, EcowittManager

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant, entry: EcowittManagerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    manager = entry.runtime_data
    async_add_entities([OverviewSensor(manager, k) for k in OVERVIEW_KEYS])
    if manager.source != SOURCE_WEBHOOK:
        return

    @callback
    def _add(skey: str, keys: list[str]) -> None:
        new: list[SensorEntity] = []
        for key in keys:
            desc = describe(key)
            if desc is not None and desc.platform != "sensor":
                continue
            if (skey, key) in manager.created:
                continue
            manager.created.add((skey, key))
            new.append(ValueSensor(manager, skey, key))
            if is_battery_key(key) and battery_info(key, 1.0)["kind"] == "voltage":
                new.append(BatteryEstimateSensor(manager, skey, key))
        if new:
            async_add_entities(new)

    pending: dict[str, list[str]] = {}
    for skey, key in manager.pending_entities():
        pending.setdefault(skey, []).append(key)
    for skey, keys in pending.items():
        _add(skey, keys)
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_NEW_KEYS.format(entry.entry_id), _add))


class ValueSensor(EcowittValueEntity, SensorEntity):
    """Ein Messwert (auch abgeleitete und unbekannte Werte)."""

    def __init__(self, manager: EcowittManager, skey: str, key: str) -> None:
        super().__init__(manager, skey, key)
        kind = self.desc.kind if self.desc else "unknown"
        unit, dclass, sclass, icon, precision, cat = KINDS[kind]
        self._kind = kind
        self._attr_translation_key = kind
        if kind == "unknown":
            self._attr_translation_placeholders = {"key": key}
        self._attr_native_unit_of_measurement = unit
        if dclass:
            self._attr_device_class = SensorDeviceClass(dclass)
        if sclass:
            self._attr_state_class = SensorStateClass(sclass)
        if icon:
            self._attr_icon = icon
        if precision is not None:
            self._attr_suggested_display_precision = precision
        if cat == "diagnostic":
            self._attr_entity_category = EntityCategory.DIAGNOSTIC
        if kind == "wind_direction_cardinal":
            self._attr_options = list(CARDINALS)

    @property
    def native_value(self) -> Any:
        value = self.raw
        if self._kind == "battery":
            info = battery_info(self.key, value)
            return None if info is None else info["percent"]
        if self._kind == "lightning_last":
            return value if isinstance(value, datetime) else None
        if self._kind == "unknown":
            return value if isinstance(value, (int, float, str)) else None
        return value


class BatteryEstimateSensor(EcowittValueEntity, SensorEntity):
    """Geschätzter Batteriestand in Prozent aus der Spannung (experimentell „battery_estimate“)."""

    _attr_translation_key = "battery_estimate"
    _attr_device_class = SensorDeviceClass.BATTERY
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "%"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, manager: EcowittManager, skey: str, key: str) -> None:
        super().__init__(manager, skey, key)
        self._attr_unique_id = f"{skey}_{key}_percent"

    @property
    def native_value(self) -> Any:
        info = battery_info(self.key, self.raw)
        return None if info is None else info["percent"]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"voltage": self.raw, "estimated": True}


# --------------------------------------------------------------------------- Übersicht
OVERVIEW_KEYS = ("devices", "offline", "battery_low", "battery_critical", "last_data")


class OverviewSensor(SensorEntity):
    """Übersichts-Sensoren des Managers (beide Quellen)."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, manager: EcowittManager, key: str) -> None:
        self.manager = manager
        self.key = key
        self._attr_unique_id = f"{manager.entry.entry_id}_overview_{key}"
        self._attr_translation_key = f"overview_{key}"
        self._attr_device_info = overview_device_info(manager)
        if key == "last_data":
            self._attr_device_class = SensorDeviceClass.TIMESTAMP
        else:
            self._attr_state_class = SensorStateClass.MEASUREMENT
        self._attr_icon = {
            "devices": "mdi:access-point-network",
            "offline": "mdi:access-point-network-off",
            "battery_low": "mdi:battery-alert-variant-outline",
            "battery_critical": "mdi:battery-alert",
            "last_data": "mdi:clock-check-outline",
        }[key]
        self._value: Any = None
        self._attrs: dict[str, Any] = {}

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(
            async_dispatcher_connect(self.hass, SIGNAL_UPDATE.format(self.manager.entry.entry_id), self._update)
        )
        self._update(None)

    @callback
    def _update(self, _skey: str | None) -> None:
        devices = self.manager.devices()
        name = lambda d: d["name"] or (f"{d['model']} CH{d['channel']}" if d["channel"] else d["model"])  # noqa: E731
        value: Any
        attrs: dict[str, Any] = {}
        if self.key == "devices":
            value = len(devices)
            attrs = {"devices": [name(d) for d in devices]}
        elif self.key == "offline":
            lst = [name(d) for d in devices if d["status"] == "offline"]
            value, attrs = len(lst), {"devices": lst}
        elif self.key in ("battery_low", "battery_critical"):
            levels = ("low", "critical") if self.key == "battery_low" else ("critical",)
            lst = [
                {"name": name(d), "level": d["battery"]["level"], "percent": d["battery"].get("percent")}
                for d in devices if d["battery"] and d["battery"]["level"] in levels
            ]
            value, attrs = len(lst), {"devices": lst}
        else:
            stamps = [s.get("last_seen") for s in self.manager.stations.values() if s.get("last_seen")]
            value = dt_util.utc_from_timestamp(max(stamps)) if stamps else None
        if value != self._value or attrs != self._attrs:
            self._value, self._attrs = value, attrs
            if self.hass is not None:
                self.async_write_ha_state()

    @property
    def native_value(self) -> Any:
        return self._value

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        return self._attrs or None
