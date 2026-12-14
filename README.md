| 🇩🇪<br>**Deutsch** | [🇬🇧<br>**English**](README.en.md) | [🇳🇱<br>**Nederlands**](README.nl.md) |
|:-:|:-:|:-:|

[![YouTube abonnieren](https://img.shields.io/badge/YouTube-Abonnieren-FF0000?logo=youtube&logoColor=white)](https://www.youtube.com/@meinesmartewelt?sub_confirmation=1)
[![Facebook](https://img.shields.io/badge/Facebook-Folgen-1877F2?logo=facebook&logoColor=white)](https://www.facebook.com/meinesmartewelt)
[![Instagram](https://img.shields.io/badge/Instagram-Folgen-E4405F?logo=instagram&logoColor=white)](https://www.instagram.com/meinesmartewelt)
[![TikTok](https://img.shields.io/badge/TikTok-Folgen-000000?logo=tiktok&logoColor=white)](https://www.tiktok.com/@meinesmartewelt)
[![Blog](https://img.shields.io/badge/Blog-Lesen-3b6642)](https://meinesmartewelt.de)
[![Unterstützen](https://img.shields.io/badge/Unterst%C3%BCtzen-Linktree-ed8c2a)](https://meinesmartewelt.de/linktree)

![Ecowitt Manager](docs/images/ecowitt_manager.webp)

# Ecowitt Manager

📖 Blogbeitrag: folgt auf [meinesmartewelt.de](https://meinesmartewelt.de)

Ecowitt Manager ist eine Ergänzung für Home Assistant. Sie nimmt die Daten deines Ecowitt-Gateways (z. B. GW2000, GW1100, GW3000, Wittboy-Konsole) **selbst lokal** entgegen und legt **alle Sensoren** als Geräte und Entitäten an: Wetterstation, Thermo-Hygrometer, Bodenfeuchte, Bodentemperatur, Blitz, Regen, Luftqualität, Leckage und mehr. Dazu gibt es eine Karte mit den Kategorien Wetter, Sensoren, Regen, Boden und Batterie.

Du hast zwei Datenquellen zur Auswahl:

| Datenquelle | So funktioniert es | Entitäten |
|---|---|---|
| **Eigener Empfang (Webhook)** – empfohlen | Das Gateway sendet über „Customized“ direkt an den Ecowitt Manager (Protokoll Ecowitt). | Alle Sensoren mit eigenen Geräten, abgeleiteten Werten, Batterie in Prozent und Regen gesamt (Piezo) |
| **Offizielle Ecowitt-Integration mitlesen** | Die [Core-Integration Ecowitt](https://www.home-assistant.io/integrations/ecowitt) bleibt, wie sie ist. Der Manager liest ihre Entitäten. | Nur 5 Übersichts-Sensoren, sonst nichts doppelt. Was die offizielle Integration nicht kennt (z. B. Regen gesamt Piezo), fehlt. |

> **Wichtig, Version 0.1.0:** Das ist die erste Version. **Alle Funktionen sind experimentell, aber immer aktiv.** Sie tragen in der Karte das Zeichen „Experimentell“. Geprüft wurde mit den echten Diagnosedaten eines GW2000A (WS90, WH31, WH51, WH57, WN34), mit Tests gegen echte Home-Assistant-Klassen und im Browser mit Testdaten, **nicht an einem echten Gateway**. Details in [EXPERIMENTELL.md](EXPERIMENTELL.md).

## Funktionsumfang

| Kategorie (Tab) | Inhalt |
|---|---|
| Wetter | Außentemperatur mit gefühlter Temperatur und Taupunkt, Luftfeuchte, Wind mit Richtungspfeil und Böe, Sonne, UV, Luftdruck, Regen heute, Blitz, Innenwerte des Gateways und Kacheln für alle Thermo-Hygrometer |
| Sensoren | Alle Geräte mit Status, Messwerten und Batterie; Filter (Gesamt, Offline, Batterie niedrig), Suche und Sortierung |
| Regen | Regenrate, Ereignis, Stunde, Tag, 24 Stunden, Woche, Monat, Jahr und gesamt, getrennt nach Piezo und Kippwaage, „Regnet gerade“ |
| Boden | Bodenfeuchte (WH51), Bodentemperatur (WN34), Leitfähigkeit (WH52) und Blattnässe (WN35) |
| Batterie | Alle Sensoren nach Zustand sortiert: Prozent (geschätzt aus Spannung oder Stufe), Spannung, „OK/Schwach“ |
| Popup | Ein Klick auf ein Gerät zeigt Modell, Status, Firmware, alle Messwerte und die Diagnosewerte |
| Zahnrad | App-Version, Datenempfang mit der Adresse für das Gateway, Optionen, Wartung, Ereignisprotokoll, Rückmeldung und Wunsch, Liste der experimentellen Funktionen, Meine smarte Welt |

Erkannte Sensoren (Webhook): WS90, WS85, WS80, WS68, WH65 und WH32 (außen), WH25 (innen), WH40 und WN20 (Regen), WH31 Kanal 1–8, WN34 Kanal 1–8, WH51 Kanal 1–16, WH52 Kanal 1–16, WH41/WH43 Kanal 1–4, WH45/WH46, WH55 Kanal 1–4, WN35 Kanal 1–8, WH54 Kanal 1–4, WN38, WH57 und das Gateway selbst. Werte, die der Manager nicht kennt, legt er als Diagnose-Sensor an (abschaltbar).

## Neu in 0.1.0

- Erste Version. Eigener lokaler Empfang über Webhook oder Mitlesen der offiziellen Ecowitt-Integration.
- Alle Sensoren aus den Daten des Gateways, je Sensor ein eigenes Gerät unter dem Gateway.
- Abgeleitete Werte: Taupunkte, gefühlte Temperatur, Windchill, Hitzeindex, Helligkeit in Lux, Himmelsrichtung.
- Regen gesamt für Piezo-Regenmesser (`total_piezo`), den die offizielle Integration nicht kennt.
- Batterie in Prozent (geschätzt), Offline-Erkennung je Sensor, Ereignisse, Übersichts-Sensoren, Karte mit fünf Kategorien, die sich automatisch an die vorhandenen Sensoren anpasst.

## Bilder

Aufgenommen im Browser mit Testdaten aus den Diagnosedaten eines GW2000A.

| Wetter | Sensoren | Batterie |
|:-:|:-:|:-:|
| ![Wetter](docs/images/karte_weather.webp) | ![Sensoren](docs/images/karte_sensors.webp) | ![Batterie](docs/images/karte_battery.webp) |
| **Regen** | **Popup** | **Zahnrad** |
| ![Regen](docs/images/karte_rain.webp) | ![Popup](docs/images/karte_popup.webp) | ![Einstellungen](docs/images/karte_settings.webp) |

## Voraussetzungen

- Home Assistant ab 2025.6
- Ein Ecowitt-Gateway oder eine Konsole mit „Customized“-Upload (Protokoll Ecowitt), z. B. GW1100, GW1200, GW2000, GW3000, HP2550, WS3900, Wittboy.
- Home Assistant muss im Heimnetz per **HTTP** erreichbar sein. Die Gateways senden kein HTTPS.
- Für die Datenquelle „mitlesen“: die eingerichtete offizielle Ecowitt-Integration.

## Installation

**HACS:** HACS → Drei-Punkte-Menü → Benutzerdefinierte Repositories → `https://github.com/meine-smarte-welt/ecowitt_manager` als Kategorie *Integration* → Ecowitt Manager herunterladen → Home Assistant neu starten.

**Manuell:** Ordner `custom_components/ecowitt_manager` nach `config/custom_components/` kopieren und Home Assistant neu starten.

Danach: Einstellungen → Geräte & Dienste → Integration hinzufügen → **Ecowitt Manager**.

## Einrichtung

1. Datenquelle wählen: **Eigener Empfang (Webhook)** oder **Offizielle Ecowitt-Integration mitlesen**.
2. **Webhook:** Der Assistent zeigt dir am Ende die Werte für das Gateway. Trage sie in der App **WS View Plus** (oder in der Weboberfläche des Gateways) unter *Weather Services* → *Customized* ein:

   | Feld | Wert |
   |---|---|
   | Customized | Enable |
   | Protocol Type | Ecowitt |
   | Server IP / Hostname | IP-Adresse von Home Assistant, z. B. `192.168.1.10` |
   | Path | `/api/webhook/<deine-id>` (steht auch in der Karte unter Zahnrad → Datenempfang) |
   | Port | `8123` |
   | Upload Interval | z. B. `60` Sekunden |

   Das Gateway sendet nur an **ein** eigenes Ziel. Hast du vorher die offizielle Ecowitt-Integration genutzt, bekommt sie danach keine neuen Werte mehr. Du kannst ihren Eintrag dann löschen oder behalten (ihre Entitäten bleiben ohne neue Werte). Der Webhook nimmt nur Daten aus dem Heimnetz an.
3. **Mitlesen:** Den Eintrag der offiziellen Ecowitt-Integration auswählen. Am Gateway änderst du nichts.
4. Unter *Konfigurieren*: Batterie niedrig (Standard 20 %), Batterie kritisch (10 %), Offline-Meldung nach (Standard 600 s, 120–7200 s), Ereignisse senden, unbekannte Werte als Sensor anlegen. Unter *Neu konfigurieren* wechselst du auf eine neue Webhook-Adresse oder einen anderen Ecowitt-Eintrag.

Die Karte wird automatisch als Lovelace-Ressource eingetragen (im YAML-Modus muss `/ecowitt_manager_files/ecowitt-manager-card.js?v=0.1.0` als Modul-Ressource von Hand ergänzt werden).

## Die Karte

```yaml
type: custom:ecowitt-manager-card
title: Ecowitt Manager
default_tab: weather
```

Die Karte passt sich deinen Sensoren an: Kategorien ohne passende Sensoren (z. B. Boden ohne WH51/WN34, Regen ohne Regenmesser) blendet sie automatisch aus, im Wetter-Tab erscheinen nur Kacheln für vorhandene Werte. Neue Messwerte aktualisiert sie an Ort und Stelle, ohne die Karte neu aufzubauen. Die Seite springt dabei nicht nach oben, offene Bereiche, das Popup und das Suchfeld bleiben, wie sie sind.

Alle Optionen lassen sich im grafischen Editor einstellen. Wichtige Schlüssel:

| Schlüssel | Bedeutung | Standard |
|---|---|---|
| `show_weather`, `show_sensors`, `show_rain`, `show_soil`, `show_battery`, `show_settings` | Kategorie anzeigen | `true` |
| `default_tab` | Starttab (`weather`, `sensors`, `rain`, `soil`, `battery`, `settings`) | `weather` |
| `show_title`, `show_icon`, `icon` | Titelzeile, Icon (leer = Logo) | `true`, `true`, leer |
| `max_rows` | Maximale Zeilen je Liste | `100` |
| `zoom` | Skalierung in Prozent | `100` |
| `show_stats`, `show_search`, `show_filter_bar`, `default_sort` | Filter-Chips, Suchfeld, Sortierauswahl, Sortierung beim Start (`type`, `name`, `status`, `battery`) | `true`, `true`, `true`, `type` |
| `show_col_model`, `show_col_values`, `show_col_battery`, `show_col_last` | Spalten in den Listen | `true` |
| `show_diagnostic` | Diagnosewerte im Popup | `true` |
| `read_only` | Alle Bedienelemente ausblenden | `false` |
| `entry_id` | Nur bei mehreren Ecowitt-Manager-Einträgen | leer |

## Farben

Im Editor unter *Farben* oder per `color_*`-Schlüssel. Leer = Theme-Standard. Erlaubt sind Hex, `rgb()`, `hsl()` und `var(--…)`.

| Schlüssel | Bedeutung |
|---|---|
| `color_tab_active` | Aktiver Tab |
| `color_success` / `color_warning` / `color_error` / `color_info` | Grün, Orange, Rot, Blau |
| `color_row_icon` | Zeilensymbole (überschreibt alle Kategorien) |
| `color_live_banner` | Hinweisbanner |
| `color_icon_<kategorie>` | Symbolfarbe je Kategorie (`weather`, `sensors`, `rain`, `soil`, `battery`, `settings`) |

## Services

| Service | Wirkung |
|---|---|
| `ecowitt_manager.check_update` | Prüft sofort auf eine neue Version auf GitHub |
| `ecowitt_manager.clear_events` | Leert das Ereignisprotokoll der Karte |

## Ereignisse

Aktiv, solange die Option „Ereignisse senden“ eingeschaltet ist. Beim ersten Datensatz nach dem Start merkt sich der Manager nur den Stand, damit keine Ereignisflut entsteht.

| Ereignis | Wann |
|---|---|
| `ecowitt_manager_device_offline` | Ein Sensor hat länger als die Offline-Verzögerung keine Werte geliefert |
| `ecowitt_manager_device_online` | Ein Sensor liefert nach einer Offline-Meldung wieder Werte |
| `ecowitt_manager_device_joined` | Ein neuer Sensor taucht in den Daten auf |
| `ecowitt_manager_battery_low` | Batterie fällt unter „niedrig“ oder „kritisch“ (`level`, `percent`) |
| `ecowitt_manager_rain_started` / `ecowitt_manager_rain_stopped` | Regen beginnt bzw. endet (`rate`) |
| `ecowitt_manager_lightning_detected` | Neuer Blitz erkannt (`distance_km`, `count`) |

Die Daten enthalten immer `entry_id`, `station`, `device`, `name` und `model`. Beispiele: [`examples/`](examples/).

## Sensoren

- **Je Sensor** (nur Webhook): alle Messwerte als Entitäten, Batterie als Binärsensor, Prozent oder Spannung, dazu „Batterie (geschätzt)“ in Prozent, abgeleitete Werte und Diagnosewerte (Laufzeit, freier Speicher, Sendeintervall, Kondensatorspannung, Rohwerte …).
- **Übersicht** (beide Quellen): Sensoren gesamt, Offline, Batterie niedrig, Batterie kritisch, Letzte Daten.

## Versionsanzeige und Update-Hinweis

Die Version steht im Zahnrad der Karte (App-Version), oben im Karten-Editor und im Optionen-Dialog. Der Manager fragt beim Start und danach alle 12 Stunden bei GitHub nach der neuesten Version. Gibt es eine neuere, erscheint ein orangefarbener Hinweis. Ist GitHub nicht erreichbar, läuft alles normal weiter („Prüfung nicht möglich“).

## Experimentelle Funktionen

Alle Funktionen von 0.1.0 sind experimentell und **immer aktiv**. An jeder Stelle steht das Zeichen „Experimentell“. Fahr mit der Maus darüber (am Handy antippen) und wähle ✓, wenn sie bei dir funktioniert, oder ✕, wenn nicht. Gesendet wird erst nach deinem Klick auf „Senden“ bzw. „Absenden“. Die vollständige Liste steht in der Karte unter *Einstellungen → Experimentell* und in [EXPERIMENTELL.md](EXPERIMENTELL.md).

## Sicherheit

- Der Webhook nimmt nur Daten aus dem lokalen Netz an (`local_only`). Die Adresse enthält eine zufällige ID und ist nur für Administratoren sichtbar.
- Der Manager akzeptiert nur Ecowitt-Daten mit `PASSKEY`. Der `PASSKEY` (MAC-Prüfsumme des Gateways) wird nicht angezeigt und nicht in die Diagnose geschrieben; die Karte sieht nur eine gekürzte Prüfsumme.
- Aktionen der Karte (Update prüfen, Protokoll leeren) nur für Administratoren, Leeren mit zwei Klicks.
- Texte in der Karte werden maskiert, Farbwerte laufen über eine Allowlist.
- Der Manager verbindet sich nur mit GitHub (Versionsprüfung). Er spricht nicht aktiv mit dem Gateway und kennt keine Zugangsdaten.

## Datenschutz

- Die Rückmeldeknöpfe (✓, ✕, *Rückmeldung geben*, *Wunsch vorschlagen*) senden nur nach deinem Klick an [feedback.meinesmartewelt.de](https://feedback.meinesmartewelt.de/). Übertragen werden Projekt, Version, Funktion und die Home-Assistant-Version, keine Namen, Entitäts-IDs, Adressen oder Messwerte.
- Das Popup lädt erst nach einem Klick die Seite auf feedback.meinesmartewelt.de. Dort kannst du Bilder anhängen. Individuelle Hilfe gibt es über das Ticketsystem: [meinesmartewelt.de/meine-tickets](https://meinesmartewelt.de/meine-tickets).
- Welche Funktionen du schon bewertet hast, speichert die Karte in deinen Home-Assistant-Benutzerdaten (nur in deiner Installation).

## Meine smarte Welt

[YouTube](https://www.youtube.com/@meinesmartewelt?sub_confirmation=1) · [Facebook](https://www.facebook.com/meinesmartewelt) · [Instagram](https://www.instagram.com/meinesmartewelt) · [TikTok](https://www.tiktok.com/@meinesmartewelt) · [GitHub](https://github.com/meine-smarte-welt) · [Blog](https://meinesmartewelt.de) · [Ticketsystem](https://meinesmartewelt.de/meine-tickets) · [Unterstützen](https://meinesmartewelt.de/linktree)

Folgen unterstützt meine Arbeit. Alle Funktionen bleiben ohne Abo, Folgen oder Spende nutzbar.

## Bekannte Einschränkungen

- **Nicht an einem echten Gateway getestet.** Geprüft wurde mit den echten Diagnosedaten eines GW2000A (Firmware 3.3.3) als simuliertem Upload, mit Tests gegen echte Home-Assistant-Klassen und im Browser mit Testdaten.
- Sensoren, die in diesen Daten nicht vorkamen (z. B. WH41/WH45/WH55/WN35/WH54/WN38/WH52, WS80/WS85), sind nach der Ecowitt-Dokumentation und der Bibliothek `aioecowitt` zugeordnet, aber ungetestet.
- **Batterie in Prozent ist geschätzt.** Ecowitt liefert je nach Sensor nur „OK/Schwach“, eine Stufe 0–5 oder eine Spannung. Die Prozentwerte rechnen Spannung und Stufe linear um. Ein WH57 mit Stufe 0 erscheint als „kritisch“.
- Regenwerte setzt das Gateway selbst zurück (Tag, Woche, Monat, Jahr). Der Manager zählt nichts selbst.
- Die Gateways senden nur HTTP. Ist Home Assistant im Heimnetz nur per HTTPS erreichbar, kommen keine Daten an.
- Das Protokoll „Wunderground“ wird nicht unterstützt, nur „Ecowitt“.
- Bei der Quelle „mitlesen“ fehlen Werte, die die offizielle Integration nicht kennt, und eigene Geräte je Sensor.
- Übersetzungen (Deutsch, Englisch, Niederländisch) sind nicht von Muttersprachlern geprüft.
- Keine Anbindung an das Notification Center.

## Fehlerbehebung

- **Keine Daten:** Zahnrad → Datenempfang: Steht dort „Noch keine Daten“, prüfe im Gateway Protokoll *Ecowitt*, Server-IP, Port und Pfad. Home Assistant und Gateway müssen im selben Netz sein.
- **Karte nicht gefunden:** Browser-Cache leeren (Strg+F5), prüfen, ob die Ressource `/ecowitt_manager_files/ecowitt-manager-card.js` eingetragen ist.
- **Sensor fehlt:** Unbekannte Werte erscheinen als Diagnose-Sensor „Wert …“. Bitte melde den Schlüssel als Issue (ohne PASSKEY).
- **Sensor entfernt:** Ein Gerät, das du nicht mehr hast, löschst du auf seiner Geräteseite. Taucht es wieder in den Daten auf, kommt es zurück.
- **Diagnose:** Einstellungen → Geräte & Dienste → Ecowitt Manager → Diagnose herunterladen (anonymisiert).

## Versionshistorie

| Version | Änderung |
|---|---|
| **0.1.0** | Erste Version: eigener Empfang oder Mitlesen, alle Sensoren, abgeleitete Werte, Regen gesamt (Piezo), Batterie geschätzt, Offline-Erkennung, Ereignisse, Karte mit fünf Kategorien. Alles experimentell. |

## Datei-Integrität

Python-, JavaScript- und YAML-Dateien tragen in der ersten Zeile einen SHA-256-Hash des Inhalts ab Zeile 2. Prüfen: `tail -n +2 datei.py | sha256sum`. Für JSON-Dateien gilt diese Tabelle (SHA-256 über die ganze Datei):

| Datei | SHA-256 |
|---|---|
| `hacs.json` | `eebea529cd174e1293f9afc9ba61303b619474bd158071109b31415912cd1c3d` |
| `custom_components/ecowitt_manager/icons.json` | `421d95cf2f684632a4fe663664f5862f23efd0d98954d12fe41c6a834f2692c8` |
| `custom_components/ecowitt_manager/manifest.json` | `91c2a8c839692bb7f782f4745f9f3a5807cfea773f95bc18e102ec567f0310ff` |
| `custom_components/ecowitt_manager/strings.json` | `5240cca9fdb58e4a55d3001788e3bcd880fad432a016698e9b8d04c002286914` |
| `custom_components/ecowitt_manager/translations/de.json` | `5240cca9fdb58e4a55d3001788e3bcd880fad432a016698e9b8d04c002286914` |
| `custom_components/ecowitt_manager/translations/en.json` | `e06e59e8aafe80f037db1c41d6f6389553e712c61dfd8b5d0e93da9e39043dda` |
| `custom_components/ecowitt_manager/translations/nl.json` | `19d64480e7696881af6f7656515fe33d0f2b78a448207afbe0c1b8b8a230c156` |

## Lizenz

MIT, siehe [LICENSE](LICENSE).
