/* The opening of the home page waits without work.
   The living scene (stage-gl.js, studio.js and the rest) keeps a phone busy all the time, so it comes only when somebody is
   there: the first move, touch, scroll or key brings it. Until then a short recording of the same light plays. */
(() => {
  'use strict';
  const d = document, root = d.documentElement, hero = d.querySelector('[data-hero]'), files = d.currentScript.dataset.engine.split(' ');
  if (!hero) return;
  const C = window.CEREVIK = window.CEREVIK || {}, video = hero.querySelector('[data-wait]'), hear = hero.querySelector('[data-hear]'), net = navigator.connection;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tall = matchMedia('(max-aspect-ratio: 718/1000)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const SIGNS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown', 'focusin'], START = 3, END = 11, MELT = .75; // the recording shows seconds 3 to 11 and melts back at its beginning
  let called = false, first = null, press = null;
  const limited = () => net?.saveData || ['slow-2g', '2g', '3g'].includes(net?.effectiveType);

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
  function ready() { removeEventListener('click', early, true); if (press) press.click(); }

  C.wait = {
    /** The second of the scene that the recording shows now, 0 without a recording. */
    at() { if (!hero.classList.contains('is-looping')) return 0; const t = video.currentTime; return t + (t < MELT ? END : START); },
    done() { requestAnimationFrame(() => hero.classList.remove('is-looping')); setTimeout(() => { video.pause(); video.removeAttribute('src'); video.load(); }, 900); }
  };
  if (calm || root.dataset.theme === 'light' || scrollY > 4 || location.hash || !CSS.supports('height', '100svh')) { call(); return; }

  hero.classList.add('is-scrubbing'); root.classList.add('in-studio', 'logo-only', 'in-prologue', 'can-enter');
  const label = hear.querySelector('[data-hear-label]'), text = mouse ? 'Click the light' : 'Tap the light'; label.textContent = window.CEREVIK_AR?.[text] || text; // read by cookies.js, never shown: the light alone invites the press
  SIGNS.forEach(type => addEventListener(type, sign, { capture: true, passive: true })); addEventListener('click', early, true); addEventListener('cerevik:theme', call); d.addEventListener('cerevik:theme', call);
  const rest = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 200);
  const play = () => rest(() => {
    if (called || limited()) return; // Keep the seed image and don't prefetch the loop on a slow connection.
    video.src = `/media/wait-${tall ? 'phone' : 'wide'}.mp4?v=1`; video.addEventListener('playing', () => { if (!root.classList.contains('studio-ready')) hero.classList.add('is-looping'); }, { once: true });
    // Where a browser cannot play the recording, the still light waits instead. The heavy scene comes with the visitor, never by itself.
    video.play().catch(() => {}).then(() => rest(() => { if (!called && !limited()) files.forEach(href => { const l = d.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = href; d.head.append(l); }); }));
  });
  if (d.readyState === 'complete') play(); else addEventListener('load', play, { once: true });
})();
