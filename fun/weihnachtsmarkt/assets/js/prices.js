/* Kölner Weihnachtswelt – Glühwein-Barometer: Preisentwicklung über mehrere Jahre */
(function () {
  'use strict';
  const WW = window.WW, P = window.WW_DATA.prices;
  const { el, icon } = WW;

  const SHORT = { dom: 'Dom', altstadt: 'Altstadt (Heinzels)', neumarkt: 'Neumarkt (Engel)', rudolfplatz: 'Rudolfplatz', hafen: 'Hafen', stadtgarten: 'Stadtgarten', heavenue: 'Heavenue', aposteln: 'St. Aposteln', chlodwigplatz: 'Chlodwigplatz', mediapark: 'MediaPark', suelz: 'Sülz', geisselmarkt: 'Geisselmarkt', bumann: 'Bumann & Sohn', herbrands: 'Herbrand’s', 'max-moritz': 'Max & Moritz', 'kd-winterdeck': 'KD Winterdeck', 'lindenthal-adventstreff': 'Adventstreff Lindenthal', 'lindenthal-see': 'Winterzauber am See', 'braunsfeld-stadtwald': 'Winterzauber Stadtwald', 'the-max': 'The MAX' };
  const SERIES = { gw: { label: 'Glühwein Köln', color: '#9E2935' }, cpi: { label: 'Verbraucherpreise', color: '#2466B8' } };
  const products = new Map(P.products.map((p) => [p.id, p]));
  const obs = (m, p) => P.observations.filter((o) => (m == null || o.m === m) && (p == null || o.p === p)).sort((a, b) => a.y - b.y);
  const src = (k) => P.sources[k] || { title: k, publisher: '', url: null };
  const fmtSrc = (k) => { const s = src(k); return `${s.publisher}${s.date && s.date.length > 4 ? ', ' + WW.fmtDay(WW.parseDay(s.date), { weekday: false, year: true }) : s.date ? ', ' + s.date : ''}`; };
  const srcsOf = (o) => [].concat(o.src);
  /** Quelle als Link (oder Text, wenn es keine URL gibt, z. B. eigene Notizen) */
  const srcLink = (k, text = fmtSrc(k)) => (src(k).url ? el('a', { href: src(k).url, target: '_blank', rel: 'noopener', text }) : el('span', { text }));
  const srcLinks = (keys) => keys.flatMap((k, i) => [i ? ', ' : '', srcLink(k)]);
  const median = (a) => { const s = a.slice().sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
  const num = (v, d = 1) => v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });

  /** Typischer Glühweinpreis pro Jahr (siehe meta.method) */
  function typical() {
    return P.citywide.map((c) => {
      if (c.v === 'median') {
        // nur die großen Innenstadtmärkte – Veedelsmärkte würden den Vergleich über die Jahre verzerren
        const base = P.medianMarkets || P.priceMarkets;
        const sel = obs(null, 'gluehwein').filter((o) => o.y === c.y && base.includes(o.m));
        const vals = sel.map((o) => o.v);
        return { y: c.y, v: median(vals), n: vals.length, method: c.method, srcs: [...new Set(sel.flatMap(srcsOf))] };
      }
      return { y: c.y, v: c.v, method: c.method, srcs: c.src ? [c.src] : [] };
    });
  }
  function seriesData() {
    const t = typical();
    const base = t.find((x) => x.v != null);
    const cpi = P.cpi.values;
    const cpiBase = cpi.find((x) => x.y === base.y).v;
    return t.map((x) => {
      const c = cpi.find((k) => k.y === x.y);
      return {
        y: x.y, price: x.v, gw: x.v == null ? null : (x.v / base.v) * 100,
        cpiRaw: c ? c.v : null, cpi: c ? (c.v / cpiBase) * 100 : null, cpiProv: c && c.provisional,
        method: x.method, srcs: x.srcs, n: x.n,
      };
    });
  }

  /* ---------------------------------------------------------
     Liniendiagramm (Index, 2018 = 100) mit Fadenkreuz-Tooltip
     --------------------------------------------------------- */
  function lineChart(container, data) {
    const NS = 'http://www.w3.org/2000/svg';
    const wrap = el('div', { class: 'lc', tabindex: '0', role: 'img', 'aria-label': 'Liniendiagramm: Glühweinpreis in Köln und Verbraucherpreise, Index 2018 gleich 100. Pfeiltasten wechseln das Jahr.' });
    const tip = el('div', { class: 'lc__tip', hidden: true, role: 'status' });
    wrap.append(tip);
    container.append(wrap);
    let idx = data.length - 1;

    function draw() {
      const W = Math.max(300, wrap.clientWidth), H = W < 520 ? 230 : 270;
      const m = { l: 40, r: W < 520 ? 96 : 118, t: 18, b: 30 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b;
      const ys = data.flatMap((d) => [d.gw, d.cpi]).filter((v) => v != null);
      const yMin = 80, yMax = Math.ceil(Math.max(...ys) / 20) * 20 + 0;
      const x = (i) => m.l + (i / (data.length - 1)) * iw;
      const y = (v) => m.t + ih - ((v - yMin) / (yMax - yMin)) * ih;
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
      let s = '';
      // Gitter
      for (let v = 100; v <= yMax; v += 20) s += `<line x1="${m.l}" x2="${m.l + iw}" y1="${y(v)}" y2="${y(v)}" class="lc__grid${v === 100 ? ' lc__grid--base' : ''}"/><text x="${m.l - 8}" y="${y(v) + 4}" class="lc__tick" text-anchor="end">${v}</text>`;
      data.forEach((d, i) => { s += `<text x="${x(i)}" y="${H - 8}" class="lc__tick" text-anchor="middle">${W < 420 && i % 2 && i !== data.length - 1 ? '' : (W < 420 ? "'" + String(d.y).slice(2) : d.y)}</text>`; });
      // Corona-Lücke
      const gap = data.findIndex((d) => d.gw == null);
      if (gap > 0) s += `<rect x="${x(gap) - iw / (data.length - 1) / 2.4}" y="${m.t}" width="${iw / (data.length - 1) / 1.2}" height="${ih}" class="lc__gap"/><text x="${x(gap)}" y="${m.t + 12}" class="lc__gaplabel" text-anchor="middle">keine</text><text x="${x(gap)}" y="${m.t + 24}" class="lc__gaplabel" text-anchor="middle">Märkte</text>`;
      // Linien
      const path = (key) => {
        let d = '', pen = false;
        data.forEach((p, i) => { if (p[key] == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[key]).toFixed(1)}`; pen = true; });
        return d;
      };
      // gestrichelte Brücke über die Lücke (Glühwein)
      if (gap > 0) s += `<path d="M${x(gap - 1)} ${y(data[gap - 1].gw)}L${x(gap + 1)} ${y(data[gap + 1].gw)}" class="lc__bridge" stroke="${SERIES.gw.color}"/>`;
      s += `<path d="${path('cpi')}" class="lc__line" stroke="${SERIES.cpi.color}"/>`;
      s += `<path d="${path('gw')}" class="lc__line" stroke="${SERIES.gw.color}"/>`;
      // Endpunkte + Direktlabels
      const last = data[data.length - 1];
      [['gw', last.gw], ['cpi', last.cpi]].forEach(([k, v]) => {
        s += `<circle cx="${x(data.length - 1)}" cy="${y(v)}" r="4.5" fill="${SERIES[k].color}" class="lc__dot"/>`;
        s += `<text x="${x(data.length - 1) + 10}" y="${y(v) - 2}" class="lc__end">${k === 'gw' ? 'Glühwein' : 'Inflation'}</text>`;
        s += `<text x="${x(data.length - 1) + 10}" y="${y(v) + 13}" class="lc__endval">${WW.pct(v - 100)}</text>`;
      });
      // Fadenkreuz
      s += `<g class="lc__hover" style="display:none"><line class="lc__cross" y1="${m.t}" y2="${m.t + ih}"/><circle class="lc__hdot lc__hdot--gw" r="5" fill="${SERIES.gw.color}"/><circle class="lc__hdot lc__hdot--cpi" r="5" fill="${SERIES.cpi.color}"/></g>`;
      s += `<rect class="lc__hit" x="${m.l - 10}" y="${m.t}" width="${iw + 20}" height="${ih}" fill="transparent"/>`;
      svg.innerHTML = s;
      const old = wrap.querySelector('svg'); if (old) old.remove();
      wrap.prepend(svg);

      const hover = svg.querySelector('.lc__hover');
      const show = (i) => {
        idx = i;
        const d = data[i];
        hover.style.display = '';
        const cx = x(i);
        hover.querySelector('.lc__cross').setAttribute('x1', cx); hover.querySelector('.lc__cross').setAttribute('x2', cx);
        const hg = hover.querySelector('.lc__hdot--gw'), hc = hover.querySelector('.lc__hdot--cpi');
        if (d.gw != null) { hg.style.display = ''; hg.setAttribute('cx', cx); hg.setAttribute('cy', y(d.gw)); } else hg.style.display = 'none';
        hc.setAttribute('cx', cx); hc.setAttribute('cy', y(d.cpi));
        tip.replaceChildren(
          el('p', { class: 'lc__tiptitle', text: String(d.y) }),
          row(SERIES.gw.color, d.gw == null ? 'keine Märkte' : `${WW.euro(d.price)}`, d.gw == null ? 'Glühwein (Corona-Pause)' : `Glühwein · Index ${num(d.gw)}`),
          row(SERIES.cpi.color, `Index ${num(d.cpi)}`, `Verbraucherpreise${d.cpiProv ? ' (vorläufig)' : ''}`),
          d.gw != null ? el('p', { class: 'lc__tipnote', text: d.n ? `Median aus ${d.n} Märkten` : 'Glühweinpreisindex' }) : null);
        tip.hidden = false;
        const tw = tip.offsetWidth;
        let left = cx + 14; if (left + tw > W - 4) left = cx - tw - 14;
        tip.style.left = Math.max(4, left) + 'px';
        tip.style.top = m.t + 'px';
      };
      const hide = () => { hover.style.display = 'none'; tip.hidden = true; };
      const hit = svg.querySelector('.lc__hit');
      const nearest = (e) => { const r = svg.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; return Math.max(0, Math.min(data.length - 1, Math.round(((px - m.l) / iw) * (data.length - 1)))); };
      hit.addEventListener('pointermove', (e) => show(nearest(e)));
      hit.addEventListener('pointerdown', (e) => show(nearest(e)));
      hit.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
      wrap.onkeydown = (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); show(Math.max(0, idx - 1)); }
        if (e.key === 'ArrowRight') { e.preventDefault(); show(Math.min(data.length - 1, idx + 1)); }
        if (e.key === 'Escape') hide();
      };
      wrap.onfocus = () => show(idx);
      wrap.onblur = hide;
    }
    function row(color, value, label) {
      return el('div', { class: 'lc__row' }, el('span', { class: 'lc__key', style: { background: color } }), el('b', { text: value }), el('span', { text: label }));
    }
    draw();
    if ('ResizeObserver' in window) { let w0 = wrap.clientWidth; new ResizeObserver(() => { if (Math.abs(wrap.clientWidth - w0) > 4) { w0 = wrap.clientWidth; draw(); } }).observe(wrap); }
  }

  /* ---------------------------------------------------------
     Preismatrix: Markt × Jahr für ein Produkt
     --------------------------------------------------------- */
  const RAMP = ['#FBF0D9', '#F4DFB3', '#E9C887', '#D6AD60', '#B98B3E', '#8C6526'];
  const INK_ON = (i) => (i >= 4 ? '#FFFFFF' : '#2A1E12');
  function matrix(container, productId, ctx) {
    const prod = products.get(productId);
    const all = obs(null, productId);
    const marketsWith = P.priceMarkets.filter((m) => all.some((o) => o.m === m));
    const years = P.years;
    const vals = all.map((o) => o.v);
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const step = (v) => (hi === lo ? 2 : Math.min(RAMP.length - 1, Math.floor(((v - lo) / (hi - lo)) * (RAMP.length - 0.001))));
    const notes = [];
    const table = el('table', { class: 'pm' },
      el('caption', { class: 'sr-only', text: `${prod.label} (${prod.unit}) – Preise nach Markt und Jahr in Euro` }),
      el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'Markt' }), ...years.map((y) => el('th', { scope: 'col', text: String(y) })))),
      el('tbody', {}, ...marketsWith.map((mid) => {
        let prev = null;
        const mk = ctx.byId.get(mid);
        return el('tr', {},
          el('th', { scope: 'row' }, el('button', { type: 'button', class: 'pm__market', onclick: () => ctx.openMarket(mid) },
            el('span', { class: 'pm__dot', style: { '--c': ctx.cats.get(mk.category).color } }), SHORT[mid] || mk.name)),
          ...years.map((y) => {
            const o = all.find((x) => x.m === mid && x.y === y);
            if (!o) return el('td', { class: 'pm__empty', 'aria-label': `${SHORT[mid]} ${y}: kein belegter Wert` }, '–');
            const i = step(o.v);
            let trend = null;
            if (prev) trend = o.v > prev.v ? 'up' : o.v < prev.v ? 'dn' : 'eq';
            const diff = prev ? o.v - prev.v : 0;
            prev = o;
            let fn = null;
            if (o.note || o.derived) { notes.push({ o, n: notes.length + 1 }); fn = notes.length; }
            const own = srcsOf(o).includes('eigen');
            const label = `${SHORT[mid]} ${y}: ${WW.euro(o.v)}${trend && trend !== 'eq' ? `, ${diff > 0 ? 'plus' : 'minus'} ${WW.euro(Math.abs(diff))} gegenüber ${all.filter((x) => x.m === mid && x.y < y).pop().y}` : ''}. Quelle: ${srcsOf(o).map(fmtSrc).join(', ')}${o.seen ? ` (Besuch am ${WW.fmtDay(WW.parseDay(o.seen), { weekday: false, year: true })})` : ''}`;
            return el('td', { class: 'pm__cell' + (o.derived ? ' is-derived' : ''), style: { '--bg': RAMP[i], '--fg': INK_ON(i) }, title: label, tabindex: '0', 'aria-label': label },
              el('span', { class: 'pm__val', text: num(o.v, 2) }),
              trend && trend !== 'eq' ? icon(trend === 'up' ? 'i-up' : 'i-dn', 'ic pm__trend') : null,
              fn ? el('sup', { class: 'pm__fn', text: String(fn) }) : null,
              own ? el('span', { class: 'pm__own', title: 'Eigene Notiz vor Ort', 'aria-hidden': 'true' }) : null);
          }));
      })));
    // Spanne im jüngsten Jahr
    const latestYear = Math.max(...all.map((o) => o.y));
    const latest = all.filter((o) => o.y === latestYear).map((o) => o.v);
    const summary = el('p', { class: 'pm__summary' },
      el('b', { text: `${latestYear}: ` }),
      latest.length > 1 ? `${WW.euro(Math.min(...latest))} bis ${WW.euro(Math.max(...latest))} · Median ${WW.euro(median(latest))}` : `${WW.euro(latest[0])}`,
      ` (${prod.unit}${productId === 'pfand' ? '' : ', ohne Pfand'})`);
    const legend = el('div', { class: 'pm__legend', 'aria-hidden': 'true' },
      el('span', { text: WW.euro(lo) }), el('span', { class: 'pm__ramp' }, ...RAMP.map((c) => el('i', { style: { background: c } }))), el('span', { text: WW.euro(hi) }),
      el('span', { class: 'pm__legend-sep' }), icon('i-up', 'ic'), el('span', { text: 'teurer als zuletzt belegt' }), icon('i-dn', 'ic'), el('span', { text: 'günstiger' }),
      all.some((o) => srcsOf(o).includes('eigen')) ? [el('span', { class: 'pm__legend-sep' }), el('span', { class: 'pm__own pm__own--legend' }), el('span', { text: 'eigene Notiz vor Ort' })] : null);
    const fns = notes.length ? el('ol', { class: 'pm__notes' }, ...notes.map(({ o, n }) => el('li', { value: String(n) },
      el('b', { text: `${SHORT[o.m]} ${o.y}: ` }), `${o.note || ''}${o.derived && !(o.note || '').startsWith('abgeleitet') && !(o.note || '').startsWith('berechnet') ? ' (abgeleitet)' : ''} – `,
      ...srcLinks(srcsOf(o))))) : null;
    container.replaceChildren(summary, el('div', { class: 'pm__scroll' }, table), legend, fns);
  }

  /* ---------------------------------------------------------
     Overlay rendern
     --------------------------------------------------------- */
  let currentProduct = 'gluehwein';
  function render(panel, ctx) {
    const data = seriesData();
    const first = data.find((d) => d.price != null), last = data[data.length - 1];
    const gwPct = (last.price / first.price - 1) * 100;
    const cpiPct = (last.cpiRaw / data[0].cpiRaw - 1) * 100;
    const pfandObs = obs(null, 'pfand'), pfand = pfandObs.map((o) => o.v);
    const pfandYears = [...new Set(pfandObs.map((o) => o.y))];
    const pfandSpan = pfandYears.length > 1 ? `${pfandYears[0]}–${String(pfandYears[pfandYears.length - 1]).slice(2)}` : String(pfandYears[0]);

    const chartBox = el('div', { class: 'chart-box' });
    const tableBox = el('div', { class: 'chart-table', hidden: true });
    const toggle = el('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'aria-pressed': 'false', onclick: () => {
      const on = tableBox.hidden; tableBox.hidden = !on; chartBox.hidden = on; toggle.setAttribute('aria-pressed', String(on));
      toggle.replaceChildren(icon(on ? 'i-chart' : 'i-table'), on ? 'Als Diagramm' : 'Als Tabelle');
    } }, icon('i-table'), 'Als Tabelle');
    tableBox.append(el('table', { class: 'dtable' },
      el('thead', {}, el('tr', {}, ...['Jahr', 'Glühwein Köln', 'Index', 'Verbraucherpreise', 'Index', 'Grundlage'].map((h) => el('th', { scope: 'col', text: h })))),
      el('tbody', {}, ...data.map((d) => el('tr', {},
        el('th', { scope: 'row', text: String(d.y) }),
        el('td', { text: d.price == null ? '–' : WW.euro(d.price) }),
        el('td', { text: d.gw == null ? '–' : num(d.gw) }),
        el('td', { text: num(d.cpiRaw) + (d.cpiProv ? '*' : '') }),
        el('td', { text: num(d.cpi) }),
        el('td', { class: 'dtable__src' }, d.method, d.srcs.length ? ' – ' : '', ...d.srcs.flatMap((k, i) => [i ? ', ' : '', srcLink(k, src(k).publisher)])))))));

    const tabs = el('div', { class: 'ptabs', role: 'tablist', 'aria-label': 'Produkt wählen' });
    const more = el('div', { class: 'pmore', role: 'tablist', 'aria-label': 'Weitere Gerichte' }, el('span', { class: 'pmore__label', text: 'Weitere Gerichte:' }));
    const matrixBox = el('div', { class: 'pmatrix', role: 'tabpanel', id: 'pm-panel' });
    function selectProduct(id) {
      currentProduct = id;
      [...tabs.children, ...more.querySelectorAll('[data-id]')].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === id)));
      matrix(matrixBox, id, ctx);
    }
    P.products.filter((p) => obs(null, p.id).length).forEach((p) => {
      const count = new Set(obs(null, p.id).map((o) => o.m)).size;
      if (p.group === 'more') {
        more.append(el('button', { type: 'button', role: 'tab', class: 'pmore__chip', 'aria-controls': 'pm-panel', dataset: { id: p.id }, 'aria-selected': 'false', onclick: () => selectProduct(p.id), title: `${count} ${count === 1 ? 'Markt' : 'Märkte'}` }, p.label));
        return;
      }
      tabs.append(el('button', { type: 'button', role: 'tab', class: 'ptab', 'aria-controls': 'pm-panel', dataset: { id: p.id }, 'aria-selected': 'false', onclick: () => selectProduct(p.id) },
        el('svg', { class: 'ptab__art', viewBox: '0 0 64 64', 'aria-hidden': 'true', html: `<use href="#art-${p.icon}"/>` }),
        el('span', { class: 'ptab__label', text: p.label }), el('small', { text: p.unit })));
    });

    panel.replaceChildren(
      el('button', { type: 'button', class: 'overlay__close', 'aria-label': 'Schließen', 'data-close': '' }, icon('i-x')),
      el('header', { class: 'ov-head' },
        el('svg', { class: 'ov-head__art ov-head__art--steam', viewBox: '0 0 64 64', 'aria-hidden': 'true', html: '<use href="#art-mug"/>' }),
        el('div', {}, el('p', { class: 'eyebrow', text: 'Glühwein-Barometer' }),
          el('h2', { class: 'ov-title', id: 'prices-title', text: 'Was kostet der Kölner Advent?' }),
          el('p', { class: 'ov-sub', text: 'Glühwein, Mandeln, Reibekuchen & Co. – wie sich die Preise auf Kölner Weihnachtsmärkten entwickelt haben.' }))),
      el('div', { class: 'tiles' },
        tile('Glühwein 2026', WW.euro(last.price), 'typische Tasse (0,2 l), ohne Pfand'),
        tile(`Glühwein seit ${first.y}`, WW.pct(gwPct), `von ${WW.euro(first.price)} auf ${WW.euro(last.price)} – Inflation im selben Zeitraum: ${WW.pct(cpiPct)}`),
        tile('Tassenpfand', `${num(Math.min(...pfand), 0)}–${num(Math.max(...pfand), 0)} €`, `je nach Markt (${pfandSpan}) – Tasse zurückgeben oder als Andenken behalten`)),
      el('section', { class: 'psec' },
        el('div', { class: 'psec__head' },
          el('div', {}, el('h3', { class: 'psec__title', text: 'Glühwein vs. Inflation' }), el('p', { class: 'psec__sub', text: `Index, ${first.y} = 100 · Glühwein ${WW.pct(gwPct)}, Verbraucherpreise ${WW.pct(cpiPct)}` })),
          toggle),
        el('ul', { class: 'lc-legend' },
          el('li', {}, el('span', { class: 'lc-legend__key', style: { background: SERIES.gw.color } }), 'Glühwein Köln (typischer Preis)'),
          el('li', {}, el('span', { class: 'lc-legend__key', style: { background: SERIES.cpi.color } }), 'Verbraucherpreisindex Deutschland')),
        chartBox, tableBox,
        el('p', { class: 'psec__note', text: `${P.meta.method} Verbraucherpreise 2026: ${P.cpi.values[P.cpi.values.length - 1].note}.` })),
      el('section', { class: 'psec' },
        el('h3', { class: 'psec__title', text: 'Preise nach Markt und Jahr' }),
        el('p', { class: 'psec__sub', text: 'Wähle ein Produkt. Leere Felder heißen: kein belegter Wert – nicht „unverändert“.' }),
        tabs, more, matrixBox),
      el('section', { class: 'psec' },
        el('h3', { class: 'psec__title', text: 'Spartipps' }),
        el('ul', { class: 'tips' }, ...P.tips.map((t) => el('li', {},
          el('svg', { class: 'tips__art', viewBox: '0 0 64 64', 'aria-hidden': 'true', html: '<use href="#art-gingerbread"/>' }),
          el('p', {}, t.text, ' ', el('small', {}, `(${t.y}, `, srcLink(t.src, src(t.src).publisher), ')'),
            t.market ? el('button', { type: 'button', class: 'linkish', onclick: () => ctx.openMarket(t.market) }, ' Zum Markt →') : null))))),
      el('section', { class: 'psec psec--sources' },
        el('h3', { class: 'psec__title', text: 'Quellen & Methode' }),
        el('p', { class: 'psec__note', text: P.meta.note }),
        el('ul', { class: 'sources' }, ...Object.entries(P.sources).map(([k, s]) => el('li', {},
          srcLink(k, s.title), s.url ? ` – ${fmtSrc(k)}` : ' – Preise, die vor Ort notiert wurden')))),
    );
    lineChart(chartBox, data);
    selectProduct(currentProduct);
  }
  function tile(label, value, sub) {
    return el('div', { class: 'tile' }, el('p', { class: 'tile__label', text: label }), el('p', { class: 'tile__value', text: value }), el('p', { class: 'tile__sub', text: sub }));
  }

  /* ---------------------------------------------------------
     Kompakte Preisübersicht für die Detailansicht eines Marktes
     --------------------------------------------------------- */
  function marketSection(marketId, { openBarometer }) {
    const rows = P.products.map((p) => {
      const list = obs(marketId, p.id);
      if (!list.length) return null;
      return { p, last: list[list.length - 1], first: list.length > 1 ? list[0] : null };
    }).filter(Boolean);
    if (!rows.length) return null;
    const srcs = [...new Set(rows.flatMap((r) => [...srcsOf(r.last), ...(r.first ? srcsOf(r.first) : [])]))];
    const LIMIT = 6;
    const tbody = el('tbody', {}, ...rows.map(({ p, last, first }, idx) => {
      const diff = first ? last.v - first.v : 0;
      return el('tr', { class: idx >= LIMIT ? 'is-extra' : null, hidden: idx >= LIMIT ? true : null },
        el('th', { scope: 'row' }, el('svg', { class: 'mprices__art', viewBox: '0 0 64 64', 'aria-hidden': 'true', html: `<use href="#art-${p.icon}"/>` }),
          el('span', {}, p.label, el('small', { text: p.unit }))),
        el('td', {}, el('b', { text: p.id === 'pfand' && last.v === 0 ? 'kein Pfand' : WW.euro(last.v) }), el('small', { text: String(last.y) })),
        el('td', { class: 'mprices__trend' }, first
          ? [icon(diff > 0 ? 'i-up' : diff < 0 ? 'i-dn' : 'i-eq', 'ic'), el('span', { text: diff ? `${WW.euro(diff, { sign: true })} seit ${first.y}` : `stabil seit ${first.y}` })]
          : el('span', { class: 'muted', text: 'erster Wert' })));
    }));
    let toggle = null;
    if (rows.length > LIMIT) {
      const label = (open) => (open ? 'Weniger anzeigen' : `Alle ${rows.length} Preise anzeigen`);
      toggle = el('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'aria-expanded': 'false', onclick: () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        tbody.querySelectorAll('.is-extra').forEach((tr) => { tr.hidden = !open; });
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = label(open);
      } }, label(false));
    }
    return el('section', { class: 'dsec dsec--prices' },
      el('h3', {}, icon('i-mug'), 'Preise auf diesem Markt'),
      el('table', { class: 'mprices' },
        el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'Produkt' }), el('th', { scope: 'col', text: 'Zuletzt' }), el('th', { scope: 'col', text: 'Entwicklung' }))),
        tbody),
      toggle,
      el('p', { class: 'note' }, 'Quellen: ', ...srcLinks(srcs), '. Preise ohne Pfand, je Stand abweichend möglich.'),
      el('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: openBarometer }, icon('i-chart'), 'Alle Märkte im Glühwein-Barometer'));
  }

  WW.prices = { render, marketSection, typical };
})();
