/* Kölner Weihnachtswelt – dezenter Schneefall (Canvas, pausiert im Hintergrund) */
(function () {
  'use strict';
  const WW = window.WW;

  function createSnow(canvas) {
    const ctx = canvas.getContext('2d');
    let flakes = [], w = 0, h = 0, dpr = 1, raf = 0, running = false, last = 0, wind = 0, windTarget = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(140, (w * h) / 14000));
      while (flakes.length < target) flakes.push(make(true));
      flakes.length = target;
    }
    function make(anywhere) {
      const depth = Math.random();
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: 0.7 + depth * 2.3,
        vy: 12 + depth * 34,
        phase: Math.random() * Math.PI * 2,
        amp: 6 + Math.random() * 16,
        freq: 0.25 + Math.random() * 0.5,
        a: 0.25 + depth * 0.55,
      };
    }
    function frame(t) {
      if (!running) return;
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      if (Math.random() < 0.004) windTarget = (Math.random() - 0.5) * 22;
      wind += (windTarget - wind) * 0.01;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += f.freq * dt;
        const x = f.x + Math.sin(f.phase) * f.amp + wind * (f.y / h);
        if (f.y > h + 6) Object.assign(f, make(false), { x: Math.random() * w });
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(((x % w) + w) % w, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running) return;
      running = true; last = 0; canvas.hidden = false;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false; cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h); canvas.hidden = true;
    }

    resize();
    window.addEventListener('resize', WW.debounce(resize, 200));
    let wanted = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (wanted) { running = false; start(); }
    });
    return {
      set(on) { wanted = on; on ? start() : stop(); },
    };
  }

  WW.createSnow = createSnow;
})();
