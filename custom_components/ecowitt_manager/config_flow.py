# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): 8d032b3594b44b7af50c5ff0b4e81893bd1706628c0f79fa392634ca1558a24d
"""Einrichtung (Datenquelle wählen), Optionen und Neu-Konfigurieren."""
from __future__ import annotations

from typing import Any
from urllib.parse import urlparse

import voluptuous as vol

from homeassistant.components import webhook
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers.network import NoURLAvailableError, get_url
from homeassistant.helpers.selector import (
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
)

from .const import (
    CONF_BATTERY_CRITICAL,
    CONF_BATTERY_LOW,
    CONF_ECOWITT_ENTRY,
    CONF_EVENTS_ENABLED,
    CONF_NEW_WEBHOOK,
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
    LINK_PLACEHOLDERS,
    MAX_OFFLINE_DELAY,
    MIN_OFFLINE_DELAY,
    SOURCE_ECOWITT,
    SOURCE_WEBHOOK,
    SOURCES,
    VERSION,
)


def _webhook_placeholders(hass: Any, webhook_id: str) -> dict[str, str]:
    """Server, Port und Pfad, die im Gateway unter „Customized“ einzutragen sind."""
    try:
        url = urlparse(get_url(hass, allow_external=False, prefer_external=False))
        server, port = url.hostname or "", str(url.port or (443 if url.scheme == "https" else 80))
        scheme = url.scheme
    except NoURLAvailableError:
        server, port, scheme = "<IP von Home Assistant>", "8123", "http"
    return {"server": server, "port": port, "path": webhook.async_generate_path(webhook_id), "scheme": scheme}


def _source_schema(has_core: bool) -> vol.Schema:
    options = list(SOURCES) if has_core else [SOURCE_WEBHOOK]
    return vol.Schema(
        {
            vol.Required(CONF_SOURCE, default=SOURCE_WEBHOOK): SelectSelector(
                SelectSelectorConfig(options=options, mode=SelectSelectorMode.LIST, translation_key="source_select")
            )
        }
    )


def _core_schema(entries: list[ConfigEntry], current: str | None = None) -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(CONF_ECOWITT_ENTRY, default=current or entries[0].entry_id): SelectSelector(
                SelectSelectorConfig(
                    options=[{"value": e.entry_id, "label": e.title} for e in entries],
                    mode=SelectSelectorMode.DROPDOWN,
                )
            )
        }
    )


def _options_schema(get: Any) -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(CONF_BATTERY_LOW, default=int(get(CONF_BATTERY_LOW, DEFAULT_BATTERY_LOW))): NumberSelector(
                NumberSelectorConfig(min=5, max=80, step=1, unit_of_measurement="%", mode=NumberSelectorMode.BOX)
            ),
            vol.Required(
                CONF_BATTERY_CRITICAL, default=int(get(CONF_BATTERY_CRITICAL, DEFAULT_BATTERY_CRITICAL))
            ): NumberSelector(
                NumberSelectorConfig(min=0, max=80, step=1, unit_of_measurement="%", mode=NumberSelectorMode.BOX)
            ),
            vol.Required(
                CONF_OFFLINE_DELAY, default=int(get(CONF_OFFLINE_DELAY, DEFAULT_OFFLINE_DELAY))
            ): NumberSelector(
                NumberSelectorConfig(
                    min=MIN_OFFLINE_DELAY, max=MAX_OFFLINE_DELAY, step=10, unit_of_measurement="s",
                    mode=NumberSelectorMode.BOX,
                )
            ),
            vol.Required(CONF_EVENTS_ENABLED, default=bool(get(CONF_EVENTS_ENABLED, DEFAULT_EVENTS_ENABLED))): bool,
            vol.Required(
                CONF_UNKNOWN_SENSORS, default=bool(get(CONF_UNKNOWN_SENSORS, DEFAULT_UNKNOWN_SENSORS))
            ): bool,
        }
    )


def _clean_options(user_input: dict[str, Any]) -> dict[str, Any]:
    low = int(user_input[CONF_BATTERY_LOW])
    return {
        CONF_BATTERY_LOW: low,
        CONF_BATTERY_CRITICAL: min(int(user_input[CONF_BATTERY_CRITICAL]), low),
        CONF_OFFLINE_DELAY: max(MIN_OFFLINE_DELAY, min(MAX_OFFLINE_DELAY, int(user_input[CONF_OFFLINE_DELAY]))),
        CONF_EVENTS_ENABLED: bool(user_input[CONF_EVENTS_ENABLED]),
        CONF_UNKNOWN_SENSORS: bool(user_input[CONF_UNKNOWN_SENSORS]),
    }


class EcowittManagerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Einrichtung."""

    VERSION = 1

    def _core_entries(self) -> list[ConfigEntry]:
        return self.hass.config_entries.async_entries(ECOWITT_DOMAIN)

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        has_core = bool(self._core_entries())
        if user_input is not None:
            if user_input[CONF_SOURCE] == SOURCE_ECOWITT:
                return await self.async_step_ecowitt()
            webhook_id = webhook.async_generate_id()
            return self.async_create_entry(
                title="Ecowitt Manager",
                data={CONF_SOURCE: SOURCE_WEBHOOK, CONF_WEBHOOK_ID: webhook_id},
                description_placeholders={**_webhook_placeholders(self.hass, webhook_id), **LINK_PLACEHOLDERS},
            )
        return self.async_show_form(
            step_id="user",
            data_schema=_source_schema(has_core),
            description_placeholders={"version": VERSION, **LINK_PLACEHOLDERS},
        )

    async def async_step_ecowitt(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entries = self._core_entries()
        if not entries:
            return self.async_abort(reason="no_ecowitt")
        if user_input is None and len(entries) > 1:
            return self.async_show_form(step_id="ecowitt", data_schema=_core_schema(entries))
        core_id = user_input[CONF_ECOWITT_ENTRY] if user_input else entries[0].entry_id
        await self.async_set_unique_id(f"ecowitt_{core_id}")
        self._abort_if_unique_id_configured()
        core = self.hass.config_entries.async_get_entry(core_id)
        return self.async_create_entry(
            title=f"Ecowitt Manager ({core.title})" if core else "Ecowitt Manager",
            data={CONF_SOURCE: SOURCE_ECOWITT, CONF_ECOWITT_ENTRY: core_id},
        )

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Neu konfigurieren: neue Webhook-Adresse bzw. andere Ecowitt-Konfiguration."""
        entry = self._get_reconfigure_entry()
        if entry.data.get(CONF_SOURCE) == SOURCE_ECOWITT:
            entries = self._core_entries()
            if not entries:
                return self.async_abort(reason="no_ecowitt")
            if user_input is not None:
                return self.async_update_reload_and_abort(
                    entry, data_updates={CONF_ECOWITT_ENTRY: user_input[CONF_ECOWITT_ENTRY]}
                )
            return self.async_show_form(
                step_id="reconfigure", data_schema=_core_schema(entries, entry.data.get(CONF_ECOWITT_ENTRY))
            )
        if user_input is not None:
            if user_input.get(CONF_NEW_WEBHOOK):
                return self.async_update_reload_and_abort(
                    entry, data_updates={CONF_WEBHOOK_ID: webhook.async_generate_id()}
                )
            return self.async_abort(reason="reconfigure_successful")
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=vol.Schema({vol.Required(CONF_NEW_WEBHOOK, default=False): bool}),
            description_placeholders=_webhook_placeholders(self.hass, entry.data[CONF_WEBHOOK_ID]),
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return EcowittManagerOptionsFlow()


class EcowittManagerOptionsFlow(OptionsFlow):
    """Optionen: Batterie-Schwellen, Offline-Meldung, Ereignisse, unbekannte Werte."""

    def _get(self, key: str, default: Any = None) -> Any:
        if key in self.config_entry.options:
            return self.config_entry.options[key]
        return self.config_entry.data.get(key, default)

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title="", data=_clean_options(user_input))
        manager = getattr(self.config_entry, "runtime_data", None)
        update = manager.update.result if manager is not None else None
        info = "–"
        if update and update.get("update_available"):
            info = f"⚠ {update['latest']}"
        elif update and update.get("latest"):
            info = "✓"
        elif update and update.get("check_failed"):
            info = "✕"
        if self.config_entry.data.get(CONF_SOURCE) == SOURCE_WEBHOOK:
            target = _webhook_placeholders(self.hass, self.config_entry.data[CONF_WEBHOOK_ID])
            source = f"{target['server']}:{target['port']}{target['path']}"
        else:
            core = self.hass.config_entries.async_get_entry(self.config_entry.data.get(CONF_ECOWITT_ENTRY, ""))
            source = core.title if core else "–"
        return self.async_show_form(
            step_id="init",
            data_schema=_options_schema(self._get),
            description_placeholders={"version": VERSION, "update_info": info, "source": source, **LINK_PLACEHOLDERS},
        )
