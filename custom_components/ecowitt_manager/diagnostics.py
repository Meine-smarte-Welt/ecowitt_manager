# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): e1c870399adf87d932f01f52435a498285e72bcd2d477f607113a3fead71d35b
"""Anonymisierter Diagnose-Download (keine Passkeys, keine Webhook-Adresse, keine Entitäts-IDs)."""
from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import VERSION


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    manager = entry.runtime_data
    snap = manager.snapshot(admin=False)
    return {
        "version": VERSION,
        "source": snap["source"]["source"],
        "options": snap["options"],
        "stations": snap["source"]["stations"],
        "posts": snap["source"]["posts"],
        "last_error": snap["source"]["last_error"],
        "ecowitt_state": snap["source"].get("ecowitt_state"),
        "ecowitt_entities": snap["source"].get("ecowitt_entities"),
        "stats": snap["stats"],
        "devices": [
            {
                "slot": d["slot"],
                "model": d["model"],
                "status": d["status"],
                "battery": d["battery"],
                "keys": {r["key"]: r["value"] for r in d["readings"]},
                "unknown": d["unknown"],
            }
            for d in snap["devices"]
        ],
        "events": [{k: v for k, v in e.items() if k != "name"} for e in snap["events"][:20]],
        "update": {k: snap["app"].get(k) for k in ("latest_version", "update_available", "check_failed")},
    }
