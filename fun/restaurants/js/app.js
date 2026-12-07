// Wat esse mer? – App-Logik (Vanilla JS, kein Build-Schritt).

import {
  esc, fold, slug, fmtRating, hue, DAYS, DAY_LONG, todayKey,
  weightedPick, haptic, prefersReducedMotion,
} from './util.js';
import { loadData, LocalStore, normalizeEntry, toJSONText, DATA_URL } from './data.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const icon = (name, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const toggle = (set, v) => (set.has(v) ? set.delete(v) : set.add(v));

/* ==========================================================================
   Zustand
   ========================================================================== */

const store = new LocalStore();
const db = {
  config: { kuechen: {}, arten: {}, merkmale: {} },
  base: [],      // Stand aus dem Repo
  all: [],       // Repo + lokale Änderungen
  byId: new Map(),
  results: [],
};

const freshFilters = () => ({
  q: '', tokens: [], status: 'alle',
  arten: new Set(), kuechen: new Set(),
  minRating: 0, veedel: new Set(), merkmale: new Set(),
});
const state = { ...freshFilters(), sort: 'bewertung' };

const recent = [];           // zuletzt vorgeschlagene IDs (keine Wiederholungen)
let detailId = null;
let suggestionId = null;

/* ==========================================================================
   Ableitungen
   ========================================================================== */

const kInfo = (k) => db.config.kuechen[k] || {};
const aInfo = (a) => db.config.arten[a] || {};
const mInfo = (m) => db.config.merkmale[m] || {};

const emojiOf = (e) => kInfo(e.kueche).emoji || aInfo(e.art[0]).emoji || '🍽️';
const hueOf = (e) => hue(e.kueche || e.art[0]);
const isRestTodayOff = (e) => e.ruhetage.includes(todayKey());
/** Schlüssel für den Veedel-Filter: außerhalb Kölns die Stadt, sonst alle Veedel. */
const placeKeys = (e) => (e.stadt !== 'Köln' ? [e.stadt] : e.veedel);
/** Bei mehreren Filialen das Veedel, das gerade im Filter gewählt ist. */
const activeVeedel = (e) => e.veedel.find((v) => state.veedel.has(v));

/** Veedel (+ Stadt außerhalb Kölns). Kurzform bei Filialen: „Südstadt +2“. */
function placeLabel(e, short = false) {
  let v = e.veedel;
  if (short && v.length > 1) v = [`${activeVeedel(e) || v[0]} +${v.length - 1}`];
  return [...v, e.stadt !== 'Köln' ? e.stadt : ''].filter(Boolean).join(', ');
}

function subLine(e, short = true) {
  const extraArt = e.art.filter((a) => a !== 'Restaurant').join(' & ');
  return [e.kueche || e.art.join(' & '), e.kueche ? extraArt : '', placeLabel(e, short)]
    .filter(Boolean)
    .join(' · ');
}
const metaLine = (e) => [subLine(e), e.preis].filter(Boolean).join(' · ');

const mapsSearch = (parts) =>
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(parts.filter(Boolean).join(', '));
const addressUrl = (e, adresse) => mapsSearch([e.name, adresse, e.stadt]);

/** Karte: mit genau einer Adresse direkt dorthin, sonst Suche nach Name (+ Veedel). */
function mapsUrl(e) {
  if (e.adresse.length === 1) return addressUrl(e, e.adresse[0]);
  const art = e.art.includes('Restaurant') ? '' : e.art[0];
  const name = art && !fold(e.name).includes(fold(art)) ? `${e.name} ${art}` : e.name;
  const veedel = activeVeedel(e) || (e.veedel.length === 1 ? e.veedel[0] : '');
  return mapsSearch([name, veedel, e.stadt]);
}

function safeUrl(u) {
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  return /^[\w-]+(\.[\w-]+)+/.test(u) ? 'https://' + u : '';
}
const prettyUrl = (u) => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

function indexEntries() {
  db.byId = new Map(db.all.map((e) => [e.id, e]));
  for (const e of db.all) {
    const k = kInfo(e.kueche);
    e._group = k.gruppe || '';
    e._hay = fold([
      e.name, e.kueche, e._group, k.suchbegriffe,
      ...e.art, ...e.art.map((a) => aInfo(a).suchbegriffe),
      ...e.veedel, ...e.adresse, e.stadt, ...e.merkmale, e.notiz, e.preis,
      e.status === 'neu' ? 'neu todo probieren' : 'bekannt',
    ].filter(Boolean).join(' '));
  }
}

/* ==========================================================================
   Filtern & Sortieren
   ========================================================================== */

function kuecheMatch(e) {
  for (const key of state.kuechen) {
    const v = key.slice(2);
    if (key[0] === 'g' ? e._group === v || e.kueche === v : e.kueche === v) return true;
  }
  return false;
}

/** skip: Facette, die beim Zählen ignoriert wird (für Chip-Zahlen). */
function matches(e, skip) {
  if (e.geschlossen) return false;
  if (skip !== 'status' && state.status !== 'alle' && e.status !== state.status) return false;
  if (skip !== 'art' && state.arten.size && !e.art.some((a) => state.arten.has(a))) return false;
  if (skip !== 'kueche' && state.kuechen.size && !kuecheMatch(e)) return false;
  if (skip !== 'rating' && state.minRating && !(e.bewertung >= state.minRating)) return false;
  if (skip !== 'veedel' && state.veedel.size && !placeKeys(e).some((v) => state.veedel.has(v))) return false;
  if (skip !== 'merkmale' && state.merkmale.size && ![...state.merkmale].every((m) => e.merkmale.includes(m))) return false;
  if (state.tokens.length && !state.tokens.every((t) => e._hay.includes(t))) return false;
  return true;
}
const pool = (skip) => db.all.filter((e) => matches(e, skip));

function countBy(entries, keysOf) {
  const m = new Map();
  for (const e of entries) for (const k of keysOf(e)) m.set(k, (m.get(k) || 0) + 1);
  return m;
}

/** Erst die Reihenfolge aus der Konfiguration, dann Unbekanntes nach Häufigkeit. */
function orderedKeys(configKeys, counts, extra = []) {
  const rest = [...new Set([...counts.keys(), ...extra])]
    .filter((k) => !configKeys.includes(k))
    .sort((a, b) => (counts.get(b) || 0) - (counts.get(a) || 0) || a.localeCompare(b, 'de'));
  return [...configKeys, ...rest];
}

function sortResults(arr) {
  const byName = (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
  const score = (e) => e.bewertung ?? (e.status === 'neu' ? -0.5 : -1);
  const cmp = state.sort === 'name' ? byName : (a, b) => score(b) - score(a) || byName(a, b);
  if (state.tokens.length) {
    const q = fold(state.q.trim());
    const rel = (e) => {
      const n = fold(e.name);
      return n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2;
    };
    arr.sort((a, b) => rel(a) - rel(b) || cmp(a, b));
  } else {
    arr.sort(cmp);
  }
  return arr;
}

/* ==========================================================================
   Rendering
   ========================================================================== */

function chipHTML({ label, emoji, count, pressed, attrs = '', fk, cls = '' }) {
  return `<button type="button" class="chip ${cls}" aria-pressed="${pressed}" ${attrs} data-fk="${esc(fk)}">`
    + (emoji ? `<span class="chip__emoji" aria-hidden="true">${emoji}</span>` : '')
    + `<span>${esc(label)}</span>`
    + (count != null ? `<span class="chip__count">${count}</span>` : '')
    + '</button>';
}

const ratingPill = (r) =>
  `<span class="rating${r >= 5 ? ' rating--top' : ''}" aria-label="${fmtRating(r)} von 5 Sternen">${icon('star')}${fmtRating(r)}</span>`;
const neuBadge = (label = 'Neu') => `<span class="badge-neu">${icon('sparkle')}${label}</span>`;

function sideBadge(e) {
  if (e.status === 'neu') return neuBadge();
  if (e.bewertung != null) return ratingPill(e.bewertung);
  return '';
}

function tagsHTML(e, cls = '') {
  const tags = [];
  if (isRestTodayOff(e)) tags.push(`<span class="tag tag--warn ${cls}">${icon('clock', 'i--sm')}Heute Ruhetag</span>`);
  for (const m of e.merkmale) {
    const em = mInfo(m).emoji;
    tags.push(`<span class="tag ${cls}">${em ? `<span aria-hidden="true">${em}</span>` : ''}${esc(m)}</span>`);
  }
  return tags.join('');
}

function cardHTML(e, i) {
  const tags = tagsHTML(e);
  const delay = i < 14 ? `;--d:${i * 22}ms` : '';
  return `<button type="button" class="card" data-id="${esc(e.id)}" style="--h:${hueOf(e)}${delay}">
    <span class="tile" aria-hidden="true">${emojiOf(e)}</span>
    <span class="card__body">
      <span class="card__name"><span class="card__name-text">${esc(e.name)}</span>${e._local ? '<span class="local-dot" title="Auf diesem Gerät geändert"></span>' : ''}</span>
      <span class="card__meta">${esc(metaLine(e))}</span>
      ${tags ? `<span class="card__tags">${tags}</span>` : ''}
    </span>
    <span class="card__side">${sideBadge(e)}</span>
  </button>`;
}

function renderStatus() {
  const p = pool('status');
  const counts = {
    alle: p.length,
    neu: p.filter((e) => e.status === 'neu').length,
    bekannt: p.filter((e) => e.status === 'bekannt').length,
  };
  const seg = $('#status-seg');
  seg.style.setProperty('--i', ['neu', 'bekannt', 'alle'].indexOf(state.status));
  for (const b of $$('[data-status]', seg)) {
    b.setAttribute('aria-checked', String(b.dataset.status === state.status));
    b.querySelector('.seg__count').textContent = counts[b.dataset.status];
  }
}

function renderArten() {
  const p = pool('art');
  const counts = countBy(p, (e) => e.art);
  const keys = orderedKeys(Object.keys(db.config.arten), counts, [...state.arten]);
  const chips = [chipHTML({ label: 'Alles', count: p.length, pressed: !state.arten.size, attrs: 'data-art=""', fk: 'art:' })];
  for (const a of keys) {
    const n = counts.get(a) || 0;
    if (!n && !state.arten.has(a)) continue;
    chips.push(chipHTML({
      label: a, emoji: aInfo(a).emoji, count: n, pressed: state.arten.has(a),
      attrs: `data-art="${esc(a)}"`, fk: `art:${a}`,
    }));
  }
  $('#art-row').innerHTML = chips.join('');
}

function renderKuechen() {
  const row = $('#kueche-row');
  const p = pool('kueche');
  const leaf = countBy(p, (e) => (e.kueche ? [e.kueche] : []));
  const grp = countBy(p, (e) => (e._group ? [e._group] : []));
  if (!leaf.size && !state.kuechen.size) { row.innerHTML = ''; return; }

  const groups = [...new Set(Object.values(db.config.kuechen).map((k) => k.gruppe).filter(Boolean))];
  const chips = [chipHTML({ label: 'Alle Küchen', pressed: !state.kuechen.size, attrs: 'data-k=""', fk: 'k:' })];
  for (const g of groups) {
    const n = (grp.get(g) || 0) + (leaf.get(g) || 0);
    const key = `g:${g}`;
    if (!n && !state.kuechen.has(key)) continue;
    chips.push(chipHTML({ label: g, count: n, pressed: state.kuechen.has(key), attrs: `data-k="${esc(key)}"`, fk: key, cls: 'chip--group' }));
  }
  const leaves = [...new Set([...leaf.keys(), ...[...state.kuechen].filter((k) => k[0] === 'k').map((k) => k.slice(2))])]
    .filter((k) => !groups.includes(k))
    .sort((a, b) => (leaf.get(b) || 0) - (leaf.get(a) || 0) || a.localeCompare(b, 'de'));
  for (const k of leaves) {
    const key = `k:${k}`;
    chips.push(chipHTML({
      label: k, emoji: kInfo(k).emoji, count: leaf.get(k) || 0, pressed: state.kuechen.has(key),
      attrs: `data-k="${esc(key)}"`, fk: key,
    }));
  }
  row.innerHTML = chips.join('');
}

function sheetFilterCount() {
  return (state.minRating ? 1 : 0) + state.veedel.size + state.merkmale.size;
}

function renderToolbar(results) {
  const n = results.length;
  $('#result-count').innerHTML = `<strong>${n}</strong> ${n === 1 ? 'Lokal' : 'Lokale'}`;
  $('#sort').value = state.sort;
  const badge = $('#filter-badge');
  const c = sheetFilterCount();
  badge.hidden = !c;
  badge.textContent = c;

  const pills = [];
  const pill = (label, key) =>
    `<button type="button" class="pill-x" data-remove="${esc(key)}" aria-label="Filter ${esc(label)} entfernen">${esc(label)}${icon('x')}</button>`;
  if (state.minRating) pills.push(pill(`★ ab ${fmtRating(state.minRating)}`, 'rating'));
  for (const v of state.veedel) pills.push(pill(v, `veedel:${v}`));
  for (const m of state.merkmale) pills.push(pill(`${mInfo(m).emoji || ''} ${m}`.trim(), `merkmal:${m}`));
  $('#active-filters').innerHTML = pills.join('');
}

function emptyHTML() {
  const q = state.q.trim();
  return `<div class="empty">
    <div class="empty__emoji" aria-hidden="true">🍽️</div>
    <p class="empty__title">Nichts gefunden</p>
    <p>${q ? `Keine Treffer für „${esc(q)}“.` : 'Für diese Kombination gibt es (noch) kein Lokal.'}</p>
    <div class="btn-row">
      <button type="button" class="btn btn--sm btn--ghost" data-action="reset-all">Filter zurücksetzen</button>
      ${q ? `<button type="button" class="btn btn--sm" data-action="add-from-search">${icon('plus', 'i--sm')}„${esc(q)}“ anlegen</button>` : ''}
    </div>
  </div>`;
}

function renderList(results) {
  const list = $('#list');
  list.removeAttribute('aria-busy');
  if (!results.length) { list.innerHTML = emptyHTML(); return; }

  if (state.sort === 'kueche' && !state.tokens.length) {
    const groups = new Map();
    for (const e of results) {
      const key = e.kueche || e.art[0];
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    const order = [...Object.keys(db.config.kuechen), ...Object.keys(db.config.arten)];
    const rank = (k) => (order.includes(k) ? order.indexOf(k) : 999);
    const keys = [...groups.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'de'));
    let i = 0;
    list.innerHTML = keys.map((k) => {
      const items = groups.get(k);
      const em = kInfo(k).emoji || aInfo(k).emoji || '';
      return `<h2 class="section-title"><span class="section-title__emoji" aria-hidden="true">${em}</span>${esc(k)} <span class="section-title__count">${items.length}</span></h2>`
        + items.map((e) => cardHTML(e, i++)).join('');
    }).join('');
  } else {
    list.innerHTML = results.map(cardHTML).join('');
  }
}

function renderFab(results) {
  const fab = $('#btn-suggest');
  fab.disabled = !results.length;
  $('#fab-count').textContent = results.length;
  fab.setAttribute('aria-label', `Zufälligen Vorschlag aus ${results.length} Lokalen ziehen`);
}

function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'Guten Morgen';
  if (h >= 11 && h < 14) return 'Mahlzeit';
  if (h >= 14 && h < 18) return 'Kaffeezeit';
  if (h >= 18 && h < 23) return 'Guten Abend';
  return 'Späte Stunde';
}

function render() {
  const fk = document.activeElement?.dataset?.fk;

  const results = sortResults(db.all.filter((e) => matches(e)));
  db.results = results;

  $('#eyebrow').textContent = `${greeting()} · ${db.all.filter((e) => !e.geschlossen).length} Lokale in Köln`;
  renderStatus();
  renderArten();
  renderKuechen();
  renderToolbar(results);
  renderList(results);
  renderFab(results);
  if ($('#sheet-filter').open) renderFilterSheet();

  if (fk) document.querySelector(`[data-fk="${CSS.escape(fk)}"]`)?.focus({ preventScroll: true });
}

function rebuild() {
  db.all = store.apply(db.base);
  indexEntries();
  render();
}

/* ==========================================================================
   Sheets (Dialoge) – Stapel, Zurück-Taste, Wischen zum Schließen
   ========================================================================== */

const sheets = [];
let ignorePop = 0;

function openSheet(dlg) {
  clearTimeout(dlg._closeTimer);
  dlg.classList.remove('closing');
  dlg.style.transform = '';
  dlg.style.transition = '';
  if (!dlg.open) dlg.showModal();
  if (!sheets.includes(dlg)) {
    sheets.push(dlg);
    history.pushState({ sheet: true }, '');
  }
  document.documentElement.classList.add('sheet-open');
}

function finishClose(dlg) {
  dlg.close();
  dlg.classList.remove('closing');
  dlg.style.transform = '';
  dlg.style.transition = '';
  if (!sheets.length) document.documentElement.classList.remove('sheet-open');
}

function animateClose(dlg) {
  if (prefersReducedMotion()) { finishClose(dlg); return; }
  dlg.style.transition = '';
  dlg.style.transform = '';
  dlg.classList.add('closing');
  dlg._closeTimer = setTimeout(() => finishClose(dlg), 240);
}

function closeSheets(list) {
  const open = list.filter((d) => sheets.includes(d));
  if (!open.length) return;
  for (const d of open) {
    sheets.splice(sheets.indexOf(d), 1);
    animateClose(d);
  }
  ignorePop++;
  history.go(-open.length);
}
const closeSheet = (dlg) => closeSheets([dlg]);

/** Ein Sheet durch ein anderes ersetzen, ohne den Verlauf zu verändern. */
function swapSheet(from, to) {
  const i = sheets.indexOf(from);
  if (i === -1) { openSheet(to); return; }
  sheets[i] = to;
  animateClose(from);
  clearTimeout(to._closeTimer);
  to.classList.remove('closing');
  if (!to.open) to.showModal();
}

window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop--; return; }
  const top = sheets.pop();
  if (top) animateClose(top);
});

function setupSheet(dlg) {
  dlg.addEventListener('cancel', (ev) => { ev.preventDefault(); closeSheet(dlg); });
  dlg.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-close]')) { closeSheet(dlg); return; }
    if (ev.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    const inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
    if (!inside) closeSheet(dlg);
  });

  // Nach unten wischen (Griff oder Kopfzeile) schließt das Sheet.
  let startY = 0, dy = 0, t0 = 0, dragging = false;
  const down = (ev) => {
    if (window.matchMedia('(min-width: 720px)').matches) return;
    if (ev.target.closest('button, a, input, select, textarea')) return;
    dragging = true; startY = ev.clientY; dy = 0; t0 = performance.now();
    dlg.style.transition = 'none';
    ev.currentTarget.setPointerCapture(ev.pointerId);
  };
  const move = (ev) => {
    if (!dragging) return;
    dy = Math.max(0, ev.clientY - startY);
    dlg.style.transform = `translateY(${dy}px)`;
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    const velocity = dy / Math.max(1, performance.now() - t0);
    if (dy > 110 || (dy > 30 && velocity > 0.6)) {
      closeSheet(dlg);
    } else {
      dlg.style.transition = 'transform 0.3s var(--ease-out)';
      dlg.style.transform = '';
    }
  };
  for (const g of $$('[data-grip], .sheet__header', dlg)) {
    g.addEventListener('pointerdown', down);
    g.addEventListener('pointermove', move);
    g.addEventListener('pointerup', up);
    g.addEventListener('pointercancel', up);
  }
}

/* ==========================================================================
   Toast
   ========================================================================== */

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  try {
    if (t.matches(':popover-open')) t.hidePopover();
    t.showPopover();
  } catch { /* ältere Browser: normales fixed-Element */ }
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('show')));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => { try { t.hidePopover(); } catch { /* egal */ } }, 300);
  }, 2400);
}

/* ==========================================================================
   Vorschlag
   ========================================================================== */

function weightOf(e) {
  if (e.status === 'neu') return 2.4;
  if (e.bewertung == null) return 1.2;
  return Math.pow(e.bewertung / 5, 3) * 4; // 5★ ≈ 4, 4★ ≈ 2, 3★ ≈ 0,9
}

function contextLabel(n) {
  const parts = [`Aus ${n} ${n === 1 ? 'Lokal' : 'Lokalen'}`];
  if (state.status === 'neu') parts.push('Neu');
  if (state.status === 'bekannt') parts.push('Bekannt');
  parts.push(...state.arten, ...[...state.kuechen].map((k) => k.slice(2)));
  if (state.minRating) parts.push(`★ ab ${fmtRating(state.minRating)}`);
  parts.push(...state.veedel, ...state.merkmale);
  if (state.q.trim()) parts.push(`„${state.q.trim()}“`);
  return parts.join(' · ');
}

let spinTimer, tileTimer;

function suggest() {
  const candidatesAll = db.results;
  if (!candidatesAll.length) return;

  const fab = $('#btn-suggest');
  fab.classList.remove('is-rolling');
  void fab.offsetWidth;
  fab.classList.add('is-rolling');

  const today = todayKey();
  let cands = candidatesAll.filter((e) => !e.ruhetage.includes(today));
  if (!cands.length) cands = candidatesAll;
  const avoidN = Math.min(5, cands.length - 1);
  const avoid = new Set(avoidN > 0 ? recent.slice(-avoidN) : []);
  let fresh = cands.filter((e) => !avoid.has(e.id));
  if (!fresh.length) fresh = cands;

  const pick = weightedPick(fresh, weightOf);
  recent.push(pick.id);
  if (recent.length > 30) recent.shift();
  suggestionId = pick.id;

  $('#sg-context').textContent = contextLabel(candidatesAll.length);
  const sheet = $('#sheet-suggest');
  if (!sheet.open || !sheets.includes(sheet)) openSheet(sheet);
  spin(pick, candidatesAll);
}

function spin(pick, poolList) {
  const card = $('#sg-card');
  const strip = $('#sg-reel .reel__strip');
  const tile = $('#sg-tile');
  clearTimeout(spinTimer);
  clearInterval(tileTimer);
  card.classList.remove('landed');

  const others = poolList.filter((e) => e.id !== pick.id);
  if (prefersReducedMotion() || !others.length) { land(pick); return; }

  const items = Array.from({ length: 16 }, () => others[Math.floor(Math.random() * others.length)]);
  items.push(pick);
  strip.innerHTML = items.map((e) => `<div class="reel__item">${esc(e.name)}</div>`).join('');
  card.classList.add('is-spinning');
  $('#sg-again').disabled = true;

  strip.style.transition = 'none';
  strip.style.transform = 'translateY(0)';
  const h = strip.firstElementChild.offsetHeight || 44;
  void strip.offsetHeight;
  const dur = 1250;
  strip.style.transition = `transform ${dur}ms cubic-bezier(.12,.82,.2,1)`;
  strip.style.transform = `translateY(${-(items.length - 1) * h}px)`;

  let k = 0;
  const tick = () => {
    const x = items[Math.min(items.length - 1, k)];
    tile.textContent = emojiOf(x);
    card.style.setProperty('--h', hueOf(x));
    k += 1;
  };
  tick();
  tileTimer = setInterval(tick, 85);
  spinTimer = setTimeout(() => land(pick), dur);
}

function land(pick) {
  clearInterval(tileTimer);
  const card = $('#sg-card');
  card.classList.remove('is-spinning', 'landed');
  void card.offsetWidth;
  card.classList.add('landed');
  card.style.setProperty('--h', hueOf(pick));
  $('#sg-tile').textContent = emojiOf(pick);
  $('#sg-name').textContent = pick.name;
  $('#sg-meta').textContent = metaLine(pick);
  const extra = pick.status === 'bekannt' && pick.bewertung == null ? '' : sideBadge(pick);
  $('#sg-badges').innerHTML = extra + tagsHTML(pick);
  $('#sg-maps').href = mapsUrl(pick);
  $('#sg-again').disabled = false;
  haptic(18);
}

/* ==========================================================================
   Details
   ========================================================================== */

function openDetail(id) {
  const e = db.byId.get(id);
  if (!e) return;
  detailId = id;
  renderDetail(e);
  const dlg = $('#sheet-detail');
  $('.sheet__body', dlg).scrollTop = 0;
  openSheet(dlg);
}

function renderDetail(e) {
  const badges = [];
  if (e.status === 'neu') badges.push(neuBadge('Noch nicht probiert'));
  if (e.bewertung != null) {
    badges.push(`<span class="stars" style="--r:${e.bewertung}"><span class="stars__glyphs" aria-hidden="true">★★★★★</span><span>${fmtRating(e.bewertung)}<span class="visually-hidden"> von 5 Sternen</span></span></span>`);
  } else if (e.status === 'bekannt') {
    badges.push('<span class="tag tag--lg">Noch ohne Bewertung</span>');
  }
  const tags = tagsHTML(e, 'tag--lg');

  const row = (ic, label, html) =>
    `<div class="info-row">${icon(ic)}<div><span class="info-row__label">${label}</span>${html}</div></div>`;
  const rows = [];
  if (placeLabel(e)) rows.push(row('map', e.stadt !== 'Köln' ? 'Ort' : 'Veedel', esc(placeLabel(e))));
  if (e.adresse.length) {
    const links = e.adresse.map((a) =>
      `<li><a href="${esc(addressUrl(e, a))}" target="_blank" rel="noopener">${esc(a)}</a></li>`).join('');
    rows.push(row('pin', e.adresse.length > 1 ? 'Adressen' : 'Adresse', `<ul class="info-row__list">${links}</ul>`));
  }
  if (e.ruhetage.length) rows.push(row('clock', e.ruhetage.length > 1 ? 'Ruhetage' : 'Ruhetag', esc(e.ruhetage.map((d) => DAY_LONG[d]).join(', '))));
  if (e.preis) rows.push(row('euro', 'Preis', esc(e.preis)));
  const link = safeUrl(e.link);
  if (link) rows.push(row('link', 'Link', `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(prettyUrl(link))}</a>`));
  if (e.art.length > 1) rows.push(row('tag', 'Art', esc(e.art.join(' · '))));

  let local = '';
  if (e._local === 'geändert') {
    local = `<div class="local-box"><span>Auf diesem Gerät geändert</span><button type="button" class="btn btn--sm" data-action="revert">${icon('undo', 'i--sm')}Verwerfen</button></div>`;
  } else if (e._local === 'neu') {
    local = '<div class="local-box"><span>Nur auf diesem Gerät angelegt – über ⋯ exportieren, damit es ins Repo kommt.</span></div>';
  }

  $('#detail-body').innerHTML = `
    <div class="detail__head">
      <span class="tile tile--lg" style="--h:${hueOf(e)}" aria-hidden="true">${emojiOf(e)}</span>
      <div>
        <h2 class="detail__name" id="detail-name" tabindex="-1" autofocus>${esc(e.name)}</h2>
        <p class="detail__sub">${esc(subLine(e))}</p>
      </div>
    </div>
    <div class="detail__badges">${badges.join('')}${tags}</div>
    ${e.status === 'neu' ? `<div class="tried-cta"><span>Schon ausprobiert?</span><button type="button" class="btn btn--sm" data-action="rate">${icon('star', 'i--sm')}Bewerten</button></div>` : ''}
    ${e.notiz ? `<div class="note">${esc(e.notiz)}</div>` : ''}
    ${rows.length ? `<div class="info-list">${rows.join('')}</div>` : ''}
    ${local}`;

  $('#detail-footer').innerHTML = `
    <div class="btn-row btn-row--3">
      <a class="btn btn--primary" href="${esc(mapsUrl(e))}" target="_blank" rel="noopener">${icon('pin')}Karte</a>
      <button type="button" class="btn" data-action="share">${icon('share')}Teilen</button>
      <button type="button" class="btn" data-action="edit">${icon('edit')}Ändern</button>
    </div>`;
}

async function share(e) {
  const url = mapsUrl(e);
  const text = `${e.name} – ${subLine(e, false)}`;
  if (navigator.share) {
    try { await navigator.share({ title: e.name, text, url }); } catch { /* abgebrochen */ }
    return;
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast('Link kopiert');
  } catch {
    toast('Teilen wird hier nicht unterstützt');
  }
}

/* ==========================================================================
   Filter-Sheet
   ========================================================================== */

const RATING_OPTS = [[0, 'Alle'], [3, '3+'], [4, '4+'], [4.5, '4,5+'], [5, '5']];

function renderFilterSheet() {
  const seg = $('#f-rating');
  seg.innerHTML = RATING_OPTS.map(([v, l]) =>
    `<button type="button" class="seg" role="radio" aria-checked="${state.minRating === v}" data-rating="${v}" data-fk="rating:${v}">${v ? icon('star', 'i--sm seg__icon') : ''}${l}</button>`).join('');
  seg.style.setProperty('--i', Math.max(0, RATING_OPTS.findIndex(([v]) => v === state.minRating)));

  const pv = pool('veedel');
  const vc = countBy(pv, placeKeys);
  const vkeys = [...new Set([...vc.keys(), ...state.veedel])]
    .sort((a, b) => (vc.get(b) || 0) - (vc.get(a) || 0) || a.localeCompare(b, 'de'));
  $('#f-veedel').innerHTML = vkeys.map((v) => chipHTML({
    label: v, count: vc.get(v) || 0, pressed: state.veedel.has(v), cls: 'chip--sm',
    attrs: `data-veedel="${esc(v)}"`, fk: `veedel:${v}`,
  })).join('') || '<p class="hint">Bei den aktuellen Treffern ist kein Veedel hinterlegt.</p>';

  const pm = pool('merkmale');
  const mc = countBy(pm, (e) => e.merkmale);
  const mkeys = orderedKeys(Object.keys(db.config.merkmale), mc, [...state.merkmale]);
  $('#f-merkmale').innerHTML = mkeys.map((m) => {
    const n = mc.get(m) || 0;
    return chipHTML({
      label: m, emoji: mInfo(m).emoji, count: n, pressed: state.merkmale.has(m),
      cls: `chip--sm${n || state.merkmale.has(m) ? '' : ' chip--muted'}`,
      attrs: `data-merkmal="${esc(m)}"`, fk: `merkmal:${m}`,
    });
  }).join('');

  const n = db.results.length;
  $('#filter-done').textContent = n ? `${n} ${n === 1 ? 'Lokal' : 'Lokale'} anzeigen` : 'Keine Treffer';
  $('#filter-reset').hidden = !sheetFilterCount();
}

/* ==========================================================================
   Bearbeiten / Hinzufügen (lokal)
   ========================================================================== */

let edit = null; // { id, orig, art, merkmale, ruhetage, status, ratingTouched }

function fillDatalist(el, values) {
  el.innerHTML = [...new Set(values.filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'de'))
    .map((v) => `<option value="${esc(v)}"></option>`).join('');
}

function renderEditChips() {
  const artKeys = orderedKeys(Object.keys(db.config.arten), new Map(), [...edit.art]);
  $('#e-art').innerHTML = artKeys.map((a) => chipHTML({
    label: a, emoji: aInfo(a).emoji, pressed: edit.art.has(a), cls: 'chip--sm',
    attrs: `data-e-art="${esc(a)}"`, fk: `e-art:${a}`,
  })).join('');

  const used = db.all.flatMap((e) => e.merkmale);
  const mKeys = orderedKeys(Object.keys(db.config.merkmale), countBy(db.all, (e) => e.merkmale), [...used, ...edit.merkmale]);
  $('#e-merkmale').innerHTML = mKeys.map((m) => chipHTML({
    label: m, emoji: mInfo(m).emoji, pressed: edit.merkmale.has(m), cls: 'chip--sm',
    attrs: `data-e-merkmal="${esc(m)}"`, fk: `e-m:${m}`,
  })).join('');

  $('#e-ruhetage').innerHTML = DAYS.map((d) => chipHTML({
    label: d, pressed: edit.ruhetage.has(d), cls: 'chip--sm',
    attrs: `data-e-day="${d}" aria-label="${DAY_LONG[d]}"`, fk: `e-d:${d}`,
  })).join('');

  const seg = $('#e-status');
  seg.style.setProperty('--i', edit.status === 'neu' ? 0 : 1);
  for (const b of $$('[data-value]', seg)) b.setAttribute('aria-checked', String(b.dataset.value === edit.status));
}

/** Adressfeld wächst mit: eine Zeile pro Filiale, 2 bis 6 Zeilen. */
function fitAddressRows() {
  const el = $('#e-adresse');
  el.rows = Math.min(6, Math.max(2, el.value.split('\n').length));
}

function updateRatingOut() {
  const v = Number($('#e-rating').value);
  $('#e-rating-out').textContent = v ? `★ ${fmtRating(v)}` : 'keine';
}

function openEdit(entry, preset = {}, { from } = {}) {
  const d = entry ? { ...entry, ...preset } : { ...normalizeEntry({ name: '', status: 'neu' }), ...preset };
  edit = {
    id: entry?.id || null,
    orig: entry || null,
    art: new Set(d.art),
    merkmale: new Set(d.merkmale),
    ruhetage: new Set(d.ruhetage),
    status: d.status,
    ratingTouched: false,
  };
  $('#edit-title').textContent = entry ? 'Bearbeiten' : 'Lokal hinzufügen';
  $('#e-name').value = d.name;
  $('#e-name').removeAttribute('aria-invalid');
  $('#e-name-error').hidden = true;
  $('#e-kueche').value = d.kueche;
  $('#e-veedel').value = d.veedel.join(', ');
  $('#e-adresse').value = d.adresse.join('\n');
  fitAddressRows();
  $('#e-stadt').value = d.stadt === 'Köln' ? '' : d.stadt;
  $('#e-preis').value = d.preis;
  $('#e-link').value = d.link;
  $('#e-notiz').value = d.notiz;
  $('#e-merkmale-extra').value = '';
  $('#e-rating').value = d.bewertung ?? 0;
  updateRatingOut();
  $('#e-delete').hidden = !entry;

  fillDatalist($('#dl-kueche'), [...Object.keys(db.config.kuechen), ...db.all.map((e) => e.kueche)]);
  fillDatalist($('#dl-veedel'), db.all.flatMap((e) => e.veedel));
  renderEditChips();

  const dlg = $('#sheet-edit');
  $('.sheet__body', dlg).scrollTop = 0;
  if (from) swapSheet(from, dlg);
  else openSheet(dlg);
  if (!entry && !d.name) setTimeout(() => $('#e-name').focus(), 60);
}

function saveEdit(ev) {
  ev.preventDefault();
  const nameEl = $('#e-name');
  const name = nameEl.value.trim();
  if (!name) {
    nameEl.setAttribute('aria-invalid', 'true');
    $('#e-name-error').hidden = false;
    nameEl.focus();
    return;
  }

  let id = edit.id;
  if (!id) {
    const base = slug(name) || 'lokal';
    const existing = db.byId.get(base);
    if (existing && !confirm(`„${existing.name}“ gibt es schon. Trotzdem als weiteres Lokal anlegen?`)) return;
    id = base;
    let n = 2;
    while (db.byId.has(id)) id = `${base}-${n++}`;
  }

  const extras = $('#e-merkmale-extra').value.split(',').map((s) => s.trim()).filter(Boolean);
  const rating = Number($('#e-rating').value);
  const entry = normalizeEntry({
    id,
    name,
    art: [...edit.art],
    kueche: $('#e-kueche').value,
    status: edit.status,
    bewertung: edit.ratingTouched ? rating || null : edit.orig?.bewertung ?? null,
    veedel: $('#e-veedel').value,
    adresse: $('#e-adresse').value,
    stadt: $('#e-stadt').value,
    merkmale: [...edit.merkmale, ...extras],
    ruhetage: [...edit.ruhetage],
    preis: $('#e-preis').value,
    link: $('#e-link').value,
    notiz: $('#e-notiz').value,
    geschlossen: edit.orig?.geschlossen || false,
  });

  store.set(id, entry);
  store.prune(db.base);
  rebuild();
  closeSheet($('#sheet-edit'));
  if ($('#sheet-detail').open && detailId === id) renderDetail(db.byId.get(id));
  haptic(12);
  toast(edit.orig ? 'Gespeichert' : `„${name}“ hinzugefügt`);
}

function deleteEdit() {
  const e = edit?.orig;
  if (!e) return;
  const msg = e._local === 'neu'
    ? `„${e.name}“ löschen?`
    : `„${e.name}“ löschen?\n\nDas gilt erst einmal nur auf diesem Gerät. Dauerhaft wird es, wenn du die Liste exportierst und ins Repo überträgst.`;
  if (!confirm(msg)) return;
  if (e._local === 'neu') store.remove(e.id);
  else store.set(e.id, null);
  store.prune(db.base);
  rebuild();
  const toClose = [$('#sheet-edit')];
  if (detailId === e.id) toClose.push($('#sheet-detail'));
  closeSheets(toClose);
  toast('Gelöscht');
}

/* ==========================================================================
   Menü, Export
   ========================================================================== */

function githubEditUrl() {
  const host = location.hostname;
  if (!host.endsWith('.github.io')) return null;
  const user = host.split('.')[0];
  const first = location.pathname.split('/').filter(Boolean)[0];
  const repo = first && !first.includes('.') ? first : host;
  return `https://github.com/${user}/${repo}/edit/main/${DATA_URL}`;
}

function renderMenu() {
  const n = store.count;
  const note = $('#menu-local-note');
  note.classList.toggle('menu-note--active', n > 0);
  note.innerHTML = n
    ? `<strong>${n} ${n === 1 ? 'Änderung' : 'Änderungen'}</strong> nur auf diesem Gerät. Exportiere die Liste und ersetze damit <code>${DATA_URL}</code> im Repo – dann hast du sie überall.`
    : `Alles auf dem Stand des Repos. Neue Lokale kannst du hier anlegen oder direkt in <code>${DATA_URL}</code> eintragen.`;
  $('#menu-discard').disabled = !n;
  const gh = githubEditUrl();
  const ghLink = $('#menu-github');
  ghLink.hidden = !gh;
  if (gh) ghLink.href = gh;
  const visible = db.all.filter((e) => !e.geschlossen);
  $('#menu-foot').textContent = `${visible.length} Lokale · ${visible.filter((e) => e.status === 'neu').length} noch nicht probiert`;
}

const exportText = () => toJSONText(db.config, db.all);

function downloadJSON() {
  const blob = new Blob([exportText()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'restaurants.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('restaurants.json gespeichert');
}

async function copyJSON() {
  try {
    await navigator.clipboard.writeText(exportText());
    toast('JSON kopiert');
  } catch {
    toast('Kopieren nicht möglich – nutze den Download');
  }
}

/* ==========================================================================
   Events
   ========================================================================== */

function resetFilters() {
  Object.assign(state, freshFilters());
  $('#q').value = '';
  $('#q-clear').hidden = true;
}

function setQuery(v) {
  state.q = v;
  state.tokens = fold(v).split(/\s+/).filter(Boolean);
  $('#q-clear').hidden = !v;
  render();
}

function bind() {
  $('#status-seg').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-status]');
    if (!b || b.dataset.status === state.status) return;
    state.status = b.dataset.status;
    haptic(6);
    render();
  });

  $('#art-row').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-art]');
    if (!b) return;
    const a = b.dataset.art;
    if (!a) state.arten.clear();
    else toggle(state.arten, a);
    render();
  });

  $('#kueche-row').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-k]');
    if (!b) return;
    const k = b.dataset.k;
    if (!k) state.kuechen.clear();
    else toggle(state.kuechen, k);
    render();
  });

  const q = $('#q');
  q.addEventListener('input', () => setQuery(q.value));
  q.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') q.blur();
    if (ev.key === 'Escape') { q.value = ''; setQuery(''); }
  });
  $('#q-clear').addEventListener('click', () => { q.value = ''; setQuery(''); q.focus(); });

  $('#sort').addEventListener('change', (ev) => { state.sort = ev.target.value; render(); });

  $('#active-filters').addEventListener('click', (ev) => {
    const key = ev.target.closest('[data-remove]')?.dataset.remove;
    if (!key) return;
    if (key === 'rating') state.minRating = 0;
    else if (key.startsWith('veedel:')) state.veedel.delete(key.slice(7));
    else if (key.startsWith('merkmal:')) state.merkmale.delete(key.slice(8));
    render();
  });

  $('#list').addEventListener('click', (ev) => {
    const card = ev.target.closest('.card');
    if (card) { openDetail(card.dataset.id); return; }
    const action = ev.target.closest('[data-action]')?.dataset.action;
    if (action === 'reset-all') { resetFilters(); render(); }
    if (action === 'add-from-search') openEdit(null, { name: state.q.trim() });
  });

  $('#btn-suggest').addEventListener('click', suggest);
  $('#sg-again').addEventListener('click', suggest);
  $('#sg-details').addEventListener('click', () => suggestionId && openDetail(suggestionId));

  // Filter-Sheet
  $('#btn-filter').addEventListener('click', () => { renderFilterSheet(); openSheet($('#sheet-filter')); });
  $('#sheet-filter').addEventListener('click', (ev) => {
    const t = ev.target;
    const r = t.closest('[data-rating]');
    const v = t.closest('[data-veedel]');
    const m = t.closest('[data-merkmal]');
    if (r) state.minRating = Number(r.dataset.rating);
    else if (v) toggle(state.veedel, v.dataset.veedel);
    else if (m) toggle(state.merkmale, m.dataset.merkmal);
    else return;
    render();
  });
  $('#filter-reset').addEventListener('click', () => {
    state.minRating = 0; state.veedel.clear(); state.merkmale.clear();
    render();
  });
  $('#filter-done').addEventListener('click', () => closeSheet($('#sheet-filter')));

  // Details
  $('#sheet-detail').addEventListener('click', (ev) => {
    const action = ev.target.closest('[data-action]')?.dataset.action;
    const e = db.byId.get(detailId);
    if (!action || !e) return;
    if (action === 'share') share(e);
    if (action === 'edit') openEdit(e);
    if (action === 'rate') openEdit(e, { status: 'bekannt' });
    if (action === 'revert') {
      store.remove(e.id);
      rebuild();
      const now = db.byId.get(e.id);
      if (now) renderDetail(now); else closeSheet($('#sheet-detail'));
      toast('Änderung verworfen');
    }
  });

  // Bearbeiten
  $('#edit-form').addEventListener('submit', saveEdit);
  $('#e-delete').addEventListener('click', deleteEdit);
  $('#e-name').addEventListener('input', (ev) => {
    if (ev.target.value.trim()) {
      ev.target.removeAttribute('aria-invalid');
      $('#e-name-error').hidden = true;
    }
  });
  $('#e-adresse').addEventListener('input', fitAddressRows);
  $('#e-rating').addEventListener('input', () => {
    edit.ratingTouched = true;
    updateRatingOut();
    if (Number($('#e-rating').value) > 0 && edit.status === 'neu') {
      edit.status = 'bekannt';
      renderEditChips();
    }
  });
  $('#sheet-edit').addEventListener('click', (ev) => {
    const t = ev.target;
    const a = t.closest('[data-e-art]');
    const m = t.closest('[data-e-merkmal]');
    const d = t.closest('[data-e-day]');
    const s = t.closest('#e-status [data-value]');
    if (a) toggle(edit.art, a.dataset.eArt);
    else if (m) toggle(edit.merkmale, m.dataset.eMerkmal);
    else if (d) toggle(edit.ruhetage, d.dataset.eDay);
    else if (s) edit.status = s.dataset.value;
    else return;
    const fk = t.closest('[data-fk]')?.dataset.fk;
    renderEditChips();
    if (fk) document.querySelector(`[data-fk="${CSS.escape(fk)}"]`)?.focus({ preventScroll: true });
  });

  // Menü
  $('#btn-menu').addEventListener('click', () => { renderMenu(); openSheet($('#sheet-menu')); });
  $('#sheet-menu').addEventListener('click', (ev) => {
    const action = ev.target.closest('[data-action]')?.dataset.action;
    if (action === 'add') openEdit(null, {}, { from: $('#sheet-menu') });
    if (action === 'download') downloadJSON();
    if (action === 'copy') copyJSON();
    if (action === 'discard') {
      const n = store.count;
      if (!n || !confirm(`${n} lokale ${n === 1 ? 'Änderung' : 'Änderungen'} verwerfen? Das kann nicht rückgängig gemacht werden.`)) return;
      store.clear();
      rebuild();
      renderMenu();
      toast('Lokale Änderungen verworfen');
    }
  });

  $$('dialog.sheet').forEach(setupSheet);

  // Schatten unter der Suche, sobald sie klebt.
  const sticky = $('#sticky');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      sticky.classList.toggle('is-stuck', sticky.getBoundingClientRect().top <= 0 && window.scrollY > 40);
      ticking = false;
    });
  }, { passive: true });

  // „/“ springt in die Suche (Desktop).
  document.addEventListener('keydown', (ev) => {
    if (ev.key === '/' && !sheets.length && !/input|textarea|select/i.test(document.activeElement?.tagName || '')) {
      ev.preventDefault();
      q.focus();
    }
  });
}

/* ==========================================================================
   Start
   ========================================================================== */

function showLoadError(err) {
  const local = location.protocol === 'file:';
  $('#list').removeAttribute('aria-busy');
  $('#list').innerHTML = `<div class="error-box" role="alert">
    <h2>Die Liste konnte nicht geladen werden</h2>
    <p>${local
      ? 'Die Seite wurde direkt als Datei geöffnet. Starte sie über einen kleinen Webserver (siehe README) oder über GitHub Pages.'
      : `${esc(err.message)} – prüfe, ob <code>${DATA_URL}</code> gültiges JSON ist.`}</p>
  </div>`;
  $('#result-count').textContent = '';
}

async function init() {
  bind();
  try {
    const { config, entries } = await loadData();
    db.config = config;
    db.base = entries;
    store.prune(entries);
    const list = $('#list');
    list.classList.add('is-intro');
    rebuild();
    setTimeout(() => list.classList.remove('is-intro'), 900);
  } catch (err) {
    console.error(err);
    showLoadError(err);
  }

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline-Modus optional */ });
  }
}

init();
