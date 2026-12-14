# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): 002a0375d87bb0d72890a0ba830d0e0658ef0db3493335859891a86c95db8e61
"""Binärsensoren: Regen, Leckage und Batterie schwach (nur Quelle „webhook“)."""
from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import EcowittManagerConfigEntry
from .catalog import BINARY_KINDS, describe
from .const import SOURCE_WEBHOOK
from .entity import EcowittValueEntity
from .manager import SIGNAL_NEW_KEYS, EcowittManager

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant, entry: EcowittManagerConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    manager = entry.runtime_data
    if manager.source != SOURCE_WEBHOOK:
        return

    @callback
    def _add(skey: str, keys: list[str]) -> None:
        new = []
        for key in keys:
            desc = describe(key)
            if desc is None or desc.platform != "binary_sensor" or (skey, key) in manager.created:
                continue
            manager.created.add((skey, key))
            new.append(ValueBinarySensor(manager, skey, key))
        if new:
            async_add_entities(new)

    pending: dict[str, list[str]] = {}
    for skey, key in manager.pending_entities():
        pending.setdefault(skey, []).append(key)
    for skey, keys in pending.items():
        _add(skey, keys)
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_NEW_KEYS.format(entry.entry_id), _add))


class ValueBinarySensor(EcowittValueEntity, BinarySensorEntity):
    def __init__(self, manager: EcowittManager, skey: str, key: str) -> None:
        super().__init__(manager, skey, key)
        kind = self.desc.kind
        dclass, cat = BINARY_KINDS[kind]
        self._attr_translation_key = kind
        self._attr_device_class = BinarySensorDeviceClass(dclass)
        if cat == "diagnostic":
            self._attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def is_on(self) -> bool | None:
        value = self.raw
        if value is None:
            return None
        try:
            return float(value) >= 1
        except (TypeError, ValueError):
            return None
