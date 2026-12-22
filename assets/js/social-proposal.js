/* Social Media: a sample proposal as a wall of posts. The wall waits in the CEREVIK greens; a theme or a hand brings the real colours. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-sp]'); if (!K || !root) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)], { clamp, mix, put, calm, rtl } = K, wall = $('[data-sp-wall]'), plane = $('[data-sp-plane]'), cols = $$('[data-sp-col]'), posts = $$('[data-sp-post]'), picks = $$('[data-sp-pick]');
  const THEMES = picks.map(p => p.value).filter(v => v !== 'all'), phone = matchMedia('(max-width: 900px)'); let picked = false, over = false, turn = -1, since = 0, mx = 0, my = 0, tx = 0, ty = 0;

  /** Lights one theme, everything ('all') or nothing (''). */
  function light(theme) { root.classList.toggle('is-choosing', !!theme && theme !== 'all'); for (const p of posts) p.classList.toggle('is-lit', theme === 'all' || p.dataset.spPost === theme); }
  picks.forEach(p => p.addEventListener('change', () => { picked = true; light(p.value); if (phone.matches) plane.scrollTo({ left: 0, behavior: 'instant' }); }));
  K.quiet(root); if (calm) return;

  wall.addEventListener('pointerenter', () => { over = true; if (!picked) light(''); }); wall.addEventListener('pointerleave', () => { over = false; tx = ty = 0; since = 1.2; });
  wall.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = wall.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5; });
  K.loop(wall, (t, dt) => {
    if (!picked && !over && !document.querySelector('dialog[open]')) { since += dt; if (since > 2.7) { since = 0; turn = (turn + 1) % THEMES.length; light(THEMES[turn]); } } // until somebody chooses, the themes introduce themselves
    if (phone.matches) return; const b = wall.getBoundingClientRect(), p = clamp((innerHeight - b.top) / (innerHeight + b.height)) - .5, k = 1 - Math.pow(.02, dt), m = rtl ? -1 : 1; mx = mix(mx, tx, k); my = mix(my, ty, k);
    put(plane, 'transform', `translate(-50%, -50%) rotateX(${(15 - my * 9 - p * 9).toFixed(2)}deg) rotateY(${((-21 + mx * 11) * m).toFixed(2)}deg) rotateZ(${(4 * m).toFixed(2)}deg)`); cols.forEach((c, i) => put(c, 'transform', `translateY(${((i % 2 ? 1 : -1) * p * 190 + (i % 2 ? 46 : -20)).toFixed(1)}px)`));
  }, { margin: '60px' });
})();
