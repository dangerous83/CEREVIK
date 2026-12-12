/* ==========================================================================
   CEREVIK — hero "convergence" particle field
   ~1,900 particles sampled from the CEREVIK symbol artwork converge into the
   mark ("possibilities coming into focus"), react to the cursor, pulse on
   click, tilt in pseudo-3D and disperse as the visitor scrolls.
   ========================================================================== */
(() => {
  'use strict';
  const hero = document.querySelector('[data-hero]');
  const canvas = document.querySelector('[data-hero-canvas]');
  const SRC = window.CEREVIK_SYMBOL_POINTS;
  if (!hero || !canvas || !SRC || !canvas.getContext) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hud = {
    fps: document.querySelector('[data-hud-fps]'),
    count: document.querySelector('[data-hud-count]'),
    x: document.querySelector('[data-hud-x]'),
    y: document.querySelector('[data-hud-y]'),
    mode: document.querySelector('[data-hud-mode]')
  };

  // Convergence point = centroid of the darkest (fold) tones in the artwork.
  let cu = 0, cv = 0, cn = 0;
  SRC.forEach(p => { if (p[2] <= 1) { cu += p[0]; cv += p[1]; cn++; } });
  cu = cn ? cu / cn : 0.3; cv = cn ? cv / cn : 0.06;

  let W = 0, H = 0, DPR = 1, S = 400, CX = 0, CY = 0, mobile = false;
  let N = 0, px, py, vx, vy, hu, hv, tone, seed, zj, k;
  let amb = [];
  const mouse = { x: -9999, y: -9999, nx: 0, ny: 0, sx: 0, sy: 0, active: false };
  const waves = [];
  let palette = [], lineRGB = '5,145,111', glowRGB = '81,217,184', dark = false;
  let running = false, visible = true, raf = 0, last = performance.now(), t = 0, nextWave = 4;
  let fpsAcc = 0, fpsFrames = 0, hudTimer = 0, scrollP = 0, intro = 0;

  const lerp = (a, b, f) => a + (b - a) * f;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  function readTheme() {
    dark = html.getAttribute('data-theme') === 'dark';
    const lo = hex(dark ? '#06916F' : '#03604A');
    const hi = hex(dark ? '#CFF9EC' : '#5FD9B8');
    palette = [];
    for (let i = 0; i < 16; i++) {
      const f = i / 15;
      palette.push(`rgb(${Math.round(lerp(lo[0], hi[0], f))},${Math.round(lerp(lo[1], hi[1], f))},${Math.round(lerp(lo[2], hi[2], f))})`);
    }
    lineRGB = dark ? '81,217,184' : '5,145,111';
    glowRGB = dark ? '81,217,184' : '81,217,184';
  }

  function build() {
    const step = mobile ? 2 : 1;
    const pts = SRC.filter((_, i) => i % step === 0);
    N = pts.length;
    px = new Float32Array(N); py = new Float32Array(N); vx = new Float32Array(N); vy = new Float32Array(N);
    hu = new Float32Array(N); hv = new Float32Array(N); tone = new Uint8Array(N); seed = new Float32Array(N);
    zj = new Float32Array(N); k = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const p = pts[i];
      hu[i] = p[0]; hv[i] = p[1]; tone[i] = p[2];
      seed[i] = Math.random(); zj[i] = Math.random() * 2 - 1;
      k[i] = 0.012 + Math.random() * 0.02;
      // start scattered across the hero for the convergence intro
      const a = Math.random() * Math.PI * 2, r = (0.6 + Math.random() * 0.9) * Math.max(W, H) * 0.6;
      px[i] = reduce ? 0 : CX + Math.cos(a) * r; py[i] = reduce ? 0 : CY + Math.sin(a) * r;
    }
    const M = mobile ? 26 : 64;
    amb = Array.from({ length: M }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.2 + .5 }));
    if (hud.count) hud.count.textContent = String(N).padStart(4, '0');
  }

  function layout() {
    const r = hero.getBoundingClientRect();
    const wasMobile = mobile;
    W = r.width; H = r.height; DPR = Math.min(window.devicePixelRatio || 1, 2);
    mobile = W < 900;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (mobile) { S = Math.min(W * 0.74, H * 0.36); CX = W * 0.56; CY = H * 0.27; }
    else { S = Math.min(H * 0.66, W * 0.38); CX = W * 0.73; CY = H * 0.52; }
    if (!N || wasMobile !== mobile) build();
  }

  // target position for particle i (pseudo-3D tilt + breathing + scroll dispersal)
  function target(i, out) {
    const u = hu[i] * S, v = hv[i] * S;
    const ay = mouse.sx * 0.42 + Math.sin(t * 0.35) * 0.1;
    const ax = mouse.sy * 0.26 + Math.cos(t * 0.27) * 0.05;
    const z0 = zj[i] * S * 0.07;
    const x1 = u * Math.cos(ay) + z0 * Math.sin(ay);
    const z1 = -u * Math.sin(ay) + z0 * Math.cos(ay);
    const y1 = v * Math.cos(ax) - z1 * Math.sin(ax);
    const z2 = v * Math.sin(ax) + z1 * Math.cos(ax);
    const f = 1 / (1 + z2 / (S * 2.6));
    let x = CX + x1 * f, y = CY + y1 * f;
    const b = Math.sin(t * 1.4 + seed[i] * 6.283) * 0.7;
    x += b; y += Math.cos(t * 1.1 + seed[i] * 6.283) * 0.7;
    if (scrollP > 0) {
      const du = hu[i] - cu, dv = hv[i] - cv, dl = Math.hypot(du, dv) || 1;
      const m = Math.pow(scrollP, 1.4) * S * (0.5 + seed[i] * 1.4);
      x += (du / dl + (seed[i] - .5) * .6) * m; y += (dv / dl + (zj[i]) * .4) * m - scrollP * 40;
    }
    out[0] = x; out[1] = y;
  }

  const tmp = [0, 0];
  const R = () => (mobile ? 70 : 120);

  function step(dt) {
    t += dt;
    intro = Math.min(1, intro + dt * 0.55);
    mouse.sx += (mouse.nx - mouse.sx) * 0.05;
    mouse.sy += (mouse.ny - mouse.sy) * 0.05;
    scrollP = Math.min(1, Math.max(0, window.scrollY / (H * 0.85)));

    if (t > nextWave && scrollP < 0.2) { addWave(CX + (cu * S), CY + (cv * S)); nextWave = t + 7 + Math.random() * 3; }
    for (let w = waves.length - 1; w >= 0; w--) { if (t - waves[w].t0 > 1.8) waves.splice(w, 1); }

    const rad = R(), r2 = rad * rad, mx = mouse.x, my = mouse.y, act = mouse.active;
    for (let i = 0; i < N; i++) {
      target(i, tmp);
      let ax = (tmp[0] - px[i]) * k[i] * (0.4 + intro * 0.9);
      let ay = (tmp[1] - py[i]) * k[i] * (0.4 + intro * 0.9);
      if (act) {
        const dx = px[i] - mx, dy = py[i] - my, d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 0.01) { const dd = Math.sqrt(d2), f = (1 - dd / rad) * 2.4; ax += dx / dd * f; ay += dy / dd * f; }
      }
      for (let w = 0; w < waves.length; w++) {
        const wv = waves[w], age = t - wv.t0, wr = age * 520, dx = px[i] - wv.x, dy = py[i] - wv.y;
        const dd = Math.sqrt(dx * dx + dy * dy) || 1, band = Math.abs(dd - wr);
        if (band < 50) { const f = (1 - band / 50) * 3.2 * (1 - age / 1.8); ax += dx / dd * f; ay += dy / dd * f; }
      }
      vx[i] = (vx[i] + ax) * 0.86; vy[i] = (vy[i] + ay) * 0.86;
      px[i] += vx[i]; py[i] += vy[i];
    }
    for (const a of amb) {
      a.x += a.vx; a.y += a.vy;
      if (a.x < -20) a.x = W + 20; if (a.x > W + 20) a.x = -20;
      if (a.y < -20) a.y = H + 20; if (a.y > H + 20) a.y = -20;
    }
  }

  function addWave(x, y) { waves.push({ x, y, t0: t }); if (waves.length > 4) waves.shift(); }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const fade = 1 - scrollP * 0.85;

    // ambient neural network
    ctx.lineWidth = 1;
    const LD = mobile ? 110 : 150, LD2 = LD * LD;
    for (let i = 0; i < amb.length; i++) {
      const a = amb[i];
      for (let j = i + 1; j < amb.length; j++) {
        const b = amb[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < LD2) { ctx.strokeStyle = `rgba(${lineRGB},${((1 - Math.sqrt(d2) / LD) * (dark ? .2 : .16) * fade).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      if (mouse.active) {
        const dx = a.x - mouse.x, dy = a.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 220) { ctx.strokeStyle = `rgba(${lineRGB},${((1 - d / 220) * .45).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      ctx.fillStyle = `rgba(${lineRGB},${(dark ? .55 : .45) * fade})`;
      ctx.fillRect(a.x - a.r / 2, a.y - a.r / 2, a.r * 1.6, a.r * 1.6);
    }

    // convergence glow
    const gx = CX + cu * S, gy = CY + cv * S, pulse = 0.55 + Math.sin(t * 2) * 0.15;
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, S * 0.55);
    g.addColorStop(0, `rgba(${glowRGB},${(dark ? .32 : .22) * pulse * fade})`);
    g.addColorStop(1, `rgba(${glowRGB},0)`);
    ctx.fillStyle = g; ctx.fillRect(gx - S, gy - S, S * 2, S * 2);

    // scan line sweep
    const scanCycle = 6, sp = (t % scanCycle) / 1.8, top = CY - S * 0.55, bot = CY + S * 0.55;
    const scanY = sp <= 1 ? lerp(top, bot, sp) : -9999;

    // symbol particles (batched by tone)
    if (dark) ctx.globalCompositeOperation = 'lighter';
    const sz = Math.max(1.3, S / 175);
    ctx.globalAlpha = Math.min(1, 0.25 + intro) * fade;
    for (let c = 0; c < 16; c++) {
      ctx.fillStyle = palette[c];
      for (let i = 0; i < N; i++) {
        let tn = tone[i];
        if (scanY > 0 && Math.abs(py[i] - scanY) < 7) tn = Math.min(15, tn + 7);
        if (tn !== c) continue;
        const s = sz * (0.8 + seed[i] * 0.5);
        ctx.fillRect(px[i] - s / 2, py[i] - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (scanY > 0) {
      const lg = ctx.createLinearGradient(CX - S * 0.7, 0, CX + S * 0.7, 0);
      lg.addColorStop(0, `rgba(${glowRGB},0)`); lg.addColorStop(.5, `rgba(${glowRGB},${dark ? .7 : .55})`); lg.addColorStop(1, `rgba(${glowRGB},0)`);
      ctx.fillStyle = lg; ctx.fillRect(CX - S * 0.7, scanY, S * 1.4, 1);
    }

    // neural links from cursor into the symbol
    if (mouse.active) {
      const rad = R() * 1.5, r2 = rad * rad; let drawn = 0;
      ctx.lineWidth = .7;
      for (let i = 0; i < N && drawn < 46; i += 3) {
        const dx = px[i] - mouse.x, dy = py[i] - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < r2) { ctx.strokeStyle = `rgba(${lineRGB},${((1 - Math.sqrt(d2) / rad) * .5).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(px[i], py[i]); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); drawn++; }
      }
      ctx.strokeStyle = `rgba(${lineRGB},.55)`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 4, 0, Math.PI * 2); ctx.stroke();
    }

    // shockwave rings
    for (const w of waves) {
      const age = t - w.t0, r = age * 520;
      ctx.strokeStyle = `rgba(${lineRGB},${(0.35 * (1 - age / 1.8)).toFixed(3)})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(w.x, w.y, r, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt); draw();
    fpsAcc += dt; fpsFrames++; hudTimer += dt;
    if (hudTimer > .5) {
      if (hud.fps) hud.fps.textContent = String(Math.round(fpsFrames / fpsAcc));
      if (hud.mode) hud.mode.textContent = scrollP > .08 ? 'DISPERSAL' : mouse.active ? 'INTERACTION' : waves.length ? 'PULSE' : 'CONVERGENCE';
      fpsAcc = 0; fpsFrames = 0; hudTimer = 0;
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function staticRender() {
    for (let i = 0; i < N; i++) { target(i, tmp); px[i] = tmp[0]; py[i] = tmp[1]; }
    intro = 1; draw();
  }

  // events
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true;
    mouse.nx = (mouse.x / W - .5) * 2; mouse.ny = (mouse.y / H - .5) * 2;
    if (hud.x) hud.x.textContent = String(Math.round(mouse.x)).padStart(3, '0');
    if (hud.y) hud.y.textContent = String(Math.round(mouse.y)).padStart(3, '0');
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { mouse.active = false; mouse.x = mouse.y = -9999; mouse.nx = mouse.ny = 0; });
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('a, button, input, select, textarea')) return;
    const r = hero.getBoundingClientRect(); addWave(e.clientX - r.left, e.clientY - r.top);
  });

  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); if (reduce) staticRender(); }, 120); });
  document.addEventListener('cerevik:theme', () => { readTheme(); if (reduce) staticRender(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (visible) start(); });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !document.hidden) start(); else stop(); }, { threshold: 0 }).observe(hero);

  readTheme();
  layout();
  if (reduce) staticRender(); else start();
})();
