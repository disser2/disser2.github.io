/* Wettbewerbe, Quellen und Ausblick. Gilt für alle Jahre. */
window.SPORT = { years: {} };

/* fill = Linienfarbe, ink = Textfarbe darauf, dur = übliche Dauer in Minuten (nur für den Kalender-Export) */
SPORT.comps = {
  f1:     { name: "Formel 1",                   chip: "Formel 1",     icon: "flag",   fill: "#d81e05", ink: "#fff",    dur: 120 },
  cl:     { name: "Champions League",           chip: "Champions League", icon: "star", fill: "#2441c9", ink: "#fff",  dur: 120 },
  pokal:  { name: "DFB-Pokal",                  chip: "DFB-Pokal",    icon: "cup",    fill: "#0b7a43", ink: "#fff",    dur: 120 },
  wmf:    { name: "Fußball-WM der Frauen",      chip: "Frauen-WM",    icon: "ball",   fill: "#f4c400", ink: "#17181c", dur: 120 },
  wmm:    { name: "Fußball-WM der Männer",      chip: "Männer-WM",    icon: "ball",   fill: "#b5121b", ink: "#fff",    dur: 120 },
  emm:    { name: "Fußball-EM der Männer",      chip: "Männer-EM",    icon: "ball",   fill: "#0d6fd6", ink: "#fff",    dur: 120 },
  emf:    { name: "Fußball-EM der Frauen",      chip: "Frauen-EM",    icon: "ball",   fill: "#c2410c", ink: "#fff",    dur: 120 },
  hbm:    { name: "Handball-WM der Männer",     chip: "Handball Männer", icon: "goal", fill: "#6540c9", ink: "#fff",   dur: 100 },
  hbf:    { name: "Handball-WM der Frauen",     chip: "Handball Frauen", icon: "goal", fill: "#19b3a6", ink: "#17181c", dur: 100 },
  eis:    { name: "Eishockey-WM der Herren",    chip: "Eishockey",    icon: "puck",   fill: "#63c5ea", ink: "#17181c", dur: 150 },
  basket: { name: "Basketball-WM",              chip: "Basketball",   icon: "basket", fill: "#f58220", ink: "#17181c", dur: 120 },
  darts:  { name: "PDC Darts-WM",               chip: "Darts",        icon: "board",  fill: "#9c1f63", ink: "#fff",    dur: 210 },
  somm:   { name: "Olympische Sommerspiele",    chip: "Olympia Sommer", icon: "torch", fill: "#d9a300", ink: "#17181c", dur: 180 },
  wint:   { name: "Olympische Winterspiele",    chip: "Olympia Winter", icon: "torch", fill: "#8fb8d8", ink: "#17181c", dur: 180 }
};

SPORT.src = {
  f1:    ["Formula 1, Kalender 2027", "https://corp.formula1.com/2027-calendar-announced-with-10-sprint-events/"],
  sky:   ["Sky Sports, F1-Kalender 2027", "https://www.skysports.com/f1/news/13618431/f1-2027-calendar-race-schedule-highlights-results-sprint-venues-driver-line-ups-regulation-changes-live-sky-sports-coverage"],
  lv:    ["Formula 1 Tickets, Las Vegas", "https://ticketing.formula1.com/las-vegas/"],
  uefa:  ["UEFA, Termine 2026/27", "https://www.uefa.com/uefachampionsleague/news/02a6-20d57cfcd03e-407c22a7f465-1000--2026-27-champions-league-teams-dates-draws-format-final-"],
  uefaL: ["UEFA, Spiele der Ligaphase", "https://de.uefa.com/uefachampionsleague/news/02a8-21767f4e5e55-bd27f9adffd3-1000--champions-league-2026-27-alle-spiele-der-ligaphase/"],
  cl28:  ["Wikipedia, Champions League 2027/28", "https://en.wikipedia.org/wiki/2027%E2%80%9328_UEFA_Champions_League"],
  dfb:   ["DFB, Rahmentermine Pokal", "https://www.dfb.de/maenner/wettbewerbe/dfb-pokal/rahmentermine"],
  dfbVF: ["DFB, Ansetzung Viertelfinale", "https://www.dfb.de/news/viertelfinale-zeitgenau-angesetzt-drei-spiele-im-free-tv/"],
  rtk28: ["DFB, Rahmenterminkalender 2027/28", "https://www.dfb.de/rahmenterminkalender"],
  espn:  ["ESPN, Spielplan der Frauen-WM", "https://www.espn.com/soccer/story/_/id/50752317/2027-fifa-women-world-cup-fixtures-schedule-match"],
  hbw:   ["handball-world, Spielplan der Heim-WM", "https://www.handball-world.news/artikel/noch-50-tage-der-spielplan-der-heim-wm-2027-1166869"],
  hbf:   ["Wikipedia, Handball-WM der Frauen 2027", "https://en.wikipedia.org/wiki/2027_World_Women%27s_Handball_Championship"],
  del:   ["PENNY DEL, Spielplan der Heim-WM", "https://www.penny-del.org/news/detail/heim-wm-spielplan-fuer-wm-2027-in-mannheim-und-duesseldorf-steht"],
  tp:    ["Ticketpiloten, Spielplan Eishockey-WM", "https://www.ticketpiloten.de/eishockey-wm-tickets/"],
  fiba:  ["FIBA, World Cup 2027", "https://www.fiba.basketball/en/events/fiba-basketball-world-cup-2027/draw"],
  pdc:   ["PDC, Session Times 2026/27", "https://www.pdc.tv/wcfaq/session-times"],
  em28:  ["Wikipedia, UEFA Euro 2028", "https://en.wikipedia.org/wiki/UEFA_Euro_2028"],
  la28:  ["Wikipedia, Sommerspiele 2028", "https://en.wikipedia.org/wiki/2028_Summer_Olympics"]
};

/* Turniere mit längerem Rhythmus: erscheinen in der Jahresansicht, solange das Jahr nicht dran ist. */
SPORT.outlook = [
  { c: "emm",  year: 2028, when: "9. Juni bis 9. Juli 2028",       where: "Großbritannien und Irland",
    note: "Die Qualifikation beginnt am 26. März 2027. Deutschlands Gruppe entscheidet sich im März mit dem Viertelfinale der Nations League gegen Belgien." },
  { c: "somm", year: 2028, when: "14. bis 30. Juli 2028",          where: "Los Angeles" },
  { c: "emf",  year: 2029, when: "2029, Termin noch offen",        where: "Deutschland" },
  { c: "wint", year: 2030, when: "1. bis 17. Februar 2030",        where: "Französische Alpen" },
  { c: "wmm",  year: 2030, when: "8. Juni bis 21. Juli 2030",      where: "Marokko, Portugal und Spanien" }
];
