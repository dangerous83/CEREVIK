/* Two sides of the same work: the range (or the finger) pulls the front aside. The colour belongs to the agency. The services go into the form. */
(() => {
  'use strict';
  const C = window.CEREVIK?.campaign, stage = document.querySelector('[data-cw-stage]'), range = document.querySelector('[data-cw-range]'); if (!C || !stage || !range) return;
  const $$ = (s, c = document) => [...c.querySelectorAll(s)], hero = stage.closest('[data-ld-hero]'), pieces = $$('[data-cw-piece]'); let mine = false, run = 0;
  const put = v => { v = Math.max(0, Math.min(100, v)); range.value = v; hero.style.setProperty('--cw-pull', (v / 100).toFixed(4)); };
  function glide(to, ms, then) { cancelAnimationFrame(run); const from = +range.value, t0 = performance.now(); if (C.calm) { put(to); return; } (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; put(from + (to - from) * e); if (k < 1) run = requestAnimationFrame(f); else then?.(); })(t0); }
  range.addEventListener('input', () => { mine = true; cancelAnimationFrame(run); put(+range.value); });
  // Where the edge starts: the middle of a wide screen, the start of a phone screen (--from in the style sheet).
  const at = e => { const R = stage.getBoundingClientRect(), from = parseFloat(getComputedStyle(hero).getPropertyValue('--cw-from')), x = (C.arabic ? R.right - e.clientX : e.clientX - R.left) / R.width; return (x - from) / (1 - from) * 100; };
  let held = null; stage.addEventListener('pointerdown', e => { if (e.button) return; const v = at(e); if (v < -4) return; held = e.pointerId; mine = true; if (e.pointerType === 'mouse') glide(v, 260); });
  addEventListener('pointermove', e => { if (held !== e.pointerId) return; cancelAnimationFrame(run); put(at(e)); }, { passive: true }); const drop = () => { held = null; }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  hero.addEventListener('ld:show', () => { pieces.forEach(p => { const on = +p.dataset.cwPiece === C.at(); p.classList.toggle('is-on', on); if (on) C.load(p); }); });
  const colours = $$('[data-cw-colour]'); colours.forEach(b => b.addEventListener('click', () => { colours.forEach(x => x.setAttribute('aria-pressed', String(x === b))); document.querySelector('main, .page-camp').style.setProperty('--own', b.dataset.cwColour); }));
  const size = new ResizeObserver(() => $$('[data-cw-set]').forEach(s => s.style.setProperty('--k', s.clientWidth / 900))); $$('[data-cw-set]').forEach(s => size.observe(s));
  // Once, slowly: a look behind and back again.
  addEventListener('load', () => setTimeout(() => { if (!mine) glide(46, 1500, () => setTimeout(() => { if (!mine) glide(16, 1300); }, 900)); }, 900), { once: true }); put(0);

  const services = $$('[data-cw-service]'), ticks = $$('[data-brief-set="Services of interest"] input'), offer = document.querySelector('[data-cw-offer]');
  function draw() { offer.replaceChildren(...services.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => Object.assign(document.createElement('li'), { textContent: b.querySelector('b').textContent }))); if (!offer.children.length) offer.append(Object.assign(document.createElement('li'), { className: 'is-none', textContent: C.say('Choose a service') })); }
  services.forEach((b, i) => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); if (ticks[i]) ticks[i].checked = on; draw(); }));
  ticks.forEach((t, i) => t.addEventListener('change', () => { services[i]?.setAttribute('aria-pressed', String(t.checked)); draw(); }));
  services.forEach((b, i) => { if (ticks[i]) ticks[i].checked = b.getAttribute('aria-pressed') === 'true'; }); draw();
})();
