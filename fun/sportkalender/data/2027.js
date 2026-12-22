/* Termine 2027. Aufbau eines Eintrags:
   id     eindeutig, nur a-z, 0-9 und Bindestrich
   c      Wettbewerb aus basis.js
   s, e   erster und letzter Tag (e entfällt bei einem Tag)
   t, k   Titel und Kurzform für die Monatsansicht
   ses    Anstoß- oder Beginnzeiten in deutscher Zeit: [Tag, Uhrzeit, Text]
   v      Ort
   span   1 = ganzes Turnier (heller Balken), Einzeltermine liegen darin
   de     1 = deutsche Mannschaft oder deutscher Verein dabei
   hi     1 = Höhepunkt
   draw   1 = Auslosung
   tbd    1 = Uhrzeit noch nicht veröffentlicht
   n      Hinweis, src = Quellen aus basis.js */
{
  const E = [];
  const add = (...x) => E.push(...x);

  /* Formel 1: [Runde, Freitag, Sonntag, Name, kurz, Strecke, Sprint] */
  [
    [1, "03-12", "03-14", "Bahrain", "Bahrain", "Bahrain International Circuit, Sakhir", 1],
    [2, "03-19", "03-21", "Saudi-Arabien", "Saudi-Arabien", "Jeddah Corniche Circuit", 0],
    [3, "04-02", "04-04", "Australien", "Australien", "Albert Park, Melbourne", 1],
    [4, "04-09", "04-11", "Japan", "Japan", "Suzuka", 1],
    [5, "04-16", "04-18", "China", "China", "Shanghai International Circuit", 0],
    [6, "04-30", "05-02", "Miami", "Miami", "Miami International Autodrome", 0],
    [7, "05-21", "05-23", "Kanada", "Kanada", "Circuit Gilles Villeneuve, Montreal", 1],
    [8, "06-04", "06-06", "Monaco", "Monaco", "Circuit de Monaco", 1],
    [9, "06-18", "06-20", "Portugal", "Portugal", "Autódromo do Algarve, Portimão", 0],
    [10, "07-02", "07-04", "Großbritannien", "Silverstone", "Silverstone", 1],
    [11, "07-09", "07-11", "Österreich", "Österreich", "Red Bull Ring, Spielberg", 0],
    [12, "07-23", "07-25", "Belgien", "Belgien", "Spa-Francorchamps", 0],
    [13, "07-30", "08-01", "Ungarn", "Ungarn", "Hungaroring, Budapest", 0],
    [14, "09-03", "09-05", "Italien", "Monza", "Monza", 1],
    [15, "09-10", "09-12", "Spanien", "Madrid", "Madring, Madrid", 0],
    [16, "09-24", "09-26", "Aserbaidschan", "Baku", "Baku City Circuit", 0],
    [17, "10-01", "10-03", "Türkei", "Türkei", "Istanbul Park", 0],
    [18, "10-08", "10-10", "Singapur", "Singapur", "Marina Bay Street Circuit", 0],
    [19, "10-22", "10-24", "USA", "Austin", "Circuit of the Americas, Austin", 0],
    [20, "10-29", "10-31", "Mexiko", "Mexiko", "Autódromo Hermanos Rodríguez, Mexiko-Stadt", 0],
    [21, "11-05", "11-07", "São Paulo", "São Paulo", "Interlagos, São Paulo", 1],
    [22, "11-18", "11-20", "Las Vegas", "Las Vegas", "Las Vegas Strip Circuit", 0],
    [23, "12-03", "12-05", "Katar", "Katar", "Lusail International Circuit", 1],
    [24, "12-10", "12-12", "Abu Dhabi", "Abu Dhabi", "Yas Marina Circuit", 1]
  ].forEach(([r, s, e, t, k, v, sprint]) => add({
    id: "2027-f1-" + String(r).padStart(2, "0"), c: "f1", s: "2027-" + s, e: "2027-" + e, main: "2027-" + e,
    t: "Großer Preis " + (["Türkei", "USA"].includes(t) ? "der " : "von ") + t, k: "GP " + k, v, sprint, tbd: 1, round: r,
    hi: [1, 8, 24].includes(r) ? 1 : 0,
    plan: r === 22
      ? [["Do", "Training"], ["Fr", "Qualifying"], ["Sa", "Rennen am Abend (Ortszeit)"]]
      : sprint ? [["Fr", "Training und Sprint-Qualifying"], ["Sa", "Sprint und Qualifying"], ["So", "Rennen"]]
               : [["Fr", "Training"], ["Sa", "Training und Qualifying"], ["So", "Rennen"]],
    n: r === 22 ? "Das Rennen läuft am Samstagabend Ortszeit, in Deutschland also in der Nacht auf Sonntag, 21. November. Sky Sports nennt abweichend den 19. bis 21. November."
      : r === 24 ? "Saisonfinale." : r === 1 ? "Saisonauftakt. Am selben Ort wird vom 24. bis 27. Februar getestet." : "",
    src: r === 22 ? ["lv", "f1"] : ["f1", "sky"]
  }));

  /* PDC Darts-WM 2026/27 */
  add(
    { id: "2027-darts", c: "darts", s: "2026-12-11", e: "2027-01-03", span: 1, t: "Darts-WM 2026/27", k: "Darts-WM", v: "Alexandra Palace, London", src: ["pdc"] },
    { id: "2027-darts-vf", c: "darts", s: "2027-01-01", t: "Viertelfinale", k: "VF", v: "Alexandra Palace, London", ses: [["2027-01-01", "13:30", "Nachmittag, zwei Spiele"], ["2027-01-01", "20:00", "Abend, zwei Spiele"]], src: ["pdc"] },
    { id: "2027-darts-hf", c: "darts", s: "2027-01-02", t: "Halbfinale", k: "HF", v: "Alexandra Palace, London", ses: [["2027-01-02", "20:30", "Beide Halbfinals"]], src: ["pdc"] },
    { id: "2027-darts-finale", c: "darts", s: "2027-01-03", hi: 1, t: "Finale", k: "Finale", v: "Alexandra Palace, London", ses: [["2027-01-03", "21:00", "Finale"]], src: ["pdc"] }
  );

  /* Handball-WM der Männer */
  const koeln = "Lanxess Arena, Köln", muc = "SAP Garden, München";
  add(
    { id: "2027-hbm", c: "hbm", s: "2027-01-13", e: "2027-01-31", span: 1, de: 1, t: "Handball-WM der Männer", k: "Handball-WM", v: "München, Stuttgart, Kiel, Magdeburg, Hannover und Köln", n: "Heim-WM. Deutschland spielt in Gruppe A gegen Tunesien, Uruguay und Serbien.", src: ["hbw"] },
    { id: "2027-hbm-1", c: "hbm", s: "2027-01-13", de: 1, hi: 1, t: "Deutschland – Tunesien", k: "DEU–TUN", v: muc, ses: [["2027-01-13", "20:30", "Eröffnungstag, Gruppe A"]], src: ["hbw"] },
    { id: "2027-hbm-2", c: "hbm", s: "2027-01-15", de: 1, t: "Uruguay – Deutschland", k: "URU–DEU", v: muc, ses: [["2027-01-15", "20:30", "Gruppe A"]], src: ["hbw"] },
    { id: "2027-hbm-3", c: "hbm", s: "2027-01-17", de: 1, t: "Deutschland – Serbien", k: "DEU–SRB", v: muc, ses: [["2027-01-17", "20:30", "Gruppe A"]], src: ["hbw"] },
    ...[["20", 1], ["22", 2], ["24", 3]].map(([d, i]) => ({ id: "2027-hbm-hr" + i, c: "hbm", s: "2027-01-" + d, de: 1, tbd: 1, t: "Hauptrunde, Spieltag " + i, k: "HR", v: koeln, n: "Mit Deutschland, falls das Team die Vorrunde übersteht. Dann ist 20:30 Uhr vorgesehen.", src: ["hbw"] })),
    { id: "2027-hbm-vf", c: "hbm", s: "2027-01-26", e: "2027-01-27", tbd: 1, t: "Viertelfinale", k: "Viertelfinale", v: koeln, n: "Ein Viertelfinale mit Deutschland wäre am 26. Januar.", src: ["hbw"] },
    { id: "2027-hbm-hf", c: "hbm", s: "2027-01-29", tbd: 1, t: "Halbfinale", k: "HF", v: koeln, n: "Beide Halbfinals an einem Tag. Vorgesehen sind der frühe und der späte Abend.", src: ["hbw"] },
    { id: "2027-hbm-finale", c: "hbm", s: "2027-01-31", hi: 1, tbd: 1, t: "Finale", k: "Finale", v: koeln, n: "Auch das Spiel um Platz 3 findet an diesem Tag statt. Bei der Uhrzeit des Finales widersprechen sich die Quellen.", src: ["hbw"] }
  );

  /* Champions League 2026/27 */
  add(
    { id: "2027-cl-7", c: "cl", s: "2027-01-19", e: "2027-01-20", de: 1, t: "Ligaphase, 7. Spieltag", k: "CL 7. Spieltag",
      ses: [["2027-01-19", "21:00", "Aston Villa – Dortmund"], ["2027-01-19", "21:00", "Stuttgart – Brügge"], ["2027-01-20", "21:00", "Leipzig – Schachtar Donezk"], ["2027-01-20", "21:00", "Manchester United – Bayern"]], src: ["uefaL"] },
    { id: "2027-cl-8", c: "cl", s: "2027-01-27", de: 1, t: "Ligaphase, 8. Spieltag", k: "CL 8.", n: "Alle Spiele laufen gleichzeitig.",
      ses: [["2027-01-27", "21:00", "Dortmund – AEK Athen"], ["2027-01-27", "21:00", "Bayern – Real Betis"], ["2027-01-27", "21:00", "Feyenoord – Leipzig"], ["2027-01-27", "21:00", "PSV Eindhoven – Stuttgart"]], src: ["uefaL"] },
    { id: "2027-cl-ausl1", c: "cl", s: "2027-01-29", draw: 1, tbd: 1, t: "Auslosung der Play-offs", k: "Losung", src: ["uefa"] },
    ...[
      ["po1", "02-16", "02-17", "Play-offs, Hinspiele", "CL Play-offs"], ["po2", "02-23", "02-24", "Play-offs, Rückspiele", "CL Play-offs"],
      ["af1", "03-09", "03-10", "Achtelfinale, Hinspiele", "CL Achtelfinale"], ["af2", "03-16", "03-17", "Achtelfinale, Rückspiele", "CL Achtelfinale"],
      ["vf1", "04-06", "04-07", "Viertelfinale, Hinspiele", "CL Viertelfinale"], ["vf2", "04-13", "04-14", "Viertelfinale, Rückspiele", "CL Viertelfinale"],
      ["hf1", "04-27", "04-28", "Halbfinale, Hinspiele", "CL Halbfinale"], ["hf2", "05-04", "05-05", "Halbfinale, Rückspiele", "CL Halbfinale"]
    ].map(([i, s, e, t, k]) => ({ id: "2027-cl-" + i, c: "cl", s: "2027-" + s, e: "2027-" + e, tbd: 1, t, k, src: ["uefa"] })),
    { id: "2027-cl-ausl2", c: "cl", s: "2027-02-26", draw: 1, tbd: 1, t: "Auslosung von Achtelfinale bis Halbfinale", k: "Losung", src: ["uefa"] },
    { id: "2027-cl-finale", c: "cl", s: "2027-06-05", hi: 1, tbd: 1, t: "Finale", k: "CL-Finale", v: "Estadio Metropolitano, Madrid", n: "Die UEFA hat die Anstoßzeit noch nicht veröffentlicht.", src: ["uefa"] },
    /* Saison 2027/28 */
    { id: "2027-cl-ausl3", c: "cl", s: "2027-08-26", draw: 1, tbd: 1, t: "Auslosung der Ligaphase 2027/28", k: "Losung", src: ["cl28"] },
    ...[
      [1, "09-07", "09-09"], [2, "10-12", "10-13"], [3, "10-26", "10-27"], [4, "11-02", "11-03"], [5, "11-23", "11-24"], [6, "12-07", "12-08"]
    ].map(([n, s, e]) => ({ id: "2027-cl-28-" + n, c: "cl", s: "2027-" + s, e: "2027-" + e, tbd: 1, t: "Ligaphase 2027/28, " + n + ". Spieltag", k: "CL " + n + ". Spieltag", src: ["rtk28", "cl28"] }))
  );

  /* DFB-Pokal */
  add(
    ...[
      ["1", "02-02", "Eintracht Frankfurt – SC Freiburg", "SGE–SCF", "ARD und Sky"], ["2", "02-03", "FC Augsburg – FC Bayern München", "FCA–FCB", "RTL und Sky"],
      ["3", "02-09", "Holstein Kiel – VfB Stuttgart", "KSV–VFB", "ARD und Sky"], ["4", "02-10", "SV Darmstadt 98 – RB Leipzig", "D98–RBL", "Sky"]
    ].map(([i, d, t, k, tv]) => ({ id: "2027-pokal-vf" + i, c: "pokal", s: "2027-" + d, de: 1, t: "Viertelfinale: " + t, k, tv, ses: [["2027-" + d, "20:45", "Viertelfinale"]], src: ["dfbVF"] })),
    { id: "2027-pokal-hf", c: "pokal", s: "2027-04-20", e: "2027-04-21", de: 1, tbd: 1, t: "Halbfinale", k: "Pokal-Halbfinale", src: ["dfb"] },
    { id: "2027-pokal-finale", c: "pokal", s: "2027-05-29", de: 1, hi: 1, tbd: 1, t: "Finale", k: "Pokal", v: "Olympiastadion, Berlin", src: ["dfb"] },
    { id: "2027-pokal-28-r1", c: "pokal", s: "2027-08-13", e: "2027-08-16", de: 1, tbd: 1, t: "1. Runde 2027/28", k: "Pokal, 1. Runde", n: "Die beiden Teilnehmer am Supercup spielen erst am 24. und 25. August.", src: ["rtk28"] },
    { id: "2027-pokal-28-r1b", c: "pokal", s: "2027-08-24", e: "2027-08-25", de: 1, tbd: 1, t: "1. Runde 2027/28, Nachzügler", k: "Pokal, 1. Runde", n: "Spiele der beiden Supercup-Teilnehmer.", src: ["rtk28"] },
    { id: "2027-pokal-28-r2", c: "pokal", s: "2027-10-19", e: "2027-10-20", de: 1, tbd: 1, t: "2. Runde 2027/28", k: "Pokal, 2. Runde", src: ["rtk28"] },
    { id: "2027-pokal-28-af", c: "pokal", s: "2027-11-30", e: "2027-12-01", de: 1, tbd: 1, t: "Achtelfinale 2027/28", k: "Pokal-Achtelf.", src: ["rtk28"] }
  );

  /* Eishockey-WM */
  const ma = "SAP Arena, Mannheim", dus = "PSD Bank Dome, Düsseldorf";
  add(
    { id: "2027-eis", c: "eis", s: "2027-05-13", e: "2027-05-30", span: 1, de: 1, t: "Eishockey-WM der Herren", k: "Eishockey-WM", v: "Gelsenkirchen, Mannheim und Düsseldorf", n: "Heim-WM. Das Eröffnungsspiel steigt im Fußballstadion auf Schalke.", src: ["del", "tp"] },
    ...[
      [1, "13", "20:20", "Schweiz – Deutschland", "SUI–DEU", "Veltins-Arena, Gelsenkirchen"], [2, "15", "20:20", "Österreich – Deutschland", "AUT–DEU", ma],
      [3, "16", "20:20", "Deutschland – Ukraine", "DEU–UKR", ma], [4, "19", "16:20", "Deutschland – Finnland", "DEU–FIN", ma],
      [5, "20", "20:20", "Deutschland – Slowenien", "DEU–SLO", ma], [6, "22", "16:20", "Lettland – Deutschland", "LAT–DEU", ma],
      [7, "25", "20:20", "Deutschland – Schweden", "DEU–SWE", ma]
    ].map(([i, d, z, t, k, v]) => ({ id: "2027-eis-" + i, c: "eis", s: "2027-05-" + d, de: 1, hi: i === 1 ? 1 : 0, t, k, v, ses: [["2027-05-" + d, z, i === 1 ? "Eröffnungsspiel" : "Gruppe A"]], src: ["del", "tp"] })),
    { id: "2027-eis-vf", c: "eis", s: "2027-05-27", t: "Viertelfinale", k: "VF", v: "Mannheim und Düsseldorf", ses: [["2027-05-27", "16:20", "Nachmittag, zwei Spiele"], ["2027-05-27", "20:20", "Abend, zwei Spiele"]], src: ["tp"] },
    { id: "2027-eis-hf", c: "eis", s: "2027-05-29", t: "Halbfinale", k: "HF", v: dus, ses: [["2027-05-29", "14:20", "1. Halbfinale"], ["2027-05-29", "18:20", "2. Halbfinale"]], src: ["tp"] },
    { id: "2027-eis-finale", c: "eis", s: "2027-05-30", hi: 1, t: "Finale", k: "Finale", v: dus, ses: [["2027-05-30", "15:20", "Spiel um Platz 3"], ["2027-05-30", "20:20", "Finale"]], src: ["tp"] }
  );

  /* Fußball-WM der Frauen */
  add(
    { id: "2027-wmf", c: "wmf", s: "2027-06-24", e: "2027-07-25", span: 1, de: 1, t: "Fußball-WM der Frauen", k: "Frauen-WM", v: "Brasilien", n: "Deutschland spielt in Gruppe E gegen Südkorea, Norwegen und den Sieger des Play-offs zwischen Haiti und Ghana.", src: ["espn"] },
    { id: "2027-wmf-auftakt", c: "wmf", s: "2027-06-24", t: "Brasilien – Neuseeland", k: "Auftakt", v: "Maracanã, Rio de Janeiro", ses: [["2027-06-24", "21:00", "Eröffnungsspiel"]], src: ["espn"] },
    { id: "2027-wmf-1", c: "wmf", s: "2027-06-27", de: 1, hi: 1, t: "Deutschland – Haiti oder Ghana", k: "DEU", v: "Arena Pernambuco, Recife", ses: [["2027-06-27", "17:30", "Gruppe E"]], src: ["espn"] },
    { id: "2027-wmf-2", c: "wmf", s: "2027-07-02", de: 1, t: "Südkorea – Deutschland", k: "KOR–DEU", v: "Arena Castelão, Fortaleza", ses: [["2027-07-02", "21:00", "Gruppe E"]], src: ["espn"] },
    { id: "2027-wmf-3", c: "wmf", s: "2027-07-07", de: 1, t: "Deutschland – Norwegen", k: "DEU–NOR", v: "Mineirão, Belo Horizonte", ses: [["2027-07-07", "19:00", "Gruppe E"]], src: ["espn"] },
    { id: "2027-wmf-af", c: "wmf", s: "2027-07-10", e: "2027-07-13", t: "Achtelfinale", k: "Achtelfinale", v: "Acht Spiele in sieben Städten",
      ses: [["2027-07-10", "21:00", "Achtelfinale"], ["2027-07-11", "01:00", "Achtelfinale, nachts"], ["2027-07-11", "18:00", "Achtelfinale"], ["2027-07-11", "22:00", "Achtelfinale"], ["2027-07-12", "21:00", "Achtelfinale"], ["2027-07-13", "01:00", "Achtelfinale, nachts"], ["2027-07-13", "19:00", "Achtelfinale"], ["2027-07-13", "23:00", "Achtelfinale"]], src: ["espn"] },
    { id: "2027-wmf-vf", c: "wmf", s: "2027-07-16", e: "2027-07-17", t: "Viertelfinale", k: "Viertelfinale", v: "Rio, Belo Horizonte, São Paulo und Fortaleza",
      ses: [["2027-07-16", "21:00", "Rio de Janeiro"], ["2027-07-17", "01:00", "Belo Horizonte, nachts"], ["2027-07-17", "18:00", "São Paulo"], ["2027-07-17", "22:00", "Fortaleza"]], src: ["espn"] },
    { id: "2027-wmf-hf", c: "wmf", s: "2027-07-20", e: "2027-07-21", t: "Halbfinale", k: "Halbfinale", v: "São Paulo und Rio de Janeiro", ses: [["2027-07-20", "21:00", "São Paulo"], ["2027-07-21", "21:00", "Rio de Janeiro"]], src: ["espn"] },
    { id: "2027-wmf-p3", c: "wmf", s: "2027-07-24", t: "Spiel um Platz 3", k: "Platz 3", v: "Neo Química Arena, São Paulo", ses: [["2027-07-24", "21:00", "Spiel um Platz 3"]], src: ["espn"] },
    { id: "2027-wmf-finale", c: "wmf", s: "2027-07-25", hi: 1, t: "Finale", k: "Finale", v: "Maracanã, Rio de Janeiro", ses: [["2027-07-25", "21:00", "Finale"]], src: ["espn"] }
  );

  /* Basketball-WM */
  add(
    { id: "2027-basket-ausl", c: "basket", s: "2027-03-19", draw: 1, tbd: 1, de: 1, t: "Auslosung der Gruppen", k: "Losung", n: "Danach stehen Deutschlands Gegner fest.", src: ["fiba"] },
    { id: "2027-basket", c: "basket", s: "2027-08-27", e: "2027-09-12", span: 1, de: 1, hi: 1, t: "Basketball-WM", k: "Basketball-WM", v: "Doha, Katar", n: "Deutschland ist Titelverteidiger und laut DBB seit November 2026 qualifiziert. Den genauen Spielplan gibt es erst nach der Auslosung am 19. März.", src: ["fiba"] },
    { id: "2027-basket-finale", c: "basket", s: "2027-09-12", hi: 1, tbd: 1, t: "Finale", k: "Finale", v: "Doha, Katar", n: "Letzter Turniertag. Die FIBA hat noch keinen Spielplan veröffentlicht.", src: ["fiba"] }
  );

  /* Handball-WM der Frauen */
  add(
    { id: "2027-hbf", c: "hbf", s: "2027-11-30", e: "2027-12-19", span: 1, hi: 1, t: "Handball-WM der Frauen", k: "Handball-WM Frauen", v: "Budapest, Debrecen, Győr und Tatabánya", n: "Deutschland ist noch nicht qualifiziert und spielt im April 2027 in den Play-offs gegen die Ukraine. Der Spielplan steht noch nicht fest.", src: ["hbf"] },
    { id: "2027-hbf-finale", c: "hbf", s: "2027-12-19", hi: 1, tbd: 1, t: "Finale", k: "Finale", v: "Budapest", n: "Letzter Turniertag.", src: ["hbf"] }
  );

  SPORT.years[2027] = {
    checked: "22. Dezember 2026",
    open: [{ c: "darts", t: "Darts-WM 2027/28", n: "Der Start wird für Dezember 2027 erwartet. Die PDC hat noch keine Termine veröffentlicht." }],
    events: E
  };
}
