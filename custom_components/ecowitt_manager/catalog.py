# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): 0a14c91d4ee1c3ed28b6b8dbcfcf8cec60b3910750f43d1e55516bfa310966b8
"""Katalog aller Ecowitt-Werte: welcher Schlüssel zu welchem Gerät gehört und wie er angezeigt wird.

Die Datei ist bewusst ohne Home-Assistant-Importe geschrieben, damit sie sich ohne Home Assistant testen lässt.
Schlüssel sind die metrischen Namen, die auch aioecowitt und die offizielle Ecowitt-Integration verwenden
(z. B. ``temp1c``, ``baromrelhpa``, ``rrain_piezomm``). Imperiale Schlüssel werden über ``IMPERIAL_ALIAS``
auf sie abgebildet.
"""
from __future__ import annotations

import re
from dataclasses import dataclass

# --------------------------------------------------------------------------- Messgrößen
# kind -> (Einheit, device_class, state_class, Symbol, Nachkommastellen, Kategorie)
# device_class und state_class sind die Werte der Home-Assistant-Enums als Text.
KINDS: dict[str, tuple[str | None, str | None, str | None, str | None, int | None, str | None]] = {
    "temperature": ("°C", "temperature", "measurement", None, 1, None),
    "humidity": ("%", "humidity", "measurement", None, 0, None),
    "dew_point": ("°C", "temperature", "measurement", "mdi:thermometer-water", 1, None),
    "feels_like": ("°C", "temperature", "measurement", "mdi:thermometer-lines", 1, None),
    "wind_chill": ("°C", "temperature", "measurement", "mdi:snowflake-thermometer", 1, None),
    "heat_index": ("°C", "temperature", "measurement", "mdi:sun-thermometer-outline", 1, None),
    "indoor_temperature": ("°C", "temperature", "measurement", "mdi:home-thermometer-outline", 1, None),
    "indoor_humidity": ("%", "humidity", "measurement", "mdi:home-percent-outline", 0, None),
    "indoor_dew_point": ("°C", "temperature", "measurement", "mdi:thermometer-water", 1, None),
    "pressure_relative": ("hPa", "atmospheric_pressure", "measurement", "mdi:gauge", 1, None),
    "pressure_absolute": ("hPa", "atmospheric_pressure", "measurement", "mdi:gauge", 1, None),
    "vpd": ("hPa", "pressure", "measurement", "mdi:water-percent-alert", 2, None),
    "wind_speed": ("km/h", "wind_speed", "measurement", "mdi:weather-windy", 1, None),
    "wind_speed_avg10m": ("km/h", "wind_speed", "measurement", "mdi:weather-windy", 1, None),
    "wind_gust": ("km/h", "wind_speed", "measurement", "mdi:weather-windy-variant", 1, None),
    "wind_gust_max_daily": ("km/h", "wind_speed", "measurement", "mdi:weather-windy-variant", 1, None),
    "wind_direction": ("°", "wind_direction", "measurement_angle", "mdi:compass-outline", 0, None),
    "wind_direction_avg10m": ("°", "wind_direction", "measurement_angle", "mdi:compass-outline", 0, None),
    "wind_direction_cardinal": (None, "enum", None, "mdi:compass-rose", None, None),
    "solar_radiation": ("W/m²", "irradiance", "measurement", "mdi:white-balance-sunny", 1, None),
    "illuminance": ("lx", "illuminance", "measurement", "mdi:brightness-5", 0, None),
    "uv_index": ("UV index", None, "measurement", "mdi:sun-wireless-outline", 0, None),
    "rain_rate": ("mm/h", "precipitation_intensity", "measurement", "mdi:weather-pouring", 1, None),
    "rain_event": ("mm", "precipitation", "total_increasing", "mdi:weather-rainy", 1, None),
    "rain_hourly": ("mm", "precipitation", "measurement", "mdi:weather-rainy", 1, None),
    "rain_daily": ("mm", "precipitation", "total_increasing", "mdi:weather-rainy", 1, None),
    "rain_weekly": ("mm", "precipitation", "total_increasing", "mdi:weather-rainy", 1, None),
    "rain_monthly": ("mm", "precipitation", "total_increasing", "mdi:weather-rainy", 1, None),
    "rain_yearly": ("mm", "precipitation", "total_increasing", "mdi:weather-rainy", 1, None),
    "rain_total": ("mm", "precipitation", "total_increasing", "mdi:weather-rainy", 1, None),
    "rain_24h": ("mm", "precipitation", "measurement", "mdi:weather-rainy", 1, None),
    "capacitor_voltage": ("V", "voltage", "measurement", "mdi:flash-triangle-outline", 2, "diagnostic"),
    "battery": ("%", "battery", "measurement", None, 0, "diagnostic"),
    "battery_voltage": ("V", "voltage", "measurement", "mdi:battery-charging-outline", 2, "diagnostic"),
    "soil_moisture": ("%", "moisture", "measurement", "mdi:water-percent", 0, None),
    "soil_ad": (None, None, "measurement", "mdi:sine-wave", 0, "diagnostic"),
    "soil_ec": ("µS/cm", "conductivity", "measurement", "mdi:flash-outline", 0, None),
    "soil_ec_ad": (None, None, "measurement", "mdi:sine-wave", 0, "diagnostic"),
    "soil_temperature": ("°C", "temperature", "measurement", "mdi:thermometer-probe", 1, None),
    "lightning_distance": ("km", "distance", "measurement", "mdi:map-marker-distance", 0, None),
    "lightning_count": (None, None, "total_increasing", "mdi:flash", 0, None),
    "lightning_last": (None, "timestamp", None, "mdi:flash-alert-outline", None, None),
    "pm25": ("µg/m³", "pm25", "measurement", None, 1, None),
    "pm25_avg24h": ("µg/m³", "pm25", "measurement", None, 1, None),
    "pm10": ("µg/m³", "pm10", "measurement", None, 1, None),
    "pm10_avg24h": ("µg/m³", "pm10", "measurement", None, 1, None),
    "pm1": ("µg/m³", "pm1", "measurement", None, 1, None),
    "pm1_avg24h": ("µg/m³", "pm1", "measurement", None, 1, None),
    "pm4": ("µg/m³", None, "measurement", "mdi:air-filter", 1, None),
    "pm4_avg24h": ("µg/m³", None, "measurement", "mdi:air-filter", 1, None),
    "co2": ("ppm", "carbon_dioxide", "measurement", None, 0, None),
    "co2_avg24h": ("ppm", "carbon_dioxide", "measurement", None, 0, None),
    "leaf_wetness": ("%", None, "measurement", "mdi:leaf", 0, None),
    "depth": ("mm", "distance", "measurement", "mdi:arrow-expand-vertical", 0, None),
    "depth_index": ("mm", "distance", "measurement", "mdi:chart-bell-curve", 0, None),
    "air_gap": ("mm", "distance", "measurement", "mdi:arrow-collapse-vertical", 0, None),
    "heater_count": (None, None, "total_increasing", "mdi:radiator", 0, "diagnostic"),
    "black_globe_temperature": ("°C", "temperature", "measurement", "mdi:circle-slice-8", 1, None),
    "wet_bulb_globe_temperature": ("°C", "temperature", "measurement", "mdi:thermometer-water", 1, None),
    "runtime": ("s", "duration", "measurement", "mdi:timer-outline", 0, "diagnostic"),
    "heap": ("B", "data_size", "measurement", "mdi:memory", 0, "diagnostic"),
    "interval": ("s", "duration", "measurement", "mdi:timer-sync-outline", 0, "diagnostic"),
    "unknown": (None, None, None, "mdi:help-box-outline", None, "diagnostic"),
}

# Binärsensoren: kind -> (device_class, Kategorie)
BINARY_KINDS: dict[str, tuple[str, str | None]] = {
    "raining": ("moisture", None),
    "leak": ("moisture", None),
    "battery_low": ("battery", "diagnostic"),
}

CARDINALS = ("N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW")


@dataclass(frozen=True)
class Reading:
    """Beschreibung eines Werts."""

    key: str
    slot: str           # Gerät, z. B. "gateway", "outdoor", "wh31_3"
    kind: str           # Messgröße und Übersetzungsschlüssel
    platform: str = "sensor"
    derived: bool = False


# --------------------------------------------------------------------------- Geräte
# Gerätetyp -> (Standardmodell, Symbol, Reihenfolge)
DEVICE_TYPES: dict[str, tuple[str, str, int]] = {
    "gateway": ("Gateway", "mdi:router-wireless", 0),
    "outdoor": ("Außensensor", "mdi:weather-partly-cloudy", 1),
    "rain": ("WH40", "mdi:weather-rainy", 2),
    "wh57": ("WH57", "mdi:flash", 3),
    "wh31": ("WH31", "mdi:thermometer", 10),
    "wn34": ("WN34", "mdi:thermometer-probe", 20),
    "wh51": ("WH51", "mdi:sprout", 30),
    "wh52": ("WH52", "mdi:sprout-outline", 31),
    "wh41": ("WH41", "mdi:air-filter", 40),
    "wh45": ("WH45", "mdi:molecule-co2", 41),
    "wh55": ("WH55", "mdi:water-alert", 50),
    "wn35": ("WN35", "mdi:leaf", 51),
    "wh54": ("WH54", "mdi:arrow-expand-vertical", 52),
    "wn38": ("WN38", "mdi:circle-slice-8", 53),
    "wh25": ("WH25", "mdi:home-thermometer", 54),
    "unknown": ("?", "mdi:help-circle-outline", 99),
}

# Welcher Batterieschlüssel verrät das Modell des Außensensors (erste Übereinstimmung gewinnt)
OUTDOOR_MODELS = (
    ("wh90batt", "WS90"),
    ("ws90cap_volt", "WS90"),
    ("wh85batt", "WS85"),
    ("ws85cap_volt", "WS85"),
    ("wh80batt", "WS80"),
    ("wh65batt", "WH65"),
    ("wh68batt", "WS68"),
    ("wh26batt", "WH32"),
)


def slot_type(slot: str) -> str:
    return slot.split("_", 1)[0]


def slot_channel(slot: str) -> int | None:
    part = slot.split("_", 1)
    return int(part[1]) if len(part) == 2 and part[1].isdigit() else None


# --------------------------------------------------------------------------- Regeln
# (Muster, Gerät mit {n} für den Kanal, kind, Plattform)
_RULES: list[tuple[str, str, str, str]] = [
    # Gateway / Konsole
    (r"tempinc", "gateway", "indoor_temperature", "sensor"),
    (r"humidityin", "gateway", "indoor_humidity", "sensor"),
    (r"dewpointinc", "gateway", "indoor_dew_point", "sensor"),
    (r"baromrelhpa", "gateway", "pressure_relative", "sensor"),
    (r"baromabshpa", "gateway", "pressure_absolute", "sensor"),
    (r"co2in", "gateway", "co2", "sensor"),
    (r"co2in_24h", "gateway", "co2_avg24h", "sensor"),
    (r"console_batt", "gateway", "battery_voltage", "sensor"),
    (r"runtime", "gateway", "runtime", "sensor"),
    (r"heap", "gateway", "heap", "sensor"),
    (r"interval", "gateway", "interval", "sensor"),
    # Außensensor (WS90, WS85, WS80, WH65 …)
    (r"tempc", "outdoor", "temperature", "sensor"),
    (r"humidity", "outdoor", "humidity", "sensor"),
    (r"dewpointc", "outdoor", "dew_point", "sensor"),
    (r"tempfeelsc", "outdoor", "feels_like", "sensor"),
    (r"windchillc", "outdoor", "wind_chill", "sensor"),
    (r"heatindexc", "outdoor", "heat_index", "sensor"),
    (r"vpd", "outdoor", "vpd", "sensor"),
    (r"winddir", "outdoor", "wind_direction", "sensor"),
    (r"winddir_avg10m", "outdoor", "wind_direction_avg10m", "sensor"),
    (r"winddir_cardinal", "outdoor", "wind_direction_cardinal", "sensor"),
    (r"windspeedkmh", "outdoor", "wind_speed", "sensor"),
    (r"windspdkmh_avg10m", "outdoor", "wind_speed_avg10m", "sensor"),
    (r"windgustkmh", "outdoor", "wind_gust", "sensor"),
    (r"maxdailygustkmh", "outdoor", "wind_gust_max_daily", "sensor"),
    (r"solarradiation", "outdoor", "solar_radiation", "sensor"),
    (r"solarradiation_lux", "outdoor", "illuminance", "sensor"),
    (r"uv", "outdoor", "uv_index", "sensor"),
    (r"rrain_piezomm", "outdoor", "rain_rate", "sensor"),
    (r"erain_piezomm", "outdoor", "rain_event", "sensor"),
    (r"hrain_piezomm", "outdoor", "rain_hourly", "sensor"),
    (r"drain_piezomm", "outdoor", "rain_daily", "sensor"),
    (r"wrain_piezomm", "outdoor", "rain_weekly", "sensor"),
    (r"mrain_piezomm", "outdoor", "rain_monthly", "sensor"),
    (r"yrain_piezomm", "outdoor", "rain_yearly", "sensor"),
    (r"total_piezomm", "outdoor", "rain_total", "sensor"),
    (r"last24hrain_piezomm", "outdoor", "rain_24h", "sensor"),
    (r"srain_piezo", "outdoor", "raining", "binary_sensor"),
    (r"ws90cap_volt", "outdoor", "capacitor_voltage", "sensor"),
    (r"ws85cap_volt", "outdoor", "capacitor_voltage", "sensor"),
    (r"wh90batt", "outdoor", "battery_voltage", "sensor"),
    (r"wh85batt", "outdoor", "battery_voltage", "sensor"),
    (r"wh80batt", "outdoor", "battery_voltage", "sensor"),
    (r"wh68batt", "outdoor", "battery_voltage", "sensor"),
    (r"wh65batt", "outdoor", "battery_low", "binary_sensor"),
    (r"wh26batt", "outdoor", "battery_low", "binary_sensor"),
    # Klassischer Regenmesser (WH40, WN20, Kippwaage im WH65)
    (r"rainratemm", "rain", "rain_rate", "sensor"),
    (r"eventrainmm", "rain", "rain_event", "sensor"),
    (r"hourlyrainmm", "rain", "rain_hourly", "sensor"),
    (r"dailyrainmm", "rain", "rain_daily", "sensor"),
    (r"weeklyrainmm", "rain", "rain_weekly", "sensor"),
    (r"monthlyrainmm", "rain", "rain_monthly", "sensor"),
    (r"yearlyrainmm", "rain", "rain_yearly", "sensor"),
    (r"totalrainmm", "rain", "rain_total", "sensor"),
    (r"last24hrainmm", "rain", "rain_24h", "sensor"),
    (r"wh40batt", "rain", "battery_voltage", "sensor"),
    (r"wn20batt", "rain", "battery_voltage", "sensor"),
    # Blitz (WH57)
    (r"lightning", "wh57", "lightning_distance", "sensor"),
    (r"lightning_num", "wh57", "lightning_count", "sensor"),
    (r"lightning_time", "wh57", "lightning_last", "sensor"),
    (r"wh57batt", "wh57", "battery", "sensor"),
    # Thermo-Hygrometer (WH31, WN31, WN30) Kanal 1–8
    (r"temp(?P<n>[1-8])c", "wh31_{n}", "temperature", "sensor"),
    (r"humidity(?P<n>[1-8])", "wh31_{n}", "humidity", "sensor"),
    (r"dewpoint(?P<n>[1-8])c", "wh31_{n}", "dew_point", "sensor"),
    (r"batt(?P<n>[1-8])", "wh31_{n}", "battery_low", "binary_sensor"),
    # Temperaturfühler (WN34) Kanal 1–8
    (r"tf_ch(?P<n>[1-8])c", "wn34_{n}", "soil_temperature", "sensor"),
    (r"tf_batt(?P<n>[1-8])", "wn34_{n}", "battery_voltage", "sensor"),
    # Bodenfeuchte (WH51) Kanal 1–16
    (r"soilmoisture(?P<n>\d{1,2})", "wh51_{n}", "soil_moisture", "sensor"),
    (r"soilad(?P<n>\d{1,2})", "wh51_{n}", "soil_ad", "sensor"),
    (r"soilbatt(?P<n>\d{1,2})", "wh51_{n}", "battery_voltage", "sensor"),
    # Boden mit Leitfähigkeit (WH52) Kanal 1–16
    (r"soil_ec_hum(?P<n>\d{1,2})", "wh52_{n}", "soil_moisture", "sensor"),
    (r"soil_ec_hum_ad(?P<n>\d{1,2})", "wh52_{n}", "soil_ad", "sensor"),
    (r"soil_ec(?P<n>\d{1,2})", "wh52_{n}", "soil_ec", "sensor"),
    (r"soil_ec_ad(?P<n>\d{1,2})", "wh52_{n}", "soil_ec_ad", "sensor"),
    (r"soil_ec_temp(?P<n>\d{1,2})c", "wh52_{n}", "soil_temperature", "sensor"),
    (r"soil_ec_batt(?P<n>\d{1,2})", "wh52_{n}", "battery_voltage", "sensor"),
    # Feinstaub (WH41/WH43) Kanal 1–4
    (r"pm25_ch(?P<n>[1-4])", "wh41_{n}", "pm25", "sensor"),
    (r"pm25_avg_24h_ch(?P<n>[1-4])", "wh41_{n}", "pm25_avg24h", "sensor"),
    (r"pm25batt(?P<n>[1-8])", "wh41_{n}", "battery", "sensor"),
    # CO2 und Luftqualität (WH45/WH46)
    (r"tf_co2c", "wh45", "temperature", "sensor"),
    (r"humi_co2", "wh45", "humidity", "sensor"),
    (r"pm25_co2", "wh45", "pm25", "sensor"),
    (r"pm25_24h_co2", "wh45", "pm25_avg24h", "sensor"),
    (r"pm10_co2", "wh45", "pm10", "sensor"),
    (r"pm10_24h_co2", "wh45", "pm10_avg24h", "sensor"),
    (r"pm1_co2", "wh45", "pm1", "sensor"),
    (r"pm1_24h_co2", "wh45", "pm1_avg24h", "sensor"),
    (r"pm4_co2", "wh45", "pm4", "sensor"),
    (r"pm4_24h_co2", "wh45", "pm4_avg24h", "sensor"),
    (r"co2", "wh45", "co2", "sensor"),
    (r"co2_24h", "wh45", "co2_avg24h", "sensor"),
    (r"co2_batt", "wh45", "battery", "sensor"),
    # Leckage (WH55) Kanal 1–4
    (r"leak_ch(?P<n>[1-4])", "wh55_{n}", "leak", "binary_sensor"),
    (r"leakbatt(?P<n>[1-4])", "wh55_{n}", "battery", "sensor"),
    # Blattnässe (WN35) Kanal 1–8
    (r"leafwetness_ch(?P<n>[1-8])", "wn35_{n}", "leaf_wetness", "sensor"),
    (r"leaf_batt(?P<n>[1-8])", "wn35_{n}", "battery_voltage", "sensor"),
    # Abstand / Schneehöhe (WH54) Kanal 1–4
    (r"depth_ch(?P<n>[1-4])", "wh54_{n}", "depth", "sensor"),
    (r"thi_ch(?P<n>[1-4])", "wh54_{n}", "depth_index", "sensor"),
    (r"air_ch(?P<n>[1-4])", "wh54_{n}", "air_gap", "sensor"),
    (r"ldsheat_ch(?P<n>[1-4])", "wh54_{n}", "heater_count", "sensor"),
    (r"ldsbatt(?P<n>[1-4])", "wh54_{n}", "battery_voltage", "sensor"),
    # Globethermometer (WN38)
    (r"bgtc", "wn38", "black_globe_temperature", "sensor"),
    (r"wbgtc", "wn38", "wet_bulb_globe_temperature", "sensor"),
    (r"bgtbatt", "wn38", "battery_voltage", "sensor"),
    # Innensensor (WH25/WH32 innen)
    (r"wh25batt", "wh25", "battery_low", "binary_sensor"),
]
_COMPILED = [(re.compile(f"^{p}$"), slot, kind, platform) for p, slot, kind, platform in _RULES]

# Werte, die aus anderen berechnet werden (in der Karte gekennzeichnet)
DERIVED_KEYS = {
    "dewpointc", "dewpointinc", "tempfeelsc", "windchillc", "heatindexc", "winddir_cardinal",
    "solarradiation_lux", "total_piezomm",
} | {f"dewpoint{n}c" for n in range(1, 9)}

# Schlüssel, die nur die Station beschreiben und nie ein Sensor werden
META_KEYS = {
    "PASSKEY", "stationtype", "model", "freq", "dateutc", "fields", "ws90_ver", "ws85_ver", "ws80_ver",
    "wh90_ver", "wh85_ver", "wh80_ver", "rstreason",
}

# Imperiale (und rohe) Schlüssel -> metrischer Schlüssel. Für die Quelle „Ecowitt-Integration“, wenn
# Home Assistant mit imperialen Einheiten läuft, und um rohe Werte nicht doppelt anzulegen.
IMPERIAL_ALIAS: dict[str, str] = {
    "tempf": "tempc", "tempinf": "tempinc", "tempfeelsf": "tempfeelsc", "dewpointf": "dewpointc",
    "dewpointinf": "dewpointinc", "windchillf": "windchillc", "baromrelin": "baromrelhpa",
    "baromabsin": "baromabshpa", "windspeedmph": "windspeedkmh", "windgustmph": "windgustkmh",
    "maxdailygust": "maxdailygustkmh", "windspdmph_avg10m": "windspdkmh_avg10m", "lightning_mi": "lightning",
    "tf_co2": "tf_co2c", "bgt": "bgtc", "wbgt": "wbgtc",
    "rainratein": "rainratemm", "eventrainin": "eventrainmm", "hourlyrainin": "hourlyrainmm",
    "dailyrainin": "dailyrainmm", "weeklyrainin": "weeklyrainmm", "monthlyrainin": "monthlyrainmm",
    "yearlyrainin": "yearlyrainmm", "totalrainin": "totalrainmm", "last24hrainin": "last24hrainmm",
    "rrain_piezo": "rrain_piezomm", "erain_piezo": "erain_piezomm", "hrain_piezo": "hrain_piezomm",
    "drain_piezo": "drain_piezomm", "wrain_piezo": "wrain_piezomm", "mrain_piezo": "mrain_piezomm",
    "yrain_piezo": "yrain_piezomm", "last24hrain_piezo": "last24hrain_piezomm", "total_piezo": "total_piezomm",
}
for _n in range(1, 9):
    IMPERIAL_ALIAS[f"temp{_n}f"] = f"temp{_n}c"
    IMPERIAL_ALIAS[f"dewpoint{_n}f"] = f"dewpoint{_n}c"
    IMPERIAL_ALIAS[f"tf_ch{_n}"] = f"tf_ch{_n}c"
for _n in range(1, 17):
    IMPERIAL_ALIAS[f"soil_ec_temp{_n}"] = f"soil_ec_temp{_n}c"


def describe(key: str) -> Reading | None:
    """Beschreibung eines metrischen Schlüssels oder None, wenn er unbekannt ist."""
    for rx, slot, kind, platform in _COMPILED:
        m = rx.match(key)
        if m:
            n = m.groupdict().get("n")
            return Reading(key, slot.format(n=int(n)) if n else slot, kind, platform, key in DERIVED_KEYS)
    return None


def canonical(key: str) -> str:
    """Imperialen Schlüssel auf den metrischen abbilden."""
    return IMPERIAL_ALIAS.get(key, key)


# --------------------------------------------------------------------------- Batterie
# Art der Batterieanzeige je Schlüssel:
#   binary  0 = in Ordnung, 1 = schwach (WH31, WH65, WH25, WH26)
#   level   Stufe 0–5, 6 = Netzteil (WH57, WH41, WH55, WH45)
#   voltage Spannung, Prozent wird aus einer Kurve geschätzt (experimentell „battery_estimate“)
# Spannungskurven (leer -> voll), bewusst einfach gehalten und als Schätzung gekennzeichnet:
VOLTAGE_CURVES = {
    "cell1": (1.0, 1.4),   # eine AA/AAA-Zelle: WH51, WN34, WH52, WN35, WH40, WN20, WN38
    "cell2": (2.0, 2.8),   # zwei Zellen bzw. Kondensator-Sensoren: WS90, WS85, WS80, WS68, WH54
    "console": (3.4, 4.2), # Akku der Konsole
}


def battery_info(key: str, value: float | int | None) -> dict | None:
    """Batteriestand aus einem Rohwert. Liefert kind, raw, percent (geschätzt oder None), low (bei binary)."""
    if value is None:
        return None
    try:
        v = float(value)
    except (TypeError, ValueError):
        return None
    if re.match(r"^(batt[1-8]|wh25batt|wh26batt|wh65batt)$", key):
        return {"kind": "binary", "raw": int(v), "percent": None, "low": v >= 1}
    if re.match(r"^(wh57batt|pm25batt\d|leakbatt\d|co2_batt)$", key):
        level = int(v)
        if level >= 6:
            return {"kind": "level", "raw": level, "percent": 100, "low": False, "dc": True}
        return {"kind": "level", "raw": level, "percent": max(0, min(5, level)) * 20, "low": level <= 1}
    if key == "console_batt":
        curve = VOLTAGE_CURVES["console"]
    elif re.match(r"^(wh90batt|wh85batt|wh80batt|wh68batt|ldsbatt\d)$", key):
        curve = VOLTAGE_CURVES["cell2"]
    elif re.match(r"^(soilbatt\d+|tf_batt\d|soil_ec_batt\d+|leaf_batt\d|wh40batt|wn20batt|bgtbatt)$", key):
        curve = VOLTAGE_CURVES["cell1"]
    else:
        return None
    lo, hi = curve
    pct = round(max(0.0, min(100.0, (v - lo) / (hi - lo) * 100)))
    return {"kind": "voltage", "raw": round(v, 2), "percent": pct, "low": None}


def is_battery_key(key: str) -> bool:
    return battery_info(key, 0) is not None
