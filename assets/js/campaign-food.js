/* The turning table (drag, buttons, arrow keys, or a click on a dish) and the two galleries with a large view. */
(() => {
  'use strict';
  const C = window.CEREVIK?.campaign, table = document.querySelector('[data-cm-table]'); if (!C || !table) return;
  const $$ = (s, c = document) => [...c.querySelectorAll(s)], hero = table.closest('[data-ld-hero]'), rings = C.scenes, lists = $$('[data-cm-list]'); let turn = 0, dragged = false, mine = false, seen = true;
  const dishes = () => $$('[data-cm-dish]', rings[C.at()]), step = () => 360 / dishes().length;
  /** `turn` counts dishes. The ring and its dishes turn against each other, so the plates stay upright. */
  function draw(snap = true) {
    const list = dishes(), n = list.length, on = ((Math.round(turn) % n) + n) % n; rings[C.at()].style.setProperty('--turn', `${-turn * step()}deg`); table.classList.toggle('is-held', !snap);
    list.forEach((b, i) => b.classList.toggle('is-front', i === on)); $$('li', lists[C.at()]).forEach((li, i) => li.classList.toggle('is-on', i === on));
  }
  const go = by => { turn = Math.round(turn) + by; draw(); };
  $$('[data-cm-turn]').forEach(b => b.addEventListener('click', () => { mine = true; go(+b.dataset.cmTurn); }));
  hero.addEventListener('ld:show', () => { turn = 0; lists.forEach((l, i) => { l.hidden = i !== C.at(); }); rings.forEach((r, k) => $$('[data-cm-dish]', r).forEach(b => { b.tabIndex = k === C.at() ? 0 : -1; })); draw(); });
  table.addEventListener('click', e => { const b = e.target.closest('[data-cm-dish]'); if (!b || dragged) return; mine = true; const n = dishes().length; let by = (dishes().indexOf(b) - turn) % n; if (by > n / 2) by -= n; if (by < -n / 2) by += n; go(Math.round(by)); });
  let held = null; const angle = e => { const R = table.getBoundingClientRect(); return Math.atan2(e.clientY - R.top - R.height / 2, e.clientX - R.left - R.width / 2) * 180 / Math.PI; };
  table.addEventListener('pointerdown', e => { if (e.button) return; held = { a: angle(e), t: turn, x: e.clientX, id: e.pointerId }; dragged = false; });
  addEventListener('pointermove', e => { if (!held || e.pointerId !== held.id) return; if (!dragged && Math.abs(e.clientX - held.x) < 7) return; dragged = mine = true; let d = angle(e) - held.a; if (d > 180) d -= 360; if (d < -180) d += 360; held.t -= d / step(); held.a = angle(e); turn = held.t; draw(false); });
  const drop = () => { if (!held) return; held = null; if (dragged) go(0); setTimeout(() => { dragged = false; }); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(table); if (!C.calm) setInterval(() => { if (seen && !mine && !document.hidden) go(1); }, 3600);
  draw();

  /* ---------- Galleries ---------- */
  const light = document.querySelector('[data-cm-light]'), big = document.querySelector('[data-cm-big]'), count = document.querySelector('[data-cm-count]'); let set = [], at = 0, from = null;
  function open(i) {
    at = (i + set.length) % set.length; const b = set[at], small = b.querySelector('img'); big.style.setProperty('--r', b.dataset.w / b.dataset.h); big.alt = small.alt; big.src = small.currentSrc || small.src || small.dataset.src;
    const full = new Image(); full.onload = () => { if (set[at] === b) big.src = full.src; }; full.src = b.dataset.cmOpen; count.textContent = `${at + 1} / ${set.length}`;
    const next = new Image(); next.src = set[(at + 1) % set.length].dataset.cmOpen;
  }
  $$('[data-cm-gallery]').forEach(g => {
    const items = $$('li', g), more = g.querySelector('[data-cm-more]'), word = g.querySelector('[data-cm-word]'), all = $$('[data-cm-open]', g); let wide = false;
    more.addEventListener('click', () => {
      wide = !wide; items.forEach((li, i) => { if (i < 8) return; li.hidden = !wide; if (wide) { const m = li.querySelector('img[data-src]'); if (m) { m.src = m.dataset.src; delete m.dataset.src; } } });
      more.setAttribute('aria-expanded', String(wide)); word.textContent = C.say(wide ? 'Show Less' : 'See More'); if (!wide) g.scrollIntoView({ behavior: C.calm ? 'auto' : 'smooth', block: 'start' }); else all[8]?.focus({ preventScroll: true });
    });
    all.forEach((b, i) => b.addEventListener('click', () => { set = wide ? all : all.slice(0, 8); from = b; open(i); light.showModal(); document.documentElement.style.overflow = 'hidden'; }));
  });
  $$('[data-cm-step]').forEach(b => b.addEventListener('click', () => open(at + +b.dataset.cmStep)));
  light.addEventListener('click', e => { if (e.target === light || e.target.closest('[data-cm-close]')) light.close(); });
  light.addEventListener('keydown', e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); open(at + (C.arabic ? -by : by)); } });
  light.addEventListener('close', () => { document.documentElement.style.overflow = ''; from?.focus({ preventScroll: true }); });
  let x0 = null; light.addEventListener('pointerdown', e => { x0 = e.clientX; }); light.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 50) open(at + ((d < 0) !== C.arabic ? 1 : -1)); });
})();
