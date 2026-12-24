/* The Web UI/UX Design page: take a page apart, look through it, restyle it. */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {}, d = document;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const apart = $('[data-apart]');
  if (!apart) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, rtl = getComputedStyle(d.documentElement).direction === 'rtl', arabic = d.documentElement.lang === 'ar';
  const say = text => window.CEREVIK_AR?.[text] || text;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const css = new WeakMap();
  function put(el, key, value) { let m = css.get(el); if (!m) css.set(el, m = {}); if (m[key] !== value) { m[key] = value; if (key[0] === '-') el.style.setProperty(key, value); else el.style[key] = value; } }
  const offset = el => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };

  // ── The exploded page ─────────────────────────────────────────────────────
  const stage = $('[data-apart-stage]'), stack = $('[data-stack]'), title = $('[data-apart-title]'), process = $('[data-apart-process]'), hint = $('[data-apart-hint]');
  const layers = Object.fromEntries($$('[data-layer]').map(l => [l.dataset.layer, l])), xray = $('[data-xray]'), sheet = $('[data-blueprint]'), lens = $('[data-lens]'), steps = $$('[data-apart-step]');
  const ORDER = ['base', 'grid', 'wire', 'look', 'type', 'play'];
  // Which layers each step of the process lights up.
  const LIT = [['base', 'grid'], ['base', 'grid', 'wire'], ['base', 'look', 'type'], ['base', 'look', 'type', 'play']];
  let w = 1, h = 1, top = 0, span = 1, W0 = 1200, H0 = 750, nav = 84, tall = false, poses = [];
  function pose(x, y, k, rx, ry, rz, gap) { return { x: rtl ? w - x : x, y, k, rx, ry: rtl ? -ry : ry, rz: rtl ? -rz : rz, gap }; }
  function measure() {
    w = stage.clientWidth; h = calm ? title.offsetHeight : stage.clientHeight; top = offset(apart); span = Math.max(1, apart.offsetHeight - h);
    nav = parseFloat(getComputedStyle(d.documentElement).getPropertyValue('--nav-h')) || 84; tall = w < 901;
    const phone = w < 620; stack.dataset.shape = phone ? 'phone' : 'desktop'; W0 = phone ? 390 : 1200; H0 = phone ? 780 : 750;
    poses = tall ? [
      pose(w * .5, h * (phone ? .255 : .29), Math.min(w * .60 / W0, h * (phone ? .31 : .36) / H0), 12, -26, 5, 30), pose(w * .5, h * .345, Math.min(w * .50 / W0, h * .33 / H0), 58, 0, -40, 104), pose(w * .5, nav + (h - nav) * .455, Math.min(w * .9 / W0, (h - nav - 130) / H0), 0, 0, 0, 1)
    ] : [
      pose(w * .715, h * .53, Math.min(w * .43 / W0, h * .60 / H0), 12, -25, 3.5, 42), pose(w * .665, h * .495, Math.min(w * .39 / W0, h * .52 / H0), 57, 0, -41, 130), pose(w * .5, nav + (h - nav) * .465, Math.min(w * .84 / W0, (h - nav - 104) / H0), 0, 0, 0, 1)
    ];
    blueprint();
  }

  // The blueprint is measured from the page itself, so its numbers are true.
  function blueprint() {
    const page = $('.demo', layers.look), at = el => { let x = 0, y = 0; for (let n = el; n && n !== page; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y, el.offsetWidth, el.offsetHeight]; };
    page.style.position = 'relative';
    const spec = $$('[data-spec]', page).map(el => {
      const [x, y, bw, bh] = at(el), s = getComputedStyle(el), size = Math.round(parseFloat(s.fontSize)), name = say(el.dataset.spec);
      const text = /Label|Headline|Text/.test(el.dataset.spec) ? `${name} ${size}/${Math.round(parseFloat(s.lineHeight) || size * 1.4)}` : /utton|Card|Picture/.test(el.dataset.spec) ? `${name} ${bw} × ${bh}  r ${Math.round(parseFloat(s.borderTopLeftRadius))}` : `${name} ${bh}`;
      return `<div class="xray__box${/Picture/.test(el.dataset.spec) ? ' xray__box--cross' : ''}${y < 30 || /Picture/.test(el.dataset.spec) ? ' xray__box--in' : ''}" style="left:${x}px;top:${y}px;width:${bw}px;height:${bh}px" data-tag="${text}"></div>`;
    });
    // Gaps between the pieces of the text column
    const parts = $$('.demo__copy > *', page).map(at), gaps = parts.slice(1).map((p, i) => { const y = parts[i][1] + parts[i][3], g = p[1] - y; return g > 4 ? `<div class="xray__gap" style="left:${parts[0][0]}px;top:${y}px;width:64px;height:${g}px">${Math.round(g)}</div>` : ''; });
    sheet.innerHTML = spec.join('') + gaps.join('');
    const ink = page.cloneNode(true); ink.removeAttribute('style'); sheet.prepend(ink);
  }

  let y = scrollY, P = 0, seen = false, px = 0, py = 0, tx = 0, ty = 0, over = false, lx = .62, ly = .42, gx = .62, gy = .42, touched = 0, now = null, shown = -1;
  function draw(time, dt = 1) {
    // Three poses: floating beside the headline, pulled apart, and flat.
    const open = ease(.09, .25, P), shut = ease(.77, .91, P), [a, b, c] = poses;
    const val = key => mix(mix(a[key], b[key], open), c[key], shut), free = (1 - open) * (1 - shut), sway = calm ? 0 : 1;
    const breath = Math.sin(time * .7) * sway;
    now = { x: val('x'), y: val('y') + breath * 7 * (1 - shut), k: val('k') };
    put(stack, 'transform', `translate3d(${now.x.toFixed(1)}px,${now.y.toFixed(1)}px,0) scale(${now.k.toFixed(4)}) rotateX(${(val('rx') - py * 9 * (1 - shut) + breath * .8 * (1 - shut)).toFixed(2)}deg) rotateY(${(val('ry') + px * (12 * free + 5 * open * (1 - shut))).toFixed(2)}deg) rotateZ(${(val('rz') + px * 4 * open * (1 - shut)).toFixed(2)}deg)`);
    const n = P < .36 ? 0 : P < .49 ? 1 : P < .62 ? 2 : 3, gap = val('gap');
    ORDER.forEach((id, i) => {
      const el = layers[id], lit = LIT[n].includes(id) ? 1 : 0, final = id === 'base' || id === 'look' || id === 'type' ? 1 : 0, start = id === 'grid' ? .22 : id === 'wire' ? 0 : 1;
      el._lit ??= start; const goal = open > .5 && shut < .1 ? (lit ? 1 : id === 'base' ? 1 : .07) : shut >= .1 ? final : start;
      el._lit += (goal - el._lit) * (calm ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(goal - el._lit) < .004) el._lit = goal;
      put(el, '--lit', el._lit.toFixed(3)); put(el, '--edge', (open * (1 - shut) * (lit ? 1 : .22) + free * .18).toFixed(3));
      put(el, '--name', (ease(.7, 1, open) * (1 - ease(0, .3, shut)) * lit).toFixed(2));
      // New layers drop into place from above.
      const wave = calm ? 0 : Math.sin(time * .9 + i * .8) * 5 * (1 - shut) * (1 - open * .4), drop = (1 - clamp(el._lit * 1.05)) * 40 * open * (1 - shut);
      put(el, 'transform', `translateZ(${(i * gap + wave + drop - (open * (1 - shut)) * 2.4 * gap).toFixed(1)}px)`);
      put(el, 'visibility', shut > .98 && !final ? 'hidden' : 'visible');
    });
    if (n !== shown) { shown = n; steps.forEach((s, i) => { s.classList.toggle('is-on', i === n); s.classList.toggle('is-done', i < n); }); }
    const leave = 1 - ease(.03, .11, P), read = ease(.17, .25, P) * (1 - ease(.76, .82, P)), see = ease(.90, .95, P);
    if (!calm) {
      put(title, 'opacity', leave.toFixed(3)); put(title, 'visibility', leave > .01 ? 'visible' : 'hidden'); put(title, 'transform', `translate3d(0,${(-80 * (1 - leave)).toFixed(1)}px,0)`);
      put(process, 'opacity', read.toFixed(3)); put(process, 'visibility', read > .01 ? 'visible' : 'hidden'); put(process, 'transform', `translate3d(0,${((1 - ease(.17, .25, P)) * 50 - ease(.76, .82, P) * 40).toFixed(1)}px,0)`);
      put(hint, 'opacity', see.toFixed(3));
    }
    // The lens follows the pointer, or wanders to show what it does.
    if (see > 0) {
      if (!over && time - touched > 2.2) { gx = (rtl ? .70 : .30) + (tall ? .34 : .22) * Math.sin(time * .55); gy = .50 + .27 * Math.sin(time * .83 + 1); }
      const near = 1 - Math.exp(-dt * (over ? 14 : 5)); lx += (gx - lx) * near; ly += (gy - ly) * near;
      const r = (tall ? (W0 < 500 ? 92 : 170) : 158) * ease(.90, .96, P);
      put(xray, '--lr', `${r.toFixed(1)}px`); put(sheet, '--lx', `${(lx * W0).toFixed(1)}px`); put(sheet, '--ly', `${(ly * H0).toFixed(1)}px`); put(lens, '--lx', `${(lx * W0).toFixed(1)}px`); put(lens, '--ly', `${(ly * H0).toFixed(1)}px`);
    }
    put(xray, 'opacity', see.toFixed(3)); put(xray, 'visibility', see > .01 ? 'visible' : 'hidden'); put(xray, 'transform', 'translateZ(7px)');
    stage.classList.toggle('is-xray', see > .5);
  }

  let raf = 0, start = performance.now(), last = start, awake = !C.awake; // it stands still until somebody is there, see smooth.js
  function loop(stamp) {
    raf = 0; if (!seen || d.hidden) return;
    const dt = Math.min(.06, Math.max(.001, (stamp - last) / 1000)); last = stamp;
    px += (tx - px) * (1 - Math.exp(-dt * 4.4)); py += (ty - py) * (1 - Math.exp(-dt * 4.4)); draw((stamp - start) / 1000, dt);
    if (!calm && awake) raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf && seen && !d.hidden) raf = requestAnimationFrame(loop); };
  if (!awake) C.awake(() => { awake = true; wake(); });
  function follow() {
    y = C.scroll ? C.scroll.y : scrollY; P = calm ? 0 : clamp((y - top) / span); seen = y < top + span + h && y > top - h;
    d.documentElement.classList.toggle('on-apart', y < top + span + h * .3 && !calm); wake(); panes();
  }
  const aim = e => { const b = stage.getBoundingClientRect(); gx = clamp((e.clientX - b.left - now.x) / now.k / W0 + .5, .02, .98); gy = clamp((e.clientY - b.top - now.y) / now.k / H0 + .5, .02, .98); touched = (performance.now() - start) / 1000; };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  stage.addEventListener('pointermove', e => { if (now && P > .88 && (e.pointerType === 'mouse' || e.buttons)) { over = e.pointerType === 'mouse'; aim(e); } }, { passive: true });
  stage.addEventListener('pointerdown', e => { if (now && P > .88) aim(e); }, { passive: true });
  stage.addEventListener('pointerleave', () => { over = false; });
  $('[data-apart-go]').addEventListener('click', e => { if (calm) return; e.preventDefault(); e.stopPropagation(); const to = top + span * .30; if (C.scroll) C.scroll.to(to, { ms: 1900 }); else scrollTo(0, to); });

  // ── Real websites drift past each other while the page scrolls ─────────────
  const wall = $('[data-panes]'), cols = $$('[data-pane-col]'); let wallTop = 1e9, wallH = 1;
  function panes() { if (!wall || calm) return; const p = (y + h - wallTop) / (h + wallH); if (p < -.1 || p > 1.1) return; cols.forEach(c => put(c, 'transform', `translate3d(0,${((p - .5) * 300 * +c.dataset.paneCol).toFixed(1)}px,0)`)); }

  // ── Playground ────────────────────────────────────────────────────────────
  const lab = $('[data-lab]'), form = $('[data-lab-form]'), device = $('[data-lab-device]'), view = $('[data-lab-view]'), page = $('.demo', device), copy = JSON.parse($('[data-demo-copy]').textContent);
  const FACES = { sans: "var(--font)", serif: "Georgia, 'Times New Roman', serif", mono: "ui-monospace, Menlo, Consolas, monospace" }, SIZES = { desktop: [1200, 750], tablet: [820, 1080], phone: [390, 800] };
  const state = { hue: 168, radius: 18, size: 100, space: 100, face: 'sans', mode: 'dark', lang: 'en', device: 'desktop' };
  function fit() { const [dw, dh] = SIZES[state.device], bw = view.clientWidth - 26, bh = view.clientHeight - 26; put(device, '--fit', Math.min(1, bw / dw, bh / dh).toFixed(4)); }
  // Real contrast, read from the colours the browser actually paints.
  const probe = d.createElement('canvas'); probe.width = probe.height = 1; const pen = probe.getContext('2d', { willReadFrequently: true });
  function light(value) { pen.fillStyle = '#000'; pen.fillStyle = value; pen.fillRect(0, 0, 1, 1); const c = pen.getImageData(0, 0, 1, 1).data; return [0, 1, 2].map(i => { const v = c[i] / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); }
  const ratio = (a, b) => { const [x, y_] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y_ + .05); };
  function check() {
    const button = $('[data-buy]', page), text = $('.demo__text', page), s = getComputedStyle(button), root = getComputedStyle(page);
    const set = (key, value, good) => { const li = $(`[data-check="${key}"]`); $('b', li).textContent = value; li.classList.toggle('is-good', good); li.classList.toggle('is-low', !good); };
    const a = ratio(s.color, s.backgroundColor), b = ratio(getComputedStyle(text).color, root.backgroundColor);
    set('contrast', `${a.toFixed(1)} : 1`, a >= 4.5); set('body', `${b.toFixed(1)} : 1`, b >= 4.5); set('touch', `${button.offsetHeight} px`, button.offsetHeight >= 44);
  }
  let checking = 0;
  function apply() {
    page.style.setProperty('--hue', state.hue); page.style.setProperty('--radius-d', `${state.radius}px`); page.style.setProperty('--size', state.size / 100); page.style.setProperty('--space', state.space / 100); page.style.setProperty('--face', FACES[state.face]);
    page.dataset.mode = state.mode; if (device.dataset.device !== state.device) device.dataset.device = state.device;
    if (page.lang !== state.lang) { page.lang = state.lang; page.dir = state.lang === 'ar' ? 'rtl' : 'ltr'; $$('[data-t]', page).forEach(el => { el.textContent = copy[state.lang][el.dataset.t]; }); }
    $$('[data-dial]', form).forEach(i => { i.style.setProperty('--at', `${(i.value - i.min) / (i.max - i.min) * 100}%`); $(`[data-out="${i.dataset.dial}"]`, form).textContent = i.value + i.dataset.unit; });
    const go = $('[data-style-link]'); go.href = `${go.href.split('#')[0]}#interest=web-ui-ux-design&style=${[state.hue, state.radius, state.size, state.space, state.face, state.mode].join('.')}`;
    fit(); clearTimeout(checking); checking = setTimeout(check, 460);
  }
  form.addEventListener('input', e => { const i = e.target; if (i.dataset.dial) state[i.dataset.dial] = +i.value; else if (i.dataset.pick) state[i.dataset.pick] = i.value; apply(); });
  form.addEventListener('submit', e => e.preventDefault());
  $('[data-shuffle]').addEventListener('click', () => {
    const roll = (a, b) => Math.round(a + Math.random() * (b - a)), one = list => list[Math.floor(Math.random() * list.length)];
    const from = { ...state }, to = { hue: (state.hue + roll(60, 300)) % 360, radius: roll(0, 32), size: roll(92, 110), space: roll(84, 118) };
    Object.assign(state, { face: one(['sans', 'sans', 'serif', 'mono']), mode: one(['dark', 'dark', 'light']) });
    $$('[data-pick]', form).forEach(i => { i.checked = state[i.dataset.pick] === i.value; });
    const began = performance.now(), run = stamp => { const t = calm ? 1 : clamp((stamp - began) / 900), k = 1 - (1 - t) ** 3; for (const key in to) { state[key] = Math.round(mix(from[key], to[key], k)); $(`[data-dial="${key}"]`, form).value = state[key]; } apply(); if (t < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
  });
  $('[data-buy]', page).addEventListener('click', () => { const b = $('[data-bag]', page); b.textContent = +b.textContent + 1; b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); });
  $('[data-listen]', page).addEventListener('click', () => page.classList.toggle('is-listening'));
  $('[data-tokens]').addEventListener('click', async () => {
    const s = getComputedStyle(page), hex = v => { pen.fillStyle = v; pen.fillRect(0, 0, 1, 1); return '#' + [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map(n => n.toString(16).padStart(2, '0')).join(''); };
    const text = `:root {\n  --background: ${hex(s.backgroundColor)};\n  --text: ${hex(s.color)};\n  --accent: ${hex(getComputedStyle($('[data-buy]', page)).backgroundColor)};\n  --accent-text: ${hex(getComputedStyle($('[data-buy]', page)).color)};\n  --radius: ${state.radius}px;\n  --text-scale: ${state.size / 100};\n  --space-scale: ${state.space / 100};\n  --font: ${state.face === 'sans' ? "'Open Sans', sans-serif" : FACES[state.face]};\n}\n`;
    try { await navigator.clipboard.writeText(text); C.toast?.(say('Design tokens copied')); } catch { C.toast?.(say('Copying is blocked in this browser')); }
  });
  if (arabic) { state.lang = 'ar'; $$('[data-pick="lang"]', form).forEach(i => { i.checked = i.value === 'ar'; }); }

  // ── Small moments ─────────────────────────────────────────────────────────
  const hold = $('[data-hold]');
  if (hold) {
    const ring = $('[data-hold-ring]', hold); let v = 0, down = false, at = 0, frame = 0;
    const run = t => { const dt = Math.min(.05, (t - at) / 1000); at = t; v = clamp(v + (down ? dt / 1.05 : -dt / .45)); ring.style.strokeDashoffset = 100 - v * 100; if (v === 1 && !hold.classList.contains('is-done')) { hold.classList.add('is-done'); navigator.vibrate?.(18); down = false; setTimeout(() => { hold.classList.remove('is-done'); v = .999; at = performance.now(); frame = requestAnimationFrame(run); }, 1500); frame = 0; return; } frame = (down && v < 1) || (!down && v > 0) ? requestAnimationFrame(run) : 0; };
    const press = on => { if (hold.classList.contains('is-done')) return; down = on; at = performance.now(); if (!frame) frame = requestAnimationFrame(run); };
    hold.addEventListener('pointerdown', e => { hold.setPointerCapture(e.pointerId); press(true); }); ['pointerup', 'pointercancel', 'blur'].forEach(n => hold.addEventListener(n, () => press(false)));
    hold.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(true); } }); hold.addEventListener('keyup', () => press(false)); hold.addEventListener('contextmenu', e => e.preventDefault());
  }
  $('[data-sky]')?.addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true')); });

  const string = $('[data-string]');
  if (string) {
    const input = $('[data-string-input]', string), line = $('[data-string-line]', string), back = $('[data-string-back]', string), out = $('[data-string-out]', string); let bend = 0, speed = 0, pull = 0, held = false, x = 150, goal = 150, frame = 0;
    const paint = () => { const yy = 70 + bend; back.setAttribute('d', `M10 70C${x * .55 + 4} 70 ${x * .72} ${yy} ${x} ${yy}S${x + (290 - x) * .45} 70 290 70`); line.setAttribute('d', `M10 70C${x * .55 + 4} 70 ${x * .72} ${yy} ${x} ${yy}`); const k = string.clientWidth / 300; out.style.transform = `translate(${(x * k).toFixed(1)}px,${(yy * string.clientHeight / 140).toFixed(1)}px)`; };
    const run = () => { x += (goal - x) * .35; const to = held ? pull : 0; speed += (to - bend) * (held ? .30 : .20); speed *= held ? .55 : .86; bend += speed; paint(); frame = held || Math.abs(speed) > .05 || Math.abs(bend - to) > .1 || Math.abs(goal - x) > .1 ? requestAnimationFrame(run) : 0; };
    const go = () => { goal = 20 + input.value * 2.6; out.textContent = input.value; if (!frame) frame = requestAnimationFrame(run); };
    input.addEventListener('input', () => { if (!held) speed += 5; go(); }); input.addEventListener('pointerdown', () => { held = true; go(); });
    addEventListener('pointermove', e => { if (!held) return; const b = string.getBoundingClientRect(); pull = clamp((e.clientY - b.top - b.height / 2) * .8, -58, 58); }, { passive: true }); addEventListener('pointerup', () => { if (held) { held = false; go(); } }); addEventListener('pointercancel', () => { held = false; });
    go(); addEventListener('resize', go);
  }

  const slide = $('[data-slide]');
  if (slide) {
    const knob = $('[data-slide-knob]', slide), text = $('[data-slide-text]', slide); let from = 0, x = 0, on = false; const far = () => slide.clientWidth - 70;
    const set = v => { x = clamp(v, 0, far()); slide.style.setProperty('--x', `${x}px`); text.style.opacity = slide.classList.contains('is-paid') ? 1 : 1 - x / far() * 1.4; };
    const paid = () => { slide.classList.add('is-back', 'is-paid'); set(far()); text.textContent = say('Paid'); navigator.vibrate?.(18); setTimeout(() => { slide.classList.remove('is-paid'); text.textContent = say('Slide to pay'); set(0); }, 1900); };
    knob.addEventListener('pointerdown', e => { if (slide.classList.contains('is-paid')) return; on = true; from = e.clientX - x; knob.setPointerCapture(e.pointerId); slide.classList.remove('is-back'); });
    knob.addEventListener('pointermove', e => { if (on) set(e.clientX - from); }); const end = () => { if (!on) return; on = false; slide.classList.add('is-back'); if (x > far() * .86) paid(); else set(0); }; knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end);
    knob.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!slide.classList.contains('is-paid')) paid(); } });
  }

  const thanks = $('[data-thanks]');
  thanks?.addEventListener('click', () => {
    const n = $('[data-thanks-count]', thanks); n.textContent = +n.textContent + 1; thanks.classList.add('is-on'); if (calm) return;
    for (let i = 0; i < 12; i++) { const p = d.createElement('i'), a = Math.random() * 6.283, r = 60 + Math.random() * 70; p.style.cssText = `--dx:${(Math.cos(a) * r).toFixed()}px;--dy:${(Math.sin(a) * r - 30).toFixed()}px;--dr:${(Math.random() * 540 - 270).toFixed()}deg;--c:${['#99EFD6', '#51D9B8', '#05916F', '#ff8fa0'][i % 4]}`; thanks.append(p); setTimeout(() => p.remove(), 960); }
  });

  const stretch = $('[data-stretch]');
  if (stretch) {
    const tabs = $$('button', stretch), pill = $('i', stretch); let l = 72, r = 138, tl = 72, tr = 138, frame = 0;
    // The two ends of the pill move at different speeds, so it stretches.
    const run = () => { const right = tr > r + .2 || tl > l + .2; l += (tl - l) * (right ? .13 : .30); r += (tr - r) * (right ? .30 : .13); pill.style.left = `${l.toFixed(1)}px`; pill.style.width = `${(r - l).toFixed(1)}px`; frame = Math.abs(tl - l) + Math.abs(tr - r) > .3 ? requestAnimationFrame(run) : 0; };
    const choose = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-checked', String(k === i)); t.tabIndex = k === i ? 0 : -1; }); tl = tabs[i].offsetLeft; tr = tl + tabs[i].offsetWidth; if (focus) tabs[i].focus(); if (calm) { l = tl; r = tr; } if (!frame) frame = requestAnimationFrame(run); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => choose(i)); t.addEventListener('keydown', e => { const s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (s) { e.preventDefault(); choose((i + s + tabs.length) % tabs.length, true); } }); });
  }

  function layout() { measure(); if (wall) { wallTop = offset(wall); wallH = wall.offsetHeight; } fit(); follow(); if (calm) draw(0); }
  let queued = 0; new ResizeObserver(() => { cancelAnimationFrame(queued); queued = requestAnimationFrame(layout); }).observe(d.body); new ResizeObserver(fit).observe(view);
  measure(); if (w < 620) { state.device = 'phone'; $$('[data-pick="device"]', form).forEach(i => { i.checked = i.value === 'phone'; }); }
  apply(); layout(); d.fonts?.ready.then(layout); d.addEventListener('visibilitychange', wake);
  if (C.scroll) C.scroll.on(follow); else addEventListener('scroll', follow, { passive: true });
})();
