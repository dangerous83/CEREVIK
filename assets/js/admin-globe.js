/* The admin globe: a dotted world that turns, lights up the countries visitors come from,
   and unfolds into a flat map. Canvas 2D, no libraries. World data: admin-map.js. */
(() => {
  'use strict';
  const world = window.CEREVIK_WORLD;
  if (!world) return;
  const RAD = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const turn = d => ((d + 540) % 360) - 180;                      // shortest way round, in degrees
  // The flat map follows the Natural Earth projection, so the spacing of the dots stays even.
  const flatX = (lon, lat) => { const f = lat * RAD, g = f * f; return lon * RAD * (.8707 - .131979 * g - .013791 * g * g + .003971 * g ** 5 - .001529 * g ** 6); };
  const flatY = lat => { const f = lat * RAD, g = f * f; return f * (1.007226 + .015085 * g - .044475 * g ** 3 + .028874 * g ** 4 - .005916 * g ** 5); };
  const FLAT_W = 5.47, FLAT_TOP = 1.311, FLAT_H = 2.291;

  /** One dot for each piece of land, evenly spread over the globe. */
  function build() {
    const { step, north, w, h, rows } = world, cells = new Uint8Array(w * h);
    for (let i = 0, at = 0; i < rows.length; i += 4) { const id = parseInt(rows.substr(i, 2), 36), n = parseInt(rows.substr(i + 2, 2), 36); if (id) cells.fill(id, at, at + n); at += n; }
    const list = [];
    for (let y = 0; y < h; y++) {
      const lat = north - (y + .5) * step, n = Math.round(w * Math.cos(lat * RAD));
      for (let i = 0; i < n; i++) { const lon = -180 + (i + (y % 2 ? .5 : 0)) * 360 / n, id = cells[y * w + Math.min(w - 1, Math.floor((lon + 180) / step))]; if (id) list.push([lon, lat, id]); }
    }
    const count = list.length, pick = f => Float32Array.from(list, f);
    return { count, lon: pick(d => d[0]), id: Uint8Array.from(list, d => d[2]),
      sinLon: pick(d => Math.sin(d[0] * RAD)), cosLon: pick(d => Math.cos(d[0] * RAD)), sinLat: pick(d => Math.sin(d[1] * RAD)), cosLat: pick(d => Math.cos(d[1] * RAD)),
      fx: pick(d => flatX(d[0], d[1])), fy: pick(d => -flatY(d[1])) };
  }

  // Quiet land, then four steps of one hue: the brighter a country, the more people came from it.
  const TONES = ['120,176,158', '31,143,112', '45,184,148', '111,233,200', '214,255,244'];
  const HOME_GOLD = '242,198,109';

  window.CEREVIK = window.CEREVIK || {};
  window.CEREVIK.globe = (canvas, { still = false, home = 'PH', tilt = 18, start = 100, onHover = () => {}, onPick = () => {} } = {}) => {
    const c = canvas.getContext('2d'), dots = build(), codeIndex = new Map(world.codes.map((code, i) => [code, i]));
    const level = new Uint8Array(world.codes.length);
    let W = 0, H = 0, D = 1, R = 0, cx = 0, cy = 0, S = 0, glow = null, spark = null;
    let lon0 = start, lat0 = tilt, spin = still ? 0 : 5, speed = spin, fall = 0, flat = 0, flatGoal = 0;
    let places = [], arcs = [], bursts = [], hovered = '', focused = '', holdUntil = 0, travel = null, drag = null;
    let running = false, visible = true, frame = 0, last = 0, time = 0, dim = 1, screen = [];
    const buckets = Array.from({ length: 24 }, () => []);

    // ── Projection: every point knows its place on the globe and on the map ──
    let sl = 0, cl = 1, sp = 0, cp = 1;
    const aim = () => { sl = Math.sin(lon0 * RAD); cl = Math.cos(lon0 * RAD); sp = Math.sin(lat0 * RAD); cp = Math.cos(lat0 * RAD); };
    /** The map opens from the middle of the view outwards. */
    const opened = lon => flat <= 0 ? 0 : flat >= 1 ? 1 : ease(clamp(flat * 1.7 - .7 * Math.abs(turn(lon - lon0)) / 180));
    const out = { x: 0, y: 0, z: 0, t: 0 };
    function project(lon, lat, lift = 0) {
      const f = lat * RAD, l = lon * RAD, cosf = Math.cos(f), sinf = Math.sin(f), sx = Math.sin(l) * cl - Math.cos(l) * sl, cxx = Math.cos(l) * cl + Math.sin(l) * sl;
      const t = opened(lon), k = R * (1 + lift);
      const x = cosf * sx * k, y = -(sinf * cp - cosf * cxx * sp) * k, z = sinf * sp + cosf * cxx * cp;
      out.x = cx + mix(x, flatX(lon, lat) * S, t); out.y = cy + mix(y, (-flatY(lat) + (FLAT_TOP - FLAT_H / 2)) * S - lift * R * .55, t); out.z = z; out.t = t;
      return out;
    }

    // ── Pictures that never change are drawn once ──
    function prepare() {
      const size = Math.ceil(R * 2.32 * D); glow = document.createElement('canvas'); glow.width = glow.height = size;
      const g = glow.getContext('2d'), m = size / 2, r = R * D;
      let paint = g.createRadialGradient(m, m, r * .94, m, m, r * 1.15);
      paint.addColorStop(0, 'rgba(81,217,184,.3)'); paint.addColorStop(.3, 'rgba(81,217,184,.13)'); paint.addColorStop(.62, 'rgba(81,217,184,.04)'); paint.addColorStop(1, 'rgba(81,217,184,0)');
      g.fillStyle = paint; g.fillRect(0, 0, size, size);
      g.beginPath(); g.arc(m, m, r, 0, TAU); g.clip(); g.clearRect(0, 0, size, size);
      paint = g.createRadialGradient(m - r * .38, m - r * .45, r * .05, m, m, r * 1.05);
      paint.addColorStop(0, '#0d3a2d'); paint.addColorStop(.45, '#06201a'); paint.addColorStop(1, '#010f0b'); g.fillStyle = paint; g.fillRect(0, 0, size, size);
      paint = g.createRadialGradient(m, m, r * .82, m, m, r); paint.addColorStop(0, 'rgba(81,217,184,0)'); paint.addColorStop(1, 'rgba(81,217,184,.2)'); g.fillStyle = paint; g.fillRect(0, 0, size, size);
      spark = document.createElement('canvas'); spark.width = spark.height = 64;
      const s = spark.getContext('2d'), halo = s.createRadialGradient(32, 32, 0, 32, 32, 32);
      halo.addColorStop(0, 'rgba(230,255,248,1)'); halo.addColorStop(.18, 'rgba(153,239,214,.8)'); halo.addColorStop(.5, 'rgba(81,217,184,.18)'); halo.addColorStop(1, 'rgba(81,217,184,0)'); s.fillStyle = halo; s.fillRect(0, 0, 64, 64);
    }
    function resize() {
      const box = canvas.getBoundingClientRect(); if (!box.width || !box.height) return;
      D = Math.min(2, window.devicePixelRatio || 1); W = box.width; H = box.height;
      canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
      R = Math.min(W * .43, H * .43); cx = W / 2; cy = H / 2; S = Math.min(W * .97 / FLAT_W, H * .92 / FLAT_H);
      prepare(); draw();
    }

    const line = points => { let open = false; for (const p of points) { if (!p) { open = false; continue; } if (open) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); open = true; } };
    function grid() {
      c.lineWidth = .6; c.strokeStyle = `rgba(153,239,214,${.085 * dim})`; c.beginPath();
      const run = (n, at) => { const list = []; for (let i = 0; i <= n; i++) { const p = project(...at(i / n)); list.push(p.z > -.02 || p.t > .6 ? [p.x, p.y] : null); } line(list); };
      for (let lon = -180; lon < 180; lon += 30) run(26, t => [lon, -56 + t * 134]);
      for (let lat = -30; lat <= 60; lat += 30) run(72, t => [-180 + t * 359.9, lat]);
      c.stroke();
    }
    /** A ring of degree marks. It turns with the globe and folds away with it. */
    function ring() {
      const a = (1 - flat) * dim; if (a < .02) return;
      const r = R * 1.13;
      for (const major of [false, true]) {
        c.beginPath(); c.lineWidth = major ? 1.2 : .7; c.strokeStyle = `rgba(153,239,214,${(major ? .5 : .2) * a})`;
        for (let i = 0; i < 180; i++) { if ((i % 15 === 0) !== major) continue; const angle = (i * 2 - lon0) * RAD, l = major ? 9 : 4; c.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r); c.lineTo(cx + Math.cos(angle) * (r + l), cy + Math.sin(angle) * (r + l)); }
        c.stroke();
      }
      const sweep = time * .5; c.lineWidth = 1.4; c.strokeStyle = `rgba(81,217,184,${.75 * a})`; c.beginPath(); c.arc(cx, cy, r + 4.5, sweep, sweep + .5); c.stroke(); c.strokeStyle = `rgba(81,217,184,${.3 * a})`; c.beginPath(); c.arc(cx, cy, r + 4.5, sweep + Math.PI, sweep + Math.PI + .28); c.stroke();
    }

    function land() {
      const size = Math.max(1.05, (flat > .5 ? S * .0082 : R / 172)), scan = turn(time * 34 - 180), oy = (FLAT_TOP - FLAT_H / 2) * S;
      for (const b of buckets) b.length = 0;
      for (let i = 0; i < dots.count; i++) {
        const sx = dots.sinLon[i] * cl - dots.cosLon[i] * sl, cc = dots.cosLon[i] * cl + dots.sinLon[i] * sl, z = dots.sinLat[i] * sp + dots.cosLat[i] * cc * cp;
        const t = flat <= 0 ? 0 : flat >= 1 ? 1 : opened(dots.lon[i]), l = level[dots.id[i]];
        if (t < .5 && z < 0 && !l) { if (i % 2) continue; }
        const x = cx + mix(dots.cosLat[i] * sx * R, dots.fx[i] * S, t), y = cy + mix(-(dots.sinLat[i] * cp - dots.cosLat[i] * cc * sp) * R, dots.fy[i] * S + oy, t);
        // Depth: far side, edge, front. The scan lights up what it passes.
        const near = Math.max(t, z), behind = still ? 99 : turn(scan - dots.lon[i]);
        const depth = near < 0 ? 0 : near < .22 ? 1 : behind > 0 && behind < 13 ? 3 : 2;
        buckets[l * 4 + depth].push(x, y);
      }
      const alpha = [[.07, .2, .44, .85], [.12, .5, .8, 1], [.14, .55, .9, 1], [.16, .6, .95, 1], [.18, .65, 1, 1]];
      for (let l = 0; l < 5; l++) for (let d = 0; d < 4; d++) {
        const list = buckets[l * 4 + d]; if (!list.length) continue;
        const s = size * (l ? 1.32 : 1), half = s / 2; c.fillStyle = `rgba(${TONES[l]},${alpha[l][d] * dim})`; c.beginPath();
        for (let i = 0; i < list.length; i += 2) c.rect(list[i] - half, list[i + 1] - half, s, s);
        c.fill();
      }
    }

    // ── Lines from each country to the studio ──
    const vector = (lon, lat) => { const f = lat * RAD, l = lon * RAD; return [Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f)]; };
    function arc(code) {
      const a = world.points[code], b = world.points[home]; if (!a || !b || code === home) return null;
      const A = vector(...a), B = vector(...b), angle = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)); if (angle < .02) return null;
      const steps = 46, path = [], way = turn(b[0] - a[0]);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, k1 = Math.sin((1 - t) * angle) / Math.sin(angle), k2 = Math.sin(t * angle) / Math.sin(angle), v = [0, 1, 2].map(n => A[n] * k1 + B[n] * k2);
        path.push({ lon: Math.atan2(v[1], v[0]) / RAD, lat: Math.asin(clamp(v[2], -1, 1)) / RAD, lift: Math.sin(Math.PI * t) * Math.min(.2, .03 + angle * .085), fx: a[0] + way * t, t });
      }
      return { code, path, phase: Math.random(), pace: .16 + Math.random() * .08, a, b };
    }
    /** On the flat map a line crosses the page directly instead of going round the back. */
    function along(item, step) {
      const p = project(step.lon, step.lat, step.lift), z = p.z, t = p.t; let x = p.x, y = p.y;
      if (flat > 0) {
        const A = [flatX(item.a[0], item.a[1]) * S, -flatY(item.a[1]) * S], B = [flatX(item.b[0], item.b[1]) * S, -flatY(item.b[1]) * S], k = ease(clamp(flat * 1.7 - .35)), reach = Math.hypot(B[0] - A[0], B[1] - A[1]);
        x = mix(x, cx + mix(A[0], B[0], step.t), k); y = mix(y, cy + (FLAT_TOP - FLAT_H / 2) * S + mix(A[1], B[1], step.t) - Math.sin(Math.PI * step.t) * Math.min(reach * .26, H * .24), k);
      }
      const outside = (x - cx) ** 2 + (y - cy) ** 2 > R * R * .98;
      return z > 0 || outside || t > .5 ? [x, y] : null;
    }
    function lines() {
      if (!arcs.length) return;
      for (const item of arcs) item.points = item.path.map(step => along(item, step));
      c.lineCap = 'round'; c.lineWidth = 1; c.strokeStyle = `rgba(153,239,214,${.17 * dim})`; c.beginPath(); for (const item of arcs) line(item.points); c.stroke();
      const lit = arcs.find(item => item.code === (hovered || focused)); if (lit) { c.lineWidth = 1.4; c.strokeStyle = `rgba(153,239,214,${.75 * dim})`; c.beginPath(); line(lit.points); c.stroke(); }
      if (still) return;
      for (const item of arcs) {
        const head = ((time * item.pace + item.phase) % 1.5); if (head > 1.25) continue;
        const n = item.points.length - 1;
        for (let i = 0; i < 9; i++) {
          const from = head - .2 + i * .022, a = Math.round(clamp(from) * n), b = Math.round(clamp(from + .03) * n); if (a === b || !item.points[a] || !item.points[b]) continue;
          c.lineWidth = .6 + i * .16; c.strokeStyle = `rgba(190,255,236,${(i / 9) * .85 * dim})`; c.beginPath(); c.moveTo(...item.points[a]); c.lineTo(...item.points[b]); c.stroke();
        }
        const tip = item.points[Math.round(clamp(head) * n)]; if (tip && head <= 1) { c.globalAlpha = .9 * dim; c.drawImage(spark, tip[0] - 9, tip[1] - 9, 18, 18); c.globalAlpha = 1; }
      }
    }

    // ── Places: visitors' countries and the studio ──
    function marks() {
      screen = [];
      const at = world.points[home];
      if (at) {
        const p = project(...at), show = p.t > .5 ? 1 : clamp(p.z * 4), beat = still ? .5 : (time * .55) % 1;
        if (show > .02) {
          c.strokeStyle = `rgba(${HOME_GOLD},${(1 - beat) * .7 * show * dim})`; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y, 5 + beat * 15, 0, TAU); c.stroke();
          c.save(); c.translate(p.x, p.y); c.rotate(Math.PI / 4); c.fillStyle = `rgba(${HOME_GOLD},${show * dim})`; c.fillRect(-3.4, -3.4, 6.8, 6.8); c.restore();
          screen.push({ code: home, studio: true, x: p.x, y: p.y, r: 7, show });
        }
      }
      for (const place of places) {
        const point = world.points[place.code]; if (!point) continue;
        const p = project(...point), show = p.t > .5 ? 1 : clamp(p.z * 4); if (show < .02) continue;
        const r = place.code === home ? 0 : place.r, on = place.code === hovered || place.code === focused;
        if (r) {
          c.globalAlpha = (on ? .95 : .5) * show * dim; c.drawImage(spark, p.x - r * 4, p.y - r * 4, r * 8, r * 8); c.globalAlpha = 1;
          c.fillStyle = `rgba(1,15,11,${show * dim})`; c.beginPath(); c.arc(p.x, p.y, r + 2, 0, TAU); c.fill();
          c.fillStyle = `rgba(${place.live ? '255,255,255' : '153,239,214'},${show * dim})`; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill();
        }
        if (place.live && !still) { const beat = (time * .9) % 1; c.strokeStyle = `rgba(255,255,255,${(1 - beat) * .8 * show * dim})`; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y, (r || 5) + 2 + beat * 14, 0, TAU); c.stroke(); }
        const known = screen.find(s => s.code === place.code);
        if (known) Object.assign(known, { place }); else screen.push({ code: place.code, place, x: p.x, y: p.y, r: Math.max(r, 4), show });
      }
      for (const item of [...bursts]) {
        const age = (time - item.born) / 1.8; if (age > 1) { bursts.splice(bursts.indexOf(item), 1); continue; }
        const point = world.points[item.code]; if (!point) continue; const p = project(...point); if (p.z < 0 && p.t < .5) continue;
        for (const delay of [0, .16, .32]) { const t = clamp((age - delay) / .68); if (!t) continue; c.strokeStyle = `rgba(255,255,255,${(1 - t) * .9 * dim})`; c.lineWidth = 1.6 * (1 - t) + .3; c.beginPath(); c.arc(p.x, p.y, 4 + t * 46, 0, TAU); c.stroke(); }
      }
    }
    function labels() {
      const boxes = []; c.font = '500 11px "Geist Mono", ui-monospace, Menlo, Consolas, monospace'; c.textBaseline = 'middle';
      const order = [...screen].sort((a, b) => ((b.code === hovered || b.code === focused) - (a.code === hovered || a.code === focused)) || !!b.studio - !!a.studio || (b.place?.count || 0) - (a.place?.count || 0));
      let shown = 0;
      for (const s of order) {
        const on = s.code === hovered || s.code === focused; if (!on && (shown >= (W < 420 ? 3 : 5) || s.show < .7)) continue;
        const name = s.studio ? 'CEREVIK' : s.code, number = s.place ? String(s.place.count) : '', gap = number ? 7 : 0, w = c.measureText(name).width + gap + c.measureText(number).width + 14, h = 20;
        const right = s.x + s.r + 7 + w < W - 4, x = right ? s.x + s.r + 7 : s.x - s.r - 7 - w, y = s.y - h / 2;
        if (boxes.some(b => x < b[0] + b[2] + 3 && x + w + 3 > b[0] && y < b[1] + b[3] + 3 && y + h + 3 > b[1])) continue;
        boxes.push([x, y, w, h]); shown++;
        c.fillStyle = `rgba(1,15,11,${.8 * s.show * dim})`; c.strokeStyle = s.studio ? `rgba(${HOME_GOLD},${.55 * s.show * dim})` : `rgba(153,239,214,${(on ? .85 : .3) * s.show * dim})`; c.lineWidth = 1;
        c.beginPath(); c.roundRect(x + .5, y + .5, w, h, 4); c.fill(); c.stroke();
        c.fillStyle = s.studio ? `rgba(${HOME_GOLD},${s.show * dim})` : `rgba(181,203,195,${s.show * dim})`; c.fillText(name, x + 7, s.y + 1);
        if (number) { c.fillStyle = `rgba(239,249,245,${s.show * dim})`; c.fillText(number, x + 7 + c.measureText(name).width + gap, s.y + 1); }
      }
    }

    function draw() {
      if (!W) return;
      aim(); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      if (flat < 1 && glow) { c.globalAlpha = (1 - ease(flat)) * dim; const g = glow.width / D; c.drawImage(glow, cx - g / 2, cy - g / 2, g, g); c.globalAlpha = 1; }
      grid(); ring(); land(); lines(); marks(); labels();
    }
    function step(now) {
      if (!running) return;
      frame = requestAnimationFrame(step);
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; time += dt;
      if (travel) { travel.t = Math.min(1, travel.t + dt / travel.for); const k = ease(travel.t); lon0 = travel.lon + travel.dLon * k; lat0 = travel.lat + travel.dLat * k; if (travel.t >= 1) travel = null; }
      else if (!drag) {
        const goal = hovered || now < holdUntil || flat > .5 ? 0 : spin; speed += (goal - speed) * Math.min(1, dt * 2.6); lon0 = turn(lon0 + speed * dt);
        if (Math.abs(fall) > .01) { lat0 = clamp(lat0 + fall * dt, -55, 62); fall *= Math.exp(-dt * 3); } else if (now > holdUntil && !focused) lat0 += (tilt - lat0) * Math.min(1, dt * .7);
      }
      if (flat !== flatGoal) flat = flatGoal > flat ? Math.min(flatGoal, flat + dt / 1.5) : Math.max(flatGoal, flat - dt / 1.2);
      if (focused && now > holdUntil) focused = '';
      draw();
    }
    const go = () => { if (running || !visible || document.hidden || still) return; running = true; last = performance.now(); frame = requestAnimationFrame(step); };
    const halt = () => { running = false; cancelAnimationFrame(frame); };

    // ── Hands on ──
    const spot = event => { const box = canvas.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top; let best = null, near = 22; for (const s of screen) { const d = Math.hypot(s.x - x, s.y - y) - s.r; if (d < near && s.show > .3) { near = d; best = s; } } return best; };
    const hover = (s, event) => { const code = s ? s.code : ''; if (code !== hovered) { hovered = code; canvas.style.cursor = code ? 'pointer' : 'grab'; if (still) draw(); } onHover(s ? { code, count: s.place?.count || 0, studio: !!s.studio, x: s.x, y: s.y } : null, event); };
    canvas.addEventListener('pointerdown', event => { if (event.button) return; drag = { x: event.clientX, y: event.clientY, moved: 0, at: performance.now(), v: 0, touch: event.pointerType !== 'mouse' }; canvas.setPointerCapture(event.pointerId); });
    canvas.addEventListener('pointermove', event => {
      if (!drag) { hover(spot(event), event); return; }
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y, now = performance.now(), dt = Math.max(8, now - drag.at) / 1000; drag.moved += Math.abs(dx) + Math.abs(dy);
      if (drag.moved > 5 && flat < .5) { hover(null, event); travel = null; focused = ''; const k = 57 / R; lon0 = turn(lon0 - dx * k); drag.v = mix(drag.v, clamp(-dx * k / dt, -260, 260), .5); if (!drag.touch) lat0 = clamp(lat0 + dy * k, -55, 62); if (still) draw(); }
      drag.x = event.clientX; drag.y = event.clientY; drag.at = now;
    });
    const release = event => { if (!drag) return; const { moved, v, at } = drag; drag = null; if (moved <= 5) { const s = spot(event); if (s) { onPick(s.code); } return; } speed = performance.now() - at < 90 ? v : 0; holdUntil = performance.now() + 2500; };
    canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', () => { drag = null; }); canvas.addEventListener('pointerleave', event => { if (!drag) hover(null, event); });

    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) go(); else halt(); }, { rootMargin: '80px' }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else go(); });
    document.fonts?.ready.then(() => { if (still) draw(); });
    resize(); go();

    return {
      /** countries: [{ code, count, live }] */
      data(countries) {
        const real = countries.filter(p => world.points[p.code]), most = Math.max(1, ...real.map(p => p.count)); level.fill(0);
        places = real.map(p => ({ ...p, r: 2.4 + 4.2 * Math.sqrt(p.count / most) }));
        for (const p of real) { const i = codeIndex.get(p.code); if (i > 1 && p.count) level[i] = 1 + Math.min(3, Math.floor(Math.sqrt(p.count / most) * 3.999)); }
        const kept = new Map(arcs.map(a => [a.code, a])); arcs = places.filter(p => p.count).slice(0, 26).map(p => kept.get(p.code) || arc(p.code)).filter(Boolean);
        if (still) draw();
      },
      focus(code) {
        const point = world.points[code]; if (!point) return; focused = code; holdUntil = performance.now() + 7000; fall = 0;
        if (still) { lon0 = point[0]; lat0 = clamp(point[1] * .7, -40, 45); draw(); return; }
        if (!flatGoal) travel = { t: 0, for: 1.1, lon: lon0, lat: lat0, dLon: turn(point[0] - lon0), dLat: clamp(point[1] * .7, -40, 45) - lat0 };
      },
      burst(code) { if (!still && world.points[code]) bursts.push({ code, born: time }); },
      flat(on) { flatGoal = on ? 1 : 0; if (still) { flat = flatGoal; draw(); } },
      get isFlat() { return flatGoal === 1; },
      dim(v) { dim = v; if (still) draw(); },
      spin(v) { spin = still ? 0 : v; },
      resize, draw, step: ms => { const was = running; running = true; last = 0; time += ms / 1000; if (flat !== flatGoal) flat = flatGoal; draw(); running = was; }
    };
  };
})();
