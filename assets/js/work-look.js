/* The Work page, second scene. The CEREVIK symbol is a window: the next piece of work waits behind its petals,
   and scrolling carries the visitor through one of them. Colour arrives with the visitor and leaves again as green. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-lk]');
  if (!K || !root) return;
  const { $, $$, clamp, mix, ease, put, calm, rtl } = K, stage = $('[data-lk-stage]'), notes = $$('[data-lk-note]'), steps = $$('[data-lk-step]'), intro = $('[data-lk-intro]');
  const small = innerWidth <= 900, names = stage.dataset.looks.split(' '), LAST = names.length, pics = names.map(() => ({ im: null, green: null }));
  const outline = K.SYMBOL.map(d => new Path2D(d)), all = new Path2D(); outline.forEach(p => all.addPath(p));
  const EYE = [[-62, -53], [103, -86], [-42, 80], [-62, -53], [103, -86]], TIP = [[-126, -58], [122, -128], [-64, 122]]; // the petal we go through, each time another one
  let W = 1, H = 1, goal = 0, now = 0, T = 0, asked = false, drawn = '';
  const view = K.canvas($('[data-lk-art]'), (w, h) => { W = w; H = h; drawn = ''; paint(); }, { max: small ? 1.6 : 1.25 }), c = view.c;

  function fetchAll() {
    if (asked) return; asked = true;
    const one = i => { if (i >= LAST) return; const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { pics[i].im = im; const w = small ? 420 : 960; const cool = () => { if (names[i].includes('flag')) return; // a national flag keeps its own colours
       pics[i].green = K.greens(im, w, Math.round(w * im.height / im.width)); drawn = ''; paint(); }; if ('requestIdleCallback' in window) requestIdleCallback(cool, { timeout: 500 }); else setTimeout(cool, 60); drawn = ''; paint(); one(i + 1); }); im.onerror = () => one(i + 1); im.src = `${K.root}assets/img/work/look-${names[i]}${small ? '-sm' : ''}.webp${(document.querySelector('[data-wk-sheet]')?.dataset.wkSheet.match(/\?.*/) || [''])[0]}`; }; one(0);
  }
  new IntersectionObserver((l, io) => { if (l.some(e => e.isIntersecting)) { io.disconnect(); fetchAll(); } }, { rootMargin: '140% 0px' }).observe(root);

  /** Draws a picture so that it fills a box. */
  function fill(im, x, y, w, h, zoom = 1) { const k = Math.max(w / im.width, h / im.height) * zoom, iw = im.width * k, ih = im.height * k; c.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
  const veil = (a, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([at, v]) => g.addColorStop(at, `rgba(1,15,11,${(v * a).toFixed(3)})`)); c.fillStyle = g; c.fillRect(0, 0, W, H); };

  function paint() {
    if (!W || !H) return; const u = now, k = Math.min(LAST, Math.floor(u)), t = clamp(u - k), d = view.d, side = rtl ? 0 : 1; c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // Where we are.
    const here = k ? pics[k - 1] : null, colour = 1 - ease(.2, .48, t);
    if (here?.im) { const zoom = 1 + .09 * t; if (colour < 1 && here.green) fill(here.green, 0, 0, W, H, zoom); if (colour > 0 || !here.green) { c.globalAlpha = here.green ? colour : 1; fill(here.im, 0, 0, W, H, zoom); c.globalAlpha = 1; } }
    else { c.fillStyle = '#010b08'; c.fillRect(0, 0, W, H); const x = small ? W * .5 : W * (side ? .7 : .3), g = c.createRadialGradient(x, H * .46, 0, x, H * .46, W * .5); g.addColorStop(0, 'rgba(5,145,111,.34)'); g.addColorStop(1, 'rgba(5,145,111,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (here?.im) edges(1 + .6 * ease(.2, .5, t));
    if (k >= LAST) return; // the last piece stays
    // The window to the next piece.
    const next = pics[k], open = ease(.3, .92, t), arrive = k ? ease(.02, .16, t) : 1; if (arrive <= 0) return;
    const s0 = (small ? Math.min(W * .62, H * .3) : Math.min(W * .25, H * .46)) / 266 * (k ? .86 : 1.12), eye = EYE[k], bx = small ? W * .5 : W * (side ? .715 : .285), by = small ? H * (k ? .3 : .4) : H * .47, far = Math.hypot(W, H) / 2 / 26, s = s0 * Math.pow(far / s0, open) * mix(.82, 1, arrive), sway = calm ? 0 : 1 - ease(0, .3, open), qx = mix(bx + eye[0] * s0, W / 2, ease(0, .8, open)) + Math.sin(T * .7) * 7 * sway, qy = mix(by + eye[1] * s0, H / 2, ease(0, .8, open)) + Math.cos(T * .9) * 8 * sway, x = qx - eye[0] * s, y = qy - eye[1] * s;
    const into = () => c.setTransform(s * d, 0, 0, s * d, x * d, y * d);
    c.save(); into(); c.clip(all); c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = arrive; c.fillStyle = '#04382b'; c.fillRect(0, 0, W, H);
    if (next.im) { const g = ease(.12, .86, open), h0 = 292 * s, w0 = Math.max(h0, h0 * next.im.width / next.im.height), fx = mix(x - w0 / 2 - 4 * s, 0, g), fy = mix(y - h0 / 2, 0, g); fill(next.im, fx, fy, mix(w0, W, g), mix(h0, H, g)); }
    const glass = 1 - ease(.25, .8, open); if (glass > 0) { into(); c.globalAlpha = glass * arrive; for (let i = 0; i < 3; i++) { const g = c.createLinearGradient(74, 19, ...TIP[i]); g.addColorStop(0, 'rgba(1,15,11,.62)'); g.addColorStop(.42, 'rgba(1,15,11,.06)'); g.addColorStop(1, 'rgba(81,217,184,.2)'); c.fillStyle = g; c.fill(outline[i]); } c.globalCompositeOperation = 'lighter'; c.lineWidth = 10; c.strokeStyle = 'rgba(81,217,184,.2)'; c.stroke(all); c.globalCompositeOperation = 'source-over'; }
    if (open > .5) { c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = ease(.55, 1, open); edges(1); }
    c.restore(); into(); c.globalCompositeOperation = 'lighter'; for (const [w, a] of [[13, .06], [5, .16], [1.5, .85]]) { c.lineWidth = w / s; c.strokeStyle = `rgba(153,239,214,${(a * arrive * (1 - ease(.86, 1, open))).toFixed(3)})`; c.stroke(all); } c.globalCompositeOperation = 'source-over'; c.setTransform(d, 0, 0, d, 0, 0);
  }
  function edges(a) { if (small) { veil(Math.min(1, a), 0, 0, 0, H, [[0, .62], [.2, .08], [.46, .1], [.78, .84], [1, .97]]); return; } veil(Math.min(1, a), 0, 0, 0, H, [[0, .72], [.15, .1], [.56, .06], [.84, .78], [1, .96]]); veil(Math.min(1, a * .9), rtl ? W : 0, 0, rtl ? W * .5 : W * .5, 0, [[0, .4], [.5, .14], [1, 0]]); }

  function write() {
    const u = now; if (intro) intro.classList.toggle('is-on', u < .34);
    notes.forEach((n, i) => { const on = u > i + .88 && (u < i + 1.36 || i === LAST - 1); if (n._on !== on) { n._on = on; n.classList.toggle('is-on', on); n.inert = !on; } });
    const at = clamp(Math.floor(u - .6), -1, LAST - 1); steps.forEach((b, i) => { const v = clamp(u - .62 - i); put(b, '--fill', i < LAST - 1 ? clamp(v).toFixed(3) : (u > LAST - .1 ? 1 : 0)); const on = i === at; if (b._on !== on) { b._on = on; b.classList.toggle('is-on', on); if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); } });
  }
  const frame = () => { const key = `${now.toFixed(4)}|${W}|${H}`; write(); if (calm && key === drawn) return; drawn = key; paint(); };

  if (calm) { // no travelling: the names below change the picture
    const show = i => { now = i + 1; fetchAll(); drawn = ''; frame(); }; steps.forEach((b, i) => b.addEventListener('click', () => show(i))); show(0);
  } else {
    const HOLD = .5, scrub = K.scrub(root, stage, p => { goal = Math.min(LAST, p * (LAST + HOLD)); });
    K.loop(stage, (t, dt) => { T = t; now = Math.abs(goal - now) < .0006 ? goal : mix(now, goal, 1 - Math.pow(.0006, dt)); frame(); }, { margin: '40px' });
    const go = i => scrub.to(clamp((i + 1.04) / (LAST + HOLD)), 1500); steps.forEach((b, i) => b.addEventListener('click', () => go(i)));
    $('[data-lk-art]').addEventListener('click', () => { const i = Math.floor(now + .3); if (i < LAST) go(i); });
  }
  $$('[data-lk-open]').forEach(b => b.addEventListener('click', () => document.getElementById(`list-${b.dataset.lkOpen}`)?.querySelector('[data-open]')?.click()));
  K.quiet(root); frame();
})();
