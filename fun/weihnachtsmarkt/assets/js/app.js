/* Kölner Weihnachtswelt – Hauptanwendung: Karte, Liste, Filter, Detail, Pass */
(function () {
  'use strict';
  const WW = window.WW, D = window.WW_DATA, A = WW.art;
  const { el, icon, store } = WW;
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------------------------------------------------------
     Daten & Zustand
     --------------------------------------------------------- */
  const cats = new Map(D.categories.map((c) => [c.id, c]));
  const markets = D.markets.map(WW.prepareMarket);
  const byId = new Map(markets.map((m) => [m.id, m]));
  const districts = [...new Set(markets.map((m) => m.district))].sort((a, b) => a.localeCompare(b, 'de'));

  // Zeit simulieren (zum Testen): ?jetzt=2026-12-05T18:30
  const simParam = new URLSearchParams(location.search).get('jetzt');
  const simOffset = simParam && !isNaN(Date.parse(simParam)) ? Date.parse(simParam) - Date.now() : 0;
  const now = () => new Date(Date.now() + simOffset);

  const S = {
    q: '', district: null, cats: new Set(), when: 'all', date: null,
    free: false, access: false, fav: false, sort: 'smart',
    selected: null, detail: null, userPos: null,
    found: store.get('found', {}),            // { id: 'YYYY-MM-DD' }
    favs: new Set(store.get('favs', [])),
    snow: store.get('snow', !WW.reducedMotion()),
  };
  const mq = window.matchMedia('(max-width: 899px)');
  const isMobile = () => mq.matches;

  /* ---------------------------------------------------------
     Hilfen
     --------------------------------------------------------- */
  const catOf = (m) => cats.get(m.category);
  const foundCount = () => Object.keys(S.found).filter((id) => byId.has(id)).length;
  function toast(msg, ic = 'i-star') {
    const t = $('#toast');
    t.replaceChildren(icon(ic), el('span', { text: msg }));
    t.classList.remove('is-on'); void t.offsetWidth; t.classList.add('is-on');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('is-on'), 3600);
  }
  const STATUS_CLASS = { open: 'open', later: 'later', unknown: 'unknown', 'closed-now': 'closed', 'closed-today': 'closed', upcoming: 'upcoming', over: 'over' };
  function statusBadge(m, { long = false } = {}) {
    const st = WW.statusAt(m, now());
    const cls = 'status status--' + STATUS_CLASS[st.state] + (st.closingSoon ? ' status--soon' : '');
    const label = st.closingSoon ? `Schließt bald · ${st.sub}` : `${st.text}${st.sub ? ' · ' + st.sub : ''}`;
    return el('span', { class: cls }, el('span', { class: 'status__dot', 'aria-hidden': 'true' }), long ? label : label);
  }
  function weekendDays(d) {
    const wd = d.getDay();
    if (wd === 6) return [d, WW.addDays(d, 1)];
    if (wd === 0) return [d];
    const sat = WW.addDays(d, 6 - wd);
    return [WW.addDays(sat, -1), sat, WW.addDays(sat, 1)]; // Fr–So
  }

  /* ---------------------------------------------------------
     Filter
     --------------------------------------------------------- */
  function passesWhen(m) {
    const today = WW.startOfDay(now());
    switch (S.when) {
      case 'today': return WW.openOn(m, today);
      case 'now': return WW.statusAt(m, now()).state === 'open';
      case 'weekend': return weekendDays(today).some((d) => WW.openOn(m, d));
      case 'date': return S.date ? WW.openOn(m, S.date) : true;
      default: return true;
    }
  }
  function passesQuery(m) {
    if (S.district && m.district !== S.district) return false;
    if (!S.q) return true;
    const toks = WW.normalize(S.q).split(' ').filter(Boolean);
    return toks.every((t) => m._search.includes(t));
  }
  function passes(m, { ignoreCats = false } = {}) {
    if (!ignoreCats && S.cats.size && !S.cats.has(m.category) && !(m.tags || []).some((t) => S.cats.has(t))) return false;
    if (S.free && m.entry !== 'frei') return false;
    if (S.access && !['ja', 'teilweise'].includes(m.accessibility)) return false;
    if (S.fav && !S.favs.has(m.id)) return false;
    return passesQuery(m) && passesWhen(m);
  }
  const RANK = { open: 0, later: 1, unknown: 2, 'closed-now': 3, 'closed-today': 4, upcoming: 5, over: 6 };
  const SIZE_RANK = { xl: 0, l: 1, m: 2, s: 3 };
  function sorted(list) {
    const n = now();
    const arr = list.slice();
    if (S.sort === 'name') arr.sort((a, b) => a.name.localeCompare(b.name, 'de'));
    else if (S.sort === 'distance' && S.userPos) arr.sort((a, b) => WW.distanceKm(S.userPos, a.geo) - WW.distanceKm(S.userPos, b.geo));
    else if (S.sort === 'start') arr.sort((a, b) => (a._start - b._start) || a.name.localeCompare(b.name, 'de'));
    else {
      const dateCtx = S.when === 'date' && S.date;
      arr.sort((a, b) => {
        const ra = dateCtx ? (WW.openOn(a, S.date) ? 0 : 1) : RANK[WW.statusAt(a, n).state];
        const rb = dateCtx ? (WW.openOn(b, S.date) ? 0 : 1) : RANK[WW.statusAt(b, n).state];
        return ra - rb || SIZE_RANK[a.size] - SIZE_RANK[b.size] || a.name.localeCompare(b.name, 'de');
      });
    }
    return arr;
  }
  let visible = [];
  function applyFilters({ fit = false } = {}) {
    visible = sorted(markets.filter((m) => passes(m)));
    renderChips();
    renderList();
    renderMarkers();
    if (fit && visible.length) fitTo(visible);
    store.set('filters', { cats: [...S.cats], when: S.when === 'date' ? 'all' : S.when, free: S.free, access: S.access, sort: S.sort });
  }

  /* ---------------------------------------------------------
     Kopfbereich: Begrüßung, Lichter, Schnee
     --------------------------------------------------------- */
  function renderGreeting() {
    const n = now(), today = WW.startOfDay(n);
    const xmas = new Date(n.getFullYear(), 11, 24);
    const days = Math.round((xmas - today) / 864e5);
    const openToday = markets.filter((m) => WW.openOn(m, today)).length;
    const openNow = markets.filter((m) => WW.statusAt(m, n).state === 'open').length;
    let line = '';
    if (days > 1 && days < 40) line = `noch ${days} Tage bis Heiligabend`;
    else if (days === 1) line = 'morgen ist Heiligabend!';
    else if (days === 0) line = 'Frohe Weihnachten!';
    const g = $('#greeting');
    g.replaceChildren(
      el('span', { class: 'greeting__date' }, `${WW.DAY_LONG[WW.JS_DAYS[n.getDay()]]}, ${n.getDate()}. ${WW.MONTHS[n.getMonth()]}`),
      line ? el('span', { class: 'greeting__count' }, line) : null,
      el('span', { class: 'greeting__open' }, el('b', { text: String(openNow) }), ` jetzt geöffnet · ${openToday} heute`),
    );
    $('#brand-sub').textContent = `${markets.length} Weihnachtsmärkte · Saison 2026`;
  }

  /* ---------------------------------------------------------
     Chips (Wann? / Marktart / Extras)
     --------------------------------------------------------- */
  function chip({ label, pressed, onClick, cls = '', count, dot, ic, title }) {
    return el('button', { type: 'button', class: 'chip ' + cls, 'aria-pressed': pressed ? 'true' : 'false', onclick: onClick, title },
      dot ? el('span', { class: 'chip__dot', style: { '--c': dot } }, ic ? icon(ic) : null) : (ic ? icon(ic) : null),
      el('span', { class: 'chip__label', text: label }),
      count != null ? el('span', { class: 'chip__count', text: String(count) }) : null);
  }
  function renderChips() {
    const today = WW.startOfDay(now());
    const base = (fn) => markets.filter((m) => { const w = S.when; S.when = fn; const ok = passes(m); S.when = w; return ok; }).length;
    const when = $('#when-chips');
    const dateLabel = S.when === 'date' && S.date ? WW.fmtDay(S.date) : 'Datum wählen';
    when.replaceChildren(
      chip({ label: 'Alle Termine', pressed: S.when === 'all', onClick: () => setWhen('all') }),
      chip({ label: 'Jetzt offen', pressed: S.when === 'now', count: base('now'), cls: 'chip--now', onClick: () => setWhen('now') }),
      chip({ label: 'Heute', pressed: S.when === 'today', count: base('today'), onClick: () => setWhen('today') }),
      chip({ label: today.getDay() === 0 || today.getDay() === 6 ? 'Dieses Wochenende' : 'Wochenende', pressed: S.when === 'weekend', count: base('weekend'), onClick: () => setWhen('weekend') }),
      chip({ label: dateLabel, pressed: S.when === 'date', ic: 'i-calendar', cls: 'chip--date', onClick: openDatePicker }),
    );
    const cr = $('#cat-chips');
    const catCount = (id) => markets.filter((m) => (m.category === id || (m.tags || []).includes(id)) && passes(m, { ignoreCats: true })).length;
    cr.replaceChildren(
      ...D.categories.map((c) => chip({
        label: c.short, pressed: S.cats.has(c.id), dot: c.color, ic: 'i-' + c.icon, count: catCount(c.id), cls: 'chip--cat' + (c.id === 'lgbtq' ? ' chip--rainbow' : ''), title: c.desc,
        onClick: () => { S.cats.has(c.id) ? S.cats.delete(c.id) : S.cats.add(c.id); applyFilters({ fit: true }); },
      })),
      el('span', { class: 'chips__sep', 'aria-hidden': 'true' }),
      chip({ label: 'Eintritt frei', ic: 'i-ticket', pressed: S.free, onClick: () => { S.free = !S.free; applyFilters(); } }),
      chip({ label: 'Barrierefrei', ic: 'i-access', pressed: S.access, onClick: () => { S.access = !S.access; applyFilters(); }, title: 'Nur Märkte mit bestätigter Barrierefreiheit' }),
      chip({ label: 'Gemerkt', ic: 'i-heart', pressed: S.fav, count: S.favs.size || null, onClick: () => { S.fav = !S.fav; applyFilters({ fit: true }); } }),
    );
  }
  function setWhen(w) {
    S.when = S.when === w && w !== 'all' ? 'all' : w;
    if (S.when !== 'date') S.date = null;
    applyFilters({ fit: S.when !== 'all' });
  }

  /* ---------------------------------------------------------
     Suche mit Vorschlägen
     --------------------------------------------------------- */
  function setupSearch() {
    const input = $('#search'), list = $('#suggest'), clear = $('#search-clear');
    let active = -1, items = [];
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; };
    function update() {
      const q = input.value.trim();
      clear.hidden = !q && !S.district;
      S.q = q; S.district = null;
      applyFilters();
      if (!q) { close(); return; }
      const nq = WW.normalize(q);
      const ds = districts.filter((d) => WW.normalize(d).includes(nq)).slice(0, 3);
      const ms = markets.filter((m) => nq.split(' ').every((t) => m._search.includes(t))).slice(0, 6);
      items = [...ds.map((d) => ({ type: 'district', d })), ...ms.map((m) => ({ type: 'market', m }))];
      list.replaceChildren(...items.map((it, i) => {
        const li = el('li', { role: 'option', id: 'sg-' + i, class: 'suggest__item', 'aria-selected': 'false', onmousedown: (e) => { e.preventDefault(); pick(it); } });
        if (it.type === 'district') {
          const n = markets.filter((m) => m.district === it.d).length;
          li.append(icon('i-pin', 'ic suggest__ic'), el('span', { class: 'suggest__main' }, el('b', { text: it.d }), el('small', { text: `Stadtteil · ${n} ${n === 1 ? 'Markt' : 'Märkte'}` })));
        } else {
          const c = catOf(it.m);
          li.append(el('span', { class: 'suggest__dot', style: { '--c': c.color } }, icon('i-' + c.icon)), el('span', { class: 'suggest__main' }, el('b', { text: it.m.name }), el('small', { text: `${it.m.district} · ${c.short}` })));
        }
        return li;
      }));
      if (!items.length) list.replaceChildren(el('li', { class: 'suggest__none', text: 'Nichts gefunden – versuch es mit einem Stadtteil wie „Ehrenfeld“.' }));
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
    }
    function pick(it) {
      close();
      if (it.type === 'district') {
        input.value = it.d; S.q = ''; S.district = it.d; clear.hidden = false;
        applyFilters({ fit: true });
        toast(`${visible.length} ${visible.length === 1 ? 'Markt' : 'Märkte'} in ${it.d}`, 'i-pin');
      } else {
        openMarket(it.m.id, { detail: true });
      }
      input.blur();
    }
    function move(d) {
      if (list.hidden || !items.length) return;
      active = (active + d + items.length) % items.length;
      [...list.children].forEach((li, i) => li.setAttribute('aria-selected', i === active ? 'true' : 'false'));
      input.setAttribute('aria-activedescendant', 'sg-' + active);
    }
    input.addEventListener('input', WW.debounce(update, 120));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { if (active >= 0) { e.preventDefault(); pick(items[active]); } else { close(); input.blur(); if (isMobile()) setSheet('half'); } }
      else if (e.key === 'Escape') close();
    });
    input.addEventListener('blur', () => setTimeout(close, 150));
    clear.addEventListener('click', () => { input.value = ''; S.q = ''; S.district = null; clear.hidden = true; close(); applyFilters({ fit: true }); input.focus(); });
  }

  /* ---------------------------------------------------------
     Karte
     --------------------------------------------------------- */
  /* Kartenkacheln – zentral konfigurierbar. Für eine öffentliche Website mit viel
     Verkehr einen Anbieter mit eigenem API-Schlüssel eintragen (siehe README). */
  const TILES = {
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    labels: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Karte: <a href="https://www.esri.com/">Esri</a>, HERE, Garmin, © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende',
  };
  let map, cluster, markerById = new Map(), userMarker = null;
  function setupMap() {
    map = L.map('map', {
      zoomControl: false, minZoom: 10, maxZoom: 18, zoomSnap: 0.5,
      maxBounds: [[50.72, 6.6], [51.16, 7.32]], maxBoundsViscosity: 0.8,
      tapTolerance: 18, worldCopyJump: false,
    }).setView([50.9385, 6.9575], isMobile() ? 12 : 13);
    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Hineinzoomen', zoomOutTitle: 'Herauszoomen' }).addTo(map);
    map.attributionControl.setPrefix(false);

    // Nachtblauer Hintergrund unter den Kacheln – die grauen Kacheln übernehmen per
    // mix-blend-mode "luminosity" dessen Farbton (siehe .leaflet-tile-pane im CSS).
    const bg = map.createPane('nightbg');
    bg.style.zIndex = 150;
    bg.appendChild(el('div', { class: 'nightbg' }));
    const labels = map.createPane('labels');
    labels.style.zIndex = 390;
    labels.style.pointerEvents = 'none';
    L.tileLayer(TILES.base, { maxZoom: 19, maxNativeZoom: 16, attribution: TILES.attribution }).addTo(map);
    // Beschriftungen nur bis zur nativen Zoomstufe – hochskaliert würden sie unscharf
    if (TILES.labels) L.tileLayer(TILES.labels, { maxZoom: 16, maxNativeZoom: 16, pane: 'labels' }).addTo(map);
    WW.map = map;

    cluster = L.markerClusterGroup({
      maxClusterRadius: (z) => (z < 12 ? 54 : 38), disableClusteringAtZoom: 15, showCoverageOnHover: false,
      spiderfyOnMaxZoom: true, zoomToBoundsOnClick: true, animate: !WW.reducedMotion(),
      iconCreateFunction: (cl) => {
        const ms = cl.getAllChildMarkers();
        const { size, html } = A.clusterHtml(ms.length, ms.map((mk) => catOf(byId.get(mk.options.wwId)).color));
        return L.divIcon({ html, className: 'cl-wrap', iconSize: [size, size] });
      },
    });
    markets.forEach((m) => {
      const mk = L.marker([m.geo.lat, m.geo.lng], { wwId: m.id, keyboard: true, title: m.name, riseOnHover: true, icon: makeIcon(m) });
      mk.on('click', () => openMarket(m.id, { from: 'map' }));
      markerById.set(m.id, mk);
    });
    map.addLayer(cluster);
    map.on('popupclose', () => { if (S.selected) { const id = S.selected; S.selected = null; refreshIcon(id); } });
  }
  function makeIcon(m) {
    const c = catOf(m), sz = { xl: 50, l: 42, m: 36, s: 31 }[m.size] || 32;
    const dim = S.when === 'all' && !WW.openOn(m, WW.startOfDay(now()));
    return L.divIcon({
      html: A.markerHtml(m, c, { discovered: !!S.found[m.id], dim, selected: S.selected === m.id }),
      className: 'mk-wrap', iconSize: [sz, sz * 1.05], iconAnchor: [sz / 2, sz * 0.98], popupAnchor: [0, -sz * 0.86],
    });
  }
  function refreshIcon(id) {
    const mk = markerById.get(id); const m = byId.get(id);
    if (!mk || !m) return;
    mk.setIcon(makeIcon(m));
    const elx = mk.getElement();
    if (elx) elx.setAttribute('aria-label', `${m.name}, ${catOf(m).label}`);
  }
  function renderMarkers() {
    if (!map) return;
    cluster.clearLayers();
    const layers = visible.map((m) => { const mk = markerById.get(m.id); mk.setIcon(makeIcon(m)); return mk; });
    cluster.addLayers(layers);
    layers.forEach((mk) => { const e = mk.getElement(); const m = byId.get(mk.options.wwId); if (e) e.setAttribute('aria-label', `${m.name}, ${catOf(m).label}`); });
  }
  function fitTo(list) {
    if (!map) return;
    const b = L.latLngBounds(list.map((m) => [m.geo.lat, m.geo.lng]));
    const pad = isMobile() ? { paddingTopLeft: [30, 190], paddingBottomRight: [30, sheetPeek() + 30] } : { padding: [60, 60] };
    if (list.length === 1) map.flyTo(b.getCenter(), 15, { duration: WW.reducedMotion() ? 0 : 0.8 });
    else map.flyToBounds(b, { ...pad, maxZoom: 15, duration: WW.reducedMotion() ? 0 : 0.8 });
  }

  function popupContent(m) {
    const c = catOf(m);
    const wrap = el('div', { class: 'pop' });
    wrap.append(
      el('div', { class: 'pop__kicker' }, el('span', { class: 'pop__dot', style: { '--c': c.color } }), `${c.label} · ${m.district}`),
      el('h3', { class: 'pop__title', text: m.name }),
      statusBadge(m),
      el('ul', { class: 'pop__facts' },
        el('li', {}, icon('i-calendar'), el('span', { text: WW.seasonText(m) })),
        el('li', {}, icon('i-ticket'), el('span', { text: m.entry === 'frei' ? 'Eintritt frei' : 'Eintritt: keine Angabe' })),
        el('li', {}, icon('i-pin'), el('span', { text: m.address }))),
      el('div', { class: 'pop__actions' },
        el('button', { type: 'button', class: 'btn btn--primary btn--sm', onclick: () => openMarket(m.id, { detail: true }) }, 'Details ansehen'),
        el('a', { class: 'btn btn--ghost btn--sm', href: routeUrl(m), target: '_blank', rel: 'noopener' }, icon('i-route'), 'Route')),
    );
    return wrap;
  }
  const routeUrl = (m) => `https://www.google.com/maps/dir/?api=1&destination=${m.geo.lat},${m.geo.lng}`;
  const osmUrl = (m) => `https://www.openstreetmap.org/?mlat=${m.geo.lat}&mlon=${m.geo.lng}#map=17/${m.geo.lat}/${m.geo.lng}`;

  /** Markt auswählen: Karte, Popup und optional Detailansicht */
  function openMarket(id, { detail = false, from = '' } = {}) {
    const m = byId.get(id);
    if (!m) return;
    if (!map) { S.selected = id; highlightCard(id); if (detail) showDetail(id); return; }
    const prev = S.selected;
    S.selected = id;
    if (prev && prev !== id) refreshIcon(prev);
    // Falls durch Filter ausgeblendet: Marker trotzdem zeigen
    let mk = markerById.get(id);
    if (!cluster.hasLayer(mk)) cluster.addLayer(mk);
    refreshIcon(id);
    const showPopup = () => {
      mk = markerById.get(id);
      const pop = L.popup({
        className: 'ww-popup', maxWidth: 300, minWidth: 250, closeButton: true, autoPan: true,
        autoPanPaddingTopLeft: L.point(16, isMobile() ? 200 : 70), autoPanPaddingBottomRight: L.point(16, isMobile() ? sheetPeek() + 24 : 24),
      }).setContent(popupContent(m));
      mk.unbindPopup(); mk.bindPopup(pop).openPopup();
    };
    const targetZoom = Math.max(map.getZoom(), 15);
    if (from === 'map') showPopup();
    else {
      map.once('moveend', () => cluster.zoomToShowLayer(mk, showPopup));
      map.flyTo([m.geo.lat, m.geo.lng], targetZoom, { duration: WW.reducedMotion() ? 0 : 0.9 });
    }
    highlightCard(id);
    if (detail) showDetail(id);
    else if (isMobile() && from === 'map') setSheet('peek');
  }

  /* ---------------------------------------------------------
     Liste
     --------------------------------------------------------- */
  let thumbObserver = null;
  function renderList() {
    const ol = $('#results');
    const n = now();
    const total = markets.length;
    const parts = [];
    if (S.when === 'now') parts.push('jetzt geöffnet');
    if (S.when === 'today') parts.push('heute geöffnet');
    if (S.when === 'weekend') parts.push('am Wochenende');
    if (S.when === 'date' && S.date) parts.push(`am ${WW.fmtDay(S.date)}`);
    if (S.district) parts.push(`in ${S.district}`);
    $('#list-count').replaceChildren(el('b', { text: String(visible.length) }), ` von ${total} Märkten${parts.length ? ' ' + parts.join(', ') : ''}`);
    if (thumbObserver) thumbObserver.disconnect();
    thumbObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { const img = e.target; img.src = A.sceneUrl(byId.get(img.dataset.id), catOf(byId.get(img.dataset.id))); thumbObserver.unobserve(img); } });
    }, { root: null, rootMargin: '200px' }) : null;

    ol.replaceChildren(...visible.map((m) => {
      const c = catOf(m);
      const img = el('img', { class: 'card__img', alt: '', width: '96', height: '96', dataset: { id: m.id }, decoding: 'async' });
      if (thumbObserver) thumbObserver.observe(img); else img.src = A.sceneUrl(m, c);
      const meta = [WW.seasonText(m)];
      if (m.entry === 'frei') meta.push('Eintritt frei');
      if (S.userPos) meta.push(WW.fmtKm(WW.distanceKm(S.userPos, m.geo)));
      const fav = S.favs.has(m.id);
      const li = el('li', { class: 'card' + (S.selected === m.id ? ' is-selected' : ''), dataset: { id: m.id } },
        el('button', { type: 'button', class: 'card__main', onclick: () => openMarket(m.id, { detail: true }), 'aria-label': `${m.name} – Details öffnen` },
          el('span', { class: 'card__thumb', style: { '--c': c.color } }, img, el('span', { class: 'card__badge', style: { '--c': c.color } }, icon('i-' + c.icon))),
          el('span', { class: 'card__body' },
            el('span', { class: 'card__kicker', text: `${c.short} · ${m.district}` }),
            el('span', { class: 'card__title', text: m.name }),
            statusBadge(m),
            el('span', { class: 'card__meta', text: meta.join(' · ') }))),
        el('button', { type: 'button', class: 'card__fav', 'aria-pressed': fav ? 'true' : 'false', 'aria-label': fav ? `${m.name} nicht mehr merken` : `${m.name} merken`, onclick: (e) => { e.stopPropagation(); toggleFav(m.id); } }, icon(fav ? 'i-heart' : 'i-heart-o')),
        S.found[m.id] ? el('span', { class: 'card__found', title: 'Schon entdeckt' }, icon('i-star')) : null,
      );
      return li;
    }));
    const empty = $('#empty');
    empty.hidden = visible.length > 0;
    if (!visible.length) {
      empty.replaceChildren(
        el('svg', { class: 'empty__art', viewBox: '0 0 64 64', 'aria-hidden': 'true', html: '<use href="#art-mug"/>' }),
        el('p', { class: 'empty__title', text: 'Hier ist gerade kein Markt.' }),
        el('p', { text: S.when === 'now' ? 'Gerade hat keiner der gefilterten Märkte geöffnet – schau, was heute noch öffnet.' : 'Lockere die Filter oder such nach einem anderen Stadtteil.' }),
        el('button', { type: 'button', class: 'btn btn--primary', onclick: resetFilters }, 'Alle Filter zurücksetzen'),
      );
    }
    void n;
  }
  function highlightCard(id) {
    document.querySelectorAll('.card.is-selected').forEach((c) => c.classList.remove('is-selected'));
    const card = document.querySelector(`.card[data-id="${CSS.escape(id)}"]`);
    if (card) card.classList.add('is-selected');
  }
  function resetFilters() {
    Object.assign(S, { q: '', district: null, when: 'all', date: null, free: false, access: false, fav: false });
    S.cats.clear();
    $('#search').value = ''; $('#search-clear').hidden = true;
    applyFilters({ fit: true });
  }
  function toggleFav(id) {
    if (S.favs.has(id)) { S.favs.delete(id); toast('Von der Merkliste entfernt', 'i-heart-o'); }
    else { S.favs.add(id); toast('Auf die Merkliste gesetzt', 'i-heart'); }
    store.set('favs', [...S.favs]);
    applyFilters();
    if (S.detail === id) renderDetail(byId.get(id));
  }

  /* ---------------------------------------------------------
     Bottom Sheet (mobil)
     --------------------------------------------------------- */
  const sheet = () => $('#sheet');
  const sheetPeek = () => (isMobile() ? 148 : 0);
  function setSheet(state) {
    if (!isMobile()) return;
    sheet().dataset.state = state;
    sheet().style.removeProperty('--drag');
    $('#sheet-handle').setAttribute('aria-expanded', state === 'peek' ? 'false' : 'true');
  }
  function setupSheet() {
    const sh = sheet(), grip = $('#sheet-grip'), handle = $('#sheet-handle');
    const heights = () => {
      const full = sh.getBoundingClientRect().height;
      return { peek: full - sheetPeek(), half: full * 0.45, full: 0 };
    };
    handle.addEventListener('click', () => {
      if (drag && drag.moved) return;
      const st = sh.dataset.state;
      setSheet(st === 'peek' ? 'half' : st === 'half' ? 'full' : 'peek');
    });
    let drag = null;
    const start = (e) => {
      if (!isMobile()) return;
      const hs = heights();
      drag = { y0: e.clientY, base: hs[sh.dataset.state] ?? hs.peek, hs, moved: false, t0: performance.now() };
      sh.classList.add('is-dragging');
      e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!drag) return;
      const dy = e.clientY - drag.y0;
      if (Math.abs(dy) > 4) drag.moved = true;
      const y = Math.max(0, Math.min(drag.hs.peek, drag.base + dy));
      sh.style.setProperty('--drag', y + 'px');
    };
    const end = (e) => {
      if (!drag) return;
      sh.classList.remove('is-dragging');
      const dy = e.clientY - drag.y0, v = dy / Math.max(1, performance.now() - drag.t0);
      const y = Math.max(0, Math.min(drag.hs.peek, drag.base + dy));
      let st;
      if (Math.abs(v) > 0.5 && drag.moved) st = v < 0 ? (y < drag.hs.half ? 'full' : 'half') : (y > drag.hs.half ? 'peek' : 'half');
      else st = Object.entries(drag.hs).sort((a, b) => Math.abs(a[1] - y) - Math.abs(b[1] - y))[0][0];
      if (drag.moved) setSheet(st);
      setTimeout(() => { drag = null; }, 0);
    };
    [grip, $('.list-head')].forEach((t) => {
      t.addEventListener('pointerdown', start);
      t.addEventListener('pointermove', move);
      t.addEventListener('pointerup', end);
      t.addEventListener('pointercancel', end);
    });
    // In "peek" scrollt man die Liste nicht – erst aufklappen
    $('#view-list').addEventListener('wheel', () => { if (isMobile() && sh.dataset.state === 'peek') setSheet('half'); }, { passive: true });
  }

  /* ---------------------------------------------------------
     Detailansicht
     --------------------------------------------------------- */
  function showDetail(id) {
    const m = byId.get(id);
    if (!m) return;
    S.detail = id;
    if (location.hash !== '#markt/' + id) history.pushState({ detail: id }, '', '#markt/' + id);
    const firstTime = discover(id);
    renderDetail(m, { firstTime });
    $('#view-list').hidden = true;
    document.body.classList.add('is-detail');
    const v = $('#view-detail');
    v.hidden = false;
    v.scrollTop = 0;
    $('.sheet__views').scrollTop = 0;
    setSheet('full');
    requestAnimationFrame(() => { const h = $('#detail-title'); if (h) h.focus({ preventScroll: true }); });
    document.title = `${m.name} – Kölner Weihnachtswelt`;
  }
  function closeDetail({ fromHistory = false } = {}) {
    if (!S.detail) return;
    const id = S.detail;
    S.detail = null;
    $('#view-detail').hidden = true;
    $('#view-list').hidden = false;
    document.body.classList.remove('is-detail');
    document.title = 'Kölner Weihnachtswelt – alle Weihnachtsmärkte 2026 auf einer Karte';
    if (!fromHistory && location.hash.startsWith('#markt/')) history.pushState({}, '', location.pathname + location.search);
    setSheet('half');
    const card = document.querySelector(`.card[data-id="${CSS.escape(id)}"] .card__main`);
    if (card) { card.scrollIntoView({ block: 'nearest' }); card.focus({ preventScroll: true }); }
  }

  function gallery(m, c) {
    const imgs = (m.images || []).map((k) => D.images[k]).filter(Boolean);
    const fig = el('figure', { class: 'hero' });
    if (!imgs.length) {
      fig.append(el('img', { class: 'hero__img', src: A.sceneUrl(m, c), alt: `Illustration: ${m.name}` }),
        el('figcaption', { class: 'hero__cap' }, icon('i-sparkle'), 'Illustration'));
      return fig;
    }
    const track = el('div', { class: 'hero__track', tabindex: '0', 'aria-label': 'Fotos, seitlich wischen' });
    imgs.forEach((im, i) => {
      track.append(el('div', { class: 'hero__slide' },
        el('img', {
          class: 'hero__img', src: im.srcSmall, srcset: `${im.srcSmall} 500w, ${im.src} 960w`, sizes: '(max-width: 899px) 100vw, 440px',
          alt: im.alt, loading: i === 0 ? 'eager' : 'lazy', decoding: 'async', width: '960', height: Math.round(960 * im.h / im.w),
          onerror: (e) => { e.target.closest('.hero__slide').replaceChildren(el('img', { class: 'hero__img', src: A.sceneUrl(m, c), alt: `Illustration: ${m.name}` })); },
        }),
        el('figcaption', { class: 'hero__cap' }, icon('i-camera'),
          el('a', { href: im.page, target: '_blank', rel: 'noopener', text: `${im.isVenue ? 'Ort des Marktes · ' : ''}Foto: ${im.credit}` }), ` · `,
          el('a', { href: im.licenseUrl || im.page, target: '_blank', rel: 'noopener', text: im.license }))));
    });
    fig.append(track);
    if (imgs.length > 1) {
      const dots = el('div', { class: 'hero__dots', 'aria-hidden': 'true' }, ...imgs.map((_, i) => el('span', { class: i === 0 ? 'is-on' : '' })));
      track.addEventListener('scroll', WW.debounce(() => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        [...dots.children].forEach((d, k) => d.classList.toggle('is-on', k === i));
      }, 60));
      fig.append(dots, el('span', { class: 'hero__count' }, icon('i-camera'), `${imgs.length} Fotos`));
    }
    return fig;
  }

  function renderDetail(m, { firstTime = false } = {}) {
    const c = catOf(m), n = now(), today = WW.startOfDay(n);
    const v = $('#view-detail');
    const fav = S.favs.has(m.id);
    const st = WW.statusAt(m, n);
    const todayIvs = WW.intervalsOn(m, today);

    const bar = el('div', { class: 'detail__bar' },
      el('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => history.length > 1 && location.hash.startsWith('#markt/') ? history.back() : closeDetail() }, icon('i-back'), 'Alle Märkte'),
      el('div', { class: 'detail__bar-actions' },
        el('button', { type: 'button', class: 'icon-btn', 'aria-pressed': fav ? 'true' : 'false', 'aria-label': fav ? 'Nicht mehr merken' : 'Merken', title: fav ? 'Gemerkt' : 'Merken', onclick: () => toggleFav(m.id) }, icon(fav ? 'i-heart' : 'i-heart-o')),
        el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Teilen', title: 'Teilen', onclick: () => share(m) }, icon('i-share'))));

    const tags = [c, ...(m.tags || []).map((t) => cats.get(t))].filter(Boolean);
    const head = el('header', { class: 'detail__head' },
      el('div', { class: 'detail__tags' }, ...tags.map((t) => el('span', { class: 'tag' + (t.id === 'lgbtq' ? ' tag--rainbow' : ''), style: { '--c': t.color } }, icon('i-' + t.icon), t.label))),
      el('h2', { class: 'detail__title', id: 'detail-title', tabindex: '-1', text: m.name }),
      el('p', { class: 'detail__teaser', text: m.teaser }),
      el('div', { class: 'detail__status' }, statusBadge(m, { long: true }), st.closingSoon ? el('span', { class: 'hint', text: 'Letzte Runde Glühwein!' }) : null));

    // Fakten
    const facts = el('dl', { class: 'facts' },
      fact('i-calendar', 'Zeitraum', WW.seasonText(m)),
      fact('i-clock', 'Heute', todayIvs ? todayIvs.map(WW.fmtInterval).join(', ') : (st.next ? `geschlossen · wieder ${WW.relDay(st.next, today)}` : 'geschlossen')),
      fact('i-ticket', 'Eintritt', m.entry === 'frei' ? 'Kostenlos' : 'Keine Angabe', m.entryNote),
      fact('i-access', 'Barrierefreiheit', { ja: 'Ja', teilweise: 'Teilweise', unbekannt: 'Unbekannt' }[m.accessibility] || 'Unbekannt', m.accessibilityNote));

    // Öffnungszeiten
    const rows = WW.hoursRows(m);
    const wdToday = WW.JS_DAYS[today.getDay()];
    const hoursSec = el('section', { class: 'dsec' }, el('h3', {}, icon('i-clock'), 'Öffnungszeiten'));
    if (rows) {
      hoursSec.append(el('table', { class: 'hours' }, el('tbody', {}, ...rows.map((r) => el('tr', { class: r.keys.includes(wdToday) && WW.inSeason(m, today) ? 'is-today' : '' },
        el('th', { scope: 'row', text: r.days }), el('td', { text: r.text }))))));
    } else hoursSec.append(el('p', { class: 'muted', text: 'Uhrzeiten sind nicht bekannt – bitte beim Veranstalter nachsehen.' }));
    const specials = Object.entries(m.special || {}).filter(([k]) => !k.startsWith('2027-01') || k === '2027-01-01');
    const notes = [];
    if (m.hoursNote) notes.push(m.hoursNote);
    if ((m.closed || []).length) notes.push('Geschlossen: ' + m.closed.map((k) => WW.fmtDay(WW.parseDay(k))).join(', ') + '.');
    if (specials.length && !m.hoursNote) notes.push('Sonderzeiten: ' + specials.map(([k, val]) => `${WW.fmtDay(WW.parseDay(k))} ${val} Uhr`).join(', ') + '.');
    notes.forEach((t) => hoursSec.append(el('p', { class: 'note', text: t })));
    if (m._ranges.length > 1) hoursSec.append(el('ul', { class: 'ranges' }, ...m._ranges.map((r) => el('li', {}, icon('i-calendar'), WW.fmtRange(r.from, r.to)))));
    if (m._ranges.some((r) => r.openEnd)) hoursSec.append(el('p', { class: 'note', text: 'Das Saisonende ist offen – in der Karte wird der Markt bis zum 23. Dezember als geöffnet geführt.' }));

    // Beschreibung & Besonderheiten
    const about = el('section', { class: 'dsec' }, el('h3', {}, icon('i-star'), 'Über den Markt'),
      el('p', { class: 'prose', text: m.description }),
      (m.features || []).length ? el('ul', { class: 'features' }, ...m.features.map((f) => el('li', { text: f }))) : null);

    // Preise
    const priceSec = WW.prices && m.prices ? WW.prices.marketSection(m.prices, { openBarometer: () => openOverlay('prices') }) : null;

    // Anfahrt
    const where = el('section', { class: 'dsec' }, el('h3', {}, icon('i-pin'), 'Adresse & Anfahrt'),
      el('p', { class: 'address', text: m.address }),
      m.approx ? el('p', { class: 'note', text: 'Kartenposition ungefähr – genauen Ort bitte beim Veranstalter prüfen.' }) : null,
      el('div', { class: 'btn-row' },
        el('a', { class: 'btn btn--primary', href: routeUrl(m), target: '_blank', rel: 'noopener' }, icon('i-route'), 'Route planen'),
        el('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { if (isMobile()) setSheet('peek'); openMarket(m.id, {}); } }, icon('i-pin'), 'Auf der Karte'),
        el('a', { class: 'btn btn--ghost', href: osmUrl(m), target: '_blank', rel: 'noopener' }, 'OpenStreetMap')));

    // Website
    const web = el('section', { class: 'dsec' }, el('h3', {}, icon('i-globe'), 'Website'),
      m.website
        ? el('a', { class: 'weblink', href: m.website, target: '_blank', rel: 'noopener' }, el('span', { text: m.websiteLabel || new URL(m.website).hostname.replace(/^www\./, '') }), icon('i-ext'))
        : el('p', { class: 'muted' }, 'Keine offizielle Website hinterlegt. ',
          el('a', { href: `https://duckduckgo.com/?q=${encodeURIComponent(m.name + ' Köln 2026')}`, target: '_blank', rel: 'noopener', text: 'Im Web suchen' })));

    // In der Nähe
    const near = markets.filter((x) => x.id !== m.id && WW.openOn(x, today))
      .map((x) => ({ x, d: WW.distanceKm(m.geo, x.geo) })).sort((a, b) => a.d - b.d).slice(0, 3);
    const nearSec = near.length ? el('section', { class: 'dsec' }, el('h3', {}, icon('i-sparkle'), 'Heute in der Nähe geöffnet'),
      el('ul', { class: 'near' }, ...near.map(({ x, d }) => el('li', {}, el('button', { type: 'button', class: 'near__btn', onclick: () => openMarket(x.id, { detail: true }) },
        el('span', { class: 'near__dot', style: { '--c': catOf(x).color } }, icon('i-' + catOf(x).icon)),
        el('span', { class: 'near__name', text: x.name }),
        el('span', { class: 'near__km', text: WW.fmtKm(d) })))))) : null;

    const prov = el('footer', { class: 'provenance' },
      el('p', {}, el('b', { text: 'Datenstand: ' }), `geprüft am ${WW.fmtDay(WW.parseDay(D.meta.checked), { weekday: false, year: true })} · Quelle: Veranstalterangaben`),
      m.dataNote ? el('p', { text: 'Hinweis: ' + m.dataNote }) : null,
      el('p', { class: 'muted', text: 'Alle Angaben ohne Gewähr.' }));

    v.replaceChildren(bar, el('div', { class: 'detail__media' }, gallery(m, c),
      firstTime ? el('span', { class: 'found-badge' }, icon('i-star'), `Neu entdeckt! ${foundCount()} von ${markets.length}`) : null),
    el('div', { class: 'detail__body' }, head, facts, hoursSec, about, priceSec, where, web, nearSec, prov));
  }
  function fact(ic, label, value, note) {
    return el('div', { class: 'fact' }, el('dt', {}, icon(ic), label), el('dd', {}, value, note ? el('small', { text: note }) : null));
  }
  async function share(m) {
    const url = location.origin + location.pathname + '#markt/' + m.id;
    const data = { title: m.name, text: `${m.name} – ${WW.seasonText(m)}`, url };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(url);
      toast('Link kopiert', 'i-share');
    } catch (e) { if (e && e.name !== 'AbortError') toast('Teilen nicht möglich', 'i-info'); }
  }

  /* ---------------------------------------------------------
     Entdecken & Entdecker-Pass
     --------------------------------------------------------- */
  const MILESTONES = {
    1: 'Dein erster Markt – willkommen in der Weihnachtswelt!',
    5: 'Fünf Märkte entdeckt – langsam kommt Stimmung auf!',
    10: 'Zehn Märkte! Du bist auf dem besten Weg zum Glühwein-Kenner.',
    25: '25 Märkte – sogar die Heinzelmännchen sind beeindruckt.',
    50: '50 Märkte! Du kennst Kölns Advent besser als der Nikolaus.',
  };
  function discover(id) {
    if (S.found[id]) return false;
    S.found[id] = WW.dayKey(now());
    store.set('found', S.found);
    const n = foundCount();
    updatePassButton(true);
    refreshIcon(id);
    const card = document.querySelector(`.card[data-id="${CSS.escape(id)}"]`);
    if (card && !card.querySelector('.card__found')) card.append(el('span', { class: 'card__found', title: 'Schon entdeckt' }, icon('i-star')));
    if (n === markets.length) toast('Alle Märkte entdeckt – Frohe Weihnachten!', 'i-gift');
    else if (MILESTONES[n]) toast(MILESTONES[n], 'i-star');
    return true;
  }
  function updatePassButton(bump) {
    const n = foundCount(), total = markets.length;
    $('#pass-count').textContent = n;
    $('#pass-total').textContent = total;
    const ring = $('#pass-ring'), C2 = 2 * Math.PI * 15.5;
    ring.style.strokeDasharray = `${C2}`;
    ring.style.strokeDashoffset = `${C2 * (1 - n / total)}`;
    $('#btn-pass').setAttribute('aria-label', `Du hast ${n} von ${total} Weihnachtsmärkten entdeckt – Entdecker-Pass öffnen`);
    if (bump) { const b = $('#btn-pass'); b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); }
  }
  function renderPass() {
    const p = $('#pass-panel');
    const n = foundCount(), total = markets.length;
    const rank = n === 0 ? 'Noch kein Markt entdeckt – öffne einen Markt, um ihn zu stempeln.'
      : n < 5 ? 'Weihnachtsmarkt-Neuling' : n < 10 ? 'Glühwein-Genießer:in' : n < 25 ? 'Veedels-Kenner:in' : n < 50 ? 'Heinzelmännchen-Ehrenmitglied' : n < total ? 'Advents-Legende' : 'Meister:in der Weihnachtswelt';
    const groups = D.categories.map((c) => ({ c, list: markets.filter((m) => m.category === c.id).sort((a, b) => a.name.localeCompare(b.name, 'de')) })).filter((g) => g.list.length);
    p.replaceChildren(
      el('button', { type: 'button', class: 'overlay__close', 'aria-label': 'Schließen', 'data-close': '' }, icon('i-x')),
      el('header', { class: 'ov-head' },
        el('svg', { class: 'ov-head__art', viewBox: '0 0 64 64', 'aria-hidden': 'true', html: '<use href="#art-gingerbread"/>' }),
        el('div', {}, el('p', { class: 'eyebrow', text: 'Dein Entdecker-Pass' }), el('h2', { id: 'pass-title', class: 'ov-title' }, `Du hast ${n} von ${total} Weihnachtsmärkten entdeckt`),
          el('p', { class: 'ov-sub', text: rank }))),
      el('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(n), 'aria-label': 'Fortschritt' },
        el('span', { class: 'progress__bar', style: { width: `${(n / total) * 100}%` } })),
      ...groups.map(({ c, list }) => el('section', { class: 'stamps-group' },
        el('h3', { class: 'stamps-group__title' }, el('span', { class: 'chip__dot', style: { '--c': c.color } }, icon('i-' + c.icon)), c.label,
          el('span', { class: 'muted', text: ` ${list.filter((m) => S.found[m.id]).length}/${list.length}` })),
        el('ul', { class: 'stamps' }, ...list.map((m) => {
          const f = S.found[m.id];
          return el('li', {}, el('button', {
            type: 'button', class: 'stamp' + (f ? ' is-found' : ''), style: { '--c': c.color },
            onclick: () => { closeOverlay(); openMarket(m.id, { detail: true }); },
            'aria-label': `${m.name}${f ? ', entdeckt am ' + WW.fmtDay(WW.parseDay(f)) : ', noch nicht entdeckt'}`,
          }, el('span', { class: 'stamp__seal' }, icon(f ? 'i-' + c.icon : 'i-star')), el('span', { class: 'stamp__name', text: m.name }),
          el('span', { class: 'stamp__date', text: f ? WW.fmtDay(WW.parseDay(f), { weekday: false }) : '' })));
        })))),
      el('div', { class: 'ov-foot' },
        el('button', { type: 'button', class: 'btn btn--primary', onclick: () => { closeOverlay(); surprise({ preferNew: true }); } }, icon('i-gift'), 'Neuen Markt entdecken'),
        n ? el('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { if (confirm('Entdecker-Pass wirklich zurücksetzen?')) { S.found = {}; store.set('found', {}); updatePassButton(); renderPass(); applyFilters(); } } }, 'Pass zurücksetzen') : null),
    );
  }

  /* ---------------------------------------------------------
     Zufälliger Weihnachtsmarkt
     --------------------------------------------------------- */
  function surprise({ preferNew = true } = {}) {
    const n = now(), today = WW.startOfDay(n);
    let pool = visible.length ? visible : markets;
    const weight = (m) => {
      const st = WW.statusAt(m, n).state;
      let w = st === 'open' ? 6 : st === 'later' || st === 'unknown' ? 4 : WW.nextOpenDay(m, today, 14) ? 2 : 0.3;
      if (preferNew && !S.found[m.id]) w *= 3;
      if (m.id === S.selected) w = 0;
      return w;
    };
    const total = pool.reduce((s, m) => s + weight(m), 0);
    let r = Math.random() * total, pick = pool[0];
    for (const m of pool) { r -= weight(m); if (r <= 0) { pick = m; break; } }
    const btn = $('#btn-random');
    btn.classList.remove('is-shaking'); void btn.offsetWidth; btn.classList.add('is-shaking');
    toast(`Wie wär’s mit: ${pick.name}?`, 'i-gift');
    if (S.detail) closeDetail();
    openMarket(pick.id, {});
    if (isMobile()) setSheet('peek');
  }

  /* ---------------------------------------------------------
     Standort
     --------------------------------------------------------- */
  function locate() {
    if (!navigator.geolocation) { toast('Standort wird von diesem Browser nicht unterstützt', 'i-info'); return; }
    const btn = $('#btn-locate');
    btn.classList.add('is-busy');
    navigator.geolocation.getCurrentPosition((pos) => {
      btn.classList.remove('is-busy');
      S.userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (userMarker) userMarker.remove();
      userMarker = L.marker([S.userPos.lat, S.userPos.lng], { icon: L.divIcon({ className: 'me-wrap', html: '<span class="me"></span>', iconSize: [22, 22] }), keyboard: false, interactive: false }).addTo(map);
      S.sort = 'distance'; $('#sort').value = 'distance';
      applyFilters();
      const nearest = markets.filter((m) => WW.statusAt(m, now()).state === 'open')
        .map((m) => ({ m, d: WW.distanceKm(S.userPos, m.geo) })).sort((a, b) => a.d - b.d)[0];
      const inCologne = WW.distanceKm(S.userPos, { lat: 50.9375, lng: 6.96 }) < 25;
      if (inCologne) {
        map.flyTo([S.userPos.lat, S.userPos.lng], 14, { duration: WW.reducedMotion() ? 0 : 0.8 });
        if (nearest) toast(`Nächster offener Markt: ${nearest.m.name} (${WW.fmtKm(nearest.d)})`, 'i-locate');
      } else toast('Du bist nicht in Köln – Liste ist trotzdem nach Entfernung sortiert.', 'i-locate');
    }, () => { btn.classList.remove('is-busy'); toast('Standort nicht verfügbar', 'i-info'); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }

  /* ---------------------------------------------------------
     Legende
     --------------------------------------------------------- */
  function renderLegend() {
    const lg = $('#legend');
    lg.replaceChildren(el('p', { class: 'legend__title', text: 'Marktarten' }),
      el('ul', {}, ...D.categories.map((c) => el('li', {},
        el('span', { class: 'legend__ball' + (c.id === 'lgbtq' ? ' legend__ball--rainbow' : ''), style: { '--c': c.color } }, icon('i-' + c.icon)),
        el('span', {}, el('b', { text: c.label }), el('small', { text: c.desc }))))),
      el('p', { class: 'legend__note' }, el('span', { class: 'legend__found' }, icon('i-star')), 'Goldener Stern = von dir entdeckt. Blasse Kugeln haben heute geschlossen.'));
    const btn = $('#btn-legend');
    btn.addEventListener('click', () => { const open = lg.hidden; lg.hidden = !open; btn.setAttribute('aria-expanded', String(open)); });
  }

  /* ---------------------------------------------------------
     Datumsauswahl (Adventskalender)
     --------------------------------------------------------- */
  let dateMonth = null;
  function openDatePicker() { openOverlay('date'); }
  function renderDatePicker() {
    const p = $('#date-panel');
    const today = WW.startOfDay(now());
    const months = [[2026, 10], [2026, 11], [2027, 0]];
    if (!dateMonth) dateMonth = S.date ? [S.date.getFullYear(), S.date.getMonth()] : (today.getMonth() === 0 ? [2027, 0] : today.getMonth() === 10 ? [2026, 10] : [2026, 11]);
    const [y, mo] = dateMonth;
    const first = new Date(y, mo, 1), daysIn = new Date(y, mo + 1, 0).getDate();
    const offset = (first.getDay() + 6) % 7;
    const grid = el('div', { class: 'cal' + (mo === 11 ? ' cal--advent' : ''), role: 'grid', 'aria-label': `${WW.MONTHS[mo]} ${y}` },
      ...['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => el('span', { class: 'cal__wd', text: d, 'aria-hidden': 'true' })),
      ...Array.from({ length: offset }, () => el('span', { class: 'cal__pad' })));
    for (let d = 1; d <= daysIn; d++) {
      const date = new Date(y, mo, d);
      const count = markets.filter((m) => WW.openOn(m, date)).length;
      const past = date < today;
      const sel = S.when === 'date' && S.date && WW.sameDay(S.date, date);
      const isToday = WW.sameDay(date, today);
      const door = mo === 11 && d <= 24;
      grid.append(el('button', {
        type: 'button', class: 'cal__day' + (door ? ' cal__day--door' : '') + (past ? ' is-past' : '') + (sel ? ' is-sel' : '') + (isToday ? ' is-today' : '') + (count ? '' : ' is-empty'),
        'aria-label': `${WW.fmtDay(date, { long: true })}: ${count} ${count === 1 ? 'Markt' : 'Märkte'} geöffnet`, 'aria-pressed': sel ? 'true' : 'false',
        disabled: count ? null : true, style: door ? { '--r': `${(WW.hash('d' + d) % 7) - 3}deg` } : null,
        onclick: () => { S.when = 'date'; S.date = date; closeOverlay(); applyFilters({ fit: true }); },
      }, el('span', { class: 'cal__num', text: String(d) }), el('span', { class: 'cal__count', text: count ? String(count) : '–' }), d === 24 && mo === 11 ? icon('i-star', 'ic cal__star') : null));
    }
    p.replaceChildren(
      el('button', { type: 'button', class: 'overlay__close', 'aria-label': 'Schließen', 'data-close': '' }, icon('i-x')),
      el('header', { class: 'ov-head ov-head--compact' }, el('div', {}, el('p', { class: 'eyebrow', text: 'Adventskalender' }), el('h2', { id: 'date-title', class: 'ov-title', text: 'Wann möchtest du los?' }),
        el('p', { class: 'ov-sub', text: 'Hinter jedem Türchen: die Zahl der Märkte, die an diesem Tag geöffnet haben.' }))),
      el('div', { class: 'cal-tabs', role: 'tablist' }, ...months.map(([yy, mm]) => el('button', {
        type: 'button', role: 'tab', class: 'cal-tab', 'aria-selected': yy === y && mm === mo ? 'true' : 'false',
        onclick: () => { dateMonth = [yy, mm]; renderDatePicker(); },
      }, `${WW.MONTHS[mm]} ${yy === 2027 ? yy : ''}`.trim()))),
      grid,
      el('div', { class: 'ov-foot' },
        el('button', { type: 'button', class: 'btn btn--primary', onclick: () => { closeOverlay(); setWhen('today'); } }, 'Heute'),
        S.when === 'date' ? el('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { closeOverlay(); setWhen('all'); } }, 'Datum zurücksetzen') : null));
  }

  /* ---------------------------------------------------------
     Overlays (Barometer, Pass, Datum)
     --------------------------------------------------------- */
  let currentOverlay = null, lastFocus = null;
  function openOverlay(name, { push = true } = {}) {
    const ov = $('#ov-' + name);
    if (!ov) return;
    if (currentOverlay && currentOverlay !== name) closeOverlay({ silent: true, fromHistory: true });
    lastFocus = document.activeElement;
    if (name === 'prices') WW.prices.render($('#prices-panel'), { byId, cats, openMarket: (id) => { closeOverlay(); openMarket(id, { detail: true }); } });
    if (name === 'pass') renderPass();
    if (name === 'date') renderDatePicker();
    ov.hidden = false;
    requestAnimationFrame(() => ov.classList.add('is-open'));
    document.body.classList.add('has-overlay');
    currentOverlay = name;
    if (push && (name === 'prices' || name === 'pass')) history.pushState({ ov: name }, '', '#' + (name === 'prices' ? 'preise' : 'pass'));
    setTimeout(() => { const f = ov.querySelector('h2') || ov.querySelector('button'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }, 30);
  }
  function closeOverlay({ silent = false, fromHistory = false } = {}) {
    if (!currentOverlay) return;
    const ov = $('#ov-' + currentOverlay);
    const name = currentOverlay;
    currentOverlay = null;
    ov.classList.remove('is-open');
    setTimeout(() => { ov.hidden = true; }, silent ? 0 : 220);
    document.body.classList.remove('has-overlay');
    if (!fromHistory && (location.hash === '#preise' || location.hash === '#pass')) history.pushState({}, '', location.pathname + location.search + (S.detail ? '#markt/' + S.detail : ''));
    if (name === 'date') dateMonth = null;
    if (lastFocus && lastFocus.focus && !silent) lastFocus.focus({ preventScroll: true });
  }
  function setupOverlays() {
    document.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeOverlay(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (currentOverlay) closeOverlay();
        else if (!$('#legend').hidden) { $('#legend').hidden = true; $('#btn-legend').setAttribute('aria-expanded', 'false'); }
        else if (S.detail) closeDetail();
      }
      if (e.key === 'Tab' && currentOverlay) {
        const panel = $('#ov-' + currentOverlay + ' .overlay__panel');
        const f = [...panel.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"]), select, input')].filter((x) => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* ---------------------------------------------------------
     Routing über den Hash (#markt/id, #preise, #pass)
     --------------------------------------------------------- */
  function route({ initial = false } = {}) {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('markt/')) {
      const id = h.slice(6);
      if (currentOverlay) closeOverlay({ silent: true, fromHistory: true });
      if (byId.has(id) && S.detail !== id) openMarket(id, { detail: true });
    } else if (h === 'preise' || h === 'pass') {
      if (currentOverlay !== (h === 'preise' ? 'prices' : 'pass')) openOverlay(h === 'preise' ? 'prices' : 'pass', { push: false });
    } else {
      if (currentOverlay) closeOverlay({ fromHistory: true });
      if (S.detail) closeDetail({ fromHistory: true });
    }
    void initial;
  }

  /* ---------------------------------------------------------
     Start
     --------------------------------------------------------- */
  function init() {
    A.injectSprite();
    A.renderLights($('#lights'));
    window.addEventListener('resize', WW.debounce(() => A.renderLights($('#lights')), 250));
    document.querySelectorAll('[data-checked]').forEach((n) => { n.textContent = WW.fmtDay(WW.parseDay(D.meta.checked), { weekday: false, year: true }); });

    const saved = store.get('filters', null);
    if (saved) {
      (saved.cats || []).forEach((c) => cats.has(c) && S.cats.add(c));
      S.when = ['all', 'today', 'now', 'weekend'].includes(saved.when) ? saved.when : 'all';
      S.free = !!saved.free; S.access = !!saved.access;
      S.sort = saved.sort === 'distance' ? 'smart' : (saved.sort || 'smart');
    }
    $('#sort').value = S.sort;
    $('#sort').addEventListener('change', (e) => {
      S.sort = e.target.value;
      if (S.sort === 'distance' && !S.userPos) { locate(); return; }
      applyFilters();
    });

    renderGreeting();
    setupMap();
    setupSearch();
    setupSheet();
    setupOverlays();
    renderLegend();
    updatePassButton();
    applyFilters();

    $('#btn-random').addEventListener('click', () => surprise());
    $('#btn-locate').addEventListener('click', locate);
    $('#btn-prices').addEventListener('click', () => openOverlay('prices'));
    $('#btn-pass').addEventListener('click', () => openOverlay('pass'));

    // Schnee
    const snow = WW.createSnow($('#snow'));
    const snowBtn = $('#btn-snow');
    const setSnow = (on) => { S.snow = on; snow.set(on); snowBtn.setAttribute('aria-pressed', String(on)); store.set('snow', on); };
    setSnow(S.snow);
    snowBtn.addEventListener('click', () => { setSnow(!S.snow); toast(S.snow ? 'Es schneit!' : 'Schneefall pausiert', 'i-snow'); });

    window.addEventListener('popstate', () => route());
    mq.addEventListener('change', () => { setSheet(S.detail ? 'full' : 'peek'); map.invalidateSize(); });
    $('.brand').addEventListener('click', (e) => { e.preventDefault(); if (currentOverlay) closeOverlay(); if (S.detail) closeDetail(); resetFilters(); });

    // Minütlich Status aktualisieren
    setInterval(() => { renderGreeting(); if (!S.detail) applyFilters(); }, 60000);
    route({ initial: true });
    if (simOffset) toast(`Simulierte Zeit: ${now().toLocaleString('de-DE')}`, 'i-clock');
  }

  if (!window.L) {
    document.getElementById('map').innerHTML = '<p class="map-error">Die Karte konnte nicht geladen werden (keine Internetverbindung?). Die Liste funktioniert trotzdem.</p>';
    window.L = null;
  }
  if (window.L) init();
  else {
    // Fallback ohne Leaflet: Liste ohne Karte
    A.injectSprite();
    renderGreeting();
    setupSearch(); setupSheet(); setupOverlays(); updatePassButton();
    map = null; cluster = { clearLayers() {}, addLayers() {}, hasLayer() { return true; }, addLayer() {}, zoomToShowLayer() {} };
    applyFilters();
  }
})();
