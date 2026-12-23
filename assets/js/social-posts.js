/* Our own three posts: a press on a cover plays its video with sound; the theme song steps aside. */
(() => {
  'use strict';
  const d = document, root = d.querySelector('[data-op]'); if (!root) return;
  const box = root.querySelector('[data-op-box]'), video = root.querySelector('[data-op-video]'), song = on => window.CEREVIK?.song?.guest?.('own-posts', on), net = navigator.connection;
  const small = matchMedia('(max-width: 760px)').matches || !!net && (net.saveData || /2g|3g/.test(net.effectiveType || ''));
  let from = null; const shut = () => { if (box.open) box.close(); };
  root.querySelectorAll('[data-op-src]').forEach(b => b.addEventListener('click', () => {
    from = b; box.setAttribute('aria-label', b.querySelector('.op__name').textContent); video.poster = b.querySelector('img').currentSrc; video.src = small ? b.dataset.opSrc.replace('.mp4', '-small.mp4') : b.dataset.opSrc;
    box.showModal(); song(true); video.play().catch(() => {});
  }));
  box.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); song(false); from?.focus({ preventScroll: true }); });
  box.addEventListener('click', e => { if (e.target === box) shut(); }); root.querySelector('[data-op-close]').addEventListener('click', shut);
})();
