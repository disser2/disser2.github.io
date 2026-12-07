// Laden, Normalisieren, lokale Änderungen und Export der Lokal-Liste.

import { slug, normDay } from './util.js';

export const DATA_URL = 'data/restaurants.json';
const DEFAULT_CITY = 'Köln';
const HINWEIS =
  'Neue Lokale einfach unten in "lokale" ergänzen – eine Zeile pro Lokal. Pflicht ist nur "name". Alle Felder sind in der README.md erklärt.';

const list = (v) =>
  (Array.isArray(v) ? v : v == null || v === '' ? [] : [v])
    .map((x) => String(x).trim())
    .filter(Boolean);
const text = (v) => (v == null ? '' : String(v).trim());
/** Liste, deren Einträge auch als Text mit Trennzeichen kommen dürfen (Formular). */
const splitList = (v, sep) => [...new Set(list(v).flatMap((x) => x.split(sep)).map((x) => x.trim()).filter(Boolean))];
/** Eine Angabe als Text, mehrere als Liste. */
const oneOrMany = (a) => (a.length === 1 ? a[0] : a);

/** Bringt einen (evtl. handgeschriebenen) Eintrag in eine feste Form. */
export function normalizeEntry(raw) {
  const name = text(raw.name);
  const rating = raw.bewertung == null || raw.bewertung === ''
    ? NaN
    : Number(String(raw.bewertung).replace(',', '.'));
  const art = list(raw.art);
  return {
    id: text(raw.id) || slug(name),
    name,
    art: art.length ? [...new Set(art)] : ['Restaurant'],
    kueche: text(raw.kueche),
    status: text(raw.status).toLowerCase() === 'neu' ? 'neu' : 'bekannt',
    bewertung: Number.isFinite(rating) && rating > 0 ? Math.min(5, Math.round(rating * 10) / 10) : null,
    veedel: splitList(raw.veedel, ','),
    adresse: splitList(raw.adresse, /\n/),
    stadt: text(raw.stadt) || DEFAULT_CITY,
    merkmale: [...new Set(list(raw.merkmale))],
    ruhetage: [...new Set(list(raw.ruhetage).map(normDay).filter(Boolean))],
    preis: text(raw.preis),
    link: text(raw.link),
    notiz: text(raw.notiz),
    geschlossen: raw.geschlossen === true || raw.geschlossen === 'true',
  };
}

/** Kompakte, geordnete Form für die JSON-Datei (Standardwerte entfallen). */
export function serializeEntry(e) {
  const o = { name: e.name, art: oneOrMany(e.art) };
  if (e.kueche) o.kueche = e.kueche;
  o.status = e.status;
  if (e.bewertung != null) o.bewertung = e.bewertung;
  if (e.veedel.length) o.veedel = oneOrMany(e.veedel);
  if (e.adresse.length) o.adresse = oneOrMany(e.adresse);
  if (e.stadt && e.stadt !== DEFAULT_CITY) o.stadt = e.stadt;
  if (e.merkmale.length) o.merkmale = e.merkmale;
  if (e.ruhetage.length) o.ruhetage = e.ruhetage;
  if (e.preis) o.preis = e.preis;
  if (e.link) o.link = e.link;
  if (e.notiz) o.notiz = e.notiz;
  if (e.geschlossen) o.geschlossen = true;
  if (e.id !== slug(e.name)) o.id = e.id;
  return o;
}

const sameEntry = (a, b) => JSON.stringify(serializeEntry(a)) === JSON.stringify(serializeEntry(b));

/** Einzeilige JSON-Darstellung mit Leerzeichen – gut lesbar und diff-freundlich. */
function inline(v) {
  if (Array.isArray(v)) return '[' + v.map(inline).join(', ') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + inline(x)).join(', ') + '}';
  }
  return JSON.stringify(v);
}

export function toJSONText(config, entries) {
  const out = ['{', `  "_hinweis": ${JSON.stringify(config._hinweis || HINWEIS)},`];
  for (const key of ['kuechen', 'arten', 'merkmale']) {
    const obj = config[key] || {};
    const keys = Object.keys(obj);
    out.push(`  "${key}": {`);
    keys.forEach((k, i) => out.push(`    ${JSON.stringify(k)}: ${inline(obj[k])}${i < keys.length - 1 ? ',' : ''}`));
    out.push('  },');
  }
  out.push('  "lokale": [');
  entries.forEach((e, i) => out.push(`    ${inline(serializeEntry(e))}${i < entries.length - 1 ? ',' : ''}`));
  out.push('  ]', '}');
  return out.join('\n') + '\n';
}

/** Lädt die JSON-Datei und liefert Konfiguration + normalisierte Einträge. */
export async function loadData() {
  const res = await fetch(DATA_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${DATA_URL} konnte nicht geladen werden (HTTP ${res.status}).`);
  const json = await res.json();
  return parseData(json);
}

export function parseData(json) {
  const rawList = Array.isArray(json) ? json : json.lokale || [];
  const config = {
    _hinweis: json._hinweis,
    kuechen: json.kuechen || {},
    arten: json.arten || {},
    merkmale: json.merkmale || {},
  };
  const seen = new Set();
  const entries = [];
  for (const raw of rawList) {
    if (!raw || typeof raw !== 'object' || !text(raw.name)) continue;
    const e = normalizeEntry(raw);
    if (!e.id) e.id = 'lokal';
    if (seen.has(e.id)) {
      let n = 2;
      while (seen.has(`${e.id}-${n}`)) n++;
      console.warn(`Doppelter Eintrag „${e.name}“ – bekommt die ID ${e.id}-${n}.`);
      e.id = `${e.id}-${n}`;
    }
    seen.add(e.id);
    entries.push(e);
  }
  return { config, entries };
}

/**
 * Lokale Änderungen (nur auf diesem Gerät): { [id]: Eintrag | null }.
 * null = gelöscht. Einträge, die inzwischen identisch im Repo stehen,
 * werden automatisch aufgeräumt.
 */
export class LocalStore {
  constructor(key = 'wat-esse-mer.lokal.v1') {
    this.key = key;
    this.changes = {};
    try {
      const d = JSON.parse(localStorage.getItem(key) || 'null');
      if (d && d.changes && typeof d.changes === 'object') {
        for (const [id, e] of Object.entries(d.changes)) {
          this.changes[id] = e ? { ...normalizeEntry(e), id } : null;
        }
      }
    } catch { /* kaputter Speicher → leer starten */ }
  }
  save() {
    try { localStorage.setItem(this.key, JSON.stringify({ v: 1, changes: this.changes })); }
    catch { /* z. B. privater Modus */ }
  }
  get count() { return Object.keys(this.changes).length; }
  has(id) { return id in this.changes; }
  set(id, entry) { this.changes[id] = entry; this.save(); }
  remove(id) { delete this.changes[id]; this.save(); }
  clear() { this.changes = {}; this.save(); }

  prune(base) {
    const byId = new Map(base.map((e) => [e.id, e]));
    let dirty = false;
    for (const [id, c] of Object.entries(this.changes)) {
      const b = byId.get(id);
      if ((c === null && !b) || (c && b && sameEntry(c, b))) {
        delete this.changes[id];
        dirty = true;
      }
    }
    if (dirty) this.save();
  }

  /** Basisliste + lokale Änderungen → Liste in Repo-Reihenfolge. */
  apply(base) {
    const out = [];
    const seen = new Set();
    for (const e of base) {
      seen.add(e.id);
      if (!(e.id in this.changes)) out.push(e);
      else if (this.changes[e.id]) out.push({ ...this.changes[e.id], _local: 'geändert' });
    }
    for (const [id, c] of Object.entries(this.changes)) {
      if (!seen.has(id) && c) out.push({ ...c, _local: 'neu' });
    }
    return out;
  }
}
