"""Tests gegen echte Home-Assistant-Klassen mit simulierten Gateway-Daten (keine echte Hardware)."""
import json
from pathlib import Path

import pytest
from homeassistant import config_entries
from homeassistant.const import STATE_ON
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ecowitt_manager.const import DOMAIN

PAYLOAD = json.loads((Path(__file__).parent / "payload_gw2000a.json").read_text())


async def _setup_webhook(hass):
    assert await async_setup_component(hass, "http", {})
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] == "form"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"source": "webhook"})
    assert result["type"] == "create_entry"
    assert "/api/webhook/" in result["description_placeholders"]["path"]
    await hass.async_block_till_done()
    return hass.config_entries.async_entries(DOMAIN)[0]


async def test_webhook_creates_all_sensors(hass, hass_client_no_auth):
    entry = await _setup_webhook(hass)
    client = await hass_client_no_auth()
    resp = await client.post(f"/api/webhook/{entry.data['webhook_id']}", data=PAYLOAD)
    assert resp.status == 200
    await hass.async_block_till_done()

    ent_reg = er.async_get(hass)
    ents = [e for e in ent_reg.entities.values() if e.config_entry_id == entry.entry_id]
    # 87 Rohwerte -> metrische Werte, abgeleitete Werte, Batterieschätzungen und 5 Übersichtssensoren
    assert len(ents) >= 95, len(ents)

    dev_reg = dr.async_get(hass)
    names = sorted(d.name for d in dev_reg.devices.values() if entry.entry_id in d.config_entries)
    assert "GW2000A" in names
    assert "Wetterstation WS90" in names or "Weather station WS90" in names
    assert any("7" in n and ("Kanal" in n or "channel" in n) for n in names)

    def state_of(unique_id, platform="sensor"):
        eid = ent_reg.async_get_entity_id(platform, DOMAIN, unique_id)
        assert eid, unique_id
        return hass.states.get(eid)

    key = PAYLOAD["PASSKEY"]
    assert float(state_of(f"{key}_tempc").state) == 7.7
    assert float(state_of(f"{key}_temp3c").state) == -20.6
    assert float(state_of(f"{key}_total_piezomm").state) == 615.6
    assert float(state_of(f"{key}_soilmoisture10").state) == 69
    assert float(state_of(f"{key}_tf_ch1c").state) == 6.4
    assert state_of(f"{key}_winddir_cardinal").state == "NE"
    assert state_of(f"{key}_batt1", "binary_sensor").state == STATE_ON
    assert state_of(f"{key}_srain_piezo", "binary_sensor").state == STATE_ON
    assert float(state_of(f"{key}_wh57batt").state) == 0
    assert state_of(f"{key}_lightning_time").state.startswith("2026-12-11T07:05:34")

    manager = entry.runtime_data
    snap = manager.snapshot(admin=True)
    slots = {d["slot"] for d in snap["devices"]}
    assert {"gateway", "outdoor", "wh57", "wn34_1"} <= slots
    assert {f"wh31_{n}" for n in range(1, 8)} <= slots
    assert {f"wh51_{n}" for n in (1, 4, 5, 6, 7, 8, 9, 10)} <= slots
    assert snap["stats"]["total"] == len(slots) == 19
    assert snap["stats"]["unknown_keys"] == 0
    assert snap["stats"]["battery_low"] >= 2   # WH31 Kanal 1 (batt1=1) und WH57 (Stufe 0)
    assert snap["source"]["webhook_path"].startswith("/api/webhook/")
    assert "webhook_path" not in manager.snapshot(admin=False)["source"]
    assert all(d["status"] == "online" for d in snap["devices"])

    # Ereignis: Regen hört auf
    events = []
    hass.bus.async_listen(f"{DOMAIN}_rain_stopped", lambda e: events.append(e))
    resp = await client.post(f"/api/webhook/{entry.data['webhook_id']}", data={**PAYLOAD, "srain_piezo": "0"})
    await hass.async_block_till_done()
    assert len(events) == 1

    # Neustart: Entitäten entstehen aus dem Speicher, bevor neue Daten kommen
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    eid = ent_reg.async_get_entity_id("sensor", DOMAIN, f"{key}_tempc")
    assert hass.states.get(eid) is not None


async def test_unknown_key_and_bad_post(hass, hass_client_no_auth):
    entry = await _setup_webhook(hass)
    client = await hass_client_no_auth()
    resp = await client.post(f"/api/webhook/{entry.data['webhook_id']}", data={"tempf": "50"})
    assert resp.status == 400
    resp = await client.post(f"/api/webhook/{entry.data['webhook_id']}", data={**PAYLOAD, "newthing_ch1": "12.5"})
    assert resp.status == 200
    await hass.async_block_till_done()
    snap = entry.runtime_data.snapshot()
    assert snap["stats"]["unknown_keys"] == 1
    ent_reg = er.async_get(hass)
    assert ent_reg.async_get_entity_id("sensor", DOMAIN, f"{PAYLOAD['PASSKEY']}_newthing_ch1")


async def test_ecowitt_source_reads_core_entities(hass):
    core = MockConfigEntry(domain="ecowitt", title="Ecowitt GW2000A", data={"webhook_id": "x"})
    core.add_to_hass(hass)
    ent_reg = er.async_get(hass)
    key = "ABCDEF"
    for raw_key, state, unit in [
        ("tempc", "7.7", "°C"), ("humidity", "99", "%"), ("temp1c", "7.5", "°C"), ("humidity1", "96", "%"),
        ("soilmoisture4", "61", "%"), ("soilbatt4", "1.2", "V"), ("wh57batt", "0", "%"),
    ]:
        e = ent_reg.async_get_or_create("sensor", "ecowitt", f"{key}-{raw_key}", config_entry=core)
        hass.states.async_set(e.entity_id, state, {"unit_of_measurement": unit})
    e = ent_reg.async_get_or_create("binary_sensor", "ecowitt", f"{key}-batt1", config_entry=core)
    hass.states.async_set(e.entity_id, "on")

    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"source": "ecowitt"})
    assert result["type"] == "create_entry"
    await hass.async_block_till_done()
    entry = [e for e in hass.config_entries.async_entries(DOMAIN)][0]
    snap = entry.runtime_data.snapshot()
    by_slot = {d["slot"]: d for d in snap["devices"]}
    assert {"outdoor", "wh31_1", "wh51_4", "wh57"} <= set(by_slot)
    assert by_slot["wh31_1"]["battery"]["level"] == "low"
    assert by_slot["wh57"]["battery"]["level"] == "critical"
    assert by_slot["wh51_4"]["battery"]["percent"] == 50
    assert by_slot["outdoor"]["status"] == "online"
    # nur die Übersichts-Sensoren
    own = [x for x in ent_reg.entities.values() if x.config_entry_id == entry.entry_id]
    assert len(own) == 5
