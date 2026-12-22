/* Termine 2028: bisher nur, was schon feststeht. Aufbau wie in 2027.js. */
{
  const cl = (i, s, e, t, k) => ({ id: "2028-cl-" + i, c: "cl", s: "2028-" + s, e: "2028-" + (e || s), tbd: 1, t, k, src: ["rtk28", "cl28"] });
  SPORT.years[2028] = {
    checked: "22. Dezember 2026",
    preview: "2028 ist noch eine Vorschau: Eingetragen sind Champions League, DFB-Pokal, Männer-EM und Olympia in Los Angeles.",
    open: [
      { c: "f1", t: "Formel 1 2028", n: "Der Kalender ist noch nicht veröffentlicht." },
      { c: "darts", t: "Darts-WM 2027/28", n: "Das Finale wird für Anfang Januar 2028 erwartet." },
      { c: "eis", t: "Eishockey-WM 2028", n: "Termine noch nicht eingetragen." }
    ],
    events: [
      cl("7", "01-18", "01-19", "Ligaphase, 7. Spieltag", "CL 7. Spieltag"), cl("8", "01-26", "", "Ligaphase, 8. Spieltag", "CL 8."),
      cl("po1", "02-15", "02-16", "Play-offs, Hinspiele", "CL Play-offs"), cl("po2", "02-22", "02-23", "Play-offs, Rückspiele", "CL Play-offs"),
      cl("af1", "03-07", "03-08", "Achtelfinale, Hinspiele", "CL Achtelfinale"), cl("af2", "03-14", "03-15", "Achtelfinale, Rückspiele", "CL Achtelfinale"),
      cl("vf1", "04-04", "04-05", "Viertelfinale, Hinspiele", "CL Viertelfinale"), cl("vf2", "04-11", "04-12", "Viertelfinale, Rückspiele", "CL Viertelfinale"),
      cl("hf1", "04-25", "04-26", "Halbfinale, Hinspiele", "CL Halbfinale"), cl("hf2", "05-02", "05-03", "Halbfinale, Rückspiele", "CL Halbfinale"),
      { ...cl("finale", "05-27", "", "Finale", "CL-Finale"), hi: 1, v: "Allianz Arena, München" },
      { id: "2028-pokal-vf1", c: "pokal", s: "2028-02-01", e: "2028-02-02", de: 1, tbd: 1, t: "Viertelfinale, 1. Woche", k: "Pokal-Viertelf.", src: ["rtk28"] },
      { id: "2028-pokal-vf2", c: "pokal", s: "2028-02-08", e: "2028-02-09", de: 1, tbd: 1, t: "Viertelfinale, 2. Woche", k: "Pokal-Viertelf.", src: ["rtk28"] },
      { id: "2028-pokal-hf", c: "pokal", s: "2028-04-18", e: "2028-04-19", de: 1, tbd: 1, t: "Halbfinale", k: "Pokal-Halbfinale", src: ["rtk28"] },
      { id: "2028-pokal-finale", c: "pokal", s: "2028-05-20", de: 1, hi: 1, tbd: 1, t: "Finale", k: "Pokal", v: "Olympiastadion, Berlin", src: ["rtk28"] },
      { id: "2028-emm", c: "emm", s: "2028-06-09", e: "2028-07-09", span: 1, t: "Fußball-EM der Männer", k: "Männer-EM", v: "England, Schottland, Wales und Irland", src: ["em28"] },
      { id: "2028-emm-auftakt", c: "emm", s: "2028-06-09", tbd: 1, t: "Eröffnungsspiel", k: "Auftakt", v: "Cardiff", src: ["em28"] },
      { id: "2028-emm-hf", c: "emm", s: "2028-07-04", e: "2028-07-05", tbd: 1, t: "Halbfinale", k: "Halbfinale", v: "Wembley, London", src: ["em28"] },
      { id: "2028-emm-finale", c: "emm", s: "2028-07-09", hi: 1, tbd: 1, t: "Finale", k: "Finale", v: "Wembley, London", src: ["em28"] },
      { id: "2028-somm", c: "somm", s: "2028-07-14", e: "2028-07-30", span: 1, t: "Olympische Sommerspiele", k: "Olympia", v: "Los Angeles", src: ["la28"] },
      { id: "2028-somm-auf", c: "somm", s: "2028-07-14", hi: 1, tbd: 1, t: "Eröffnungsfeier", k: "Auftakt", v: "Los Angeles", src: ["la28"] },
      { id: "2028-somm-schluss", c: "somm", s: "2028-07-30", tbd: 1, t: "Schlussfeier", k: "Schluss", v: "Los Angeles Memorial Coliseum", src: ["la28"] }
    ]
  };
}
