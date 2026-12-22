{
  const $ = (s, r = document) => r.querySelector(s);
  const S = window.SPORT, YEARS = Object.keys(S.years).map(Number).sort();
  const MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], WDL = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const M3 = m => MON[m].length < 5 ? MON[m] : MON[m].slice(0, 3);

  /* ---------- Datum (nur lokale Zeit, nie toISOString) ---------- */
  const p2 = n => String(n).padStart(2, "0");
  const D = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const iso = d => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const diff = (a, b) => Math.round((D(b) - D(a)) / 864e5);
  const today = () => iso(new Date());

  /* ---------- Daten ---------- */
  const ALL = YEARS.flatMap(y => S.years[y].events.map(e => ({ ...e, e: e.e || e.s, y }))).sort((a, b) => a.s < b.s ? -1 : a.s > b.s ? 1 : (b.span || 0) - (a.span || 0));
  const byId = Object.fromEntries(ALL.map(e => [e.id, e]));
  const comp = e => S.comps[e.c];
  const col = c => `--f:${S.comps[c].fill};--i:${S.comps[c].ink}`;
  const ic = (n, a = "") => `<svg viewBox="0 0 24 24" aria-hidden="true" ${a}><use href="#i-${n}"/></svg>`;

  /* Bundesweite Feiertage, aus dem Osterdatum berechnet: gilt für jedes Jahr */
  const holidays = {};
  for (const y of YEARS) {
    const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, q = h + l - 7 * m + 114;
    const o = new Date(y, (q / 31 | 0) - 1, q % 31 + 1), set = (d, n) => holidays[iso(d)] = n;
    set(new Date(y, 0, 1), "Neujahr"); set(plus(o, -2), "Karfreitag"); set(plus(o, 1), "Ostermontag"); set(new Date(y, 4, 1), "Tag der Arbeit");
    set(plus(o, 39), "Christi Himmelfahrt"); set(plus(o, 50), "Pfingstmontag"); set(new Date(y, 9, 3), "Tag der Einheit"); set(new Date(y, 11, 25), "1. Weihnachtstag"); set(new Date(y, 11, 26), "2. Weihnachtstag");
  }

  /* ---------- Zustand ---------- */
  const KEY = "sportkalender-1";
  let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const now = new Date();
  const clampY = y => Math.min(Math.max(y, YEARS[0]), YEARS.at(-1));
  const st = {
    view: "monat", y: clampY(now.getFullYear()),
    m: now.getFullYear() < YEARS[0] ? 0 : now.getFullYear() > YEARS.at(-1) ? 11 : now.getMonth(),
    day: null, comps: new Set((mem.comps || []).filter(c => S.comps[c])), de: !!mem.de, hi: !!mem.hi, past: false
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ comps: [...st.comps], de: st.de, hi: st.hi })); } catch {} };
  const show = e => (!st.comps.size || st.comps.has(e.c)) && (!st.de || e.de);
  const inRange = (e, a, b) => e.s <= b && e.e >= a;

  /* ---------- Texte ---------- */
  const dm = s => { const d = D(s); return d.getDate() + ". " + MON[d.getMonth()]; };
  const range = (e, wd = true) => {
    const a = D(e.s), b = D(e.e);
    if (e.s === e.e) return (wd ? WDL[a.getDay()] + ", " : "") + dm(e.s) + " " + a.getFullYear();
    const same = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
    return a.getDate() + "." + (same ? "" : " " + MON[a.getMonth()] + (a.getFullYear() !== b.getFullYear() ? " " + a.getFullYear() : "")) + " bis " + dm(e.e) + " " + b.getFullYear();
  };
  const times = e => {
    if (e.ses) { const t = [...new Set(e.ses.map(x => x[1]))]; return e.s === e.e || t.length === 1 ? t.join(" und ") + " Uhr" : "mehrere Anstoßzeiten"; }
    return e.tbd ? "Uhrzeit offen" : "";
  };
  const full = e => e.span || e.c === "f1" ? e.t : comp(e).name + ": " + e.t;
  const dt = e => {
    const a = D(e.s), b = D(e.e);
    const d = e.s === e.e ? a.getDate() + "." + (a.getMonth() + 1) + "." : a.getMonth() === b.getMonth() ? a.getDate() + ".–" + b.getDate() + "." : a.getDate() + "." + (a.getMonth() + 1) + ".";
    const w = e.s === e.e ? WD[a.getDay()] : a.getMonth() === b.getMonth() ? WD[a.getDay()] + "–" + WD[b.getDay()] : "bis " + b.getDate() + "." + (b.getMonth() + 1) + ".";
    return `<span class="dt">${d}<small>${w}</small></span>`;
  };
  const row = (e, icon = true) => {
    const own = e.span || e.c === "f1" || !icon, match = e.t.includes(" – ");
    const sub = [!own && match ? comp(e).chip : "", e.sprint ? "mit Sprint" : "", times(e), e.v].filter(Boolean);
    return `<li><button class="row${e.e < today() ? " past" : ""}" data-ev="${e.id}" style="${col(e.c)}">${dt(e)}${icon ? `<span class="ico">${ic(comp(e).icon)}</span>` : ""}<span><b>${own || match ? e.t : comp(e).chip + ": " + e.t}</b><span class="s">${sub.join(", ")}</span></span></button></li>`;
  };

  /* ---------- Kopf ---------- */
  function hero() {
    const t = today();
    const soon = ALL.filter(e => !e.draw && e.e >= t && show(e) && (!e.span || e.s >= t)).sort((a, b) => (a.s < t ? t : a.s) < (b.s < t ? t : b.s) ? -1 : 1);
    const e = soon[0];
    if (!e) { $("#next").innerHTML = `<div class="plate"><span class="w">Keine weiteren Termine</span><span class="m">Für diese Auswahl ist nichts mehr eingetragen.</span></div>`; return; }
    const n = diff(t, e.s), live = n <= 0;
    const big = live ? (e.s === e.e ? "Heute" : "Läuft") : n === 1 ? "Morgen" : `${n}<small>Tage</small>`;
    const time = e.ses && e.s === e.e ? ", " + times(e) : "";
    const d = D(e.s);
    $("#next").innerHTML = `<button class="plate" data-ev="${e.id}"><span class="n">${big}</span><span class="w">${full(e)}</span><span class="m">${e.s === e.e ? WDL[d.getDay()] + ", " + dm(e.s) : range(e)}${time}</span></button>`;
  }
  function chrome() {
    $("#years").innerHTML = YEARS.map(y => `<button data-year="${y}" aria-pressed="${y === st.y}">${y}</button>`).join("");
    const used = Object.keys(S.comps).filter(c => S.years[st.y].events.some(e => e.c === c) || st.comps.has(c));
    const old = $("#chips").scrollLeft;
    $("#chips").innerHTML = `<button class="x" data-all aria-pressed="${!st.comps.size && !st.de}">Alle</button><button class="x" data-de aria-pressed="${st.de}">Deutsche Teams</button>` +
      used.map(c => `<button data-comp="${c}" style="${col(c)}" aria-pressed="${st.comps.has(c)}">${ic(S.comps[c].icon)}${S.comps[c].chip}</button>`).join("");
    $("#chips").scrollLeft = old;
    for (const a of document.querySelectorAll("#tabs a")) {
      a.href = "#" + hash(a.dataset.v);
      a.dataset.v === st.view ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    }
    $("#checked").textContent = S.years[st.y].checked;
    document.title = "Sportkalender " + st.y;
  }

  /* ---------- Monat ---------- */
  function month() {
    const first = new Date(st.y, st.m, 1), last = new Date(st.y, st.m + 1, 0), a = iso(first), b = iso(last), t = today();
    const evs = ALL.filter(show);
    let html = "";
    for (let mo = plus(first, -((first.getDay() + 6) % 7)); mo <= last; mo = plus(mo, 7)) {
      const ds = [...Array(7)].map((_, i) => iso(plus(mo, i))), lanes = [];
      const bars = evs.filter(e => inRange(e, ds[0], ds[6]))
        .sort((x, y) => (y.span || 0) - (x.span || 0) || (x.s < y.s ? -1 : x.s > y.s ? 1 : y.e < x.e ? -1 : 1))
        .map(e => {
          const i = Math.max(0, diff(ds[0], e.s)), j = Math.min(6, diff(ds[0], e.e));
          let l = lanes.findIndex(x => x.every(([p, q]) => j < p || i > q)); if (l < 0) l = lanes.push([]) - 1;
          lanes[l].push([i, j]);
          return `<div class="ev${e.span ? " span" : ""}${e.draw ? " draw" : ""}${e.s < ds[0] ? " l" : ""}${e.e > ds[6] ? " r" : ""}" aria-hidden="true" style="${col(e.c)};grid-column:${i + 1}/${j + 2};grid-row:${l + 2}">${e.k}</div>`;
        }).join("");
      const days = ds.map((d, i) => {
        const n = evs.filter(e => inRange(e, d, d)), o = D(d), h = holidays[d];
        const cls = ["day", i > 4 && "we", (d < a || d > b) && "off", d === t && "today", h && "hol"].filter(Boolean).join(" ");
        const lab = `${WDL[o.getDay()]}, ${dm(d)}${h ? ", " + h : ""}: ${n.length ? n.map(full).join("; ") : "keine Termine"}`;
        return `<button class="${cls}" data-day="${d}" style="grid-column:${i + 1}" aria-pressed="${d === st.day}" aria-label="${lab}"><b>${o.getDate()}</b>${h ? `<i>${h}</i>` : ""}</button>`;
      }).join("");
      html += `<div class="week" style="grid-template-rows:28px repeat(${Math.max(1, lanes.length)},auto)">${days}${bars}</div>`;
    }
    const list = st.day ? evs.filter(e => inRange(e, st.day, st.day)) : evs.filter(e => inRange(e, a, b));
    const hol = st.day ? [st.day].filter(d => holidays[d]) : Object.keys(holidays).filter(d => d >= a && d <= b).sort();
    const here = t.slice(0, 7) === a.slice(0, 7), inYears = YEARS.includes(now.getFullYear());
    return `<div class="month"><div>
      <div class="mhead"><h2>${MON[st.m]} ${st.y}</h2>${inYears && !here ? `<button class="tb" data-today>Heute</button>` : ""}
        <button class="ib" data-step="-1" aria-label="Voriger Monat">${ic("prev")}</button><button class="ib" data-step="1" aria-label="Nächster Monat">${ic("next")}</button></div>
      <div class="months" role="group" aria-label="Monat wählen">${MON.map((n, i) => `<button data-m="${i}" aria-label="${n}" ${i === st.m ? 'aria-current="true"' : ""}>${M3(i)}</button>`).join("")}</div>
      <div class="cal" id="cal"><div class="dow" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 0].map(i => `<span>${WD[i]}</span>`).join("")}</div>${html}</div>
    </div><section class="side" id="side" aria-live="polite">
      <div class="shead"><h3>${st.day ? WDL[D(st.day).getDay()] + ", " + dm(st.day) : "Alles im " + MON[st.m]}</h3>${st.day ? `<button class="lnk" data-clear>Ganzer Monat</button>` : ""}</div>
      ${hol.map(d => `<p class="hd">${st.day ? "" : D(d).getDate() + ". " + M3(st.m) + ": "}${holidays[d]}</p>`).join("")}
      ${list.length ? `<ul>${list.map(e => row(e)).join("")}</ul>` : `<p class="empty">Keine Termine${st.comps.size || st.de ? " für diese Auswahl" : ""}.</p>`}
    </section></div>`;
  }

  /* ---------- Liste ---------- */
  const listed = () => ALL.filter(e => e.y === st.y && show(e) && (!st.hi || e.hi));
  function list() {
    const all = listed(), t = today(), old = all.filter(e => e.e < t), vis = st.past ? all : all.filter(e => e.e >= t);
    const g = MON.map((n, i) => [n, vis.filter(e => (e.s < st.y + "-01-01" ? 0 : D(e.s).getMonth()) === i)]).filter(x => x[1].length);
    return `<div class="lhead"><h2>Termine ${st.y}</h2>
      <button class="tb" data-hi aria-pressed="${st.hi}">Nur Höhepunkte</button>
      ${old.length ? `<button class="tb" data-past aria-pressed="${st.past}">Vergangene (${old.length})</button>` : ""}
      ${canSave && all.length ? `<button class="tb ic" data-ics="all">${ic("save")}${all.length} als Kalenderdatei</button>` : ""}</div>
      ${g.length ? `<div class="lists">${g.map(([n, x]) => `<section class="grp"><h3>${n}</h3><ul>${x.map(e => row(e)).join("")}</ul></section>`).join("")}</div>` : `<p class="empty">Keine kommenden Termine für diese Auswahl.</p>`}`;
  }

  /* ---------- Jahr ---------- */
  function year() {
    const Y = S.years[st.y], a = st.y + "-01-01", b = st.y + "-12-31", t = today();
    const evs = ALL.filter(e => inRange(e, a, b) && show(e) && !e.draw);
    const pos = (d, end) => { if (d < a) return 0; if (d > b) return 100; const x = D(d); return (x.getMonth() + (x.getDate() - (end ? 0 : 1)) / new Date(st.y, x.getMonth() + 1, 0).getDate()) / 12 * 100; };
    const cs = Object.keys(S.comps).filter(c => evs.some(e => e.c === c)).sort((x, y) => evs.find(e => e.c === x).s < evs.find(e => e.c === y).s ? -1 : 1);
    const lanes = cs.map(c => {
      const es = evs.filter(e => e.c === c), sp = es.find(e => e.span);
      const bars = es.map(e => { const l = pos(e.s); return `<i class="${e.span ? "span" : ""}" style="left:${l}%;width:${pos(e.e, 1) - l}%"></i>`; }).join("");
      const info = c === "f1" ? es.length + " Rennen" : sp ? range(sp, false).replace(" " + st.y, "") : "";
      return `<button class="lane" data-lane="${c}" style="${col(c)}" aria-label="${S.comps[c].name} in der Liste zeigen"><span>${ic(S.comps[c].icon)}${S.comps[c].name}<em>${info}</em></span><div class="track">${bars}${t >= a && t <= b ? `<i class="now" style="left:${pos(t)}%"></i>` : ""}</div></button>`;
    }).join("");
    const item = (c, h, s) => `<li style="${col(c)}"><span class="ico">${ic(S.comps[c].icon)}</span><div><b>${h}</b>${s.filter(Boolean).map(x => `<span>${x}</span>`).join("")}</div></li>`;
    const out = S.outlook.filter(o => o.year > st.y);
    return `<div class="yr"><h2>Das Jahr ${st.y}</h2><div class="axis" aria-hidden="true">${[..."JFMAMJJASOND"].map(x => `<span>${x}</span>`).join("")}</div>${lanes || `<p class="empty">Keine Termine für diese Auswahl.</p>`}
      <div class="two">${out.length ? `<section class="out"><h3>Nicht in ${st.y}</h3><ul>${out.map(o => item(o.c, S.comps[o.c].name, [o.when + ", " + o.where, o.note])).join("")}</ul></section>` : ""}
      ${Y.open?.length ? `<section class="out"><h3>Noch ohne Termin</h3><ul>${Y.open.map(o => item(o.c, o.t, [o.n])).join("")}</ul></section>` : ""}</div></div>`;
  }

  /* ---------- Detail ---------- */
  const sheet = $("#sheet");
  function detail(e) {
    const kids = e.span ? ALL.filter(x => x.c === e.c && x !== e && !x.draw && x.s >= e.s && x.e <= e.e) : [];
    const day = d => WD[D(d).getDay()] + " " + D(d).getDate() + "." + (D(d).getMonth() + 1) + ".";
    sheet.innerHTML = `<div class="sh" style="${col(e.c)}"><div class="c">${ic(comp(e).icon)}${e.c === "f1" ? "Formel 1, Rennen " + e.round + " von 24" : e.span ? "Turnier" : comp(e).name}</div>
      <h2 id="sheet-t" tabindex="-1">${e.t}</h2><button class="ib" data-close aria-label="Schließen">${ic("x")}</button></div>
      <div class="sb"><p class="when">${range(e)}${e.ses && e.s === e.e && e.ses.length === 1 ? ", " + e.ses[0][1] + " Uhr" : ""}</p>
      ${e.v ? `<p>${e.v}</p>` : ""}${e.tv ? `<p>Live bei ${e.tv}</p>` : ""}${e.n ? `<p>${e.n}</p>` : ""}${e.tbd ? `<p>${e.c === "f1" ? "Die Startzeiten sind" : "Die Uhrzeit ist"} noch nicht veröffentlicht oder noch nicht endgültig.</p>` : ""}
      ${e.plan ? `<ul class="ses">${e.plan.map(x => `<li class="two2"><b>${x[0]}</b><span>${x[1]}</span></li>`).join("")}</ul>` : ""}
      ${e.ses && e.ses.length > 1 ? `<ul class="ses">${e.ses.map(x => `<li><b>${day(x[0])}</b><b>${x[1]}</b><span>${x[2]}</span></li>`).join("")}</ul>` : ""}
      ${kids.length ? `<section class="prog"><h3>Programm</h3><ul>${kids.map(k => row(k, false)).join("")}</ul></section>` : ""}
      ${canSave ? `<button class="go" data-ics="${e.id}">${ic("save")}In meinen Kalender</button>` : ""}
      <p class="srcs">Quelle: ${e.src.map(s => `<a href="${S.src[s][1]}" target="_blank" rel="noopener">${S.src[s][0]}</a>`).join("")}</p></div>`;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0; $("#sheet-t").focus({ preventScroll: true });
  }

  /* ---------- Kalenderdatei ---------- */
  let canSave = !(window.claude && window.claude.use), dl = null;
  if (!canSave) window.claude.use("downloads").then(d => { if (d) { dl = d; canSave = true; render(); if (sheet.open && open) detail(byId[open]); } }).catch(() => {});
  function utc(day, time) { /* deutsche Zeit in UTC, Sommerzeit nach EU-Regel */
    const [y, m, d] = day.split("-").map(Number), [h, i] = time.split(":").map(Number);
    const sun = mo => { const x = new Date(Date.UTC(y, mo + 1, 0)); return Date.UTC(y, mo, x.getUTCDate() - x.getUTCDay(), 1); };
    const w = Date.UTC(y, m - 1, d, h - 1, i);
    return w >= sun(2) && w < sun(9) ? w - 36e5 : w;
  }
  const z = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, "");
  function ics(es) {
    const esc = s => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n"), out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sportkalender//DE", "CALSCALE:GREGORIAN"];
    const push = (id, sum, when, e, desc) => out.push("BEGIN:VEVENT", "UID:" + id + "@sportkalender", "DTSTAMP:" + z(Date.now()), ...when, "SUMMARY:" + esc(sum), ...(e.v ? ["LOCATION:" + esc(e.v)] : []), ...(desc ? ["DESCRIPTION:" + esc(desc)] : []), "TRANSP:TRANSPARENT", "END:VEVENT");
    for (const e of es) {
      const name = e.c === "f1" ? "Formel 1: " + e.t : full(e);
      if (e.ses) e.ses.forEach((x, i) => { const s = utc(x[0], x[1]); push(e.id + "-" + (i + 1), e.ses.length > 1 ? comp(e).name + ": " + (/–|finale|Finale|Platz 3/.test(x[2]) ? x[2] : e.t + ", " + x[2]) : name, ["DTSTART:" + z(s), "DTEND:" + z(s + comp(e).dur * 6e4)], e, e.n); });
      else push(e.id, name, ["DTSTART;VALUE=DATE:" + e.s.replace(/-/g, ""), "DTEND;VALUE=DATE:" + iso(plus(D(e.e), 1)).replace(/-/g, "")], e, [e.n, e.tbd ? "Uhrzeit noch offen." : ""].filter(Boolean).join(" "));
    }
    out.push("END:VCALENDAR");
    const enc = new TextEncoder(); /* Zeilen auf 75 Byte falten */
    return out.map(l => { let r = "", n = 0; for (const ch of l) { const b = enc.encode(ch).length; if (n + b > 74) { r += "\r\n "; n = 1; } r += ch; n += b; } return r; }).join("\r\n") + "\r\n";
  }
  let tt; const toast = m => { clearTimeout(tt); $("#toast").textContent = m; tt = setTimeout(() => $("#toast").textContent = "", 3500); };
  async function exportIcs(id) {
    const es = id === "all" ? listed() : [byId[id]], filename = (id === "all" ? "sportkalender-" + st.y : id) + ".ics", data = ics(es);
    try {
      if (dl) await dl.save({ filename, data: new Blob([data], { type: "text/calendar" }) });
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "text/calendar;charset=utf-8" })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
      if (!sheet.open) toast("Kalenderdatei erstellt");
    } catch { if (!sheet.open) toast("Datei wurde nicht gespeichert"); }
  }

  /* ---------- Adresse und Aufbau ---------- */
  const hash = v => v === "monat" ? st.y + "-" + p2(st.m + 1) : v + "-" + st.y;
  let open = null, pushed = false;
  function render() {
    chrome(); hero();
    const pre = S.years[st.y].preview;
    const sl = $(".months")?.scrollLeft;
    $("#main").innerHTML = (pre ? `<p class="note" style="margin:0 0 14px">${pre}</p>` : "") + { monat: month, liste: list, jahr: year }[st.view]();
    const ms = $(".months"); if (ms) { ms.scrollLeft = sl || 0; const c = $("[aria-current]", ms); if (c.offsetLeft - ms.offsetLeft < ms.scrollLeft || c.offsetLeft - ms.offsetLeft + c.offsetWidth > ms.scrollLeft + ms.clientWidth) ms.scrollLeft = c.offsetLeft - ms.offsetLeft - ms.clientWidth / 2 + 23; }
  }
  function route() {
    const h = location.hash.slice(1);
    if (byId[h]) { open = h; if (!$("#main").innerHTML) render(); detail(byId[h]); return; }
    open = null; pushed = false; if (sheet.open) sheet.close();
    let m = h.match(/^(\d{4})-(\d\d)$/);
    if (m && YEARS.includes(+m[1]) && +m[2] >= 1 && +m[2] <= 12) { if (st.m !== m[2] - 1 || st.y !== +m[1]) st.day = null; st.view = "monat"; st.y = +m[1]; st.m = m[2] - 1; }
    else if ((m = h.match(/^(liste|jahr)-(\d{4})$/)) && YEARS.includes(+m[2])) { st.view = m[1]; st.y = +m[2]; }
    render();
  }
  const go = (v, rep) => { const h = "#" + hash(v); if (location.hash === h) return render(); if (rep) { history.replaceState(null, "", h); route(); } else location.hash = h; };
  const top = () => { const y = $("#bar").offsetTop; const b = $("#hero").offsetHeight; if (scrollY > b) scrollTo(0, Math.min(y, b)); };
  function step(n) { const d = new Date(st.y, st.m + n, 1); if (!YEARS.includes(d.getFullYear())) return; st.y = d.getFullYear(); st.m = d.getMonth(); st.day = null; st.view = "monat"; go("monat", true); }
  function close() { if (pushed) history.back(); else { sheet.close(); open = null; history.replaceState(null, "", "#" + hash(st.view)); } }

  document.addEventListener("click", ev => {
    if (ev.target === sheet) return close();
    const b = ev.target.closest("button,#tabs a"); if (!b) return;
    const d = b.dataset;
    if (d.v) { ev.preventDefault(); st.view = d.v; st.day = null; go(d.v); top(); }
    else if (d.ev) { const was = sheet.open; if (was) history.replaceState(null, "", "#" + d.ev), route(); else { pushed = true; location.hash = d.ev; } }
    else if ("close" in d) close();
    else if (d.ics) exportIcs(d.ics);
    else if (d.year) { st.y = +d.year; st.day = null; go(st.view, true); }
    else if ("all" in d) { st.comps.clear(); st.de = false; save(); render(); }
    else if ("de" in d) { st.de = !st.de; save(); render(); }
    else if (d.comp) { st.comps.has(d.comp) ? st.comps.delete(d.comp) : st.comps.add(d.comp); save(); render(); }
    else if (d.lane) { st.comps = new Set([d.lane]); st.hi = false; save(); st.view = "liste"; go("liste"); top(); }
    else if (d.step) step(+d.step);
    else if (d.m) step(d.m - st.m);
    else if ("today" in d) { const t = new Date(); st.y = t.getFullYear(); st.m = t.getMonth(); st.day = null; go("monat", true); }
    else if (d.day) {
      if (d.day.slice(0, 7) !== st.y + "-" + p2(st.m + 1)) { const x = D(d.day); if (YEARS.includes(x.getFullYear())) { st.y = x.getFullYear(); st.m = x.getMonth(); st.day = null; go("monat", true); } }
      st.day = st.day === d.day ? null : d.day; render(); $(`[data-day="${d.day}"]`)?.focus({ preventScroll: true });
      const s = $("#side"); if (st.day && innerWidth < 960 && s.getBoundingClientRect().top > innerHeight - 190) s.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
    }
    else if ("clear" in d) { st.day = null; render(); }
    else if ("hi" in d) { st.hi = !st.hi; save(); render(); }
    else if ("past" in d) { st.past = !st.past; render(); }
  });
  sheet.addEventListener("cancel", e => { e.preventDefault(); close(); });
  document.addEventListener("keydown", e => { if (sheet.open || st.view !== "monat" || e.altKey || e.ctrlKey || e.metaKey || e.target.closest(".chips")) return; if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
  let tx = 0, ty = 0;
  document.addEventListener("touchstart", e => { tx = e.target.closest("#cal") && e.touches.length === 1 ? e.touches[0].clientX : 0; ty = e.touches[0].clientY; }, { passive: true });
  document.addEventListener("touchend", e => { if (!tx) return; const x = e.changedTouches[0].clientX - tx, y = e.changedTouches[0].clientY - ty; tx = 0; if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) step(x < 0 ? 1 : -1); }, { passive: true });
  addEventListener("hashchange", route);
  let last = today(); document.addEventListener("visibilitychange", () => { if (!document.hidden && last !== today()) { last = today(); render(); } });
  route();
}
