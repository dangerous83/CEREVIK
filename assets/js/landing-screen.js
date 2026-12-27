/* ==========================================================================
   CEREVIK — /interactive-screen-design: the kiosk that answers
   · The app is a flat sheet of 300 × 600. This file lays it on the four corners of the glass in the photo.
   · A small ring shows how to touch it. As soon as somebody touches the glass, the ring stays away and the place stays.
   ========================================================================== */
(() => {
  'use strict';
  const d = document, hero = d.querySelector('.ld-hero--screen'); if (!hero) return;
  const $ = (s, c = hero) => c.querySelector(s), $$ = (s, c = hero) => [...c.querySelectorAll(s)];
  const photo = $('[data-lk-photo]'), glass = $('[data-lk-glass]'), finger = $('[data-lk-finger]'), apps = $$('[data-lk-app]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mirrored = d.documentElement.dir === 'rtl', W = 300, H = 600, WIDE = 2570;

  /* ---------- The glass ---------- */
  // The corners of the glass, in points of the photo: top left, top right, bottom right, bottom left. In Arabic the photo is turned round.
  const LEFT = [[698, 177.3], [956.4, 225.4], [957.4, 710.6], [698.2, 722.2]], CORNERS = mirrored ? [1, 0, 3, 2].map(i => [WIDE - LEFT[i][0], LEFT[i][1]]) : LEFT;
  /** The one flat picture that has these four corners (a projection), written for CSS. */
  function lay() {
    const u = photo.clientWidth / WIDE; if (!u) return;
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = CORNERS.map(p => p.map(v => v * u));
    const ax = x1 - x2, ay = y1 - y2, bx = x3 - x2, by = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, k = ax * by - bx * ay;
    const g = (sx * by - bx * sy) / k, h = (ax * sy - sx * ay) / k;
    glass.style.transform = `matrix3d(${[(x1 - x0 + g * x1) / W, (y1 - y0 + g * y1) / W, 0, g / W, (x3 - x0 + h * x3) / H, (y3 - y0 + h * y3) / H, 0, h / H, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(8)).join(',')})`;
    glass.classList.add('is-ready');
  }
  new ResizeObserver(lay).observe(photo); lay();

  /* ---------- The app ---------- */
  const app = () => apps.find(a => a.classList.contains('is-on')) || apps[0];
  const open = (a, n) => { $$('[data-lk-page]', a).forEach((p, i) => p.classList.toggle('is-open', i === n)); a.classList.add('is-deep'); };
  const home = a => { $$('.is-open', a).forEach(p => p.classList.remove('is-open')); $$('.is-done', a).forEach(b => b.classList.remove('is-done')); a.classList.remove('is-deep'); };
  const press = b => { if (b.dataset.lkOpen) open(b.closest('[data-lk-app]'), +b.dataset.lkOpen); else if ('lkBack' in b.dataset) home(b.closest('[data-lk-app]')); else b.classList.add('is-done'); };
  let mine = false;
  glass.addEventListener('click', e => {
    if (!e.isTrusted) return;
    if (!mine) { mine = true; stop(); hero.dispatchEvent(new CustomEvent('ld:stay')); }
    const b = e.target.closest('button'); if (!b) return;
    const a = b.closest('[data-lk-app]'), n = b.dataset.lkOpen, was = $('.is-open', a)?.dataset.lkPage; press(b);
    // For a keyboard: the hand moves with the page.
    if (e.detail === 0) setTimeout(() => (n !== undefined ? $('.is-open [data-lk-back]', a) : 'lkBack' in b.dataset ? $(`[data-lk-open="${was}"]`, a) : null)?.focus({ preventScroll: true }), 60);
  });

  /* ---------- The ring that shows how ---------- */
  let steps = [], rounds = new Map();
  const stop = () => { steps.forEach(clearTimeout); steps = []; finger.classList.remove('is-there', 'is-down'); $$('.is-pressed', glass).forEach(b => b.classList.remove('is-pressed')); };
  const later = (ms, fn) => steps.push(setTimeout(function run() { if (hero.style.getPropertyValue('--ld-run') === 'paused') { steps.push(setTimeout(run, 400)); return; } fn(); }, ms));
  const middle = b => { let x = b.offsetWidth / 2, y = b.offsetHeight / 2, el = b; while (el && el !== glass) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return `${Math.round(x)}px ${Math.round(y)}px`; };
  const tap = (ms, b) => { later(ms, () => { finger.style.translate = middle(b); finger.classList.add('is-there'); }); later(ms + 850, () => { finger.classList.add('is-down'); b.classList.add('is-pressed'); }); later(ms + 1080, () => { finger.classList.remove('is-down'); b.classList.remove('is-pressed'); press(b); }); };
  function show() {
    stop(); const a = app(); apps.forEach(x => { if (x !== a) setTimeout(() => { if (x !== app()) home(x); }, 700); });
    if (calm || mine) return;
    const keys = $$('[data-lk-open]', a), n = (rounds.get(a) ?? -1) + 1, key = keys[n % keys.length]; rounds.set(a, n);
    finger.style.translate = '150px 560px'; tap(1500, key);
    const act = $(`[data-lk-page="${key.dataset.lkOpen}"] [data-lk-act]`, a);
    if (act) tap(3900, act); later(act ? 5600 : 3400, () => finger.classList.remove('is-there'));
  }
  let last = null;
  hero.addEventListener('ld:show', e => { if (e.detail.chosen && last !== e.detail.i) mine = false; if (last === e.detail.i && mine) return; last = e.detail.i; home(app()); show(); });
})();
