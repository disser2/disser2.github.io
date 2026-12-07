// Kleine, reine Hilfsfunktionen ohne DOM-Bezug.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/** Kleinbuchstaben, ohne Akzente/Umlaut-Punkte – für tolerante Suche. */
export const fold = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss');

export const slug = (s) =>
  fold(s)
    .replace(/&/g, ' und ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const fmtRating = (r) =>
  r == null ? '' : r.toLocaleString('de-DE', { maximumFractionDigits: 1 });

/** Stabiler Farbton (0–359) aus einem String, z. B. pro Küche. */
export function hue(str) {
  let h = 0;
  for (const ch of String(str)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h % 360;
}

export const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const DAY_LONG = {
  Mo: 'Montag', Di: 'Dienstag', Mi: 'Mittwoch', Do: 'Donnerstag',
  Fr: 'Freitag', Sa: 'Samstag', So: 'Sonntag',
};
export const todayKey = () => ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date().getDay()];

/** Akzeptiert „Di“, „dienstag“, „Tue“ … und liefert das Kürzel. */
export function normDay(d) {
  const f = fold(d).slice(0, 2);
  const map = { mo: 'Mo', di: 'Di', tu: 'Di', mi: 'Mi', we: 'Mi', do: 'Do', th: 'Do', fr: 'Fr', sa: 'Sa', so: 'So', su: 'So' };
  return map[f] || null;
}

export function weightedPick(items, weightOf) {
  const weights = items.map((x) => Math.max(0, weightOf(x)));
  const total = weights.reduce((a, b) => a + b, 0);
  if (!total) return items[Math.floor(Math.random() * items.length)];
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export const haptic = (ms = 10) => {
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try { navigator.vibrate?.(ms); } catch { /* egal */ }
};

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
