# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): 47eb966008a39f5e75b1e2c2b2cad66fed93639391a3f3f2d76bab6545bcc9b4
"""Konstanten für den Ecowitt Manager."""
from __future__ import annotations

DOMAIN = "ecowitt_manager"
VERSION = "0.1.0"
GITHUB_REPO = "Meine-smarte-Welt/ecowitt_manager"
ECOWITT_DOMAIN = "ecowitt"
CARD_FILENAME = "ecowitt-manager-card.js"
CARD_URL_BASE = f"/{DOMAIN}_files"

# Konfiguration (config_entry.data / options)
CONF_SOURCE = "source"
SOURCE_WEBHOOK = "webhook"          # eigener Empfang, legt alle Sensoren selbst an
SOURCE_ECOWITT = "ecowitt"          # liest die Entitäten der offiziellen Ecowitt-Integration
SOURCES = (SOURCE_WEBHOOK, SOURCE_ECOWITT)
CONF_WEBHOOK_ID = "webhook_id"
CONF_ECOWITT_ENTRY = "ecowitt_entry_id"
CONF_BATTERY_LOW = "battery_low"
CONF_BATTERY_CRITICAL = "battery_critical"
CONF_OFFLINE_DELAY = "offline_delay"
CONF_EVENTS_ENABLED = "events_enabled"
CONF_UNKNOWN_SENSORS = "unknown_sensors"
CONF_NEW_WEBHOOK = "new_webhook"

DEFAULT_BATTERY_LOW = 20
DEFAULT_BATTERY_CRITICAL = 10
DEFAULT_OFFLINE_DELAY = 600         # Sekunden; die Gateways senden höchstens alle 10 Minuten
MIN_OFFLINE_DELAY = 120
MAX_OFFLINE_DELAY = 7200
DEFAULT_EVENTS_ENABLED = True
DEFAULT_UNKNOWN_SENSORS = True

FLUSH_DELAY = 0.5
TICK_SECONDS = 30
EVENT_LOG_SIZE = 100
STORE_VERSION = 1
STORE_SAVE_DELAY = 30

# Ereignisse auf dem Home-Assistant-Bus
EVENT_NAMES = (
    "device_offline",
    "device_online",
    "device_joined",
    "battery_low",
    "rain_started",
    "rain_stopped",
    "lightning_detected",
)

ACTIONS = ("check_update", "clear_events")

# Links für Einrichtung, Optionen und Karte (Regelwerk 0.6, 0.13)
LINK_YOUTUBE = "https://www.youtube.com/@meinesmartewelt?sub_confirmation=1"
LINK_LINKTREE = "https://meinesmartewelt.de/linktree"
LINK_FEEDBACK = "https://feedback.meinesmartewelt.de/"
LINK_PLACEHOLDERS = {"youtube": LINK_YOUTUBE, "linktree": LINK_LINKTREE, "feedback": LINK_FEEDBACK}

# Experimentelle Funktionen (Registry, schlüsselgleich zur Karte und zu EXPERIMENTELL.md).
# Alle sind immer aktiv und werden nur gekennzeichnet (Regelwerk 12, Teil 0.5 und C).
EXPERIMENTAL_FEATURES: dict[str, dict[str, str]] = {
    "webhook": {"since": "0.1.0", "icon": "mdi:webhook", "group": "source"},
    "ecowitt_source": {"since": "0.1.0", "icon": "mdi:link-variant", "group": "source"},
    "all_sensors": {"since": "0.1.0", "icon": "mdi:format-list-bulleted", "group": "sensors"},
    "derived_values": {"since": "0.1.0", "icon": "mdi:calculator-variant-outline", "group": "sensors"},
    "rain_total_piezo": {"since": "0.1.0", "icon": "mdi:weather-pouring", "group": "sensors"},
    "unknown_sensors": {"since": "0.1.0", "icon": "mdi:help-box-outline", "group": "sensors"},
    "battery_estimate": {"since": "0.1.0", "icon": "mdi:battery-heart-variant", "group": "sensors"},
    "offline_detection": {"since": "0.1.0", "icon": "mdi:lan-disconnect", "group": "sensors"},
    "overview_sensors": {"since": "0.1.0", "icon": "mdi:counter", "group": "sensors"},
    "tab_weather": {"since": "0.1.0", "icon": "mdi:weather-partly-cloudy", "group": "card"},
    "tab_sensors": {"since": "0.1.0", "icon": "mdi:access-point", "group": "card"},
    "tab_rain": {"since": "0.1.0", "icon": "mdi:weather-rainy", "group": "card"},
    "tab_soil": {"since": "0.1.0", "icon": "mdi:sprout", "group": "card"},
    "tab_battery": {"since": "0.1.0", "icon": "mdi:battery-70", "group": "card"},
    "device_popup": {"since": "0.1.0", "icon": "mdi:card-text-outline", "group": "card"},
    "events": {"since": "0.1.0", "icon": "mdi:bell-ring-outline", "group": "system"},
    "update_check": {"since": "0.1.0", "icon": "mdi:github", "group": "system"},
    "lovelace_resource": {"since": "0.1.0", "icon": "mdi:file-code-outline", "group": "system"},
    "diagnostics": {"since": "0.1.0", "icon": "mdi:stethoscope", "group": "system"},
}
