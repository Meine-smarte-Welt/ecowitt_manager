# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): aba17a75be9c3eeb2dde7066f3b7a73d341f3ae590126f1d12418ad1cc4b629c
"""WebSocket-API: subscribe und info (alle), action (nur Administratoren)."""
from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import ACTIONS, DOMAIN, VERSION

_LOGGER = logging.getLogger(__name__)


def _manager(hass: HomeAssistant, entry_id: str | None) -> Any:
    from .manager import EcowittManager

    for entry in hass.config_entries.async_entries(DOMAIN):
        manager = getattr(entry, "runtime_data", None)
        if isinstance(manager, EcowittManager) and (not entry_id or entry.entry_id == entry_id):
            return manager
    return None


@callback
def async_register_websocket(hass: HomeAssistant) -> None:
    if hass.data.get(f"{DOMAIN}_ws"):
        return
    hass.data[f"{DOMAIN}_ws"] = True
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_action)
    websocket_api.async_register_command(hass, ws_info)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe", vol.Optional("entry_id"): str})
@callback
def ws_subscribe(hass: HomeAssistant, connection: Any, msg: dict[str, Any]) -> None:
    manager = _manager(hass, msg.get("entry_id"))
    if manager is None:
        connection.send_error(msg["id"], "not_found", "Ecowitt Manager is not set up")
        return
    admin = bool(connection.user and connection.user.is_admin)

    @callback
    def _push() -> None:
        if manager.closing:
            connection.send_message(websocket_api.event_message(msg["id"], {"kind": "closed"}))
            return
        connection.send_message(
            websocket_api.event_message(msg["id"], {"kind": "snapshot", "data": manager.snapshot(admin)})
        )

    connection.subscriptions[msg["id"]] = manager.add_listener(_push)
    connection.send_result(msg["id"])
    _push()


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/action",
        vol.Optional("entry_id"): str,
        vol.Required("action"): vol.In(ACTIONS),
    }
)
@websocket_api.async_response
async def ws_action(hass: HomeAssistant, connection: Any, msg: dict[str, Any]) -> None:
    manager = _manager(hass, msg.get("entry_id"))
    if manager is None:
        connection.send_error(msg["id"], "not_found", "Ecowitt Manager is not set up")
        return
    try:
        result = await manager.async_action(msg["action"], {})
    except ValueError as err:
        connection.send_error(msg["id"], "invalid", str(err))
        return
    except Exception:  # noqa: BLE001
        _LOGGER.exception("Aktion %s fehlgeschlagen", msg["action"])
        connection.send_error(msg["id"], "failed", "action failed")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/info", vol.Optional("entry_id"): str})
@callback
def ws_info(hass: HomeAssistant, connection: Any, msg: dict[str, Any]) -> None:
    """Version für den Karten-Editor."""
    manager = _manager(hass, msg.get("entry_id"))
    result: dict[str, Any] = {"version": VERSION, "latest_version": None, "update_available": False}
    if manager is not None:
        result["latest_version"] = manager.update.result.get("latest")
        result["update_available"] = bool(manager.update.result.get("update_available"))
    connection.send_result(msg["id"], result)
