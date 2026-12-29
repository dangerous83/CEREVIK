/* The property film: one range moves the time. 0 is the drawing, 50 the building by day, 100 the same building at night. It plays once by itself. */
(() => {
  'use strict';
  const C = window.CEREVIK?.campaign, stage = document.querySelector('[data-ce-stage]'), range = document.querySelector('[data-ce-time]'); if (!C || !stage || !range) return;
  const buttons = [...document.querySelectorAll('[data-ce-go]')], hero = stage.closest('[data-ld-hero]'); let run = 0, mine = false, begun = false;
  const NAMES = ['Drawing', 'Day', 'Night'].map(C.say);
  function set(v) {
    range.value = v; stage.style.setProperty('--draw', Math.min(1, v / 50)); stage.style.setProperty('--dark', Math.max(0, (v - 50) / 50)); range.style.setProperty('--v', v / 100);
    const near = v < 25 ? 0 : v < 75 ? 1 : 2; buttons.forEach((b, i) => b.classList.toggle('is-on', i === near)); range.setAttribute('aria-valuetext', NAMES[near]);
  }
  /** Glides from where it is to `to`. */
  function glide(to, ms, then) {
    cancelAnimationFrame(run); const from = +range.value, t0 = performance.now(); if (C.calm) { set(to); then?.(); return; }
    (function frame(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; set(from + (to - from) * e); if (k < 1) run = requestAnimationFrame(frame); else then?.(); })(t0);
  }
  range.addEventListener('input', () => { mine = true; cancelAnimationFrame(run); set(+range.value); });
  buttons.forEach(b => b.addEventListener('click', () => { mine = true; glide(+b.dataset.ceGo, 1500); }));
  const ready = box => Promise.race([Promise.all([...box.querySelectorAll('img')].map(i => i.decode?.().catch(() => {}))), new Promise(r => setTimeout(r, 4000))]);
  const play = async () => { if (mine) return; await ready(C.scenes[C.at()]); if (!mine) glide(50, 2600, () => { if (!mine) setTimeout(() => { if (!mine) glide(100, 2400); }, 1500); }); };
  // Another kind of property is built once more from its drawing.
  hero.addEventListener('ld:show', async ({ detail }) => { if (!begun) return; cancelAnimationFrame(run); mine = false; set(0); const i = detail.i; await ready(C.scenes[i]); if (C.at() === i) play(); });
  set(0);
  const begin = () => setTimeout(() => { begun = true; C.load(C.scenes[C.at()]); play(); }, 500); if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
})();
