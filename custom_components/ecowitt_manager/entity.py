# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): 51398f8cd7b15be999b0e8c3f725c52f48776d6c40b3252de2250434fa2af735
"""Gemeinsame Basis der Entitäten (Geräte, Aktualisierung)."""
from __future__ import annotations

from typing import Any

from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity

from .catalog import describe, slot_channel, slot_type
from .const import DOMAIN, VERSION
from .manager import SIGNAL_UPDATE, EcowittManager


def slot_device_info(manager: EcowittManager, skey: str, slot: str) -> DeviceInfo:
    """Ein Home-Assistant-Gerät je Ecowitt-Sensor, verbunden über das Gateway."""
    station = manager.stations.get(skey, {})
    model = manager.slot_model(skey, slot)
    if slot == "gateway":
        return DeviceInfo(
            identifiers={(DOMAIN, skey)},
            manufacturer="Ecowitt",
            model=model,
            name=model,
            sw_version=station.get("firmware"),
            hw_version=station.get("frequency"),
        )
    typ = slot_type(slot)
    ch = slot_channel(slot)
    info = DeviceInfo(
        identifiers={(DOMAIN, f"{skey}_{slot}")},
        manufacturer="Ecowitt",
        model=model,
        translation_key=f"{typ}_ch" if ch else typ,
        translation_placeholders={"channel": str(ch or ""), "model": model},
        via_device=(DOMAIN, skey),
    )
    if typ == "outdoor":
        fw = next(iter((station.get("sensor_firmware") or {}).values()), None)
        if fw:
            info["sw_version"] = str(fw)
    return info


def overview_device_info(manager: EcowittManager) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, manager.entry.entry_id)},
        manufacturer="Meine smarte Welt",
        model="Ecowitt Manager",
        name="Ecowitt Manager",
        sw_version=VERSION,
        entry_type=DeviceEntryType.SERVICE,
    )


class EcowittValueEntity(Entity):
    """Ein Wert einer Station (nur Quelle „webhook“)."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, manager: EcowittManager, skey: str, key: str) -> None:
        self.manager = manager
        self.skey = skey
        self.key = key
        self.desc = describe(key)
        slot = self.desc.slot if self.desc else "gateway"
        self._attr_unique_id = f"{skey}_{key}"
        self._attr_device_info = slot_device_info(manager, skey, slot)
        self._last: Any = object()

    @property
    def raw(self) -> Any:
        return self.manager.values.get(self.skey, {}).get(self.key)

    @property
    def available(self) -> bool:
        return self.manager.key_available(self.skey, self.key)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, SIGNAL_UPDATE.format(self.manager.entry.entry_id), self._handle_update
            )
        )

    @callback
    def _handle_update(self, skey: str | None) -> None:
        if skey is not None and skey != self.skey:
            return
        current = (self.available, self.raw)
        if current != self._last:
            self._last = current
            self.async_write_ha_state()
