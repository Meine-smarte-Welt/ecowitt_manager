| [🇩🇪<br>**Deutsch**](README.md) | 🇬🇧<br>**English** | [🇳🇱<br>**Nederlands**](README.nl.md) |
|:-:|:-:|:-:|

[![Subscribe on YouTube](https://img.shields.io/badge/YouTube-Subscribe-FF0000?logo=youtube&logoColor=white)](https://www.youtube.com/@meinesmartewelt?sub_confirmation=1)
[![Facebook](https://img.shields.io/badge/Facebook-Follow-1877F2?logo=facebook&logoColor=white)](https://www.facebook.com/meinesmartewelt)
[![Instagram](https://img.shields.io/badge/Instagram-Follow-E4405F?logo=instagram&logoColor=white)](https://www.instagram.com/meinesmartewelt)
[![TikTok](https://img.shields.io/badge/TikTok-Follow-000000?logo=tiktok&logoColor=white)](https://www.tiktok.com/@meinesmartewelt)
[![Blog](https://img.shields.io/badge/Blog-Read-3b6642)](https://meinesmartewelt.de)
[![Support](https://img.shields.io/badge/Support-Linktree-ed8c2a)](https://meinesmartewelt.de/linktree)

![Ecowitt Manager](docs/images/ecowitt_manager.webp)

# Ecowitt Manager

📖 Blog post: coming soon on [meinesmartewelt.de](https://meinesmartewelt.de)

Ecowitt Manager is an add-on for Home Assistant. It receives the data of your Ecowitt gateway (e.g. GW2000, GW1100, GW3000, Wittboy console) **locally by itself** and creates **all sensors** as devices and entities: weather station, thermo-hygrometers, soil moisture, soil temperature, lightning, rain, air quality, leak and more. It comes with a card with the categories Weather, Sensors, Rain, Soil and Battery.

You can choose between two data sources:

| Data source | How it works | Entities |
|---|---|---|
| **Own reception (webhook)** – recommended | The gateway sends directly to Ecowitt Manager via "Customized" (protocol Ecowitt). | All sensors with their own devices, derived values, battery in percent and total rain (piezo) |
| **Read the official Ecowitt integration** | The [core Ecowitt integration](https://www.home-assistant.io/integrations/ecowitt) stays as it is. The manager reads its entities. | Only 5 overview sensors, nothing duplicated. Values the official integration does not know (e.g. total piezo rain) are missing. |

> **Important, version 0.1.0:** This is the first version. **All features are experimental but always active.** They carry the "Experimental" badge in the card. Tested with the real diagnostics of a GW2000A (WS90, WH31, WH51, WH57, WN34), with tests against real Home Assistant classes and in the browser with test data, **not with a real gateway**. Details in [EXPERIMENTELL.md](EXPERIMENTELL.md).

## Features

| Category (tab) | Content |
|---|---|
| Weather | Outdoor temperature with feels-like and dew point, humidity, wind with direction arrow and gust, sun, UV, pressure, rain today, lightning, gateway indoor values and tiles for all thermo-hygrometers |
| Sensors | All devices with status, values and battery; filter (all, offline, battery low), search and sorting |
| Rain | Rain rate, event, hour, day, 24 hours, week, month, year and total, separated by piezo and tipping bucket, "raining now" |
| Soil | Soil moisture (WH51), soil temperature (WN34), conductivity (WH52) and leaf wetness (WN35) |
| Battery | All sensors sorted by state: percent (estimated from voltage or level), voltage, "OK/Low" |
| Popup | A click on a device shows model, status, firmware, all values and the diagnostic values |
| Gear | App version, data reception with the address for the gateway, options, maintenance, event log, feedback and wish, list of experimental features, Meine smarte Welt |

Recognised sensors (webhook): WS90, WS85, WS80, WS68, WH65 and WH32 (outdoor), WH25 (indoor), WH40 and WN20 (rain), WH31 channel 1–8, WN34 channel 1–8, WH51 channel 1–16, WH52 channel 1–16, WH41/WH43 channel 1–4, WH45/WH46, WH55 channel 1–4, WN35 channel 1–8, WH54 channel 1–4, WN38, WH57 and the gateway itself. Values the manager does not know are created as diagnostic sensors (can be switched off).

## New in 0.1.0

- First version. Own local reception via webhook or reading the official Ecowitt integration.
- All sensors from the gateway data, one device per sensor below the gateway.
- Derived values: dew points, feels-like temperature, wind chill, heat index, illuminance in lux, compass direction.
- Total rain for piezo rain gauges (`total_piezo`), which the official integration does not know.
- Battery in percent (estimated), offline detection per sensor, events, overview sensors, card with five categories that adapts automatically to the existing sensors.

## Pictures

Taken in the browser with test data from the diagnostics of a GW2000A (card in German).

| Weather | Sensors | Battery |
|:-:|:-:|:-:|
| ![Weather](docs/images/karte_weather.webp) | ![Sensors](docs/images/karte_sensors.webp) | ![Battery](docs/images/karte_battery.webp) |
| **Rain** | **Popup** | **Gear** |
| ![Rain](docs/images/karte_rain.webp) | ![Popup](docs/images/karte_popup.webp) | ![Settings](docs/images/karte_settings.webp) |

## Requirements

- Home Assistant 2025.6 or newer
- An Ecowitt gateway or console with "Customized" upload (protocol Ecowitt), e.g. GW1100, GW1200, GW2000, GW3000, HP2550, WS3900, Wittboy.
- Home Assistant must be reachable in your home network via **HTTP**. The gateways do not send HTTPS.
- For the data source "read": the official Ecowitt integration set up.

## Installation

**HACS:** HACS → three-dot menu → Custom repositories → `https://github.com/meine-smarte-welt/ecowitt_manager` as category *Integration* → download Ecowitt Manager → restart Home Assistant.

**Manual:** copy the folder `custom_components/ecowitt_manager` to `config/custom_components/` and restart Home Assistant.

Then: Settings → Devices & services → Add integration → **Ecowitt Manager**.

## Setup

1. Choose the data source: **Own reception (webhook)** or **Read the official Ecowitt integration**.
2. **Webhook:** at the end the wizard shows the values for the gateway. Enter them in the **WS View Plus** app (or the gateway's web interface) under *Weather Services* → *Customized*:

   | Field | Value |
   |---|---|
   | Customized | Enable |
   | Protocol Type | Ecowitt |
   | Server IP / Hostname | IP address of Home Assistant, e.g. `192.168.1.10` |
   | Path | `/api/webhook/<your-id>` (also shown in the card under gear → Data reception) |
   | Port | `8123` |
   | Upload Interval | e.g. `60` seconds |

   The gateway sends to only **one** custom target. If you used the official Ecowitt integration before, it will not receive new values afterwards. You can delete its entry or keep it (its entities keep their last values). The webhook only accepts data from the local network.
3. **Read:** select the entry of the official Ecowitt integration. Nothing changes on the gateway.
4. Under *Configure*: battery low (default 20 %), battery critical (10 %), offline after (default 600 s, 120–7200 s), send events, create unknown values as sensors. Under *Reconfigure* you switch to a new webhook address or another Ecowitt entry.

The card is registered automatically as a Lovelace resource (in YAML mode add `/ecowitt_manager_files/ecowitt-manager-card.js?v=0.1.0` as a module resource by hand).

## The card

```yaml
type: custom:ecowitt-manager-card
title: Ecowitt Manager
default_tab: weather
```

The card adapts to your sensors: categories without matching sensors (e.g. soil without WH51/WN34, rain without rain gauge) are hidden automatically, and the weather tab only shows tiles for existing values. New values are updated in place without rebuilding the card. The page does not jump to the top, and open sections, the popup and the search field stay as they are.

All options can be set in the visual editor. Important keys:

| Key | Meaning | Default |
|---|---|---|
| `show_weather`, `show_sensors`, `show_rain`, `show_soil`, `show_battery`, `show_settings` | Show category | `true` |
| `default_tab` | Start tab (`weather`, `sensors`, `rain`, `soil`, `battery`, `settings`) | `weather` |
| `show_title`, `show_icon`, `icon` | Title row, icon (empty = logo) | `true`, `true`, empty |
| `max_rows` | Maximum rows per list | `100` |
| `zoom` | Scaling in percent | `100` |
| `show_stats`, `show_search`, `show_filter_bar`, `default_sort` | Filter chips, search field, sort selector, default sorting (`type`, `name`, `status`, `battery`) | `true`, `true`, `true`, `type` |
| `show_col_model`, `show_col_values`, `show_col_battery`, `show_col_last` | Columns in the lists | `true` |
| `show_diagnostic` | Diagnostic values in the popup | `true` |
| `read_only` | Hide all controls | `false` |
| `entry_id` | Only with several Ecowitt Manager entries | empty |

## Colours

In the editor under *Colours* or with `color_*` keys. Empty = theme default. Allowed are hex, `rgb()`, `hsl()` and `var(--…)`.

| Key | Meaning |
|---|---|
| `color_tab_active` | Active tab |
| `color_success` / `color_warning` / `color_error` / `color_info` | Green, orange, red, blue |
| `color_row_icon` | Row icons (overrides all categories) |
| `color_live_banner` | Notice banner |
| `color_icon_<category>` | Icon colour per category (`weather`, `sensors`, `rain`, `soil`, `battery`, `settings`) |

## Services

| Service | Effect |
|---|---|
| `ecowitt_manager.check_update` | Checks GitHub for a new version right away |
| `ecowitt_manager.clear_events` | Clears the card's event log |

## Events

Active as long as the option "Send events" is on. On the first data set after a start the manager only remembers the state, so no flood of events is sent.

| Event | When |
|---|---|
| `ecowitt_manager_device_offline` | A sensor has sent no values for longer than the offline delay |
| `ecowitt_manager_device_online` | A sensor sends values again after an offline event |
| `ecowitt_manager_device_joined` | A new sensor appears in the data |
| `ecowitt_manager_battery_low` | Battery drops below "low" or "critical" (`level`, `percent`) |
| `ecowitt_manager_rain_started` / `ecowitt_manager_rain_stopped` | Rain starts or stops (`rate`) |
| `ecowitt_manager_lightning_detected` | New lightning detected (`distance_km`, `count`) |

The data always contains `entry_id`, `station`, `device`, `name` and `model`. Examples: [`examples/`](examples/).

## Sensors

- **Per sensor** (webhook only): all values as entities, battery as binary sensor, percent or voltage, plus "Battery (estimated)" in percent, derived values and diagnostic values (uptime, free memory, upload interval, capacitor voltage, raw values …).
- **Overview** (both sources): sensors total, offline, battery low, battery critical, last data.

## Version display and update notice

The version is shown in the card's gear (app version), at the top of the card editor and in the options dialog. The manager asks GitHub for the latest version at start and every 12 hours. If there is a newer one, an orange notice appears. If GitHub cannot be reached, everything keeps working ("Check not possible").

## Experimental features

All features of 0.1.0 are experimental and **always active**. Every place shows the "Experimental" badge. Hover over it (tap on a phone) and choose ✓ if it works for you or ✕ if not. Nothing is sent until you click "Send". The full list is in the card under *Settings → Experimental* and in [EXPERIMENTELL.md](EXPERIMENTELL.md).

## Security

- The webhook only accepts data from the local network (`local_only`). The address contains a random ID and is only visible to administrators.
- The manager only accepts Ecowitt data with a `PASSKEY`. The `PASSKEY` (MAC checksum of the gateway) is not shown and not written to the diagnostics; the card only sees a shortened checksum.
- Card actions (check for update, clear log) for administrators only, clearing needs two clicks.
- Texts in the card are escaped, colour values go through an allowlist.
- The manager only connects to GitHub (version check). It does not actively talk to the gateway and knows no credentials.

## Privacy

- The feedback buttons (✓, ✕, *Give feedback*, *Suggest a wish*) only send after your click to [feedback.meinesmartewelt.de](https://feedback.meinesmartewelt.de/). Project, version, feature and Home Assistant version are sent, no names, entity IDs, addresses or values.
- The popup only loads the page on feedback.meinesmartewelt.de after a click. You can attach pictures there. Individual help is available via the ticket system: [meinesmartewelt.de/meine-tickets](https://meinesmartewelt.de/meine-tickets).
- Which features you have already rated is stored by the card in your Home Assistant user data (only in your installation).

## Meine smarte Welt

[YouTube](https://www.youtube.com/@meinesmartewelt?sub_confirmation=1) · [Facebook](https://www.facebook.com/meinesmartewelt) · [Instagram](https://www.instagram.com/meinesmartewelt) · [TikTok](https://www.tiktok.com/@meinesmartewelt) · [GitHub](https://github.com/meine-smarte-welt) · [Blog](https://meinesmartewelt.de) · [Ticket system](https://meinesmartewelt.de/meine-tickets) · [Support](https://meinesmartewelt.de/linktree)

Following supports my work. All features stay usable without subscription, following or donation.

## Known limitations

- **Not tested with a real gateway.** Tested with the real diagnostics of a GW2000A (firmware 3.3.3) as a simulated upload, with tests against real Home Assistant classes and in the browser with test data.
- Sensors that did not appear in this data (e.g. WH41/WH45/WH55/WN35/WH54/WN38/WH52, WS80/WS85) are mapped according to the Ecowitt documentation and the `aioecowitt` library but untested.
- **Battery percent is estimated.** Depending on the sensor Ecowitt only sends "OK/Low", a level 0–5 or a voltage. The percent values convert voltage and level linearly. A WH57 with level 0 shows as "critical".
- The gateway resets the rain values itself (day, week, month, year). The manager does not count anything itself.
- The gateways only send HTTP. If Home Assistant is only reachable via HTTPS in your home network, no data arrives.
- The protocol "Wunderground" is not supported, only "Ecowitt".
- With the source "read", values the official integration does not know and own devices per sensor are missing.
- Translations (German, English, Dutch) are not checked by native speakers.
- No connection to the Notification Center.

## Troubleshooting

- **No data:** gear → Data reception: if it says "No data yet", check protocol *Ecowitt*, server IP, port and path in the gateway. Home Assistant and gateway must be in the same network.
- **Card not found:** clear the browser cache (Ctrl+F5), check that the resource `/ecowitt_manager_files/ecowitt-manager-card.js` is registered.
- **Sensor missing:** unknown values appear as diagnostic sensor "Value …". Please report the key as an issue (without PASSKEY).
- **Sensor removed:** delete a device you no longer have on its device page. If it appears in the data again, it comes back.
- **Diagnostics:** Settings → Devices & services → Ecowitt Manager → Download diagnostics (anonymised).

## Version history

| Version | Change |
|---|---|
| **0.1.0** | First version: own reception or reading, all sensors, derived values, total rain (piezo), estimated battery, offline detection, events, card with five categories. Everything experimental. |

## File integrity

Python, JavaScript and YAML files carry a SHA-256 hash of the content from line 2 in their first line. Check: `tail -n +2 file.py | sha256sum`. For JSON files this table applies (SHA-256 over the whole file):

| File | SHA-256 |
|---|---|
| `hacs.json` | `eebea529cd174e1293f9afc9ba61303b619474bd158071109b31415912cd1c3d` |
| `custom_components/ecowitt_manager/icons.json` | `421d95cf2f684632a4fe663664f5862f23efd0d98954d12fe41c6a834f2692c8` |
| `custom_components/ecowitt_manager/manifest.json` | `91c2a8c839692bb7f782f4745f9f3a5807cfea773f95bc18e102ec567f0310ff` |
| `custom_components/ecowitt_manager/strings.json` | `5240cca9fdb58e4a55d3001788e3bcd880fad432a016698e9b8d04c002286914` |
| `custom_components/ecowitt_manager/translations/de.json` | `5240cca9fdb58e4a55d3001788e3bcd880fad432a016698e9b8d04c002286914` |
| `custom_components/ecowitt_manager/translations/en.json` | `e06e59e8aafe80f037db1c41d6f6389553e712c61dfd8b5d0e93da9e39043dda` |
| `custom_components/ecowitt_manager/translations/nl.json` | `19d64480e7696881af6f7656515fe33d0f2b78a448207afbe0c1b8b8a230c156` |

## License

MIT, see [LICENSE](LICENSE).
