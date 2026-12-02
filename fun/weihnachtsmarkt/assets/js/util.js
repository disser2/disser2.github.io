/* Kölner Weihnachtswelt – Hilfsfunktionen (Zeiten, Daten, Text, DOM, Speicher) */
(function () {
  'use strict';

  const WW = (window.WW = window.WW || {});

  /* ---------- Wochentage ---------- */
  const JS_DAYS = ['so', 'mo', 'di', 'mi', 'do', 'fr', 'sa']; // Index = Date#getDay()
  const ORDER = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];
  const DAY_SHORT = { mo: 'Mo', di: 'Di', mi: 'Mi', do: 'Do', fr: 'Fr', sa: 'Sa', so: 'So' };
  const DAY_LONG = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag' };
  const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const MONTHS_SHORT = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];

  /* ---------- Datum ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const sameDay = (a, b) => dayKey(a) === dayKey(b);
  const minutesOf = (d) => d.getHours() * 60 + d.getMinutes();

  /** "Sa, 5. Dez." */
  function fmtDay(d, { weekday = true, year = false, long = false } = {}) {
    const wd = weekday ? DAY_SHORT[JS_DAYS[d.getDay()]] + ', ' : '';
    const mon = long ? MONTHS[d.getMonth()] : MONTHS_SHORT[d.getMonth()];
    return `${wd}${d.getDate()}. ${mon}${year ? ' ' + d.getFullYear() : ''}`;
  }
  function fmtRange(a, b) {
    if (!b) return `ab ${fmtDay(a, { weekday: false })}`;
    if (sameDay(a, b)) return fmtDay(a, { weekday: true });
    const sameYear = a.getFullYear() === b.getFullYear();
    return `${fmtDay(a, { weekday: false, year: !sameYear })} – ${fmtDay(b, { weekday: false, year: true })}`;
  }
  function relDay(d, today) {
    const diff = Math.round((startOfDay(d) - startOfDay(today)) / 864e5);
    if (diff === 0) return 'heute';
    if (diff === 1) return 'morgen';
    if (diff > 1 && diff < 7) return DAY_LONG[JS_DAYS[d.getDay()]];
    return fmtDay(d);
  }

  /* ---------- Uhrzeiten ---------- */
  function parseTime(t) {
    if (!t) return null;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + (m || 0);
  }
  function fmtTime(min) {
    if (min == null) return '';
    if (min >= 1440) return '24';
    const h = Math.floor(min / 60), m = min % 60;
    return m ? `${h}:${pad(m)}` : `${h}`;
  }
  function parseInterval(s) {
    s = s.trim();
    if (s === '?') return { unknown: true };
    if (s === 'zu' || s === '') return null;
    const [a, b] = s.split('-');
    return { o: parseTime(a), c: b ? parseTime(b) : null };
  }
  function fmtInterval(iv) {
    if (!iv) return 'geschlossen';
    if (iv.unknown) return 'Uhrzeit s. Veranstalter';
    if (iv.c == null) return `ab ${fmtTime(iv.o)} Uhr`;
    if (iv.c >= 1440) return `${fmtTime(iv.o)}–24 Uhr`;
    return `${fmtTime(iv.o)}–${fmtTime(iv.c)} Uhr`;
  }

  /** "so-mi:11-21; do-fr:11-22" -> { so:[{o,c}], ... } ; null = unbekannt */
  function parseHours(str) {
    if (str == null) return null;
    const out = {};
    str.split(';').map((s) => s.trim()).filter(Boolean).forEach((seg) => {
      const idx = seg.indexOf(':');
      const daysPart = seg.slice(0, idx).trim();
      const timePart = seg.slice(idx + 1).trim();
      const ivs = timePart.split('+').map(parseInterval).filter(Boolean);
      expandDays(daysPart).forEach((d) => { out[d] = ivs; });
    });
    return out;
  }
  function expandDays(spec) {
    const res = [];
    spec.split(',').forEach((part) => {
      part = part.trim();
      if (part.includes('-')) {
        const [a, b] = part.split('-');
        let i = ORDER.indexOf(a);
        const j = ORDER.indexOf(b);
        for (let k = 0; k < 7; k++) { res.push(ORDER[i]); if (i === j) break; i = (i + 1) % 7; }
      } else res.push(part);
    });
    return res;
  }

  /* ---------- Markt-Logik ---------- */
  function prepareMarket(m) {
    // Offenes Ende ("2026-11-07..") wird für Filter auf das übliche Saisonende begrenzt,
    // damit solche Märkte nicht fälschlich an den Feiertagen als geöffnet erscheinen.
    m._ranges = (m.dates || []).map((s) => {
      const [a, b] = s.split('..');
      const from = parseDay(a);
      if (s.includes('..') && !b) return { from, to: parseDay(WW.OPEN_END || '2026-12-23'), openEnd: true };
      const to = s.includes('..') ? parseDay(b) : from;
      return { from, to };
    });
    m._closed = new Set(m.closed || []);
    m._hours = parseHours(m.hours);
    m._special = {};
    Object.entries(m.special || {}).forEach(([k, v]) => { m._special[k] = v === 'zu' ? [] : v.split('+').map(parseInterval).filter(Boolean); });
    m._start = m._ranges.length ? m._ranges[0].from : null;
    m._end = m._ranges.length ? m._ranges[m._ranges.length - 1].to : null;
    m._search = normalize([m.name, ...(m.aka || []), m.district, m.address, ...(m.features || [])].join(' '));
    return m;
  }

  function inSeason(m, d) {
    const t = startOfDay(d).getTime();
    return m._ranges.some((r) => t >= r.from.getTime() && (r.to == null || t <= r.to.getTime()));
  }
  /** Öffnungsintervalle an einem Tag: null = nicht geöffnet, [{unknown}] = offen, Zeit unbekannt */
  function intervalsOn(m, d) {
    if (!inSeason(m, d)) return null;
    const key = dayKey(d);
    if (m._closed.has(key)) return null;
    if (m._special[key]) return m._special[key].length ? m._special[key] : null;
    if (!m._hours) return [{ unknown: true }];
    const ivs = m._hours[JS_DAYS[d.getDay()]];
    return ivs && ivs.length ? ivs : null;
  }
  const openOn = (m, d) => !!intervalsOn(m, d);

  function nextOpenDay(m, from, maxDays = 120) {
    for (let i = 0; i < maxDays; i++) {
      const d = addDays(from, i);
      if (openOn(m, d)) return d;
    }
    return null;
  }

  /**
   * Status zum Zeitpunkt now:
   *  open | later | unknown | closed-now | closed-today | upcoming | over
   */
  function statusAt(m, now) {
    const today = startOfDay(now);
    const ivs = intervalsOn(m, today);
    const mins = minutesOf(now);
    if (ivs) {
      if (ivs.some((iv) => iv.unknown)) return { state: 'unknown', text: 'Heute geöffnet', sub: 'Uhrzeit siehe Veranstalter' };
      for (const iv of ivs) {
        const close = iv.c == null ? 1440 : iv.c;
        if (mins < iv.o) return { state: 'later', text: `Öffnet heute um ${fmtTime(iv.o)} Uhr`, sub: fmtInterval(iv), iv };
        if (mins >= iv.o && mins < close) {
          const left = close - mins;
          const sub = iv.c == null ? `ab ${fmtTime(iv.o)} Uhr` : `bis ${fmtTime(iv.c)} Uhr`;
          return { state: 'open', text: 'Jetzt geöffnet', sub, iv, closingSoon: iv.c != null && left <= 45 };
        }
      }
    }
    const next = nextOpenDay(m, addDays(today, 1));
    const seasonOver = !next && m._end && today > m._end;
    const notYet = m._start && today < m._start;
    if (ivs) return { state: 'closed-now', text: 'Für heute geschlossen', sub: next ? `wieder ${relDay(next, today)}` : 'Saison beendet', next };
    if (seasonOver || (!next && !notYet)) return { state: 'over', text: 'Saison beendet', sub: m._end ? `bis ${fmtDay(m._end, { weekday: false })}` : '', next: null };
    if (notYet) {
      const d = next || m._start, rd = relDay(d, today);
      return { state: 'upcoming', text: `Startet ${rd}`, sub: rd === fmtDay(d) ? '' : fmtDay(d), next };
    }
    return { state: 'closed-today', text: 'Heute geschlossen', sub: next ? `wieder ${relDay(next, today)}` : '', next };
  }

  /** Gruppierte Öffnungszeiten-Tabelle: [{days:'Mo – Mi', text:'11–21 Uhr', keys:['mo','di','mi']}] */
  function hoursRows(m) {
    if (!m._hours) return null;
    const textOf = (d) => { const ivs = m._hours[d]; return ivs && ivs.length ? ivs.map(fmtInterval).join(', ') : 'geschlossen'; };
    const texts = ORDER.map(textOf);
    // zyklisch gruppieren, damit z. B. "So – Do" zusammenbleibt
    let start = texts.findIndex((t, i) => t !== texts[(i + 6) % 7]);
    const rows = [];
    if (start < 0) rows.push({ text: texts[0], keys: ORDER.slice() });
    else {
      for (let k = 0; k < 7; k++) {
        const i = (start + k) % 7;
        const last = rows[rows.length - 1];
        if (last && last.text === texts[i]) last.keys.push(ORDER[i]);
        else rows.push({ text: texts[i], keys: [ORDER[i]] });
      }
      rows.sort((a, b) => Math.min(...a.keys.map((d) => ORDER.indexOf(d))) - Math.min(...b.keys.map((d) => ORDER.indexOf(d))));
    }
    rows.forEach((r) => {
      r.days = r.keys.length === 1 ? DAY_SHORT[r.keys[0]]
        : r.keys.length === 2 ? `${DAY_SHORT[r.keys[0]]} + ${DAY_SHORT[r.keys[1]]}`
        : `${DAY_SHORT[r.keys[0]]} – ${DAY_SHORT[r.keys[r.keys.length - 1]]}`;
      if (r.keys.length === 7) r.days = 'täglich';
    });
    // Nur Wochentage zeigen, an denen der Markt überhaupt stattfindet
    const active = activeWeekdays(m);
    return rows.filter((r) => r.keys.some((k) => active.has(k)) || r.text !== 'geschlossen');
  }
  function activeWeekdays(m) {
    const set = new Set();
    m._ranges.forEach((r) => {
      const end = r.to;
      for (let d = r.from, i = 0; d <= end && i < 70; d = addDays(d, 1), i++) set.add(JS_DAYS[d.getDay()]);
    });
    return set;
  }
  function seasonText(m) {
    return m._ranges.map((r) => (r.openEnd ? `ab ${fmtDay(r.from, { weekday: false })} (Ende offen)` : fmtRange(r.from, r.to))).join(' · ');
  }
  function totalDays(m) {
    let n = 0;
    m._ranges.forEach((r) => { if (r.to) n += Math.round((r.to - r.from) / 864e5) + 1; else n = Infinity; });
    return n;
  }

  /* ---------- Text ---------- */
  function normalize(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/ß/g, 'ss').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
      .replace(/[’'`´]/g, '').replace(/[^a-z0-9+]+/g, ' ').trim();
  }
  const euro = (v, { sign = false } = {}) => (sign && v > 0 ? '+' : '') + v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const pct = (v) => (v > 0 ? '+' : '') + Math.round(v).toLocaleString('de-DE') + ' %';

  /* ---------- Entfernung ---------- */
  function distanceKm(a, b) {
    const R = 6371, toRad = (x) => (x * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const fmtKm = (km) => (km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toLocaleString('de-DE', { maximumFractionDigits: km < 10 ? 1 : 0 })} km`);

  /* ---------- Zufall (deterministisch für Illustrationen) ---------- */
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) {
    let a = typeof seed === 'string' ? hash(seed) : seed >>> 0;
    return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- Speicher (robust gegen private Fenster) ---------- */
  const store = {
    get(key, fallback) { try { const v = localStorage.getItem('ww.' + key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem('ww.' + key, JSON.stringify(value)); } catch (e) { /* ignorieren */ } },
  };

  /* ---------- DOM ---------- */
  function el(tag, attrs, ...children) {
    const node = tag === 'svg' ? document.createElementNS('http://www.w3.org/2000/svg', 'svg') : document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') node.setAttribute('class', v);
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v; // nur für eigene, statische SVG-Strings
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else if (k === 'dataset') Object.assign(node.dataset, v);
        else if (k === 'style' && typeof v === 'object') {
          for (const [sk, sv] of Object.entries(v)) {
            if (sk.startsWith('--')) node.style.setProperty(sk, sv);
            else node.style[sk] = sv;
          }
        }
        else node.setAttribute(k, v === true ? '' : v);
      }
    }
    children.flat().forEach((c) => { if (c != null && c !== false) node.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return node;
  }
  const icon = (id, cls) => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', cls || 'ic');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Object.assign(WW, {
    JS_DAYS, ORDER, DAY_SHORT, DAY_LONG, MONTHS, MONTHS_SHORT,
    dayKey, parseDay, addDays, startOfDay, sameDay, fmtDay, fmtRange, relDay, fmtTime, fmtInterval,
    parseHours, prepareMarket, inSeason, intervalsOn, openOn, nextOpenDay, statusAt, hoursRows, seasonText, totalDays,
    normalize, euro, pct, distanceKm, fmtKm, hash, rng, store, el, icon, debounce, reducedMotion,
  });
})();
