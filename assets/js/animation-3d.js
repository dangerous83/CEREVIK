/* The 3D Animation page: a villa over still water, seen in finished pictures from every side. Dragging turns it, one slider
   changes the hour, another lifts the roof. Below, the same villa goes from a drawing to a film.
   Nothing is rendered live, so the page opens at once and runs on any computer. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-th]'); if (!K || !root) return;
  const { $, $$, clamp, mix, ease, put, say, calm, rtl } = K, small = innerWidth <= 900, dir = `${K.root}assets/img/house/${small ? 'sm/' : ''}`;
  // Every position is a fraction of the full picture, 1600 by 800. Phones get its right part, where the villa stands.
  const CUT = small ? .3 : 0, TURNS = 67, HOME = 24, OPENS = 12, STEP = Number($('[data-th-stage]').dataset.step) || 1, /* 2 means: every second side exists */ two = i => String(i).padStart(2, '0'), code = ($('[data-th-still]').getAttribute('src').match(/\?.*/) || [''])[0];

  // ── Pictures: asked for once, kept, and loaded three at a time ──
  const pics = new Map(), waiting = []; let busy = 0, dirty = true;
  function ask(name) { let p = pics.get(name); if (p) return p.job; p = { im: null }; const im = new Image(); im.decoding = 'async'; im.src = `${dir}${name}.webp${code}`; p.job = im.decode().then(() => { p.im = im; dirty = true; }, () => { pics.delete(name); }); pics.set(name, p); return p.job; }
  const got = name => pics.get(name)?.im || null, work = () => { while (busy < 3 && waiting.length) { const n = waiting.shift(); if (pics.has(n)) continue; busy++; ask(n).finally(() => { busy--; work(); }); } }, queue = list => { waiting.push(...list); work(); };
  /** The loaded picture nearest to a step. */
  const near = (set, i, n) => { for (let k = 0; k < n; k++) for (const j of [i - k, i + k]) if (j >= 0 && j < n) { const p = got(`${set}-${two(j)}`); if (p) return p; } return null; };
  // Useful from the first one on: far apart first, then everything between
  const spread = (from, n, last = 1) => { const out = [from]; for (const step of [16, 8, 4, 2, 1]) if (step >= last) for (let i = from % step; i < n; i += step) if (!out.includes(i)) out.push(i); return out; }, names = (set, list) => list.map(i => `${set}-${two(i)}`), side = v => Math.round(v / STEP) * STEP;
  const slow = navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType || '');

  // ── The first screen ──
  const view = K.canvas($('[data-th-canvas]'), () => { dirty = true; }, { max: small ? 2 : 1.25 }), air = K.canvas($('[data-th-air]'), null, { max: 1.5 }), hint = $('[data-th-hint]'), hourIn = $('[data-th-hour]'), openIn = $('[data-th-open]'), turnIn = $('[data-th-turn]'), clock = $('[data-th-clock]'), desk = $('[data-th-desk]');
  const now = { yaw: HOME, open: 0, hour: 0 }, goal = { yaw: HOME, open: 0, hour: 0 }; let touched = false, held = false, speed = 0, full = false;
  /** Where the full picture sits in a box, so that the villa is always in view. */
  function place(w, h) { const k = small ? h / 800 : Math.max(w / 1600, Math.min(h / 800, w * 1.1 / 1600)), W = 1600 * k, H = 800 * k; return small ? { W, H, x: w * .5 - W * .672, y: 0, h } : { W, H, x: w * .972 - W * .9422, y: (h - H) * (H > h ? .35 : .5), h }; }
  const stamp = (c, im, p, a = 1) => { if (!im || a <= .003) return; c.globalAlpha = a; const iw = im.naturalWidth, ih = im.naturalHeight; if (!small) { /* sky, water and side continue where the picture ends */ if (p.x > 0) c.drawImage(im, 0, 0, 3, ih, 0, p.y, p.x + 1, p.H); if (p.y > 0) c.drawImage(im, 0, 0, iw, 2, p.x, 0, p.W, p.y + 1); const low = p.y + p.H; if (low < p.h) c.drawImage(im, 0, ih - 2, iw, 2, p.x, low - 1, p.W, p.h - low + 1); } c.drawImage(im, p.x + p.W * CUT, p.y, p.W * (1 - CUT), p.H); c.globalAlpha = 1; };
  // The first picture stands exactly where the drawn one will be
  const first = $('[data-th-still]'), sit = () => { if (small) return; const b = first.closest('[data-th-stage]'), p = place(b.clientWidth, b.clientHeight); Object.assign(first.style, { inset: 'auto', left: `${rtl ? b.clientWidth - p.x - p.W : p.x}px`, top: `${p.y}px`, width: `${p.W}px`, height: `${p.H}px`, objectFit: 'fill', translate: 'none' }); }; sit(); addEventListener('resize', sit);
  /** One step of a set, or two neighbours while it is moving. */
  function step(c, set, f, n, p, a = 1, by = 1) { const i = Math.floor(f / by) * by, t = ease(.18, .82, (f - i) / by); stamp(c, near(set, clamp(i, 0, n - 1), n), p, a); if (t > .01 && i + by < n) stamp(c, near(set, i + by, n), p, a * t); }
  const dayOf = v => ease(.34, .97, v);
  function paint() {
    const { c, w, h } = view; if (!w) return; const p = place(w, h), day = dayOf(now.hour), opened = now.open > .004 && Math.abs(now.yaw - HOME) < 1 && got('o-11'); c.setTransform(view.d, 0, 0, view.d, 0, 0); if (rtl) { c.translate(w, 0); c.scale(-1, 1); }
    if (opened) { step(c, 'o', now.open * (OPENS - 1), OPENS, p); if (day > .003) step(c, 'p', now.open * (OPENS - 1), OPENS, p, day); } else { step(c, 'n', now.yaw, TURNS, p, 1, STEP); if (day > .003) step(c, 'd', now.yaw, TURNS, p, day, STEP); }
    if (!full && got(`n-${HOME}`)) { full = true; root.classList.add('is-live'); }
  }
  // Light on the water, a spark that runs around the ring, dust in the air
  const sprite = document.createElement('canvas'), chance = K.rng(23), glints = Array.from({ length: small ? 22 : 40 }, () => { const u = chance(), v = chance(); return { x: .455 + u * .4, y: .775 + v * .15 - u * .1, l: .003 + chance() * .008, f: chance() * 6.28, s: .7 + chance() * 1.9, warm: u > .3 && u < .78 && v > .3 }; }), motes = Array.from({ length: small ? 16 : 34 }, () => ({ x: chance(), y: chance(), r: 1.6 + chance() * 3, f: chance() * 6.28, s: .3 + chance() }));
  { sprite.width = sprite.height = 64; const s = sprite.getContext('2d'), g = s.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(240,255,250,1)'); g.addColorStop(.13, 'rgba(170,245,222,.9)'); g.addColorStop(.38, 'rgba(81,217,184,.2)'); g.addColorStop(1, 'rgba(5,145,111,0)'); s.fillStyle = g; s.fillRect(0, 0, 64, 64); }
  function breathe(t) {
    const { c, w, h, d } = air; if (!w) return; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); if (rtl) { c.translate(w, 0); c.scale(-1, 1); } const p = place(w, h), night = 1 - dayOf(now.hour), X = u => p.x + u * p.W, Y = v => p.y + v * p.H; c.globalCompositeOperation = 'lighter';
    if (night > .02) for (const g of glints) { const a = Math.max(0, Math.sin(t * g.s + g.f)) ** 3 * night * .75; if (a < .02) continue; c.fillStyle = g.warm ? `rgba(255,226,178,${a})` : `rgba(130,245,214,${a})`; c.beginPath(); c.ellipse(X(g.x + Math.sin(t * .7 + g.f) * .004), Y(g.y + now.open * .06), g.l * p.W * (.5 + a), Math.max(.6, p.H * .0011), 0, 0, 7); c.fill(); }
    const u = (t * .16) % 1, a = mix(160, 356, u) * Math.PI / 180, on = Math.sin(u * Math.PI) ** .5 * (1 - ease(0, .3, now.open)) * (.35 + .65 * night); for (let k = 0; k < 9; k++) { const b = a - k * .028, r = (k ? 9 - k * .8 : 26) * (p.W / 1600); c.globalAlpha = on * (k ? .5 - k * .05 : 1); c.drawImage(sprite, X(.668) + Math.cos(b) * p.W * .1208 - r, Y(.2985) + Math.sin(b) * p.W * .1208 - r, r * 2, r * 2); }
    for (const m of motes) { const x = (m.x + Math.sin(t * .05 * m.s + m.f) * .04) * w, y = (((m.y - t * .007 * m.s) % 1) + 1) % 1 * h * .8, r = m.r * 3; c.globalAlpha = (.08 + .26 * (.5 + .5 * Math.sin(t * m.s + m.f))) * (.3 + .7 * night); c.drawImage(sprite, x - r, y - r, r * 2, r * 2); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }

  // What the visitor does
  const tell = () => { const m = (21 * 60 + 30 + goal.hour * 570) % 1440, s = `${two(m / 60 | 0)}:${two(Math.floor(m % 60 / 5) * 5)}`; if (clock.textContent !== s) clock.textContent = s; }, used = () => { touched = true; hint.classList.add('is-off'); };
  const dayPictures = () => { const i = side(goal.yaw); if (goal.open > .004) { ask(`p-${two(Math.round(goal.open * (OPENS - 1)))}`); queue(names('p', spread(0, OPENS))); } else { ask(`d-${two(i)}`); queue(names('d', [i - STEP, i + STEP].filter(v => v >= 0 && v < TURNS))); } }, sides = () => { queue(names('n', spread(HOME, TURNS, STEP))); if (goal.hour > .3) queue(names('d', spread(side(goal.yaw), TURNS, 2))); };
  hourIn.addEventListener('input', () => { used(); goal.hour = hourIn.value / 100; tell(); if (goal.hour > .3) dayPictures(); if (calm) still(); });
  openIn.addEventListener('input', () => { used(); goal.open = openIn.value / 100; if (goal.open > .004) { goal.yaw = HOME; turnIn.value = HOME; ask('o-11'); queue(names('o', spread(0, OPENS))); if (goal.hour > .3) dayPictures(); } if (calm) still(); });
  // A roof at rest stands exactly on one picture
  openIn.addEventListener('change', () => { goal.open = Math.round(goal.open * (OPENS - 1)) / (OPENS - 1); });
  const turnTo = v => { goal.yaw = clamp(v, 0, TURNS - 1); if (goal.open > 0) { goal.open = 0; openIn.value = 0; } };
  turnIn.addEventListener('input', () => { used(); turnTo(side(Number(turnIn.value))); sides(); if (calm) still(); });
  K.drag($('[data-th-canvas]'), { start() { held = true; speed = 0; used(); sides(); }, move({ dx, w }) { const s = -dx * (rtl ? -1 : 1) * TURNS / (w * (small ? .9 : .56)); speed = mix(speed, s, .5); turnTo(goal.yaw + s); if (calm) { now.yaw = goal.yaw; still(); } }, end() { held = false; turnTo(side(goal.yaw + speed * 7)); turnIn.value = goal.yaw; if (calm) still(); } });
  desk.addEventListener('submit', e => e.preventDefault());
  $('[data-idea-link]').addEventListener('click', () => { const h = clock.textContent; K.idea(K.arabic ? `أدرت الفيلا على موقعكم ورأيتها في الساعة ${h}.\n\nأريد أن أرى مشروعي بالأبعاد الثلاثية: ` : `I turned the villa on your site and saw it at ${h}.\n\nI want to see my project in 3D: `); });
  const room = () => put(root, '--th-desk', `${desk.offsetHeight + 34}px`); new ResizeObserver(room).observe(desk); room(); tell();

  async function still() { const i = side(goal.yaw), day = dayOf(goal.hour) > .003, k = Math.round(goal.open * (OPENS - 1)); await Promise.all(k ? [ask(`o-${two(k)}`), day && ask(`p-${two(k)}`), ask('o-11')] : [ask(`n-${two(i)}`), day && ask(`d-${two(i)}`)]); Object.assign(now, { yaw: i, open: k / (OPENS - 1), hour: goal.hour }); paint(); }
  if (calm) { ask(`n-${HOME}`).then(paint); new ResizeObserver(() => paint()).observe($('[data-th-canvas]')); }
  else {
    const all = names('n', spread(HOME, TURNS, 2)), begin = () => { ask(`n-${HOME}`); queue(slow ? all.slice(0, 9) : all); if (!slow) setTimeout(() => queue(names('o', spread(0, OPENS))), 2500); }; if (document.readyState === 'complete') setTimeout(begin, 60); else addEventListener('load', () => setTimeout(begin, 60), { once: true });
    // Once every side is there, the villa turns into place by itself: the visitor sees that it can.
    let shown = false, show = 0; const born = performance.now();
    K.loop(root, (t, dt) => {
      if (!shown && !slow && !touched && scrollY < innerHeight * .4 && all.every(got)) { shown = true; if (performance.now() - born < 14000) show = .0001; }
      if (show && !touched) { show = Math.min(1, show + dt / 3.2); const e = Math.sin(show * Math.PI * 2) * Math.sin(show * Math.PI); now.yaw = goal.yaw = HOME + e * 20; if (show === 1) { show = 0; now.yaw = goal.yaw = HOME; } dirty = true; }
      // First home, then the roof. First the roof closes, then it turns.
      const away = Math.abs(now.yaw - HOME) > .9, k = 1 - Math.exp(-dt * (held ? 16 : 7)); for (const n of ['yaw', 'open', 'hour']) { const d = goal[n] - now[n]; if (!d || n === 'open' && d > 0 && away || n === 'yaw' && now.open > .02 && !away) continue; now[n] = Math.abs(d) < (n === 'yaw' ? .02 : .001) ? goal[n] : now[n] + d * k; dirty = true; }
      if (dirty) { dirty = false; paint(); } breathe(t);
    });
  }

  // ── From a drawing to a film ──
  const section = $('[data-tv]'), stage = $('[data-tv-stage]'), steps = $$('[data-tv-step]'), art = K.canvas($('[data-tv-art]'), () => film(at), { max: small ? 2 : 1.25 }), FILM = ['f0', 'f1', 'f2', 'f3', 'f4'], STORY = ['lines', 'clay', 'l1', 'l2', 'l3', `n-${HOME}`, ...FILM]; let at = 0, on = -1, beat = 0; K.quiet(root, section);
  new IntersectionObserver((l, io) => { if (l.some(e => e.isIntersecting)) { io.disconnect(); queue(STORY); for (const s of STORY) ask(s).then(() => film(at)); } }, { rootMargin: '120% 0px' }).observe(section); K.font('Geist Mono', 'geist-mono-latin-wght-normal.woff2', '100 900');
  const TAGS = [['l2', .385, .5199, .4543, 'Garden', -.075, -.17], ['l3', .425, .6516, .5, 'Rooms', -.02, .205], [`n-${HOME}`, .465, .845, .558, 'Pool', .055, .16]];
  function film(p) {
    at = p; const { c, w, h, d } = art; if (!w) return; const boxH = small ? h * .62 : h, pic = small ? (() => { const H = Math.min(boxH * .86, w * 1.04), W = H * 2; return { W, H, x: w * .5 - W * .672, y: boxH * .56 - H * .5, h: boxH }; })() : place(w, h), X = u => pic.x + u * pic.W, Y = v => pic.y + v * pic.H, F = small ? w / 390 : Math.min(1.25, w / 1440);
    c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; let g = c.createLinearGradient(0, 0, 0, boxH); g.addColorStop(0, '#010906'); g.addColorStop(.36, '#04261c'); g.addColorStop(.37, '#02120d'); g.addColorStop(1, '#010705'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.save(); if (rtl) { c.translate(w, 0); c.scale(-1, 1); }
    const word = (s, x, y, { size = 13, align = 'center', a = 1, color = '#EAFFF8', weight = 500 } = {}) => { c.save(); c.translate(x, y); if (rtl) c.scale(-1, 1); c.globalAlpha *= a; c.fillStyle = color; c.font = `${weight} ${size * F}px "Geist Mono", ui-monospace, "Noto Sans Arabic", monospace`; c.textAlign = rtl && align !== 'center' ? (align === 'left' ? 'right' : 'left') : align; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore(); };
    const drawn = ease(0, .16, p), clay = ease(.2, .29, p), real = ease(.315, .365, p), screen = ease(.505, .575, p), split = ease(.8, .9, p);
    if (screen < 1) {
      // 1. The drawing: a grid, then line after line
      if (clay < 1) { const front = X(mix(.36, .985, drawn)); c.save(); c.beginPath(); c.rect(X(.3), Y(0), X(1) - X(.3), pic.H); c.clip(); c.strokeStyle = 'rgba(153,239,214,.07)'; c.lineWidth = 1; c.beginPath(); for (let u = .3; u <= 1.001; u += .025) { c.moveTo(X(u), Y(0)); c.lineTo(X(u), Y(1)); } for (let v = 0; v <= 1; v += .05) { c.moveTo(X(.3), Y(v)); c.lineTo(X(1), Y(v)); } c.globalAlpha = 1 - clay; c.stroke(); c.restore();
        const im = got('lines'); if (im) { c.save(); c.beginPath(); c.rect(0, 0, front, h); c.clip(); c.globalCompositeOperation = 'lighter'; stamp(c, im, pic, 1); c.restore(); } if (drawn > .004 && drawn < .998) { const a = Math.sin(drawn * Math.PI) ** .4; g = c.createLinearGradient(front - 60, 0, front + 3, 0); g.addColorStop(0, 'rgba(81,217,184,0)'); g.addColorStop(1, `rgba(81,217,184,${.3 * a})`); c.fillStyle = g; c.fillRect(front - 60, Y(.12), 63, pic.H * .74); c.fillStyle = `rgba(234,255,248,${.9 * a})`; c.fillRect(front, Y(.12), 1.5, pic.H * .74); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const y = Y(.3 + .1 * i + .035 * Math.sin(p * 190 + i * 2.1)), r = (9 + 5 * Math.sin(p * 300 + i)) * F; c.globalAlpha = a; c.drawImage(sprite, front - r, y - r, r * 2, r * 2); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
        // The measures of the plot, as on a real plan
        const m = ease(.13, .185, p) * (1 - ease(0, .3, clay)); if (m > .01) { c.strokeStyle = '#51D9B8'; c.lineWidth = 1.2 * F; const line = (a, b, s, ox, oy) => { const x1 = X(a[0]) + ox, y1 = Y(a[1]) + oy, x2 = X(b[0]) + ox, y2 = Y(b[1]) + oy, q = m; c.globalAlpha = m; c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(x1, y1); c.moveTo(X(b[0]), Y(b[1])); c.lineTo(x2, y2); c.moveTo(mix(x1, x2, .5 - q / 2), mix(y1, y2, .5 - q / 2)); c.lineTo(mix(x1, x2, .5 + q / 2), mix(y1, y2, .5 + q / 2)); c.stroke(); word(s, (x1 + x2) / 2 + (ox < 0 ? -8 : 10) * F, (y1 + y2) / 2 + 17 * F, { size: 14, align: ox < 0 ? 'right' : 'left', color: '#99EFD6' }); c.globalAlpha = 1; }; const o = 26 * F; line([.524, .7525], [.9422, .5963], say('27 m'), o * .35, o); if (!small) line([.4013, .5844], [.524, .7525], say('18.6 m'), -o * .5, o * .8); } }
      // 2. The model grows out of the ground, gets its materials, and its lights go on one by one
      if (clay > 0) { const im = got('clay'), y = Y(mix(.98, -.02, clay)); if (im) { c.save(); c.beginPath(); c.rect(-9, y, w + 18, h); c.clip(); stamp(c, im, pic); c.restore(); } if (clay < 1) { g = c.createLinearGradient(0, y - 2, 0, y + 70); g.addColorStop(0, 'rgba(120,240,208,.5)'); g.addColorStop(1, 'rgba(81,217,184,0)'); c.fillStyle = g; c.fillRect(0, y, w, 70); c.fillStyle = 'rgba(234,255,248,.9)'; c.fillRect(0, y - 1, w, 1.6); } }
      if (real > 0) { const im = got('l1'), x = mix(X(.34), w + 40, real); if (im) { c.save(); c.beginPath(); c.moveTo(-9, -9); c.lineTo(x + 40, -9); c.lineTo(x - 40, h + 9); c.lineTo(-9, h + 9); c.clip(); stamp(c, im, pic); c.restore(); } if (real < 1) { c.strokeStyle = 'rgba(234,255,248,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 40, -9); c.lineTo(x - 40, h + 9); c.stroke(); } }
      for (const [name, s, u, v, title, dx, dy] of TAGS) { const a = ease(s - .012, s + .012, p); stamp(c, got(name), pic, a); const tag = ease(s - .01, s + .012, p) * (1 - ease(.485, .505, p)); if (tag > .01) { const x = X(u), y = Y(v), tw = (say(title).length * 8.4 + 26) * F, x2 = clamp(X(u + dx * (small ? .7 : 1)), tw / 2 + 10, w - tw / 2 - 10), y2 = Y(v + dy); c.globalAlpha = tag; c.strokeStyle = 'rgba(234,255,248,.8)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y); c.lineTo(mix(x, x2, tag), mix(y, y2, tag)); c.stroke(); c.fillStyle = '#EAFFF8'; c.beginPath(); c.arc(x, y, 3.4 * F, 0, 7); c.fill(); c.fillStyle = 'rgba(1,15,11,.86)'; c.beginPath(); c.roundRect(x2 - tw / 2, y2 - 14 * F, tw, 28 * F, 14 * F); c.fill(); c.strokeStyle = 'rgba(81,217,184,.7)'; c.stroke(); word(say(title), x2, y2 + 1, { size: 13 }); c.globalAlpha = 1; } }
    }
    if (screen > 0) {
      // 3. The picture becomes a screen that stands on the water, and the film runs
      const L = small ? 14 : Math.max(w * .385, 470), R = small ? w - 14 : w - Math.max(34, w * .055), base = small ? boxH * .8 : h * .7, k = Math.max(0, Math.min(4.999, (p - .575) / .045)), shot = Math.floor(k), inside = k - shot;
      const cover = (im, x, y, W, H, z = 1, fx = .5, fy = .5) => { if (!im) return; const iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(W / iw, H / ih) * z, sw = W / s, sh = H / s; c.drawImage(im, (iw - sw) * fx, (ih - sh) * fy, sw, sh, x, y, W, H); };
      const panel = (im, x, y, W, H, a, { z = 1, fx = .5, fy = .5, r = 3 } = {}) => { if (a <= .003 || W < 3) return; c.save(); c.globalAlpha = a; // its mirror image on the water first
        const gap = base - (y + H), my = base + gap * .4; c.save(); c.beginPath(); c.rect(x - 30, base, W + 60, H); c.clip(); const strips = small ? 14 : 26, hh = H * .56 / strips; for (let i = 0; i < strips; i++) { const v = i / strips, sway = Math.sin(i * 1.3 + beat * 1.7) * (1 + v * 9) * F; c.globalAlpha = a * .5 * (1 - v) ** 1.7; c.save(); c.beginPath(); c.rect(x - 40, my + i * hh, W + 80, hh * .8); c.clip(); c.translate(sway, my + H); c.scale(1, -1); cover(im, x, 0, W, H, z, fx, fy); c.restore(); } c.restore(); c.globalAlpha = a;
        c.shadowColor = 'rgba(81,217,184,.55)'; c.shadowBlur = 38 * F; c.fillStyle = '#02120d'; c.beginPath(); c.roundRect(x - r, y - r, W + r * 2, H + r * 2, r * 1.6 + 2); c.fill(); c.shadowBlur = 0; c.save(); c.beginPath(); c.roundRect(x, y, W, H, r * 1.4); c.clip(); cover(im, x, y, W, H, z, fx, fy); c.restore(); c.restore(); };
      // Still water, a horizon and the glow of the screen
      c.globalAlpha = ease(0, .3, screen); g = c.createLinearGradient(0, 0, 0, base); g.addColorStop(0, '#010906'); g.addColorStop(1, '#0a5a46'); c.fillStyle = g; c.fillRect(0, 0, w, base); g = c.createLinearGradient(0, base, 0, small ? boxH * 1.12 : h); g.addColorStop(0, '#032b20'); g.addColorStop(1, '#010705'); c.fillStyle = g; c.fillRect(0, base, w, h - base); c.globalAlpha = 1;
      const wide = R - L, tall = wide / (small ? 1.62 : 2.388), fy0 = base - tall - 12 * F, one = pic, mixed = (a, b) => mix(a, b, screen), im = shot === 0 && inside < .3 && screen < 1 ? got(`n-${HOME}`) : got(FILM[shot]);
      const A = { x: L, y: fy0, W: mix(wide, wide * .66, split), H: mix(tall, tall * .66, split) }; A.y = mix(fy0, base - A.H - 12 * F, split);
      const x = mixed(one.x + one.W * CUT, A.x), y = mixed(one.y, A.y), W = mixed(one.W * (1 - CUT), A.W), H = mixed(one.H, A.H);
      if (screen < 1) { c.save(); c.shadowColor = `rgba(81,217,184,${.5 * screen})`; c.shadowBlur = 40; c.beginPath(); c.rect(x, y, W, H); c.fillStyle = '#02120d'; c.fill(); c.restore(); cover(got(`n-${HOME}`), x, y, W, H); c.globalAlpha = ease(.82, 1, screen); cover(got('f0'), x, y, W, H, 1.06); c.globalAlpha = 1; }
      else { const drift = [[.5, .5, .42, .5], [.6, .5, .4, .5], [.35, .5, .62, .5], [.5, .4, .5, .6], [.4, .5, .6, .5]][shot], zz = 1.06 + .09 * inside; panel(im, x, y, W, H, 1, { z: zz, fx: mix(drift[0], drift[2], inside), fy: mix(drift[1], drift[3], inside) });
        // Cut marks and the number of the shot, as in the edit
        const info = 1 - ease(.8, .82, p); if (info > .01) { const yy = base + (small ? 22 : 30) * F; for (let i = 0; i < 5; i++) { const xx = L + i * (wide * .036 + 5 * F); c.globalAlpha = info * (i <= shot ? 1 : .32); c.fillStyle = i <= shot ? '#51D9B8' : '#EAFFF8'; c.fillRect(xx, yy - 1.5, wide * .036, 3); if (i === shot) { c.globalAlpha = info; c.fillStyle = '#EAFFF8'; c.fillRect(xx, yy - 1.5, wide * .036 * inside, 3); } } c.globalAlpha = 1; word(`${say('Shot')} ${shot + 1} / 5`, R, yy, { align: 'right', a: info, color: '#99EFD6' }); }
        // 4. The same film leaves in every shape it needs
        const b = ease(.84, .92, p), e = ease(.875, .955, p), pw = wide * .145, ph = pw * 16 / 9, qw = wide * .148, qh = qw * 1.25; if (b > .003) panel(got('f0'), A.x + A.W + wide * .028, base - ph * mix(.7, 1, b) - 12 * F, pw, ph, b, { fx: .62, r: 6 }); if (e > .003) panel(got('f3'), A.x + A.W + wide * .028 + pw + wide * .024, base - qh * mix(.7, 1, e) - 12 * F, qw, qh, e, { fx: .55, r: 2 });
        const cap = (s, xx, a) => word(say(s), xx, base + 24 * F, { a, color: '#D9EFE7', size: small ? 11 : 13.5 }); cap('Film', A.x + A.W / 2, ease(.85, .9, p)); cap('Social', A.x + A.W + wide * .028 + pw / 2, b); cap('Print', A.x + A.W + wide * .052 + pw + qw / 2, e); }
    }
    c.restore();
    // The text needs a calm place
    if (!small) { const s = c.createLinearGradient(rtl ? w : 0, 0, rtl ? w * .52 : w * .48, 0); s.addColorStop(0, 'rgba(1,11,8,.9)'); s.addColorStop(.6, 'rgba(1,11,8,.62)'); s.addColorStop(1, 'rgba(1,11,8,0)'); c.fillStyle = s; c.fillRect(rtl ? w * .48 : 0, 0, w * .52, h); } else { const s = c.createLinearGradient(0, boxH * .84, 0, boxH * 1.04); s.addColorStop(0, 'rgba(1,11,8,0)'); s.addColorStop(1, '#010b08'); c.fillStyle = s; c.fillRect(0, boxH * .84, w, h); }
    const n = p < .2 ? 0 : p < .5 ? 1 : p < .8 ? 2 : 3; if (n !== on) { on = n; steps.forEach((li, i) => li.classList.toggle('is-on', i === n || calm)); }
  }
  if (calm) film(1); else { K.scrub(section, stage, film, .125); K.loop(section, (t, dt) => { beat += dt; if (at > .5) film(at); }); }
})();
