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
  const HOLD = .84, REST = .1, BREAKS = [.03, .235, .46, .665, .837];

  // ── Renderer ──────────────────────────────────────────────────────────────
  let canvas = $('[data-canvas]');
  function swap() { const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; return C.stage2D?.(canvas); }
  let fx = store.get('cerevik-stage') === 'flat' ? null : C.stageGL?.(canvas, { scale: +store.get('cerevik-stage') || 1 });
  if (!fx) fx = swap();
  let flat = fx?.kind !== 'gl';
  const sparks = fx && C.sparks?.();
  const journey = C.journey?.();

  // ── Geometry, measured only when the layout changes ───────────────────────
  let w = 1, h = 1, distance = 0, heroTop = 0, heroHeight = 0;
  let P = 0, goal = 0, exit = 0, bottom = 0, light = false, seen = false, playing = false;
  let time = 0, birth = 0, last = 0, raf = 0, visible = false;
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
    goal = distance ? clamp(clamp(-above / distance) / HOLD) : 1;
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
      const enter = ease(BREAKS[i], BREAKS[i] + .06, P), leave = ease(BREAKS[i + 1] - .04, BREAKS[i + 1], P), on = enter * (1 - leave);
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
  function loop(stamp) {
    raf = 0;
    if (!visible || document.hidden) { fx.clear(); return; }
    const dt = Math.min(.05, Math.max(.001, (stamp - last) / 1000)); last = stamp; time += dt; since += dt;
    watch(dt);
    if (birth < 1) birth = Math.min(1, birth + dt / 2.9);
    if (P !== goal) {
      const rate = exit > 0 ? 40 : C.scroll?.moving ? 17 : 9.5;
      P += (goal - P) * (1 - Math.exp(-dt * rate));
      if (Math.abs(goal - P) < .0006) P = goal;
      if (P > 0 && birth < 1) birth = Math.max(birth, ease(0, .05, P));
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

    shape(P);
    const rest = 1 - ease(0, REST, P), wake_ = Math.min(1, birth * 1.5), room = top - 72, R = Math.min(h * .2, w * .3, room / 2.7);
    const wordY = view.cy - view.lift;
    const scene = {
      ...view, p: P, t: time, dt, w, h, day: light, light, birth, exit,
      cx: home ? w / 2 : view.cx, cy: home ? wordY : view.cy,
      nx: lure * (sx / w * 2 - 1), ny: lure * (sy / h * 2 - 1), px: sx, py: sy, lure, over: near ? 1 : 0,
      intro: rest * wake_, embers: birth >= 1 ? Math.min(1, (time - 2.9) * .6) : 0, air: home ? 0 : 1 - rest, hero: alive, warp, since, active, anchors,
      grain: flat ? 1.2 : 1, gain: flat ? 1.35 : 1,
      wordBox: null, word: view.word,
      runes: true, rays: rest * wake_, pool: rest * wake_, haze: .34 + .66 * rest * wake_ + (home ? .18 * alive : 0), bloom: home ? .20 : .20 + .16 * (1 - rest)
    };
    const points = sparks ? sparks.step({ ...scene, word: { x: w / 2, y: wordY, width: view.word },
      figure: { name: active < 0 ? '' : links[active].dataset.figure, x: w / 2, y: top - R * 1.16 - 10, r: R },
      text: { top, bottom: foot, half } }) : { data: null, count: 0 };
    fx.frame({ ...scene, data: points.data, count: points.count, heads: sparks?.heads });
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
  stage.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !distance) return;
    mx = e.clientX; my = e.clientY - Math.min(0, bottom - h);
    if (!near) { near = true; sx = mx; sy = my; }
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { near = false; });

  // Pressing the symbol plays the whole transformation, from petal to name.
  const reveal = () => C.scroll.to(heroTop + distance * .9, { ms: 6400 * (1 - goal * .6), ease: t => .5 - .5 * Math.cos(Math.PI * t) });
  $('[data-enter]').addEventListener('click', () => { if (distance) reveal(); else document.querySelector('#foundation').scrollIntoView(); });
  next.addEventListener('click', e => {
    if (!distance || goal === 1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); reveal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && distance && root.classList.contains('in-prologue') && !document.querySelector('dialog[open]')) { C.scroll.to(heroTop + distance * .9, { ms: 0 }); P = goal; birth = 1; compose(); }
  });

  // ── Music: the existing mood player, including its volume and off choice ──
  // Wheel gestures can leave Web Audio suspended. Retry on a real activation.
  const sound = $('[data-mood-quick]');
  const on = () => sound.getAttribute('aria-pressed') === 'true';
  let startMusic = true;
  try { startMusic = JSON.parse(localStorage.getItem('cerevik-audio') || 'null')?.on !== false; } catch { /* blocked */ }
  if (startMusic && (window.AudioContext || window.webkitAudioContext)) {
    const events = ['wheel', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'keydown', 'click'];
    const stop = () => events.forEach(type => document.removeEventListener(type, begin, true));
    function begin(e) {
      if (!e.isTrusted) return;
      if (on() || e.target.closest?.('[data-mood],[data-mood-quick]')) return stop();
      if (!root.classList.contains('in-prologue') || e.key?.toLowerCase() === 'm') return stop();
      if (e.type === 'keydown' && !['PageDown', 'ArrowDown', 'Enter', ' '].includes(e.key)) return;
      if (e.type === 'wheel' && (e.deltaY <= 0 || e.ctrlKey)) return;
      if (e.type === 'pointerdown' && e.pointerType === 'touch') return;
      sound.click();
      if (on()) stop();
      else if (e.type === 'wheel') document.removeEventListener('wheel', begin, true);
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
  if (goal > 0) { P = goal; birth = 1; compose(); }
  root.classList.add('studio-ready');
  new ResizeObserver(() => { if (stage.clientWidth !== w || stage.clientHeight !== h) resize(); }).observe(stage);
  const flow = new ResizeObserver(() => { const box = hero.getBoundingClientRect(); heroTop = box.top + scrollY; heroHeight = box.height; distance = distance && heroHeight - h; journey?.measure(); follow(); });
  flow.observe(document.querySelector('main')); flow.observe(document.querySelector('.site-footer'));
  document.fonts?.ready.then(() => { tick = 0; journey?.measure(); follow(); });
})();
