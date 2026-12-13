/* Kölner Weihnachtswelt – Icons, Illustrationen, Marker, Lichterkette */
(function () {
  'use strict';
  const WW = window.WW;

  const C = {
    green: '#123B2F', red: '#9E2935', gold: '#D6AD60', cream: '#FFF6E8', navy: '#15263D', white: '#FFFFFF',
    night: '#0B1626', ink: '#0E1B2E', warm: '#F6C66B',
  };

  /* =========================================================
     Icon-Sprite (24×24, currentColor)
     ========================================================= */
  const ICONS = {
    'i-star': '<path fill="currentColor" d="M12 2.6l2.75 6.05 6.6.66-4.96 4.42 1.44 6.48L12 16.9l-5.83 3.3 1.44-6.48-4.96-4.42 6.6-.66z"/>',
    /* Bewertungsstern: Füllung und Kontur kommen per CSS (leer = Umriss, vergeben = gefüllt) */
    'i-star-r': '<path stroke-linejoin="round" d="M12 2.6l2.75 6.05 6.6.66-4.96 4.42 1.44 6.48L12 16.9l-5.83 3.3 1.44-6.48-4.96-4.42 6.6-.66z"/>',
    'i-house': '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M4 11.5 12 5l8 6.5V20H4z"/><path fill="currentColor" d="M10 14h4v6h-4z"/>',
    'i-music': '<path fill="currentColor" d="M9 18.5a2.5 2.5 0 1 1-2.5-2.5c.55 0 1.05.17 1.5.45V5.5l11-2.5v12.5a2.5 2.5 0 1 1-2.5-2.5c.55 0 1.05.17 1.5.45V6.2L10 8.1v10.4z"/>',
    'i-leaf': '<path fill="currentColor" d="M20 3.5C11 3.5 5 8 5 14.5c0 1.6.5 3 1.3 4.1L4 21l1.4 1.2 2.3-2.4c1.2.8 2.7 1.2 4.3 1.2 6.5 0 8-8 8-17.5zm-8 13.7l-.9-1.4c2.4-1.6 4.3-4.1 5.4-7.3l1.6.5c-1.2 3.6-3.4 6.4-6.1 8.2z"/>',
    'i-heart': '<path fill="currentColor" d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/>',
    'i-heart-o': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 19.5s-7-4.3-7-9.4A4 4 0 0 1 12 7.6a4 4 0 0 1 7 2.5c0 5.1-7 9.4-7 9.4z"/>',
    'i-tower': '<path fill="currentColor" d="M6 3h2.4v2H11V3h2v2h2.6V3H18v6l-1.5 1.5V21h-9V10.5L6 9zm4.5 12v6h3v-6a1.5 1.5 0 0 0-3 0z"/>',
    'i-sparkle': '<path fill="currentColor" d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
    'i-search': '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M15.5 15.5 20.5 20.5"/>',
    'i-x': '<path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/>',
    'i-gift': '<path fill="currentColor" d="M3.5 9h17v3.5h-17zM5 13.5h6v7.5H5zm8 0h6v7.5h-6zM11 9h2v12h-2z"/><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" d="M12 8.5C10.5 5 7 4.5 7 6.6 7 8.4 10 8.6 12 8.5zm0 0c1.5-3.5 5-4 5-1.9 0 1.8-3 2-5 1.9z"/>',
    'i-locate': '<circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3"/>',
    'i-info': '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M11 10.5h2V17h-2zM12 6.6a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z"/>',
    'i-wreath': '<g style="fill:var(--flame,currentColor)"><path d="M6.6 4.2c.9 1 1 1.9.2 2.5-.8-.5-.9-1.4-.2-2.5zM12 2.4c.9 1 1 1.9.2 2.5-.8-.5-.9-1.4-.2-2.5zM17.4 4.2c.9 1 1 1.9.2 2.5-.8-.5-.9-1.4-.2-2.5z"/></g><path fill="currentColor" d="M5.7 7.6h2v6.2h-2zM11 5.8h2v7.4h-2zM16.3 7.6h2v6.2h-2z"/><ellipse cx="12" cy="15.4" rx="8.6" ry="4.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="2.2 .8"/><path fill="currentColor" d="M12 19.2l-3 2.3.4-3.4zm0 0 3 2.3-.4-3.4z"/><circle cx="12" cy="19.4" r="1.3" fill="currentColor"/>',
    'i-snow':'<g stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"><path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/><path d="M9.5 4.2 12 6.5l2.5-2.3M9.5 19.8 12 17.5l2.5 2.3M4.4 10.4l3.3-.9-.8-3.3M19.6 13.6l-3.3.9.8 3.3M4.4 13.6l3.3.9-.8 3.3M19.6 10.4l-3.3-.9.8-3.3"/></g>',
    'i-mug': '<path fill="currentColor" d="M4 8h12.5v7.5A4.5 4.5 0 0 1 12 20H8.5A4.5 4.5 0 0 1 4 15.5z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M16.5 10h1.3a2.6 2.6 0 0 1 0 5.2h-1.6"/><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M8 2.8c-1 1 1 1.7 0 3M11.5 2.8c-1 1 1 1.7 0 3"/>',
    'i-clock': '<circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 7v5.2l3.4 2"/>',
    'i-ticket': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4z"/><path stroke="currentColor" stroke-width="2" stroke-dasharray="2 2" d="M14.5 7.5v9"/>',
    'i-pin': '<path fill="currentColor" d="M12 2.5a7 7 0 0 1 7 7c0 5.2-7 12-7 12s-7-6.8-7-12a7 7 0 0 1 7-7zm0 4.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z"/>',
    'i-access': '<circle cx="12" cy="4.6" r="2" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5.5 8.6 12 9.6l6.5-1M12 9.6v4.4m0 0-3.2 6.4M12 14l3.2 6.4"/>',
    'i-globe': '<circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="1.6" d="M3.5 12h17M12 3.2c2.6 2.5 3.6 5.4 3.6 8.8s-1 6.3-3.6 8.8c-2.6-2.5-3.6-5.4-3.6-8.8S9.4 5.7 12 3.2z"/>',
    'i-calendar': '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6" fill="currentColor"/>',
    'i-back': '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M14.5 5.5 8 12l6.5 6.5"/>',
    'i-down': '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M6 9.5l6 6 6-6"/>',
    'i-route': '<circle cx="6" cy="18" r="2.4" fill="currentColor"/><circle cx="18" cy="6" r="2.4" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M8.4 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.6"/>',
    'i-share': '<circle cx="18" cy="5.5" r="2.5" fill="currentColor"/><circle cx="6" cy="12" r="2.5" fill="currentColor"/><circle cx="18" cy="18.5" r="2.5" fill="currentColor"/><path stroke="currentColor" stroke-width="1.9" d="M8.2 10.9 15.8 6.6M8.2 13.1l7.6 4.3"/>',
    'i-check': '<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/>',
    'i-plus': '<path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 5v14M5 12h14"/>',
    'i-edit': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M4.5 19.5l1-4.2L15.8 5a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.7 18.5z"/><path stroke="currentColor" stroke-width="2" d="M13.8 7l3.2 3.2"/>',
    'i-trash': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.5h9.2L17.5 7M10.2 10.5v5.5M13.8 10.5v5.5"/>',
    'i-download': '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14"/>',
    'i-upload': '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 19.5h14"/>',
    'i-up': '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M12 19V5m-6 6 6-6 6 6"/>',
    'i-dn': '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M12 5v14m-6-6 6 6 6-6"/>',
    'i-eq': '<path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 9.5h12M6 14.5h12"/>',
    'i-ext': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    'i-table': '<rect x="3.5" y="5" width="17" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="1.8" d="M3.5 10h17M3.5 14.5h17M10 5v14"/>',
    'i-chart': '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M4 19h16M5 15l4.5-4.5 3.5 3L19 7"/>',
    'i-camera': '<path fill="currentColor" d="M8.5 5 10 3.5h4L15.5 5H19a2 2 0 0 1 2 2v10.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm3.5 3.5a4.25 4.25 0 1 0 0 8.5 4.25 4.25 0 0 0 0-8.5z"/>',
    'i-euro': '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M17.5 6.5A6.5 6.5 0 1 0 17.5 17.5M4.5 10.5h9M4.5 13.5h9"/>',
    'i-door': '<rect x="5" y="3" width="14" height="18" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="15.5" cy="12" r="1.3" fill="currentColor"/>',
  };

  /* Kleine Szenen-Symbole (Produkt-Illustrationen, Deko) */
  const ART = {
    'art-branch': `<g fill="none" stroke-linecap="round">
      <path d="M2 54C60 46 120 30 218 10" stroke="#5a3b22" stroke-width="3"/>
      ${Array.from({ length: 26 }, (_, i) => { const t = i / 25, x = 6 + t * 206, y = 53 - t * 42 - Math.sin(t * 3) * 3; const l = 15 - t * 5; const c = i % 3 === 0 ? '#2c6b4f' : i % 3 === 1 ? '#1d5a40' : '#3a7d5c';
        return `<path d="M${x} ${y}l${-4 - l * .3} ${-l}" stroke="${c}" stroke-width="2.4"/><path d="M${x} ${y}l${-3 - l * .25} ${l * .9}" stroke="${c}" stroke-width="2.4"/>`; }).join('')}
      </g>
      <circle cx="62" cy="58" r="7" fill="#9E2935"/><circle cx="60" cy="56" r="2" fill="#fff" opacity=".55"/><path d="M62 51v-6" stroke="#D6AD60" stroke-width="1.4"/>
      <circle cx="140" cy="45" r="6" fill="#D6AD60"/><circle cx="138.4" cy="43.4" r="1.7" fill="#fff" opacity=".6"/><path d="M140 39v-9" stroke="#D6AD60" stroke-width="1.4"/>
      <circle cx="196" cy="28" r="5" fill="#FFF6E8"/><path d="M196 23v-6" stroke="#D6AD60" stroke-width="1.4"/>`,
    'art-mug': `<ellipse cx="32" cy="58" rx="20" ry="3.5" fill="#000" opacity=".12"/>
      <path d="M14 24h32v22a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10z" fill="#9E2935"/>
      <path d="M46 29h4.5a7 7 0 0 1 0 14H46" fill="none" stroke="#9E2935" stroke-width="4.5"/>
      <path d="M14 24h32v5H14z" fill="#7c1f2a"/><ellipse cx="30" cy="24" rx="16" ry="3.2" fill="#5c1520"/>
      <path d="M18 36c3-2 6 2 9 0s6 2 9 0 5 1 6 0" stroke="#D6AD60" stroke-width="1.6" fill="none"/>
      <path d="M30 40l1.6 3.4 3.7.4-2.8 2.5.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.8-2.5 3.7-.4z" fill="#D6AD60"/>
      <path d="M22 19c-3-3 3-5 0-9M30 19c-3-3 3-5 0-9M38 19c-3-3 3-5 0-9" stroke="#c9b8a6" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`,
    'art-punch': `<ellipse cx="32" cy="58" rx="18" ry="3.2" fill="#000" opacity=".12"/>
      <path d="M17 26h30l-3 26a5 5 0 0 1-5 4.4H25a5 5 0 0 1-5-4.4z" fill="#FFF6E8" stroke="#123B2F" stroke-width="2.2"/>
      <path d="M18.4 33h27.2l-.6 5H19z" fill="#3E8E68"/><ellipse cx="32" cy="26" rx="15" ry="3" fill="#e9532f"/>
      <circle cx="26" cy="46" r="2.2" fill="#9E2935"/><circle cx="33" cy="48" r="2.2" fill="#D6AD60"/><circle cx="39" cy="45" r="2" fill="#9E2935"/>
      <path d="M42 14l-6 14" stroke="#D6AD60" stroke-width="3" stroke-linecap="round"/><path d="M27 20c-2-2 2-4 0-7M33 20c-2-2 2-4 0-7" stroke="#c9b8a6" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    'art-almonds': `<ellipse cx="32" cy="59" rx="14" ry="3" fill="#000" opacity=".12"/>
      <path d="M14 20h36L33 58h-2z" fill="#FFF6E8" stroke="#9E2935" stroke-width="2"/>
      <path d="M18 28h28M22 37h20M26 46h12" stroke="#9E2935" stroke-width="2" opacity=".5"/>
      ${[[20, 17], [26, 13], [32, 16], [38, 12], [44, 17], [29, 9], [36, 7], [23, 9], [41, 21]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4.4" ry="3.1" transform="rotate(${(i * 37) % 80 - 40} ${x} ${y})" fill="${i % 2 ? '#a8642e' : '#8c4f22'}"/><ellipse cx="${x - 1}" cy="${y - 1}" rx="1.6" ry=".9" fill="#f6d9a8" opacity=".7"/>`).join('')}`,
    'art-reibekuchen': `<ellipse cx="32" cy="50" rx="27" ry="8" fill="#FFF6E8" stroke="#123B2F" stroke-width="2"/>
      ${[[20, 40], [32, 36], [44, 41]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#c8862f"/><ellipse cx="${x}" cy="${y - 1}" rx="9" ry="4.4" fill="#dba04a"/><path d="M${x - 6} ${y - 1}l3 1m2-3 3 2m1 1 3-1" stroke="#8c5216" stroke-width="1.2"/>`).join('')}
      <ellipse cx="50" cy="51" rx="6" ry="3.2" fill="#f2d8a8"/><path d="M47 49h6" stroke="#c99f62" stroke-width="1"/>`,
    'art-sausage': `<ellipse cx="32" cy="54" rx="26" ry="5" fill="#000" opacity=".1"/>
      <path d="M8 42c0-6 6-9 12-9h24c6 0 12 3 12 9 0 5-6 8-12 8H20c-6 0-12-3-12-8z" fill="#e8b56c"/>
      <path d="M6 36c0-4 4-6 8-6h36c4 0 8 2 8 6s-4 6-8 6H14c-4 0-8-2-8-6z" fill="#9c3b22"/>
      <path d="M14 34l4 4m6-4 4 4m6-4 4 4m6-4 4 4" stroke="#6e2412" stroke-width="2" stroke-linecap="round"/>
      <path d="M10 36h44" stroke="#f2c230" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>`,
    'art-crepe': `<ellipse cx="32" cy="57" rx="16" ry="3" fill="#000" opacity=".1"/>
      <path d="M32 58 12 18c8-6 32-6 40 0z" fill="#f0c27a"/><path d="M32 58 12 18c6 3 12 4 20 4" fill="#e2ab5c"/>
      <path d="M14 19c6-4 30-4 36 0" stroke="#fff" stroke-width="3" stroke-dasharray="1 4" stroke-linecap="round"/>
      <path d="M32 58 22 40l20-2z" fill="#FFF6E8"/><path d="M26 34c4 2 10 2 14 0" stroke="#5a3417" stroke-width="2.5" stroke-linecap="round"/>`,
    'art-cup': `<ellipse cx="30" cy="58" rx="18" ry="3.2" fill="#000" opacity=".12"/>
      <path d="M13 20h30v26a10 10 0 0 1-10 10h-10a10 10 0 0 1-10-10z" fill="#FFF6E8" stroke="#123B2F" stroke-width="2.4"/>
      <path d="M43 26h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#123B2F" stroke-width="3"/>
      <path d="M13 28h30" stroke="#9E2935" stroke-width="3"/><path d="M13 33h30" stroke="#D6AD60" stroke-width="1.6"/>
      <circle cx="28" cy="44" r="7.5" fill="#D6AD60"/><path d="M31.2 40.6a4.2 4.2 0 1 0 0 6.8M24.2 43h5.2M24.2 45.2h5.2" stroke="#123B2F" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    'art-gingerbread': `<path d="M32 56S8 42 8 26a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" fill="#a0612e"/>
      <path d="M32 50S14 39 14 27a8 8 0 0 1 18-3 8 8 0 0 1 18 3c0 12-18 23-18 23z" fill="none" stroke="#FFF6E8" stroke-width="2" stroke-dasharray="3 2.5"/>
      <path d="M22 16c3-4 8-3 10 1" stroke="#9E2935" stroke-width="2" fill="none"/><text x="32" y="36" font-family="Fraunces, serif" font-size="9" font-weight="700" fill="#FFF6E8" text-anchor="middle">Kölle</text>
      <circle cx="22" cy="40" r="2.2" fill="#3E8E68"/><circle cx="42" cy="40" r="2.2" fill="#9E2935"/>`,
    'art-cocoa': `<ellipse cx="30" cy="58" rx="18" ry="3.2" fill="#000" opacity=".12"/>
      <path d="M14 26h30v20a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10z" fill="#123B2F"/>
      <path d="M44 30h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#123B2F" stroke-width="4"/>
      <ellipse cx="29" cy="26" rx="15" ry="3" fill="#6b3a1e"/>
      <path d="M16 25c0-7 6-10 13-10s13 3 13 10c-4 2-22 2-26 0z" fill="#FFF6E8"/><path d="M22 16c2-5 10-5 12 0" fill="#FFF6E8"/>
      <circle cx="25" cy="20" r="1.3" fill="#6b3a1e"/><circle cx="32" cy="18" r="1.3" fill="#6b3a1e"/><circle cx="35" cy="22" r="1.3" fill="#6b3a1e"/>
      <path d="M18 38h22" stroke="#D6AD60" stroke-width="1.6"/>`,
    'art-banana': `<ellipse cx="32" cy="58" rx="16" ry="3" fill="#000" opacity=".12"/>
      <path d="M31 56V40" stroke="#c9a874" stroke-width="3" stroke-linecap="round"/>
      <path d="M24 42c-4-10 0-26 10-32 3 6 4 12 3 18-1 8-6 13-13 14z" fill="#5a2f17"/>
      <path d="M27 40c-2-8 1-20 7-26" stroke="#7a4426" stroke-width="2" fill="none"/>
      ${[[29, 22, '#9E2935'], [33, 28, '#D6AD60'], [28, 32, '#FFF6E8'], [32, 18, '#3E8E68'], [26, 37, '#D6AD60']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="3" height="1.4" rx=".7" fill="${c}" transform="rotate(30 ${x} ${y})"/>`).join('')}
      <path d="M34 10l2-5" stroke="#8a6a2a" stroke-width="2.5" stroke-linecap="round"/>`,
    'art-kiss': `<ellipse cx="32" cy="56" rx="20" ry="4" fill="#000" opacity=".12"/>
      <ellipse cx="32" cy="52" rx="17" ry="4" fill="#d9b27a"/>
      <path d="M15 51c0-18 7-32 17-32s17 14 17 32c-6 3-28 3-34 0z" fill="#4a2512"/>
      <path d="M21 30c2-6 6-9 9-10" stroke="#7a4426" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      ${[[24, 40], [38, 36], [32, 28], [40, 46], [26, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#FFF6E8" opacity=".8"/>`).join('')}`,
    'art-bowl': `<ellipse cx="32" cy="56" rx="22" ry="3.5" fill="#000" opacity=".12"/>
      <path d="M8 32h48c0 13-10 22-24 22S8 45 8 32z" fill="#9E2935"/><path d="M8 32h48" stroke="#7c1f2a" stroke-width="2"/>
      <path d="M12 32c2-8 10-12 20-12s18 4 20 12z" fill="#f2c45a"/>
      <path d="M17 27c4-3 8 1 12-2s8 1 12-2 6 1 8 2" stroke="#d99a2b" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="2" fill="#3E8E68"/><circle cx="38" cy="25" r="1.8" fill="#3E8E68"/><path d="M28 21l6 2" stroke="#7a4426" stroke-width="2" stroke-linecap="round"/>
      <path d="M14 40c6 4 30 4 36 0" stroke="#D6AD60" stroke-width="1.6" fill="none"/>`,
    'art-tree': `<path d="M32 4 50 30H40l14 18H38v10h-12V48H10l14-18H14z" fill="#1f5a40"/>
      <path d="M32 4 50 30H40l14 18H32z" fill="#174a34"/>
      <path d="M20 26c8 4 18 4 26 0M16 44c10 5 22 5 32 0" stroke="#D6AD60" stroke-width="1.6" fill="none"/>
      <circle cx="24" cy="36" r="2.6" fill="#9E2935"/><circle cx="40" cy="38" r="2.6" fill="#D6AD60"/><circle cx="32" cy="22" r="2.2" fill="#FFF6E8"/><circle cx="28" cy="48" r="2.4" fill="#D6AD60"/><circle cx="44" cy="50" r="2.2" fill="#9E2935"/>
      <path d="M32 0l1.4 3 3.2.3-2.4 2.1.7 3.1L32 7l-2.9 1.6.7-3.1-2.4-2.1 3.2-.3z" fill="#F6C66B"/>`,
  };

  function injectSprite() {
    const sym = (id, body, vb) => `<symbol id="${id}" viewBox="${vb}">${body}</symbol>`;
    const html = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
      ${Object.entries(ICONS).map(([id, b]) => sym(id, b, '0 0 24 24')).join('')}
      ${Object.entries(ART).map(([id, b]) => sym(id, b, id === 'art-branch' ? '0 0 220 70' : '0 0 64 64')).join('')}
    </svg>`;
    document.body.insertAdjacentHTML('afterbegin', html);
  }

  /* =========================================================
     Lichterkette (oben am Seitenrand)
     ========================================================= */
  const BULB_COLORS = ['#F6C66B', '#E0484F', '#FFF6E8', '#5FBF8A', '#F6C66B', '#7FB2E5'];
  function renderLights(container) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const span = w < 600 ? 90 : 130; // Abstand der Aufhängepunkte
    const sag = 14, top = 2;
    const n = Math.ceil(w / span);
    const segW = w / n;
    let wire = '', bulbs = '';
    const r = WW.rng(17);
    for (let i = 0; i < n; i++) {
      const x0 = i * segW, x1 = (i + 1) * segW;
      wire += `M${x0.toFixed(1)} ${top} Q ${(x0 + segW / 2).toFixed(1)} ${top + sag * 2} ${x1.toFixed(1)} ${top}`;
      const per = segW < 100 ? 4 : 5;
      for (let k = 1; k <= per; k++) {
        const t = k / (per + 1);
        const x = x0 + t * segW;
        const y = top + 2 * sag * 2 * t * (1 - t) * 0.5 * 2; // quadratische Bézier-Höhe
        const col = BULB_COLORS[(i * per + k) % BULB_COLORS.length];
        const rot = (t - 0.5) * 50;
        const delay = (r() * 4).toFixed(2), dur = (2.4 + r() * 2.6).toFixed(2);
        bulbs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})">
          <rect x="-2.2" y="-1" width="4.4" height="4" rx="1" fill="#2b3a2f"/>
          <g class="bulb" style="--c:${col};animation-delay:-${delay}s;animation-duration:${dur}s">
            <circle class="bulb__glow" cx="0" cy="10" r="10" fill="url(#bulbGlow)" />
            <path d="M0 3c3.6 0 5 4 5 7 0 3.4-2.4 5.6-5 5.6S-5 13.4-5 10c0-3 1.4-7 5-7z" fill="${col}"/>
            <ellipse cx="-1.6" cy="8" rx="1.2" ry="2.2" fill="#fff" opacity=".55"/>
          </g></g>`;
      }
    }
    container.innerHTML = `<svg width="${w}" height="44" viewBox="0 0 ${w} 44" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="bulbGlow"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient></defs>
      <path d="${wire}" fill="none" stroke="#1c2b22" stroke-width="1.6"/>${bulbs}</svg>`;
  }

  /* =========================================================
     Marker (Christbaumkugel mit Icon)
     ========================================================= */
  const SIZE = { xl: 50, l: 42, m: 36, s: 31 };
  function markerHtml(m, cat, { discovered = false, dim = false, selected = false } = {}) {
    const s = SIZE[m.size] || 32;
    const rainbow = cat.id === 'lgbtq';
    const ring = rainbow
      ? `<circle cx="20" cy="24" r="15.2" fill="none" stroke="url(#rb-${m.id})" stroke-width="3.2"/>
         <defs><linearGradient id="rb-${m.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E5484D"/><stop offset=".2" stop-color="#F59E0B"/><stop offset=".4" stop-color="#FACC15"/><stop offset=".6" stop-color="#22C55E"/><stop offset=".8" stop-color="#3B82F6"/><stop offset="1" stop-color="#A855F7"/></linearGradient></defs>`
      : `<circle cx="20" cy="24" r="15.2" fill="none" stroke="#D6AD60" stroke-width="2.2"/>`;
    return `<div class="mk${dim ? ' mk--dim' : ''}${selected ? ' is-selected' : ''}${discovered ? ' mk--found' : ''}" style="--s:${s}px;--c:${cat.color}">
      <span class="mk__halo"></span>
      <svg class="mk__ball" viewBox="0 0 40 42" aria-hidden="true">
        <path d="M20 2.5v4" stroke="#D6AD60" stroke-width="1.6"/>
        <rect x="15.5" y="6" width="9" height="4.6" rx="1.2" fill="#D6AD60"/>
        <circle cx="20" cy="24" r="15.2" fill="${cat.color}"/>
        <ellipse cx="14.2" cy="17.5" rx="4.2" ry="2.6" fill="#fff" opacity=".28" transform="rotate(-35 14.2 17.5)"/>
        ${ring}
        <svg x="11.5" y="15.5" width="17" height="17" viewBox="0 0 24 24" color="#fff">${ICONS['i-' + cat.icon]}</svg>
      </svg>
      ${discovered ? '<span class="mk__found" title="besucht"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#123B2F" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M6.8 12.4l3.4 3.4 7-7.2"/></svg></span>' : ''}
    </div>`;
  }
  function clusterHtml(count, colors) {
    const sz = count < 5 ? 40 : count < 12 ? 48 : 56;
    // Kranz aus kleinen Kugeln in den Kategorienfarben
    const dots = colors.slice(0, 10).map((c, i, a) => {
      const ang = (i / a.length) * Math.PI * 2 - Math.PI / 2;
      return `<circle cx="${(28 + Math.cos(ang) * 22).toFixed(1)}" cy="${(28 + Math.sin(ang) * 22).toFixed(1)}" r="3.6" fill="${c}" stroke="#15263D" stroke-width="1.4"/>`;
    }).join('');
    return { size: sz, html: `<div class="cl" style="--s:${sz}px"><svg viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="22" fill="#123B2F" stroke="#D6AD60" stroke-width="2.4"/>${dots}</svg><span>${count}</span></div>` };
  }

  /* =========================================================
     Szenen-Illustration je Markt (eigene Grafik statt Foto)
     ========================================================= */
  const W = 400, H = 225;
  function house(x, w, h, base, fill, r, opts = {}) {
    const roof = opts.flat ? 0 : Math.min(w * 0.6, 22);
    let s = `<path d="M${x} ${base}V${base - h}${roof ? `L${x + w / 2} ${base - h - roof}L${x + w} ${base - h}` : `H${x + w}`}V${base}z" fill="${fill}"/>`;
    const cols = Math.max(1, Math.floor(w / 11)), rows = Math.max(1, Math.floor(h / 15));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (r() < (opts.lit || 0.35)) s += `<rect x="${(x + 4 + i * (w - 6) / cols).toFixed(1)}" y="${(base - h + 5 + j * 14).toFixed(1)}" width="3.6" height="5" rx=".6" fill="#F6C66B" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`;
    }
    return s;
  }
  function fir(x, base, h, r, snow = true) {
    const w = h * 0.62;
    let s = `<path d="M${x} ${base - h}L${x + w * 0.35} ${base - h * 0.62}H${x + w * 0.18}L${x + w * 0.5} ${base - h * 0.25}H${x + w * 0.28}L${x + w * 0.62} ${base - 6}H${x - w * 0.62}L${x - w * 0.28} ${base - h * 0.25}H${x - w * 0.5}L${x - w * 0.18} ${base - h * 0.62}H${x - w * 0.35}z" fill="#174a34"/>`;
    s += `<rect x="${x - 2.5}" y="${base - 7}" width="5" height="7" fill="#3b2616"/>`;
    if (snow) s += `<path d="M${x} ${base - h}L${x + w * 0.2} ${base - h * 0.78}L${x} ${base - h * 0.82}L${x - w * 0.2} ${base - h * 0.78}z" fill="#eef3f8" opacity=".9"/>`;
    const n = Math.round(h / 9);
    for (let i = 0; i < n; i++) {
      const t = 0.3 + r() * 0.62, yy = base - h + t * (h - 6), half = w * 0.6 * t;
      s += `<circle cx="${(x + (r() * 2 - 1) * half * 0.75).toFixed(1)}" cy="${yy.toFixed(1)}" r="${(1.3 + r()).toFixed(1)}" fill="${['#F6C66B', '#E0484F', '#FFF6E8'][i % 3]}"/>`;
    }
    return s;
  }
  function booth(x, base, w, r, roofCol) {
    const h = 26 + r() * 8, roof = 14;
    let s = `<path d="M${x - 4} ${base - h}L${x + w / 2} ${base - h - roof}L${x + w + 4} ${base - h}z" fill="${roofCol}"/>`;
    s += `<path d="M${x - 4} ${base - h}L${x + w / 2} ${base - h - roof}L${x + w + 4} ${base - h}l-3 -1.5L${x + w / 2} ${base - h - roof + 3}L${x - 1} ${base - h - 1.5}z" fill="#f4f7fb"/>`;
    s += `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="#5b3420"/>`;
    s += `<rect x="${x + 3}" y="${base - h + 5}" width="${w - 6}" height="${h * 0.45}" fill="url(#gCounter)"/>`;
    s += `<rect x="${x - 1}" y="${base - h + 5 + h * 0.45}" width="${w + 2}" height="4" fill="#7a4a2b"/>`;
    // Ware/Silhouetten
    for (let i = 0; i < 3; i++) s += `<circle cx="${(x + 8 + i * (w - 16) / 2).toFixed(1)}" cy="${(base - h + 5 + h * 0.45 - 3).toFixed(1)}" r="2.6" fill="${['#9E2935', '#D6AD60', '#123B2F'][(i + Math.floor(r() * 3)) % 3]}"/>`;
    // Girlande
    s += `<path d="M${x} ${base - h + 2}Q${x + w / 4} ${base - h + 7} ${x + w / 2} ${base - h + 2}T${x + w} ${base - h + 2}" stroke="#1f5a40" stroke-width="2.6" fill="none"/>`;
    for (let i = 0; i <= 4; i++) s += `<circle cx="${(x + (i * w) / 4).toFixed(1)}" cy="${(base - h + 3 + (i % 2) * 2.5).toFixed(1)}" r="1.4" fill="#FFE7A8"/>`;
    return s;
  }
  function stringLights(y0, y1, sag, r) {
    let s = `<path d="M-5 ${y0}Q${W / 2} ${(y0 + y1) / 2 + sag} ${W + 5} ${y1}" stroke="#0a1220" stroke-width="1" fill="none"/>`;
    for (let i = 1; i < 22; i++) {
      const t = i / 22, x = -5 + t * (W + 10);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + sag) + t * t * y1;
      const c = BULB_COLORS[i % BULB_COLORS.length];
      s += `<circle cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="5" fill="${c}" opacity=".18"/><circle cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="1.9" fill="${c}"/>`;
    }
    return s;
  }

  const LANDMARKS = {
    dom(r) {
      const f = '#0d1a2d', base = 168;
      const spire = (x) => `<path d="M${x} ${base}V82h6l3-10 3 10h6l3-10 3 10h6V${base}z" fill="${f}"/>
        <path d="M${x + 4} 82L${x + 15} 18L${x + 26} 82z" fill="${f}"/>
        ${[30, 42, 54, 66].map((y) => `<path d="M${x + 15 - (82 - y) * 0.17} ${y}h${(82 - y) * 0.34}" stroke="#1d3250" stroke-width="1.4"/>`).join('')}
        <path d="M${x + 15} 12v8" stroke="${f}" stroke-width="2"/>
        <path d="M${x + 9} ${base - 50}v-16a6 6 0 0 1 12 0v16z" fill="#F6C66B" opacity=".35"/>
        <path d="M${x + 11} 110v-10a4 4 0 0 1 8 0v10z" fill="#F6C66B" opacity=".3"/>`;
      return `${spire(152)}${spire(222)}<path d="M182 ${base}V104h40v${base - 104}z" fill="${f}"/>
        <circle cx="202" cy="118" r="9" fill="#F6C66B" opacity=".28"/><path d="M188 ${base}v-26a14 14 0 0 1 28 0v26" fill="#F6C66B" opacity=".18"/>
        <path d="M110 ${base}V120l12-12 12 12V${base}zM262 ${base}V124l12-10 12 10V${base}z" fill="${f}"/>`;
    },
    altstadt(r) {
      let s = `<path d="M188 170V84l-6-6V62h6l8-22 8 22h6v16l-6 6v86z" fill="#0d1a2d"/>` +
        `<path d="M172 170V100h-6V90h48v10h-6v70z" fill="#0d1a2d"/>`;
      const cols = ['#203a5a', '#2a3550', '#33284a', '#1f3b44'];
      for (let i = 0; i < 7; i++) {
        const x = 14 + i * 26 + (i > 2 ? 140 : 0), w = 24, h = 52 + r() * 26;
        if (x > W - 20) break;
        s += `<path d="M${x} 172V${172 - h}l${w / 2} -${10 + r() * 8}l${w / 2} ${10 + r() * 8}V172z" fill="${cols[i % 4]}"/>`;
        s += house(x + 2, w - 4, h - 6, 172, 'transparent', r, { flat: true, lit: 0.55 });
      }
      return s;
    },
    hahnentor() {
      const f = '#0d1a2d';
      const tower = (x) => `<path d="M${x} 170V86a20 20 0 0 1 40 0v84z" fill="${f}"/>${Array.from({ length: 5 }, (_, i) => `<rect x="${x + 1 + i * 8}" y="70" width="5" height="10" fill="${f}"/>`).join('')}
        <rect x="${x + 15}" y="104" width="7" height="12" rx="3" fill="#F6C66B" opacity=".55"/>`;
      return `${tower(132)}${tower(228)}<path d="M168 170V98h64v72z" fill="${f}"/>
        ${Array.from({ length: 7 }, (_, i) => `<rect x="${170 + i * 9}" y="88" width="5" height="11" fill="${f}"/>`).join('')}
        <path d="M184 170v-34a16 16 0 0 1 32 0v34z" fill="#F6C66B" opacity=".42"/><path d="M190 108h20v8h-20z" fill="#9E2935" opacity=".8"/>`;
    },
    torburg() { return LANDMARKS.hahnentor(); },
    severin() {
      const f = '#0d1a2d';
      return `<path d="M170 170V66h-6V54h72v12h-6v104z" fill="${f}"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${164 + i * 9.3}" y="46" width="5" height="9" fill="${f}"/>`).join('')}
        <path d="M186 170v-38a14 14 0 0 1 28 0v38z" fill="#F6C66B" opacity=".42"/><rect x="194" y="80" width="12" height="16" rx="6" fill="#F6C66B" opacity=".4"/>
        <path d="M60 170c10-40 40-60 60-62M340 170c-10-40-40-60-60-62" stroke="#F6C66B" stroke-width="1.2" stroke-dasharray="2 5" fill="none" opacity=".8"/>`;
    },
    riesenrad() {
      const cx = 250, cy = 92, R = 62;
      let s = `<path d="M${cx} ${cy}L${cx - 34} 170M${cx} ${cy}L${cx + 34} 170" stroke="#2a4466" stroke-width="5"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#3a5a82" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="${R - 8}" fill="none" stroke="#2a4466" stroke-width="1.2"/>`;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        s += `<path d="M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#2a4466" stroke-width="1"/>`;
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#F6C66B" opacity=".2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="#F6C66B"/>`;
        if (i % 2 === 0) s += `<rect x="${(x - 4).toFixed(1)}" y="${(y + 2).toFixed(1)}" width="8" height="7" rx="2" fill="#9E2935"/>`;
      }
      s += `<circle cx="${cx}" cy="${cy}" r="5" fill="#D6AD60"/>`;
      s += `<path d="M40 170V128l70-14 30 14v42z" fill="#16294a"/><path d="M48 160h86" stroke="#F6C66B" stroke-width="2" opacity=".5"/>`;
      return s;
    },
    tower(r) {
      let s = `<path d="M178 170V30l44-12v152z" fill="#16294a"/><path d="M200 24l22-6v152h-22z" fill="#1b3256"/>`;
      for (let y = 36; y < 166; y += 8) for (let x = 182; x < 218; x += 7) if (r() < 0.45) s += `<rect x="${x}" y="${y}" width="4" height="4" fill="#F6C66B" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`;
      s += `<path d="M200 6l2 5 5 .4-4 3.4 1.3 5-4.3-2.7-4.3 2.7 1.3-5-4-3.4 5-.4z" fill="#F6C66B"/><path d="M200 18v4" stroke="#F6C66B"/>`;
      return s;
    },
    ship() {
      return `<rect x="0" y="150" width="${W}" height="40" fill="#0f2238"/>
        <path d="M0 158h400M0 168h400" stroke="#2a4466" stroke-width="1" stroke-dasharray="14 10" opacity=".7"/>
        <path d="M70 150l14 20h220l18-20z" fill="#e9eef5"/><path d="M84 170h220l4-6H80z" fill="#123B2F"/>
        <path d="M110 150v-18h170v18z" fill="#d7dee8"/><path d="M150 132v-14h90v14z" fill="#c4cedc"/>
        ${Array.from({ length: 12 }, (_, i) => `<rect x="${116 + i * 13.6}" y="137" width="8" height="7" rx="1" fill="#F6C66B" opacity=".85"/>`).join('')}
        <path d="M70 150Q195 108 322 150" stroke="#F6C66B" stroke-width="1" fill="none" stroke-dasharray="1 6" stroke-linecap="round"/>
        <path d="M196 118v-26" stroke="#c4cedc" stroke-width="2"/><path d="M196 94l14 6-14 6z" fill="#9E2935"/>
        <path d="M60 182c40 6 240 6 290 0" stroke="#F6C66B" stroke-width="2" opacity=".25"/>`;
    },
    church() {
      const f = '#0d1a2d';
      return `<path d="M120 170v-58l40-26 40 26v58z" fill="${f}"/><path d="M200 170V70l20-28 20 28v100z" fill="${f}"/>
        <path d="M240 170v-50l36-20 36 20v50z" fill="${f}"/><circle cx="160" cy="122" r="10" fill="#F6C66B" opacity=".38"/>
        <path d="M214 92v-10a6 6 0 0 1 12 0v10z" fill="#F6C66B" opacity=".45"/><path d="M220 36v-10M215 30h10" stroke="#D6AD60" stroke-width="2"/>
        <path d="M268 150v-14a8 8 0 0 1 16 0v14z" fill="#F6C66B" opacity=".35"/>`;
    },
    stars(r) {
      let s = '';
      for (let i = 0; i < 26; i++) {
        const x = 18 + r() * 364, y = 18 + r() * 90, k = 6 + r() * 7;
        s += `<path d="M${x.toFixed(1)} 0V${(y - k).toFixed(1)}" stroke="#2a4466" stroke-width=".8"/>`;
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(k * 1.8).toFixed(1)}" fill="#FFE7A8" opacity=".12"/>`;
        s += star(x, y, k, '#FFE9B0');
      }
      return s + LANDMARKS.village(r, true);
    },
    rainbow() {
      const cols = ['#E5484D', '#F59E0B', '#FACC15', '#22C55E', '#3B82F6', '#A855F7'];
      return cols.map((c, i) => {
        const R = 140 - i * 10;
        let s = `<path d="M${200 - R} 172A${R} ${R} 0 0 1 ${200 + R} 172" stroke="${c}" stroke-width="3" fill="none" opacity=".35"/>`;
        for (let k = 1; k < 18; k++) { const a = Math.PI + (k / 18) * Math.PI; s += `<circle cx="${(200 + Math.cos(a) * R).toFixed(1)}" cy="${(172 + Math.sin(a) * R).toFixed(1)}" r="2" fill="${c}"/>`; }
        return s;
      }).join('') + `<path d="M150 172V126l50-24 50 24v46z" fill="#0d1a2d"/><text x="200" y="150" text-anchor="middle" font-family="Fraunces,serif" font-size="13" fill="#F6C66B" font-weight="700">Glühweinpalast</text>`;
    },
    factory(r) {
      let s = `<path d="M60 170V100l30-16v16l30-16v16l30-16v16l30-16v86z" fill="#2b1f2a"/>
        <rect x="240" y="40" width="16" height="130" fill="#2b1f2a"/><rect x="236" y="36" width="24" height="8" fill="#3a2a35"/>
        <path d="M200 170v-56h130v56z" fill="#33232f"/>`;
      for (let i = 0; i < 6; i++) s += `<path d="M${68 + i * 20} 160v-26a7 7 0 0 1 14 0v26z" fill="#F6C66B" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`;
      for (let i = 0; i < 5; i++) s += `<rect x="${210 + i * 24}" y="124" width="14" height="22" fill="#F6C66B" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`;
      s += `<path d="M60 100Q120 120 180 100M200 114Q265 130 330 114" stroke="#F6C66B" stroke-width="1" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>`;
      return s;
    },
    forest(r) { let s = ''; for (let i = 0; i < 9; i++) s += fir(20 + i * 46 + r() * 10, 172, 60 + r() * 50, r); return s; },
    lake(r) {
      let s = `<ellipse cx="200" cy="168" rx="190" ry="14" fill="#1b3a5e"/><path d="M60 166h80M220 170h100M120 172h60" stroke="#F6C66B" stroke-width="1.4" opacity=".5"/>`;
      for (let i = 0; i < 6; i++) s += fir(30 + i * 70 + r() * 20, 156, 40 + r() * 30, r);
      return s + `<path d="M150 156v-34h100v34z" fill="#16294a"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${158 + i * 15}" y="132" width="8" height="10" fill="#F6C66B" opacity=".7"/>`).join('')}`;
    },
    park(r) {
      let s = '';
      for (let i = 0; i < 5; i++) {
        const x = 30 + i * 85 + r() * 20, y = 90 + r() * 20, R = 38 + r() * 14;
        s += `<path d="M${x} 172V${y}" stroke="#1a2333" stroke-width="7"/><path d="M${x} ${y + 20}l-18 -22M${x} ${y + 10}l20 -22" stroke="#1a2333" stroke-width="4"/>`;
        for (let k = 0; k < 26; k++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R; s += `<circle cx="${(x + Math.cos(a) * d).toFixed(1)}" cy="${(y + Math.sin(a) * d * 0.7).toFixed(1)}" r="1.5" fill="#FFE7A8" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`; }
      }
      return s;
    },
    beach() {
      return `<path d="M0 160c80-10 160 4 400-6v40H0z" fill="#c9a874" opacity=".85"/>
        <path d="M90 166l26-34 6 3-20 32zM98 150h40l-10 16" stroke="#9E2935" stroke-width="4" fill="none"/>
        <path d="M290 168v-70" stroke="#4a3626" stroke-width="5"/><path d="M290 98c-30-6-40 6-44 14M290 98c26-10 40 0 44 10M290 98c-10-20-30-22-40-18M290 98c14-18 32-18 40-12" stroke="#1f5a40" stroke-width="6" fill="none" stroke-linecap="round"/>
        <ellipse cx="200" cy="160" rx="16" ry="5" fill="#3a2a1a"/><path d="M192 158c2-12 8-16 8-24 2 8 8 12 8 24z" fill="#F59E0B"/><path d="M196 158c1-6 4-8 4-12 1 4 4 6 4 12z" fill="#FACC15"/>`;
    },
    western() {
      return `<path d="M110 170V92h-10V70h200v22h-10v78z" fill="#3a2516"/><path d="M100 70h200v8H100z" fill="#5a3a22"/>
        <text x="200" y="88" font-family="Fraunces,serif" font-weight="700" font-size="15" fill="#F6C66B" text-anchor="middle">SALOON</text>
        <path d="M120 120h160v6H120z" fill="#5a3a22"/><path d="M180 170v-34h40v34z" fill="#F6C66B" opacity=".45"/>
        <rect x="130" y="134" width="30" height="20" fill="#F6C66B" opacity=".5"/><rect x="240" y="134" width="30" height="20" fill="#F6C66B" opacity=".5"/>
        <path d="M110 100Q200 118 290 100" stroke="#F6C66B" stroke-width="1" stroke-dasharray="1 6" stroke-linecap="round" fill="none"/>`;
    },
    hangar() {
      return `<path d="M60 170V130a140 80 0 0 1 280 0v40z" fill="#16294a"/><path d="M90 170v-30h220v30z" fill="#F6C66B" opacity=".22"/>
        <path d="M80 132a120 66 0 0 1 240 0" stroke="#2a4466" stroke-width="2" fill="none"/>
        <path d="M250 52l60 6-60 6zM270 58l-8-16h6l14 16zM270 58l-8 16h6l14-16z" fill="#c4cedc" opacity=".8"/>`;
    },
    barn() {
      return `<path d="M130 170v-60l18-28h104l18 28v60z" fill="#5b1c22"/><path d="M130 110l18-28h104l18 28" stroke="#f4f7fb" stroke-width="3" fill="none"/>
        <path d="M176 170v-46h48v46z" fill="#3a1216"/><path d="M176 124l48 46M224 124l-48 46" stroke="#f4f7fb" stroke-width="2"/>
        <rect x="190" y="92" width="20" height="14" fill="#F6C66B" opacity=".6"/>`;
    },
    theater() {
      return `<path d="M120 170V84h160v86z" fill="#16294a"/><path d="M112 84h176l-12-22H124z" fill="#0d1a2d"/>
        <rect x="140" y="104" width="120" height="22" rx="3" fill="#9E2935"/><text x="200" y="120" font-family="Fraunces,serif" font-weight="700" font-size="12" fill="#FFF6E8" text-anchor="middle">WINTERMARKT</text>
        ${Array.from({ length: 16 }, (_, i) => `<circle cx="${142 + i * 7.6}" cy="102" r="1.6" fill="#F6C66B"/><circle cx="${142 + i * 7.6}" cy="128" r="1.6" fill="#F6C66B"/>`).join('')}
        <path d="M180 170v-30h40v30z" fill="#F6C66B" opacity=".4"/>`;
    },
    rooftop(r) {
      let s = '';
      for (let i = 0; i < 12; i++) s += house(i * 34, 30, 30 + r() * 50, 186, '#0e1c30', r, { flat: true, lit: 0.5 });
      s += `<path d="M0 150h400v8H0z" fill="#2a3a52"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 20} 150v-22" stroke="#2a3a52" stroke-width="2"/>`).join('')}<path d="M0 128h400" stroke="#2a3a52" stroke-width="2"/>
        <path d="M300 150V86" stroke="#c4cedc" stroke-width="2"/><path d="M262 92q38-24 76 0z" fill="#9E2935"/>`;
      return s;
    },
    rhine(r) {
      return `<rect x="0" y="146" width="${W}" height="40" fill="#0f2238"/>
        ${LANDMARKS.dom(r).replace(/fill="#0d1a2d"/g, 'fill="#13233b"').replace(/<g/g, '<g')}
        <path d="M0 140h400v6H0z" fill="#20324c"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 52} 146a26 18 0 0 1 52 0" stroke="#20324c" stroke-width="3" fill="none"/>`).join('')}
        <path d="M40 176c60 6 260 6 320 0" stroke="#F6C66B" stroke-width="2" opacity=".2"/>`;
    },
    medieval() {
      const f = '#1a1626';
      return `<path d="M40 170v-60h320v60z" fill="${f}"/>${Array.from({ length: 22 }, (_, i) => `<rect x="${40 + i * 14.6}" y="102" width="8" height="9" fill="${f}"/>`).join('')}
        <path d="M150 170V70h40v100zM230 170V82h36v88z" fill="${f}"/>${[150, 230].map((x) => `<path d="M${x - 4} 70h${x === 150 ? 48 : 44}l-${x === 150 ? 24 : 22} -26z" fill="#2a2036"/>`).join('')}
        <path d="M170 44v-20" stroke="#D6AD60" stroke-width="1.6"/><path d="M170 24l16 5-16 5z" fill="#9E2935"/>
        <path d="M248 56v-18" stroke="#D6AD60" stroke-width="1.6"/><path d="M248 38l14 5-14 5z" fill="#D6AD60"/>
        ${[90, 130, 300].map((x) => `<path d="M${x} 150v-16" stroke="#3b2616" stroke-width="3"/><path d="M${x} 136c-5-6 0-12 0-16 3 4 6 9 0 16z" fill="#F59E0B"/><circle cx="${x}" cy="130" r="10" fill="#F59E0B" opacity=".18"/>`).join('')}
        <path d="M188 170v-30a10 10 0 0 1 20 0v30z" fill="#F6C66B" opacity=".4"/>`;
    },
    village(r, sparse) {
      let s = '';
      const cols = ['#1a2e4a', '#20324f', '#1c2a44'];
      const n = sparse ? 5 : 8;
      for (let i = 0; i < n; i++) {
        const w = 30 + r() * 16, x = (i * W) / n + r() * 10;
        s += house(x, w, 34 + r() * 28, 172, cols[i % 3], r, { lit: 0.5 });
      }
      if (!sparse) s += `<path d="M300 172V96l12-20 12 20v76z" fill="#14243c"/><path d="M312 76v-10M308 70h8" stroke="#D6AD60" stroke-width="1.6"/><rect x="308" y="104" width="8" height="10" rx="4" fill="#F6C66B" opacity=".5"/>`;
      return s;
    },
  };
  function star(x, y, r, fill) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
    }
    return `<path d="${d}z" fill="${fill}"/>`;
  }

  /** Vollständige Szene als SVG-String (viewBox 400×225). */
  function scene(m, cat) {
    const r = WW.rng(m.id + '-scene');
    const key = m.illustration && LANDMARKS[m.illustration] ? m.illustration : 'village';
    const accent = cat ? cat.color : C.gold;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img">
      <defs>
        <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#091322"/><stop offset=".55" stop-color="#15263D"/><stop offset="1" stop-color="#2a3f63"/></linearGradient>
        <radialGradient id="gGlow" cx=".5" cy=".82" r=".6"><stop offset="0" stop-color="#F6C66B" stop-opacity=".42"/><stop offset=".55" stop-color="${accent}" stop-opacity=".12"/><stop offset="1" stop-color="#15263D" stop-opacity="0"/></radialGradient>
        <linearGradient id="gSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f6fb"/><stop offset="1" stop-color="#c8d3e3"/></linearGradient>
        <linearGradient id="gCounter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3A0"/><stop offset="1" stop-color="#E9A64A"/></linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#gSky)"/>`;
    for (let i = 0; i < 46; i++) s += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * 110).toFixed(1)}" r="${(0.4 + r() * 1.1).toFixed(2)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
    s += star(40 + r() * 60, 26 + r() * 20, 5, '#F6C66B');
    if (r() < 0.55 && key !== 'stars') s += `<circle cx="338" cy="40" r="17" fill="#FFF6E8" opacity=".92"/><circle cx="346" cy="34" r="15" fill="#0f1c30"/>`;
    // ferne Silhouette
    for (let i = 0; i < 16; i++) { const w = 22 + r() * 22, x = i * 26 - 10; s += house(x, w, 24 + r() * 34, 176, '#0f1d33', r, { lit: 0.22, flat: r() < 0.4 }); }
    s += `<rect width="${W}" height="${H}" fill="url(#gGlow)"/>`;
    s += LANDMARKS[key](r);
    s += stringLights(48 + r() * 14, 40 + r() * 18, 26, r);
    // Boden
    s += `<path d="M0 172C80 164 140 176 210 170S340 164 400 170V225H0z" fill="url(#gSnow)"/>`;
    s += `<path d="M0 194c90-8 200 10 400-2v33H0z" fill="#dfe7f1"/>`;
    // Buden
    const nB = 2 + Math.floor(r() * 2);
    const roofCols = ['#9E2935', '#123B2F', '#7c1f2a'];
    for (let i = 0; i < nB; i++) {
      const x = i < nB / 2 ? 12 + i * 78 : W - 80 - (nB - 1 - i) * 78;
      s += booth(x, 196, 60, r, roofCols[(i + Math.floor(r() * 3)) % 3]);
    }
    s += fir(nB === 2 ? 200 : 196, 206, 54 + r() * 12, r);
    // Schneeflocken
    for (let i = 0; i < 38; i++) s += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${(0.6 + r() * 1.6).toFixed(2)}" fill="#fff" opacity="${(0.35 + r() * 0.55).toFixed(2)}"/>`;
    s += `</svg>`;
    return s;
  }
  const sceneCache = new Map();
  function sceneUrl(m, cat) {
    if (!sceneCache.has(m.id)) sceneCache.set(m.id, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(scene(m, cat)));
    return sceneCache.get(m.id);
  }

  WW.art = { C, ICONS, injectSprite, renderLights, markerHtml, clusterHtml, scene, sceneUrl, star };
})();
