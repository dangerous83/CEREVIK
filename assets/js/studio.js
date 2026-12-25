/* The opening scene of the homepage.
   Scroll sets a goal, and the scene follows it with a little inertia, so a fast
   flick plays as a quick, continuous film instead of a cut. Drawing lives in
   stage-gl.js (or stage-2d.js), loose particles in field.js. */
(() => {
  'use strict';
  const hero = document.querySelector('[data-hero]');
  const C = window.CEREVIK;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!hero || !C?.lettering || !window.Path2D || !window.ResizeObserver) return;
  const $ = s => hero.querySelector(s);
  const stage = $('[data-stage]'), word = $('[data-word]'), signature = $('[data-signature]'), dock = $('[data-dock]');
  const ring = $('[data-progress-ring]'), cue = $('[data-cue]'), next = $('[data-next]'), glow = $('[data-glow]');
  const lines = [...$('[data-lines]').children], links = [...dock.querySelectorAll('a')];
  const [capTitle, capLine] = $('[data-caption]').children;
  const root = document.documentElement, pen = word.getContext('2d');
  const say = text => window.CEREVIK_AR?.[text] || text;
  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* blocked */ } } };

  // The finished lettering holds for the last part of the pinned distance.
  const HOLD = .84, REST = .1, CAPTIONS = [[.03, .5], [.5, .837]];
  // P drives the drawing: petals, knot, name. The knot turns into the name (CUT) in a short stretch of scroll (PASS);
  // the pinned distance in studio.css is shorter by the same amount (TRACK).
  const CUT = [.3, .63], PASS = .1, TRACK = 1 - (CUT[1] - CUT[0]) + PASS;
  const drawn = s => { const x = s * TRACK; return x < CUT[0] ? x : x < CUT[0] + PASS ? CUT[0] + (x - CUT[0]) * (CUT[1] - CUT[0]) / PASS : Math.min(1, x + 1 - TRACK); };

  // ── Renderer ──────────────────────────────────────────────────────────────
  let canvas = $('[data-canvas]');
  function swap() { const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; return C.stage2D?.(canvas); }
  let fx = store.get('cerevik-stage') === 'flat' ? null : C.stageGL?.(canvas, { scale: +store.get('cerevik-stage') || 1 });
  if (!fx) fx = swap();
  let flat = fx?.kind !== 'gl';
  const sparks = fx && C.sparks?.();
  const journey = C.journey?.();
  const voice = fx && !motion.matches ? C.petals : null;

  // ── Geometry, measured only when the layout changes ───────────────────────
  let w = 1, h = 1, distance = 0, heroTop = 0, heroHeight = 0;
  let P = 0, goal = 0, exit = 0, bottom = 0, light = false, seen = false, playing = false;
  let time = 0, last = 0, raf = 0, visible = false;
  const view = {};
  function shape(p) {
    const portrait = w <= h, unit = Math.min(w, h);
    const split = ease(0, .115, p) * (1 - ease(.802, .956, p));
    view.split = split;
    view.cx = w * (.5 + (portrait ? 0 : .218) * split);
    view.cy = h * (.5 + (portrait ? .126 : 0) * split - .024 * ease(.84, 1, p));
    view.r = Math.min(h * .24, w * .334) * (1 - .18 * split);
    view.knot = Math.min(w * (portrait ? .126 : .068), h * (portrait ? .075 : .099));
    view.width = w * (portrait ? .89 : .49);
    view.depth = Math.min(h * (portrait ? .31 : .42), w * (portrait ? .35 : .224));
    view.full = Math.min(w * .82, h * 1.65, 1550);
    view.word = view.full * (1 - split * (portrait ? .02 : .46));
    view.lift = Math.min(h * .079, 70) * ease(.82, .974, p);
    view.dust = Math.max(.64, Math.min(1.25, unit / 860));
    view.sway = 1 - ease(0, REST, p);
    return view;
  }

  // ── The reveal ────────────────────────────────────────────────────────────
  // Before it a small light waits in the middle and sends out echoes (B = -1). A press on it, or the first scroll, starts B:
  // it runs from the first breath to END. The light gathers (INHALE), the seed takes fire, the petals open one after
  // another (START), the ring is drawn (RING), and at FULL everything answers together. petal-sound.js plays on the
  // same times. Every movement is a damped spring, so it leaves and arrives without a jerk.
  const BLOOM = { INHALE: .75, START: [.34, 0, .70], FULL: 2.6, RING: [1.4, 3.3] }, { INHALE, START, FULL, RING } = BLOOM, END = INHALE + 6.5;
  const TURN = [1.39, .13, 2.42], HINGE = [.569231, .146154], mix = (a, b, t) => a + (b - a) * t, { sin, cos, exp, hypot, atan2, PI } = Math;
  const spring = (t, w, z) => { if (t <= 0) return 0; const d = w * Math.sqrt(1 - z * z); return 1 - exp(-z * w * t) * (cos(d * t) + z * w / d * sin(d * t)); };
  const pose = new Float32Array(12), lean = new Float32Array(3), grow = new Float32Array(3), warm = new Float32Array(3), hand = new Float32Array([0, 0, 0, -1]);
  const waves = new Float32Array(24), echo = new Float32Array(4), shock = new Float32Array(4);
  const seed = { turn: [...TURN], len: [0, 0, 0], wide: [0, 0, 0], grow: [0, 0, 0], core: 0, shift: 1, halo: 0 };
  let B = -1, burst = 9, holding = 0, call = 0, rings = 0, tight = 1, pulse = 0, heat = 0, pullX = 0, pullY = 0;

  /** The theme song waits until the petals have finished singing. */
  function release() { clearTimeout(holding); holding = 0; C.song?.guest('petals', false); }
  function hold(ms) { if (!C.song) return; clearTimeout(holding); C.song.guest('petals', true); holding = setTimeout(release, ms); }
  function unfold(dt) {
    const from = B;
    if (B < 0) { if (P > 0) { B = INHALE; tell(); } } else if (B < END) B = Math.min(END, B + dt);
    if (P > REST) B = END;
    const b = B - INHALE, breath = clamp(B / INHALE), rush = ease(0, .05, P), past = t => from < INHALE + t && B >= INHALE + t && P < .02;
    for (let i = 0; i < 3; i++) {
      const t = b - START[i], before = seed.turn[i];
      if (b >= 0) { // out of the seed, as leaves
        seed.turn[i] = TURN[i] * (1 - spring(t - .06, 2.6, .82)); seed.len[i] = spring(t + .05, 3.7, .88) - spring(.05, 3.7, .88) * (1 - clamp(t)); seed.wide[i] = spring(t - .24, 2.75, .9); seed.grow[i] = t > 0 ? Math.min(1.3, t * t / (t + .42) * .86) : 0;
      }
      const drag = Math.max(-.5, Math.min(.5, (before - seed.turn[i]) / Math.max(dt, .004) * .10)) * (1 - rush); // the tip follows the heart a little later
      trail[i] += (drag - trail[i]) * Math.min(1, dt * 14);
      pose[i * 4] = seed.turn[i] * (1 - rush); pose[i * 4 + 1] = mix(seed.len[i], 1, rush); pose[i * 4 + 2] = mix(seed.wide[i], 1, rush); pose[i * 4 + 3] = bow[i]; grow[i] = Math.max(seed.grow[i], 1.3 * rush); lean[i] = (tilt[i] + trail[i]) * (1 - rush);
    }
    const flash = b > 0 ? b / .08 * exp(1 - b / .08) : 0;
    seed.core = b < 0 ? ease(0, .9, time) * mix(.52 + .09 * sin(time * 2.1) + .28 * heat, 1.9, breath * breath) : 1 + .9 * exp(-b * 2.2) + 1.2 * flash;
    seed.shift = b < 0 ? 1 : 1 - ease(.05, 2.7, b);
    seed.halo = b < 0 ? 0 : ease(RING[0], RING[1], b);
    // The waiting light feels a hand: it swells, leans towards it and calls faster. Touched, it takes its echoes back.
    const mx_ = sx - w / 2, my_ = sy - h / 2, close = near && P < REST ? exp(-((hypot(mx_, my_) / (view.r * 1.15)) ** 2)) : 0;
    heat += ((B < 0 ? close : b < 0 ? 1 : 0) - heat) * Math.min(1, dt * (B < 0 ? 4 : 9));
    const lure_ = B < 0 ? close * .16 : 0; pullX += (mx_ * lure_ - pullX) * Math.min(1, dt * 5); pullY += (my_ * lure_ - pullY) * Math.min(1, dt * 5);
    const born = ease(.05, 1.6, time); rings = b < 0 ? born * (1 - ease(.35, .95, breath)) * (1 - rush) : 0; pulse += dt * (B < 0 ? .19 + .15 * heat : -2.2 * ease(0, .5, breath));
    call = (b < 0 ? born * (1 + .8 * breath) : 1.8 * exp(-b * 2.6) * (1 - ease(1.2, 2, b))) * (1 - rush); tight = b < 0 ? mix(.35, 1, born) * (1 - ease(.12, 1, breath) * .97) : .03 + 3.4 * (1 - exp(-b * 2.1)); // it closes, then it bursts
    if (past(0)) { strike(.8); sparks?.emit(at(HINGE)[0], at(HINGE)[1], 120, 0, -20, view.r * 1.9); }
    if (past(FULL)) { // the whole flower answers
      strike(.85); burst = 0; ripple(HINGE[0], HINGE[1], 7, 1); answer(HINGE[0] + .8, HINGE[1], 1);
      for (let id = 0; id < 3; id++) for (let k = 4; k < 24; k++) { const e = edges[id][k * 2], s = k % 2 ? 0 : 2, x = e[s], y = e[s + 1], [X, Y] = at([x, y]); sparks?.emit(X, Y, 5, (x - HINGE[0]) * view.r * .36, (y - HINGE[1]) * view.r * .36 - 16, view.r * .22); }
    }
    burst += dt; echo[1] += dt; echo[2] = echo[3] * exp(-echo[1] * 1.25) * ease(0, .14, echo[1]);
    shock[2] += dt; shock[0] = .03 + shock[2] * .80; shock[1] = shock[3] * exp(-shock[2] * 2.1) * ease(0, .30, shock[2]);
    for (let i = 0; i < 24; i += 4) if (waves[i + 3]) { waves[i + 2] += dt; if (waves[i + 2] > 2.7) waves[i + 3] = 0; }
  }

  // ── The hand on the petals ────────────────────────────────────────────────
  // A petal feels a hand before it is touched and leans towards it. A touch lights its veins, runs through
  // the whole flower, wakes the ring, raises pollen and plays the note of that place.
  const edges = [0, 1, 2].map(id => Array.from({ length: 49 }, (_, i) => C.petalSides(id, i / 48).flat()));
  const axis = edges.map(e => atan2((e[38][1] + e[38][3]) / 2 - HINGE[1], (e[38][0] + e[38][2]) / 2 - HINGE[0]));
  const tilt = [0, 0, 0], tiltV = [0, 0, 0], bow = [0, 0, 0], bowV = [0, 0, 0], trail = [0, 0, 0], after = Array.from({ length: 12 }, () => ({ x: 0, y: 0, z: 0, id: 0, power: 0, age: 9 }));
  let palm = 0, on = -1, key = -1, sung = 0, hx = 0, hy = 0, ox = 0, oy = 0, speed = 0, spot = 0, calm = 0, breeze = 0, wand = 0, finger = false, tap = false, touches = 0;
  const middle = () => { const k = seed.shift * (1 - ease(0, .05, P)); return [view.cx - HINGE[0] * view.r * k + pullX, view.cy - HINGE[1] * view.r * k + pullY]; };
  const at = ([x, y]) => { const [cx, cy] = middle(); return [cx + x * view.r, cy + y * view.r]; };
  function strike(power) { shock[2] = 0; shock[3] = power; }
  function ripple(x, y, id, power) { let k = 0; for (let i = 0; i < 6; i++) { if (!waves[i * 4 + 3]) { k = i; break; } if (waves[i * 4 + 2] > waves[k * 4 + 2]) k = i; } waves.set([x, y, 0, id + Math.min(.98, power) * .9], k * 4); }
  /** The ring lights up where it is nearest and passes the light on to both sides. */
  function answer(x, y, power) { const t = -.36 + .05 * sin(time * .21), c = cos(t), n = sin(t); echo[0] = atan2((x * n + y * c) / .4, x * c - y * n); echo[1] = 0; echo[3] = power; }
  const swing = (id, reach) => view.sway * reach * ([.105, -.09, .1][id] * sin(time * 1.15 + [0, 1.15, 2.3][id] - reach * .75) + .03 * sin(time * .53 + id * 2)) + lean[id] * reach * reach;
  function find(id, x, y) {
    const dx = x - HINGE[0], dy = y - HINGE[1], a = -swing(id, .22 + .78 * Math.min(1, hypot(dx, dy) / 1.5)), X = HINGE[0] + dx * cos(a) - dy * sin(a), Y = HINGE[1] + dx * sin(a) + dy * cos(a);
    let d = 9, u = 0;
    for (let i = 0; i < 49; i++) { const [ax, ay, bx, by] = edges[id][i], ex = bx - ax, ey = by - ay, t = clamp(((X - ax) * ex + (Y - ay) * ey) / (ex * ex + ey * ey + 1e-6)), q = hypot(X - ax - ex * t, Y - ay - ey * t); if (q < d) { d = q; u = i / 48; } }
    return { d, u };
  }
  function feel(dt) {
    const [cx, cy] = middle(), here = (near || tap) && P < REST * .6, x = (mx - cx) / view.r, y = (my - cy) / view.r;
    const vx = here ? (x - ox) / dt : 0, vy = here ? (y - oy) / dt : 0; ox = x; oy = y; tap = false; speed += (Math.min(9, hypot(vx, vy)) - speed) * Math.min(1, dt * 16);
    hx += (x - hx) * Math.min(1, dt * 26); hy += (y - hy) * Math.min(1, dt * 26);
    let got = -1, u = 0;
    if (here) for (const id of [1, 0, 2]) if (seed.wide[id] > .55) { const f = find(id, x, y); if (f.d < .03) { got = id; u = f.u; break; } }
    const dx = x - HINGE[0], dy = y - HINGE[1], far = hypot(dx, dy), wind = far > .15 ? Math.max(-6, Math.min(6, (dx * vy - dy * vx) / (far * far))) : 0;
    for (let i = 0; i < 3; i++) {
      let da = atan2(dy, dx) - axis[i]; da = atan2(sin(da), cos(da));
      const care = here && seed.wide[i] > .55 ? exp(-((da / .62) ** 2)) * ease(.12, .55, far) * (1 - ease(1.7, 2.5, far)) : 0;
      const want = Math.max(-.17, Math.min(.17, da * .46)) * care;
      tiltV[i] += ((want - tilt[i]) * 62 - tiltV[i] * 6.4 + wind * care * 1.5) * dt; tilt[i] = Math.max(-.34, Math.min(.34, tilt[i] + tiltV[i] * dt));
      bowV[i] += (((got === i ? .62 : care * .16) - bow[i]) * 70 - bowV[i] * 9) * dt; bow[i] += bowV[i] * dt;
      warm[i] += ((got === i ? 1 : care * .25) - warm[i]) * Math.min(1, dt * (got === i ? 10 : 2.4));
    }
    if (got !== on && on >= 0 && palm > .05) glowAt(hand[0], hand[1], on, palm * .8); // the place that was touched stays warm for a moment
    palm = got >= 0 ? (got === hand[3] ? palm : 0) + ((1 - (got === hand[3] ? palm : 0)) * Math.min(1, dt * 11)) : palm * exp(-dt * 3.4);
    if (got >= 0) { hand[0] = hx; hand[1] = hy; hand[3] = got; } hand[2] = palm;
    if (got >= 0) {
      const k = Math.min(7, Math.floor(u * 8)), entered = got !== on;
      if ((entered || k !== key) && time - sung > .05) {
        const vel = Math.min(1, .22 + speed / 8 + (entered ? .22 : 0)); sung = time; key = k;
        voice?.note(got, u, vel, Math.max(-.8, Math.min(.8, mx / w * 2 - 1))); ripple(x, y, got, .34 + .6 * vel); answer(x, y, .35 + .6 * vel);
        if (finger && navigator.userActivation?.isActive) navigator.vibrate?.(6);
        if (entered) { touches++; tell(); sparks?.emit(mx, my, 9, vx * view.r * .10, vy * view.r * .10 - 24, view.r * .5); }
      }
      if ((spot += speed * dt) > .085) { spot = 0; glowAt(x, y, got, .55); }
      const n = Math.min(5, Math.floor(speed * dt * 13 + Math.random() * .9)); if (n && speed > .25) sparks?.emit(mx, my, n, vx * view.r * .10, vy * view.r * .10 - 22, view.r * .28);
    } else key = -1;
    on = got; calm = here && speed > .05 ? 0 : calm + dt;
    // Nobody here: now and then an unseen hand passes over a petal.
    if (B >= INHALE + FULL + 2 && P < .01 && calm > 3.2 && (breeze -= dt) < 0) { breeze = 4.4; const id = [2, 0, 1][Math.round(time) % 3], e = edges[id][34], X = (e[0] + e[2]) / 2, Y = (e[1] + e[3]) / 2; ripple(X, Y, id, .62); answer(X, Y, .6); bowV[id] += 1.6; }
    for (const s of after) { s.age += dt; s.z = s.power * ease(0, .12, s.age) * exp(-s.age * 1.35); }
    wand += ((here && !finger ? 1 : 0) - wand) * Math.min(1, dt * 9); flag('has-wand', wand > .3 && here && !finger);
  }
  function glowAt(x, y, id, power) { let k = after[0]; for (const s of after) if (s.age > k.age) k = s; Object.assign(k, { x, y, id, power, age: 0, z: 0 }); }

  function lettering() {
    const ratio = Math.min(2, devicePixelRatio || 1), full = shape(1).full, W = Math.ceil(full), H = Math.ceil(full * 94 / 752);
    word.width = Math.round(W * ratio); word.height = Math.round(H * ratio);
    word.style.width = W + 'px'; word.style.height = H + 'px';
    pen.setTransform(word.width / 752, 0, 0, word.width / 752, 0, 0);
    const mint = pen.createLinearGradient(125, 94, 299, 8);
    mint.addColorStop(0, light ? '#038968' : '#27c6a6'); mint.addColorStop(1, light ? '#02b28c' : '#bdfbe3');
    C.lettering.forEach((path, i) => { pen.fillStyle = i === 1 ? mint : light ? '#052720' : '#f5fffc'; pen.fill(path); });
  }

  // ── Page state: everything that is HTML ───────────────────────────────────
  const css = new Map();
  function put(el, key, value) {
    let was = css.get(el); if (!was) css.set(el, was = {});
    if (was[key] !== value) { was[key] = value; el.style[key] = value; }
  }
  const flag = (name, on) => { if (root.classList.contains(name) !== on) root.classList.toggle(name, on); };
  let top = 0, half = 0, foot = 0, ink = 1, hole = 0;

  function follow() {
    const y = C.scroll ? C.scroll.y : scrollY, above = heroTop - y;
    bottom = above + heroHeight;
    goal = distance ? drawn(clamp(clamp(-above / distance) / HOLD)) : 1;
    exit = distance ? clamp((h - bottom - 1) / h) : 0;
    visible = !!distance && bottom > 0;
    flag('in-studio', bottom >= h * .7);
    if (visible) wake();
    if (exit > 0 || seen) { P = exit > .02 ? 1 : P; compose(); }
    seen = exit > 0;
    journey?.paint(exit > 0 ? { ...shape(1), w, h, exit, drift: -.2 * exit * h } : null, light);
  }

  function compose() {
    shape(P);
    const done = P === 1, prologue = !!distance && !done && !exit;
    flag('logo-only', !!distance && P < .006); flag('in-prologue', prologue); flag('can-enter', !!distance && P < REST);
    if (hero.classList.contains('is-leaving') !== bottom < h * .975) hero.classList.toggle('is-leaving', bottom < h * .975);
    lines.forEach((line, i) => {
      const [from, to] = CAPTIONS[i], enter = ease(from, from + .06, P), leave = ease(to - .04, to, P), on = enter * (1 - leave);
      put(line, 'opacity', on.toFixed(3)); put(line, 'visibility', on > .003 ? 'visible' : 'hidden');
      put(line, 'transform', `translate3d(0,${((1 - enter - leave) * .3).toFixed(3)}em,0)`);
      put(line, 'filter', on > .003 && on < .985 ? `blur(${((1 - on) * 9).toFixed(1)}px)` : 'none');
    });
    const drift = .8 * exit * h, wx = view.cx, wy = view.cy - view.lift + drift;
    const solid = ease(.89, .977, P) * (1 - ease(.025, .14, exit));
    put(word, 'opacity', (solid * (exit > .02 ? 1 : ink)).toFixed(3));
    put(word, 'visibility', solid > .002 ? 'visible' : 'hidden');
    put(word, 'transform', `translate3d(${(wx - view.full / 2).toFixed(2)}px,${(wy - view.full * 47 / 752).toFixed(2)}px,0) scale(${(view.word / view.full).toFixed(4)})`);
    const arrive = done ? 1 - ease(0, .18, exit) : 0;
    top = view.cy - view.lift + view.word * .0625 + Math.min(h * .054, 52);
    put(signature, 'opacity', arrive.toFixed(3)); put(signature, 'transform', `translate3d(0,${((1 - arrive) * 32 + drift).toFixed(1)}px,0)`); put(signature, 'top', `${top.toFixed(1)}px`);
    put(dock, 'opacity', arrive.toFixed(3)); put(dock, 'visibility', arrive > .02 ? 'visible' : 'hidden');
    if (glow) { put(glow, 'opacity', (1 - ease(0, REST * .8, P)).toFixed(3)); put(glow, 'visibility', P < REST && flat ? 'visible' : 'hidden'); }
    ring.style.strokeDashoffset = (1 - P).toFixed(4);
    const text = say(done ? 'Explore the studio' : 'Scroll to unfold');
    if (cue.textContent !== text) cue.textContent = text;
  }

  // ── Destinations ──────────────────────────────────────────────────────────
  let mx = 0, my = 0, sx = 0, sy = 0, lure = 0, near = false;
  let active = -1, since = 0, warp = 0, leaving = '', idle = 0, touched = false, anchors = [], alive = 0, tick = 0;
  function measure() {
    const box = stage.getBoundingClientRect();
    anchors = links.map(a => { const b = a.getBoundingClientRect(); return { x: b.left - box.left + b.width / 2, y: b.top - box.top - 4 }; });
    half = Math.max(...[...signature.querySelectorAll('h1,p')].map(el => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect().width; })) / 2;
    foot = top + signature.offsetHeight;
  }
  function choose(i) {
    if (i === active) return;
    active = i; since = 0;
    links.forEach((a, k) => a.classList.toggle('is-on', k === i));
    hero.classList.toggle('has-figure', i >= 0);
    if (i >= 0) { capTitle.textContent = links[i].dataset.title; capLine.textContent = links[i].dataset.line; }
  }
  const go = () => { const url = leaving; leaving = ''; if (url) location.href = url; };

  // ── Frame ─────────────────────────────────────────────────────────────────
  let slow = 0, counted = 0, settle = 1.2;
  function watch(dt) {
    // Late frames mean fewer pixels, never fewer frames.
    if ((settle -= dt) > 0 || flat) return;
    slow += dt; counted++;
    if (counted < 40) return;
    const pace = slow / counted; slow = counted = 0;
    if (pace > .026 && fx.ease()) { store.set('cerevik-stage', fx.scale); settle = .8; }
    else if (pace > .045) { fx.clear(); fx = swap(); flat = true; store.set('cerevik-stage', 'flat'); size(); }
  }
  function wake() { if (!raf && visible && !document.hidden && fx) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  // A recording of the waiting light plays until now (wait.js): the living one starts at the same moment of the movement.
  let wait = C.wait;
  function loop(stamp) {
    raf = 0;
    if (!visible || document.hidden) { fx.clear(); return; }
    const over = wait; if (wait) { wait = null; const t = over.at(); if (t) { time = t; pulse = .19 * t; } last = stamp; }
    const dt = Math.min(.05, Math.max(.001, (stamp - last) / 1000)); last = stamp; time += dt; since += dt;
    watch(dt);
    if (P !== goal) {
      const rate = exit > 0 ? 40 : C.scroll?.moving ? 17 : 9.5;
      P += (goal - P) * (1 - Math.exp(-dt * rate));
      if (Math.abs(goal - P) < .0006) P = goal;
      compose();
    }
    sx += (mx - sx) * Math.min(1, dt * 9); sy += (my - sy) * Math.min(1, dt * 9);
    lure += ((near ? 1 : 0) - lure) * Math.min(1, dt * 3);
    const home = P === 1;
    alive = home ? Math.min(1, alive + dt * 1.6) * (1 - ease(0, .12, exit)) : 0;
    if (home) {
      if (tick++ % 40 === 0) measure();
      if (exit > .02 && !leaving) choose(-1);
      // Until someone takes over, show what the lettering can become.
      if (!touched && !exit) {
        idle += dt; const round = idle % 8.4;
        choose(idle > 3.4 && round > 3.4 && round < 7.6 ? Math.floor(idle / 8.4) % links.length : -1);
      }
      if (leaving) { warp = Math.min(1, warp + dt * 2.6); if (warp === 1) go(); }
      const lx = w / 2 - view.full / 2, ly = view.cy - view.lift - view.full * 47 / 752;
      const over = near && active < 0 && Math.abs(sy - (view.cy - view.lift)) < view.word * .12 && Math.abs(sx - w / 2) < view.word * .56;
      hole += ((over ? Math.min(210, view.word * .17) : 0) - hole) * Math.min(1, dt * 7);
      const want = active >= 0 ? 0 : 1;
      ink += (want - ink) * Math.min(1, dt * (want ? 2.6 : 9)); if (Math.abs(want - ink) < .004) ink = want;
      const mask = hole > 4 && !exit ? `radial-gradient(circle ${hole.toFixed(1)}px at ${(sx - lx).toFixed(1)}px ${(sy - ly).toFixed(1)}px,#0000 18%,#000 100%)` : 'none';
      put(word, 'webkitMaskImage', mask); put(word, 'maskImage', mask);
      put(word, 'opacity', ((1 - ease(.025, .14, exit)) * (exit > .02 ? 1 : ink)).toFixed(3));
    } else { put(word, 'webkitMaskImage', 'none'); put(word, 'maskImage', 'none'); hole = 0; idle = 0; ink = 1; if (active >= 0) choose(-1); }

    shape(P); unfold(dt); feel(dt); if (holding && P > .12) release();
    const b = B - INHALE, open = B >= END ? 1 : ease(.1, 2.5, b), rest = 1 - ease(0, REST, P), lit = rest * open, hush = ease(0, 1.2, time), [cx, cy] = middle(), flare = burst < 5 ? ease(0, .22, burst) * exp(-burst * 1.5) : 0, room = top - 72, R = Math.min(h * .2, w * .3, room / 2.7);
    const wordY = view.cy - view.lift;
    const scene = {
      ...view, p: P, t: time, dt, w, h, day: light, light, birth: ease(0, 2.6, b), exit,
      cx: home ? w / 2 : cx, cy: home ? wordY : cy, floor: home ? wordY : view.cy,
      pose, lean, grow, warm, hand, waves, after, core: seed.core, halo: Math.max(seed.halo, ease(0, .05, P)), echo, shock,
      nx: lure * (sx / w * 2 - 1), ny: lure * (sy / h * 2 - 1), px: sx, py: sy, lure, over: near ? 1 : 0,
      rest, motes: rest * hush * (.5 + .5 * open), draw: rest * ease(0, 1, time) * (b < 0 ? mix(.55, 1, clamp(B / INHALE)) : exp(-b * 4.5)), flight: B < 0 ? -9 : B >= END ? 99 : b, close: .37 + .03 * sin(time * .9),
      call, rings, tight, pulse, heat, intro: Math.max(lit, rest * hush * .5 * (b < 0 ? 1 - ease(.55, 1, clamp(B / INHALE)) : 0)), embers: rest * ease(FULL, FULL + 1.8, b), wand: wand * rest, wx: mx, wy: my, air: home ? 0 : 1 - rest, hero: alive, warp, since, active, anchors,
      grain: flat ? 1.2 : 1, gain: flat ? 1.35 : 1,
      wordBox: null, word: view.word,
      rays: rest * (open + .24 * seed.core * (1 - open)) + flare * 1.1, pool: rest * (.35 * hush + .65 * open), haze: .34 * (1 - .45 * rest * (1 - open)) + .66 * lit + flare * .3 + (home ? .18 * alive : 0), bloom: home ? .20 : .20 + .16 * (1 - rest) + .10 * flare + .17 * rest * (1 - open)
    };
    const points = sparks ? sparks.step({ ...scene, word: { x: w / 2, y: wordY, width: view.word },
      figure: { name: active < 0 ? '' : links[active].dataset.figure, x: w / 2, y: top - R * 1.16 - 10, r: R },
      text: { top, bottom: foot, half } }) : { data: null, count: 0 };
    fx.frame({ ...scene, data: points.data, count: points.count, heads: sparks?.heads });
    over?.done();
    raf = requestAnimationFrame(loop);
  }

  // ── Layout ────────────────────────────────────────────────────────────────
  function size() { fx.resize(w, h); sparks?.resize(w, h, flat ? (w < 740 ? 2600 : 6200) : w < 740 ? 8000 : 19000); }
  function resize() {
    w = stage.clientWidth; h = stage.clientHeight; light = root.dataset.theme === 'light';
    const scrub = !!fx && !motion.matches && CSS.supports('height', '100svh') && CSS.supports('position', 'sticky');
    hero.classList.toggle('is-scrubbing', scrub);
    journey?.resize(scrub);
    const box = hero.getBoundingClientRect();
    heroTop = box.top + scrollY; heroHeight = box.height; distance = scrub ? heroHeight - h : 0;
    css.clear();
    if (scrub) { size(); lettering(); tick = 0; }
    else {
      [signature, dock, word, ...lines].forEach(el => el.removeAttribute('style'));
      visible = false; flag('logo-only', false); flag('can-enter', false); flag('in-prologue', false);
      ring.style.strokeDashoffset = 1; cue.textContent = say('Explore the studio');
    }
    follow();
    if (scrub) compose();
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  const start = e => { touched = true; choose(links.indexOf(e.currentTarget)); };
  links.forEach(a => {
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') start(e); });
    a.addEventListener('focus', e => { if (a.matches(':focus-visible')) start(e); });
    a.addEventListener('blur', () => { if (!leaving) choose(-1); });
    a.addEventListener('click', e => {
      if (!distance || P < 1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      if (leaving) return;
      touched = true; choose(links.indexOf(a)); leaving = a.href; hero.classList.add('is-warping'); wake();
      // Never strand a click if the browser pauses the animation.
      setTimeout(go, 900);
    });
  });
  dock.addEventListener('pointerleave', () => { if (!leaving) choose(-1); });
  const point = e => {
    if (!distance) return; finger = e.pointerType !== 'mouse';
    if (finger && P >= REST) return;
    mx = e.clientX; my = e.clientY - Math.min(0, bottom - h); if (e.type === 'pointerdown') tap = true;
    if (!near) { near = true; sx = mx; sy = my; const [cx, cy] = middle(); ox = hx = (mx - cx) / view.r; oy = hy = (my - cy) / view.r; }
  };
  stage.addEventListener('pointermove', point, { passive: true }); stage.addEventListener('pointerdown', point, { passive: true });
  stage.addEventListener('pointerleave', () => { near = false; });
  for (const type of ['pointerup', 'pointercancel']) stage.addEventListener(type, e => { if (e.pointerType !== 'mouse') setTimeout(() => { if (finger) near = false; }, type === 'pointerup' ? 170 : 0); }); // a quick tap still counts

  // Pressing the symbol plays the whole transformation, from petal to name.
  const reveal = () => C.scroll.to(heroTop + distance * .9, { ms: 6400 * (1 - goal * .6), ease: t => .5 - .5 * Math.cos(Math.PI * t) });
  /* The first press touches the light: it opens the petals and, because it is a press, may also start the sound.
     The next press on the symbol opens the journey. */
  const hear = $('[data-hear]'), hint = $('[data-hear-label]'), mouse = matchMedia('(hover: hover) and (pointer: fine)').matches; let known = false;
  function tell() {
    const sound = !!voice?.on; hear.hidden = !voice || B < 0; hear.setAttribute('aria-pressed', String(sound)); hear.classList.toggle('is-on', sound); known = sound && touches > 2;
    const text = say(B < 0 ? mouse ? 'Click the light' : 'Tap the light' : !sound ? mouse ? 'Click for sound' : 'Tap for sound' : known ? mouse ? 'Scroll to begin' : 'Swipe up' : mouse ? 'Stroke the petals' : 'Touch the petals');
    if (hint.textContent !== text) { hint.textContent = text; hint.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' }); }
  }
  function awaken() {
    const from = performance.now(), [x, y] = at(HINGE); B = 0; touches = 0; tell();
    if (near) sparks?.emit(mx, my, 34, (x - mx) * 1.7, (y - my) * 1.7, 60); // the hand gives its light to the seed
    if (voice && !voice.muted) voice.unlock().then(sound => { tell(); if (sound) { hold((INHALE + FULL + 3.2) * 1000); voice.bloom(BLOOM, (performance.now() - from) / 1000); } });
  }
  async function press(enter) {
    if (!distance) { if (enter) document.querySelector('#services').scrollIntoView(); return; }
    if (P >= REST) { if (enter) reveal(); return; }
    if (B < 0) { awaken(); return; }
    if (B < INHALE + FULL) return; // the petals are opening: a double click must not skip them
    if (voice && !voice.on && !voice.muted) { await voice.unlock(); tell(); }
    if (!enter) return;
    if (voice?.on) { hold(1300); voice.enter(); }
    strike(1); burst = 0; ripple(HINGE[0], HINGE[1], 7, 1); answer(HINGE[0] + .8, HINGE[1], 1); reveal();
  }
  stage.addEventListener('click', e => { const button = e.target.closest('a,button'); if (!button || button.matches('[data-enter]')) press(!!button && !(finger && e.detail && voice?.on && P < REST)); }); // a finger plays the petals, a swipe goes on
  hear.addEventListener('click', async e => {
    if (known && !e.target.closest('.song__eq')) { press(true); return; }
    if (B < 0) { awaken(); return; }
    if (voice.on) { voice.mute(true); tell(); return; }
    voice.mute(false); if (await voice.unlock()) { tell(); [2, 4, 6].forEach((k, i) => setTimeout(() => voice.note(i ? i === 1 ? 0 : 1 : 2, k / 8 + .01, .5), i * 110)); ripple(HINGE[0], HINGE[1], 7, .8); }
  });
  tell(); voice?.prepare();
  next.addEventListener('click', e => {
    if (!distance || goal === 1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); reveal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && distance && root.classList.contains('in-prologue') && !document.querySelector('dialog[open]')) { C.scroll.to(heroTop + distance * .9, { ms: 0 }); P = goal; B = END; tell(); compose(); }
  });

  // ── Music: the theme song starts with the journey, unless the visitor has switched it off ──
  const sound = $('[data-song-quick]');
  let startMusic = true;
  try { startMusic = JSON.parse(localStorage.getItem('cerevik-audio') || 'null')?.on !== false; } catch { /* blocked */ }
  if (startMusic && !navigator.connection?.saveData) {
    const events = ['wheel', 'touchend', 'pointerdown', 'keydown', 'click'];
    const stop = () => events.forEach(type => document.removeEventListener(type, begin, true));
    function begin(e) {
      if (!e.isTrusted) return;
      if (C.song?.on || e.target.closest?.('[data-song],[data-song-quick]')) return stop();
      if (!root.classList.contains('in-prologue') || e.key?.toLowerCase() === 'm') return stop();
      if (e.type === 'keydown' && !['PageDown', 'ArrowDown', 'Enter', ' '].includes(e.key)) return;
      if (e.type === 'wheel' && (e.deltaY <= 0 || e.ctrlKey)) return;
      if (e.type === 'pointerdown' && e.pointerType === 'touch') return;
      if (voice && !voice.muted && P < REST && e.type !== 'wheel') hold((INHALE + FULL + 3.4) * 1000);
      C.song?.begin(); stop(); // when the browser wants a press first, the song waits for the next one by itself
    }
    events.forEach(type => document.addEventListener(type, begin, { capture: true, passive: true }));
  }
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.key.toLowerCase() !== 'm') return;
    if (e.target.closest('input,select,textarea,[contenteditable]')) return;
    if (root.classList.contains('in-studio')) sound.click();
  });

  document.addEventListener('cerevik:theme', () => { light = root.dataset.theme === 'light'; if (distance) lettering(); follow(); });
  motion.addEventListener('change', resize);
  C.scroll?.on(follow);
  addEventListener('pageshow', e => { if (e.persisted) { leaving = ''; warp = 0; hero.classList.remove('is-warping'); choose(-1); } follow(); });

  resize();
  // Arriving in the middle of the page: show the finished state, no replay.
  if (goal > 0) { P = goal; B = END; tell(); compose(); }
  root.classList.add('studio-ready');
  new ResizeObserver(() => { if (stage.clientWidth !== w || stage.clientHeight !== h) resize(); }).observe(stage);
  const flow = new ResizeObserver(() => { const box = hero.getBoundingClientRect(); heroTop = box.top + scrollY; heroHeight = box.height; distance = distance && heroHeight - h; journey?.measure(); follow(); });
  flow.observe(document.querySelector('main')); flow.observe(document.querySelector('.site-footer'));
  document.fonts?.ready.then(() => { tick = 0; journey?.measure(); follow(); });
})();
