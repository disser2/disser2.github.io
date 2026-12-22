# Sportkalender

Mobile Webseite mit den wichtigen Sportterminen eines Jahres. Kein Build nötig: `index.html` im Browser öffnen genügt.

```
index.html      Grundgerüst, Kopfbild und Icons
app.css         Gestaltung (hell und dunkel)
app.js          Ansichten Monat, Liste, Jahr, Detail und Kalender-Export
data/basis.js   Wettbewerbe mit Farben, Quellen, Ausblick auf spätere Turniere
data/2027.js    Termine 2027
data/2028.js    Termine 2028 (Vorschau)
```

## Termine ergänzen

Die Felder sind am Anfang von `data/2027.js` erklärt. Ein Beispiel:

```js
{ id: "2028-eis-finale", c: "eis", s: "2028-05-28", hi: 1, t: "Finale", k: "Finale",
  v: "Zürich", ses: [["2028-05-28", "20:20", "Finale"]], src: ["iihf"] }
```

- Uhrzeiten immer in deutscher Zeit eintragen. Steht die Uhrzeit noch nicht fest: `tbd: 1` statt `ses`.
- Jede Quelle aus `src` muss in `data/basis.js` unter `SPORT.src` stehen.
- Bestehende `id` nicht ändern, sonst legt ein erneuter Kalender-Import Termine doppelt an.

## Neues Jahr anlegen

1. `data/2028.js` ergänzen. Für 2029 die Datei kopieren und `SPORT.years[2029]` setzen.
2. Die neue Datei in `index.html` neben den anderen Jahren einbinden. Die Jahresauswahl und die bundesweiten Feiertage entstehen von selbst.
3. Ist das Jahr vollständig, `preview` löschen, `open` anpassen und `checked` auf das Prüfdatum setzen.
