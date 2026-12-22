/* The AI Video page: direct a shot, develop it, browse the films.
   The picture comes from shot.js. Without WebGL2 the page uses still frames
   of the same scenes, so every control keeps working. */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {}, d = document;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const set = $('[data-set]');
  if (!set) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const say = text => window.CEREVIK_AR?.[text] || text;

  const stage = $('[data-set-stage]'), desk = $('[data-desk]'), title = $('[data-set-title]'), monitor = $('[data-monitor]'), gate = $('[data-gate]'), shade = $('[data-shade]');
  const stillBox = $('[data-still]'), prompt = $('[data-prompt]'), send = $('[data-send]');
  const room2 = $('[data-develop]'), stage2 = $('[data-develop-stage]'), monitor2 = $('[data-develop-monitor]'), still2 = $('[data-develop-still]'), words = $('[data-words]');
  const steps = $$('[data-develop-step]'), bar2 = $('[data-develop-bar]');
  const RATIO = { '16x9': 16 / 9, '9x16': 9 / 16, '1x1': 1 }, KEYS = ['world', 'light', 'lens', 'move', 'format'];
  const inputs = $$('input[type="radio"]', desk);
  const choice = {}; inputs.forEach(i => { if (i.checked) choice[i.name.slice(5)] = i.value; });
  const lineOf = key => $(`input[name="shot-${key}"][value="${choice[key]}"]`, desk);

  // ── Camera ────────────────────────────────────────────────────────────────
  let canvas = $('[data-film]');
  let film = calm ? null : C.shot?.(canvas, { shot: { world: choice.world, light: choice.light, lens: choice.lens, move: choice.move } });
  if (!film) canvas.hidden = true;
  let light = [.0039, .0353, .0314];
  const paper = () => { const c = getComputedStyle(set).backgroundColor.match(/[\d.]+/g); if (c) light = c.slice(0, 3).map(v => v / 255); };

  // ── Layout, measured once per size ────────────────────────────────────────
  let w = 1, h = 1, top = 0, span = 1, top2 = 1e9, span2 = 1, area = [0, 0, 1, 1], area2 = [0, 0, 1, 1];
  const offset = el => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  const inside = (el, host) => { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return [a.left - b.left, a.top - b.top, a.width, a.height]; };
  function measure() {
    w = stage.clientWidth; h = stage.clientHeight;
    top = offset(set); span = Math.max(1, set.offsetHeight - h);
    area = inside(monitor, stage);
    if (room2) { top2 = offset(room2); span2 = Math.max(1, room2.offsetHeight - stage2.clientHeight); area2 = inside(monitor2, stage2); }
    film?.resize(w, h, Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (w * h))));
    paper(); draw = true;
  }
  const fit = ([x, y, aw, ah], ratio) => { const fw = Math.min(aw, ah * ratio), fh = fw / ratio; return [x + (aw - fw) / 2, y + (ah - fh) / 2, fw, fh]; };

  // ── The shot ──────────────────────────────────────────────────────────────
  let resolve = film ? .25 : 1, goal = 1, floor = 0, pending = null, take = 1, ratio = RATIO[choice.format], began = 0, typed = 0;
  const stepNow = () => Math.round(resolve * 28);
  function sentence() { return KEYS.map(k => lineOf(k).dataset.line).join(' '); }
  function write(fresh) {
    // The prompt types itself, starting where the new wording begins.
    const text = sentence(), old = prompt.textContent; clearInterval(typed);
    words.textContent = text;
    if (calm || !old || !fresh) { prompt.textContent = text; return; }
    let i = 0; while (i < old.length && old[i] === text[i]) i++;
    prompt.textContent = text.slice(0, i); prompt.classList.add('is-typing');
    typed = setInterval(() => { i += 2; prompt.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(typed); prompt.classList.remove('is-typing'); } }, 16);
  }
  function address() {
    const url = new URL(send.href); url.searchParams.set('shot', KEYS.map(k => choice[k]).join('.')); send.href = url.href;
  }
  function stills() {
    const src = `${choice.world}-${choice.light}`;
    [stillBox, still2].forEach(box => { const img = box && $('img', box); if (img) { const next = img.getAttribute('src').replace(/[a-z]+-[a-z]+(\.webp(?:\?.*)?)$/, `${src}$1`); if (img.getAttribute('src') !== next) img.src = next; } });
    $$('[data-thumb]', desk).forEach(img => { img.src = img.getAttribute('src').replace(/[a-z]+-[a-z]+-sm(\.webp(?:\?.*)?)$/, `${img.dataset.thumb}-${choice.light}-sm$1`); });
  }
  function direct(key, value) {
    if (choice[key] === value) return;
    choice[key] = value; take++;
    $('[data-gate-take]').textContent = String(take).padStart(2, '0');
    $('[data-gate-lens]').textContent = $('b', lineOf('lens').parentNode).textContent;
    write(true); address(); stills();
    if (key === 'format') { goal = 1; if (!film) place(); draw = true; return; }
    // A new world starts from pure noise. Smaller changes keep the composition.
    floor = key === 'world' ? 0 : .34; goal = floor; pending = true; draw = true;
  }
  desk.addEventListener('change', e => { const i = e.target; if (i.name?.startsWith('shot-')) direct(i.name.slice(5), i.value); });
  desk.addEventListener('submit', e => e.preventDefault());
  $('[data-surprise]').addEventListener('click', () => {
    KEYS.slice(0, 4).forEach(key => {
      const all = inputs.filter(i => i.name === 'shot-' + key), others = all.filter(i => i.value !== choice[key]);
      const pick = (key === 'world' || key === 'light' ? others : all)[Math.floor(Math.random() * (key === 'world' || key === 'light' ? others.length : all.length))];
      pick.checked = true; direct(key, pick.value);
    });
    floor = goal = 0;
  });
  $$('[data-tab]').forEach(tab => tab.addEventListener('click', () => {
    $$('[data-tab]').forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
    $$('[data-group]').forEach(g => g.classList.toggle('is-on', g.dataset.group === tab.dataset.tab));
  }));
  const glide = y => C.scroll ? C.scroll.to(y, { ms: 1500 }) : scrollTo(0, y);
  $('[data-direct]').addEventListener('click', e => { if (calm) return; e.preventDefault(); e.stopPropagation(); glide(top + span * .82); });

  // ── Scroll ────────────────────────────────────────────────────────────────
  let y = scrollY, P = 0, Q = 0, seen = false, seen2 = false, draw = true, px = 0, py = 0, tx = 0, ty = 0, near2 = false;
  const css = new WeakMap();
  function put(el, key, value) { let m = css.get(el); if (!m) css.set(el, m = {}); if (m[key] !== value) { m[key] = value; el.style[key] = value; } }
  function follow() {
    y = C.scroll ? C.scroll.y : scrollY;
    P = clamp((y - top) / span); Q = clamp((y - top2) / span2);
    seen = y < top + span + h && y > top - h; seen2 = y > top2 - h && y < top2 + span2 + h;
    const host = seen2 && !(seen && y < top + span) ? stage2 : stage;
    if (film && canvas.parentNode !== host) { host.insertBefore(canvas, host.firstElementChild.nextSibling); near2 = host === stage2; } else near2 = host === stage2;
    d.documentElement.classList.toggle('on-set', y < top + span + h * .4 || (y > top2 - h * .3 && y < top2 + span2 + h * .3));
    draw = true; wake();
  }
  // Where the picture sits right now, and the page elements around it.
  let rect = [0, 0, 1, 1], e = 0;
  function place() {
    e = calm ? 1 : ease(.10, .62, P);
    const full = [0, 0, w, h], to = fit(area, ratio);
    rect = full.map((v, i) => mix(v, to[i], e));
    const leave = 1 - ease(.02, .26, P), desk_ = calm ? 1 : ease(.52, .74, P);
    put(title, 'opacity', (calm ? 1 : leave).toFixed(3)); put(title, 'visibility', calm || leave > .01 ? 'visible' : 'hidden'); if (!calm) put(title, 'transform', `translate3d(0,${(-90 * (1 - leave)).toFixed(1)}px,0)`);
    put(desk, 'opacity', desk_.toFixed(3)); put(desk, 'visibility', desk_ > .01 ? 'visible' : 'hidden');
    put(shade, 'opacity', (calm ? 1 : leave).toFixed(3));
    const inset = mix(26, 0, e), pad = mix(h > w ? 78 : 92, 0, e);
    put(gate, 'transform', `translate3d(${(rect[0] + inset).toFixed(1)}px,${(rect[1] + pad).toFixed(1)}px,0)`);
    put(gate, 'opacity', '1'); gate.style.setProperty('--near', ease(.35, .8, e).toFixed(2));
    put(gate, 'width', `${(rect[2] - 2 * inset).toFixed(1)}px`); put(gate, 'height', `${(rect[3] - pad - inset).toFixed(1)}px`);
    if (!film) { const s = stillBox.style; s.right = 'auto'; s.left = rect[0] + 'px'; s.top = rect[1] + 'px'; s.width = rect[2] + 'px'; s.height = rect[3] + 'px'; s.borderRadius = 18 * e + 'px'; }
  }

  // The same frame again further down: words, sketch, noise, raw, graded.
  const scrub = q => q < .2 ? { look: 1, wipe: 0, wipeTo: 1 } : q < .32 ? { look: 1, wipe: (q - .2) / .12, wipeTo: 2 } : q < .42 ? { look: 2, wipe: 0, wipeTo: 2 }
    : q < .52 ? { look: 2, wipe: (q - .42) / .10, wipeTo: .4, resolve: 0 } : q < .74 ? { look: .4, wipe: 0, wipeTo: .4, resolve: clamp((q - .52) / .20) } : q < .78 ? { look: 4, wipe: 0, wipeTo: 4 } : { look: 4, wipe: clamp((q - .78) / .14), wipeTo: 5 };
  let stepShown = -1;
  function place2() {
    const n = Q < .26 ? 0 : Q < .47 ? 1 : Q < .85 ? 2 : 3;
    if (n !== stepShown) { stepShown = n; steps.forEach((s, i) => { s.classList.toggle('is-on', i === n); s.classList.toggle('is-done', i < n); }); }
    put(bar2, 'transform', `scaleX(${Q.toFixed(4)})`);
    put(words, 'opacity', (1 - ease(.2, .28, Q)).toFixed(3));
    if (!film) {
      const f = fit(area2, ratio), s = still2.style, q = scrub(calm ? 1 : Q); s.right = 'auto'; s.left = f[0] + 'px'; s.top = f[1] + 'px'; s.width = f[2] + 'px'; s.height = f[3] + 'px'; s.borderRadius = '18px';
      const mode = q.wipe > .5 ? q.wipeTo : q.look, img = $('img', still2);
      put(img, 'filter', mode === 1 ? 'brightness(.04)' : mode === 2 ? 'grayscale(1) contrast(2.4) brightness(.55)' : mode < 1 ? `blur(${(26 * (1 - (q.resolve || 0))).toFixed(1)}px) saturate(1.6)` : mode === 4 ? 'saturate(.42) contrast(.68) brightness(1.18)' : 'none');
    }
  }

  // Beside the headline the subject stands in the free part of the frame.
  const rtl = getComputedStyle(d.documentElement).direction === 'rtl', NARROW = { wide: 1, normal: .52, close: .30 };
  function head() { const k = (1 - e) * NARROW[choice.lens]; return w > h * 1.05 ? { pan: -.18 * k * (rtl ? -1 : 1), tilt: .02 * k } : { pan: 0, tilt: -.33 * k }; }

  // ── Frame loop ────────────────────────────────────────────────────────────
  let raf = 0, last = 0, clock = 7.4, plateAt = 0, slow = 0, counted = 0, settle = 1, started = false, warmAt = 0;
  const pad = n => String(Math.floor(n)).padStart(2, '0');
  const code = $('[data-timecode]'), stepText = $('[data-gate-step]'); let codeShown = '';
  function wake() { if (!raf && film && (seen || seen2) && !d.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!film) { if (seen) place(); if (seen2) place2(); } }
  function fallBack() { film = null; canvas.hidden = true; set.classList.remove('is-live'); stage2?.classList.remove('is-live'); set.classList.add('is-still'); place(); place2(); resolve = 1; stepText.textContent = ''; }
  function loop(stamp) {
    raf = 0;
    if (!film || d.hidden || !(seen || seen2)) return;
    if (d.querySelector('dialog[open]')) { raf = requestAnimationFrame(loop); last = stamp; return; }
    const dt = Math.min(.05, Math.max(.001, (stamp - last) / 1000)); last = stamp; clock += dt;
    if (started && (settle -= dt) < 0) { slow += dt; if (++counted >= 40) { const pace = slow / counted; slow = counted = 0; settle = .5; if (pace > .024 && !film.ease() && pace > .05) return fallBack(); } }
    // Noise goes up quickly, then the picture resolves in visible steps.
    if (resolve > goal) { resolve = Math.max(goal, resolve - dt * 4.6); if (resolve <= goal && pending) { pending = null; film.set({ world: choice.world, light: choice.light, lens: choice.lens, move: choice.move }); film.reseed(1 + Math.random() * 9); } }
    else if (!pending && film.ready) { goal = 1; resolve = Math.min(1, resolve + dt * (resolve < .55 ? .52 : .74)); }
    ratio += (RATIO[choice.format] - ratio) * (1 - Math.exp(-dt * 7)); if (Math.abs(RATIO[choice.format] - ratio) < .002) ratio = RATIO[choice.format];
    px += (tx - px) * Math.min(1, dt * 3); py += (ty - py) * Math.min(1, dt * 3);
    const hold = started && resolve >= 1 && stamp - plateAt < 30; if (!hold) plateAt = stamp;
    const base = { t: clock, px, py, page: light, resolve, step: stepNow(), hold };
    let ok;
    if (!near2) {
      place();
      ok = film.frame({ ...base, rect, round: 18 * e, spill: ease(.3, .9, e), look: 0, bufferAspect: e < .5 ? w / h : RATIO[choice.format], phase: P * 1.4, ...head() });
      const t = clock - 7.4, now = `${pad(t / 3600)}:${pad(t / 60 % 60)}:${pad(t % 60)}:${pad(t * 24 % 24)}`; if (now !== codeShown) code.textContent = codeShown = now;
      const s = resolve < 1 ? `${say('Denoising')} ${pad(stepNow())}/28` : ''; if (stepText.textContent !== s) stepText.textContent = s;
    } else {
      place2(); const q = scrub(Q);
      ok = film.frame({ ...base, rect: fit(area2, ratio), round: 18, spill: ease(.2, .5, Q), ...q, resolve: q.resolve ?? 1, step: Math.round((q.resolve ?? 1) * 28), bufferAspect: RATIO[choice.format], phase: 1.4 });
    }
    if (ok && !started) { started = true; set.classList.add('is-live'); stage2?.classList.add('is-live'); settle = 1.4; began = stamp; }
    if (started && resolve >= 1 && stamp - began > 1600 && stamp - warmAt > 1400) { warmAt = stamp; if (!film.warm()) warmAt = Infinity; }
    raf = requestAnimationFrame(loop);
  }

  addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse') return; tx = ev.clientX / innerWidth * 2 - 1; ty = -(ev.clientY / innerHeight * 2 - 1); }, { passive: true });
  d.addEventListener('visibilitychange', wake); d.addEventListener('cerevik:theme', () => { paper(); draw = true; });
  if (C.scroll) C.scroll.on(follow); else addEventListener('scroll', follow, { passive: true });
  let queued = 0; new ResizeObserver(() => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => { measure(); follow(); if (!film) { place(); place2(); } }); }).observe(d.body);
  measure(); write(false); address(); follow(); if (!film) { place(); place2(); set.classList.add('is-still'); stage2?.classList.add('is-still'); }

  // ── Screening room: a curved wall of posters ──────────────────────────────
  const room = $('[data-room]');
  if (room) {
    const track = $('[data-room-track]', room), items = $$('[data-room-item]', track), name = $('[data-room-title]'), count = $('[data-room-count]'), glow = $('[data-room-glow]');
    let centres = [], unit = 1, middle = 0, active = -1, frame = 0;
    const layout = () => { unit = items[0].offsetWidth; middle = track.clientWidth / 2; centres = items.map(i => i.offsetLeft + i.offsetWidth / 2); bend(); };
    function bend() {
      frame = 0; const x = track.scrollLeft; let best = 0, gap = 1e9;
      items.forEach((item, i) => {
        const o = (centres[i] - x - middle) / unit, a = Math.abs(o); if (a < gap) { gap = a; best = i; }
        const t = clamp(o, -4, 4), side = Math.sign(o), pull = Math.min(1, a);
        if (!calm) item.style.transform = `perspective(1500px) translate3d(${(-t * unit * .16 - side * pull * unit * .02).toFixed(1)}px,0,${(-Math.pow(Math.min(a, 4), 1.25) * unit * .34).toFixed(1)}px) rotateY(${(-clamp(t * 26, -52, 52)).toFixed(2)}deg)`;
        item.style.setProperty('--dim', clamp(1 - a * .24, .22, 1).toFixed(3)); item.style.zIndex = 50 - Math.round(a * 4);
      });
      if (best !== active) {
        active = best; items.forEach((i, k) => i.classList.toggle('is-active', k === best));
        const button = $('button', items[best]); name.textContent = button.dataset.filmTitle; count.textContent = best + 1;
        glow.style.backgroundImage = `url("${$('img', button).src}")`;
      }
    }
    const go = i => { const to = centres[clamp(i, 0, items.length - 1)] - middle; track.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' }); };
    track.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(bend); }, { passive: true });
    $('[data-room-prev]').addEventListener('click', () => go(active - 1)); $('[data-room-next]').addEventListener('click', () => go(active + 1));
    track.addEventListener('focusin', ev => { const i = items.indexOf(ev.target.closest('[data-room-item]')); if (i >= 0 && ev.target.matches(':focus-visible')) go(i); });
    // Mouse: drag to turn the wall. A side poster comes to the front first.
    let down = null;
    track.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse' && !ev.button) { down = { x: ev.clientX, left: track.scrollLeft, moved: false, v: 0, last: ev.clientX }; } });
    addEventListener('pointermove', ev => { if (!down) return; const dx = ev.clientX - down.x; if (Math.abs(dx) > 5) { down.moved = true; track.classList.add('is-dragging'); } down.v = ev.clientX - down.last; down.last = ev.clientX; track.scrollLeft = down.left - dx * 1.2; });
    let blocked = false;
    addEventListener('pointerup', () => { if (!down) return; const was = down; down = null; if (was.moved) { blocked = true; setTimeout(() => { blocked = false; }, 60); const to = track.scrollLeft - was.v * 9; let best = 0; centres.forEach((c, i) => { if (Math.abs(c - middle - to) < Math.abs(centres[best] - middle - to)) best = i; }); go(best); setTimeout(() => track.classList.remove('is-dragging'), 420); } });
    track.addEventListener('dragstart', ev => ev.preventDefault());
    track.addEventListener('click', ev => {
      const item = ev.target.closest('[data-room-item]'); if (!item || !ev.detail) return;
      const i = items.indexOf(item); if (blocked || i !== active) { ev.stopPropagation(); ev.preventDefault(); if (!blocked) go(i); }
    }, true);
    new ResizeObserver(layout).observe(track); layout();
    // Open on the third film so the wall already curves both ways.
    requestAnimationFrame(() => { layout(); track.scrollLeft = centres[2] - middle; bend(); });
  }

  // ── Film wall ─────────────────────────────────────────────────────────────
  const wall = $('[data-wall]');
  if (wall) {
    const films = $$('.wall__item', wall), more = $('[data-wall-more]'), pattern = ['a', 'b', 'c', 'c', 'c', 'b', 'a', 'c', 'c', 'c']; let kind = 'all', open = false;
    const arrange = () => {
      const show = films.filter(f => (kind === 'all' || f.dataset.kind === kind) && (open || kind !== 'all' || !f.classList.contains('is-later')));
      films.forEach(f => { f.hidden = !show.includes(f); });
      show.forEach((f, i) => { f.dataset.size = pattern[i % 10]; });
      const rest = show.length % 5; if (rest === 1) show[show.length - 1].dataset.size = 'w'; if (rest === 3 || rest === 4) show.slice(-(rest - 2)).forEach(f => { f.dataset.size = rest === 3 ? 'w' : 'h'; });
      more.hidden = open || kind !== 'all';
    };
    $$('[data-kind]', $('[data-wall-filters]')).forEach(b => b.addEventListener('click', () => {
      kind = b.dataset.kind; $$('[data-kind]', b.parentNode).forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      arrange(); films.forEach(f => { if (!f.hidden) develop(f, .2); });
    }));
    more.addEventListener('click', () => { open = true; arrange(); films.filter(f => f.classList.contains('is-later')).forEach(f => develop(f, 0)); });
    arrange();
  }

  // Covers develop out of noise once, and again for a moment under the pointer.
  const N = 128, M = 72, grain = new Float32Array(N * M * 3); for (let i = 0; i < grain.length; i++) grain[i] = Math.random() - .5;
  const small = d.createElement('canvas'), sp = small.getContext('2d', { willReadFrequently: true });
  function develop(card, from = 0) {
    const img = $('img', card);
    if (calm || !sp || card._busy || !img.complete || !img.naturalWidth) return;
    card._busy = true; let cover = card._cover;
    if (!cover) { cover = card._cover = d.createElement('canvas'); cover.width = N; cover.height = M; cover.className = 'noise'; cover.setAttribute('aria-hidden', 'true'); img.after(cover); }
    const pen = cover.getContext('2d'), out = pen.createImageData(N, M), ir = img.naturalWidth / img.naturalHeight, cr = card.clientWidth / Math.max(1, card.clientHeight);
    const sw = ir > cr ? img.naturalHeight * cr : img.naturalWidth, sh = ir > cr ? img.naturalHeight : img.naturalWidth / cr, sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
    const total = Math.round(16 * (1 - from)); let n = 0, tick = 0; cover.style.opacity = 1;
    const draw_ = () => {
      if (tick++ % 3) return requestAnimationFrame(draw_);
      const k = from + (1 - from) * n / total, a = k * k * (3 - 2 * k), low = Math.max(3, Math.round(N * Math.pow(2, -6 * (1 - Math.min(1, k * 1.15)))));
      small.width = low; small.height = Math.max(2, Math.round(low * M / N)); sp.imageSmoothingQuality = 'high'; sp.drawImage(img, sx, sy, sw, sh, 0, 0, small.width, small.height);
      pen.imageSmoothingEnabled = true; pen.drawImage(small, 0, 0, small.width, small.height, 0, 0, N, M);
      let px_; try { px_ = pen.getImageData(0, 0, N, M).data; } catch { cover.style.opacity = 0; card._busy = false; return; }
      const shift = Math.floor(Math.random() * N * M) * 3, s = 1 - a;
      for (let i = 0, j = 0; i < px_.length; i += 4, j += 3) { const q = (j + shift) % grain.length, m = (grain[q] + grain[q + 1] + grain[q + 2]) / 3; for (let c = 0; c < 3; c++) out.data[i + c] = px_[i + c] * (1 - s * .75) + s * (24 + 210 * (m * .5 + grain[q + c] * .5)); out.data[i + 3] = 255; }
      pen.putImageData(out, 0, 0);
      if (n++ < total) requestAnimationFrame(draw_); else { cover.style.opacity = 0; setTimeout(() => { card._busy = false; }, 350); }
    };
    draw_();
  }
  const covers = $$('[data-develop-cover]');
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(en => { if (!en.isIntersecting) return; io.unobserve(en.target); const img = $('img', en.target); const run = () => develop(en.target); if (img.complete) run(); else img.addEventListener('load', run, { once: true }); }), { threshold: .25 });
    covers.forEach(c => { io.observe(c); c.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') develop(c, .55); }); });
  }
})();
