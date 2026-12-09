# ICE Taufnamen – Sammel-App

Web-App zum Sammeln gesichteter benannter IC/ICE-Fahrzeuge (Zugtaufen auf Städte
und Regionen), optimiert für das iPhone. Inspiriert vom Look der
Kennzeichen-Sammel-App (siehe `kennzeichen/`).

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | App-Shell (iOS-optimiert, PWA-Meta-Tags) |
| `style.css` | iOS-inspiriertes Design, Light/Dark Mode |
| `app.js` | Logik: Suche, Filter, Sortierung, Detail-/Statistik-Sheets, localStorage |
| `laender.js` | Umrisse der 16 Bundesländer (SVG-Pfade) und Zuordnung jedes Taufnamens zu Bundesland/Ausland, erzeugt von `tools/make_laender.py` |
| `data.js` | 269 Taufnamen mit Taufdatum, Taufort, Baureihe, Triebzug, Wappen-URL und Namensträger-Historie |
| `icons/` | Home-Bildschirm-Icons (120/152/167/180 px) für iOS/iPadOS, erzeugt von `tools/make_icons.py`; gemeinsame Designsprache mit *ICE Verbindungen* (`../ice-routes`) |
| `tools/` | Python-Skripte, mit denen `data.js` und die Icons generiert wurden |
| `standalone.html` | Einzeldatei-Variante (Wappen als Data-URIs), erzeugt von `tools/build_standalone.py` |

## Features

- 269 Taufnamen (232 Städte/Gemeinden, 37 Regionen), Stand 08/2026
- Wappen von Wikimedia Commons (243 Einträge; Regionen ohne Wappen bekommen einen Platzhalter-Schild)
- Gesehen-Toggle mit Datum (nachträglich änderbar), Speicherung in `localStorage`;
  das Entfernen einer Sichtung muss bestätigt werden
- Suche über Taufname, Triebzugnummer, Taufort und Baureihe
- Filter: Gesehen/Fehlt, Städte/Regionen, aktuell vergebene Namen, Zugtyp
- Sortierung: Name, Taufdatum, letzte Sichtung
- Detail-Sheet mit kompletter Namensträger-Historie (z. B. Nürnberg: ICE-TD 5504 → ICE 1 111 → ICE 1 175)
- Tipp aufs Wappen im Detail-Sheet öffnet es in der Großansicht (Lightbox)
- Karte nach Bundesland (Kartensymbol oben rechts): Deutschlandkarte, eingefärbt nach Anteil
  gesehener Namen, mit „gesehen/gesamt“ je Land; Antippen eines Landes zeigt dessen Taufnamen
  (Antippen öffnet das Detail). Darunter Rangliste der Länder plus Ausland und überregionale Namen.
  Zuordnung nach Namensgeber (nicht nach Taufort); das Bundesland steht auch im Detail-Sheet
- Statistik-Sheet: Fortschrittsring, Auswertung nach Zugtyp und Kategorie, Sichtungen der letzten 12 Monate
- Export/Import der Sammlung (JSON, via Teilen/Zwischenablage)

## Lokal starten

```bash
python -m http.server 8123
```

Dann <http://localhost:8123> öffnen. (Direktes Öffnen der `index.html` per
Doppelklick funktioniert auch, nur die Wappen brauchen eine Internetverbindung.)

## Aufs iPhone bringen

Die App ist statisch (5 Dateien + `icons/`) – am einfachsten über GitHub Pages:

1. Repo anlegen, Dateien pushen, in den Repo-Einstellungen *Pages* aktivieren.
2. URL in Safari öffnen → Teilen → **„Zum Home-Bildschirm"**.

Auf dem Home-Bildschirm erscheint das rote ICE-Icon aus `icons/`
(`apple-touch-icon`, 120/152/167/180 px).

Die App läuft dann im Vollbild wie eine native App; die Sammlung bleibt im
localStorage des Geräts erhalten. (Tipp: gelegentlich über „Exportieren" ein
Backup der Sammlung sichern.)

## Datenbasis

- [Wikipedia: Liste benannter IC/ICE-Fahrzeuge](https://de.wikipedia.org/wiki/Liste_benannter_IC/ICE-Fahrzeuge)
  (Tabellen „Ursprüngliche Zugtaufen", „Nachträgliche Änderungen",
  „Übertragung von Namen" sowie „Namensgebung IC/ICE-Züge nach Regionen")
- Wappen: Wikimedia Commons (via Wikipedia-API, PageImages + Artikel-Bildlisten)

### Daten aktualisieren

Im Ordner `tools/`:

```bash
cd tools
curl -s "https://de.wikipedia.org/w/index.php?title=Liste_benannter_IC/ICE-Fahrzeuge&action=raw" -o wiki_raw.txt
python parse_wiki.py      # Wikitext -> parsed.json
python aggregate.py       # parsed.json -> entries.json (ein Eintrag pro Taufname)
python fetch_wappen.py    # Wappen via PageImages -> entries_wappen.json
python fetch_wappen2.py   # zweiter Durchlauf über Artikel-Bildlisten
python fetch_wappen3.py   # kuratierte Spezialfälle (Berlin, Wien, ...)
python build_data.py      # -> ../data.js
curl -sL -o laender.geo.json https://raw.githubusercontent.com/isellsoap/deutschlandGeoJSON/main/2_bundeslaender/3_mittel.geo.json
python make_laender.py laender.geo.json   # -> ../laender.js
```

Neue Taufnamen müssen in `make_laender.py` (Dict `LAND`) einem Bundesland
zugeordnet werden – das Skript bricht sonst mit einer Liste der fehlenden IDs ab.

### Icons neu erzeugen

```bash
python tools/make_icons.py
```

Schreibt `icons/icon-120.png` bis `icons/icon-180.png`. Ohne Fremdpakete: die
Wortmarke ist aus Rechtecken und Kreisringen konstruiert, das PNG wird direkt
mit `zlib` geschrieben. Das Motiv folgt derselben Designsprache wie das Icon
von *ICE Verbindungen* – wer eins ändert, sollte das andere mitziehen
(Details im Docstring des Skripts).

### Einzeldatei bauen

```bash
python tools/build_standalone.py
```

Fasst `index.html`, `style.css`, `laender.js` und `app.js` zu `standalone.html` zusammen; die
eingebetteten Wappen (Data-URIs) werden aus der vorhandenen `standalone.html`
übernommen.
