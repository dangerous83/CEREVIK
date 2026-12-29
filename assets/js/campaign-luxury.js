/* The light of the luxury page: it follows the pointer or the finger, and moves slowly by itself when nobody touches it. */
(() => {
  'use strict';
  const C = window.CEREVIK?.campaign, stage = document.querySelector('[data-cl-stage]'), look = document.querySelector('[data-cl-look]'); if (!C || !stage) return;
  const hero = stage.closest('[data-ld-hero]'), word = document.querySelector('[data-cl-word]'), T = { x: .72, y: .4 }, P = { x: .5, y: .1 }; let mine = 0, seen = true, near = false, run = 0;
  const put = () => { stage.style.setProperty('--x', `${(P.x * 100).toFixed(2)}%`); stage.style.setProperty('--y', `${(P.y * 100).toFixed(2)}%`); };
  function frame(t) {
    if (!seen || document.hidden) { run = 0; return; }
    if (t - mine > 2600) { const s = t / 1000; T.x = (C.arabic ? .34 : .66) + Math.sin(s * .42) * .2; T.y = .42 + Math.sin(s * .63 + 1) * .2; }
    P.x += (T.x - P.x) * .07; P.y += (T.y - P.y) * .07; put(); run = requestAnimationFrame(frame);
  }
  const go = () => { if (!run && !C.calm) run = requestAnimationFrame(frame); };
  hero.addEventListener('pointermove', e => { const R = stage.getBoundingClientRect(); T.x = Math.min(1, Math.max(0, (C.arabic ? R.right - e.clientX : e.clientX - R.left) / R.width)); T.y = Math.min(1, Math.max(0, (e.clientY - R.top) / R.height)); mine = performance.now(); if (C.calm) { Object.assign(P, T); put(); } }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); }).observe(stage); document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  function closer(on) { near = on && !!C.scenes[C.at()].querySelector('.cl-near'); stage.classList.toggle('is-near', near); look.setAttribute('aria-pressed', String(near)); word.textContent = C.say(near ? 'Step back' : 'Look closer'); }
  look.addEventListener('click', () => { C.load(C.scenes[C.at()]); closer(!near); });
  hero.addEventListener('ld:show', () => { closer(false); look.hidden = !C.scenes[C.at()].querySelector('.cl-near'); });
  if (C.calm) { Object.assign(P, { x: C.arabic ? .3 : .7, y: .42 }); put(); }
  const begin = () => C.load(C.scenes[C.at()]); if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });

  /* What we make: the picture beside the list belongs to the line one reads or points at. */
  const list = [...document.querySelectorAll('[data-cl-list] li')], shows = [...document.querySelectorAll('[data-cl-show] img')], on = i => { list.forEach((li, k) => li.classList.toggle('is-on', k === i)); shows.forEach((m, k) => m.classList.toggle('is-on', k === i)); };
  list.forEach((li, i) => li.addEventListener('pointerenter', () => on(i)));
  const eye = new IntersectionObserver(es => { const e = es.find(x => x.isIntersecting); if (e) on(list.indexOf(e.target)); }, { rootMargin: '-46% 0px -46%' }); list.forEach(li => eye.observe(li));
})();
