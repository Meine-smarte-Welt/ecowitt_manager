# SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): 62d2b675112928753faf601242c1f981325f4dccaa8bba36413e16a5472ddf9f
"""Umrechnung der Ecowitt-Rohdaten (imperial, als Text) in metrische Werte und abgeleitete Größen.

Ohne Home-Assistant-Importe, damit sie sich direkt testen lässt. Die Formeln für Taupunkt, Windchill und
gefühlte Temperatur folgen denen, die auch aioecowitt (über meteocalc) verwendet, damit die Werte zur
offiziellen Integration passen.
"""
from __future__ import annotations

import math
from datetime import UTC, datetime
from typing import Any

from .catalog import CARDINALS, META_KEYS

INCH_MM = 25.4
INHG_HPA = 33.86  # wie aioecowitt, damit die Werte zur offiziellen Integration passen
MPH_KMH = 1.609344
WM2_LUX = 0.0079  # wie aioecowitt


def _num(value: Any) -> float | None:
    if value is None:
        return None
    s = str(value).strip()
    if s == "" or s.lower() in ("none", "null", "nan", "--", "-"):
        return None
    try:
        f = float(s)
    except ValueError:
        return None
    return None if math.isnan(f) or math.isinf(f) else f


def f_to_c(f: float) -> float:
    return (f - 32.0) * 5.0 / 9.0


def c_to_f(c: float) -> float:
    return c * 9.0 / 5.0 + 32.0


def dew_point_c(temp_c: float, rh: float) -> float | None:
    """Taupunkt nach Magnus (wie meteocalc)."""
    if rh is None or rh <= 0:
        return None
    a, b = 17.27, 237.7
    alpha = (a * temp_c) / (b + temp_c) + math.log(rh / 100.0)
    return (b * alpha) / (a - alpha)


def wind_chill_f(temp_f: float, wind_mph: float) -> float | None:
    """Windchill nach NWS, nur definiert bis 50 °F und ab 3 mph (sonst None, wie meteocalc)."""
    if temp_f > 50 or wind_mph < 3:
        return None
    v = wind_mph ** 0.16
    return 35.74 + 0.6215 * temp_f - 35.75 * v + 0.4275 * temp_f * v


def heat_index_f(temp_f: float, rh: float) -> float:
    """Hitzeindex nach NWS (Rothfusz mit Korrekturen)."""
    hi = 0.5 * (temp_f + 61.0 + (temp_f - 68.0) * 1.2 + rh * 0.094)
    if (hi + temp_f) / 2 < 80:
        return hi
    hi = (-42.379 + 2.04901523 * temp_f + 10.14333127 * rh - 0.22475541 * temp_f * rh
          - 6.83783e-3 * temp_f ** 2 - 5.481717e-2 * rh ** 2 + 1.22874e-3 * temp_f ** 2 * rh
          + 8.5282e-4 * temp_f * rh ** 2 - 1.99e-6 * temp_f ** 2 * rh ** 2)
    if rh < 13 and 80 <= temp_f <= 112:
        hi -= ((13 - rh) / 4) * math.sqrt((17 - abs(temp_f - 95.0)) / 17)
    elif rh > 85 and 80 <= temp_f <= 87:
        hi += ((rh - 85) / 10) * ((87 - temp_f) / 5)
    return hi


def feels_like_f(temp_f: float, rh: float, wind_mph: float) -> float:
    """Gefühlte Temperatur wie meteocalc: Windchill bei Kälte, Hitzeindex bei Wärme, sonst Lufttemperatur."""
    if temp_f <= 50 and wind_mph >= 3:
        wc = wind_chill_f(temp_f, wind_mph)
        return wc if wc is not None else temp_f
    if temp_f >= 80:
        return heat_index_f(temp_f, rh)
    return temp_f


def cardinal(deg: float | None) -> str | None:
    if deg is None:
        return None
    return CARDINALS[int((deg % 360) / 22.5 + 0.5) % 16]


# Schlüssel mit einfacher Umrechnung: roh -> (metrischer Schlüssel, Funktion, Nachkommastellen)
_TEMP_F = ["tempf", "tempinf", "tf_co2", "bgt", "wbgt"] + [f"temp{n}f" for n in range(1, 9)] \
    + [f"tf_ch{n}" for n in range(1, 9)] + [f"soil_ec_temp{n}" for n in range(1, 17)]
_RAIN_IN = ["rainratein", "eventrainin", "hourlyrainin", "dailyrainin", "weeklyrainin", "monthlyrainin",
            "yearlyrainin", "totalrainin", "last24hrainin"]
_PIEZO_IN = ["rrain_piezo", "erain_piezo", "hrain_piezo", "drain_piezo", "wrain_piezo", "mrain_piezo",
             "yrain_piezo", "last24hrain_piezo", "total_piezo"]
_SPEED = {"windspeedmph": "windspeedkmh", "windgustmph": "windgustkmh", "maxdailygust": "maxdailygustkmh",
          "windspdmph_avg10m": "windspdkmh_avg10m"}
_PRESSURE = {"baromrelin": "baromrelhpa", "baromabsin": "baromabshpa"}

_INT_KEYS = {"humidity", "humidityin", "humi_co2", "winddir", "winddir_avg10m", "uv", "lightning_num",
             "lightning", "runtime", "heap", "interval", "co2", "co2_24h", "co2in", "co2in_24h", "srain_piezo",
             "wh57batt", "co2_batt"}


def _metric_key(raw_key: str) -> str | None:
    if raw_key in _TEMP_F:
        if raw_key.startswith("tf_ch"):
            return raw_key + "c"
        if raw_key.startswith("soil_ec_temp"):
            return raw_key + "c"
        if raw_key == "tf_co2":
            return "tf_co2c"
        if raw_key in ("bgt", "wbgt"):
            return raw_key + "c"
        return raw_key[:-1] + "c"
    if raw_key in _RAIN_IN:
        return raw_key[:-2] + "mm"
    if raw_key in _PIEZO_IN:
        return raw_key + "mm"
    if raw_key in _SPEED:
        return _SPEED[raw_key]
    if raw_key in _PRESSURE:
        return _PRESSURE[raw_key]
    return None


def extract_station(raw: dict[str, Any]) -> dict[str, Any]:
    """Angaben zur Station (Gateway) aus den Rohdaten."""
    stationtype = str(raw.get("stationtype") or "")
    firmware = stationtype.split("_V", 1)[1] if "_V" in stationtype else None
    sensor_fw = {}
    for k in ("ws90_ver", "ws85_ver", "ws80_ver"):
        if raw.get(k):
            sensor_fw[k[:4]] = str(raw[k])
    return {
        "key": str(raw.get("PASSKEY") or ""),
        "stationtype": stationtype,
        "model": str(raw.get("model") or stationtype.split("_V", 1)[0] or "Ecowitt"),
        "firmware": firmware,
        "frequency": str(raw.get("freq")) if raw.get("freq") else None,
        "sensor_firmware": sensor_fw,
        "dateutc": str(raw.get("dateutc")) if raw.get("dateutc") else None,
    }


def convert(raw: dict[str, Any]) -> dict[str, Any]:
    """Rohwerte -> metrische Werte inklusive abgeleiteter Größen.

    Unbekannte Schlüssel bleiben mit ihrem Zahlenwert (oder Text) erhalten, damit sie als „unbekannt“
    angezeigt werden können. Metadaten der Station werden nicht übernommen.
    """
    out: dict[str, Any] = {}
    for key, value in raw.items():
        if key in META_KEYS:
            continue
        mkey = _metric_key(key)
        num = _num(value)
        if mkey is not None:
            if num is None:
                out[mkey] = None
            elif key in _TEMP_F:
                out[mkey] = round(f_to_c(num), 1)
            elif key in _RAIN_IN or key in _PIEZO_IN:
                out[mkey] = round(num * INCH_MM, 1)
            elif key in _SPEED:
                out[mkey] = round(num * MPH_KMH, 1)
            elif key in _PRESSURE:
                out[mkey] = round(num * INHG_HPA, 1)
            continue
        if key == "vpd":
            out["vpd"] = None if num is None else round(num * INHG_HPA, 2)
        elif key == "lightning_time":
            out["lightning_time"] = (
                datetime.fromtimestamp(int(num), UTC) if num is not None and num > 0 else None
            )
        elif key in _INT_KEYS or key.startswith(("soilmoisture", "soilad", "soil_ec_hum", "soil_ec_ad",
                                                 "leafwetness_ch", "depth_ch", "thi_ch", "air_ch",
                                                 "ldsheat_ch", "leak_ch", "leakbatt", "pm25batt")) \
                or (key.startswith("soil_ec") and key[7:].isdigit()) or (key.startswith("batt") and key[4:].isdigit()) \
                or (key.startswith("humidity") and key[8:].isdigit()):
            out[key] = None if num is None else int(round(num))
        elif num is not None:
            out[key] = round(num, 3) if abs(num) < 100 else round(num, 2)
        else:
            out[key] = str(value) if value not in (None, "") else None
    _derive(out)
    return out


def _derive(d: dict[str, Any]) -> None:
    """Abgeleitete Werte: Taupunkte, gefühlte Temperatur, Windchill, Hitzeindex, Lux, Himmelsrichtung."""
    for t, h, dst in [("tempc", "humidity", "dewpointc"), ("tempinc", "humidityin", "dewpointinc")] + [
        (f"temp{n}c", f"humidity{n}", f"dewpoint{n}c") for n in range(1, 9)
    ]:
        if t in d and h in d:
            if d[t] is None or d[h] is None:
                d[dst] = None
            else:
                dp = dew_point_c(d[t], d[h])
                d[dst] = None if dp is None else round(dp, 1)
    temp, rh, wind = d.get("tempc"), d.get("humidity"), d.get("windspeedkmh")
    if "tempc" in d and "windspeedkmh" in d:
        if temp is None or wind is None:
            d["windchillc"] = None
        else:
            wc = wind_chill_f(c_to_f(temp), wind / MPH_KMH)
            d["windchillc"] = None if wc is None else round(f_to_c(wc), 1)
    if "tempc" in d and "humidity" in d and "windspeedkmh" in d:
        if None in (temp, rh, wind):
            d["tempfeelsc"] = None
        else:
            d["tempfeelsc"] = round(f_to_c(feels_like_f(c_to_f(temp), rh, wind / MPH_KMH)), 1)
    if "tempc" in d and "humidity" in d:
        d["heatindexc"] = None if None in (temp, rh) else round(f_to_c(heat_index_f(c_to_f(temp), rh)), 1)
    if "solarradiation" in d:
        sr = d["solarradiation"]
        d["solarradiation_lux"] = None if sr is None else round(sr / WM2_LUX, 1)
    if "winddir" in d:
        d["winddir_cardinal"] = cardinal(d["winddir"])
