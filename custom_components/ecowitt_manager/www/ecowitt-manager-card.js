// SHA256 (Inhalt ab Zeile 2, d.h. dieser Datei ohne diese erste Zeile): db060c15832bb71da29de2a39326e0f7b2f57726b7a0c0251ad2a1aa55ef4f5b
/* Ecowitt Manager – Karte für Home Assistant (Meine smarte Welt) */
const CARD_VERSION = "0.1.0";
const TAG = "ecowitt-manager-card";
const WS = "ecowitt_manager";
const RELEASES = "https://github.com/Meine-smarte-Welt/ecowitt_manager/releases";

/* Logo: Wolke mit Sonne und Regen in den Farben von „Meine smarte Welt“ */
const LOGO_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><circle cx='256' cy='256' r='256' fill='#fff'/><circle cx='256' cy='256' r='233' fill='none' stroke='#3b6642' stroke-width='30'/><circle cx='305' cy='190' r='78' fill='#ed8c2a'/><g fill='#3b6642'><circle cx='196' cy='282' r='66'/><circle cx='276' cy='250' r='84'/><circle cx='352' cy='296' r='52'/><rect x='130' y='280' width='274' height='68' rx='34'/></g><g stroke='#2e5034' stroke-width='18' stroke-linecap='round'><path d='M196 382l-14 34'/><path d='M256 382l-14 34'/><path d='M316 382l-14 34'/></g></svg>";
const LOGO_URI = "data:image/svg+xml," + encodeURIComponent(LOGO_SVG);

const TAB_ORDER = ["weather", "sensors", "rain", "soil", "battery", "settings"];
const TAB_META = {
  weather: { icon: "mdi:weather-partly-cloudy", label: "tab_weather", exp: "tab_weather" },
  sensors: { icon: "mdi:access-point", label: "tab_sensors", exp: "tab_sensors" },
  rain: { icon: "mdi:weather-rainy", label: "tab_rain", exp: "tab_rain" },
  soil: { icon: "mdi:sprout", label: "tab_soil", exp: "tab_soil" },
  battery: { icon: "mdi:battery-70", label: "tab_battery", exp: "tab_battery" },
  settings: { icon: "mdi:cog", label: "tab_settings", exp: null },
};
const CATEGORY_ICON_COLOR_KEYS = Object.fromEntries(TAB_ORDER.map((k) => [k, `color_icon_${k}`]));
const TYPE_ICON = {
  gateway: "mdi:router-wireless", outdoor: "mdi:weather-partly-cloudy", rain: "mdi:weather-rainy", wh57: "mdi:flash",
  wh31: "mdi:thermometer", wn34: "mdi:thermometer-probe", wh51: "mdi:sprout", wh52: "mdi:sprout-outline",
  wh41: "mdi:air-filter", wh45: "mdi:molecule-co2", wh55: "mdi:water-alert", wn35: "mdi:leaf",
  wh54: "mdi:arrow-expand-vertical", wn38: "mdi:circle-slice-8", wh25: "mdi:home-thermometer", unknown: "mdi:help-circle-outline",
};
/* Hauptwerte je Gerätetyp für die Zeilen (Reihenfolge = Anzeige) */
const MAIN_KINDS = {
  gateway: ["indoor_temperature", "indoor_humidity", "pressure_relative"],
  outdoor: ["temperature", "humidity", "wind_speed", "rain_daily"],
  rain: ["rain_daily", "rain_rate"],
  wh57: ["lightning_distance", "lightning_count"],
  wh31: ["temperature", "humidity"],
  wn34: ["soil_temperature"],
  wh51: ["soil_moisture"],
  wh52: ["soil_moisture", "soil_temperature", "soil_ec"],
  wh41: ["pm25"], wh45: ["co2", "pm25"], wh55: ["leak"], wn35: ["leaf_wetness"], wh54: ["depth"],
  wn38: ["black_globe_temperature", "wet_bulb_globe_temperature"],
};
const WEATHER_TYPES = ["outdoor", "rain", "wh57", "wh31", "wh25", "wh45", "wn38", "wh41"];
const SOIL_TYPES = ["wh51", "wh52", "wn34", "wn35"];
const RAIN_KINDS = ["rain_rate", "rain_event", "rain_hourly", "rain_daily", "rain_24h", "rain_weekly", "rain_monthly", "rain_yearly", "rain_total"];
const CARDINAL_I18N = {
  de: { N: "N", NNE: "NNO", NE: "NO", ENE: "ONO", E: "O", ESE: "OSO", SE: "SO", SSE: "SSO", S: "S", SSW: "SSW", SW: "SW", WSW: "WSW", W: "W", WNW: "WNW", NW: "NW", NNW: "NNW" },
  nl: { N: "N", NNE: "NNO", NE: "NO", ENE: "ONO", E: "O", ESE: "OZO", SE: "ZO", SSE: "ZZO", S: "Z", SSW: "ZZW", SW: "ZW", WSW: "WZW", W: "W", WNW: "WNW", NW: "NW", NNW: "NNW" },
};

const COLOR_CONFIG_KEYS = {
  tab_active: { cssVar: "--em-color-tab-active", fallback: "var(--primary-color, #03a9f4)" },
  success: { cssVar: "--em-color-success", fallback: "var(--success-color, #43a047)" },
  warning: { cssVar: "--em-color-warning", fallback: "var(--warning-color, #ff9800)" },
  error: { cssVar: "--em-color-error", fallback: "var(--error-color, #db4437)" },
  info: { cssVar: "--em-color-info", fallback: "var(--info-color, #039be5)" },
  row_icon: { cssVar: "--em-color-row-icon", fallback: "var(--secondary-text-color, #727272)" },
  live_banner: { cssVar: "--em-color-live-banner", fallback: "var(--state-icon-active-color, #03a9f4)" },
};
const SAFE_COLOR_RE = /^[a-zA-Z0-9#(),.%\-\s]+$/;
function sanitizeColor(v) {
  const t = String(v || "").trim();
  return t && SAFE_COLOR_RE.test(t) ? t : "";
}

const DEFAULTS = {
  title: "Ecowitt Manager", show_title: true, show_icon: true, icon: "", entry_id: "", default_tab: "weather",
  max_rows: 100, zoom: 100, show_stats: true, show_search: true, show_filter_bar: true, default_sort: "type",
  show_col_model: true, show_col_values: true, show_col_battery: true, show_col_last: true, show_diagnostic: true,
  read_only: false,
};
TAB_ORDER.forEach((k) => { DEFAULTS[`show_${k}`] = true; });

/* @@GENERATED-START@@ */
/* Erzeugt aus denselben Texten wie translations/*.json (schlüsselgleich). */
const KIND_I18N = {"de":{"temperature":"Temperatur","humidity":"Luftfeuchtigkeit","dew_point":"Taupunkt","feels_like":"Gefühlte Temperatur","wind_chill":"Windchill","heat_index":"Hitzeindex","indoor_temperature":"Innentemperatur","indoor_humidity":"Innenluftfeuchtigkeit","indoor_dew_point":"Taupunkt innen","pressure_relative":"Luftdruck relativ","pressure_absolute":"Luftdruck absolut","vpd":"Dampfdruckdefizit","wind_speed":"Windgeschwindigkeit","wind_speed_avg10m":"Windgeschwindigkeit 10-Minuten-Mittel","wind_gust":"Windböe","wind_gust_max_daily":"Stärkste Böe heute","wind_direction":"Windrichtung","wind_direction_avg10m":"Windrichtung 10-Minuten-Mittel","wind_direction_cardinal":"Windrichtung (Himmelsrichtung)","solar_radiation":"Sonnenstrahlung","illuminance":"Helligkeit","uv_index":"UV-Index","rain_rate":"Regenrate","rain_event":"Regen Ereignis","rain_hourly":"Regen Stunde","rain_daily":"Regen heute","rain_weekly":"Regen Woche","rain_monthly":"Regen Monat","rain_yearly":"Regen Jahr","rain_total":"Regen gesamt","rain_24h":"Regen 24 Stunden","capacitor_voltage":"Kondensatorspannung","battery":"Batterie","battery_voltage":"Batteriespannung","battery_estimate":"Batterie (geschätzt)","soil_moisture":"Bodenfeuchte","soil_ad":"Bodenfeuchte Rohwert","soil_ec":"Leitfähigkeit","soil_ec_ad":"Leitfähigkeit Rohwert","soil_temperature":"Temperatur Fühler","lightning_distance":"Blitz Entfernung","lightning_count":"Blitze heute","lightning_last":"Letzter Blitz","pm25":"PM2,5","pm25_avg24h":"PM2,5 24-Stunden-Mittel","pm10":"PM10","pm10_avg24h":"PM10 24-Stunden-Mittel","pm1":"PM1","pm1_avg24h":"PM1 24-Stunden-Mittel","pm4":"PM4","pm4_avg24h":"PM4 24-Stunden-Mittel","co2":"CO2","co2_avg24h":"CO2 24-Stunden-Mittel","leaf_wetness":"Blattnässe","depth":"Abstand","depth_index":"Tiefenindex gesamt","air_gap":"Luftspalt","heater_count":"Heizungszähler","black_globe_temperature":"Globetemperatur","wet_bulb_globe_temperature":"WBGT","runtime":"Laufzeit","heap":"Freier Speicher","interval":"Sendeintervall","unknown":"Wert {key}","raining":"Regen","leak":"Leckage","battery_low":"Batterie schwach"},"en":{"temperature":"Temperature","humidity":"Humidity","dew_point":"Dew point","feels_like":"Feels like","wind_chill":"Wind chill","heat_index":"Heat index","indoor_temperature":"Indoor temperature","indoor_humidity":"Indoor humidity","indoor_dew_point":"Indoor dew point","pressure_relative":"Relative pressure","pressure_absolute":"Absolute pressure","vpd":"Vapour pressure deficit","wind_speed":"Wind speed","wind_speed_avg10m":"Wind speed 10-minute average","wind_gust":"Wind gust","wind_gust_max_daily":"Max gust today","wind_direction":"Wind direction","wind_direction_avg10m":"Wind direction 10-minute average","wind_direction_cardinal":"Wind direction (compass)","solar_radiation":"Solar radiation","illuminance":"Illuminance","uv_index":"UV index","rain_rate":"Rain rate","rain_event":"Event rain","rain_hourly":"Hourly rain","rain_daily":"Daily rain","rain_weekly":"Weekly rain","rain_monthly":"Monthly rain","rain_yearly":"Yearly rain","rain_total":"Total rain","rain_24h":"Rain 24 hours","capacitor_voltage":"Capacitor voltage","battery":"Battery","battery_voltage":"Battery voltage","battery_estimate":"Battery (estimated)","soil_moisture":"Soil moisture","soil_ad":"Soil moisture raw value","soil_ec":"Conductivity","soil_ec_ad":"Conductivity raw value","soil_temperature":"Probe temperature","lightning_distance":"Lightning distance","lightning_count":"Lightning strikes today","lightning_last":"Last lightning strike","pm25":"PM2.5","pm25_avg24h":"PM2.5 24-hour average","pm10":"PM10","pm10_avg24h":"PM10 24-hour average","pm1":"PM1","pm1_avg24h":"PM1 24-hour average","pm4":"PM4","pm4_avg24h":"PM4 24-hour average","co2":"CO2","co2_avg24h":"CO2 24-hour average","leaf_wetness":"Leaf wetness","depth":"Distance","depth_index":"Total depth index","air_gap":"Air gap","heater_count":"Heater counter","black_globe_temperature":"Black globe temperature","wet_bulb_globe_temperature":"WBGT","runtime":"Uptime","heap":"Free memory","interval":"Upload interval","unknown":"Value {key}","raining":"Rain","leak":"Leak","battery_low":"Battery low"},"nl":{"temperature":"Temperatuur","humidity":"Luchtvochtigheid","dew_point":"Dauwpunt","feels_like":"Gevoelstemperatuur","wind_chill":"Windchill","heat_index":"Hitte-index","indoor_temperature":"Binnentemperatuur","indoor_humidity":"Luchtvochtigheid binnen","indoor_dew_point":"Dauwpunt binnen","pressure_relative":"Relatieve luchtdruk","pressure_absolute":"Absolute luchtdruk","vpd":"Dampdrukdeficit","wind_speed":"Windsnelheid","wind_speed_avg10m":"Windsnelheid 10-minutengemiddelde","wind_gust":"Windstoot","wind_gust_max_daily":"Sterkste windstoot vandaag","wind_direction":"Windrichting","wind_direction_avg10m":"Windrichting 10-minutengemiddelde","wind_direction_cardinal":"Windrichting (kompas)","solar_radiation":"Zonnestraling","illuminance":"Verlichtingssterkte","uv_index":"UV-index","rain_rate":"Regenintensiteit","rain_event":"Regen gebeurtenis","rain_hourly":"Regen uur","rain_daily":"Regen vandaag","rain_weekly":"Regen week","rain_monthly":"Regen maand","rain_yearly":"Regen jaar","rain_total":"Regen totaal","rain_24h":"Regen 24 uur","capacitor_voltage":"Condensatorspanning","battery":"Batterij","battery_voltage":"Batterijspanning","battery_estimate":"Batterij (geschat)","soil_moisture":"Bodemvocht","soil_ad":"Bodemvocht ruwe waarde","soil_ec":"Geleidbaarheid","soil_ec_ad":"Geleidbaarheid ruwe waarde","soil_temperature":"Temperatuur voeler","lightning_distance":"Bliksem afstand","lightning_count":"Blikseminslagen vandaag","lightning_last":"Laatste bliksem","pm25":"PM2,5","pm25_avg24h":"PM2,5 24-uursgemiddelde","pm10":"PM10","pm10_avg24h":"PM10 24-uursgemiddelde","pm1":"PM1","pm1_avg24h":"PM1 24-uursgemiddelde","pm4":"PM4","pm4_avg24h":"PM4 24-uursgemiddelde","co2":"CO2","co2_avg24h":"CO2 24-uursgemiddelde","leaf_wetness":"Bladnat","depth":"Afstand","depth_index":"Totale diepte-index","air_gap":"Luchtspleet","heater_count":"Verwarmingsteller","black_globe_temperature":"Globetemperatuur","wet_bulb_globe_temperature":"WBGT","runtime":"Looptijd","heap":"Vrij geheugen","interval":"Verzendinterval","unknown":"Waarde {key}","raining":"Regen","leak":"Lekkage","battery_low":"Batterij zwak"}};
const DEV_I18N = {"de":{"outdoor":"Wetterstation {model}","rain":"Regenmesser {model}","wh57":"Blitzsensor","wh45":"Luftqualität {model}","wn38":"Globethermometer","wh25":"Innensensor","wh31_ch":"Thermo-Hygrometer Kanal {channel}","wn34_ch":"Temperaturfühler Kanal {channel}","wh51_ch":"Bodenfeuchte Kanal {channel}","wh52_ch":"Boden-EC Kanal {channel}","wh41_ch":"Feinstaub Kanal {channel}","wh55_ch":"Leckage Kanal {channel}","wn35_ch":"Blattnässe Kanal {channel}","wh54_ch":"Abstand Kanal {channel}"},"en":{"outdoor":"Weather station {model}","rain":"Rain gauge {model}","wh57":"Lightning sensor","wh45":"Air quality {model}","wn38":"Black globe thermometer","wh25":"Indoor sensor","wh31_ch":"Thermo-hygrometer channel {channel}","wn34_ch":"Temperature probe channel {channel}","wh51_ch":"Soil moisture channel {channel}","wh52_ch":"Soil EC channel {channel}","wh41_ch":"Particulate matter channel {channel}","wh55_ch":"Leak channel {channel}","wn35_ch":"Leaf wetness channel {channel}","wh54_ch":"Distance channel {channel}"},"nl":{"outdoor":"Weerstation {model}","rain":"Regenmeter {model}","wh57":"Bliksemsensor","wh45":"Luchtkwaliteit {model}","wn38":"Globethermometer","wh25":"Binnensensor","wh31_ch":"Thermo-hygrometer kanaal {channel}","wn34_ch":"Temperatuurvoeler kanaal {channel}","wh51_ch":"Bodemvocht kanaal {channel}","wh52_ch":"Bodem-EC kanaal {channel}","wh41_ch":"Fijnstof kanaal {channel}","wh55_ch":"Lekkage kanaal {channel}","wn35_ch":"Bladnat kanaal {channel}","wh54_ch":"Afstand kanaal {channel}"}};
const KIND_DEC = {"temperature":1,"humidity":0,"dew_point":1,"feels_like":1,"wind_chill":1,"heat_index":1,"indoor_temperature":1,"indoor_humidity":0,"indoor_dew_point":1,"pressure_relative":1,"pressure_absolute":1,"vpd":2,"wind_speed":1,"wind_speed_avg10m":1,"wind_gust":1,"wind_gust_max_daily":1,"wind_direction":0,"wind_direction_avg10m":0,"solar_radiation":1,"illuminance":0,"uv_index":0,"rain_rate":1,"rain_event":1,"rain_hourly":1,"rain_daily":1,"rain_weekly":1,"rain_monthly":1,"rain_yearly":1,"rain_total":1,"rain_24h":1,"capacitor_voltage":2,"battery":0,"battery_voltage":2,"soil_moisture":0,"soil_ad":0,"soil_ec":0,"soil_ec_ad":0,"soil_temperature":1,"lightning_distance":0,"lightning_count":0,"pm25":1,"pm25_avg24h":1,"pm10":1,"pm10_avg24h":1,"pm1":1,"pm1_avg24h":1,"pm4":1,"pm4_avg24h":1,"co2":0,"co2_avg24h":0,"leaf_wetness":0,"depth":0,"depth_index":0,"air_gap":0,"heater_count":0,"black_globe_temperature":1,"wet_bulb_globe_temperature":1,"runtime":0,"heap":0,"interval":0};
/* @@GENERATED-END@@ */

const I18N = {
  de: {
    tab_weather: "Wetter", tab_sensors: "Sensoren", tab_rain: "Regen", tab_soil: "Boden", tab_battery: "Batterie", tab_settings: "Einstellungen",
    stat_total: "Gesamt", stat_offline: "Offline", stat_battery: "Batterie niedrig",
    search: "Suchen …", sort_type: "Typ", sort_name: "Name", sort_status: "Status", sort_battery: "Batterie",
    status_online: "Online", status_offline: "Offline", status_unknown: "Keine Daten",
    channel: "Kanal {n}", last_seen: "Zuletzt", derived: "berechnet", estimated: "geschätzt",
    bat_ok: "OK", bat_low: "Schwach", bat_critical: "Kritisch", bat_dc: "Netzteil", bat_level: "Stufe {n} von 5",
    badge_low: "Batterie niedrig", badge_critical: "Batterie kritisch",
    ago_now: "gerade eben", ago_s: "vor {n} Sek.", ago_m: "vor {n} Min.", ago_h: "vor {n} Std.", ago_d: "vor {n} Tg.",
    empty_list: "Keine Sensoren in dieser Ansicht.", empty_filter: "Kein Sensor passt zum Filter.",
    more_rows: "… {n} weitere (max_rows)", connecting: "Verbinde mit dem Ecowitt Manager …",
    err_connection: "Keine Verbindung zum Ecowitt Manager: {e}",
    wait_data: "Noch keine Daten. Trage im Gateway unter Weather Services → Customized die Adresse aus Einstellungen → Datenempfang ein (Protokoll Ecowitt).",
    wait_core: "Die offizielle Ecowitt-Integration hat noch keine Entitäten geliefert.",
    warn_core: "Die Ecowitt-Integration „{t}“ ist nicht geladen ({s}).",
    warn_station: "Das Gateway {m} sendet seit {t} keine Daten.",
    w_outdoor: "Außen", w_feels: "Gefühlt", w_dew: "Taupunkt", w_humidity: "Luftfeuchte", w_wind: "Wind", w_gust: "Böe",
    w_max_gust: "Stärkste Böe heute", w_pressure: "Luftdruck", w_sun: "Sonne", w_uv: "UV", w_rain: "Regen heute",
    w_rate: "Rate", w_raining: "Regnet", w_dry: "Trocken", w_lightning: "Blitz", w_lightning_none: "Kein Blitz erfasst",
    w_indoor: "Innen", w_lux: "Helligkeit", w_no_outdoor: "Kein Außensensor gefunden.", w_vpd: "Dampfdruckdefizit",
    w_heat: "Hitzeindex", w_chill: "Windchill", w_last: "Letzter", w_strikes: "{n} heute",
    rain_none: "Kein Regenmesser gefunden.", rain_now: "Regnet gerade", rain_dry: "Kein Regen", rain_piezo: "Piezo",
    soil_none: "Keine Boden- oder Fühlersensoren gefunden.", soil_moist: "Bodenfeuchte", soil_probe: "Temperaturfühler", soil_leaf: "Blattnässe",
    bat_none: "Keine Sensoren mit Batterieangabe.", bat_hint: "Prozentwerte aus der Spannung sind geschätzt. Sensoren mit „OK/Schwach“ melden nur zwei Zustände.",
    acc_info: "Informationen", acc_values: "Messwerte", acc_diag: "Diagnose", acc_version: "App-Version",
    acc_source: "Datenempfang", acc_options: "Optionen", acc_maintenance: "Wartung", acc_events: "Ereignisse",
    acc_feedback: "Rückmeldung und Wunsch", acc_experimental: "Experimentell",
    feedback_hint: "Fehler gefunden oder eine Idee? Das Fenster öffnet feedback.meinesmartewelt.de, gesendet wird erst mit „Absenden“.",
    exp_call: "{n} Funktionen sind noch experimentell und trotzdem aktiv. Fahr mit der Maus über das orange „Experimentell“ (am Handy antippen) und wähle ✓ (funktioniert) oder ✕ (Fehler). Gesendet wird erst nach „Senden“.",
    exp_given: "Rückmeldung gegeben",
    info_model: "Modell", info_type: "Typ", info_channel: "Kanal", info_status: "Status", info_battery: "Batterie",
    info_firmware: "Firmware", info_frequency: "Funkfrequenz", info_station: "Gateway", info_unknown: "Unbekannte Werte",
    open_device: "Gerät öffnen", copy: "Kopieren", copied: "Kopiert",
    ver_integration: "Integration", ver_card: "Karte", ver_latest: "Neueste Version", ver_checked: "Zuletzt geprüft",
    ver_none: "keine gefunden", ver_check_now: "Jetzt prüfen", ver_release: "Release ansehen",
    ver_update_avail: "Neue Version verfügbar. Aktualisiere über HACS und starte Home Assistant neu. Danach Browser neu laden (Strg+F5).",
    ver_mismatch: "Karte und Integration haben unterschiedliche Versionen. Browser-Cache leeren (Strg+F5).",
    ver_check_failed: "Prüfung nicht möglich", ver_ok: "Aktuell", ver_no_release: "Auf GitHub gibt es noch keine Veröffentlichung.",
    src_source: "Datenquelle", src_webhook: "Eigener Empfang (Webhook)", src_ecowitt: "Offizielle Ecowitt-Integration",
    src_last: "Letzte Daten", src_posts: "Datensätze seit Start", src_error: "Letzter Fehler", src_interval: "Sendeintervall",
    src_setup: "So trägst du es im Gateway ein (WS View Plus oder Weboberfläche → Weather Services → Customized):",
    src_proto: "Protokoll", src_server: "Server", src_server_val: "IP-Adresse von Home Assistant", src_port: "Port",
    src_path: "Pfad", src_one_target: "Das Gateway sendet nur an ein eigenes Ziel. Die offizielle Ecowitt-Integration bekommt danach keine neuen Werte mehr.",
    src_path_admin: "Die Adresse sehen nur Administratoren.", src_entry: "Ecowitt-Eintrag", src_entities: "Gelesene Entitäten",
    src_state_loaded: "geladen", src_state_missing: "fehlt", src_unknown_keys: "Unbekannte Werte",
    src_change: "Ändern unter Einstellungen → Geräte & Dienste → Ecowitt Manager → Konfigurieren bzw. Neu konfigurieren.",
    opt_battery_low: "Batterie niedrig ab", opt_battery_critical: "Batterie kritisch ab", opt_offline_delay: "Offline-Meldung nach",
    opt_events: "Ereignisse senden", opt_unknown: "Unbekannte Werte als Sensor", opt_read_only: "Nur lesen (Karte)",
    maint_clear: "Ereignisprotokoll leeren", maint_clear_confirm: "Wirklich leeren?", maint_clear_hint: "Leert die Liste unter „Ereignisse“. Automationen sind nicht betroffen.",
    events_empty: "Noch keine Ereignisse.",
    ev_device_offline: "offline", ev_device_online: "wieder online", ev_device_joined: "neu erkannt", ev_battery_low: "Batterie niedrig",
    ev_rain_started: "Regen beginnt", ev_rain_stopped: "Regen endet", ev_lightning_detected: "Blitz erkannt",
    on: "An", off: "Aus", yes: "Ja", no: "Nein",
    resp_ok: "Erledigt", resp_error: "Fehler: {e}", err_no_admin: "Nur für Administratoren",
  },
  en: {
    tab_weather: "Weather", tab_sensors: "Sensors", tab_rain: "Rain", tab_soil: "Soil", tab_battery: "Battery", tab_settings: "Settings",
    stat_total: "Total", stat_offline: "Offline", stat_battery: "Battery low",
    search: "Search …", sort_type: "Type", sort_name: "Name", sort_status: "Status", sort_battery: "Battery",
    status_online: "Online", status_offline: "Offline", status_unknown: "No data",
    channel: "Channel {n}", last_seen: "Last", derived: "calculated", estimated: "estimated",
    bat_ok: "OK", bat_low: "Low", bat_critical: "Critical", bat_dc: "Mains", bat_level: "Level {n} of 5",
    badge_low: "Battery low", badge_critical: "Battery critical",
    ago_now: "just now", ago_s: "{n} s ago", ago_m: "{n} min ago", ago_h: "{n} h ago", ago_d: "{n} d ago",
    empty_list: "No sensors in this view.", empty_filter: "No sensor matches the filter.",
    more_rows: "… {n} more (max_rows)", connecting: "Connecting to Ecowitt Manager …",
    err_connection: "No connection to Ecowitt Manager: {e}",
    wait_data: "No data yet. In the gateway, enter the address from Settings → Data reception under Weather Services → Customized (protocol Ecowitt).",
    wait_core: "The official Ecowitt integration has not provided any entities yet.",
    warn_core: "The Ecowitt integration “{t}” is not loaded ({s}).",
    warn_station: "The gateway {m} has not sent data since {t}.",
    w_outdoor: "Outdoor", w_feels: "Feels like", w_dew: "Dew point", w_humidity: "Humidity", w_wind: "Wind", w_gust: "Gust",
    w_max_gust: "Max gust today", w_pressure: "Pressure", w_sun: "Sun", w_uv: "UV", w_rain: "Rain today",
    w_rate: "Rate", w_raining: "Raining", w_dry: "Dry", w_lightning: "Lightning", w_lightning_none: "No lightning recorded",
    w_indoor: "Indoor", w_lux: "Illuminance", w_no_outdoor: "No outdoor sensor found.", w_vpd: "Vapour pressure deficit",
    w_heat: "Heat index", w_chill: "Wind chill", w_last: "Last:", w_strikes: "{n} today",
    rain_none: "No rain gauge found.", rain_now: "Raining now", rain_dry: "No rain", rain_piezo: "Piezo",
    soil_none: "No soil or probe sensors found.", soil_moist: "Soil moisture", soil_probe: "Temperature probes", soil_leaf: "Leaf wetness",
    bat_none: "No sensors with battery information.", bat_hint: "Percentages derived from voltage are estimates. Sensors showing “OK/Low” only report two states.",
    acc_info: "Information", acc_values: "Values", acc_diag: "Diagnostics", acc_version: "App version",
    acc_source: "Data reception", acc_options: "Options", acc_maintenance: "Maintenance", acc_events: "Events",
    acc_feedback: "Feedback and wishes", acc_experimental: "Experimental",
    feedback_hint: "Found a bug or have an idea? The window opens feedback.meinesmartewelt.de, nothing is sent until you press “Submit”.",
    exp_call: "{n} features are still experimental but active. Hover over the orange “Experimental” (tap on a phone) and choose ✓ (works) or ✕ (problem). Nothing is sent until you press “Send”.",
    exp_given: "Feedback given",
    info_model: "Model", info_type: "Type", info_channel: "Channel", info_status: "Status", info_battery: "Battery",
    info_firmware: "Firmware", info_frequency: "Radio frequency", info_station: "Gateway", info_unknown: "Unknown values",
    open_device: "Open device", copy: "Copy", copied: "Copied",
    ver_integration: "Integration", ver_card: "Card", ver_latest: "Latest version", ver_checked: "Last checked",
    ver_none: "none found", ver_check_now: "Check now", ver_release: "View release",
    ver_update_avail: "New version available. Update via HACS and restart Home Assistant. Then reload the browser (Ctrl+F5).",
    ver_mismatch: "Card and integration have different versions. Clear the browser cache (Ctrl+F5).",
    ver_check_failed: "Check not possible", ver_ok: "Up to date", ver_no_release: "There is no release on GitHub yet.",
    src_source: "Data source", src_webhook: "Own reception (webhook)", src_ecowitt: "Official Ecowitt integration",
    src_last: "Last data", src_posts: "Data sets since start", src_error: "Last error", src_interval: "Upload interval",
    src_setup: "How to enter it in the gateway (WS View Plus or web interface → Weather Services → Customized):",
    src_proto: "Protocol", src_server: "Server", src_server_val: "IP address of Home Assistant", src_port: "Port",
    src_path: "Path", src_one_target: "The gateway sends to one custom target only. The official Ecowitt integration will then stop receiving new values.",
    src_path_admin: "Only administrators can see the address.", src_entry: "Ecowitt entry", src_entities: "Entities read",
    src_state_loaded: "loaded", src_state_missing: "missing", src_unknown_keys: "Unknown values",
    src_change: "Change under Settings → Devices & services → Ecowitt Manager → Configure or Reconfigure.",
    opt_battery_low: "Battery low from", opt_battery_critical: "Battery critical from", opt_offline_delay: "Report offline after",
    opt_events: "Send events", opt_unknown: "Unknown values as sensor", opt_read_only: "Read only (card)",
    maint_clear: "Clear event log", maint_clear_confirm: "Really clear?", maint_clear_hint: "Clears the list under “Events”. Automations are not affected.",
    events_empty: "No events yet.",
    ev_device_offline: "offline", ev_device_online: "back online", ev_device_joined: "newly detected", ev_battery_low: "battery low",
    ev_rain_started: "rain starts", ev_rain_stopped: "rain stops", ev_lightning_detected: "lightning detected",
    on: "On", off: "Off", yes: "Yes", no: "No",
    resp_ok: "Done", resp_error: "Error: {e}", err_no_admin: "Administrators only",
  },
  nl: {
    tab_weather: "Weer", tab_sensors: "Sensoren", tab_rain: "Regen", tab_soil: "Bodem", tab_battery: "Batterij", tab_settings: "Instellingen",
    stat_total: "Totaal", stat_offline: "Offline", stat_battery: "Batterij laag",
    search: "Zoeken …", sort_type: "Type", sort_name: "Naam", sort_status: "Status", sort_battery: "Batterij",
    status_online: "Online", status_offline: "Offline", status_unknown: "Geen gegevens",
    channel: "Kanaal {n}", last_seen: "Laatst", derived: "berekend", estimated: "geschat",
    bat_ok: "OK", bat_low: "Zwak", bat_critical: "Kritiek", bat_dc: "Netvoeding", bat_level: "Niveau {n} van 5",
    badge_low: "Batterij laag", badge_critical: "Batterij kritiek",
    ago_now: "zojuist", ago_s: "{n} s geleden", ago_m: "{n} min geleden", ago_h: "{n} u geleden", ago_d: "{n} d geleden",
    empty_list: "Geen sensoren in deze weergave.", empty_filter: "Geen sensor past bij het filter.",
    more_rows: "… nog {n} (max_rows)", connecting: "Verbinden met Ecowitt Manager …",
    err_connection: "Geen verbinding met Ecowitt Manager: {e}",
    wait_data: "Nog geen gegevens. Voer in de gateway onder Weather Services → Customized het adres uit Instellingen → Gegevensontvangst in (protocol Ecowitt).",
    wait_core: "De officiële Ecowitt-integratie heeft nog geen entiteiten geleverd.",
    warn_core: "De Ecowitt-integratie „{t}” is niet geladen ({s}).",
    warn_station: "De gateway {m} stuurt sinds {t} geen gegevens.",
    w_outdoor: "Buiten", w_feels: "Gevoel", w_dew: "Dauwpunt", w_humidity: "Luchtvochtigheid", w_wind: "Wind", w_gust: "Windstoot",
    w_max_gust: "Sterkste windstoot vandaag", w_pressure: "Luchtdruk", w_sun: "Zon", w_uv: "UV", w_rain: "Regen vandaag",
    w_rate: "Intensiteit", w_raining: "Het regent", w_dry: "Droog", w_lightning: "Bliksem", w_lightning_none: "Geen bliksem geregistreerd",
    w_indoor: "Binnen", w_lux: "Verlichtingssterkte", w_no_outdoor: "Geen buitensensor gevonden.", w_vpd: "Dampdrukdeficit",
    w_heat: "Hitte-index", w_chill: "Windchill", w_last: "Laatste:", w_strikes: "{n} vandaag",
    rain_none: "Geen regenmeter gevonden.", rain_now: "Het regent nu", rain_dry: "Geen regen", rain_piezo: "Piëzo",
    soil_none: "Geen bodem- of voelersensoren gevonden.", soil_moist: "Bodemvocht", soil_probe: "Temperatuurvoelers", soil_leaf: "Bladnat",
    bat_none: "Geen sensoren met batterij-informatie.", bat_hint: "Percentages uit de spanning zijn geschat. Sensoren met „OK/Zwak” melden maar twee toestanden.",
    acc_info: "Informatie", acc_values: "Meetwaarden", acc_diag: "Diagnose", acc_version: "App-versie",
    acc_source: "Gegevensontvangst", acc_options: "Opties", acc_maintenance: "Onderhoud", acc_events: "Gebeurtenissen",
    acc_feedback: "Feedback en wensen", acc_experimental: "Experimenteel",
    feedback_hint: "Fout gevonden of een idee? Het venster opent feedback.meinesmartewelt.de, er wordt pas verzonden met „Versturen”.",
    exp_call: "{n} functies zijn nog experimenteel en toch actief. Ga met de muis over het oranje „Experimenteel” (op een telefoon tikken) en kies ✓ (werkt) of ✕ (probleem). Er wordt pas na „Versturen” iets verzonden.",
    exp_given: "Feedback gegeven",
    info_model: "Model", info_type: "Type", info_channel: "Kanaal", info_status: "Status", info_battery: "Batterij",
    info_firmware: "Firmware", info_frequency: "Radiofrequentie", info_station: "Gateway", info_unknown: "Onbekende waarden",
    open_device: "Apparaat openen", copy: "Kopiëren", copied: "Gekopieerd",
    ver_integration: "Integratie", ver_card: "Kaart", ver_latest: "Nieuwste versie", ver_checked: "Laatst gecontroleerd",
    ver_none: "geen gevonden", ver_check_now: "Nu controleren", ver_release: "Release bekijken",
    ver_update_avail: "Nieuwe versie beschikbaar. Werk bij via HACS en start Home Assistant opnieuw. Laad daarna de browser opnieuw (Ctrl+F5).",
    ver_mismatch: "Kaart en integratie hebben verschillende versies. Leeg de browsercache (Ctrl+F5).",
    ver_check_failed: "Controle niet mogelijk", ver_ok: "Actueel", ver_no_release: "Er is nog geen release op GitHub.",
    src_source: "Gegevensbron", src_webhook: "Eigen ontvangst (webhook)", src_ecowitt: "Officiële Ecowitt-integratie",
    src_last: "Laatste gegevens", src_posts: "Datasets sinds start", src_error: "Laatste fout", src_interval: "Verzendinterval",
    src_setup: "Zo voer je het in de gateway in (WS View Plus of webinterface → Weather Services → Customized):",
    src_proto: "Protocol", src_server: "Server", src_server_val: "IP-adres van Home Assistant", src_port: "Poort",
    src_path: "Pad", src_one_target: "De gateway stuurt maar naar één eigen doel. De officiële Ecowitt-integratie krijgt daarna geen nieuwe waarden meer.",
    src_path_admin: "Alleen beheerders zien het adres.", src_entry: "Ecowitt-item", src_entities: "Gelezen entiteiten",
    src_state_loaded: "geladen", src_state_missing: "ontbreekt", src_unknown_keys: "Onbekende waarden",
    src_change: "Wijzigen onder Instellingen → Apparaten & diensten → Ecowitt Manager → Configureren of Opnieuw configureren.",
    opt_battery_low: "Batterij laag vanaf", opt_battery_critical: "Batterij kritiek vanaf", opt_offline_delay: "Offline melden na",
    opt_events: "Gebeurtenissen versturen", opt_unknown: "Onbekende waarden als sensor", opt_read_only: "Alleen lezen (kaart)",
    maint_clear: "Gebeurtenissenlog wissen", maint_clear_confirm: "Echt wissen?", maint_clear_hint: "Wist de lijst onder „Gebeurtenissen”. Automatiseringen worden niet beïnvloed.",
    events_empty: "Nog geen gebeurtenissen.",
    ev_device_offline: "offline", ev_device_online: "weer online", ev_device_joined: "nieuw herkend", ev_battery_low: "batterij laag",
    ev_rain_started: "regen begint", ev_rain_stopped: "regen stopt", ev_lightning_detected: "bliksem herkend",
    on: "Aan", off: "Uit", yes: "Ja", no: "Nee",
    resp_ok: "Klaar", resp_error: "Fout: {e}", err_no_admin: "Alleen voor beheerders",
  },
};
const ED_I18N = {
  de: {
    ed_title: "Titel", ed_show_title: "Titel anzeigen", ed_show_icon: "Icon vor dem Titel anzeigen", ed_icon: "Icon (leer = Logo)",
    ed_entry_id: "Eintrag (nur bei mehreren Ecowitt Managern)", ed_default_tab: "Starttab", ed_show_cat: "Kategorie „{c}“ anzeigen",
    ed_group_categories: "Kategorien", ed_group_display: "Darstellung", ed_group_columns: "Spalten", ed_group_edit: "Bearbeiten",
    ed_group_colors: "Farben", ed_colors_hint: "Leer = Farbe des Themes. Erlaubt: Hex, rgb(), hsl(), var(--…).", ed_colors_reset: "Alle Farben zurücksetzen",
    ed_max_rows: "Maximale Zeilen", ed_zoom: "Zoom (%)", ed_show_stats: "Statistik-Chips", ed_show_search: "Suchfeld",
    ed_show_filter_bar: "Sortierauswahl anzeigen", ed_default_sort: "Sortierung beim Start", ed_col_model: "Modell und Kanal", ed_col_values: "Messwerte",
    ed_col_battery: "Batterie", ed_col_last: "Zuletzt gesehen", ed_show_diagnostic: "Diagnosewerte im Popup", ed_read_only: "Nur lesen",
    ed_color_tab_active: "Aktiver Tab", ed_color_success: "Grün (OK)", ed_color_warning: "Orange (Warnung)", ed_color_error: "Rot (Fehler)",
    ed_color_info: "Blau (Info)", ed_color_row_icon: "Zeilensymbole (alle)", ed_color_live_banner: "Banner", ed_color_icon: "Symbol „{c}“",
    ed_version: "Karte {c} · Integration {i}", ed_version_unknown: "Karte {c} · Integration nicht erreichbar",
    ed_update_warn: "Version {v} ist verfügbar. Aktualisiere über HACS und starte Home Assistant neu.",
    ed_mismatch_warn: "Karte und Integration haben unterschiedliche Versionen. Browser-Cache leeren (Strg+F5).",
    ed_exp_hint: "Experimentelle Funktionen sind immer aktiv und in der Karte gekennzeichnet. Kategorien ohne passende Sensoren blendet die Karte automatisch aus.",
  },
  en: {
    ed_title: "Title", ed_show_title: "Show title", ed_show_icon: "Show icon before the title", ed_icon: "Icon (empty = logo)",
    ed_entry_id: "Entry (only with several Ecowitt Managers)", ed_default_tab: "Start tab", ed_show_cat: "Show category “{c}”",
    ed_group_categories: "Categories", ed_group_display: "Display", ed_group_columns: "Columns", ed_group_edit: "Editing",
    ed_group_colors: "Colours", ed_colors_hint: "Empty = theme colour. Allowed: hex, rgb(), hsl(), var(--…).", ed_colors_reset: "Reset all colours",
    ed_max_rows: "Maximum rows", ed_zoom: "Zoom (%)", ed_show_stats: "Statistics chips", ed_show_search: "Search field",
    ed_show_filter_bar: "Show sort selector", ed_default_sort: "Default sorting", ed_col_model: "Model and channel", ed_col_values: "Values",
    ed_col_battery: "Battery", ed_col_last: "Last seen", ed_show_diagnostic: "Diagnostic values in the popup", ed_read_only: "Read only",
    ed_color_tab_active: "Active tab", ed_color_success: "Green (OK)", ed_color_warning: "Orange (warning)", ed_color_error: "Red (error)",
    ed_color_info: "Blue (info)", ed_color_row_icon: "Row icons (all)", ed_color_live_banner: "Banner", ed_color_icon: "Icon “{c}”",
    ed_version: "Card {c} · Integration {i}", ed_version_unknown: "Card {c} · Integration not reachable",
    ed_update_warn: "Version {v} is available. Update via HACS and restart Home Assistant.",
    ed_mismatch_warn: "Card and integration have different versions. Clear the browser cache (Ctrl+F5).",
    ed_exp_hint: "Experimental features are always active and marked in the card. Categories without matching sensors are hidden automatically.",
  },
  nl: {
    ed_title: "Titel", ed_show_title: "Titel tonen", ed_show_icon: "Icoon voor de titel tonen", ed_icon: "Icoon (leeg = logo)",
    ed_entry_id: "Item (alleen bij meerdere Ecowitt Managers)", ed_default_tab: "Starttabblad", ed_show_cat: "Categorie „{c}” tonen",
    ed_group_categories: "Categorieën", ed_group_display: "Weergave", ed_group_columns: "Kolommen", ed_group_edit: "Bewerken",
    ed_group_colors: "Kleuren", ed_colors_hint: "Leeg = themakleur. Toegestaan: hex, rgb(), hsl(), var(--…).", ed_colors_reset: "Alle kleuren herstellen",
    ed_max_rows: "Maximaal aantal regels", ed_zoom: "Zoom (%)", ed_show_stats: "Statistiekchips", ed_show_search: "Zoekveld",
    ed_show_filter_bar: "Sorteerkeuze tonen", ed_default_sort: "Standaardsortering", ed_col_model: "Model en kanaal", ed_col_values: "Meetwaarden",
    ed_col_battery: "Batterij", ed_col_last: "Laatst gezien", ed_show_diagnostic: "Diagnosewaarden in de pop-up", ed_read_only: "Alleen lezen",
    ed_color_tab_active: "Actief tabblad", ed_color_success: "Groen (OK)", ed_color_warning: "Oranje (waarschuwing)", ed_color_error: "Rood (fout)",
    ed_color_info: "Blauw (info)", ed_color_row_icon: "Regelpictogrammen (alle)", ed_color_live_banner: "Banner", ed_color_icon: "Icoon „{c}”",
    ed_version: "Kaart {c} · Integratie {i}", ed_version_unknown: "Kaart {c} · Integratie niet bereikbaar",
    ed_update_warn: "Versie {v} is beschikbaar. Werk bij via HACS en start Home Assistant opnieuw.",
    ed_mismatch_warn: "Kaart en integratie hebben verschillende versies. Leeg de browsercache (Ctrl+F5).",
    ed_exp_hint: "Experimentele functies zijn altijd actief en in de kaart gemarkeerd. Categorieën zonder passende sensoren verbergt de kaart automatisch.",
  },
};
for (const l of Object.keys(I18N)) Object.assign(I18N[l], ED_I18N[l]);

/* Sprach-Tag nie blind kürzen: Tags mit Schriftvariante (sr-Latn, zh-Hant) bleiben erhalten. */
function pickLang(code) {
  const c = String(code || "en");
  if (I18N[c]) return c;
  const m = c.match(/^([a-zA-Z]{2,3})(?:-([A-Za-z]{4}))?/);
  if (m) {
    const base = m[1].toLowerCase();
    if (m[2]) {
      const full = `${base}-${m[2][0].toUpperCase()}${m[2].slice(1).toLowerCase()}`;
      if (I18N[full]) return full;
    }
    if (I18N[base]) return base;
  }
  return "en";
}
function tr(lang, key, vars) {
  let s = (I18N[lang] && I18N[lang][key]) ?? I18N.en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}
/* Gleicht den DOM mit neuem HTML ab, statt ihn zu ersetzen: Scrollposition, Fokus, offene Bereiche
   und geladene Symbole bleiben erhalten, die Seite springt bei neuen Messwerten nicht nach oben. */
const OPAQUE_ATTRS = ["data-msw", "data-msw-settings", "data-msw-welt"];
const KEY_ATTRS = ["data-dev", "data-k", "data-tab", "data-scroll"];
function morphChildren(from, to) {
  const next = [...to.childNodes];
  for (let i = 0; i < next.length; i++) {
    const nb = next[i];
    const na = from.childNodes[i];
    if (!na) { from.appendChild(nb); continue; }
    if (na.nodeType !== nb.nodeType || na.nodeName !== nb.nodeName
        || (na.nodeType === 1 && KEY_ATTRS.some((k) => na.getAttribute(k) !== nb.getAttribute(k)))) {
      from.replaceChild(nb, na);
      continue;
    }
    if (na.nodeType !== 1) { if (na.nodeValue !== nb.nodeValue) na.nodeValue = nb.nodeValue; continue; }
    morphAttrs(na, nb);
    if (OPAQUE_ATTRS.some((k) => na.hasAttribute(k))) continue;
    morphChildren(na, nb);
  }
  while (from.childNodes.length > next.length) from.removeChild(from.lastChild);
}
function morphAttrs(a, b) {
  const focused = a.getRootNode && a.getRootNode().activeElement === a;
  for (const at of [...a.attributes]) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
  for (const at of [...b.attributes]) {
    if (at.name === "value" && focused) continue;
    if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
  }
  if (a.tagName === "INPUT" && !focused && a.type !== "checkbox" && a.value !== (b.getAttribute("value") || "")) a.value = b.getAttribute("value") || "";
  if (a.tagName === "INPUT" && a.type === "checkbox") a.checked = b.hasAttribute("checked");
  if (a.tagName === "OPTION") a.selected = b.hasAttribute("selected");
}
function morphHtml(el, html) {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  morphChildren(el, tpl.content);
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const CSS = `
:host{display:block;container-type:inline-size;container-name:em}
ha-card{padding:0 0 12px;overflow:hidden}
*{box-sizing:border-box}
.header{display:flex;align-items:center;gap:10px;padding:14px 16px 4px;font-size:1.25rem;font-weight:500}
.hicon{width:30px;height:30px;flex:none;--mdc-icon-size:30px;object-fit:contain;color:var(--em-tab)}
.banner{margin:8px 12px 0;padding:8px 12px;border-radius:8px;font-size:.88rem;border:1px solid var(--c);color:var(--primary-text-color);background:color-mix(in srgb,var(--c) 14%,transparent);display:flex;gap:8px;align-items:flex-start}
.banner ha-icon{--mdc-icon-size:20px;color:var(--c);flex:none}
.banner.error{--c:var(--em-error)}.banner.warning{--c:var(--em-warning)}.banner.info{--c:var(--em-live)}
.tabs{display:flex;gap:2px;margin:8px 8px 0;border-bottom:1px solid var(--divider-color);overflow-x:auto}
.tab{position:relative;display:flex;align-items:center;gap:6px;padding:8px 10px;border:0;background:none;cursor:pointer;color:var(--secondary-text-color);border-bottom:2px solid transparent;font:inherit;font-size:.9rem;white-space:nowrap}
.tab ha-icon{--mdc-icon-size:20px;color:var(--ic,var(--em-rowicon))}
.tab.active{color:var(--primary-text-color);border-bottom-color:var(--em-tab)}
.badge{min-width:18px;padding:0 5px;border-radius:9px;font-size:.7rem;line-height:18px;text-align:center;color:#fff;background:var(--c)}
@container em (max-width:480px){.tab:not(.active) .lbl{display:none}.tab{padding:8px}}
.stats{display:flex;gap:8px;padding:10px 12px 0;flex-wrap:wrap}
.chip{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:16px;border:1px solid var(--divider-color);background:none;cursor:pointer;font:inherit;font-size:.85rem;color:var(--primary-text-color)}
.chip b{font-weight:600;color:var(--c,inherit)}
.chip.on{border-color:var(--c,var(--em-tab));background:color-mix(in srgb,var(--c,var(--em-tab)) 12%,transparent)}
.bar{display:flex;gap:8px;padding:10px 12px 0;align-items:center}
.bar input,.bar select{flex:1;min-width:0;padding:7px 10px;border-radius:6px;border:1px solid var(--divider-color);background:var(--card-background-color,#fff);color:var(--primary-text-color);font:inherit;font-size:.9rem}
.bar select{flex:none}
.list{margin-top:6px}
.row{display:flex;align-items:center;gap:12px;padding:10px 14px;border-top:1px solid var(--divider-color);cursor:pointer}
.row:first-child{border-top:0}
.row:hover{background:color-mix(in srgb,var(--primary-text-color) 5%,transparent)}
.ico{position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;flex:none}
.ico ha-icon{--mdc-icon-size:26px;color:var(--ic,var(--em-rowicon))}
.dot{position:absolute;right:0;bottom:2px;width:10px;height:10px;border-radius:50%;background:var(--c);border:2px solid var(--card-background-color,#fff)}
.main{flex:1;min-width:0}
.name{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-weight:500}
.sub{font-size:.8rem;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:10px;font-size:.75rem;border:1px solid var(--c,var(--divider-color));color:var(--c,var(--primary-text-color));background:color-mix(in srgb,var(--c,transparent) 10%,transparent);white-space:nowrap}
.pill ha-icon{--mdc-icon-size:14px}
.pills{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:60%}
.batbar,.mbar{display:inline-block;width:56px;height:8px;border-radius:4px;background:var(--divider-color);overflow:hidden;vertical-align:middle}
.batbar i,.mbar i{display:block;height:100%;background:var(--c)}
.mbar{width:100%;height:10px;border-radius:5px;margin-top:4px}
.empty{padding:20px 16px;text-align:center;color:var(--secondary-text-color)}
.more{padding:8px 16px;text-align:center;font-size:.8rem;color:var(--secondary-text-color)}
.btn{padding:6px 12px;border-radius:6px;border:1px solid var(--divider-color);background:var(--card-background-color,#fff);color:var(--primary-text-color);cursor:pointer;font:inherit;font-size:.85rem;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
.btn:hover{border-color:var(--em-tab)}
.btn.primary{background:var(--em-tab);border-color:var(--em-tab);color:#fff}
.btn.danger{border-color:var(--em-error);color:var(--em-error)}
.btn.confirm{background:var(--em-warning);border-color:var(--em-warning);color:#fff}
.btn.small{padding:3px 8px;font-size:.78rem}
.btn.icon{padding:6px}
.settings{padding:8px 12px 0;display:flex;flex-direction:column;gap:8px}
.settings-accordion{border:1px solid var(--divider-color);border-radius:8px;overflow:hidden;flex:none}
.settings-accordion.update{border-color:var(--em-warning)}
.settings-accordion.danger{border-color:var(--em-error)}
.settings-accordion-summary{display:flex;align-items:center;gap:10px;padding:10px 12px;cursor:pointer;list-style:none;font-weight:500}
.settings-accordion-summary::-webkit-details-marker{display:none}
.settings-accordion-summary ha-icon{--mdc-icon-size:20px;color:var(--em-rowicon)}
.settings-accordion.update .settings-accordion-summary ha-icon{color:var(--em-warning)}
.settings-accordion-summary .grow{flex:1;min-width:0}
.settings-accordion-summary .meta{font-size:.78rem;color:var(--secondary-text-color);font-weight:400;display:flex;align-items:center;gap:6px}
.settings-accordion-summary::after{content:"";width:7px;height:7px;border-right:2px solid var(--secondary-text-color);border-bottom:2px solid var(--secondary-text-color);transform:rotate(45deg);margin:0 4px 3px;transition:transform .15s;flex:none}
.settings-accordion[open]>.settings-accordion-summary::after{transform:rotate(225deg);margin-bottom:-3px}
.settings-accordion-body{padding:4px 12px 12px;border-top:1px solid var(--divider-color)}
.settings-line{display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:.88rem;align-items:center}
.settings-line .lbl{color:var(--secondary-text-color);min-width:0}
.settings-line .val{font-weight:600;text-align:right;word-break:break-word}
.settings-line.click{cursor:pointer}
.settings-line.click:hover .lbl{color:var(--primary-text-color)}
.note{font-size:.82rem;color:var(--secondary-text-color);margin:6px 0}
.note.warn{color:var(--em-warning)}.note.err{color:var(--em-error)}.note.ok{color:var(--em-success)}
.btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
code{font-size:.8rem;word-break:break-all;background:color-mix(in srgb,var(--primary-text-color) 8%,transparent);padding:1px 4px;border-radius:4px}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;padding:10px 12px 0}
.tile{border:1px solid var(--divider-color);border-radius:10px;padding:10px 12px;cursor:pointer;min-width:0;display:flex;flex-direction:column;gap:2px}
.tile:hover{border-color:var(--em-tab)}
.tile .th{display:flex;align-items:center;gap:6px;font-size:.8rem;color:var(--secondary-text-color)}
.tile .th ha-icon{--mdc-icon-size:18px;color:var(--ic,var(--em-rowicon))}
.tile .tv{font-size:1.45rem;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile .tv small{font-size:.8rem;font-weight:400;color:var(--secondary-text-color);margin-left:2px}
.tile .ts{font-size:.78rem;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile.hero{grid-column:span 2}
.tile.hero .tv{font-size:2.2rem}
@container em (max-width:340px){.tile.hero{grid-column:span 1}}
.arrow{display:inline-block;transition:transform .3s}
.section{margin:12px 14px 2px;font-weight:600;font-size:.9rem;display:flex;align-items:center;gap:8px}
.backdrop{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:50;padding:12px}
.popup{width:100%;max-width:440px;max-height:86vh;display:flex;flex-direction:column;border-radius:12px;background:var(--card-background-color,#fff);color:var(--primary-text-color);box-shadow:0 8px 32px rgba(0,0,0,.35)}
.phead{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--divider-color)}
.phead .t{flex:1;font-weight:600;font-size:1.05rem;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.phead ha-icon{--mdc-icon-size:24px;color:var(--em-rowicon)}
.pbody{padding:12px;overflow-y:auto;overflow-x:hidden;min-height:0;flex:1 1 auto;display:flex;flex-direction:column;gap:8px;scrollbar-width:thin}
.pbody>*{flex:none}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);padding:10px 16px;border-radius:8px;background:#323232;color:#fff;z-index:60;font-size:.9rem;box-shadow:0 4px 16px rgba(0,0,0,.3)}
.toast.err{background:var(--em-error)}
.expline{display:flex;align-items:center;gap:8px;justify-content:flex-end;margin:6px 14px 0;font-size:.8rem;color:var(--secondary-text-color)}
.expline[hidden],[data-msw][hidden]{display:none}
.exprow{display:flex;align-items:center;gap:8px;padding:4px 0}
.exprow ha-icon{--mdc-icon-size:18px;color:var(--em-rowicon)}
.exprow .n{flex:1 1 0;min-width:0;overflow-wrap:anywhere}
.exprow small{opacity:.6}
.expgroup{margin:10px 0 2px;font-weight:600;font-size:.85rem}
`;

/* ---------------------------------------------------------------- Rückmeldung (Regelwerk 12, Teil 0.4 bis 0.13)
   Aus msw-rueckmeldung.js (Vorlage 14) übernommen wie im Reolink Manager 0.0.5; ergänzt sind die niederländischen
   Texte, „Unterstützen“ (0.13) und das Ausblenden nach gesendeter Rückmeldung (0.11, je Benutzer und Version). */
const MSW_ZIEL = 'https://feedback.meinesmartewelt.de/';
const MSW_TICKETS = 'https://meinesmartewelt.de/meine-tickets';
const MSW_UNTERSTUETZEN = 'https://meinesmartewelt.de/linktree';
// Symbole aus Home Assistant (Material Design Icons). Für TikTok gibt es dort keines, deshalb die Note.
const MSW_KANAELE = [
  ['YouTube', 'mdi:youtube', 'https://www.youtube.com/@meinesmartewelt?sub_confirmation=1'],
  ['Facebook', 'mdi:facebook', 'https://www.facebook.com/meinesmartewelt'],
  ['Instagram', 'mdi:instagram', 'https://www.instagram.com/meinesmartewelt'],
  ['TikTok', 'mdi:music-note', 'https://www.tiktok.com/@meinesmartewelt'],
  ['GitHub', 'mdi:github', 'https://github.com/meine-smarte-welt'],
  ['Blog', 'mdi:web', 'https://meinesmartewelt.de']];
const MSW_TEXTE = {
  de: {neu: 'Neu', experimentell: 'Experimentell', ok: 'Funktioniert bei mir', fehler: 'Fehler melden',
    okTitel: 'Funktion als getestet melden?', fehlerTitel: 'Fehler melden', wunschTitel: 'Dein Wunsch', meldungTitel: 'Deine Rückmeldung',
    gesendet: 'Das wird an meinesmartewelt.de gesendet:',
    senden: 'Senden', abbrechen: 'Abbrechen', schliessen: 'Schließen', danke: 'Danke, angekommen.',
    weg: 'Senden nicht möglich.', formular: 'Im Browser öffnen', rueck: 'Rückmeldung geben', wunsch: 'Wunsch vorschlagen',
    hilfe: 'Individuelle Hilfe: meine Tickets', folgen: 'Folgen unterstützt meine Arbeit.', unterstuetzen: 'Unterstützen'},
  en: {neu: 'New', experimentell: 'Experimental', ok: 'Works for me', fehler: 'Report a problem',
    okTitel: 'Report this feature as tested?', fehlerTitel: 'What happened?', wunschTitel: 'Your wish', meldungTitel: 'Your feedback',
    gesendet: 'This will be sent to meinesmartewelt.de:',
    senden: 'Send', abbrechen: 'Cancel', schliessen: 'Close', danke: 'Thank you, received.',
    weg: 'Could not send.', formular: 'Open in browser', rueck: 'Give feedback', wunsch: 'Request a feature',
    hilfe: 'Individual help: my tickets', folgen: 'Following supports my work.', unterstuetzen: 'Support'},
  nl: {neu: 'Nieuw', experimentell: 'Experimenteel', ok: 'Werkt bij mij', fehler: 'Probleem melden',
    okTitel: 'Functie als getest melden?', fehlerTitel: 'Probleem melden', wunschTitel: 'Jouw wens', meldungTitel: 'Jouw feedback',
    gesendet: 'Dit wordt naar meinesmartewelt.de gestuurd:',
    senden: 'Versturen', abbrechen: 'Annuleren', schliessen: 'Sluiten', danke: 'Bedankt, ontvangen.',
    weg: 'Versturen niet mogelijk.', formular: 'In browser openen', rueck: 'Feedback geven', wunsch: 'Wens voorstellen',
    hilfe: 'Persoonlijke hulp: mijn tickets', folgen: 'Volgen steunt mijn werk.', unterstuetzen: 'Steunen'}};
const mswText = hass => MSW_TEXTE[['de', 'nl'].find(l => String(hass?.language || '').startsWith(l)) || 'en'];

const MSW_STIL = `
.msw-marke{display:inline-flex;position:relative;align-items:center;justify-content:center;min-width:96px;min-height:24px;white-space:nowrap;vertical-align:middle}
.msw-badge{font-size:11px;font-weight:700;border-radius:99px;padding:1px 8px;background:#ed8c2a;color:#1a231c}
.msw-badge.neu{background:#3b6642;color:#fff}
.msw-knopf{width:24px;height:24px;border-radius:50%;border:1px solid currentColor;background:var(--card-background-color,#fff);cursor:pointer;font-weight:700;line-height:1;padding:0}
.msw-knopf.ja{color:var(--success-color,#2e7d32);left:calc(50% - 28px)}.msw-knopf.nein{color:var(--error-color,#c62828);left:calc(50% + 4px)}
.msw-marke>.msw-badge{cursor:pointer}
.msw-marke>.msw-knopf{position:absolute;top:0;visibility:hidden}
.msw-marke.offen>.msw-knopf,.msw-marke:has(>:focus-visible)>.msw-knopf{visibility:visible}
.msw-marke.offen>.msw-badge,.msw-marke:has(>.msw-knopf:focus-visible)>.msw-badge{opacity:0}
@media (hover:hover) and (pointer:fine){.msw-marke:hover>.msw-knopf{visibility:visible}.msw-marke:hover>.msw-badge{opacity:0;pointer-events:none}}
.msw-dialog{border:0;border-radius:12px;padding:20px;width:min(420px,92vw);background:var(--card-background-color,#fff);color:var(--primary-text-color,#212121);white-space:normal;font-weight:400}
.msw-dialog::backdrop{background:rgba(0,0,0,.5)}
.msw-fenster{box-sizing:border-box;width:min(660px,96vw);max-width:96vw;padding:12px}
.msw-fenster iframe{display:block;width:100%;height:min(72vh,820px);border:1px solid var(--divider-color,#ccc);border-radius:8px;background:#fff}
.msw-kopf{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;font-weight:700}
.msw-welt p{margin:0 0 4px}
.msw-welt a{display:inline-flex;align-items:center;gap:6px}
.msw-welt ha-icon{--mdc-icon-size:20px}
.msw-dialog pre{white-space:pre-wrap;font-size:12px;opacity:.8}
.msw-reihe{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.msw-reihe>button,.msw-reihe>a{font:inherit;padding:8px 14px;border-radius:8px;border:1px solid var(--divider-color,#ccc);background:transparent;color:inherit;cursor:pointer;text-decoration:none}
.msw-reihe>button.haupt{background:#3b6642;border-color:#3b6642;color:#fff}`;

function mswEl(tag, attrs, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : el.setAttribute(k, v);
  el.append(...kinder.filter(x => x !== null && x !== undefined && x !== false));
  return el;
}

const mswUmgebung = hass => hass?.config?.version ? 'Home Assistant ' + hass.config.version : '';
const mswLink = (ziel, ...inhalt) => mswEl('a', {href: ziel, target: '_blank', rel: 'noopener noreferrer'}, ...inhalt);
const mswSymbol = name => mswEl('ha-icon', {icon: name, 'aria-hidden': 'true'});

function mswZeigen(huelle, dialog) {
  dialog.addEventListener('cancel', () => setTimeout(() => dialog.remove()));
  // Klicks und Tasten bleiben im Fenster, damit Akkordeons und Zeilen darunter nicht reagieren.
  for (const name of ['click', 'keydown', 'pointerdown']) dialog.addEventListener(name, e => e.stopPropagation());
  huelle.append(dialog);
  dialog.showModal();
}

/* Adresse der Feedback-Seite mit vorausgefüllten Feldern. */
function mswAdresse(info, art) {
  const lang = ['de', 'nl'].find(l => String(info.hass?.language || '').startsWith(l)) || 'en';
  return MSW_ZIEL + '?' + new URLSearchParams({popup: '1', lang, art, projekt: info.projekt,
    version: info.version || '', funktion: info.funktion || '', umgebung: mswUmgebung(info.hass), quelle: 'karte'});
}

/* Rotes Kreuz, Rückmeldung und Wunsch: die Seite selbst in einem Fenster. */
function mswFenster(huelle, info, art) {
  const t = mswText(info.hass), adresse = mswAdresse(info, art);
  const dialog = mswEl('dialog', {class: 'msw-dialog msw-fenster', 'aria-label': t[art + 'Titel']});
  const zu = () => { dialog.close(); dialog.remove(); };
  // 0.11: Die Seite lädt den Rahmen beim Absenden ein zweites Mal; erst dann gilt das Kreuz als gesendet.
  let ladungen = 0;
  dialog.addEventListener('close', () => info.onClosed?.());
  dialog.append(
    mswEl('div', {class: 'msw-kopf'}, mswEl('span', {}, t[art + 'Titel']),
      mswEl('div', {class: 'msw-reihe', style: 'margin:0'}, mswEl('button', {type: 'button', onclick: zu}, t.schliessen))),
    mswEl('iframe', {src: adresse, title: t[art + 'Titel'], referrerpolicy: 'no-referrer',
      sandbox: 'allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox'}),
    mswEl('div', {class: 'msw-reihe'}, mswLink(adresse, t.formular), mswLink(MSW_TICKETS, t.hilfe)));
  dialog.querySelector('iframe').addEventListener('load', () => {
    if (art === 'fehler' && ++ladungen === 2) info.onSent?.(info.funktion);
  });
  mswZeigen(huelle, dialog);
}

/* Grüner Haken: kurze Rückfrage, was gesendet wird. */
function mswBestaetigen(huelle, info) {
  const t = mswText(info.hass);
  const daten = {art: 'ok', projekt: info.projekt, version: info.version || '', funktion: info.funktion || '',
    umgebung: mswUmgebung(info.hass), quelle: 'karte'};
  const meldung = mswEl('p', {role: 'status'});
  const dialog = mswEl('dialog', {class: 'msw-dialog'});
  const zu = () => { dialog.close(); dialog.remove(); };
  dialog.addEventListener('close', () => info.onClosed?.());
  const senden = mswEl('button', {type: 'button', class: 'haupt', onclick: async () => {
    senden.disabled = true;
    try {
      const r = await fetch(MSW_ZIEL, {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...daten, text: ''}), credentials: 'omit', referrerPolicy: 'no-referrer'});
      if (!r.ok) throw new Error(String(r.status));
      info.onSent?.(info.funktion);
      meldung.textContent = t.danke; senden.remove(); setTimeout(zu, 1500);
    } catch (e) {
      senden.disabled = false;
      meldung.replaceChildren(t.weg + ' ', mswLink(mswAdresse(info, 'ok'), t.formular));
    }
  }}, t.senden);
  const angaben = [daten.projekt, daten.version, daten.funktion, daten.umgebung].filter(Boolean).join('\n');
  dialog.append(mswEl('h3', {}, t.okTitel), mswEl('p', {}, t.gesendet), mswEl('pre', {}, angaben), meldung,
    mswEl('div', {class: 'msw-reihe'}, senden, mswEl('button', {type: 'button', onclick: zu}, t.abbrechen)));
  mswZeigen(huelle, dialog);
}

function mswKnopf(huelle, info, art, klasse, zeichen, titel) {
  return mswEl('button', {type: 'button', class: klasse, title: titel, 'aria-label': titel,
    onclick: e => { e.stopPropagation(); e.preventDefault(); (art === 'ok' ? mswBestaetigen : mswFenster)(huelle, info, art); }}, zeichen);
}

function mswMarke(info) {
  const t = mswText(info.hass), art = info.art === 'neu' ? 'neu' : 'experimentell';
  const huelle = mswEl('span', {class: 'msw-marke'}, mswEl('style', {}, MSW_STIL), mswEl('span', {class: 'msw-badge ' + art}, t[art]));
  huelle.append(mswKnopf(huelle, info, 'ok', 'msw-knopf ja', '✓', t.ok), mswKnopf(huelle, info, 'fehler', 'msw-knopf nein', '✕', t.fehler));
  mswAufklappen(huelle);
  return huelle;
}

/* Antippen und Tastatur: Aus dem Badge werden Haken und Kreuz. Gelauscht wird am ganzen Zeichen, weil manche
   Handys „hover“ melden und der Klick dann neben dem Badge landet. */
function mswAufklappen(huelle) {
  const badge = huelle.querySelector('.msw-badge');
  badge.setAttribute('role', 'button');
  badge.setAttribute('tabindex', '0');
  const auf = e => {
    if (e.target.closest('.msw-knopf, dialog')) return;
    e.preventDefault();
    e.stopPropagation();
    huelle.getRootNode().querySelectorAll('.msw-marke.offen').forEach(x => x.classList.remove('offen'));
    huelle.classList.add('offen');
  };
  huelle.addEventListener('click', auf);
  huelle.addEventListener('pointerdown', e => e.stopPropagation());
  huelle.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') auf(e); });
  // Nur die Maus schließt beim Verlassen; nach dem Antippen bleiben Haken und Kreuz stehen.
  huelle.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') huelle.classList.remove('offen'); });
}

/* Bereich „Meine smarte Welt“ für den Einstellungsbereich (mit „Unterstützen“, 0.13). */
function mswKanal(info) {
  const t = mswText(info.hass);
  const bereich = mswEl('div', {class: 'msw-welt'}, mswEl('style', {}, MSW_STIL), mswEl('p', {}, t.folgen),
    mswEl('div', {class: 'msw-reihe'}, ...MSW_KANAELE.map(([name, symbol, ziel]) => mswLink(ziel, mswSymbol(symbol), name))),
    mswEl('div', {class: 'msw-reihe'}, mswLink(MSW_TICKETS, mswSymbol('mdi:lifebuoy'), t.hilfe),
      mswLink(MSW_UNTERSTUETZEN, mswSymbol('mdi:heart-outline'), t.unterstuetzen)));
  return bereich;
}

/* „Rückmeldung geben“ und „Wunsch vorschlagen“ (0.6, 0.9). */
function mswEinstellungen(info) {
  const t = mswText(info.hass);
  const huelle = mswEl('div', {class: 'msw-reihe'}, mswEl('style', {}, MSW_STIL));
  huelle.append(mswKnopf(huelle, info, 'meldung', '', t.rueck, t.rueck), mswKnopf(huelle, info, 'wunsch', '', t.wunsch, t.wunsch));
  return huelle;
}

/** 0.11: Ablage in den Home-Assistant-Benutzerdaten (je Benutzer, auf allen Geräten). */
const MSW_PROJEKT = "ecowitt_manager";
const MSW_GEGEBEN_KEY = "ecowitt_manager_feedback";

/** Registry der experimentellen Funktionen, Schlüssel gleich EXPERIMENTAL_FEATURES in const.py und EXPERIMENTELL.md. */
const EXP_GROUPS = {
  source: { de: "Datenempfang", en: "Data reception", nl: "Gegevensontvangst" },
  sensors: { de: "Sensoren und Werte", en: "Sensors and values", nl: "Sensoren en waarden" },
  card: { de: "Karte", en: "Card", nl: "Kaart" },
  system: { de: "Integration und Hintergrund", en: "Integration and background", nl: "Integratie en achtergrond" },
};
const EXPERIMENTAL = [
  { key: "webhook", group: "source", since: "0.1.0", icon: "mdi:webhook", label: { de: "Eigener Empfang der Gateway-Daten (Webhook, Ecowitt-Protokoll)", en: "Own reception of gateway data (webhook, Ecowitt protocol)", nl: "Eigen ontvangst van gatewaygegevens (webhook, Ecowitt-protocol)" } },
  { key: "ecowitt_source", group: "source", since: "0.1.0", icon: "mdi:link-variant", label: { de: "Offizielle Ecowitt-Integration mitlesen", en: "Read along with the official Ecowitt integration", nl: "Meelezen met de officiële Ecowitt-integratie" } },
  { key: "all_sensors", group: "sensors", since: "0.1.0", icon: "mdi:format-list-bulleted", label: { de: "Alle Sensoren als Entitäten mit Geräten je Sensor", en: "All sensors as entities with one device per sensor", nl: "Alle sensoren als entiteiten met één apparaat per sensor" } },
  { key: "derived_values", group: "sensors", since: "0.1.0", icon: "mdi:calculator-variant-outline", label: { de: "Abgeleitete Werte (Taupunkte, gefühlt, Windchill, Hitzeindex, Lux, Himmelsrichtung)", en: "Derived values (dew points, feels like, wind chill, heat index, lux, compass)", nl: "Afgeleide waarden (dauwpunten, gevoel, windchill, hitte-index, lux, kompas)" } },
  { key: "rain_total_piezo", group: "sensors", since: "0.1.0", icon: "mdi:weather-pouring", label: { de: "Regen gesamt (Piezo), fehlt in der offiziellen Integration", en: "Total rain (piezo), missing in the official integration", nl: "Totale regen (piëzo), ontbreekt in de officiële integratie" } },
  { key: "unknown_sensors", group: "sensors", since: "0.1.0", icon: "mdi:help-box-outline", label: { de: "Unbekannte Werte als Diagnose-Sensor", en: "Unknown values as diagnostic sensor", nl: "Onbekende waarden als diagnosesensor" } },
  { key: "battery_estimate", group: "sensors", since: "0.1.0", icon: "mdi:battery-heart-variant", label: { de: "Batterie in Prozent aus Spannung oder Stufe (geschätzt)", en: "Battery percentage from voltage or level (estimated)", nl: "Batterijpercentage uit spanning of niveau (geschat)" } },
  { key: "offline_detection", group: "sensors", since: "0.1.0", icon: "mdi:lan-disconnect", label: { de: "Offline-Erkennung je Sensor", en: "Offline detection per sensor", nl: "Offline-detectie per sensor" } },
  { key: "overview_sensors", group: "sensors", since: "0.1.0", icon: "mdi:counter", label: { de: "Übersichts-Sensoren (Anzahl, offline, Batterie, letzter Empfang)", en: "Overview sensors (count, offline, battery, last data)", nl: "Overzichtssensoren (aantal, offline, batterij, laatste ontvangst)" } },
  { key: "tab_weather", group: "card", since: "0.1.0", icon: "mdi:weather-partly-cloudy", label: { de: "Kategorie Wetter", en: "Weather category", nl: "Categorie Weer" } },
  { key: "tab_sensors", group: "card", since: "0.1.0", icon: "mdi:access-point", label: { de: "Kategorie Sensoren mit Filter und Suche", en: "Sensors category with filter and search", nl: "Categorie Sensoren met filter en zoeken" } },
  { key: "tab_rain", group: "card", since: "0.1.0", icon: "mdi:weather-rainy", label: { de: "Kategorie Regen", en: "Rain category", nl: "Categorie Regen" } },
  { key: "tab_soil", group: "card", since: "0.1.0", icon: "mdi:sprout", label: { de: "Kategorie Boden", en: "Soil category", nl: "Categorie Bodem" } },
  { key: "tab_battery", group: "card", since: "0.1.0", icon: "mdi:battery-70", label: { de: "Kategorie Batterie", en: "Battery category", nl: "Categorie Batterij" } },
  { key: "device_popup", group: "card", since: "0.1.0", icon: "mdi:card-text-outline", label: { de: "Sensor-Popup mit allen Messwerten", en: "Sensor popup with all values", nl: "Sensor-pop-up met alle meetwaarden" } },
  { key: "events", group: "system", since: "0.1.0", icon: "mdi:bell-ring-outline", label: { de: "Ereignisse (offline, Batterie, Regen, Blitz, neuer Sensor)", en: "Events (offline, battery, rain, lightning, new sensor)", nl: "Gebeurtenissen (offline, batterij, regen, bliksem, nieuwe sensor)" } },
  { key: "update_check", group: "system", since: "0.1.0", icon: "mdi:github", label: { de: "Update-Prüfung gegen GitHub", en: "Update check against GitHub", nl: "Updatecontrole via GitHub" } },
  { key: "lovelace_resource", group: "system", since: "0.1.0", icon: "mdi:file-code-outline", label: { de: "Karte automatisch als Ressource eintragen", en: "Register card as resource automatically", nl: "Kaart automatisch als bron registreren" } },
  { key: "diagnostics", group: "system", since: "0.1.0", icon: "mdi:stethoscope", label: { de: "Anonymisierter Diagnose-Download", en: "Anonymised diagnostics download", nl: "Geanonimiseerde diagnose-download" } },
];
const EXP_KEYS = new Set(EXPERIMENTAL.map((f) => f.key));

class EcowittManagerCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._data = null;
    this._err = null;
    this._unsub = null;
    this._last = "";
    this._popLast = "";
    this._toast = null;
    this._ui = { tab: null, filter: "all", sort: null, search: "", popup: null, acc: {}, confirm: null };
    const root = this.shadowRoot;
    root.innerHTML = `<style>${CSS}</style><style id="colors"></style><div id="main"></div><div id="pop"></div>`;
    this._elMain = root.getElementById("main");
    this._elColors = root.getElementById("colors");
    this._elPop = root.getElementById("pop");
    root.addEventListener("click", (e) => this._onClick(e));
    root.addEventListener("input", (e) => this._onInput(e));
    root.addEventListener("change", (e) => this._onChange(e));
    root.addEventListener("toggle", (e) => this._onToggle(e), true);
    this._keyHandler = (e) => { if (e.key === "Escape" && this._ui.popup) this._closePopup(); };
    this._visHandler = () => { if (!document.hidden && this._hiddenPending) { this._hiddenPending = false; this._scheduleRender(); } };
  }

  static getConfigElement() { return document.createElement(`${TAG}-editor`); }
  static getStubConfig() { return { type: `custom:${TAG}` }; }
  getCardSize() { return 6; }

  setConfig(config) {
    this._config = Object.assign({}, DEFAULTS, config || {});
    if (!this._ui.sort) this._ui.sort = this._config.default_sort;
    this._last = "";
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    const langChanged = this._hass && this._hass.language !== hass.language;
    this._hass = hass;
    this._fbLoad();
    if (first) { this._subscribe(); this._last = ""; this._scheduleRender(); }
    else if (langChanged) { this._last = ""; this._render(); }
  }

  connectedCallback() {
    document.addEventListener("keydown", this._keyHandler);
    document.addEventListener("visibilitychange", this._visHandler);
    this._timer = setInterval(() => this._tick(), 30000);
    if (this._hass) this._subscribe();
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._keyHandler);
    document.removeEventListener("visibilitychange", this._visHandler);
    clearInterval(this._timer);
    this._closePopup();
    if (this._unsub) { try { this._unsub(); } catch (_) { /* ignorieren */ } this._unsub = null; }
  }

  async _subscribe() {
    if (this._unsub || this._subscribing || !this._hass || !this._config) return;
    this._subscribing = true;
    try {
      const msg = { type: `${WS}/subscribe` };
      if (this._config.entry_id) msg.entry_id = this._config.entry_id;
      this._unsub = await this._hass.connection.subscribeMessage((ev) => this._onEvent(ev), msg);
      this._err = null;
    } catch (e) {
      this._err = String((e && (e.message || e.code)) || e);
      this._render();
    } finally {
      this._subscribing = false;
    }
  }

  _onEvent(ev) {
    if (!ev) return;
    if (ev.kind === "snapshot") {
      this._data = ev.data;
      this._devIndex = null;
      this._scheduleRender();
    } else if (ev.kind === "closed") {
      // Die Integration lädt neu: neu verbinden.
      if (this._unsub) { try { this._unsub(); } catch (_) { /* ignorieren */ } this._unsub = null; }
      setTimeout(() => this._subscribe(), 2000);
    }
  }

  get _lang() { return pickLang(this._hass && this._hass.language); }
  _t(key, vars) { return tr(this._lang, key, vars); }
  _l2() { return this._lang.split("-")[0]; }

  _showToast(text, isErr) {
    this._toast = { text, isErr };
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { this._toast = null; this._render(); }, 5000);
    this._render();
  }

  /* ---------- Hilfen ---------- */
  _kindLabel(kind, key) {
    const l = this._l2();
    const s = (KIND_I18N[l] && KIND_I18N[l][kind]) || KIND_I18N.en[kind] || kind;
    return s.split("{key}").join(key || "");
  }
  _typeLabel(d) {
    const l = this._l2();
    const k = d.channel ? `${d.type}_ch` : d.type;
    const s = (DEV_I18N[l] && DEV_I18N[l][k]) || DEV_I18N.en[k];
    if (!s) return d.model || d.type;
    return s.split("{channel}").join(String(d.channel || "")).split("{model}").join(d.model || "");
  }
  _devName(d) { return d.custom_name && d.name ? d.name : (d.type === "gateway" ? (d.name || d.model) : this._typeLabel(d)); }
  _num(v, kind) {
    const dec = KIND_DEC[kind];
    if (typeof v !== "number" || !isFinite(v)) return null;
    try { return v.toLocaleString(this._hass && this._hass.locale && this._hass.locale.language || this._lang, { maximumFractionDigits: dec ?? 2, minimumFractionDigits: dec && dec <= 1 ? dec : 0 }); } catch (_) { return String(v); }
  }
  _fmt(r, withUnit = true) {
    if (!r) return "–";
    const v = r.value;
    if (v === null || v === undefined || v === "") return "–";
    if (r.binary) return esc(this._t(v ? "yes" : "no"));
    if (r.kind === "battery_low") return esc(this._t(v ? "bat_low" : "bat_ok"));
    if (r.kind === "wind_direction_cardinal") return esc(this._cardinal(v));
    if (r.kind === "lightning_last") return this._ts(v);
    const n = this._num(v, r.kind);
    if (n === null) return esc(v);
    return `${esc(n)}${withUnit && r.unit ? `&nbsp;${esc(r.unit)}` : ""}`;
  }
  _cardinal(v) { const m = CARDINAL_I18N[this._l2()]; return (m && m[v]) || v; }
  _read(d, kind) { return d && (d.readings || []).find((r) => r.kind === kind); }
  _val(d, kind) { const r = this._read(d, kind); return r && typeof r.value === "number" ? r.value : null; }
  _exp(key) { return EXP_KEYS.has(key); }
  _tabAvailable(tab) { return this._config[`show_${tab}`] !== false && this._tabHasData(tab); }
  /** Kategorien ohne passende Sensoren blendet die Karte automatisch aus. */
  _tabHasData(tab) {
    if (tab === "sensors" || tab === "settings" || !this._data) return true;
    const devs = this._devices();
    if (tab === "weather") return devs.some((d) => WEATHER_TYPES.includes(d.type) || (d.type === "gateway" && (this._read(d, "indoor_temperature") || this._read(d, "pressure_relative"))));
    if (tab === "rain") return devs.some((d) => (d.readings || []).some((r) => RAIN_KINDS.includes(r.kind)));
    if (tab === "soil") return devs.some((d) => SOIL_TYPES.includes(d.type));
    if (tab === "battery") return devs.some((d) => d.battery);
    return true;
  }
  _visibleTabs() {
    const v = TAB_ORDER.filter((t) => this._tabAvailable(t));
    if (v.length) return v;
    return this._config.show_sensors !== false ? ["sensors"] : ["settings"];
  }
  _currentTab() {
    const v = this._visibleTabs();
    if (this._ui.tab && v.includes(this._ui.tab)) return this._ui.tab;
    if (v.includes(this._config.default_tab)) return this._config.default_tab;
    return v[0];
  }
  _canWrite() { return !this._config.read_only && !!(this._hass && this._hass.user && this._hass.user.is_admin); }
  _color(status) {
    return { online: "var(--em-success)", offline: "var(--em-error)", unknown: "var(--em-rowicon)" }[status] || "var(--em-rowicon)";
  }
  _levelColor(level) {
    return { ok: "var(--em-success)", low: "var(--em-warning)", critical: "var(--em-error)" }[level] || "var(--em-rowicon)";
  }
  _rel(iso) {
    if (!iso) return "–";
    const sec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (sec < 10) return this._t("ago_now");
    if (sec < 60) return this._t("ago_s", { n: sec });
    if (sec < 3600) return this._t("ago_m", { n: Math.floor(sec / 60) });
    if (sec < 86400) return this._t("ago_h", { n: Math.floor(sec / 3600) });
    return this._t("ago_d", { n: Math.floor(sec / 86400) });
  }
  _ts(iso) { return iso ? `<span data-ts="${esc(iso)}" title="${esc(new Date(iso).toLocaleString(this._lang))}">${esc(this._rel(iso))}</span>` : "–"; }
  _tick() { this.shadowRoot.querySelectorAll("[data-ts]").forEach((el) => { el.textContent = this._rel(el.dataset.ts); }); }
  _ico(name) { return `<ha-icon icon="${esc(name)}"></ha-icon>`; }
  _devices() { return (this._data && this._data.devices) || []; }
  _first(type) { return this._devices().find((d) => d.type === type); }

  /* ---------- Rendern ---------- */
  _scheduleRender() {
    if (this._rafPending) return;
    if (document.hidden) { this._hiddenPending = true; return; }
    this._rafPending = true;
    const run = () => { this._rafPending = false; this._render(); };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(run); else setTimeout(run, 16);
  }

  _mswOpen() { return !!this.shadowRoot.querySelector("dialog.msw-dialog[open]"); }

  _fbRead() {
    if (!this._hass || !this._hass.callWS) return Promise.resolve([]);
    return this._hass.callWS({ type: "frontend/get_user_data", key: MSW_GEGEBEN_KEY }).then((r) => {
      const v = r && r.value;
      return v && v.version === CARD_VERSION && Array.isArray(v.keys) ? v.keys : [];
    });
  }
  _fbLoad() {
    if (this._fbGiven || !this._hass) return;
    this._fbGiven = new Set();
    this._fbRead().then((keys) => { keys.forEach((k) => this._fbGiven.add(k)); this._fbApply(this.shadowRoot); }).catch(() => {});
  }
  _fbSent(key) {
    if (!key) return;
    this._fbGiven = this._fbGiven || new Set();
    this._fbGiven.add(key);
    this._fbRead().catch(() => []).then((keys) => {
      keys.forEach((k) => this._fbGiven.add(k));
      if (!this._hass || !this._hass.callWS) return null;
      return this._hass.callWS({ type: "frontend/set_user_data", key: MSW_GEGEBEN_KEY, value: { version: CARD_VERSION, keys: [...this._fbGiven] } });
    }).catch(() => {});
  }
  /** An der Bedienstelle verschwindet das Zeichen, in der Liste in den Einstellungen kommt der Vermerk dazu. */
  _fbApply(root) {
    if (!root || !this._fbGiven) return;
    root.querySelectorAll("[data-msw]").forEach((el) => {
      if (!this._fbGiven.has(el.dataset.msw) || el.querySelector("dialog[open]")) return;
      const row = el.closest(".exprow");
      if (row) {
        if (row.querySelector(".given")) return;
        const note = document.createElement("small");
        note.className = "given";
        note.textContent = ` · ${this._t("exp_given")}`;
        row.querySelector(".n").append(note);
        return;
      }
      el.hidden = true;
      const line = el.closest(".expline");
      if (line) line.hidden = true;
    });
  }
  _mountMsw(root) {
    if (!root || !this._hass) return;
    const base = {
      projekt: MSW_PROJEKT, version: CARD_VERSION, hass: this._hass,
      onSent: (key) => this._fbSent(key),
      onClosed: () => { this._fbApply(this.shadowRoot); if (this._renderPending) { this._renderPending = false; this._render(); } },
    };
    root.querySelectorAll("[data-msw]").forEach((el) => {
      if (el.firstChild) return;
      if (!EXP_KEYS.has(el.dataset.msw)) { el.remove(); return; }
      el.append(mswMarke({ ...base, art: "experimentell", funktion: el.dataset.msw }));
    });
    root.querySelectorAll("[data-msw-settings]").forEach((el) => { if (!el.firstChild) el.append(mswEinstellungen(base)); });
    root.querySelectorAll("[data-msw-welt]").forEach((el) => { if (!el.firstChild) el.append(mswKanal(base)); });
    this._fbApply(root);
  }
  _expLine(key) {
    const f = EXPERIMENTAL.find((e) => e.key === key);
    if (!f) return "";
    return `<div class="expline"><span>${esc(this._expLabel(f))}</span><span data-msw="${esc(key)}"></span></div>`;
  }
  _expMark(key) { return EXP_KEYS.has(key) ? `<span data-msw="${esc(key)}"></span>` : ""; }
  _expLabel(f) { const l = this._l2(); return f.label[l] || f.label.en || f.label.de; }

  _render() {
    if (!this._config) return;
    if (this._mswOpen()) { this._renderPending = true; return; }
    const root = this.shadowRoot;
    const vars = this._colorVars();
    if (vars !== this._elColors.textContent) this._elColors.textContent = vars;
    const html = this._html();
    if (html !== this._last) {
      const ae = root.activeElement;
      const fk = ae && ae.dataset ? ae.dataset.fk : null;
      const ss = ae && typeof ae.selectionStart === "number" ? [ae.selectionStart, ae.selectionEnd] : null;
      const scrolls = [...this._elMain.querySelectorAll("[data-scroll]")].map((e) => [e.dataset.scroll, e.scrollTop]);
      // Höhe halten, bis neue Symbole geladen sind: sonst schrumpft die Karte kurz und die Seite springt.
      const h = this._elMain.offsetHeight;
      if (h) this._elMain.style.minHeight = `${h}px`;
      morphHtml(this._elMain, html);
      this._last = html;
      this._mountMsw(this._elMain);
      scrolls.forEach(([k, top]) => { const el = this._elMain.querySelector(`[data-scroll="${k}"]`); if (el && el.scrollTop !== top) el.scrollTop = top; });
      if (fk && root.activeElement !== ae) {
        const el = this._elMain.querySelector(`[data-fk="${fk}"]`);
        if (el) { el.focus({ preventScroll: true }); if (ss && typeof el.setSelectionRange === "function") try { el.setSelectionRange(ss[0], ss[1]); } catch (_) { /* Feldtyp */ } }
      }
      clearTimeout(this._minHTimer);
      this._minHTimer = setTimeout(() => { this._elMain.style.minHeight = ""; }, this._ui.tabChanged ? 0 : 600);
      this._ui.tabChanged = false;
    }
    this._syncPopup();
  }

  _colorVars() {
    const c = this._config;
    const get = (k) => sanitizeColor(c[`color_${k}`]) || COLOR_CONFIG_KEYS[k].fallback;
    const vars = {
      "--em-tab": get("tab_active"), "--em-success": get("success"), "--em-warning": get("warning"),
      "--em-error": get("error"), "--em-info": get("info"), "--em-rowicon": get("row_icon"), "--em-live": get("live_banner"),
    };
    return `:host{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(";")}}`;
  }
  _catIconColor(tab) {
    return sanitizeColor(this._config.color_row_icon) || sanitizeColor(this._config[CATEGORY_ICON_COLOR_KEYS[tab]]) || "";
  }

  _html() {
    const c = this._config;
    const zoom = Math.min(200, Math.max(50, Number(c.zoom) || 100)) / 100;
    let body;
    if (!this._data) {
      body = this._err
        ? `<div class="banner error">${this._ico("mdi:alert-circle-outline")}<div>${esc(this._t("err_connection", { e: this._err }))}</div></div>`
        : `<div class="empty">${esc(this._t("connecting"))}</div>`;
    } else {
      body = this._banners() + this._tabsHtml() + this._contentHtml();
    }
    const icon = this._headerIcon();
    const showTitle = c.show_title !== false && c.title;
    const head = icon || showTitle ? `<div class="header">${icon}${showTitle ? `<span>${esc(c.title)}</span>` : ""}</div>` : "";
    return `<ha-card style="zoom:${zoom}">${head}${body}</ha-card>${this._toast ? `<div class="toast${this._toast.isErr ? " err" : ""}">${esc(this._toast.text)}</div>` : ""}`;
  }

  _headerIcon() {
    const c = this._config;
    if (c.show_icon === false) return "";
    const name = String(c.icon || "").trim();
    if (/^[a-z0-9_-]+:[a-z0-9_-]+$/i.test(name)) return `<ha-icon class="hicon" icon="${esc(name)}"></ha-icon>`;
    return `<img class="hicon" alt="" src="${esc(LOGO_URI)}">`;
  }

  _banners() {
    const d = this._data;
    const s = d.source || {};
    let h = "";
    if (this._err) h += `<div class="banner error">${this._ico("mdi:alert-circle-outline")}<div>${esc(this._t("err_connection", { e: this._err }))}</div></div>`;
    if (s.source === "ecowitt" && s.ecowitt_state && s.ecowitt_state !== "loaded") {
      h += `<div class="banner warning">${this._ico("mdi:alert-outline")}<div>${esc(this._t("warn_core", { t: s.ecowitt_entry || "Ecowitt", s: this._t(`src_state_${s.ecowitt_state}`) }))}</div></div>`;
    }
    if (!this._devices().some((x) => x.status !== "unknown")) {
      h += `<div class="banner info">${this._ico("mdi:information-outline")}<div>${esc(this._t(s.source === "ecowitt" ? "wait_core" : "wait_data"))}</div></div>`;
    }
    const delay = (d.options && d.options.offline_delay) || 600;
    for (const st of s.stations || []) {
      if (st.last_seen && Date.now() - new Date(st.last_seen).getTime() > delay * 1000) {
        h += `<div class="banner error">${this._ico("mdi:access-point-network-off")}<div>${esc(this._t("warn_station", { m: st.model || "", t: new Date(st.last_seen).toLocaleString(this._lang) }))}</div></div>`;
      }
    }
    return h;
  }

  _tabsHtml() {
    const tabs = this._visibleTabs();
    if (tabs.length <= 1) return "";
    const cur = this._currentTab();
    const s = this._data.stats;
    const badge = (tab) => {
      if (tab === "sensors" && s.offline) return [s.offline, "var(--em-error)"];
      if (tab === "battery" && s.battery_low) return [s.battery_low, s.battery_critical ? "var(--em-error)" : "var(--em-warning)"];
      if (tab === "rain" && this._raining()) return ["●", "var(--em-info)"];
      if (tab === "settings" && this._data.app.update_available) return ["↑", "var(--em-warning)"];
      return null;
    };
    return `<div class="tabs">${tabs.map((t) => {
      const b = badge(t);
      const ic = this._catIconColor(t);
      return `<button class="tab${t === cur ? " active" : ""}" data-act="tab" data-tab="${t}" title="${esc(this._t(TAB_META[t].label))}"${ic ? ` style="--ic:${esc(ic)}"` : ""}>${this._ico(TAB_META[t].icon)}<span class="lbl">${esc(this._t(TAB_META[t].label))}</span>${b ? `<span class="badge" style="--c:${b[1]}">${esc(b[0])}</span>` : ""}</button>`;
    }).join("")}</div>`;
  }

  _contentHtml() {
    const tab = this._currentTab();
    const exp = TAB_META[tab].exp ? this._expLine(TAB_META[tab].exp) : "";
    if (tab === "settings") return this._settingsHtml();
    if (tab === "weather") return exp + this._weatherHtml();
    if (tab === "rain") return exp + this._rainHtml();
    if (tab === "soil") return exp + this._soilHtml();
    return exp + this._statsHtml() + this._barHtml(tab) + this._listHtml(tab);
  }

  /* ---------- Wetter ---------- */
  _raining() {
    return this._devices().some((d) => {
      const st = this._read(d, "raining");
      const rate = this._val(d, "rain_rate");
      return (st && st.value) || (rate !== null && rate > 0);
    });
  }
  _tile(opts) {
    const { icon, label, value, unit, sub, entity, hero, rot, color } = opts;
    const ic = this._catIconColor("weather");
    const arrow = rot !== undefined && rot !== null ? `<span class="arrow" style="transform:rotate(${Number(rot) + 180}deg)">${this._ico("mdi:navigation")}</span>` : "";
    return `<div class="tile${hero ? " hero" : ""}"${entity ? ` data-act="more" data-ent="${esc(entity)}"` : ""}${ic ? ` style="--ic:${esc(ic)}"` : ""}>
<div class="th">${this._ico(icon)}<span>${esc(label)}</span></div>
<div class="tv"${color ? ` style="color:${color}"` : ""}>${value}${unit ? `<small>${esc(unit)}</small>` : ""} ${arrow}</div>${sub ? `<div class="ts">${sub}</div>` : ""}</div>`;
  }
  _tv(d, kind) {
    const r = this._read(d, kind);
    if (!r || r.value === null || r.value === undefined) return { v: "–", u: "", e: r && r.entity };
    const n = typeof r.value === "number" ? this._num(r.value, kind) : null;
    return { v: n !== null ? esc(n) : esc(r.value), u: n !== null ? r.unit || "" : "", e: r.entity };
  }
  _weatherHtml() {
    const o = this._first("outdoor");
    const g = this._first("gateway");
    const rain = this._devices().find((d) => d.type === "outdoor" && this._read(d, "rain_daily")) || this._first("rain");
    const l = this._first("wh57");
    const t = (k, v) => this._t(k, v);
    let h = `<div class="tiles">`;
    if (o) {
      const temp = this._tv(o, "temperature");
      const subs = [];
      const fl = this._read(o, "feels_like");
      if (fl && fl.value !== null) subs.push(`${esc(t("w_feels"))} ${this._fmt(fl)}`);
      const dp = this._read(o, "dew_point");
      if (dp && dp.value !== null) subs.push(`${esc(t("w_dew"))} ${this._fmt(dp)}`);
      h += this._tile({ icon: "mdi:thermometer", label: `${t("w_outdoor")} · ${this._devName(o)}`, value: temp.v, unit: temp.u, sub: subs.join(" · "), entity: temp.e, hero: true });
      const hum = this._tv(o, "humidity");
      h += this._tile({ icon: "mdi:water-percent", label: t("w_humidity"), value: hum.v, unit: hum.u, entity: hum.e, sub: this._read(o, "vpd") ? `${esc(t("w_vpd"))} ${this._fmt(this._read(o, "vpd"))}` : "" });
      if (this._read(o, "wind_speed")) {
        const w = this._tv(o, "wind_speed");
        const dir = this._read(o, "wind_direction");
        const card = this._read(o, "wind_direction_cardinal");
        const gust = this._read(o, "wind_gust");
        const sub = [card && card.value ? `${this._fmt(card)} (${this._fmt(dir)})` : (dir ? this._fmt(dir) : ""), gust ? `${esc(t("w_gust"))} ${this._fmt(gust)}` : ""].filter(Boolean).join(" · ");
        h += this._tile({ icon: "mdi:weather-windy", label: t("w_wind"), value: w.v, unit: w.u, sub, entity: w.e, rot: dir && typeof dir.value === "number" ? dir.value : null });
      }
      if (this._read(o, "solar_radiation") || this._read(o, "uv_index")) {
        const sr = this._tv(o, "solar_radiation");
        const uv = this._read(o, "uv_index");
        const lux = this._read(o, "illuminance");
        h += this._tile({ icon: "mdi:white-balance-sunny", label: t("w_sun"), value: sr.v, unit: sr.u, entity: sr.e, sub: [uv ? `${esc(t("w_uv"))} ${this._fmt(uv, false)}` : "", lux ? this._fmt(lux) : ""].filter(Boolean).join(" · ") });
      }
    }
    if (g && this._read(g, "pressure_relative")) {
      const p = this._tv(g, "pressure_relative");
      h += this._tile({ icon: "mdi:gauge", label: t("w_pressure"), value: p.v, unit: p.u, entity: p.e, sub: this._read(g, "pressure_absolute") ? `abs. ${this._fmt(this._read(g, "pressure_absolute"))}` : "" });
    }
    if (rain) {
      const r = this._tv(rain, "rain_daily");
      const rate = this._read(rain, "rain_rate");
      const now = this._raining();
      h += this._tile({ icon: now ? "mdi:weather-pouring" : "mdi:weather-rainy", label: t("w_rain"), value: r.v, unit: r.u, entity: r.e,
        sub: `${esc(t(now ? "w_raining" : "w_dry"))}${rate ? ` · ${esc(t("w_rate"))} ${this._fmt(rate)}` : ""}`, color: now ? "var(--em-info)" : "" });
    }
    if (l) {
      const dist = this._read(l, "lightning_distance");
      const cnt = this._read(l, "lightning_count");
      const last = this._read(l, "lightning_last");
      const has = last && last.value;
      h += this._tile({ icon: "mdi:flash", label: t("w_lightning"), value: has && dist ? this._tv(l, "lightning_distance").v : "–", unit: has && dist ? dist.unit : "",
        entity: (last && last.entity) || (dist && dist.entity), sub: has ? `${esc(t("w_last"))} ${this._ts(last.value)} · ${esc(t("w_strikes", { n: cnt && cnt.value != null ? cnt.value : 0 }))}` : esc(t("w_lightning_none")) });
    }
    if (g && this._read(g, "indoor_temperature")) {
      const it = this._tv(g, "indoor_temperature");
      const ih = this._read(g, "indoor_humidity");
      h += this._tile({ icon: "mdi:home-thermometer-outline", label: `${t("w_indoor")} · ${this._devName(g)}`, value: it.v, unit: it.u, entity: it.e, sub: ih ? this._fmt(ih) : "" });
    }
    h += `</div>`;
    if (h === `<div class="tiles"></div>`) h = "";
    // Weitere Thermo-Hygrometer als kleine Kacheln
    const th = this._devices().filter((d) => ["wh31", "wh45", "wn38", "wh41"].includes(d.type));
    if (!h && !th.length) return `<div class="empty">${esc(t("w_no_outdoor"))}</div>`;
    if (th.length) {
      h += `<div class="section">${this._ico("mdi:thermometer")}<span>${esc(this._t("tab_sensors"))}</span></div><div class="tiles">`;
      for (const d of th) {
        const k = MAIN_KINDS[d.type][0];
        const v = this._tv(d, k);
        const sec = (MAIN_KINDS[d.type] || []).slice(1).map((x) => this._read(d, x)).filter(Boolean).map((r) => this._fmt(r)).join(" · ");
        h += `<div class="tile" data-act="open" data-dev="${esc(d.device)}"><div class="th">${this._ico(TYPE_ICON[d.type] || "mdi:thermometer")}<span>${esc(this._devName(d))}</span></div><div class="tv"${d.status === "offline" ? ' style="opacity:.5"' : ""}>${v.v}${v.u ? `<small>${esc(v.u)}</small>` : ""}</div><div class="ts">${sec}</div></div>`;
      }
      h += `</div>`;
    }
    return h;
  }

  /* ---------- Regen ---------- */
  _rainHtml() {
    const list = this._devices().filter((d) => (d.readings || []).some((r) => RAIN_KINDS.includes(r.kind)));
    if (!list.length) return `<div class="empty">${esc(this._t("rain_none"))}</div>`;
    let h = `<div class="settings" data-scroll="rain">`;
    for (const d of list) {
      const st = this._read(d, "raining");
      const rate = this._val(d, "rain_rate");
      const now = (st && st.value) || (rate !== null && rate > 0);
      let body = `<div class="settings-line"><span class="lbl">${esc(this._t("info_status"))}</span><span class="val"><span class="pill" style="--c:${now ? "var(--em-info)" : "var(--em-rowicon)"}">${esc(this._t(now ? "rain_now" : "rain_dry"))}</span></span></div>`;
      const year = this._val(d, "rain_yearly") || this._val(d, "rain_total") || 0;
      for (const k of RAIN_KINDS) {
        const r = this._read(d, k);
        if (!r) continue;
        const bar = ["rain_daily", "rain_weekly", "rain_monthly"].includes(k) && year > 0 && typeof r.value === "number"
          ? `<div class="mbar" style="--c:var(--em-info)"><i style="width:${Math.min(100, (r.value / year) * 100 * (k === "rain_daily" ? 20 : k === "rain_weekly" ? 6 : 2))}%"></i></div>` : "";
        body += `<div class="settings-line click" data-act="more" data-ent="${esc(r.entity || "")}"><span class="lbl">${esc(this._kindLabel(k))}${r.derived ? ` <small>(${esc(this._t("derived"))})</small>` : ""}${k === "rain_total" ? this._expMark("rain_total_piezo") : ""}</span><span class="val">${this._fmt(r)}</span></div>${bar}`;
      }
      const piezo = (d.readings || []).some((r) => r.key.includes("piezo"));
      h += this._acc(`r:${d.device}`, now ? "mdi:weather-pouring" : "mdi:weather-rainy", `${this._devName(d)}${piezo ? ` · ${this._t("rain_piezo")}` : ""}`, body, { open: true, meta: this._fmt(this._read(d, "rain_daily")) });
    }
    return `${h}</div>`;
  }

  /* ---------- Boden ---------- */
  _soilHtml() {
    const moist = this._devices().filter((d) => ["wh51", "wh52"].includes(d.type));
    const probes = this._devices().filter((d) => d.type === "wn34");
    const leaf = this._devices().filter((d) => d.type === "wn35");
    if (!moist.length && !probes.length && !leaf.length) return `<div class="empty">${esc(this._t("soil_none"))}</div>`;
    let h = "";
    if (moist.length) {
      h += `<div class="section">${this._ico("mdi:water-percent")}<span>${esc(this._t("soil_moist"))}</span></div><div class="list">`;
      for (const d of moist) {
        const v = this._val(d, "soil_moisture");
        const extra = d.type === "wh52" ? ["soil_temperature", "soil_ec"].map((k) => this._read(d, k)).filter(Boolean).map((r) => this._fmt(r)).join(" · ") : "";
        h += `<div class="row" data-act="open" data-dev="${esc(d.device)}"><div class="ico"${this._catIconColor("soil") ? ` style="--ic:${esc(this._catIconColor("soil"))}"` : ""}>${this._ico(TYPE_ICON[d.type])}<span class="dot" style="--c:${this._color(d.status)}"></span></div>
<div class="main"><div class="name">${esc(this._devName(d))}${this._batteryFlag(d)}</div><div class="mbar" style="--c:var(--em-success)"><i style="width:${v === null ? 0 : Math.max(0, Math.min(100, v))}%"></i></div>${extra ? `<div class="sub">${extra}</div>` : ""}</div>
<div class="pills"><span class="pill">${v === null ? "–" : `${esc(this._num(v, "soil_moisture"))} %`}</span></div></div>`;
      }
      h += `</div>`;
    }
    if (probes.length) {
      h += `<div class="section">${this._ico("mdi:thermometer-probe")}<span>${esc(this._t("soil_probe"))}</span></div><div class="list">`;
      h += probes.map((d) => this._rowHtml(d, "soil")).join("");
      h += `</div>`;
    }
    if (leaf.length) {
      h += `<div class="section">${this._ico("mdi:leaf")}<span>${esc(this._t("soil_leaf"))}</span></div><div class="list">`;
      h += leaf.map((d) => this._rowHtml(d, "soil")).join("");
      h += `</div>`;
    }
    return h;
  }

  /* ---------- Sensoren und Batterie ---------- */
  _statsHtml() {
    if (!this._config.show_stats) return "";
    const s = this._data.stats;
    const f = this._ui.filter;
    const chip = (key, label, val, color) => `<button class="chip${f === key ? " on" : ""}" data-act="filter" data-filter="${key}"${color ? ` style="--c:${color}"` : ""}>${esc(label)} <b>${val}</b></button>`;
    return `<div class="stats">${chip("all", this._t("stat_total"), s.total)}${chip("offline", this._t("stat_offline"), s.offline, "var(--em-error)")}${chip("battery", this._t("stat_battery"), s.battery_low, "var(--em-warning)")}</div>`;
  }
  _barHtml() {
    const c = this._config;
    if (!c.show_search && !c.show_filter_bar) return "";
    const sort = this._ui.sort;
    const search = c.show_search ? `<input type="search" data-fk="search" data-role="search" placeholder="${esc(this._t("search"))}" value="${esc(this._ui.search)}">` : "";
    const sel = c.show_filter_bar ? `<select data-role="sort" data-fk="sort">${["type", "name", "status", "battery"].map((k) => `<option value="${k}"${sort === k ? " selected" : ""}>${esc(this._t(`sort_${k}`))}</option>`).join("")}</select>` : "";
    return `<div class="bar">${search}${sel}</div>`;
  }
  _devicesFor(tab) {
    const f = this._ui.filter;
    const q = this._ui.search.trim().toLowerCase();
    let list = this._devices().filter((d) => (tab === "battery" ? !!d.battery : true));
    if (f === "offline") list = list.filter((d) => d.status === "offline");
    else if (f === "battery") list = list.filter((d) => d.battery && ["low", "critical"].includes(d.battery.level));
    if (q) list = list.filter((d) => `${this._devName(d)} ${d.model} ${this._typeLabel(d)}`.toLowerCase().includes(q));
    const order = { offline: 0, unknown: 1, online: 2 };
    const lv = { critical: 0, low: 1, ok: 2 };
    const sort = tab === "battery" && this._ui.sort === "type" ? "battery" : this._ui.sort;
    return [...list].sort((a, b) => {
      if (sort === "name") return this._devName(a).localeCompare(this._devName(b));
      if (sort === "status") return (order[a.status] - order[b.status]) || a.order - b.order;
      if (sort === "battery") {
        const la = a.battery ? lv[a.battery.level] : 9, lb = b.battery ? lv[b.battery.level] : 9;
        const pa = a.battery && a.battery.percent != null ? a.battery.percent : 101, pb = b.battery && b.battery.percent != null ? b.battery.percent : 101;
        return (la - lb) || (pa - pb) || a.order - b.order;
      }
      return a.order - b.order;
    });
  }
  _listHtml(tab) {
    const all = this._devicesFor(tab);
    const max = Math.max(1, Number(this._config.max_rows) || 100);
    if (!all.length) {
      const anyFilter = this._ui.filter !== "all" || this._ui.search.trim();
      return `<div class="list"><div class="empty">${esc(this._t(anyFilter ? "empty_filter" : (tab === "battery" ? "bat_none" : "empty_list")))}</div></div>`;
    }
    const rows = all.slice(0, max).map((d) => this._rowHtml(d, tab)).join("");
    const more = all.length > max ? `<div class="more">${esc(this._t("more_rows", { n: all.length - max }))}</div>` : "";
    const hint = tab === "battery" ? `<div class="note" style="margin:8px 14px 0">${esc(this._t("bat_hint"))} ${this._expMark("battery_estimate")}</div>` : "";
    return `${hint}<div class="list" data-scroll="list">${rows}${more}</div>`;
  }
  _batteryText(b) {
    if (!b) return "";
    if (b.kind === "binary") return this._t(b.level === "ok" ? "bat_ok" : "bat_low");
    if (b.dc) return this._t("bat_dc");
    return b.percent != null ? `${Math.round(b.percent)} %` : "–";
  }
  _batteryPill(b) {
    if (!b) return "";
    const col = this._levelColor(b.level);
    const bar = b.percent != null && !b.dc ? `<span class="batbar" style="--c:${col}"><i style="width:${Math.max(0, Math.min(100, b.percent))}%"></i></span>` : this._ico(b.level === "ok" ? "mdi:battery" : "mdi:battery-alert-variant-outline");
    return `<span class="pill" style="--c:${col}">${bar}${esc(this._batteryText(b))}</span>`;
  }
  _batteryFlag(d) {
    const b = d.battery;
    if (!b || b.level === "ok") return "";
    return `<span class="pill" style="--c:${this._levelColor(b.level)}">${esc(this._t(b.level === "critical" ? "badge_critical" : "badge_low"))}</span>`;
  }
  _rowHtml(d, tab) {
    const c = this._config;
    const ic = this._catIconColor(tab === "soil" ? "soil" : tab);
    const sub = [];
    if (c.show_col_model) sub.push(d.type === "gateway" ? [d.model, d.firmware ? `FW ${d.firmware}` : ""].filter(Boolean).join(" ") : `${d.model}${d.channel ? ` · ${this._t("channel", { n: d.channel })}` : ""}`);
    if (c.show_col_last) sub.push(`${this._t("last_seen")} ${this._ts(d.last_seen)}`);
    let pills = "";
    if (tab === "battery") {
      const b = d.battery;
      pills = this._batteryPill(b);
      if (b.kind === "voltage") pills += `<span class="pill">${esc(this._num(b.raw, "battery_voltage"))} V</span>`;
      else if (b.kind === "level" && !b.dc) pills += `<span class="pill">${esc(this._t("bat_level", { n: b.raw }))}</span>`;
    } else {
      if (c.show_col_values) {
        pills += (MAIN_KINDS[d.type] || []).map((k) => this._read(d, k)).filter(Boolean).map((r) => `<span class="pill">${this._fmt(r)}</span>`).join("");
      }
      if (c.show_col_battery && d.battery) pills += this._batteryPill(d.battery);
    }
    return `<div class="row" data-act="open" data-dev="${esc(d.device)}">
<div class="ico"${ic ? ` style="--ic:${esc(ic)}"` : ""}>${this._ico(TYPE_ICON[d.type] || TYPE_ICON.unknown)}<span class="dot" style="--c:${this._color(d.status)}"></span></div>
<div class="main"><div class="name">${esc(this._devName(d))}${tab !== "battery" ? this._batteryFlag(d) : ""}</div><div class="sub">${sub.join(" · ")}</div></div>
<div class="pills">${pills}</div></div>`;
  }

  /* ---------- Akkordeon ---------- */
  _acc(key, icon, title, body, opts = {}) {
    const open = key in this._ui.acc ? this._ui.acc[key] : !!opts.open;
    return `<details class="settings-accordion${opts.variant ? ` ${opts.variant}` : ""}" data-k="${esc(key)}"${open ? " open" : ""}><summary class="settings-accordion-summary">${this._ico(icon)}<span class="grow">${esc(title)}</span>${opts.meta ? `<span class="meta">${opts.meta}</span>` : ""}</summary><div class="settings-accordion-body">${body}</div></details>`;
  }
  _line(label, valueHtml) { return `<div class="settings-line"><span class="lbl">${esc(label)}</span><span class="val">${valueHtml}</span></div>`; }

  /* ---------- Einstellungen (Zahnrad) ---------- */
  _settingsHtml() {
    const d = this._data;
    const a = d.app;
    const t = (k, v) => this._t(k, v);
    const upd = !!a.update_available;
    const mism = a.version !== CARD_VERSION;
    let status;
    if (upd) status = `<div class="note warn">${esc(t("ver_update_avail"))}</div>`;
    else if (mism) status = `<div class="note warn">${esc(t("ver_mismatch"))}</div>`;
    else if (a.check_failed) status = `<div class="note err">${esc(t("ver_check_failed"))}</div>`;
    else if (!a.latest_version) status = `<div class="note">${esc(t("ver_no_release"))}</div>`;
    else status = `<div class="note ok">${esc(t("ver_ok"))}</div>`;
    const relUrl = a.release_url && String(a.release_url).startsWith("https://github.com/") ? a.release_url : RELEASES;
    const canAct = this._canWrite();
    let h = "";
    h += this._acc("app", "mdi:tag-outline", t("acc_version"),
      this._line(t("ver_integration"), esc(a.version)) + this._line(t("ver_card"), esc(CARD_VERSION)) +
      this._line(t("ver_latest"), esc(a.latest_version || t("ver_none"))) + this._line(t("ver_checked"), this._ts(a.checked_at)) + status +
      `<div class="btns">${canAct ? `<button class="btn" data-act="checkupd">${this._ico("mdi:refresh")}${esc(t("ver_check_now"))}</button>` : ""}<a class="btn" href="${esc(relUrl)}" target="_blank" rel="noopener noreferrer">${this._ico("mdi:github")}${esc(t("ver_release"))}</a></div>`,
      { open: true, variant: upd || mism ? "update" : "", meta: `${esc(a.version)}${this._expMark("update_check")}` });

    // Datenempfang
    const s = d.source || {};
    let sb = this._line(t("src_source"), esc(t(s.source === "ecowitt" ? "src_ecowitt" : "src_webhook")));
    if (s.source === "ecowitt") {
      sb += this._line(t("src_entry"), esc(s.ecowitt_entry || "–")) +
        this._line(t("info_status"), `<span class="pill" style="--c:${s.ecowitt_state === "loaded" ? "var(--em-success)" : "var(--em-warning)"}">${esc(t(`src_state_${s.ecowitt_state}`))}</span>`) +
        this._line(t("src_entities"), String(s.ecowitt_entities ?? 0));
    } else {
      sb += this._line(t("src_last"), this._ts(s.last_post)) + this._line(t("src_posts"), String(s.posts ?? 0));
      if (s.last_error) sb += this._line(t("src_error"), `<span class="pill" style="--c:var(--em-error)">${esc(s.last_error)}</span>`);
    }
    for (const st of s.stations || []) {
      sb += this._line(`${t("info_station")} ${st.model || ""}`, `${st.firmware ? `FW ${esc(st.firmware)} · ` : ""}${st.frequency ? `${esc(st.frequency)} · ` : ""}${this._ts(st.last_seen)}`);
      if (st.interval) sb += this._line(t("src_interval"), `${esc(st.interval)} s`);
    }
    if (s.source !== "ecowitt") {
      if (s.webhook_path) {
        sb += `<div class="note">${esc(t("src_setup"))}</div>` + this._line(t("src_proto"), "Ecowitt") + this._line(t("src_server"), esc(t("src_server_val"))) +
          this._line(t("src_port"), "8123") + `<div class="settings-line"><span class="lbl">${esc(t("src_path"))}</span><span class="val"><code>${esc(s.webhook_path)}</code></span></div>` +
          `<div class="btns"><button class="btn small" data-act="copy" data-copy="${esc(s.webhook_path)}">${this._ico("mdi:content-copy")}${esc(t("copy"))}</button></div><div class="note warn">${esc(t("src_one_target"))}</div>`;
      } else sb += `<div class="note">${esc(t("src_path_admin"))}</div>`;
    }
    const unknown = this._devices().flatMap((x) => x.unknown || []);
    if (unknown.length) sb += this._line(t("src_unknown_keys"), `${unknown.map((k) => `<code>${esc(k)}</code>`).join(" ")}${this._expMark("unknown_sensors")}`);
    sb += `<div class="note">${esc(t("src_change"))}</div>`;
    h += this._acc("source", s.source === "ecowitt" ? "mdi:link-variant" : "mdi:webhook", t("acc_source"), sb,
      { open: true, meta: this._expMark(s.source === "ecowitt" ? "ecowitt_source" : "webhook") });

    const o = d.options || {};
    h += this._acc("options", "mdi:tune", t("acc_options"),
      this._line(t("opt_battery_low"), `${esc(o.battery_low)} %`) + this._line(t("opt_battery_critical"), `${esc(o.battery_critical)} %`) +
      this._line(t("opt_offline_delay"), `${esc(o.offline_delay)} s`) + this._line(t("opt_events"), esc(t(o.events_enabled ? "on" : "off"))) +
      this._line(t("opt_unknown"), esc(t(o.unknown_sensors ? "on" : "off"))) + this._line(t("opt_read_only"), esc(t(this._config.read_only ? "on" : "off"))) +
      `<div class="note">${esc(t("src_change"))}</div>`);

    if (canAct) {
      const confirm = this._ui.confirm === "clear";
      h += this._acc("maintenance", "mdi:wrench", t("acc_maintenance"),
        `<div class="note">${esc(t("maint_clear_hint"))}</div><div class="btns"><button class="btn${confirm ? " confirm" : ""}" data-act="clearevents">${this._ico("mdi:delete-sweep-outline")}${esc(t(confirm ? "maint_clear_confirm" : "maint_clear"))}</button></div>`);
    }

    const ev = d.events || [];
    h += this._acc("events", "mdi:history", t("acc_events"),
      ev.length ? ev.slice(0, 50).map((x) => {
        const dev = this._devices().find((y) => y.slot === x.device);
        const name = dev ? this._devName(dev) : x.name;
        const extra = x.type === "lightning_detected" && x.distance_km != null ? ` · ${x.distance_km} km` : (x.type === "battery_low" && x.percent != null ? ` · ${x.percent} %` : "");
        return this._line(`${name} · ${t(`ev_${x.type}`)}${extra}`, this._ts(x.t));
      }).join("") : `<div class="note">${esc(t("events_empty"))}</div>`,
      { meta: `${ev.length}${this._expMark("events")}` });

    h += this._acc("feedback", "mdi:message-reply-text-outline", t("acc_feedback"),
      `<div class="note">${esc(t("feedback_hint"))}</div><div data-msw-settings></div>`, { open: true });
    let expBody = `<div class="note">${esc(t("exp_call", { n: EXPERIMENTAL.length }))}</div>`;
    for (const [g, names] of Object.entries(EXP_GROUPS)) {
      const list = EXPERIMENTAL.filter((f) => f.group === g);
      if (!list.length) continue;
      expBody += `<div class="expgroup">${esc(names[this._l2()] || names.en)}</div>`;
      expBody += list.map((f) => `<div class="exprow">${this._ico(f.icon)}<span class="n">${esc(this._expLabel(f))} <small>${esc(f.since)}</small></span><span data-msw="${esc(f.key)}"></span></div>`).join("");
    }
    h += this._acc("experimental", "mdi:flask-outline", t("acc_experimental"), expBody, { open: true, meta: esc(String(EXPERIMENTAL.length)) });
    h += this._acc("welt", "mdi:heart-outline", "Meine smarte Welt", `<div data-msw-welt></div>`, { open: true });
    return `<div class="settings" data-scroll="settings">${h}</div>`;
  }

  /* ---------- Popup ---------- */
  _device(id) {
    if (!this._data) return undefined;
    if (!this._devIndex) this._devIndex = new Map(this._devices().map((x) => [x.device, x]));
    return this._devIndex.get(id);
  }
  _syncPopup() {
    const id = this._ui.popup;
    const d = id && this._device(id);
    if (!d) {
      if (this._elPop.firstChild) { this._elPop.textContent = ""; this._popLast = ""; }
      return;
    }
    if (this._elPop.dataset.dev !== id || !this._elPop.firstChild) {
      this._elPop.dataset.dev = id;
      this._popLast = "";
      this._elPop.innerHTML = `<div class="backdrop" data-act="backdrop"><div class="popup" role="dialog"><div class="phead"><span class="pi"></span><span class="t"></span><button class="btn icon" data-act="close" title="×">${this._ico("mdi:close")}</button></div><div class="pbody" id="pbody"></div></div></div>`;
    }
    const pi = this._elPop.querySelector(".pi");
    const icon = this._ico(TYPE_ICON[d.type] || TYPE_ICON.unknown);
    if (pi.innerHTML !== icon) pi.innerHTML = icon;
    const tt = this._elPop.querySelector(".phead .t");
    if (tt.textContent !== this._devName(d)) tt.textContent = this._devName(d);
    const html = this._popupBodyHtml(d);
    if (html !== this._popLast) {
      const body = this._elPop.querySelector("#pbody");
      const top = body.scrollTop;
      this._popLast = html;
      morphHtml(body, html);
      if (body.scrollTop !== top) body.scrollTop = top;
      this._mountMsw(body);
    }
  }
  _closePopup() {
    this._ui.popup = null;
    this._syncPopup();
  }
  _popupBodyHtml(d) {
    const t = (k, v) => this._t(k, v);
    let info = this._line(t("info_model"), esc(d.model || "–")) + this._line(t("info_type"), esc(this._typeLabel(d)));
    if (d.channel) info += this._line(t("info_channel"), String(d.channel));
    info += this._line(t("info_status"), `<span class="pill" style="--c:${this._color(d.status)}">${esc(t(`status_${d.status}`))}</span>${this._expMark("offline_detection")}`);
    info += this._line(t("last_seen"), this._ts(d.last_seen));
    if (d.battery) {
      const b = d.battery;
      let extra = "";
      if (b.kind === "voltage") extra = ` · ${esc(this._num(b.raw, "battery_voltage"))} V (${esc(t("estimated"))})`;
      else if (b.kind === "level" && !b.dc) extra = ` · ${esc(t("bat_level", { n: b.raw }))}`;
      info += this._line(t("info_battery"), `${this._batteryPill(b)}${extra}`);
    }
    if (d.firmware) info += this._line(t("info_firmware"), esc(d.firmware));
    if (d.frequency) info += this._line(t("info_frequency"), esc(d.frequency));
    if (d.ha_device) info += `<div class="btns"><button class="btn small" data-act="opendevice" data-dev="${esc(d.ha_device)}">${this._ico("mdi:open-in-new")}${esc(t("open_device"))}</button></div>`;
    let h = this._expLine("device_popup") + this._acc("p:info", "mdi:information-outline", t("acc_info"), info, { open: true });
    const line = (r) => `<div class="settings-line${r.entity ? " click" : ""}"${r.entity ? ` data-act="more" data-ent="${esc(r.entity)}"` : ""}><span class="lbl">${esc(this._kindLabel(r.kind, r.key))}${r.derived ? ` <small>(${esc(t("derived"))})</small>` : ""}</span><span class="val">${this._fmt(r)}</span></div>`;
    const main = (d.readings || []).filter((r) => !r.diag);
    const diag = (d.readings || []).filter((r) => r.diag);
    if (main.length) h += this._acc("p:values", "mdi:format-list-bulleted", t("acc_values"), main.map(line).join(""), { open: true, meta: `${main.length}${main.some((r) => r.derived) ? this._expMark("derived_values") : ""}` });
    if (this._config.show_diagnostic && (diag.length || (d.unknown || []).length)) {
      h += this._acc("p:diag", "mdi:stethoscope", t("acc_diag"), diag.map(line).join("") +
        ((d.unknown || []).length ? this._line(t("info_unknown"), d.unknown.map((k) => `<code>${esc(k)}</code>`).join(" ")) : ""), { meta: String(diag.length) });
    }
    return h;
  }

  /* ---------- Bedienung ---------- */
  _onToggle(e) {
    const el = e.target;
    if (!el || el.tagName !== "DETAILS" || !el.dataset.k) return;
    this._ui.acc[el.dataset.k] = el.open;
  }
  _onInput(e) {
    const el = e.target;
    if (el.dataset.role === "search") { this._ui.search = el.value; this._render(); }
  }
  _onChange(e) {
    const el = e.target;
    if (el.dataset.role === "sort") { this._ui.sort = el.value; this._render(); }
  }
  _onClick(e) {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const act = el.dataset.act;
    if (act === "backdrop") { if (e.target === el) this._closePopup(); return; }
    e.stopPropagation();
    switch (act) {
      case "tab": this._ui.tab = el.dataset.tab; this._ui.filter = "all"; this._ui.tabChanged = true; this._render(); break;
      case "filter": this._ui.filter = this._ui.filter === el.dataset.filter ? "all" : el.dataset.filter; this._render(); break;
      case "open": this._ui.popup = el.dataset.dev; this._render(); break;
      case "close": this._closePopup(); break;
      case "checkupd": this._action({ action: "check_update" }); break;
      case "clearevents": this._confirm("clear", () => this._action({ action: "clear_events" })); break;
      case "more": if (el.dataset.ent) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: el.dataset.ent }, bubbles: true, composed: true })); break;
      case "opendevice": this._navigate(`/config/devices/device/${el.dataset.dev}`); break;
      case "copy": this._copy(el.dataset.copy); break;
      default: break;
    }
  }
  _confirm(key, fn) {
    if (this._ui.confirm === key) { this._ui.confirm = null; clearTimeout(this._confirmTimer); this._render(); fn(); return; }
    this._ui.confirm = key;
    this._render();
    clearTimeout(this._confirmTimer);
    this._confirmTimer = setTimeout(() => { this._ui.confirm = null; this._render(); }, 4000);
  }
  _navigate(path) {
    this._closePopup();
    window.history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false }, bubbles: true, composed: true }));
  }
  async _copy(text) {
    try { await navigator.clipboard.writeText(text); this._showToast(this._t("copied"), false); } catch (_) { /* ohne Zwischenablage */ }
  }
  async _action(payload) {
    if (!this._hass) return;
    const msg = Object.assign({ type: `${WS}/action` }, payload);
    if (this._config.entry_id) msg.entry_id = this._config.entry_id;
    try {
      await this._hass.callWS(msg);
      this._showToast(this._t("resp_ok"), false);
    } catch (e) {
      const code = e && e.code === "unauthorized" ? this._t("err_no_admin") : (e && (e.message || e.code)) || "?";
      this._showToast(this._t("resp_error", { e: code }), true);
    }
  }
}

/* ---------------------------------------------------------------- Editor */
class EcowittManagerCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = Object.assign({}, DEFAULTS);
    this._info = null;
    this._built = false;
  }
  setConfig(config) {
    this._config = Object.assign({}, DEFAULTS, config || {});
    this._render();
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._loadInfo();
    if (this._form) this._form.hass = hass;
  }
  get _lang() { return pickLang(this._hass && this._hass.language); }
  _t(k, v) { return tr(this._lang, k, v); }
  async _loadInfo() {
    try { this._info = await this._hass.callWS({ type: `${WS}/info` }); } catch (_) { this._info = false; }
    this._render();
  }
  _schema() {
    const t = (k, v) => this._t(k, v);
    return [
      { name: "title", selector: { text: {} } },
      { name: "show_title", selector: { boolean: {} } },
      { name: "show_icon", selector: { boolean: {} } },
      { name: "icon", selector: { icon: {} } },
      { name: "entry_id", selector: { text: {} } },
      { type: "expandable", name: "", title: t("ed_group_categories"), expanded: true, flatten: true, schema: [
        ...TAB_ORDER.map((k) => ({ name: `show_${k}`, selector: { boolean: {} } })),
        { name: "default_tab", selector: { select: { mode: "dropdown", options: TAB_ORDER.map((k) => ({ value: k, label: t(TAB_META[k].label) })) } } },
      ] },
      { type: "expandable", name: "", title: t("ed_group_display"), flatten: true, schema: [
        { name: "max_rows", selector: { number: { min: 5, max: 500, mode: "box" } } },
        { name: "zoom", selector: { number: { min: 50, max: 200, mode: "box" } } },
        { name: "show_stats", selector: { boolean: {} } },
        { name: "show_search", selector: { boolean: {} } },
        { name: "show_filter_bar", selector: { boolean: {} } },
        { name: "default_sort", selector: { select: { mode: "dropdown", options: ["type", "name", "status", "battery"].map((k) => ({ value: k, label: t(`sort_${k}`) })) } } },
        { name: "show_diagnostic", selector: { boolean: {} } },
        { type: "expandable", name: "", title: t("ed_group_columns"), flatten: true, schema: [
          { name: "show_col_model", selector: { boolean: {} } }, { name: "show_col_values", selector: { boolean: {} } },
          { name: "show_col_battery", selector: { boolean: {} } }, { name: "show_col_last", selector: { boolean: {} } },
        ] },
      ] },
      { type: "expandable", name: "", title: t("ed_group_edit"), flatten: true, schema: [
        { name: "read_only", selector: { boolean: {} } },
      ] },
    ];
  }
  _label(name) {
    const t = (k, v) => this._t(k, v);
    const m = name.match(/^show_(.+)$/);
    if (m && TAB_META[m[1]]) return t("ed_show_cat", { c: t(TAB_META[m[1]].label) });
    const map = {
      title: "ed_title", show_title: "ed_show_title", show_icon: "ed_show_icon", icon: "ed_icon", entry_id: "ed_entry_id",
      default_tab: "ed_default_tab", max_rows: "ed_max_rows", zoom: "ed_zoom", show_stats: "ed_show_stats",
      show_search: "ed_show_search", show_filter_bar: "ed_show_filter_bar", default_sort: "ed_default_sort",
      show_col_model: "ed_col_model", show_col_values: "ed_col_values", show_col_battery: "ed_col_battery",
      show_col_last: "ed_col_last", show_diagnostic: "ed_show_diagnostic", read_only: "ed_read_only",
    };
    return map[name] ? t(map[name]) : name;
  }
  _versionHtml() {
    const t = (k, v) => this._t(k, v);
    if (this._info === null) return "";
    if (this._info === false) return `<div class="ver">${esc(t("ed_version_unknown", { c: CARD_VERSION }))}</div>`;
    let h = `<div class="ver">${esc(t("ed_version", { c: CARD_VERSION, i: this._info.version }))}</div>`;
    if (this._info.update_available) h += `<div class="warn">${esc(t("ed_update_warn", { v: this._info.latest_version }))}</div>`;
    else if (this._info.version !== CARD_VERSION) h += `<div class="warn">${esc(t("ed_mismatch_warn"))}</div>`;
    return h;
  }
  _colorsHtml() {
    const t = (k, v) => this._t(k, v);
    const rows = [];
    for (const k of Object.keys(COLOR_CONFIG_KEYS)) rows.push([`color_${k}`, t(`ed_color_${k}`)]);
    for (const k of TAB_ORDER) rows.push([`color_icon_${k}`, t("ed_color_icon", { c: t(TAB_META[k].label) })]);
    return `<details class="colors"><summary>${esc(t("ed_group_colors"))}</summary><div class="note">${esc(t("ed_colors_hint"))}</div>${rows.map(([key, label]) => {
      const val = sanitizeColor(this._config[key]);
      const hex = /^#[0-9a-fA-F]{6}$/.test(val) ? val : "#808080";
      return `<div class="crow"><label>${esc(label)}</label><input type="color" data-ckey="${key}" value="${esc(hex)}"><input type="text" data-ckey="${key}" data-fk="c_${key}" value="${esc(val)}" placeholder="–"></div>`;
    }).join("")}<button class="btn" data-reset="1">${esc(t("ed_colors_reset"))}</button></details>`;
  }
  _render() {
    const root = this.shadowRoot;
    if (!this._built) {
      root.innerHTML = `<style>
        :host{display:block}
        .ver{font-weight:600;margin:4px 0}.warn{color:var(--warning-color,#ff9800);border:1px solid var(--warning-color,#ff9800);border-radius:8px;padding:6px 10px;margin:6px 0;font-size:.88rem}
        .colors{margin-top:12px;border:1px solid var(--divider-color);border-radius:8px;padding:8px 12px}
        .colors summary{cursor:pointer;font-weight:500}.note{font-size:.8rem;color:var(--secondary-text-color);margin:6px 0}
        .crow{display:flex;align-items:center;gap:8px;margin:6px 0}.crow label{flex:1;font-size:.88rem}
        .crow input[type=text]{width:140px;padding:5px 8px;border-radius:6px;border:1px solid var(--divider-color);background:var(--card-background-color,#fff);color:var(--primary-text-color)}
        .btn{margin-top:8px;padding:6px 12px;border-radius:6px;border:1px solid var(--divider-color);background:none;color:var(--primary-text-color);cursor:pointer}
        .exp{font-size:.82rem;color:var(--secondary-text-color);margin:4px 0 10px}
      </style><div id="ver"></div><ha-form id="form"></ha-form><div class="exp" id="exp"></div><div id="colors"></div>`;
      this._form = root.getElementById("form");
      this._form.computeLabel = (s) => this._label(s.name);
      this._form.addEventListener("value-changed", (ev) => { ev.stopPropagation(); this._changed(ev.detail.value); });
      root.addEventListener("input", (ev) => this._colorInput(ev));
      root.addEventListener("click", (ev) => { if (ev.target.dataset && ev.target.dataset.reset) this._resetColors(); });
      this._built = true;
    }
    this._form.hass = this._hass;
    this._form.schema = this._schema();
    this._form.data = this._config;
    root.getElementById("ver").innerHTML = this._versionHtml();
    root.getElementById("exp").textContent = this._t("ed_exp_hint");
    const colors = root.getElementById("colors");
    const open = colors.querySelector("details") && colors.querySelector("details").open;
    if (!colors.dataset.lang || colors.dataset.lang !== this._lang) {
      colors.innerHTML = this._colorsHtml();
      colors.dataset.lang = this._lang;
      if (open) colors.querySelector("details").open = true;
    }
  }
  _changed(value) {
    const next = Object.assign({}, this._config, value);
    if (next.title === undefined) next.title = "";
    this._config = next;
    this._fire();
  }
  _colorInput(ev) {
    const el = ev.target;
    const key = el.dataset && el.dataset.ckey;
    if (!key) return;
    const val = sanitizeColor(el.value);
    this._config = Object.assign({}, this._config, { [key]: val });
    if (!val) delete this._config[key];
    if (el.type === "color") {
      const txt = this.shadowRoot.querySelector(`input[type=text][data-ckey="${key}"]`);
      if (txt) txt.value = val;
    }
    this._fire();
  }
  _resetColors() {
    const next = Object.assign({}, this._config);
    Object.keys(next).filter((k) => k.startsWith("color_")).forEach((k) => delete next[k]);
    this._config = next;
    this.shadowRoot.getElementById("colors").dataset.lang = "";
    this._render();
    this._fire();
  }
  _fire() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, EcowittManagerCard);
if (!customElements.get(`${TAG}-editor`)) customElements.define(`${TAG}-editor`, EcowittManagerCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === TAG)) {
  window.customCards.push({
    type: TAG,
    name: "Ecowitt Manager",
    description: "Wetter, alle Ecowitt-Sensoren, Regen, Boden und Batterien auf einen Blick.",
    preview: false,
  });
}
console.info(`%c ECOWITT MANAGER %c ${CARD_VERSION} `, "color:#fff;background:#3b6642;font-weight:700", "color:#3b6642;background:#eef5ef");
