# Wat esse mer? 🍽️

Meine Lokale in Köln als kleine, schnelle Web-App: filtern, suchen und mit einem Tipp einen Vorschlag würfeln, wenn man nicht weiß, wohin.

- **Neu oder bekannt?** Ein Schalter oben entscheidet, ob du etwas Neues ausprobieren willst (Lokale von der „Noch probieren“-Liste), etwas Bewährtes oder ob es egal ist.
- **Schnellfilter** für Art (Restaurant, Café, Eis, Biergarten, Kneipe) und Küche, mit Trefferzahlen. „Asiatisch“ fasst alle asiatischen Küchen zusammen.
- **Weitere Filter:** Mindestbewertung, Veedel und Merkmale (🥬 viel Gemüse, vegan, Kuchen …).
- **Suche** über Name, Küche, Veedel, Adresse, Notizen und Stichworte („sushi“, „pizza“, „kuchen sülz“, „venloer“).
- **🎲 Vorschlag:** zieht zufällig aus den aktuellen Treffern. Gut bewertete Lokale kommen häufiger dran, die letzten Vorschläge werden nicht direkt wiederholt, und Lokale mit Ruhetag heute bleiben außen vor.
- **Details** mit Notizen, Veedel, Adresse(n), Ruhetag, Preis, Link, Google-Maps-Route und Teilen-Funktion. Bei Ketten mit mehreren Filialen ist jede Adresse einzeln antippbar.
- **Unterwegs nachtragen:** Lokale hinzufügen, bewerten („Schon ausprobiert?“) oder ändern, direkt in der App.
- Als App installierbar (PWA), funktioniert offline, hat ein helles und dunkles Design und braucht keinen Build-Schritt.

## Auf GitHub Pages veröffentlichen

1. Neues Repository auf GitHub anlegen, z. B. `wat-esse-mer`.
2. Alle Dateien aus diesem Ordner hochladen (per `git push` oder im Browser über **Add file → Upload files**).
3. Im Repo: **Settings → Pages → Build and deployment → Source: „Deploy from a branch“**, Branch `main` und Ordner `/ (root)` auswählen und speichern.
4. Nach ein bis zwei Minuten läuft die App unter `https://<dein-name>.github.io/wat-esse-mer/`.
5. Auf dem Handy öffnen und **„Zum Home-Bildschirm“** wählen, dann startet sie wie eine App.

Mit Git:

```powershell
git init
git add .
git commit -m "Wat esse mer? – erste Version"
git branch -M main
git remote add origin https://github.com/<dein-name>/wat-esse-mer.git
git push -u origin main
```

## Lokal ausprobieren

Die App lädt `data/restaurants.json` per `fetch`. Deshalb braucht sie einen kleinen Webserver, ein Doppelklick auf `index.html` reicht nicht:

```powershell
python -m http.server 8000
```

Danach <http://localhost:8000> öffnen.

## Liste erweitern

Alle Daten stehen in [`data/restaurants.json`](data/restaurants.json), ein Lokal pro Zeile. Du hast zwei Wege.

### A) Direkt in der Datei (empfohlen)

Auf GitHub die Datei öffnen, auf den Stift klicken (das geht auch am Handy), eine Zeile kopieren und anpassen:

```json
{"name": "Pho Bar", "art": "Restaurant", "kueche": "Vietnamesisch", "status": "neu", "veedel": "Ehrenfeld", "adresse": "Venloer Str. 300", "notiz": "Tipp von Anna"},
```

Achte auf das Komma zwischen den Zeilen. Nach der letzten Zeile vor `]` steht keins. Nach dem Speichern ist die Seite in ein bis zwei Minuten aktuell.

| Feld | Pflicht | Bedeutung | Beispiel |
|---|---|---|---|
| `name` | ja | Name des Lokals | `"Fette Kuh"` |
| `art` | – | `Restaurant`, `Café`, `Eis`, `Biergarten`, `Kneipe`. Für mehrere Arten eine Liste. Standard: `Restaurant` | `["Restaurant", "Biergarten"]` |
| `kueche` | – | Küche, frei wählbar | `"Indisch"` |
| `status` | – | `"neu"` = noch nicht probiert, `"bekannt"` = schon dort gewesen (Standard) | `"neu"` |
| `bewertung` | – | 1 bis 5, Kommazahlen erlaubt | `4.5` |
| `veedel` | – | Veedel, erscheint im Veedel-Filter. Bei mehreren Filialen eine Liste | `"Sülz"` oder `["Südstadt", "Nippes"]` |
| `adresse` | – | Straße und Hausnummer, ohne Stadt. Bei mehreren Filialen eine Liste. Damit findet der „Karte“-Button das Lokal genau | `"Bonner Str. 43"` |
| `stadt` | – | nur nötig, wenn nicht Köln | `"Düsseldorf"` |
| `merkmale` | – | Liste von Merkmalen | `["Viel Gemüse", "Vegan"]` |
| `ruhetage` | – | `Mo` … `So`. An diesem Tag wird das Lokal markiert und nicht vorgeschlagen | `["Di"]` |
| `preis` | – | freier Text | `"2 € pro Kugel"` |
| `link` | – | Website oder Instagram | `"https://…"` |
| `notiz` | – | freier Text | `"Rad Prik Sam Rod bestellen"` |
| `geschlossen` | – | `true` blendet das Lokal aus, es bleibt aber in der Datei | `true` |

Oben in der Datei stehen drei Einstellungsblöcke:

- **`kuechen`:** Emoji, Gruppe und zusätzliche Suchbegriffe je Küche, z. B. `"Peruanisch": {"emoji": "🐟", "suchbegriffe": "ceviche"}`. Eine Küche mit `"gruppe": "Asiatisch"` landet im Sammelfilter „Asiatisch“. Neue Küchen funktionieren auch ohne Eintrag hier, dann bekommen sie nur das Standard-Emoji.
- **`arten`:** Emoji und Suchbegriffe je Art.
- **`merkmale`:** Emoji je Merkmal.

### B) In der App, dann exportieren

Über **⋯ → Lokal hinzufügen** oder **Ändern** in den Details kannst du direkt in der App Einträge anlegen, bewerten oder löschen. Diese Änderungen werden **nur auf diesem Gerät** gespeichert, im `localStorage` des Browsers. Ein violetter Punkt markiert sie in der Liste.

So übernimmst du sie dauerhaft:

1. **⋯ → Liste als JSON herunterladen** oder **JSON in Zwischenablage**.
2. Damit `data/restaurants.json` im Repo ersetzen. Auf GitHub Pages führt **⋯ → Datei auf GitHub bearbeiten** direkt zur Datei.
3. Sobald die neue Version online ist, räumt die App die lokalen Änderungen von selbst auf, denn sie sind dann ja im Repo.

## Aufbau

```
index.html              Seite, Dialoge, Icon-Sprite
css/styles.css          Design (mobile first, hell/dunkel)
js/app.js               Filter, Suche, Vorschlag, Dialoge, Bearbeiten
js/data.js              Laden, Normalisieren, lokale Änderungen, Export
js/util.js              Hilfsfunktionen
data/restaurants.json   die Liste
sw.js                   Offline-Cache (lädt immer zuerst frisch aus dem Netz)
manifest.webmanifest    App-Installation
icons/                  App-Icons
```

## Annahmen beim Übertragen der Liste

- Lokale **mit** Sternen gelten als **bekannt**. Lokale aus „Noch probieren“ oder mit „Todo“ gelten als **neu**.
- Lokale **ohne** Sterne und ohne Todo habe ich ebenfalls als **bekannt** eingetragen. Falls du bei einigen noch nicht warst, setz dort `"status": "neu"`.
- Doppelte Einträge sind zusammengeführt, z. B. Extrablatt (Restaurant + Café + Kuchen), Herbrands (Restaurant + Biergarten), Osterspey, Takezo und Chum Chay.
- Rim Khong war durchgestrichen und ist deshalb als `geschlossen` markiert.
- Veedel und Adressen sind recherchiert (siehe unten). Wo nichts eindeutig war, fehlt das Feld. Den Weg findet der „Karte“-Button dann über die Google-Suche nach dem Namen.
- Für „Zur Fähre“ (italienisch, in Langel an der Rheinfähre) und „Down to Earth Noodles“ (tibetisch, Sülz) habe ich Küche und Veedel recherchiert. Für „Yedoy“ in Langenfeld habe ich nichts Eindeutiges gefunden, deshalb steht dort eine Notiz.

## Recherche zu Veedel und Adressen

Die Veedel und Adressen stammen aus Stadtmagazinen, Branchenbüchern und Lieferdiensten (Stand Dezember 2026). Sie können veraltet sein, deshalb lohnt vor dem Besuch ein Blick auf die Karte.

- **Veedel-Namen** sind die umgangssprachlichen: *Innenstadt* umfasst Altstadt, Ringe, Friesenviertel und Neumarkt. *Belgisches Viertel* und *Kwartier Latäng* sind eigene Veedel, ebenso *Südstadt*, *Agnesviertel* und *Bayenthal*. Wer es gröber mag, ändert die Namen einfach in der Datei.
- **Ketten mit Filialen** haben eine Liste von Veedeln und Adressen. Der Veedel-Filter findet sie in jedem dieser Veedel, und in der Liste steht z. B. „Südstadt +2“. Ist ein Veedel gewählt, steht es vorne, und der „Karte“-Button sucht dort.
- **Hinweise** stehen als Notiz am Lokal: Bay Area Burrito ist evtl. geschlossen, Govardhan heißt evtl. inzwischen anders, Casita Mexicana und Takumi haben weitere Filialen.
- **Ohne Treffer** (bitte selbst ergänzen): Hans im Glück (Kette), Siciliana, Struchichino, Pitaria Sakis, Berrenrather, Puszta Hütte, Tajine, Bowls & Bites, Buddhas Eye, Noodle House No. 8, Wengo Dumplings, Xiao, Shokudo, Sakura, Tasty India, Taj Mahal, Govardhan, Saravanaa Bhavan, Indian Curry Basmati House, Thali, Gate to India, Curry Up, Anna Lakshmi, ChangThai, MyThai, Kraus, Schmitz & Nittenwilm (viele Filialen), Merzenich (Kette), Adria.
- **Namen** habe ich so gelassen, wie du sie geschrieben hast. Offiziell heißen manche etwas anders, z. B. „Antica Pizzeria Nennillo“, „Virtuous Pie“, „XII Apostel“ oder „Bona’me“. In der App findest du sie unter dem Namen aus deiner Liste.
