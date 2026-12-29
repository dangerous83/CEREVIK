/* The line between the ordinary photo and the campaign picture, and the frame in the shape of each channel. */
(() => {
  'use strict';
  const C = window.CEREVIK?.campaign, stage = document.querySelector('[data-cd-stage]'), range = document.querySelector('[data-cd-range]'), frame = document.querySelector('[data-cd-frame]'); if (!C || !stage || !range) return;
  const hero = stage.closest('[data-ld-hero]'), set = stage.querySelector('.cd-set'), $$ = s => [...document.querySelectorAll(s)]; let mine = false, run = 0;
  // 0 to 100 is the part of the screen one can reach; the picture is wider than the screen.
  function put(v) { v = Math.max(0, Math.min(100, v)); range.value = v; const S = set.getBoundingClientRect(), H = hero.getBoundingClientRect(), x = (C.arabic ? H.right - H.width * v / 100 : H.left + H.width * v / 100); hero.style.setProperty('--cut', `${((x - S.left) / S.width * 100).toFixed(2)}%`); hero.style.setProperty('--at', v / 100); }
  const home = () => { const S = set.getBoundingClientRect(), H = hero.getBoundingClientRect(), x = S.left + S.width / 2; return (C.arabic ? H.right - x : x - H.left) / H.width * 100; };
  function glide(to, ms) { cancelAnimationFrame(run); const from = +range.value, t0 = performance.now(); if (C.calm) return put(to); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - k) ** 4; put(from + (to - from) * e); if (k < 1) run = requestAnimationFrame(f); })(t0); }
  range.addEventListener('input', () => { mine = true; cancelAnimationFrame(run); put(+range.value); });
  let held = null; const at = e => { const H = hero.getBoundingClientRect(); return (C.arabic ? H.right - e.clientX : e.clientX - H.left) / H.width * 100; };
  stage.addEventListener('pointerdown', e => { if (e.button) return; held = e.pointerId; mine = true; if (e.pointerType === 'mouse') glide(at(e), 260); });
  addEventListener('pointermove', e => { if (held !== e.pointerId) return; cancelAnimationFrame(run); put(at(e)); }, { passive: true }); const drop = () => { held = null; }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  const shapes = $$('[data-cd-shape]'); shapes.forEach(b => b.addEventListener('click', () => {
    shapes.forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); const [w, h] = b.dataset.cdShape.split(':'); frame.style.setProperty('--w', w); frame.style.setProperty('--h', h); hero.classList.toggle('is-cut', b.dataset.cdShape !== '16:9');
    mine = true; if (b.dataset.cdShape !== '16:9') glide(0, 700);
  }));
  // Another world opens from the middle of the bottle.
  hero.addEventListener('ld:show', e => { if (!e.detail.mine || hero.classList.contains('is-cut')) return; put(100); glide(home(), 1300); });
  new ResizeObserver(() => { if (!mine) put(home()); else put(+range.value); }).observe(hero);
  put(home());
})();
