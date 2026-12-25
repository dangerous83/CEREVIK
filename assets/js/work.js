/* The Work page. 117 pieces of real work: together they are the CEREVIK symbol, and they can become a room or a globe.
   One 2D canvas and two picture sheets, so it runs on any computer and phone. Small pictures: tools/work-art.py. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-wk]');
  if (!K || !root) return;
  const { $, $$, clamp, mix, ease, put, say, calm, rtl } = K, canvas = $('[data-wk-canvas]'), stage = $('[data-wk-stage]');
  const DATA = JSON.parse($('[data-wk-list]').textContent), KEYS = ['id', 'kind', 'title', 'what', 'who', 'open', 'x', 'y', 'w', 'h', 'ratio', 'cover', 'petal', 'px', 'py', 'along', 'across', 'url'];
  const list = DATA.list.map((row, i) => Object.assign(Object.fromEntries(KEYS.map((k, n) => [k, row[n]])), { i, colour: 0, lift: 0, grow: 0, flash: 0, seed: K.rng(i * 77 + 5)() })), N = list.length;
  const F = 1500, TAU = Math.PI * 2, P = 9, phone = () => innerWidth <= 900, home = `${K.root}assets/img/`, code = (root.dataset.wkSheet.match(/\?.*/) || [''])[0]; // the code changes with the pictures, so nobody keeps an old sheet
  const base = { symbol: new Float32Array(N * P), room: new Float32Array(N * P), globe: new Float32Array(N * P) }, from = new Float32Array(N * P), cur = new Float32Array(N * P), aim = new Float32Array(P);
  const smooth = t => t * t * (3 - 2 * t), group = k => k === 'photo' ? 'photo' : k === 'film' ? 'film' : 'design';

  // ── Pictures ──
  const sheets = {}, crisp = new Map(), covers = new Map(); let waiting = [], busy = 0;
  const load = src => new Promise((ok, no) => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); im.onerror = no; im.src = src; });
  function pump() { while (busy < 5 && waiting.length) { const p = waiting.pop(); if (crisp.get(p.id)) continue; busy++; crisp.set(p.id, 1); load(`${home}work/${p.id}.webp${code}`).then(im => { crisp.set(p.id, im); redraw(); }).catch(() => {}).finally(() => { busy--; pump(); }); } }
  const want = p => { if (crisp.has(p.id)) return; crisp.set(p.id, 0); waiting.push(p); pump(); };
  const sharp = p => { const im = crisp.get(p.id); return im && im !== 1 ? im : null; };
  /** A sharp picture in the CEREVIK greens for the big cards of the room. Two new ones per frame at most, and only the last ones used are kept. */
  const greens = new Map(); let made = 0;
  function green(p, im) { let g = greens.get(p.id); if (g) { greens.delete(p.id); greens.set(p.id, g); return g; } if (made >= 2) return null; made++; g = K.greens(im, 330, 220); greens.set(p.id, g); if (greens.size > 64) greens.delete(greens.keys().next().value); return g; }
  const cover = p => { if (!covers.has(p.id)) { covers.set(p.id, null); load(home + p.cover).then(im => { covers.set(p.id, im); redraw(); }).catch(() => {}); } return covers.get(p.id); };

  // Two small stamps: the shadow one card throws on the next, and a soft light.
  const stamp = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return c; };
  const SHADE = stamp(48, 32, g => { const a = g.createLinearGradient(0, 0, 48, 32); a.addColorStop(0, 'rgba(0,8,6,0)'); a.addColorStop(.55, 'rgba(0,8,6,.1)'); a.addColorStop(1, 'rgba(0,8,6,.72)'); g.fillStyle = a; g.fillRect(0, 0, 48, 32); });
  const GLOW = stamp(128, 128, g => { const a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, 'rgba(153,239,214,1)'); a.addColorStop(.18, 'rgba(81,217,184,.5)'); a.addColorStop(.5, 'rgba(5,145,111,.14)'); a.addColorStop(1, 'rgba(5,145,111,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); });
  const motes = Array.from({ length: 42 }, (_, i) => { const r = K.rng(i * 991 + 3); return { x: r() * 2 - 1, y: r() * 2 - 1, z: r(), s: 2 + r() * 7, a: r() * TAU, v: .1 + r() * .3 }; });

  // ── State ──
  let shape = 'symbol', only = 'all', held = -1, hold = 0, away = 0, born = 0, changed = -9, T = 0, live = false, hot = -1;
  let W = 1, H = 1, cx = 0, cy = 0, size = 300, ox = 0, low = 0;
  let yaw = 0, pitch = 0, spin = 0, tip = 0, dragging = false, moved = 0, wide = 0, frame = 1, glass = 0; // frame: how much of the outline shows, glass: how far the petals hold the cards
  const turn = { symbol: 0, room: 0, globe: .6 }, tilt = { symbol: 0, room: 0, globe: -.22 };
  const pointer = { x: 0, y: 0, on: false, t: -9 }, torch = { x: 0, y: 0, on: 0 };
  const view = K.canvas(canvas, () => { measure(); redraw(); }, { max: phone() ? 2 : 1.75 });

  // On a phone the figure stands right under the text, however long the text is.
  const words = $('.wk__text'), seatStage = () => { if (phone()) root.style.setProperty('--wk-top', `${Math.round(words.offsetTop + words.offsetHeight)}px`); }; new ResizeObserver(seatStage).observe(words); seatStage();

  /** Where the figure stands, and how big it is. */
  function measure() {
    W = view.w; H = view.h; const small = phone(), desk = $('[data-wk-desk]').offsetHeight;
    low = small ? 0 : desk + 34; const top = small ? 0 : 74, room = H - low - top;
    cy = top + room * .5; cx = small ? W / 2 : W * (rtl ? .335 : .665); size = small ? Math.min(W * .84, H * .8) : Math.min(W * .43, room * .95); if (!ox) ox = cx;
    layout(room);
  }
  const set = (a, i, p, u, v) => { const n = i * P; a[n] = p[0]; a[n + 1] = p[1]; a[n + 2] = p[2]; a[n + 3] = u[0]; a[n + 4] = u[1]; a[n + 5] = u[2]; a[n + 6] = v[0]; a[n + 7] = v[1]; a[n + 8] = v[2]; };

  /** The three shapes, each with a place and a direction for every card. */
  function layout(room) {
    const k = size / 266;
    for (const p of list) {
      // Symbol: feathers on three petals. Each petal is cupped, and its tip bends towards the visitor.
      const a = DATA.roll[p.petal] * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), hw = DATA.card[p.petal] * k * .56, hh = hw / 1.5, t = p.across / 46;
      const depth = q => 30 * Math.sin(q.s * Math.PI) - 46 * q.s * q.s - 34 * q.t * q.t, z = depth({ s: p.along, t }), dz = (depth({ s: p.along + .02, t }) - z) / (.02 * 215), dt = (depth({ s: p.along, t: t + .04 }) - z) / (.04 * 46);
      const dir = [[-.93, -.36], [.32, -.95], [-.8, .6]][p.petal], gx = dir[0] * dz - dir[1] * dt * .8, gy = dir[1] * dz + dir[0] * dt * .8;
      set(base.symbol, p.i, [p.px * k, p.py * k, (z - p.along * 7) * k], [hw * ca, hw * sa, hw * (ca * gx + sa * gy)], [-hh * sa, hh * ca, hh * (-sa * gx + ca * gy)]);
      // Globe: evenly spread, facing outwards.
      const y = 1 - 2 * (p.i + .5) / N, r = Math.sqrt(1 - y * y), g = p.i * 2.39996, n = [Math.sin(g) * r, y, -Math.cos(g) * r], R = size * .43, gw = R * .205, gh = gw / 1.5, c = Math.hypot(n[0], n[2]) || 1, u = [-n[2] / c, 0, n[0] / c], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], up = v[1] < 0 ? -1 : 1;
      set(base.globe, p.i, [n[0] * R, n[1] * R, n[2] * R], u.map(q => q * gw), v.map(q => q * gh * up));
    }
    seat(room);
  }
  /** Room: a round wall with the visitor in the middle. The chosen kind hangs in front. */
  let wall = { R: 1, back: 0, step: 1 };
  function seat(room = H - low - (phone() ? 0 : 74)) {
    const rows = phone() ? 4 : 4, columns = Math.ceil(N / rows), front = phone() ? 760 : 420, k = F / (F + front), pitchY = room * (phone() ? .92 : .95) / rows / k, h = pitchY * .92, w = h * 1.5, R = columns * (w + pitchY * .08) / TAU, back = front - R, step = TAU / columns;
    wall = { R, back, step, front };
    const seats = []; for (let c = 0; c < columns; c++) for (let r = 0; r < rows; r++) seats.push([c, r]);
    const side = ([c]) => { const d = c > columns / 2 ? c - columns : c; return Math.abs(d); };
    seats.sort((a, b) => side(a) - side(b) || a[0] - b[0] || a[1] - b[1]);
    const order = [...list].sort((a, b) => (only !== 'all' ? (b.kind === only) - (a.kind === only) : 0) || (only === 'all' ? a.seed - b.seed : a.i - b.i));
    order.forEach((p, n) => { const [c, r] = seats[n], q = c * step + (r & 1 ? step / 2 : 0), s = Math.sin(q), o = Math.cos(q), d = (p.seed - .5) * 26; set(base.room, p.i, [(R - d) * s, (r - (rows - 1) / 2) * pitchY, (R - d) * o], [o * w / 2, 0, -s * w / 2], [0, h / 2, 0]); });
  }

  /** The place of a card in front of the visitor, for one shape, at this moment. */
  function pose(name, i, out) {
    const a = base[name], n = i * P, Y = turn[name] + (name === 'room' ? 0 : yaw), X = tilt[name] + (name === 'room' ? pitch * .25 : pitch), cY = Math.cos(Y), sY = Math.sin(Y), cX = Math.cos(X), sX = Math.sin(X);
    for (let q = 0; q < P; q += 3) { const x = a[n + q], y = a[n + q + 1], z = a[n + q + 2], x1 = x * cY + z * sY, z1 = z * cY - x * sY; out[q] = x1; out[q + 1] = y * cX - z1 * sX; out[q + 2] = y * sX + z1 * cX; }
    if (name === 'room') out[2] += wall.back;
  }
  const freeze = () => { from.set(cur); changed = T; };
  const delay = p => shape === 'room' ? p.seed * .5 : shape === 'globe' ? (p.i / N) * .5 : p.along * .42 + p.petal * .1;

  // ── Drawing ──
  const c = view.c, order = list.map(p => p.i), scr = new Float32Array(N * 7); // x, y, ux, uy, vx, vy, depth
  function step(dt) {
    const small = phone(), fast = calm ? 1 : 1 - Math.pow(.0009, dt), soft = calm ? 1 : 1 - Math.pow(.02, dt);
    hold = clamp(hold + (held >= 0 ? dt / .62 : -dt / .5)); if (calm) hold = held >= 0 ? 1 : 0;
    away = mix(away, held >= 0 ? 1 : 0, soft); wide = mix(wide, shape === 'room' ? 1 : 0, soft); frame = mix(frame, shape === 'symbol' && held < 0 ? 1 : 0, soft);
    ox = mix(ox, shape === 'room' && held < 0 ? W / 2 : cx, soft);
    // Turning: a push goes on for a while, then the symbol swings back to its front.
    if (!dragging) { turn[shape] += spin * dt; spin *= Math.pow(shape === 'room' ? .1 : .16, dt);
      if (shape === 'symbol') { const full = Math.round(turn.symbol / TAU) * TAU; if (Math.abs(spin) < 1.4) turn.symbol = mix(turn.symbol, full, soft * .7); tilt.symbol = mix(tilt.symbol, 0, soft * .6); }
      else if (!calm && held < 0) { turn[shape] += dt * (shape === 'globe' ? .16 : .022); if (shape === 'globe') tilt.globe = mix(tilt.globe, -.22, soft * .2); } }
    const settled = shape === 'symbol' && held < 0 && T - changed > (T - born < 3 ? 2.0 : 1.75) && scrollY < H * .12; glass = calm ? (shape === 'symbol' && held < 0 ? 1 : 0) : clamp(glass + (settled ? dt / .7 : -dt / .22)); made = 0;
    const idle = T - pointer.t > 2.4 || !pointer.on;
    yaw = mix(yaw, calm ? 0 : idle ? Math.sin(T * .42) * .24 : (pointer.x / W - .5) * .62, soft * .6); pitch = mix(pitch, calm ? 0 : idle ? Math.sin(T * .31) * .07 : (pointer.y / H - .5) * -.34, soft * .6);
    // A small light wanders over the work until a hand takes over.
    const tx = idle ? ox + Math.sin(T * .53) * size * .42 : pointer.x, ty = idle ? cy + Math.sin(T * .37 + 1) * size * .34 : pointer.y; torch.x = mix(torch.x || tx, tx, idle ? soft * .6 : fast); torch.y = mix(torch.y || ty, ty, idle ? soft * .6 : fast); torch.on = mix(torch.on, held >= 0 || T - born < 1.8 || calm && !pointer.on ? 0 : 1, soft);
    const leave = calm ? 0 : clamp((scrollY - 40) / (H * .8)), reach = (small ? 78 : 128) * (shape === 'room' ? 2.3 : 1), time = T - changed, long = T - born < 2.6 ? 1.35 : 1.05;
    const hw = small ? Math.min(W * .43, H * .43 * 1.5) : Math.min(W * .245, 400), hh = small ? H * .41 : (H - low - 74) * .43;
    for (const p of list) {
      const i = p.i, n = i * P, q = calm ? 1 : smooth(clamp((time - delay(p)) / long)); pose(shape, i, aim);
      if (q < 1) { const lift = Math.sin(q * Math.PI) * (p.seed - .35) * 300; for (let k = 0; k < P; k++) aim[k] = mix(from[n + k], aim[k], q); aim[2] -= lift * .8; aim[0] += Math.sin(p.seed * TAU) * lift * .5; aim[1] += Math.cos(p.seed * TAU) * lift * .5; }
      const on = only === 'all' || p.kind === only || only === 'design' && group(p.kind) === 'design';
      if (shape !== 'room' && only !== 'all' && on) aim[2] -= 60;
      if (leave) { const e = leave * leave * 620, a = p.seed * TAU; aim[0] += Math.cos(a) * e; aim[1] += Math.sin(a) * e * .7 + leave * 90; aim[2] -= e * (p.seed - .2); }
      if (away > .01 && i !== held) { const e = away * (shape === 'room' ? 500 : 340); aim[2] += e; const m = 1 + away * .32; aim[0] *= m; aim[1] *= m; }
      if (p.lift > .002) { const g = 1 + p.lift * (shape === 'room' ? .14 : 1.15), len = Math.hypot(aim[3], aim[4], aim[5]) * g, m = p.lift; aim[3] = mix(aim[3], len, m); aim[4] = mix(aim[4], 0, m); aim[5] = mix(aim[5], 0, m); aim[6] = mix(aim[6], 0, m); aim[7] = mix(aim[7], len / 1.5, m); aim[8] = mix(aim[8], 0, m); aim[2] -= m * (shape === 'room' ? 90 : 150); }
      const grow = i === held ? smooth(hold) : p.grow > 0 ? Math.max(0, p.grow - dt / .5) : 0; p.grow = grow;
      if (grow > 0) { const g = smooth(grow), r = p.ratio, w = Math.min(hw, hh * r), h = w / r, arc = Math.sin(g * Math.PI) * 90; aim[0] = mix(aim[0], cx - ox, g); aim[1] = mix(aim[1], 0, g) - arc * .3; aim[2] = mix(aim[2], 0, g) - arc; aim[3] = mix(aim[3], w, g); aim[4] = mix(aim[4], 0, g); aim[5] = mix(aim[5], (pointer.on ? (pointer.x / W - .5) : 0) * w * .16, g); aim[6] = mix(aim[6], 0, g); aim[7] = mix(aim[7], h, g); aim[8] = mix(aim[8], (pointer.on ? (pointer.y / H - .5) : 0) * h * .14, g); }
      cur.set(aim, n);
      const k = F / Math.max(60, F + aim[2]), s = i * 7; scr[s] = ox + aim[0] * k; scr[s + 1] = cy + aim[1] * k; scr[s + 2] = aim[3] * k; scr[s + 3] = aim[4] * k; scr[s + 4] = aim[6] * k; scr[s + 5] = aim[7] * k; scr[s + 6] = aim[2];
      const d = Math.hypot(scr[s] - torch.x, scr[s + 1] - torch.y), lit = Math.max(p.lift, grow, only !== 'all' && on ? 1 : 0, clamp(1.3 - d / reach) * torch.on);
      p.colour = calm ? lit : mix(p.colour, lit, 1 - Math.pow(lit > p.colour ? .0004 : .3, dt)); p.on = on;
      p.lift = calm ? (i === hot && held < 0 ? 1 : 0) : mix(p.lift, i === hot && held < 0 && !dragging ? 1 : 0, 1 - Math.pow(.0006, dt));
      p.flash = calm ? 0 : Math.max(0, 1 - Math.abs(time - delay(p) - long * .96) / .3) * (T - born < 3.4 ? .8 : .35);
    }
  }

  /** A four-sided card with soft corners. */
  function sides(x0, y0, x1, y1, x2, y2, x3, y3, r) { c.beginPath(); if (r < 1) { c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); } else { c.moveTo((x0 + x1) / 2, (y0 + y1) / 2); c.arcTo(x1, y1, x2, y2, r); c.arcTo(x2, y2, x3, y3, r); c.arcTo(x3, y3, x0, y0, r); c.arcTo(x0, y0, x1, y1, r); } c.closePath(); }
  function card(p, leave) {
    const s = p.i * 7, X = scr[s], Y = scr[s + 1], a = scr[s + 2], b = scr[s + 3], e = scr[s + 4], f = scr[s + 5], z = scr[s + 6], reachX = Math.abs(a) + Math.abs(e), reachY = Math.abs(b) + Math.abs(f);
    if (z < -F + 120 || X + reachX < 0 || X - reachX > W || Y + reachY < 0 || Y - reachY > H + 20) return;
    const room = shape === 'room' && T - changed > .4 || wide > .5, wideCard = Math.hypot(a, b) * 2 > 104, sx = (p.i % DATA.cols) * DATA.w, sy = Math.floor(p.i / DATA.cols) * DATA.h, d = view.d, grown = p.grow;
    c.globalAlpha = 1 - leave * .96;
    if (wideCard && room && grown === 0) { // big and close: true perspective, cut into strips
      const n = p.i * P, L = [cur[n] - cur[n + 3], cur[n + 2] - cur[n + 5]], R = [cur[n] + cur[n + 3], cur[n + 2] + cur[n + 5]], half = cur[n + 7], my = cur[n + 1], kl = F / Math.max(80, F + L[1]), kr = F / Math.max(80, F + R[1]), x0 = ox + L[0] * kl, x1 = ox + R[0] * kr; if (x1 < 0 || x0 > W || x1 - x0 < 1) return;
      want(p); const im = sharp(p), parts = Math.max(1, Math.min(12, Math.ceil((x1 - x0) * Math.abs(kr - kl) / 14))), m = p.colour;
      const strips = src => { if (!src) return; const own = src !== sheets.colour && src !== sheets.mono, iw = own ? src.width : DATA.w, ih = own ? src.height : DATA.h, ix = own ? 0 : sx, iy = own ? 0 : sy; for (let q = 0; q < parts; q++) { const t0 = q / parts, t1 = (q + 1) / parts, xa = mix(x0, x1, t0), xb = mix(x0, x1, t1) + .6, u0 = t0 * kl / mix(kr, kl, t0), u1 = t1 * kl / mix(kr, kl, t1), k = mix(kl, kr, (t0 + t1) / 2); c.drawImage(src, ix + u0 * iw, iy, Math.max(1, (u1 - u0) * iw), ih, xa, cy + (my - half) * k, xb - xa, half * 2 * k); } };
      c.save(); c.setTransform(d, 0, 0, d, 0, 0); sides(x0, cy + (my - half) * kl, x1, cy + (my - half) * kr, x1, cy + (my + half) * kr, x0, cy + (my + half) * kl, Math.min(12, (x1 - x0) * .06)); c.save(); c.clip();
      if (m < .985) strips((im && green(p, im)) || sheets.mono); if (m > .015) { const keep = c.globalAlpha; c.globalAlpha = keep * m; strips(im || sheets.colour); c.globalAlpha = keep; }
      const far = Math.abs((x0 + x1) / 2 - W / 2) / (W / 2), dim = clamp(ease(.42, 1.2, far) * .8 * (1 - m * .5) + (p.on ? 0 : .7) + away * .7 - p.lift * .6, 0, .94); if (dim > .01) { c.fillStyle = `rgba(1,14,10,${dim.toFixed(3)})`; c.fillRect(x0 - 1, 0, x1 - x0 + 2, H); }
      c.restore(); c.lineWidth = p.lift > .3 ? 2 : 1; c.strokeStyle = p.lift > .3 ? `rgba(153,239,214,${p.lift.toFixed(2)})` : 'rgba(153,239,214,.2)'; c.stroke(); c.restore(); return;
    }
    c.setTransform(a * d, b * d, e * d, f * d, X * d, Y * d); // the card is the square from -1 to 1
    const back = a * f - b * e < 0;
    if (grown > 0) { // in the hand: the whole picture, not only its small part
      const g = smooth(grown), full = cover(p), im = sharp(p); want(p); c.save(); c.setTransform(d, 0, 0, d, 0, 0); sides(X - a - e, Y - b - f, X + a - e, Y + b - f, X + a + e, Y + b + f, X - a + e, Y - b + f, 18 * g); c.clip(); c.setTransform(a * d, b * d, e * d, f * d, X * d, Y * d);
      if (full) { const w = mix(p.w, 1, g) * full.width, h = mix(p.h, 1, g) * full.height; c.drawImage(full, mix(p.x, 0, g) * full.width, mix(p.y, 0, g) * full.height, w, h, -1, -1, 2, 2); } else if (im) c.drawImage(im, -1, -1, 2, 2); else if (sheets.colour) c.drawImage(sheets.colour, sx, sy, DATA.w, DATA.h, -1, -1, 2, 2); c.restore();
    } else {
      const m = back ? p.colour * .5 : p.colour, im = m > .3 && wideCard ? (want(p), sharp(p)) : null;
      if (m < .985 && sheets.mono) c.drawImage(sheets.mono, sx, sy, DATA.w, DATA.h, -1, -1, 2, 2);
      if (m > .015 && (im || sheets.colour)) { const keep = c.globalAlpha; c.globalAlpha = keep * (sheets.mono ? m : 1); if (im) c.drawImage(im, -1, -1, 2, 2); else c.drawImage(sheets.colour, sx, sy, DATA.w, DATA.h, -1, -1, 2, 2); c.globalAlpha = keep; }
      if (p.lift < .6) { c.globalAlpha *= 1 - p.lift; c.drawImage(SHADE, -1, -1, 2, 2); c.globalAlpha = 1 - leave * .96; }
      const dim = clamp((p.on ? 0 : .74) + away * .66 + (back ? .46 : 0) + (shape === 'globe' ? ease(-60, size * .5, z) * .5 : ease(20, 190, z) * .3) - p.lift * .5, 0, .93); if (dim > .01) { c.fillStyle = `rgba(1,15,11,${dim.toFixed(3)})`; c.fillRect(-1, -1, 2, 2); }
      const n = p.i * P, nx = cur[n + 4] * cur[n + 8] - cur[n + 5] * cur[n + 7], ny = cur[n + 5] * cur[n + 6] - cur[n + 3] * cur[n + 8], nz = cur[n + 3] * cur[n + 7] - cur[n + 4] * cur[n + 6], l = Math.hypot(nx, ny, nz) || 1, shine = Math.pow(Math.max(0, (nx * -.3 + ny * -.34 + nz * .89) / l), 26) * .34 * (1 - away) * (p.on ? 1 : .2) + p.flash * .7;
      if (shine > .012 && !back) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(.8, shine) * (1 - leave); c.fillStyle = '#51D9B8'; c.fillRect(-1, -1, 2, 2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1 - leave * .96; }
    }
    c.setTransform(d, 0, 0, d, 0, 0); sides(X - a - e, Y - b - f, X + a - e, Y + b - f, X + a + e, Y + b + f, X - a + e, Y - b + f, 18 * smooth(grown));
    const edge = Math.max(p.lift, grown); c.lineWidth = edge > .3 ? 1.6 : .8; c.strokeStyle = edge > .05 ? `rgba(153,239,214,${(.24 + edge * .7).toFixed(2)})` : `rgba(153,239,214,${(.24 * (1 - away * .7) * (p.on ? 1 : .3)).toFixed(2)})`; c.stroke();
  }

  /** One petal: a piece of green glass, and the work behind it. */
  const TIP = [[-126, -58], [122, -128], [-64, 122]];
  function pane(petal, leave) {
    const d = view.d, k = size / 266, Y = turn.symbol + yaw, X = tilt.symbol + pitch, [tx, ty] = TIP[petal], g = smooth(glass), into = () => c.setTransform(Math.cos(Y) * k * d, Math.sin(Y) * Math.sin(X) * k * d, 0, Math.cos(X) * k * d, ox * d, cy * d), shine = (...stops) => { const a = c.createLinearGradient(74, 19, tx, ty); stops.forEach(([at, colour]) => a.addColorStop(at, colour)); return a; };
    c.save(); into(); c.clip(outline[petal]); c.globalAlpha = g * (1 - leave); c.fillStyle = shine([0, '#01150f'], [.5, '#043a2d'], [1, '#07604a']); c.fillRect(-150, -150, 300, 300);
    for (const i of order) if (list[i].petal === petal && i !== held && i !== hot && list[i].grow === 0) card(list[i], 1 - (1 - leave) * g);
    into(); c.globalAlpha = g * (1 - leave); c.globalCompositeOperation = 'lighter'; c.fillStyle = shine([0, 'rgba(81,217,184,0)'], [.52, 'rgba(81,217,184,.03)'], [1, 'rgba(81,217,184,.24)']); c.fillRect(-150, -150, 300, 300); c.lineWidth = 9; c.strokeStyle = 'rgba(81,217,184,.16)'; c.stroke(outline[petal]); c.lineWidth = 3.6; c.strokeStyle = 'rgba(153,239,214,.22)'; c.stroke(outline[petal]);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = shine([0, 'rgba(1,15,11,.66)'], [.3, 'rgba(1,15,11,.12)'], [.5, 'rgba(1,15,11,0)']); c.fillRect(-150, -150, 300, 300); c.restore();
  }
  const outline = K.SYMBOL.map(d => new Path2D(d)), tags = $$('[data-wk-tag]'), ANCHOR = { film: [-104, -98, -1], design: [136, -98, 1], photo: [-92, 118, -1] }, NEAR = { film: [-106, -114, 0], design: [48, -124, -1], photo: [-46, 150, 0] };
  function draw() {
    const d = view.d, leave = calm ? 0 : ease(.1, 1, scrollY / (H * .85)); c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    // A soft light behind the figure, and dust in it.
    const r = Math.min(size * mix(1.05, 1.5, wide), phone() ? H * .52 : 9999); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .34 * (1 - leave) * mix(1, .5, away); c.drawImage(GLOW, ox - r, cy - r, r * 2, r * 2);
    for (const m of motes) { const k = .5 + m.z, x = ox + m.x * size * .85 * k + Math.sin(T * m.v + m.a) * 26 - yaw * 90 * k, y = cy + m.y * size * .62 * k + Math.cos(T * m.v * .8 + m.a) * 18 - pitch * 90 * k; c.globalAlpha = (.16 + .3 * Math.max(0, Math.sin(T * m.v * 2 + m.a))) * (1 - leave); c.drawImage(GLOW, x - m.s, y - m.s, m.s * 2, m.s * 2); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    order.sort((a, b) => scr[b * 7 + 6] - scr[a * 7 + 6]); const rest = i => i !== held && i !== hot && list[i].grow === 0, whole = turn.symbol + yaw, facing = Math.cos(whole) > .2;
    if (glass < 1 || !facing) for (const i of order) if (rest(i)) card(list[i], glass > 0 && facing ? Math.max(leave, smooth(glass)) : leave);
    if (glass > 0 && facing) for (const petal of [2, 0, 1]) pane(petal, leave);
    c.setTransform(d, 0, 0, d, 0, 0);
    // The outline of the symbol, drawn in light over its work.
    const show = frame * (1 - leave) * (calm ? 1 : ease(1.3, 2.4, T - born)) * (shape === 'symbol' ? 1 : 0) * clamp(1 - Math.abs(Math.sin(turn.symbol + yaw)) * .7); if (show > .01) {
      const k = size / 266, Y = turn.symbol + yaw, X = tilt.symbol + pitch; c.save(); c.translate(ox, cy); c.transform(Math.cos(Y) * k, Math.sin(Y) * Math.sin(X) * k, 0, Math.cos(X) * k, 0, 0); c.globalCompositeOperation = 'lighter';
      for (const [w, a] of [[9, .05], [3.4, .13], [1, .7]]) { c.lineWidth = w / k * (w > 2 ? 1.6 : 1.1); c.strokeStyle = `rgba(81,217,184,${(a * show).toFixed(3)})`; for (const p of outline) c.stroke(p); } c.restore(); }
    if (hot >= 0 && hot !== held && list[hot].grow === 0) card(list[hot], leave);
    for (const p of list) if (p.grow > 0 && p.i !== held) card(p, leave); if (held >= 0) { const s = held * 7, g = smooth(hold), w = Math.abs(scr[s + 2]) * 1.7, h = Math.abs(scr[s + 5]) * 1.9; c.globalCompositeOperation = 'lighter'; c.globalAlpha = .42 * g * (1 - leave); c.drawImage(GLOW, scr[s] - w, scr[s + 1] - h, w * 2, h * 2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; card(list[held], leave); }
    c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1;
    // Names of the three petals.
    const small = phone(), k = size / 266, Y = turn.symbol + yaw, X = tilt.symbol + pitch, seen = shape === 'symbol' && held < 0 && leave < .1 && (calm || T - born > 2.2) && Math.abs(Math.sin(Y)) < .5 && Math.cos(Y) > 0;
    for (const t of tags) { const [x, y, side] = (small ? NEAR : ANCHOR)[t.dataset.wkTag], w = t._w || (t._w = t.offsetWidth), px = clamp(ox + x * k * Math.cos(Y) - (side < 0 ? w : side ? 0 : w / 2), 8, W - w - 8), py = clamp(cy + (y * Math.cos(X) + x * Math.sin(Y) * Math.sin(X)) * k, 18, H - 18); put(t, 'transform', `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translateY(-50%)`); if (t._on !== seen) { t._on = seen; t.classList.toggle('is-on', seen); } }
    hint();
  }

  // ── The label of the card under the hand ──
  const bubble = $('[data-wk-tip]'); let named = -1;
  function hint() {
    const i = held < 0 && !dragging ? hot : -1; if (i !== named) { named = i; if (i >= 0) { bubble.children[0].textContent = list[i].title; bubble.children[1].textContent = say(list[i].what); } bubble.classList.toggle('is-on', i >= 0); }
    if (i < 0) return; const s = i * 7, half = Math.abs(scr[s + 5]) + Math.abs(scr[s + 3]), w = bubble.offsetWidth, x = clamp(scr[s] - w / 2, 10, W - w - 10), under = scr[s + 1] + half + 12, y = under + 58 > H - low ? scr[s + 1] - half - 66 : under; put(bubble, 'transform', `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`);
  }
  /** The front card under a point, or -1. */
  function under(x, y) {
    let best = -1, near = Infinity; const wideRoom = shape === 'room';
    for (const p of list) { const s = p.i * 7, a = scr[s + 2], b = scr[s + 3], e = scr[s + 4], f = scr[s + 5], det = a * f - b * e, dx = x - scr[s], dy = y - scr[s + 1]; if (Math.abs(det) < 6 || scr[s + 6] < -F + 200 || !p.on) continue; const u = (dx * f - dy * e) / det, v = (dy * a - dx * b) / det, edge = p.i === hot ? .82 : 1; if (Math.abs(u) * (wideRoom ? 1 : edge) > 1 || Math.abs(v) * (wideRoom ? 1 : edge) > 1) continue; const z = scr[s + 6] - (p.i === hot ? 30 : 0); if (z < near) { near = z; best = p.i; } }
    return best;
  }

  // ── Picking a piece up ──
  const intro = $('[data-wk-intro]'), panel = $('[data-wk-card]'), link = $('[data-wk-link]'), play = $('[data-wk-play]'), GO = { drive: 'Play the film', video: 'Play the film', site: 'Play the film', private: 'Watch the film', book: 'Page through it', link: 'Open it live', page: 'See the collection' };
  const chosen = () => list.filter(p => only === 'all' || p.kind === only || only === 'design' && group(p.kind) === 'design');
  function take(i, { focus = false, quiet = false } = {}) {
    if (i < 0 || i === held) return; if (held >= 0) { list[held].grow = Math.max(.001, hold); } held = i; hold = list[i].grow || 0; hot = -1; const p = list[i];
    $('[data-wk-no]').textContent = String(i + 1).padStart(3, '0'); $('[data-wk-title]').textContent = p.title; $('[data-wk-what]').textContent = say(p.what); $('[data-wk-who]').textContent = p.open === 'private' ? say('Owned by NEXO TV. AI film made by CEREVIK.') : p.who ? say(p.who) : '';
    const web = p.open === 'link' || p.open === 'page'; link.hidden = !web; play.hidden = web; if (web) { link.href = p.open === 'page' ? K.root + (K.arabic ? 'ar/' : '') + p.url : p.url; if (p.open === 'link') { link.target = '_blank'; link.rel = 'noopener noreferrer'; } else { link.removeAttribute('target'); link.removeAttribute('rel'); } }
    for (const n of $$('[data-wk-go]')) n.textContent = say(p.open === 'page' && p.kind === 'film' ? 'Watch the film' : GO[p.open]); for (const n of $$('[data-wk-ico]')) n.hidden = n.dataset.wkIco !== (p.open === 'book' ? 'book' : 'film'); if (intro.hidden === false) { intro.hidden = true; panel.hidden = false; } panel.classList.remove('is-in'); void panel.offsetWidth; panel.classList.add('is-in'); root.classList.add('is-held');
    cover(p); want(p); if (!quiet) try { history.replaceState(history.state, '', `#${p.id}`); } catch { /* The address stays as it is. */ } if (focus) $('[data-wk-title]').focus({ preventScroll: true }); redraw();
  }
  function drop() { if (held < 0) return; list[held].grow = Math.max(.001, hold); held = -1; hold = 0; panel.hidden = true; intro.hidden = false; root.classList.remove('is-held'); try { history.replaceState(history.state, '', location.pathname + location.search); } catch { /* As above. */ } redraw(); }
  const open = () => { const p = list[held]; if (!p) return; if (p.open === 'link' || p.open === 'page') link.click(); else document.getElementById(`list-${p.id}`)?.querySelector('[data-open]')?.click(); };
  const near = by => { const all = chosen(), at = all.findIndex(p => p.i === held); take(all[(at + by + all.length) % all.length].i); };
  play.addEventListener('click', open); $('[data-wk-back]').addEventListener('click', drop); $('[data-wk-next]').addEventListener('click', () => near(1)); $('[data-wk-prev]').addEventListener('click', () => near(-1));
  const seenLately = []; $('[data-act="surprise"]').addEventListener('click', () => { const all = chosen().filter(p => p.i !== held && !seenLately.includes(p.i)), p = all[Math.floor(Math.random() * all.length)] || chosen()[0]; seenLately.push(p.i); if (seenLately.length > Math.min(40, chosen().length - 2)) seenLately.shift(); if (!calm) spin = shape === 'room' ? 1.6 : 7; take(p.i); });
  addEventListener('keydown', e => { if (held < 0 || document.querySelector('dialog[open]') || e.target.matches?.('input, textarea')) return; if (e.key === 'Escape') drop(); else if (e.key === 'ArrowRight') near(rtl ? -1 : 1); else if (e.key === 'ArrowLeft') near(rtl ? 1 : -1); });

  // ── Shape and kind ──
  function reshape(next) { if (next === shape) return; freeze(); shape = next; spin = 0; hot = -1; root.dataset.shape = next; if (next === 'room') { turn.room = 0; for (const p of list) p.lift = 0; } if (next === 'symbol') turn.symbol = turn.symbol % TAU; redraw(); }
  function choose(kind) { if (kind === only) return; const same = $(`[data-pick="kind"][value="${kind}"]`); if (same) same.checked = true; else $$('[data-pick="kind"]').forEach(r => { r.checked = false; }); only = kind; for (const t of tags) t.classList.toggle('is-chosen', t.dataset.wkTag === kind); if (held >= 0 && !chosen().some(p => p.i === held)) drop(); if (shape === 'room') { freeze(); turn.room = 0; } seat(); redraw(); }
  $$('[data-pick="shape"]').forEach(r => r.addEventListener('change', () => reshape(r.value))); $$('[data-pick="kind"]').forEach(r => r.addEventListener('change', () => choose(r.value)));
  tags.forEach(t => t.addEventListener('click', () => choose(only === t.dataset.wkTag ? 'all' : t.dataset.wkTag))); $('[data-wk-desk]').addEventListener('submit', e => e.preventDefault());

  // ── Hand ──
  let quick = 0, sx = 0, sy = 0; // when and where the press began
  K.drag(canvas, {
    start({ x, y, event }) { pointer.x = x; pointer.y = y; pointer.on = true; pointer.mouse = event.pointerType === 'mouse'; pointer.t = T; moved = 0; sx = x; sy = y; quick = performance.now(); dragging = held < 0; spin = 0; if (event.pointerType !== 'mouse') hot = -1; },
    move({ x, y, dx, dy, event }) { pointer.x = x; pointer.y = y; pointer.t = T; moved = Math.max(moved, Math.hypot(x - sx, y - sy)); if (!dragging || moved < 5) return; const k = shape === 'room' ? -.00125 * (phone() ? 1.5 : 1) : .0085, v = dx * k; turn[shape] += v; spin = mix(spin, v * 60, .35); if (shape !== 'room' && event.pointerType === 'mouse') tilt[shape] = clamp(tilt[shape] - dy * .004, -1, 1); hot = -1; redraw(); },
    end({ x, y, event }) { dragging = false; pointer.t = T; if (event.pointerType !== 'mouse') setTimeout(() => { pointer.on = false; }, 1200); const press = Math.hypot(x - sx, y - sy) < 9 && (moved < 12 || performance.now() - quick < 260); if (!press || event.type === 'pointercancel') { redraw(); return; } spin = 0; const i = held >= 0 ? (hit(x, y) ? held : -1) : under(x, y); if (held >= 0) { if (i === held) open(); else drop(); } else if (i >= 0) take(i); },
    hover({ x, y, event }) { if (event.pointerType !== 'mouse') return; pointer.x = x; pointer.y = y; pointer.on = pointer.mouse = true; pointer.t = T; hot = held < 0 && T - changed > .9 ? under(x, y) : -1; put(canvas, 'cursor', held >= 0 ? hit(x, y) ? 'pointer' : 'default' : hot >= 0 ? 'pointer' : 'grab'); redraw(); }
  });
  const hit = (x, y) => { const s = held * 7; return held >= 0 && Math.abs(x - scr[s]) < Math.abs(scr[s + 2]) && Math.abs(y - scr[s + 1]) < Math.abs(scr[s + 5]); };
  canvas.addEventListener('pointerleave', () => { pointer.on = false; hot = -1; redraw(); });

  // ── Life ──
  let planned = 0; const redraw = () => { if (!calm || planned || !live) return; planned = requestAnimationFrame(() => { planned = 0; step(1); step(1); draw(); }); };
  // Cards move under a resting hand as well, so the hand is asked again on every frame.
  const feel = () => { if (!pointer.mouse || !pointer.on || dragging || held >= 0) return; hot = T - changed > 1.2 ? under(pointer.x, pointer.y) : -1; put(canvas, 'cursor', hot >= 0 ? 'pointer' : 'grab'); };
  const loop = calm ? null : K.loop(stage, (t, dt) => { if (!live || document.querySelector('dialog[open]')) return; T += dt; step(dt); feel(); view.pace(); draw(); });
  K.quiet(root);
  function begin() {
    if (live) return; live = true; measure(); T = 0; born = 0; changed = 0;
    for (const p of list) { const r = K.rng(p.i * 13 + 7), a = r() * TAU, far = 500 + r() * 900, w = 14 + r() * 26, b = r() * TAU; set(from, p.i, [Math.cos(a) * far, Math.sin(a) * far * .8 + 120, -500 + r() * 1300], [Math.cos(b) * w, Math.sin(b) * w, 0], [-Math.sin(b) * w / 1.5, Math.cos(b) * w / 1.5, 0]); }
    cur.set(from); root.classList.add('is-live'); redraw();
    const first = list.find(p => `#${p.id}` === location.hash); if (first) setTimeout(() => take(first.i, { quiet: true }), calm ? 0 : 1500);
  }
  load(root.dataset.wkSheet).then(im => { sheets.mono = im; begin(); const more = () => load(`${home}work/colour.webp${code}`).then(i => { sheets.colour = i; redraw(); }).catch(() => {}); if ('requestIdleCallback' in window) requestIdleCallback(more, { timeout: 900 }); else setTimeout(more, 300); }).catch(() => { /* The still picture stays. */ });
  addEventListener('hashchange', () => { const p = list.find(q => `#${q.id}` === location.hash); if (p) { take(p.i, { quiet: true }); scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); } });
  // ── The complete list: a big picture follows the hand ──
  const written = $('[data-wl]'), peek = $('[data-wl-peek]');
  if (written && peek && !calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const im = peek.querySelector('img'); let x = 0, y = 0, tx = 0, ty = 0, lean = 0, raf = 0, on = false, row = null;
    const follow = () => { const dx = tx - x; x += dx * .16; y += (ty - y) * .16; lean = mix(lean, clamp(dx * .05, -9, 9), .12); peek.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`; raf = on || Math.abs(dx) > .4 ? requestAnimationFrame(follow) : 0; };
    const aimAt = e => { const w = peek.offsetWidth, h = peek.offsetHeight; tx = e.clientX + (e.clientX > innerWidth * .56 ? -w - 34 : 34); ty = clamp(e.clientY - h * .5, 84, innerHeight - h - 16); };
    written.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const next = e.target.closest('.wl-row'); aimAt(e); if (next === row) return; row = next; if (row) { im.src = row.querySelector('img').src; if (!on) { x = tx; y = ty; } on = true; if (!raf) raf = requestAnimationFrame(follow); } else on = false; peek.classList.toggle('is-on', on); });
    const away = () => { row = null; on = false; peek.classList.remove('is-on'); }; written.addEventListener('pointerleave', away); addEventListener('scroll', () => { if (on) away(); }, { passive: true });
  }
  if (window.CEREVIK.debug) window.CEREVIK.work = { list, take, drop, reshape, choose, get state() { return { shape, only, held, T, W, H, cx, cy, size }; } };
})();
