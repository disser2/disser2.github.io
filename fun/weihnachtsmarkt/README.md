# Kölner Weihnachtswelt

Interaktive Karte aller Kölner Weihnachtsmärkte 2026: 67 Märkte, Öffnungszeiten, Eintritt, Detailansichten, eine **Öffnungstage-Übersicht**, ein **Besuchstagebuch** – plus ein **Glühwein-Barometer**, das die Preisentwicklung seit 2018 zeigt.

## Starten

- **Einfach:** `index.html` per Doppelklick im Browser öffnen.
- **Mit Webserver** (empfohlen, z. B. für „Mein Standort“ auf dem Handy im WLAN):

```powershell
python -m http.server 8765
```

  Danach `http://localhost:8765` öffnen. Kein Build-Schritt nötig.

**Zeit simulieren** (zum Testen von „Jetzt offen“ usw.): `index.html?jetzt=2026-12-05T18:30`

## Funktionen

| Bereich | Was es kann |
|---|---|
| Karte | Alle Märkte als Christbaumkugel-Marker, Farbe + Symbol je Marktart, Cluster beim Herauszoomen, Zoom/Verschieben, blasse Kugel = heute geschlossen |
| Stadtbezirke | Kranz-Knopf auf der Karte blendet die Grenzen der 9 Stadtbezirke als Adventskranz ein: Tannengirlande mit Beeren und funkelnden Goldkugeln, je Bezirk eine rote Schleife mit Namen, Anzahl der (gefilterten) Märkte und den Kerzen des aktuellen Advents. Einstellung wird gemerkt; Grenzen werden erst beim Einschalten geladen |
| Infokarte | Klick auf Marker: Status („Jetzt geöffnet · bis 21 Uhr“), Zeitraum, Eintritt, Adresse, Route |
| Suche | Nach Marktname, Stadtteil, Adresse oder Besonderheit, mit Vorschlägen (Stadtteil-Treffer filtern die Karte) |
| Filter | Wann (Jetzt offen / Heute / Wochenende / Datum per Adventskalender), Marktart (Klassisch, Veedel, Alternativ, Nachhaltig, LGBTQ+, Historisch, Besondere Orte), Eintritt frei, Barrierefrei, Gemerkt, Noch nicht besucht |
| Detailansicht | Fotos (lizenziert) oder eigene Illustration, Öffnungszeiten-Tabelle mit „heute“, Beschreibung, Besonderheiten, Preise, Route, Website, Märkte in der Nähe, eigene Besuche, Datenstand |
| Öffnungstage | Tabelle aller Märkte × Tage (26.10.–10.01.): geöffnet / Uhrzeit unbekannt / Ruhetag, Wochenenden, Adventssonntage, „heute“, Anzahl offener Märkte je Tag. Klick auf einen Tag filtert die Karte, Klick auf einen Markt öffnet ihn. Sortierbar, berücksichtigt alle Filter außer „Wann“. Schalter „Besuchte ausblenden“ und „Beendete ausblenden“ (Saison vor heute zu Ende), Auswahl wird gemerkt. Link `#oeffnungstage` |
| Besuchstagebuch | Besuche in der Detailansicht eintragen (Datum, 1–5 Sterne, Notiz), bearbeiten, löschen mit „Rückgängig“. Übersicht `#besuche` mit Statistik, Liste der besuchten Märkte, Tagebuch nach Datum und Stempelkarte. Export/Import als JSON. Goldener Haken am Marker = besucht |
| Highlights | „Überrasch mich!“ (Zufallsmarkt, bevorzugt geöffnet & noch nicht besucht), Meilensteine, Merkliste, Teilen-Link `#markt/<id>` |
| Glühwein-Barometer | Glühweinpreis vs. Inflation (Index 2018 = 100), Preis-Matrix Markt × Jahr für 8 Produkte, Spartipps, alle Quellen |
| Atmosphäre | Lichterkette, dezenter Schneefall (abschaltbar, pausiert im Hintergrund, aus bei „Bewegung reduzieren“), Illustrationen |

Mobile First: Auf dem Handy liegt die Liste in einem ziehbaren Bottom Sheet. Ab 900 px Breite gibt es eine Seitenleiste.
Performance: Beim Seitenaufruf werden **keine** Fotos geladen. Listen-Vorschaubilder sind generierte SVG-Szenen, Fotos laden erst in der Detailansicht (500 px bzw. 960 px).

## Projektstruktur

```
index.html
assets/css/app.css        Gestaltung (Farbtokens oben in :root)
assets/js/util.js         Datum, Öffnungszeiten-Logik, Text, DOM-Helfer
assets/js/art.js          Icons, Marker, Lichterkette, Szenen-Illustrationen
assets/js/snow.js         Schneefall
assets/js/prices.js       Glühwein-Barometer (Diagramm, Matrix)
assets/js/app.js          Karte, Liste, Filter, Detail, Besuche, Öffnungstage, Routing
data/markets.json         ← Märkte & Kategorien (bearbeiten)
data/prices.json          ← Preise, Quellen, Verbraucherpreisindex (bearbeiten)
data/images.json          ← Fotos mit Lizenzangaben (bearbeiten)
data/data.js              automatisch erzeugt – nicht von Hand bearbeiten
data/bezirke.js           Grenzen der Stadtbezirke (OSM), automatisch erzeugt
tools/build_data.py       bündelt die JSON-Dateien zu data/data.js
tools/geocode.py          ergänzt fehlende Koordinaten (OpenStreetMap Nominatim)
tools/bezirke.py          lädt die Bezirksgrenzen neu (OpenStreetMap Nominatim)
```

## Daten pflegen

1. JSON-Datei in `data/` bearbeiten.
2. Neue Märkte ohne `geo` geokodieren: `python tools/geocode.py`
3. Bündeln: `python tools/build_data.py`, das Skript meldet auch Fehler (fehlende Bilder, unbekannte Kategorien …).
4. In `index.html` die Versionsnummer `?v=…` hochzählen, damit Browser keine alte Fassung aus dem Cache laden.

### Felder eines Marktes (`markets.json`)

| Feld | Beispiel | Hinweis |
|---|---|---|
| `id` | `"dom"` | eindeutig, wird in Links verwendet |
| `name`, `aka` | `"Markt der Engel"`, `["Neumarkt"]` | `aka` = weitere Suchbegriffe |
| `category`, `tags` | `"klassisch"`, `["historisch"]` | Marker-Farbe kommt von `category`, Filter berücksichtigen beide |
| `district`, `address`, `geo` | `"Südstadt"`, …, `{lat, lng}` | `approx: true` blendet „Position ungefähr“ ein |
| `dates` | `["2026-11-16..2026-12-23"]` | mehrere Zeiträume möglich; Einzeltag `"2026-12-06"`; offenes Ende `"2026-11-07.."` (wird bis 23.12. geführt) |
| `closed` | `["2026-11-22"]` | Ruhetage |
| `hours` | `"so-mi:11-21; do-fr:11-22; sa:10-22"` | `17-` = ab 17 Uhr, `17-24` = bis Mitternacht, `?` = Uhrzeit unbekannt, `null` = komplett unbekannt |
| `special` | `{"2026-12-23": "11-21"}` | abweichende Zeiten an einzelnen Tagen, `"zu"` = geschlossen |
| `entry` | `"frei"` / `"kostenpflichtig"` / `"unbekannt"` | `entryNote` für Zusätze („6 €“, „Eisbahn kostenpflichtig“) |
| `accessibility` | `"ja"` / `"teilweise"` / `"unbekannt"` | `accessibilityNote` optional |
| `website` | URL oder `null` | `websiteLabel` optional |
| `images` | `["dom_2", "dom_1"]` | Schlüssel aus `images.json`; leer = Illustration |
| `illustration` | `"dom"`, `"riesenrad"`, `"village"` … | Motiv der generierten Szene (siehe `LANDMARKS` in `art.js`) |
| `prices` | `"dom"` oder `null` | verknüpft den Markt mit `prices.json` |
| `checked` | `"2026-12-03"` | Datum der letzten Prüfung dieses Marktes; fehlt es, gilt `meta.checkedBase` |
| `dataNote` | Text | Hinweis auf widersprüchliche oder alte Quellen, erscheint in der Detailansicht |

### Eigene Fotos

Foto nach `assets/img/` legen und in `data/images.json` eintragen (`src`, `srcSmall`, `alt`, `credit`, `license`, `page`). Für fremde Fotos immer Urheber und Lizenz angeben. Die Detailansicht zeigt beides an.

## Kartenkacheln – wichtig vor der Veröffentlichung

Die Karte nutzt die dunkelgraue Esri-Basiskarte (ohne Schlüssel abrufbar) und färbt sie per CSS nachtblau ein. CARTO verlangt inzwischen einen API-Schlüssel, die OSM-Server sind nicht für Websites mit viel Verkehr gedacht.
**Für eine öffentliche Website mit vielen Besucherinnen und Besuchern** einen Kachelanbieter mit eigenem Schlüssel nehmen (z. B. MapTiler, Stadia Maps, CARTO oder ArcGIS Location Platform) und die URLs oben in `assets/js/app.js` (`const TILES`) eintragen. Die Einfärbung funktioniert mit jedem dunklen oder grauen Kartenstil.

## Preise – Methode und Grenzen

- Quellen: Presseberichte und Veranstalterangaben 2022–2026 (t-online Köln, Verliebt in Köln, heidelberg24, monsterdealz) sowie der Glühweinpreisindex 2018/2019/2022. Alle Quellen sind im Barometer verlinkt.
- „Typischer Glühweinpreis“: 2018–2022 der Index (Ø beliebter Märkte, ohne Pfand), ab 2023 der Median der belegten Preise der großen Innenstadtmärkte.
- Verbraucherpreisindex (Destatis, 2020 = 100). Der Wert für 2026 ist vorläufig (Ø der bis Juni veröffentlichten Monate).
- Eigene Preisnotizen vor Ort haben die Quelle `"eigen"`. Stimmt ein Wert mit einem Pressebericht überein, stehen beide Quellen als Liste im Feld (`"src": ["tol25b", "eigen"]`). Im Barometer markiert ein grüner Punkt solche Felder.
- Neue Gerichte: In `products` mit `"group": "main"` erscheinen sie als Kachel mit Illustration, mit `"group": "more"` als Chip unter „Weitere Gerichte“.
- Leere Felder bedeuten „kein belegter Wert“. Drei Werte sind abgeleitet (markiert und schraffiert).

## Annahmen und Korrekturen an den Ausgangsdaten

- **Rudolfplatz:** Postleitzahl 50968 → 50674 korrigiert.
- **Hafen:** Ende des Neujahrsmarkts „03. Januar 2026“ → 2027.
- **Holy Hood (Garagen Ehrenfeld):** Die Stadtteil-Übersicht schrieb „Holywood“. Der Afro Xmas Market (4.–6.12.) ist das African Weekend von Holy Hood und kein eigener Markt.
- **MediaPark:** Für Samstag sind keine Zeiten angegeben, daher steht dort „Uhrzeit unbekannt“.
- **Chlodwigplatz:** Die VeedelsAdvent-Website meldet „pausiert bis 2027“, es gibt aber einen Hüttenplan für 2026. Der Markt bleibt drin, mit Hinweis.
- **Lindweiler:** Der vorliegende Flyer ist von 2023. Die Termine sind übernommen, mit Hinweis.
- **Chorweiler Beach:** Die Öffnungszeiten sind aus dem Buchungs-Zeitfenster abgeleitet.
- **Glühweindorf Barbarastraße:** Zeitraum bekannt, Uhrzeiten nicht.
- **Eigelstein, Wachsfabrik:** Die Einzel-Steckbriefe und die Stadtteil-Übersicht nennen unterschiedliche Zeiten. Verwendet werden die Steckbriefe, die Abweichung steht als Hinweis dabei.
- **Eintritt:** Bei Märkten auf öffentlichen Plätzen ist „frei“ eingetragen. Bei Märkten auf privatem Gelände steht „keine Angabe“, sofern die Quelle nichts sagt. Kostenpflichtig: Super Weihnachtsmarkt, Chorweiler Beach, Winterterrasse Deutz (Becher).
- **Barrierefreiheit:** Nur für Köln-West gibt es eine Angabe („teilweise“, befestigte Hauptwege), bei allen anderen steht „unbekannt“.
- **Koordinaten:** Per OpenStreetMap geokodiert. 10 Positionen sind ungefähr (markiert), z. B. Ostheim und Sürth.
- **Websites:** Nur geprüfte Adressen sind eingetragen. Wo keine bekannt ist, bietet die Seite eine Websuche an.

## Besuche – Speicherung

Besuche liegen nur im `localStorage` des Browsers (`ww.visits`). Es gibt keinen Server und keine Synchronisierung. Zum Übertragen auf ein anderes Gerät im Besuchstagebuch „Exportieren“ und dort „Importieren“ (doppelte Einträge werden übersprungen). Die alten „entdeckt“-Stempel (`ww.found`) werden nicht übernommen, weil sie nur geöffnete Detailansichten waren, keine Besuche.

Datenstand: 03.12.2026. Alle Angaben ohne Gewähr.
