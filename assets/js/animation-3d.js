/* The 3D Animation page: turn the villa, slice it, change the hour. Standing still, it renders for real.
   Further down, the same model goes from a floor plan to a film. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-th]'); if (!K || !root) return;
  const { $, $$, clamp, mix, ease, put, say, calm, rtl } = K, canvas = $('[data-th-canvas]'), home = $('[data-th-home]'), desk = $('[data-th-desk]'), time = $('[data-th-time]'), clockOut = $('[data-th-clock]'), cut = $('[data-th-cut]'), floorOut = $('[data-th-floor]'), hint = $('[data-th-hint]'), state = $('[data-th-state]'), count = $('[data-th-count]'), still = $('[data-th-still]'), radios = $$('input[name="th-view"]');
  const section = $('[data-tv]'), stage = $('[data-tv-stage]'), scene = $('[data-tv-home]'), steps = $$('[data-tv-step]'), phone = () => innerWidth <= 900;
  const say2 = () => { const m = Number(time.value); clockOut.textContent = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; const v = Number(cut.value); floorOut.textContent = say(v < 4 ? 'Whole house' : v < 62 ? 'Upper floor' : 'Ground floor'); };
  const room = () => put(root, '--th-desk', `${desk.offsetHeight + 34}px`); new ResizeObserver(room).observe(desk); room(); say2();
  $('[data-idea-link]').addEventListener('click', () => { const v = $('input[name="th-view"]:checked').closest('label').textContent.trim(); K.idea(K.arabic ? `تجوّلت في الفيلا على موقعكم.\nالوقت: ${clockOut.textContent}. المكان: ${v}\n\nأريد عرض مشروعي ثلاثي الأبعاد: ` : `I explored the villa on your site.\nTime: ${clockOut.textContent}. View: ${v}\n\nI want to show this project in 3D: `); });
  K.quiet(root, section);

  // ── Where to stand ──
  const VIEWS = { street: { at: [.5, 2, .4], dist: 44, yaw: 30, pitch: 8, fov: 27, ev: 1, lens: .09 }, pool: { at: [2.4, 2.4, .6], dist: 27, yaw: -27, pitch: 4.4, fov: 32, ev: 1, lens: .05 }, above: { at: [.4, 1.2, -.2], dist: 48, yaw: 24, pitch: 50, fov: 27, ev: 1, lens: .1 }, room: { at: [-4.4, 1.42, -2.3], dist: 5.6, yaw: 44, pitch: 3.6, fov: 60, ev: 2.9, lens: .004 } };
  const villa = null; // The live renderer was too heavy for some graphics cards, so the page shows finished renders.
  const eyeOf = c => { const y = c.yaw * Math.PI / 180, p = c.pitch * Math.PI / 180; return [c.at[0] + c.dist * Math.sin(y) * Math.cos(p), c.at[1] + c.dist * Math.sin(p), c.at[2] + c.dist * Math.cos(y) * Math.cos(p)]; }, right = c => [Math.cos(c.yaw * Math.PI / 180), 0, -Math.sin(c.yaw * Math.PI / 180)], level = v => v < 1 ? 9 : mix(6.05, 1.15, v / 100);

  // ── Without a graphics card: the same villa as finished pictures ──
  if (!villa) {
    canvas.remove(); state.hidden = true; hint.classList.add('is-off'); still.hidden = false; const tv = $('[data-tv-still]'); tv.hidden = false; $('.th-cut').hidden = true; radios.filter(r => r.value === 'pool').forEach(r => { r.closest('label').hidden = true; }); const HOURS = [[7, 'morning'], [13, 'noon'], [18.2, 'golden'], [19.6, 'dusk'], [22, 'night']];
    const show = () => { const h = Number(time.value) / 60, v = $('input[name="th-view"]:checked').value, name = v === 'room' ? 'room' : v === 'above' ? 'above' : HOURS.reduce((a, b) => Math.abs(b[0] - h) < Math.abs(a[0] - h) ? b : a)[1]; const src = `${K.root}assets/img/villa/${name}.webp`; if (still.getAttribute('src') !== src) still.src = src; $('.th-time').style.opacity = v === 'street' ? 1 : .4; }; desk.addEventListener('input', () => { say2(); show(); }); desk.addEventListener('submit', e => e.preventDefault()); show(); if (calm) steps.forEach(li => li.classList.add('is-on')); else K.scrub(section, stage, p => steps.forEach((li, i) => li.classList.toggle('is-on', i === Math.min(3, p * 4 | 0)))); return;
  }

  let cam = { ...VIEWS.street, at: [...VIEWS.street.at] }, from = null, to = null, fly = 1, spin = 0, tip = 0, quietFor = 0, touched = false, shown = 0, where = 'home', intro = calm ? 9 : 0, tour = 0, pass = 0; const now = { hour: Number(time.value) / 60, cut: 9 }, goal = { hour: now.hour, cut: 9 };
  const frame = () => phone() ? { shift: 0, lift: -.36 } : { shift: rtl ? -.3 : .3, lift: .07 };
  const shot = c => { const f = frame(), wide = phone() ? 1.32 : 1; return { eye: eyeOf(c), at: c.at, right: right(c), fov: c.fov * (c.fov > 50 ? 1.1 : wide), ev: c.ev, lens: c.lens, focus: c.fov > 50 ? 4.6 : 0, ...f }; };
  function go(name) { const v = VIEWS[name]; from = { ...cam, at: [...cam.at] }; to = v; while (from.yaw - to.yaw > 180) from.yaw -= 360; while (from.yaw - to.yaw < -180) from.yaw += 360; fly = 0; spin = tip = 0; if (name === 'above' && Number(cut.value) < 4) { cut.value = 26; goal.cut = level(26); } if (name === 'room' && goal.cut < 3.2) { cut.value = 0; goal.cut = 9; } say2(); }
  const moved = () => { touched = true; tour = -1e9; quietFor = 0; }; radios.forEach(r => r.addEventListener('change', () => { moved(); hint.classList.add('is-off'); go(r.value); if (calm) { cam = { ...VIEWS[r.value], at: [...VIEWS[r.value].at] }; fly = 1; now.cut = goal.cut; } }));
  time.addEventListener('input', () => { moved(); goal.hour = Number(time.value) / 60; say2(); if (calm) now.hour = goal.hour; }); cut.addEventListener('input', () => { moved(); goal.cut = level(Number(cut.value)); say2(); if (calm) now.cut = goal.cut; }); desk.addEventListener('submit', e => e.preventDefault());
  K.drag(canvas, { start() { if (where !== 'home') return false; moved(); intro = 9; fly = 1; hint.classList.add('is-off'); }, move(e) { const k = cam.fov > 50 ? -.13 : -.26; spin = e.dx * k; tip = e.dy * .16 * (cam.fov > 50 ? -.6 : 1); turn(spin, tip); }, end() { if (calm) spin = tip = 0; } });
  function turn(a, c) { const inside = cam.fov > 50, y = cam.yaw + a, p = cam.pitch + c; cam.yaw = inside ? clamp(y, 6, 84) : y; cam.pitch = clamp(p, inside ? -4 : 1.5, inside ? 22 : 86); quietFor = 0; }

  // Only one of the two sections holds the live picture. The other keeps a copy of the last frame.
  const ghost = { home: document.createElement('canvas'), scene: document.createElement('canvas') }; for (const [k, el] of [['home', home], ['scene', scene]]) { ghost[k].className = 'th-ghost'; ghost[k].setAttribute('aria-hidden', 'true'); el.prepend(ghost[k]); }
  function host(next) { if (next === where) return; const g = ghost[where]; g.width = canvas.width; g.height = canvas.height; paint(); try { g.getContext('2d').drawImage(canvas, 0, 0); } catch { /* The old copy stays. */ } (next === 'home' ? home : scene).insertBefore(canvas, ghost[next].nextSibling); where = next; villa.fit(quality); quietFor = 0; shown = 0; }
  let quality = 1, slow = 0, rolled = 0; addEventListener('scroll', () => { rolled = performance.now(); }, { passive: true }); const paint = () => { villa.draw(); if (shown > 0) villa.show(shown); };
  const report = () => { const done = villa.samples; state.classList.toggle('is-off', where !== 'home' || !villa.busy && done === 0 || done >= 200); put(state, '--done', `${Math.min(100, done / 2).toFixed(0)}%`); count.textContent = done < 6 ? `${say('Rendering')} ${Math.round(done / 6 * 100)}%` : `${done} ${say('light samples')}`; };

  /** Draws one frame: the solid model while something moves, the render as soon as it rests. */
  function step(dt, view, still2) {
    const changed = villa.set(view); if (changed) { shown = 0; quietFor = 0; } else quietFor += dt; const rest = still2 && quietFor > .16, busy = performance.now() - rolled < 140;
    if (rest && villa.ready && !villa.busy && villa.samples === 0) { villa.start({ goal: 200, x: phone() ? .5 : rtl ? .34 : .66, y: .5 }); shown = 1; }
    if (villa.busy && !busy) villa.work(dt); if (changed || shown > 0 && (villa.busy || !step.done)) { paint(); step.done = !villa.busy; } else if (!rest || !shown) villa.draw();
    // A machine that cannot keep up gets fewer pixels
    if (changed && dt > .045) { if (++slow > 16 && quality > .5) { quality *= .8; slow = 0; villa.fit(quality); } } else slow = Math.max(0, slow - .2);
  }
  function heroFrame(t, dt) {
    let look = {}; if (intro < 3.6) { // Plan, walls, clay, then the finished house
      intro += dt; const u = ease(.3, 3.2, intro); cam.pitch = mix(74, VIEWS.street.pitch, u); cam.yaw = mix(-8, VIEWS.street.yaw, u); cam.dist = mix(44, VIEWS.street.dist, u); now.cut = intro > 2.1 ? 9 : mix(.4, 6.6, ease(.2, 2.1, intro)); const s = ease(1.7, 3.3, intro) * 7.6; look = { look: 'solid', above: 'line', scan: intro > 3.3 ? 99 : s - .3 }; if (intro >= 3.6) { look = {}; now.cut = 9; } }
    else { if (fly < 1) { fly = Math.min(1, fly + dt / 1.7); const k = fly < .5 ? 4 * fly ** 3 : 1 - (-2 * fly + 2) ** 3 / 2; for (const q of ['dist', 'yaw', 'pitch', 'fov', 'ev', 'lens']) cam[q] = mix(from[q], to[q], k); cam.at = from.at.map((v, i) => mix(v, to.at[i], k)); } else if (Math.abs(spin) + Math.abs(tip) > .01) { spin *= Math.exp(-dt * 5); tip *= Math.exp(-dt * 5); if (Math.abs(spin) + Math.abs(tip) < .012) spin = tip = 0; else turn(spin, tip); }
      const q = 1 - Math.exp(-dt * 9); now.cut = Math.abs(goal.cut - now.cut) < .01 ? goal.cut : now.cut + (goal.cut - now.cut) * q; now.hour = Math.abs(goal.hour - now.hour) < .01 ? goal.hour : now.hour + (goal.hour - now.hour) * q;
      // Nobody is touching it: the day moves on, painted over the last picture
      if (!touched && villa.samples >= 200) { tour += dt; if (tour > 5) { tour = 0; pass++; const h = [19.5, 21.6, 7.2, 12.6, 16.4, 18.17][(pass - 1) % 6]; now.hour = goal.hour = h; time.value = Math.round(h * 12) * 5; say2(); villa.set({ hour: h }, true); villa.start({ goal: 200, keep: true, x: rtl ? .34 : .66 }); shown = 1; } } }
    step(dt, { ...shot(cam), hour: now.hour, cut: now.cut, look: 'solid', above: 'solid', scan: 99, ...look }, true); report();
  }

  // ── From a drawing to a film ──
  const marks = K.canvas($('[data-tv-marks]')), PLAN = [['Living room', [-4.1, 0, -.6]], ['Dining', [.9, 0, .9]], ['Kitchen', [2.5, 0, -3.2]], ['Stairs', [5, 0, -.4]], ['Pool', [5.5, 0, 6.7]], ['Terrace', [-4.6, 0, 4.7]]];
  const PATH = [[[21, 6.5, 27], [0, 2.6, 0]], [[11, 3.4, 19], [0, 2.4, 0]], [[3.4, 2.1, 12], [-1, 2, 0]], [[-1.6, 1.75, 6.4], [-2.6, 1.6, -2]], [[-2.7, 1.68, 2.7], [-3.6, 1.45, -3]], [[-1.5, 1.68, 1.05], [-4.6, 1.3, -2.3]]], curve = (list, u) => { const n = list.length - 1, x = clamp(u) * n, i = Math.min(n - 1, x | 0), f = x - i, P = k => list[clamp(k, 0, n)]; return [0, 1, 2].map(j => { const [a, b, c, d] = [P(i - 1)[j], P(i)[j], P(i + 1)[j], P(i + 2)[j]]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); }, EYES = PATH.map(p => p[0]), ATS = PATH.map(p => p[1]);
  let on = -1, prog = 0; const flat = (a, b) => { const x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1; return [-z / l, 0, x / l]; };
  function storyView(p) {
    const tilt = ease(.19, .4, p), ride = clamp((p - .52) / .27), rideE = ride * ride * (3 - 2 * ride), f = phone() ? { shift: 0, lift: .02 } : { shift: rtl ? -.3 : .3, lift: 0 }, w = phone() ? 1.42 : 1;
    if (p < .52) { const c = { at: [mix(-.1, 0, tilt), mix(0, 2.2, tilt), mix(.6, .2, tilt)], dist: mix(46, 38.5, tilt), yaw: mix(0, 36, tilt), pitch: mix(89.4, 13, tilt), fov: 28 * w }; return { eye: eyeOf(c), at: c.at, right: right(c), fov: c.fov, ev: 1, lens: .06, focus: 0, ...f, hour: mix(9, 16.6, ease(.3, .5, p)), cut: p < .19 ? 1.9 : p > .33 ? 9 : mix(1.9, 6.6, ease(.19, .33, p)), look: p > .43 ? 'solid' : 'clay', above: p > .43 ? 'clay' : 'line', scan: p > .43 ? ease(.43, .52, p) * 7.6 - .4 : ease(.29, .42, p) * 7.6 - .4 }; }
    const eye = curve(EYES, rideE), at = curve(ATS, rideE), start = eyeOf({ at: [0, 2.2, .2], dist: 38.5, yaw: 36, pitch: 13 }), k = ease(0, .16, ride), e = eye.map((v, i) => mix(start[i], v, k)), a = at.map((v, i) => mix([0, 2.2, .2][i], v, k)); return { eye: e, at: a, right: flat(e, a), fov: mix(28 * w, phone() ? 66 : 58, ease(.1, .8, ride)), ev: mix(1, 2.9, ease(.72, 1, ride)), lens: .004, focus: 4.4, ...f, hour: mix(16.6, 17.7, ride), cut: 9, look: 'solid', above: 'solid', scan: 99 };
  }
  function draw2(p) {
    const { c, w, h, d } = marks; if (!w) return; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); const small = phone(), plan = 1 - ease(.17, .23, p), font = (s, k = 600) => `${k} ${s}px "Geist Mono", ui-monospace, "Noto Sans Arabic", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (plan > 0) { const P = v => villa.project(v); c.globalAlpha = plan; c.fillStyle = '#EAF2FF'; c.font = font(small ? 10.5 : 13.5); for (const [n, q] of PLAN) { const o = P(q); c.fillText(say(n), o.x, o.y); } c.strokeStyle = c.fillStyle = '#FFC98F'; c.lineWidth = 1.2; const dim = (a, b, t, up) => { const p1 = P(a), p2 = P(b); c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); for (const q of [p1, p2]) { c.moveTo(q.x - 5, q.y + 5); c.lineTo(q.x + 5, q.y - 5); } c.stroke(); c.save(); c.translate((p1.x + p2.x) / 2, (p1.y + p2.y) / 2); if (up) c.rotate(-Math.PI / 2); c.font = font(small ? 10 : 13); c.fillText(t, 0, -11); c.restore(); }; dim([-7, 0, -5.8], [7, 0, -5.8], `14.0 ${say('m')}`); dim([8.1, 0, -4.5], [8.1, 0, 2.4], `6.9 ${say('m')}`, true); dim([1, 0, 9.3], [10, 0, 9.3], `9.0 ${say('m')}`); c.globalAlpha = 1; }
    // The path of the camera, drawn on the model before the flight
    const way = ease(.44, .5, p) * (1 - ease(.545, .58, p)); if (way > 0) { c.globalAlpha = way; c.fillStyle = '#FFC98F'; for (let i = 0; i <= 44; i++) { const o = villa.project(curve(EYES, i / 44)); if (!o.front) continue; c.beginPath(); c.arc(o.x, o.y, i % 9 ? 2.4 : 5, 0, 7); c.fill(); } c.globalAlpha = 1; }
    // Viewfinder and running time
    const cine = ease(.55, .6, p); if (cine > 0) { c.globalAlpha = cine; const x0 = small ? 16 : w * (rtl ? .04 : .39), x1 = small ? w - 16 : w * (rtl ? .61 : .96), H = Math.min((x1 - x0) * 9 / 16, h - (small ? 110 : 190)), y0 = small ? 84 : (h - H) / 2 + 18, y1 = y0 + H, L = 26; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); for (const [x, y, a, b] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { c.moveTo(x + a * L, y); c.lineTo(x, y); c.lineTo(x, y + b * L); } c.stroke(); const f = Math.round(clamp((p - .52) / .27) * 192), s = f / 24 | 0; c.font = font(small ? 12 : 14); c.fillStyle = '#fff'; c.textAlign = 'left'; const last = p > .8; c.fillText(last ? `${say('Final frame')} · ${villa.samples || 0} ${say('light samples')}` : `00:00:${String(s).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`, x0 + 14, y1 - 16); c.textAlign = 'right'; c.fillText('24 fps', x1 - 14, y1 - 16); c.globalAlpha = 1; }
    const n = p < .2 ? 0 : p < .47 ? 1 : p < .8 ? 2 : 3; if (n !== on) { on = n; steps.forEach((li, i) => li.classList.toggle('is-on', i === n || calm)); }
  }

  K.font('Geist Mono', 'geist-mono-latin-wght-normal.woff2', '100 900'); new ResizeObserver(() => { if (villa.fit(quality)) { shown = 0; quietFor = 0; } }).observe(canvas);
  if (calm) { // One still render in each section, no movement in between
    now.cut = 9; let was = ''; const tick = () => { const near = section.getBoundingClientRect().top < innerHeight * .5; host(near ? 'scene' : 'home'); if (near) { step(.02, storyView(1), true); draw2(1); } else heroFrame(0, .02); requestAnimationFrame(tick); }; intro = 9; touched = true; tick(); return;
  }
  K.scrub(section, stage, p => { prog = p; }); let t0 = 0; const both = document.createElement('i'); void both; let seenA = true, seenB = false; new IntersectionObserver(([e]) => { seenA = e.isIntersecting; }, { rootMargin: '60px' }).observe(root); new IntersectionObserver(([e]) => { seenB = e.isIntersecting; }, { rootMargin: '60px' }).observe(section);
  requestAnimationFrame(function run(n) { requestAnimationFrame(run); const dt = Math.min(.1, (n - (t0 || n)) / 1000); t0 = n; if (document.hidden || !seenA && !seenB || villa.lost) return; const next = section.getBoundingClientRect().top < innerHeight * .55 ? 'scene' : 'home'; if (next !== where) { if (next === 'scene') marks.fit(); host(next); } if (where === 'home') heroFrame(n / 1000, dt); else { step(dt, storyView(prog), prog > .8); draw2(prog); } });
})();
