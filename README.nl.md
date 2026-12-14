| [🇩🇪<br>**Deutsch**](README.md) | [🇬🇧<br>**English**](README.en.md) | 🇳🇱<br>**Nederlands** |
|:-:|:-:|:-:|

[![Abonneren op YouTube](https://img.shields.io/badge/YouTube-Abonneren-FF0000?logo=youtube&logoColor=white)](https://www.youtube.com/@meinesmartewelt?sub_confirmation=1)
[![Facebook](https://img.shields.io/badge/Facebook-Volgen-1877F2?logo=facebook&logoColor=white)](https://www.facebook.com/meinesmartewelt)
[![Instagram](https://img.shields.io/badge/Instagram-Volgen-E4405F?logo=instagram&logoColor=white)](https://www.instagram.com/meinesmartewelt)
[![TikTok](https://img.shields.io/badge/TikTok-Volgen-000000?logo=tiktok&logoColor=white)](https://www.tiktok.com/@meinesmartewelt)
[![Blog](https://img.shields.io/badge/Blog-Lezen-3b6642)](https://meinesmartewelt.de)
[![Steunen](https://img.shields.io/badge/Steunen-Linktree-ed8c2a)](https://meinesmartewelt.de/linktree)

![Ecowitt Manager](docs/images/ecowitt_manager.webp)

# Ecowitt Manager

📖 Blogbericht: volgt op [meinesmartewelt.de](https://meinesmartewelt.de)

Ecowitt Manager is een uitbreiding voor Home Assistant. Hij ontvangt de gegevens van je Ecowitt-gateway (bijv. GW2000, GW1100, GW3000, Wittboy-console) **zelf en lokaal** en maakt **alle sensoren** aan als apparaten en entiteiten: weerstation, thermo-hygrometers, bodemvocht, bodemtemperatuur, bliksem, regen, luchtkwaliteit, lekkage en meer. Daarbij hoort een kaart met de categorieën Weer, Sensoren, Regen, Bodem en Batterij.

Je kunt kiezen uit twee gegevensbronnen:

| Gegevensbron | Zo werkt het | Entiteiten |
|---|---|---|
| **Eigen ontvangst (webhook)** – aanbevolen | De gateway stuurt via „Customized” rechtstreeks naar Ecowitt Manager (protocol Ecowitt). | Alle sensoren met eigen apparaten, afgeleide waarden, batterij in procent en regen totaal (piëzo) |
| **Officiële Ecowitt-integratie meelezen** | De [core-integratie Ecowitt](https://www.home-assistant.io/integrations/ecowitt) blijft zoals ze is. De manager leest haar entiteiten. | Alleen 5 overzichtssensoren, niets dubbel. Wat de officiële integratie niet kent (bijv. regen totaal piëzo), ontbreekt. |

> **Belangrijk, versie 0.1.0:** Dit is de eerste versie. **Alle functies zijn experimenteel, maar altijd actief.** Ze hebben in de kaart het label „Experimenteel”. Getest met de echte diagnosegegevens van een GW2000A (WS90, WH31, WH51, WH57, WN34), met tests tegen echte Home Assistant-klassen en in de browser met testgegevens, **niet met een echte gateway**. Details in [EXPERIMENTELL.md](EXPERIMENTELL.md).

## Functies

| Categorie (tabblad) | Inhoud |
|---|---|
| Weer | Buitentemperatuur met gevoelstemperatuur en dauwpunt, luchtvochtigheid, wind met richtingspijl en windstoot, zon, UV, luchtdruk, regen vandaag, bliksem, binnenwaarden van de gateway en tegels voor alle thermo-hygrometers |
| Sensoren | Alle apparaten met status, meetwaarden en batterij; filter (totaal, offline, batterij zwak), zoeken en sorteren |
| Regen | Regenintensiteit, gebeurtenis, uur, dag, 24 uur, week, maand, jaar en totaal, gescheiden naar piëzo en kantelbak, „Het regent” |
| Bodem | Bodemvocht (WH51), bodemtemperatuur (WN34), geleidbaarheid (WH52) en bladnat (WN35) |
| Batterij | Alle sensoren gesorteerd op toestand: procent (geschat uit spanning of niveau), spanning, „OK/Zwak” |
| Pop-up | Een klik op een apparaat toont model, status, firmware, alle meetwaarden en de diagnosewaarden |
| Tandwiel | App-versie, gegevensontvangst met het adres voor de gateway, opties, onderhoud, gebeurtenissenlog, feedback en wens, lijst van experimentele functies, Meine smarte Welt |

Herkende sensoren (webhook): WS90, WS85, WS80, WS68, WH65 en WH32 (buiten), WH25 (binnen), WH40 en WN20 (regen), WH31 kanaal 1–8, WN34 kanaal 1–8, WH51 kanaal 1–16, WH52 kanaal 1–16, WH41/WH43 kanaal 1–4, WH45/WH46, WH55 kanaal 1–4, WN35 kanaal 1–8, WH54 kanaal 1–4, WN38, WH57 en de gateway zelf. Waarden die de manager niet kent, maakt hij aan als diagnosesensor (uit te schakelen).

## Nieuw in 0.1.0

- Eerste versie. Eigen lokale ontvangst via webhook of meelezen van de officiële Ecowitt-integratie.
- Alle sensoren uit de gegevens van de gateway, per sensor een eigen apparaat onder de gateway.
- Afgeleide waarden: dauwpunten, gevoelstemperatuur, windchill, hitte-index, verlichtingssterkte in lux, windrichting als kompasrichting.
- Regen totaal voor piëzo-regenmeters (`total_piezo`), die de officiële integratie niet kent.
- Batterij in procent (geschat), offline-detectie per sensor, gebeurtenissen, overzichtssensoren, kaart met vijf categorieën die zich automatisch aanpast aan de aanwezige sensoren.

## Afbeeldingen

Gemaakt in de browser met testgegevens uit de diagnosegegevens van een GW2000A (kaart in het Duits).

| Weer | Sensoren | Batterij |
|:-:|:-:|:-:|
| ![Weer](docs/images/karte_weather.webp) | ![Sensoren](docs/images/karte_sensors.webp) | ![Batterij](docs/images/karte_battery.webp) |
| **Regen** | **Pop-up** | **Tandwiel** |
| ![Regen](docs/images/karte_rain.webp) | ![Pop-up](docs/images/karte_popup.webp) | ![Instellingen](docs/images/karte_settings.webp) |

## Vereisten

- Home Assistant vanaf 2025.6
- Een Ecowitt-gateway of -console met „Customized”-upload (protocol Ecowitt), bijv. GW1100, GW1200, GW2000, GW3000, HP2550, WS3900, Wittboy.
- Home Assistant moet in het thuisnetwerk via **HTTP** bereikbaar zijn. De gateways sturen geen HTTPS.
- Voor de gegevensbron „meelezen”: de ingestelde officiële Ecowitt-integratie.

## Installatie

**HACS:** HACS → menu met drie puntjes → Aangepaste repositories → `https://github.com/meine-smarte-welt/ecowitt_manager` als categorie *Integratie* → Ecowitt Manager downloaden → Home Assistant opnieuw starten.

**Handmatig:** map `custom_components/ecowitt_manager` naar `config/custom_components/` kopiëren en Home Assistant opnieuw starten.

Daarna: Instellingen → Apparaten & diensten → Integratie toevoegen → **Ecowitt Manager**.

## Instellen

1. Gegevensbron kiezen: **Eigen ontvangst (webhook)** of **Officiële Ecowitt-integratie meelezen**.
2. **Webhook:** aan het eind toont de assistent de waarden voor de gateway. Vul ze in de app **WS View Plus** (of in de webinterface van de gateway) in onder *Weather Services* → *Customized*:

   | Veld | Waarde |
   |---|---|
   | Customized | Enable |
   | Protocol Type | Ecowitt |
   | Server IP / Hostname | IP-adres van Home Assistant, bijv. `192.168.1.10` |
   | Path | `/api/webhook/<jouw-id>` (staat ook in de kaart onder tandwiel → Gegevensontvangst) |
   | Port | `8123` |
   | Upload Interval | bijv. `60` seconden |

   De gateway stuurt maar naar **één** eigen doel. Gebruikte je eerder de officiële Ecowitt-integratie, dan krijgt die daarna geen nieuwe waarden meer. Je kunt haar item verwijderen of laten staan (haar entiteiten houden hun laatste waarden). De webhook accepteert alleen gegevens uit het lokale netwerk.
3. **Meelezen:** het item van de officiële Ecowitt-integratie kiezen. Aan de gateway verander je niets.
4. Onder *Configureren*: batterij zwak (standaard 20 %), batterij kritiek (10 %), offline na (standaard 600 s, 120–7200 s), gebeurtenissen sturen, onbekende waarden als sensor aanmaken. Onder *Opnieuw configureren* stap je over op een nieuw webhook-adres of een ander Ecowitt-item.

De kaart wordt automatisch als Lovelace-bron toegevoegd (in YAML-modus moet `/ecowitt_manager_files/ecowitt-manager-card.js?v=0.1.0` handmatig als modulebron worden toegevoegd).

## De kaart

```yaml
type: custom:ecowitt-manager-card
title: Ecowitt Manager
default_tab: weather
```

De kaart past zich aan je sensoren aan: categorieën zonder passende sensoren (bijv. bodem zonder WH51/WN34, regen zonder regenmeter) worden automatisch verborgen, en het tabblad Weer toont alleen tegels voor bestaande waarden. Nieuwe meetwaarden worden ter plekke bijgewerkt zonder de kaart opnieuw op te bouwen. De pagina springt daarbij niet naar boven, en open onderdelen, de pop-up en het zoekveld blijven zoals ze zijn.

Alle opties zijn in de grafische editor in te stellen. Belangrijke sleutels:

| Sleutel | Betekenis | Standaard |
|---|---|---|
| `show_weather`, `show_sensors`, `show_rain`, `show_soil`, `show_battery`, `show_settings` | Categorie tonen | `true` |
| `default_tab` | Starttabblad (`weather`, `sensors`, `rain`, `soil`, `battery`, `settings`) | `weather` |
| `show_title`, `show_icon`, `icon` | Titelregel, icoon (leeg = logo) | `true`, `true`, leeg |
| `max_rows` | Maximaal aantal regels per lijst | `100` |
| `zoom` | Schaal in procent | `100` |
| `show_stats`, `show_search`, `show_filter_bar`, `default_sort` | Filterchips, zoekveld, sorteerkeuze, standaardsortering (`type`, `name`, `status`, `battery`) | `true`, `true`, `true`, `type` |
| `show_col_model`, `show_col_values`, `show_col_battery`, `show_col_last` | Kolommen in de lijsten | `true` |
| `show_diagnostic` | Diagnosewaarden in de pop-up | `true` |
| `read_only` | Alle bedieningselementen verbergen | `false` |
| `entry_id` | Alleen bij meerdere Ecowitt Manager-items | leeg |

## Kleuren

In de editor onder *Kleuren* of met `color_*`-sleutels. Leeg = themakleur. Toegestaan zijn hex, `rgb()`, `hsl()` en `var(--…)`.

| Sleutel | Betekenis |
|---|---|
| `color_tab_active` | Actief tabblad |
| `color_success` / `color_warning` / `color_error` / `color_info` | Groen, oranje, rood, blauw |
| `color_row_icon` | Regelpictogrammen (overschrijft alle categorieën) |
| `color_live_banner` | Meldingsbanner |
| `color_icon_<categorie>` | Icoonkleur per categorie (`weather`, `sensors`, `rain`, `soil`, `battery`, `settings`) |

## Services

| Service | Werking |
|---|---|
| `ecowitt_manager.check_update` | Controleert meteen op GitHub of er een nieuwe versie is |
| `ecowitt_manager.clear_events` | Leegt het gebeurtenissenlog van de kaart |

## Gebeurtenissen

Actief zolang de optie „Gebeurtenissen sturen” aan staat. Bij de eerste gegevens na de start onthoudt de manager alleen de stand, zodat er geen stroom aan gebeurtenissen ontstaat.

| Gebeurtenis | Wanneer |
|---|---|
| `ecowitt_manager_device_offline` | Een sensor heeft langer dan de offline-vertraging geen waarden gestuurd |
| `ecowitt_manager_device_online` | Een sensor stuurt na een offline-melding weer waarden |
| `ecowitt_manager_device_joined` | Een nieuwe sensor verschijnt in de gegevens |
| `ecowitt_manager_battery_low` | Batterij zakt onder „zwak” of „kritiek” (`level`, `percent`) |
| `ecowitt_manager_rain_started` / `ecowitt_manager_rain_stopped` | Regen begint of stopt (`rate`) |
| `ecowitt_manager_lightning_detected` | Nieuwe bliksem gedetecteerd (`distance_km`, `count`) |

De gegevens bevatten altijd `entry_id`, `station`, `device`, `name` en `model`. Voorbeelden: [`examples/`](examples/).

## Sensoren

- **Per sensor** (alleen webhook): alle meetwaarden als entiteiten, batterij als binaire sensor, procent of spanning, daarnaast „Batterij (geschat)” in procent, afgeleide waarden en diagnosewaarden (looptijd, vrij geheugen, verzendinterval, condensatorspanning, ruwe waarden …).
- **Overzicht** (beide bronnen): sensoren totaal, offline, batterij zwak, batterij kritiek, laatste gegevens.

## Versieweergave en updatemelding

De versie staat in het tandwiel van de kaart (app-versie), bovenaan in de kaarteditor en in het optievenster. De manager vraagt bij de start en daarna elke 12 uur bij GitHub naar de nieuwste versie. Is er een nieuwere, dan verschijnt een oranje melding. Is GitHub niet bereikbaar, dan werkt alles gewoon verder („Controle niet mogelijk”).

## Experimentele functies

Alle functies van 0.1.0 zijn experimenteel en **altijd actief**. Op elke plek staat het label „Experimenteel”. Ga er met de muis over (op de telefoon aantikken) en kies ✓ als het bij jou werkt of ✕ als niet. Er wordt pas verstuurd na je klik op „Versturen”. De volledige lijst staat in de kaart onder *Instellingen → Experimenteel* en in [EXPERIMENTELL.md](EXPERIMENTELL.md).

## Beveiliging

- De webhook accepteert alleen gegevens uit het lokale netwerk (`local_only`). Het adres bevat een willekeurige ID en is alleen zichtbaar voor beheerders.
- De manager accepteert alleen Ecowitt-gegevens met `PASSKEY`. De `PASSKEY` (MAC-controlesom van de gateway) wordt niet getoond en niet in de diagnose geschreven; de kaart ziet alleen een ingekorte controlesom.
- Acties van de kaart (update controleren, log legen) alleen voor beheerders, legen met twee klikken.
- Teksten in de kaart worden gemaskeerd, kleurwaarden lopen via een allowlist.
- De manager maakt alleen verbinding met GitHub (versiecontrole). Hij praat niet actief met de gateway en kent geen inloggegevens.

## Privacy

- De feedbackknoppen (✓, ✕, *Feedback geven*, *Wens voorstellen*) sturen alleen na je klik naar [feedback.meinesmartewelt.de](https://feedback.meinesmartewelt.de/). Verstuurd worden project, versie, functie en de Home Assistant-versie, geen namen, entiteits-ID's, adressen of meetwaarden.
- De pop-up laadt pas na een klik de pagina op feedback.meinesmartewelt.de. Daar kun je afbeeldingen toevoegen. Individuele hulp is er via het ticketsysteem: [meinesmartewelt.de/meine-tickets](https://meinesmartewelt.de/meine-tickets).
- Welke functies je al hebt beoordeeld, slaat de kaart op in je Home Assistant-gebruikersgegevens (alleen in je eigen installatie).

## Meine smarte Welt

[YouTube](https://www.youtube.com/@meinesmartewelt?sub_confirmation=1) · [Facebook](https://www.facebook.com/meinesmartewelt) · [Instagram](https://www.instagram.com/meinesmartewelt) · [TikTok](https://www.tiktok.com/@meinesmartewelt) · [GitHub](https://github.com/meine-smarte-welt) · [Blog](https://meinesmartewelt.de) · [Ticketsysteem](https://meinesmartewelt.de/meine-tickets) · [Steunen](https://meinesmartewelt.de/linktree)

Volgen steunt mijn werk. Alle functies blijven bruikbaar zonder abonnement, volgen of donatie.

## Bekende beperkingen

- **Niet getest met een echte gateway.** Getest met de echte diagnosegegevens van een GW2000A (firmware 3.3.3) als gesimuleerde upload, met tests tegen echte Home Assistant-klassen en in de browser met testgegevens.
- Sensoren die niet in deze gegevens voorkwamen (bijv. WH41/WH45/WH55/WN35/WH54/WN38/WH52, WS80/WS85), zijn toegewezen volgens de Ecowitt-documentatie en de bibliotheek `aioecowitt`, maar ongetest.
- **Batterij in procent is geschat.** Ecowitt stuurt per sensor alleen „OK/Zwak”, een niveau 0–5 of een spanning. De procentwaarden rekenen spanning en niveau lineair om. Een WH57 met niveau 0 verschijnt als „kritiek”.
- Regenwaarden zet de gateway zelf terug (dag, week, maand, jaar). De manager telt zelf niets.
- De gateways sturen alleen HTTP. Is Home Assistant in het thuisnetwerk alleen via HTTPS bereikbaar, dan komen er geen gegevens aan.
- Het protocol „Wunderground” wordt niet ondersteund, alleen „Ecowitt”.
- Bij de bron „meelezen” ontbreken waarden die de officiële integratie niet kent en eigen apparaten per sensor.
- Vertalingen (Duits, Engels, Nederlands) zijn niet door moedertaalsprekers gecontroleerd.
- Geen koppeling met het Notification Center.

## Probleemoplossing

- **Geen gegevens:** tandwiel → Gegevensontvangst: staat daar „Nog geen gegevens”, controleer dan in de gateway protocol *Ecowitt*, server-IP, poort en pad. Home Assistant en gateway moeten in hetzelfde netwerk zitten.
- **Kaart niet gevonden:** browsercache legen (Ctrl+F5), controleren of de bron `/ecowitt_manager_files/ecowitt-manager-card.js` is toegevoegd.
- **Sensor ontbreekt:** onbekende waarden verschijnen als diagnosesensor „Waarde …”. Meld de sleutel als issue (zonder PASSKEY).
- **Sensor verwijderd:** een apparaat dat je niet meer hebt, verwijder je op de apparaatpagina. Verschijnt het weer in de gegevens, dan komt het terug.
- **Diagnose:** Instellingen → Apparaten & diensten → Ecowitt Manager → Diagnose downloaden (geanonimiseerd).

## Versiegeschiedenis

| Versie | Wijziging |
|---|---|
| **0.1.0** | Eerste versie: eigen ontvangst of meelezen, alle sensoren, afgeleide waarden, regen totaal (piëzo), geschatte batterij, offline-detectie, gebeurtenissen, kaart met vijf categorieën. Alles experimenteel. |

## Bestandsintegriteit

Python-, JavaScript- en YAML-bestanden hebben in de eerste regel een SHA-256-hash van de inhoud vanaf regel 2. Controleren: `tail -n +2 bestand.py | sha256sum`. Voor JSON-bestanden geldt deze tabel (SHA-256 over het hele bestand):

| Bestand | SHA-256 |
|---|---|
| `hacs.json` | `eebea529cd174e1293f9afc9ba61303b619474bd158071109b31415912cd1c3d` |
| `custom_components/ecowitt_manager/icons.json` | `421d95cf2f684632a4fe663664f5862f23efd0d98954d12fe41c6a834f2692c8` |
| `custom_components/ecowitt_manager/manifest.json` | `91c2a8c839692bb7f782f4745f9f3a5807cfea773f95bc18e102ec567f0310ff` |
| `custom_components/ecowitt_manager/strings.json` | `5240cca9fdb58e4a55d3001788e3bcd880fad432a016698e9b8d04c002286914` |
| `custom_components/ecowitt_manager/translations/de.json` | `5240cca9fdb58e4a55d3001788e3bcd880fad432a016698e9b8d04c002286914` |
| `custom_components/ecowitt_manager/translations/en.json` | `e06e59e8aafe80f037db1c41d6f6389553e712c61dfd8b5d0e93da9e39043dda` |
| `custom_components/ecowitt_manager/translations/nl.json` | `19d64480e7696881af6f7656515fe33d0f2b78a448207afbe0c1b8b8a230c156` |

## Licentie

MIT, zie [LICENSE](LICENSE).
