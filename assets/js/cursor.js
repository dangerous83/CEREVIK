/* The pointer of the whole site: the small light with its trail from the opening of the homepage.
   The numbers are those of wand() in field.js and POINT_F in stage-gl.js, so both lights look the same. Change them together.
   While the opening draws its own light, this one steps back. Nothing is made before a mouse moves, and drawing stops when
   the light rests. The arrow leaves only once the light is on the screen (.has-pointer-light in main.css). */
(() => {
  'use strict';
  const d = document, root = d.documentElement, canvas = d.createElement('canvas'), pen = canvas.getContext('2d');
  if (!pen || !canvas.showPopover || matchMedia('(forced-colors: active)').matches) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), { min, max, floor, hypot, PI } = Math, mix = (a, b, t) => a + (b - a) * t;
  const TRAIL = 96, HUES = 8, FIELDS = 'textarea, [contenteditable=""], [contenteditable="true"], input:not([type="range"], [type="checkbox"], [type="radio"], [type="button"], [type="submit"], [type="file"], [type="color"])';
  const PRESS = 'a, button, label, select, summary, input, [role="button"], [data-rail], [data-tilt]';

  // ── The marks: soft round points in the colours of the opening ────────────
  const DEEP = [5, 140, 107], MINT = [82, 242, 194], WHITE = [237, 255, 247], blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const night = hue => hue < .5 ? blend(DEEP, MINT, hue * 2) : blend(MINT, WHITE, hue * 2 - 1), day = hue => blend([5, 158, 122], [0, 69, 56], hue);
  const glow = s => s ** 3, point = s => { const t = min(1, s / .75); return t * t * (3 - 2 * t); };
  function mark(colour, fall, size) {
    const c = d.createElement('canvas'), p = c.getContext('2d'), g = p.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    c.width = c.height = size;
    for (let i = 0; i <= 24; i++) g.addColorStop(i / 24, `rgba(${colour.map(Math.round)},${fall(1 - i / 24).toFixed(4)})`);
    p.fillStyle = g; p.fillRect(0, 0, size, size); return c;
  }
  const set = tone => ({ wide: mark(tone(.42), glow, 208), near: mark(tone(.72), glow, 96), core: mark(tone(1), point, 32), trail: Array.from({ length: HUES }, (_, i) => mark(tone(mix(.35, .95, i / (HUES - 1))), point, 16)) });
  let dark = null, bright = null, shade = null, seed = null;

  // ── State ─────────────────────────────────────────────────────────────────
  let x = 0, y = 0, under = null, inside = false, field = false, wanted = 0, down = false, ground = 0, paper = 0, hot = 0, power = 0;
  let w = 0, h = 0, raf = 0, last = 0, rest = 0, read = 0, layer = null, slow = 0, frames = 0, box = null, tired = false;
  const path = [];

  /** The opening of the homepage draws the same light itself. */
  const opening = () => !!under && root.classList.contains('has-wand') && root.classList.contains('can-enter') && !!under.closest('[data-stage]');
  /** Dark words stand on a light ground: there the light takes the green of the light theme. */
  function look() {
    read = 0; paper = 0;
    if (!under || under.matches('img, video, canvas')) return;
    for (let el = under; el; el = el.parentElement) {
      const c = getComputedStyle(el).color, n = c.match(/[\d.]+/g)?.map(Number);
      if (!n || !/^(rgb|color\(srgb)/.test(c)) return;
      if (n.length > 3 && n[3] < .1) continue; // words filled with a picture or a gradient
      paper = (n[0] * .3 + n[1] * .59 + n[2] * .11) * (c[0] === 'c' ? 255 : 1) < 128 ? 1 : 0; return;
    }
  }
  function size() {
    const k = min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; box = null;
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; pen.setTransform(k, 0, 0, k, 0, 0);
  }
  /** Dialogs, players and full screens lie above the page. The light goes on top of them. */
  function raise() { if (!canvas.isConnected) return; if (canvas.matches(':popover-open')) canvas.hidePopover(); canvas.showPopover(); }
  function make() {
    canvas.className = 'pointer-light'; canvas.popover = 'manual'; canvas.setAttribute('aria-hidden', 'true');
    dark = set(night); bright = set(day); shade = mark([0, 22, 17], s => s * s * (3 - 2 * s), 64); seed = mark(WHITE, point, 16);
    d.body.append(canvas); size(); raise(); addEventListener('resize', () => { size(); wake(); });
  }

  // ── Drawing ───────────────────────────────────────────────────────────────
  function put(image, px, py, across, alpha) { if (alpha <= .002) return; pen.globalAlpha = min(1, alpha); pen.drawImage(image, px - across / 2, py - across / 2, across, across); }
  function light(marks, a) {
    for (let k = path.length - 1; k > 0; k--) { const q = k / TRAIL; put(marks.trail[floor((1 - q) * (HUES - .01))], path[k][0], path[k][1], 5.2 * (1 - q) ** 1.3 + .8, (1 - q) ** 2 * .3 * a); }
    const swell = 1 + .55 * hot; // a quiet answer over whatever can be pressed
    put(marks.wide, x, y, 104, .26 * a); put(marks.near, x, y, 30 * swell, .42 * a * (marks === bright ? 1 - .6 * max(0, hot) : 1)); // words on a button stay readable
    put(marks.core, x, y, 7 * (1 + .3 * hot), .95 * a);
  }
  function draw() {
    if (box) pen.clearRect(...box); box = null;
    if (power < .004) return;
    let l = x - 56, t = y - 56, r = x + 56, b = y + 56;
    for (const [px, py] of path) { l = min(l, px - 5); t = min(t, py - 5); r = max(r, px + 5); b = max(b, py + 5); }
    box = [l, t, r - l, b - t];
    // On black the soft dark edge cannot be seen. Over a bright picture it keeps the point visible.
    if (ground < 1) { put(shade, x, y, 26, .6 * power * (1 - ground)); pen.globalCompositeOperation = 'lighter'; light(dark, power * (1 - ground)); pen.globalCompositeOperation = 'source-over'; }
    if (ground > 0) { light(bright, power * ground); put(seed, x, y, 3.4, power * ground); }
  }
  function frame(stamp) {
    raf = 0;
    const gap = (stamp - last) / 1000, dt = min(.05, max(.001, gap)), own = opening(); last = stamp;
    if ((read += dt) > .3) look();
    wanted = inside && !field && !own ? 1 : 0;
    power += (wanted - power) * min(1, dt * 9); if (Math.abs(wanted - power) < .004) power = wanted;
    ground += (paper - ground) * min(1, dt * 12); if (Math.abs(paper - ground) < .01) ground = paper;
    const heat = down ? -.45 : inside && under?.closest(PRESS) ? 1 : 0; hot += (heat - hot) * min(1, dt * 12); if (Math.abs(heat - hot) < .01) hot = heat;
    if (still.matches || !inside && !power) path.length = 0;
    else if (inside) {
      const from = path[0] || [x, y], far = hypot(x - from[0], y - from[1]), n = max(1, min(24, floor(far / 5)));
      for (let k = 1; k <= n; k++) path.unshift([mix(from[0], x, k / n), mix(from[1], y, k / n)]);
      path.length = min(path.length, TRAIL); rest = far > .1 ? 0 : rest + 1;
    }
    draw();
    // A page too busy to move the light in time gets its arrow back.
    if (!rest && gap < .5) { slow += gap; if (++frames === 40) { if (slow / 40 > .05) tired = true; slow = frames = 0; } }
    const shown = !tired && (power > .5 || field || own); if (shown !== root.classList.contains('has-pointer-light') && (shown || tired)) root.classList.toggle('has-pointer-light', shown);
    if (power !== wanted || ground !== paper || hot !== heat || own || inside && rest < TRAIL && !still.matches) raf = requestAnimationFrame(frame);
  }
  function wake() { rest = 0; if (!raf && !d.hidden && w) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  // ── The hand ──────────────────────────────────────────────────────────────
  function over(e) {
    if (e.pointerType !== 'mouse') return leave();
    if (!w) make();
    const t = e.target.nodeType === 1 ? e.target : root; x = e.clientX; y = e.clientY;
    if (t !== under) {
      under = t; field = t.matches(FIELDS); look();
      const top = t.closest(':modal, :popover-open'); if (top !== layer) { layer = top; if (top) raise(); }
    }
    inside = t.tagName !== 'IFRAME'; // a player from another website shows its own arrow
    wake();
  }
  function leave() { if (inside) { inside = down = false; wake(); } }
  const listen = (type, act) => d.addEventListener(type, act, { passive: true, capture: true });
  listen('pointermove', over); listen('pointerover', over);
  listen('pointerout', e => { if (!e.relatedTarget) leave(); });
  listen('dragstart', leave);
  listen('pointerdown', e => { if (e.pointerType !== 'mouse') return leave(); down = true; wake(); });
  for (const type of ['pointerup', 'pointercancel']) listen(type, () => { down = false; if (inside) wake(); });
  listen('click', () => { if (inside) setTimeout(() => { look(); wake(); }, 420); }); // the press may have changed the theme
  listen('toggle', e => { if (w && e.target !== canvas && e.target.matches?.('dialog, [popover]') && e.newState === 'open') raise(); });
  listen('fullscreenchange', () => { if (w) raise(); });
  d.addEventListener('visibilitychange', () => { if (d.hidden) { cancelAnimationFrame(raf); raf = 0; path.length = 0; } else if (inside) wake(); });
})();
