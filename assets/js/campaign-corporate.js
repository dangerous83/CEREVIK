/* The screening room: the next kind of film starts by itself until the visitor chooses one. */
(() => {
  'use strict';
  const C = window.CEREVIK?.campaign, room = document.querySelector('.cf-room'); if (!C || !room) return;
  const hero = room.closest('[data-ld-hero]'); let mine = false, seen = true, busy = false;
  const stop = () => { mine = true; hero.classList.add('is-mine'); };
  hero.addEventListener('ld:show', e => { if (e.detail.mine) stop(); }); hero.addEventListener('ld:name', stop);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .3 }).observe(room);
  if (!C.calm) setInterval(() => { if (mine || !seen || document.hidden || busy) return; busy = true; C.show((C.at() + 1) % C.picks.length); busy = false; }, 5200);
})();
