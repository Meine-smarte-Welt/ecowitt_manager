# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): a6a30225b4904aecff52c9e03b549401c8d66e51decc640fd79bf2f6f7ff2293
"""Ecowitt Manager: alle Ecowitt-Sensoren, Übersicht, Batterie und Karte für Home Assistant."""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .const import CARD_FILENAME, CARD_URL_BASE, DOMAIN, VERSION
from .manager import EcowittManager
from .websocket_api import async_register_websocket

_LOGGER = logging.getLogger(__name__)
PLATFORMS = ["sensor", "binary_sensor"]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type EcowittManagerConfigEntry = ConfigEntry[EcowittManager]


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Karte, WebSocket und Services einmalig bereitstellen."""
    await _async_register_card(hass)
    async_register_websocket(hass)
    _async_register_services(hass)
    return True


async def _async_register_card(hass: HomeAssistant) -> None:
    path = Path(__file__).parent / "www" / CARD_FILENAME
    base = f"{CARD_URL_BASE}/{CARD_FILENAME}"
    try:
        await hass.http.async_register_static_paths([StaticPathConfig(base, str(path), cache_headers=False)])
    except RuntimeError:
        _LOGGER.debug("Statischer Pfad der Karte ist bereits registriert")
    url = f"{base}?v={VERSION}"
    try:
        await _async_register_resource(hass, base, url)
    except Exception:  # noqa: BLE001 - die Karte darf das Laden der Integration nie verhindern
        _LOGGER.warning("Lovelace-Ressource konnte nicht eingetragen werden. Trage %s manuell als JavaScript-Modul ein", url)


async def _async_register_resource(hass: HomeAssistant, base: str, url: str) -> None:
    """Karte als Lovelace-Ressource eintragen (nur im Speichermodus der Ressourcen möglich)."""
    try:
        from homeassistant.components.lovelace.const import LOVELACE_DATA

        lovelace = hass.data.get(LOVELACE_DATA)
    except ImportError:
        lovelace = hass.data.get("lovelace")
    if lovelace is None:
        _LOGGER.info("Lovelace nicht verfügbar: Trage %s manuell als JavaScript-Modul ein", url)
        return
    mode = getattr(lovelace, "resource_mode", None) or getattr(lovelace, "mode", None)
    resources = getattr(lovelace, "resources", None)
    if mode != "storage" or resources is None:
        _LOGGER.info("Lovelace-Ressourcen im YAML-Modus: Trage %s manuell als JavaScript-Modul ein", url)
        return
    if not getattr(resources, "loaded", True):
        await resources.async_load()
        resources.loaded = True
    for item in resources.async_items():
        if str(item.get("url", "")).split("?")[0] == base:
            if item["url"] != url:
                await resources.async_update_item(item["id"], {"res_type": "module", "url": url})
            return
    await resources.async_create_item({"res_type": "module", "url": url})


def _managers(hass: HomeAssistant, entry_id: str | None) -> list[EcowittManager]:
    out = []
    for entry in hass.config_entries.async_entries(DOMAIN):
        manager = getattr(entry, "runtime_data", None)
        if isinstance(manager, EcowittManager) and (not entry_id or entry.entry_id == entry_id):
            out.append(manager)
    return out


def _async_register_services(hass: HomeAssistant) -> None:
    if hass.services.has_service(DOMAIN, "check_update"):
        return
    schema = vol.Schema({vol.Optional("entry_id"): cv.string})

    async def _run(call: ServiceCall, action: str) -> None:
        managers = _managers(hass, call.data.get("entry_id"))
        if not managers:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
        for manager in managers:
            await manager.async_action(action, {})

    async def _check_update(call: ServiceCall) -> None:
        await _run(call, "check_update")

    async def _clear_events(call: ServiceCall) -> None:
        await _run(call, "clear_events")

    hass.services.async_register(DOMAIN, "check_update", _check_update, schema=schema)
    hass.services.async_register(DOMAIN, "clear_events", _clear_events, schema=schema)


async def async_setup_entry(hass: HomeAssistant, entry: EcowittManagerConfigEntry) -> bool:
    manager = EcowittManager(hass, entry)
    entry.runtime_data = manager
    await manager.async_setup()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_options_updated))
    return True


async def _options_updated(hass: HomeAssistant, entry: EcowittManagerConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: EcowittManagerConfigEntry) -> bool:
    ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if ok:
        await entry.runtime_data.async_shutdown()
    return ok


async def async_remove_config_entry_device(hass: HomeAssistant, entry: ConfigEntry, device_entry: Any) -> bool:
    """Geräte dürfen in Home Assistant gelöscht werden (z. B. ein ausgemusterter Sensor).

    Der Manager vergisst dann die Schlüssel dieses Geräts. Sendet das Gateway sie wieder, entsteht das Gerät neu.
    """
    manager = getattr(entry, "runtime_data", None)
    if isinstance(manager, EcowittManager):
        for ident in device_entry.identifiers:
            if ident[0] == DOMAIN:
                manager.forget(str(ident[1]))
    return True
