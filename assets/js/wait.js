/* The first screen of the home page, and the light that waits below it.
   The film of the first screen comes after the page itself; a slow line or a wish for less motion keeps the still picture.
   The living scene of the light (stage-gl.js, studio.js and the rest) keeps a phone busy, so it comes only when somebody is
   there: the first move, touch, scroll or key brings it. Until then a still picture of the same light waits. */
(() => {
  'use strict';
  const d = document, root = d.documentElement, hero = d.querySelector('[data-hero]'), files = d.currentScript.dataset.engine.split(' ');
  if (!hero) return;
  const C = window.CEREVIK = window.CEREVIK || {}, hear = hero.querySelector('[data-hear]'), net = navigator.connection;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches, narrow = matchMedia('(max-width: 700px)').matches;
  const thin = !!net && (net.saveData || /(^|-)2g|3g/.test(net.effectiveType || '')), say = text => window.CEREVIK_AR?.[text] || text;
  const SIGNS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown', 'focusin'], rest = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 200);
  let called = false, first = null, press = null, living = false, later = null;

  function call() {
    if (called) return; called = true;
    SIGNS.forEach(type => removeEventListener(type, sign, true));
    files.forEach(src => { const s = d.createElement('script'); s.src = src; s.async = false; if (src === files.at(-1)) s.onload = ready; d.head.append(s); });
  }
  function sign(e) {
    if (e.type === 'pointermove') { if (!first) { first = [e.clientX, e.clientY]; return; } if (first[0] === e.clientX && first[1] === e.clientY) return; }
    call();
  }
  /** A press that came before the scene: the browser allows sound only inside the press itself, the petals follow at once. */
  function early(e) {
    if (!e.isTrusted || !hero.contains(e.target)) return; const button = e.target.closest('a,button'); if (button && !button.matches('[data-enter],[data-hear]')) return;
    e.preventDefault(); e.stopPropagation(); press = button || hero.querySelector('[data-enter]'); if (C.petals && !C.petals.muted) C.petals.unlock(); call();
  }
  function ready() { living = true; removeEventListener('click', early, true); if (press) press.click(); later?.(); later = null; }

  // ── The first screen ──
  const opening = d.querySelector('[data-opening]'), film = opening.querySelector('[data-opening-film]'), light = opening.querySelector('[data-opening-light]'), header = d.querySelector('[data-header]');
  const hint = say(mouse ? 'Click the light' : 'Tap the light'); opening.querySelector('[data-opening-hint]').textContent = hint;
  let seen = true;
  const roll = () => { if (film.src && seen && !d.hidden) film.play().catch(() => {}); else film.pause(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; roll(); }).observe(opening); d.addEventListener('visibilitychange', roll);
  // The header is dark over the film. Below it, in the light theme, it follows the page again.
  new IntersectionObserver(([e]) => ['is-dark', 'is-over'].forEach(name => header.classList.toggle(name, e.isIntersecting)), { rootMargin: '0px 0px -88% 0px' }).observe(opening);
  if (!calm && !thin) {
    const begin = () => rest(() => { film.addEventListener('playing', () => film.classList.add('is-on'), { once: true }); film.src = `/media/ride-home${narrow ? '-phone' : film.canPlayType('video/mp4; codecs="av01.0.05M.10"') === 'probably' ? '-av1' : ''}.mp4?v=2`; roll(); });
    if (d.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
  }
  /** A press on the small light: the page glides to the large one and it opens, with its sound. */
  light.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !C.scroll) return;
    e.preventDefault(); call(); if (C.petals && !C.petals.muted) C.petals.unlock();
    C.scroll.to(hero.getBoundingClientRect().top + scrollY, { ms: 1100, done() { const open = () => { if (root.classList.contains('can-enter')) hero.querySelector('[data-enter]').click(); }; if (living) open(); else later = open; } });
  });

  // ── The light below ──
  if (calm || root.dataset.theme === 'light' || scrollY > 4 || location.hash || !CSS.supports('height', '100svh')) { call(); return; }
  hero.classList.add('is-scrubbing'); root.classList.add('in-studio', 'logo-only', 'can-enter');
  hear.querySelector('[data-hear-label]').textContent = hint; hear.hidden = false;
  SIGNS.forEach(type => addEventListener(type, sign, { capture: true, passive: true })); addEventListener('click', early, true); addEventListener('cerevik:theme', call); d.addEventListener('cerevik:theme', call);
  // The heavy scene is only fetched ahead, so it is there in time.
  const fetchAhead = () => setTimeout(() => rest(() => { if (!called && !net?.saveData) files.forEach(href => { const l = d.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = href; d.head.append(l); }); }), 1200);
  if (d.readyState === 'complete') fetchAhead(); else addEventListener('load', fetchAhead, { once: true });
})();
