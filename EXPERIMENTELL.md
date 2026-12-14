# Experimentelle Funktionen – Ecowitt Manager

Stand: 2026-12-14 · Version: 0.1.0

Alle Funktionen dieser ersten Version sind **ungeprüft**, aber **immer aktiv und sichtbar**. Es gibt keinen Schalter, der sie ausblendet.
An jeder Stelle, an der eine dieser Funktionen erscheint, zeigt die Karte das Zeichen „Experimentell“. Darüberfahren (am Handy antippen) zeigt ✓ (funktioniert) und ✕ (Fehler melden). Die vollständige Liste steht in der Karte unter *Einstellungen → Experimentell*. Nach einer Rückmeldung verschwindet das Zeichen für diesen Benutzer bis zur nächsten Version.

Allgemein gilt für alle Zeilen: Geprüft wurde mit den echten Diagnosedaten eines GW2000A (Firmware 3.3.3, 868 MHz) mit WS90, WH31 Kanal 1–7, WH51 Kanal 1 und 4–10, WH57 und WN34 Kanal 1. Diese Daten liefen als simulierter Upload durch Tests gegen echte Home-Assistant-Klassen (pytest-homeassistant-custom-component), dazu ein Browsertest der Karte mit Testdaten in Deutsch, Englisch und Niederländisch. Es gab **keinen** Test mit einem echten Gateway.

## Offen (noch zu prüfen)

| Funktion | Schlüssel | Seit | Warum experimentell | Was zu prüfen ist | Community-Rückmeldungen | Status |
|---|---|---|---|---|---|---|
| Eigener Empfang der Gateway-Daten (Webhook, Protokoll Ecowitt) | `webhook` | 0.1.0 | Neu gebaut. Nur mit simuliertem Upload geprüft. | 1) Integration mit „Eigener Empfang“ einrichten. 2) Server, Port, Pfad im Gateway unter Customized eintragen (Protokoll Ecowitt, Intervall 60 s). 3) Nach spätestens einem Intervall erscheinen Gateway und Sensoren. 4) Zahnrad → Datenempfang zeigt Firmware, Frequenz, Sendeintervall und steigende Datensätze. 5) Webhook-Aufruf von außerhalb des Heimnetzes wird abgelehnt. | – | offen |
| Offizielle Ecowitt-Integration mitlesen | `ecowitt_source` | 0.1.0 | Liest Entitäten der Core-Integration über deren Unique-ID `<PASSKEY>-<schlüssel>`. Nur mit simulierten Entitäten geprüft. | 1) Zweiten Eintrag mit „mitlesen“ anlegen (oder per *Neu konfigurieren* wechseln). 2) Karte zeigt dieselben Sensoren und Werte wie die offizielle Integration. 3) Es entstehen nur 5 eigene Entitäten (Übersicht). 4) Werte ändern sich mit den Core-Entitäten. | – | offen |
| Alle Sensoren als Entitäten mit Geräten je Sensor | `all_sensors` | 0.1.0 | Zuordnung der Schlüssel zu Geräten und Kanälen nach Ecowitt-Dokumentation und `aioecowitt`. Bei Thorstens Sensoren gegen die Diagnose abgeglichen, andere Sensoren ungetestet. | 1) Je Sensor ein Gerät unter dem Gateway (z. B. „Thermo-Hygrometer Kanal 3“, Modell WH31). 2) Werte stimmen mit WS View Plus überein (Temperatur, Feuchte, Wind, Luftdruck, Bodenfeuchte). 3) Einheiten sind metrisch und lassen sich in Home Assistant umstellen. 4) Langzeitstatistik funktioniert. | – | offen |
| Abgeleitete Werte (Taupunkte, gefühlt, Windchill, Hitzeindex, Lux, Himmelsrichtung) | `derived_values` | 0.1.0 | Selbst berechnet (Magnus-Formel, Lux = W/m² ÷ 0,0079 wie in `aioecowitt`). | 1) Taupunkt je Thermo-Hygrometer plausibel. 2) Gefühlte Temperatur weicht bei Wind bzw. Hitze ab. 3) Himmelsrichtung passt zur Gradzahl. | – | offen |
| Regen gesamt (Piezo), fehlt in der offiziellen Integration | `rain_total_piezo` | 0.1.0 | `total_piezo` kennt die Core-Integration nicht. | 1) Sensor „Regen gesamt“ der WS90 vorhanden. 2) Wert stimmt mit WS View Plus überein. 3) Steigt bei Regen. | – | offen |
| Unbekannte Werte als Diagnose-Sensor | `unknown_sensors` | 0.1.0 | Fängt neue Schlüssel ab, die der Manager nicht kennt. | 1) Bei Thorstens Hardware entstehen keine „Wert …“-Sensoren. 2) Option ausschalten: solche Sensoren werden nicht mehr angelegt. | – | offen |
| Batterie in Prozent aus Spannung oder Stufe (geschätzt) | `battery_estimate` | 0.1.0 | Lineare Umrechnung (1 Zelle 1,0–1,4 V, 2 Zellen 2,0–2,8 V, Stufe 0–5). Kein Herstellerwert. | 1) Prozentwerte passen grob zum Alter der Batterien. 2) WH57 mit Stufe 0 wird als kritisch gezeigt; prüfen, ob die Batterie wirklich leer ist. 3) WH31 Kanal 1 meldet „Schwach“; prüfen. | – | offen |
| Offline-Erkennung je Sensor | `offline_detection` | 0.1.0 | Ein Sensor gilt als offline, wenn seine Werte länger als die Offline-Verzögerung fehlen. | 1) Batterie aus einem Sensor nehmen. 2) Nach der Verzögerung (Standard 600 s) zeigt die Karte „offline“. 3) Batterie wieder einlegen: „online“. | – | offen |
| Übersichts-Sensoren (Anzahl, offline, Batterie, letzter Empfang) | `overview_sensors` | 0.1.0 | Neu gebaut. | 1) Gerät „Ecowitt Manager“ mit 5 Sensoren. 2) Werte stimmen mit den Chips der Karte überein. | – | offen |
| Kategorie Wetter | `tab_weather` | 0.1.0 | Nur im Browser mit Testdaten geprüft. | 0) Ohne passende Sensoren ist die Kategorie ausgeblendet (gilt auch für Regen, Boden, Batterie), im Wetter-Tab erscheinen nur Kacheln für vorhandene Werte. 1) Kacheln zeigen Außen, Feuchte, Wind (Pfeil zeigt, wohin der Wind weht), Sonne, Luftdruck, Regen, Blitz, Innen. 2) Klick auf eine Kachel öffnet den Verlauf. | – | offen |
| Kategorie Sensoren mit Filter und Suche | `tab_sensors` | 0.1.0 | Nur im Browser mit Testdaten geprüft. | 1) Alle Sensoren erscheinen. 1a) Weit nach unten scrollen und auf neue Werte warten (Sendeintervall): Die Seite springt nicht nach oben, Suchtext und Fokus bleiben. 2) Filter Offline und Batterie niedrig, Suche und Sortierung funktionieren. 3) Am Handy lesbar. | – | offen |
| Kategorie Regen | `tab_rain` | 0.1.0 | Nur im Browser mit Testdaten geprüft. | 1) Piezo-Werte vollständig. 2) „Regnet gerade“ stimmt. | – | offen |
| Kategorie Boden | `tab_soil` | 0.1.0 | Nur im Browser mit Testdaten geprüft. | 1) Alle WH51 und der WN34 erscheinen mit Wert und Batterie (WN35 Blattnässe in eigenem Abschnitt). | – | offen |
| Kategorie Batterie | `tab_battery` | 0.1.0 | Nur im Browser mit Testdaten geprüft. | 1) Sortierung nach Zustand (kritisch zuerst). 2) Spannung bzw. Stufe sichtbar. | – | offen |
| Sensor-Popup mit allen Messwerten | `device_popup` | 0.1.0 | Nur im Browser mit Testdaten geprüft. | 1) Klick auf einen Sensor öffnet das Popup. 1a) Im Popup scrollen und auf neue Werte warten: Position bleibt. 2) „Gerät öffnen“ führt zur Geräteseite. 3) Popup am Handy scrollbar. | – | offen |
| Ereignisse (offline, Batterie, Regen, Blitz, neuer Sensor) | `events` | 0.1.0 | Nur mit simulierten Uploads geprüft. | 1) Entwicklerwerkzeuge → Ereignisse → `ecowitt_manager_rain_started` abonnieren, Regen abwarten bzw. Piezo-Sensor antippen. 2) Beispiel-Automation aus `examples/` auslösen. 3) Nach einem Neustart keine Ereignisflut. | – | offen |
| Update-Prüfung gegen GitHub | `update_check` | 0.1.0 | Bis zum ersten Release meldet sie „keine gefunden“. | 1) Nach dem ersten Release zeigt das Zahnrad die neueste Version. 2) „Jetzt prüfen“ aktualisiert. | – | offen |
| Karte automatisch als Ressource eintragen | `lovelace_resource` | 0.1.0 | Funktioniert nur, wenn Lovelace im Speichermodus läuft. | 1) Nach der Installation steht die Ressource unter Dashboards → Ressourcen. 2) Karte erscheint im Karten-Auswahldialog. 3) Nach einem Update wechselt `?v=`. | – | offen |
| Anonymisierter Diagnose-Download | `diagnostics` | 0.1.0 | Neu gebaut. | 1) Diagnose herunterladen. 2) Kein PASSKEY, keine Webhook-Adresse, keine Entitäts-IDs enthalten. | – | offen |

## Geprüft

Noch keine. Thorsten setzt „geprüft“ nach seinem Test oder ausreichend positiven Rückmeldungen.

| Funktion | Schlüssel | Geprüft in | Von | Datum |
|---|---|---|---|---|
