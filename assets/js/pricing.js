/* The Pricing page. The hero lights one object of the showroom after the other, with its old and its new price; every
   service below has a picture that grows with the package somebody looks at. The movement itself is in pricing.css. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, hero = document.querySelector('[data-pc-hero]'); if (!K || !hero) return;
  const { $, $$, calm } = K, room = $('[data-pc-room]'), things = $$('[data-pc-o]'), ones = $$('[data-pc-one]'), ids = ones.map(o => o.dataset.pcOne);
  let now = 0, timer = 0, held = false, seen = true;
  const show = i => { if (i < 0 || i === now) return; now = i; ones.forEach((o, k) => o.classList.toggle('is-on', k === i)); things.forEach(o => o.classList.toggle('is-on', o.dataset.pcO === ids[i])); };
  const next = () => { clearTimeout(timer); if (calm || held || !seen || document.hidden) return; timer = setTimeout(() => { show((now + 1) % ids.length); next(); }, 4600); };
  for (const o of things) { const mine = () => { held = true; clearTimeout(timer); show(ids.indexOf(o.dataset.pcO)); }, free = () => { held = false; next(); }; o.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') mine(); }); o.addEventListener('pointerleave', free); o.addEventListener('focus', mine); o.addEventListener('blur', free); }
  if (!calm) hero.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; room.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(3)); room.style.setProperty('--py', (e.clientY / innerHeight * 2 - 1).toFixed(3)); }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; next(); }, { threshold: .25 }).observe(hero); document.addEventListener('visibilitychange', next); hero.classList.add('is-live');

  // Films run only while they are on screen.
  if (!calm) { const io = new IntersectionObserver(list => { for (const { target: v, isIntersecting: on } of list) if (on) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '80px' }); $$('[data-pc-film]').forEach(v => io.observe(v)); }

  // The way through the page sits right under the header, which grows smaller while scrolling.
  const head = $('.site-header'), under = () => { document.body.style.setProperty('--pc-top', `${Math.round(head.getBoundingClientRect().height)}px`); }; if (head) { new ResizeObserver(under).observe(head); under(); }

  const links = $$('[data-pc-nav] a'), sections = $$('[data-pc-s]');
  for (const s of sections) {
    const plans = $$('[data-pc-plan]', s), look = p => { if (s.dataset.show === p.dataset.pcPlan) return; s.dataset.show = p.dataset.pcPlan; plans.forEach(q => q.classList.toggle('is-on', q === p)); };
    for (const p of plans) { p.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') look(p); }); p.addEventListener('click', () => look(p)); p.addEventListener('focusin', () => look(p)); }
    s.classList.add('is-waiting'); new IntersectionObserver(([e], io) => { if (e.isIntersecting) { s.classList.remove('is-waiting'); io.disconnect(); } }, { rootMargin: '0px 0px -22%' }).observe($('.pc-s__view', s));
    $$('[data-pc-pick]', s).forEach(a => a.addEventListener('click', () => { const p = a.closest('[data-pc-plan]'), size = $('.pc-plan__size', p)?.textContent, sum = $('.pc-now', p).textContent.replace(/\s+/g, ' ').trim(), what = `${$('h2', s).textContent}: ${$('h3', p).textContent}${size ? ` (${size})` : ''}, ${sum}.`; K.idea(K.arabic ? `اخترت من صفحة الأسعار:\n${what}\n` : `I chose this on your Pricing page:\n${what}\n`); }));
  }
  const mark = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) for (const a of links) { const on = a.hash === `#${e.target.id}`; if (on) { a.setAttribute('aria-current', 'true'); const u = a.closest('ul'); u.scrollLeft += a.getBoundingClientRect().left - u.getBoundingClientRect().left - 20; } else a.removeAttribute('aria-current'); } }, { rootMargin: '-45% 0px -54%' }); sections.forEach(s => mark.observe(s));
})();
