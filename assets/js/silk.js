/* ==========================================================================
   CEREVIK — silk light ribbons
   Draws the flowing mint "silk" ribbons from the brand guide on every
   <canvas data-silk="hero|page|band|footer">. Each ribbon is a bundle of fine
   lines along a moving curve: the width tapers and folds (twists) along its
   length, the cursor gently pulls the silk toward it, a click sends a ripple
   and scrolling adds a little drift. Zero dependencies.
   · Pauses when off-screen or when the tab is hidden
   · Draws a single still frame for prefers-reduced-motion
   ========================================================================== */
(() => {
  'use strict';
  const canvases = Array.from(document.querySelectorAll('canvas[data-silk]'));
  if (!canvases.length || !window.HTMLCanvasElement) return;

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const small = () => window.innerWidth < 760;

  // Ribbons in normalised space (x: 0–1 of width, y: 0–1 of height).
  // w = half-width relative to canvas height, tw = number of folds, amp = wave size.
  const PRESETS = {
    hero: {
      glow: true,
      ribbons: [
        { p: [[-0.05, 1.02], [0.38, 0.52], [0.62, 1.08], [1.08, 0.22]], w: 0.19, tw: 1.25, amp: 0.035, sp: 0.32, ph: 0 },
        { p: [[0.22, 1.12], [0.56, 0.28], [0.86, 0.86], [1.12, -0.06]], w: 0.14, tw: 1.7, amp: 0.03, sp: 0.4, ph: 2.1 },
        { p: [[0.5, -0.12], [0.68, 0.42], [0.8, 0.5], [1.1, 0.92]], w: 0.07, tw: 2.3, amp: 0.025, sp: 0.5, ph: 4.2 }
      ]
    },
    page: {
      glow: true,
      ribbons: [
        { p: [[0.32, 1.15], [0.6, 0.45], [0.8, 0.95], [1.1, 0.08]], w: 0.2, tw: 1.3, amp: 0.04, sp: 0.3, ph: 0.6 },
        { p: [[0.55, -0.15], [0.7, 0.55], [0.95, 0.3], [1.1, 0.85]], w: 0.12, tw: 1.9, amp: 0.03, sp: 0.42, ph: 3 }
      ]
    },
    band: {
      ribbons: [
        { p: [[0.25, 1.25], [0.55, 0.15], [0.8, 1.05], [1.1, -0.05]], w: 0.32, tw: 1.2, amp: 0.05, sp: 0.3, ph: 1 },
        { p: [[0.5, -0.25], [0.7, 0.85], [0.92, 0.15], [1.12, 1.1]], w: 0.2, tw: 1.8, amp: 0.04, sp: 0.38, ph: 3.6 }
      ]
    },
    footer: {
      ribbons: [
        { p: [[-0.08, 0.55], [0.3, 0.05], [0.68, 0.62], [1.08, 0.12]], w: 0.16, tw: 1.4, amp: 0.03, sp: 0.26, ph: 0.3 },
        { p: [[-0.08, 0.2], [0.42, 0.42], [0.6, -0.02], [1.08, 0.38]], w: 0.08, tw: 2.1, amp: 0.025, sp: 0.34, ph: 2.4 }
      ]
    }
  };

  const LIGHT = { stops: ['#05916F', '#2FBF98', '#51D9B8', '#99EFD6'], alpha: 0.24, fill: 0.075, glow: 'rgba(81,217,184,.22)', mode: 'source-over' };
  const DARK = { stops: ['#05916F', '#51D9B8', '#99EFD6', '#E9FFF8'], alpha: 0.2, fill: 0.06, glow: 'rgba(153,239,214,.16)', mode: 'lighter' };

  const pointer = { x: -9999, y: -9999, active: false };
  const ripples = [];
  let scrollDrift = 0, lastScroll = window.scrollY, time = 0, last = 0, raf = 0, awake = !window.CEREVIK?.awake;

  const items = canvases.map(cv => {
    const preset = PRESETS[cv.dataset.silk] || PRESETS.page;
    return {
      cv, ctx: cv.getContext('2d'), preset,
      w: 0, h: 0, dpr: 1, visible: false, dark: false,
      m: { x: 0, y: 0, s: 0 }, rect: null
    };
  });

  /* ---------- Sizing ---------------------------------------------------- */
  function size(it) {
    const r = it.cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, small() ? 1.5 : 2);
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === it.w && h === it.h && dpr === it.dpr) return;
    it.w = w; it.h = h; it.dpr = dpr;
    it.cv.width = Math.round(w * dpr); it.cv.height = Math.round(h * dpr);
    if (reduce || !awake) draw(it, reduce ? 6 : time);
  }
  const themeOf = it => {
    it.dark = !!it.cv.closest('.is-dark') || root.dataset.theme === 'dark';
  };

  /* ---------- Geometry -------------------------------------------------- */
  const bez = (a, b, c, d, t) => {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  };
  const dbez = (a, b, c, d, t) => {
    const u = 1 - t;
    return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
  };

  const SAMPLES = () => (small() ? 56 : 84);
  const LINES = (rb) => Math.round((small() ? 14 : 24) * (rb.w > 0.1 ? 1 : 0.7));

  function draw(it, t) {
    const { ctx, w, h, dpr } = it;
    if (!w || !h) return;
    themeOf(it);
    const pal = it.dark ? DARK : LIGHT;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    // A soft light that follows the cursor.
    if (it.preset.glow && it.m.s > 0.01) {
      const g = ctx.createRadialGradient(it.m.x, it.m.y, 0, it.m.x, it.m.y, 260);
      g.addColorStop(0, pal.glow); g.addColorStop(1, 'rgba(81,217,184,0)');
      ctx.globalAlpha = it.m.s; ctx.fillStyle = g;
      ctx.fillRect(it.m.x - 260, it.m.y - 260, 520, 520);
      ctx.globalAlpha = 1;
    }

    ctx.globalCompositeOperation = pal.mode;
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    const S = SAMPLES();
    const cx = new Float32Array(S), cy = new Float32Array(S), nx = new Float32Array(S), ny = new Float32Array(S), ww = new Float32Array(S);
    const ex = new Float32Array(S * 2), ey = new Float32Array(S * 2), lx = new Float32Array(S), ly = new Float32Array(S);
    const sigma = Math.max(120, Math.min(w, h) * 0.28), s2 = 2 * sigma * sigma;
    const pull = 0.22 * it.m.s;
    const now = performance.now();

    it.preset.ribbons.forEach((rb, ri) => {
      const tt = t * rb.sp + rb.ph + scrollDrift;
      // Gently drift the inner control points so the ribbon breathes.
      const P = rb.p.map(([x, y], k) => (k === 1 || k === 2)
        ? [x + Math.sin(tt * 0.7 + k * 1.7) * 0.035, y + Math.cos(tt * 0.6 + k * 2.3) * 0.05]
        : [x, y]);
      const half = rb.w * h * (small() ? 0.8 : 1);
      for (let i = 0; i < S; i++) {
        const u = i / (S - 1);
        let x = bez(P[0][0], P[1][0], P[2][0], P[3][0], u) * w;
        let y = bez(P[0][1], P[1][1], P[2][1], P[3][1], u) * h;
        let dx = dbez(P[0][0], P[1][0], P[2][0], P[3][0], u) * w;
        let dy = dbez(P[0][1], P[1][1], P[2][1], P[3][1], u) * h;
        const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
        const wave = Math.sin(u * Math.PI * 2.2 + tt * 1.3) * rb.amp * h;
        x += -dy * wave; y += dx * wave;
        cx[i] = x; cy[i] = y; nx[i] = -dy; ny[i] = dx;
        const taper = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.04 - 0.02))), 0.9);
        ww[i] = half * taper * Math.cos(u * Math.PI * 2 * rb.tw + tt * 0.9);
      }

      const grad = ctx.createLinearGradient(P[0][0] * w, P[0][1] * h, P[3][0] * w, P[3][1] * h);
      pal.stops.forEach((c, k) => grad.addColorStop(k / (pal.stops.length - 1), c));
      ctx.strokeStyle = grad; ctx.fillStyle = grad;

      const N = LINES(rb);
      let PX = 0, PY = 0;
      const point = (i, v) => {
        let x = cx[i] + nx[i] * ww[i] * v;
        let y = cy[i] + ny[i] * ww[i] * v;
        // depth: lines slide slightly along the ribbon as it folds
        const fold = Math.sin(i / S * Math.PI * 2 * rb.tw + tt * 0.9);
        x += -ny[i] * fold * v * half * 0.12; y += nx[i] * fold * v * half * 0.12;
        if (pull > 0.001) {
          const mx = it.m.x - x, my = it.m.y - y;
          const f = Math.exp(-(mx * mx + my * my) / s2) * pull;
          x += mx * f; y += my * f;
        }
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          if (rp.it !== it) continue;
          const age = now - rp.t0, R = age * 0.55;
          const qx = x - rp.x, qy = y - rp.y, d = Math.hypot(qx, qy) || 1;
          const a = 34 * Math.exp(-age / 700) * Math.exp(-((d - R) * (d - R)) / 3200);
          x += (qx / d) * a; y += (qy / d) * a;
        }
        PX = x; PY = y;
      };

      // Translucent silk body: layered bands give the ribbon soft volume
      [1, 0.62, 0.3].forEach(band => {
        for (let i = 0; i < S; i++) { point(i, -band); ex[i] = PX; ey[i] = PY; }
        for (let i = S - 1; i >= 0; i--) { point(i, band); const k = S + (S - 1 - i); ex[k] = PX; ey[k] = PY; }
        ctx.globalAlpha = pal.fill * (ri === 0 ? 1.15 : 0.85);
        ctx.beginPath(); ctx.moveTo(ex[0], ey[0]);
        for (let k = 1; k < S * 2; k++) ctx.lineTo(ex[k], ey[k]);
        ctx.closePath(); ctx.fill();
      });

      // Fine lines
      for (let j = 0; j < N; j++) {
        const v = N === 1 ? 0 : (j / (N - 1)) * 2 - 1;
        const edge = Math.abs(v);
        ctx.globalAlpha = pal.alpha * (0.18 + 0.82 * Math.pow(edge, 3)) * (ri === 2 ? 0.8 : 1);
        for (let i = 0; i < S; i++) { point(i, v); lx[i] = PX; ly[i] = PY; }
        ctx.beginPath(); ctx.moveTo(lx[0], ly[0]);
        for (let i = 1; i < S; i++) ctx.lineTo(lx[i], ly[i]);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- Loop ------------------------------------------------------ */
  function frame(ts) {
    raf = 0;
    // The silk drifts slowly: 30 pictures a second look the same as 60. Under the hand it gets every one of them.
    if (last && ts - last < 30 && !ripples.length && !items.some(it => it.visible && it.m.s > .01)) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    time += dt;
    // scroll adds a little drift, then eases back
    const y = window.scrollY, ds = y - lastScroll; lastScroll = y;
    scrollDrift += ds * 0.0016;
    const nowMs = performance.now();
    for (let i = ripples.length - 1; i >= 0; i--) if (nowMs - ripples[i].t0 > 2200) ripples.splice(i, 1);

    let any = false;
    items.forEach(it => {
      if (!it.visible) return;
      any = true;
      const r = it.cv.getBoundingClientRect();
      it.rect = r;
      const inside = pointer.active && pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom;
      const tx = pointer.x - r.left, ty = pointer.y - r.top;
      if (it.m.s < 0.01 && inside) { it.m.x = tx; it.m.y = ty; }
      it.m.x += (tx - it.m.x) * 0.08; it.m.y += (ty - it.m.y) * 0.08;
      it.m.s += ((inside ? 1 : 0) - it.m.s) * 0.05;
      draw(it, time);
    });
    if (any && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const start = () => { if (!raf && !reduce && awake && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

  /* ---------- Wiring ---------------------------------------------------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const it = items.find(x => x.cv === e.target);
      if (!it) return;
      it.visible = e.isIntersecting;
      if (e.isIntersecting) { size(it); if (reduce || !awake) draw(it, reduce ? 6 : time); }
    });
    start();
  }, { rootMargin: '80px' });
  items.forEach(it => io.observe(it.cv));

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(entries => entries.forEach(e => { const it = items.find(x => x.cv === e.target); if (it) size(it); }));
    items.forEach(it => ro.observe(it.cv));
  } else {
    window.addEventListener('resize', () => items.forEach(size));
  }

  new MutationObserver(() => { items.forEach(themeOf); if (reduce || !awake) items.forEach(it => draw(it, reduce ? 6 : time)); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  if (!coarse) {
    window.addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
    document.addEventListener('pointerleave', () => { pointer.active = false; });
    window.addEventListener('blur', () => { pointer.active = false; });
  }
  window.addEventListener('pointerdown', e => {
    if (reduce) return;
    items.forEach(it => {
      if (!it.visible) return;
      const r = it.cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      ripples.push({ it, x: e.clientX - r.left, y: e.clientY - r.top, t0: performance.now() });
      if (ripples.length > 6) ripples.shift();
    });
    start();
  }, { passive: true });
  window.addEventListener('scroll', start, { passive: true });
  document.addEventListener('visibilitychange', start);
  if (!awake) window.CEREVIK.awake(() => { awake = true; start(); });
})();
