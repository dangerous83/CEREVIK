/* The wall of services: the slice under the pointer opens. Until somebody touches it, it opens one after another by itself. */
(() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const wall of document.querySelectorAll('[data-ws]')) {
    const list = [...wall.querySelectorAll('[data-ws-w]')]; let timer = 0, seen = false, held = false, at = list.findIndex(w => w.classList.contains('is-open'));
    const wide = () => innerWidth > 900, open = i => { if (i === at) return; list[at]?.classList.remove('is-open'); at = i; list[i].classList.add('is-open'); };
    const next = () => { clearTimeout(timer); if (seen && !held && !calm && wide() && !document.hidden) timer = setTimeout(() => { open((at + 1) % list.length); next(); }, 3400); };
    list.forEach((w, i) => {
      w.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && wide()) { held = true; clearTimeout(timer); open(i); } }); w.addEventListener('focus', () => { if (wide()) { held = true; clearTimeout(timer); open(i); } });
      // On a tablet the first touch opens the slice and the second one follows the link.
      let was = false; w.addEventListener('pointerdown', e => { was = e.pointerType === 'mouse' || !wide() || at === i; }); w.addEventListener('click', e => { if (e.detail && !was) { e.preventDefault(); held = true; open(i); } });
    });
    wall.addEventListener('pointerleave', () => { held = false; next(); }); wall.addEventListener('focusout', () => { held = false; next(); }); document.addEventListener('visibilitychange', next); new IntersectionObserver(([e]) => { seen = e.isIntersecting; next(); }, { threshold: .3 }).observe(wall);
  }
})();
