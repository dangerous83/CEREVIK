/* The opening of the AI Video page is the cover of a row: the ten story films made for NEXO TV follow, and no other
   video, one at a time, by arrow, dash, swipe or key. Titles and covers come from the screening room right below. */
(() => {
  'use strict';
  const d = document, cast = d.querySelector('[data-cast]'); if (!cast) return;
  const $ = n => cast.querySelector(`[data-slide-${n}]`), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, saving = !!navigator.connection?.saveData;
  // The first place is the cover with the faces; it has no number.
  const films = [null, ...[...d.querySelectorAll('[data-room-item]')].map(e => { const b = e.querySelector('[data-private-film]'); return { id: b.dataset.privateFilm, title: b.dataset.filmTitle, src: e.querySelector('img').src, moment: e.dataset.moment }; })];
  if (films.length < 2) return;
  const box = cast.querySelector('[data-slides]'), words = cast.querySelector('.cast__words'), title = $('title'), dashes = $('dashes'), now = $('now'), watch = $('watch'), notice = $('notice'), rtl = d.documentElement.dir === 'rtl';
  let at = 0, moved = 0;
  $('all').textContent = films.length - 1; films.slice(1).forEach(() => dashes.append(d.createElement('i')));
  for (const n of ['prev', 'next', 'count']) $(n).hidden = false;
  const image = src => { const i = new Image(); i.alt = ''; i.src = src; return i; }, around = () => { for (const k of [1, -1]) { const f = films[(at + k + films.length) % films.length]; if (f && !saving) image(f.src); } };
  const place = () => { const line = cast.querySelector('.cast__line'); words.style.setProperty('--title-end', `${Math.round(words.getBoundingClientRect().bottom - line.getBoundingClientRect().bottom)}px`); };

  function build(f) {
    const s = d.createElement('div'); s.className = 'cast__slide cast__slide--tall'; const main = image(f.src); s.append(main);
    const t = d.createElement('div'); t.className = 'cast__tall'; t.append(image(f.src)); s.append(t);
    if (!calm && !saving) { const v = d.createElement('video'); v.muted = v.loop = v.playsInline = true; v.tabIndex = -1; v.src = f.moment; v.style.opacity = 0; v.addEventListener('playing', () => { v.style.transition = 'opacity .5s'; v.style.opacity = 1; }, { once: true }); t.append(v); v.play().catch(() => {}); }
    box.append(s); (main.decode ? main.decode().catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(() => {
      if (films[at] !== f || !s.isConnected) return s.remove();
      s.classList.add('is-on'); [...box.children].filter(x => x !== s).forEach(x => { x.classList.remove('is-on'); setTimeout(() => x.remove(), 850); });
    }));
  }
  function go(to) {
    to = (to + films.length) % films.length; if (to === at) return; at = to; const f = films[at];
    cast.classList.add('was-moved'); cast.classList.toggle('is-away', !!f);
    [...dashes.children].forEach((e, i) => e.classList.toggle('is-on', i === at - 1)); $('start').hidden = !!f; $('number').hidden = !f; now.textContent = at;
    $('nexo').hidden = !f; watch.hidden = !f; $('all-films').hidden = !!f; title.textContent = f ? f.title : ''; title.classList.toggle('is-long', !!f && f.title.length > 34);
    if (f) { place(); build(f); if (!calm) title.animate?.([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.2,.7,.2,1)' }); } else setTimeout(() => { if (!at) box.replaceChildren(); }, 750);
    cast.dispatchEvent(new CustomEvent('cast:slide')); around();
  }
  // The films keep their ownership notice.
  function open() {
    const f = films[at]; if (!f) return;
    Object.assign(notice.dataset, { privateFilm: f.id, filmTitle: f.title, poster: f.src }); notice.click();
    const box_ = d.querySelector('dialog[open]'); box_?.addEventListener('close', () => setTimeout(() => watch.focus({ preventScroll: true })), { once: true });
  }
  $('prev').addEventListener('click', () => go(at - 1)); $('next').addEventListener('click', () => go(at + 1)); watch.addEventListener('click', open);
  $('next').addEventListener('pointerenter', around, { once: true });
  dashes.addEventListener('click', e => { const i = [...dashes.children].indexOf(e.target); if (i >= 0) go(i + 1); });
  box.addEventListener('click', () => { if (performance.now() - moved > 400) open(); });
  cast.addEventListener('keydown', e => { if (!/^Arrow(Left|Right)$/.test(e.key) || e.altKey || e.metaKey || e.ctrlKey) return; e.preventDefault(); go(at + ((e.key === 'ArrowRight') !== rtl ? 1 : -1)); });
  let x = 0, y = 0; cast.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  cast.addEventListener('touchend', e => { const p = e.changedTouches[0], a = p.clientX - x, b = p.clientY - y; if (Math.abs(a) > 48 && Math.abs(a) > Math.abs(b) * 1.6) { moved = performance.now(); go(at + ((a < 0) !== rtl ? 1 : -1)); } }, { passive: true });
  addEventListener('resize', () => { if (at) place(); });
})();
