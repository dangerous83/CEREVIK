/* Static story designs: a design turns towards the pointer; on a phone the one in the middle stands straight; a press shows it large. */
(() => {
  'use strict';
  const root = document.querySelector('[data-sd]'); if (!root) return;
  const row = root.querySelector('[data-sd-row]'), box = root.querySelector('[data-sd-box]'), large = root.querySelector('[data-sd-large]'), cards = [...root.querySelectorAll('[data-sd-card]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let from = null;
  cards.forEach(card => {
    const turn = (x, y) => { card.style.setProperty('--x', x.toFixed(3)); card.style.setProperty('--y', y.toFixed(3)); };
    if (!calm) {
      card.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = card.getBoundingClientRect(); turn(Math.max(-1, Math.min(1, (e.clientX - b.left) / b.width * 2 - 1)), Math.max(-1, Math.min(1, (e.clientY - b.top) / b.height * 2 - 1))); });
      card.addEventListener('pointerleave', () => turn(0, 0));
    }
    card.addEventListener('click', () => { from = card; const img = card.querySelector('img'); large.src = card.dataset.sdCard; large.alt = img.alt; box.showModal(); });
  });
  const items = [...row.children]; items[0]?.classList.add('is-on');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) items.forEach(li => li.classList.toggle('is-on', li === e.target)); }), { root: null, rootMargin: '0px -48% 0px -48%' });
    items.forEach(li => seen.observe(li));
  }
  const shut = () => { if (box.open) box.close(); };
  box.addEventListener('click', e => { if (e.target === box || e.target === large) shut(); }); root.querySelector('[data-sd-close]').addEventListener('click', shut);
  box.addEventListener('close', () => { large.removeAttribute('src'); from?.focus({ preventScroll: true }); });
})();
