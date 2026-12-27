/* The Pricing page. The hero lights one object of the showroom after the other, with its old and its new price. Below, every
   service fills one screen: a picture on one side, three packages on the other, and the open package decides what the picture
   shows (data-show). The movement itself is in pricing.css. */
(() => {
  'use strict';
  const C = window.CEREVIK, K = C?.kit, hero = document.querySelector('[data-pc-hero]'); if (!K || !hero) return;
  const { $, $$, calm } = K, room = $('[data-pc-room]'), things = $$('[data-pc-o]'), ones = $$('[data-pc-one]'), ids = ones.map(o => o.dataset.pcOne);
  let now = 0, timer = 0, held = false, seen = true;
  const show = i => { if (i < 0 || i === now) return; now = i; ones.forEach((o, k) => o.classList.toggle('is-on', k === i)); things.forEach(o => o.classList.toggle('is-on', o.dataset.pcO === ids[i])); };
  const next = () => { clearTimeout(timer); if (calm || held || !seen || document.hidden) return; timer = setTimeout(() => { show((now + 1) % ids.length); next(); }, 4600); };
  for (const o of things) { const mine = () => { held = true; clearTimeout(timer); show(ids.indexOf(o.dataset.pcO)); }, free = () => { held = false; next(); }; o.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') mine(); }); o.addEventListener('pointerleave', free); o.addEventListener('focus', mine); o.addEventListener('blur', free); }
  if (!calm) hero.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; room.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(3)); room.style.setProperty('--py', (e.clientY / innerHeight * 2 - 1).toFixed(3)); }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; next(); }, { threshold: .25 }).observe(hero); document.addEventListener('visibilitychange', next); hero.classList.add('is-live');
  if (!calm) { const io = new IntersectionObserver(list => { for (const { target: v, isIntersecting: on } of list) if (on) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '80px' }); $$('[data-pc-film]', hero).forEach(v => io.observe(v)); }

  // ── The stages. Each one has the room between the bar with the services and the lower edge of the window. ──
  const deck = $('[data-pc-deck]'), bar = $('[data-pc-nav]'), head = $('.site-header'), links = $$('a', bar), marks = $$('.pc-at', deck), sections = $$('[data-pc-s]', deck);
  const body = document.body, wide = matchMedia('(min-width: 901px)'), px = name => parseFloat(getComputedStyle(body).getPropertyValue(name)) || 0;
  let top = 0, space = 0, at = -1, stacked = false;
  deck.classList.add('is-live'); K.quiet(deck);

  /** Finds the room for a stage. A long list may need more than a low window has: then its stage grows, and the stages no longer lie on each other. */
  function measure() {
    if (head?.classList.contains('is-scrolled')) body.style.setProperty('--pc-top', `${Math.round(head.getBoundingClientRect().height)}px`);
    for (const s of sections) {
      s.style.removeProperty('--pc-need'); if (!wide.matches) continue;
      const over = Math.max(...$$('.pk__more', s).map(m => m.firstElementChild.offsetHeight - m.offsetHeight)); if (over > 0) s.style.setProperty('--pc-need', `${Math.ceil($('.pc-s__in', s).offsetHeight + over)}px`);
    }
    top = Math.round(px('--pc-top') + bar.offsetHeight); space = innerHeight - top;
    stacked = wide.matches && $$('.pc-s__in', deck).every(s => s.offsetHeight + 16 <= space); deck.classList.toggle('is-deck', stacked); where();
  }
  /** The service on screen: its name is marked in the bar, and only its film runs. */
  function where() {
    const line = top + space * .45; let i = -1; marks.forEach((m, k) => { if (m.getBoundingClientRect().top <= line) i = k; });
    if (deck.getBoundingClientRect().bottom < line) i = -1; if (i === at) return; at = i;
    links.forEach((a, k) => {
      if (k !== i) { a.removeAttribute('aria-current'); return; }
      a.setAttribute('aria-current', 'true'); const u = a.closest('ul'), b = a.getBoundingClientRect(), c = u.getBoundingClientRect();
      if (u.scrollWidth > u.clientWidth) u.scrollBy({ left: b.left + b.width / 2 - c.left - c.width / 2, behavior: calm ? 'instant' : 'smooth' });
    });
    sections.forEach((s, k) => { s.classList.toggle('is-here', k === i); if (k === i) s.classList.remove('is-waiting'); }); play();
  }
  const place = k => marks[k].getBoundingClientRect().top + scrollY - top, go = (k, ms) => C.scroll.to(place(k), { ms });

  // A turn of the wheel that ends shortly before a service brings all of it into the window. It never pulls against the visitor.
  let turned = -9999, way = 1, busy = 0, rest = 0; addEventListener('wheel', e => { turned = performance.now(); way = Math.sign(e.deltaY) || way; busy = 0; }, { passive: true });
  function settle() {
    const t = performance.now(); if (!stacked || calm || t < busy || t - turned < 240 || t - turned > 2400) return;
    for (let k = 0; k < marks.length; k++) { const d = (place(k) - scrollY) * way; if ((d > 1 && d < space * .34) || (d < -1 && d > -40)) { busy = t + 720; go(k, 480); return; } }
  }
  C.scroll.on(({ velocity }) => { where(); clearTimeout(rest); if (Math.abs(velocity) < 1.6) settle(); rest = setTimeout(settle, 140); });
  // The sheets lie on each other, so somebody who moves with the keyboard is taken to the sheet of the button.
  deck.addEventListener('focusin', e => { const k = sections.indexOf(e.target.closest('[data-pc-s]')); if (stacked && k >= 0 && k !== at && e.target.matches(':focus-visible')) go(k, 0); });

  for (const s of sections) {
    const packs = $$('[data-pk]', s); let soon = 0;
    const open = p => {
      const same = s.dataset.show === p.dataset.pk; s.dataset.show = p.dataset.pk;
      for (const q of packs) { q.classList.toggle('is-on', q === p); $('button', q).setAttribute('aria-expanded', String(q === p)); }
      if (!same) s.dispatchEvent(new Event('pc:show'));
    };
    for (const p of packs) {
      p.addEventListener('pointerenter', e => { clearTimeout(soon); if (e.pointerType !== 'touch') soon = setTimeout(open, 70, p); }); p.addEventListener('pointerleave', () => clearTimeout(soon));
      $('button', p).addEventListener('click', () => { clearTimeout(soon); open(p); });
    }
    open(packs[1]);
    if (!calm) { s.classList.add('is-waiting'); new IntersectionObserver(([e], io) => { if (e.isIntersecting) { s.classList.remove('is-waiting'); io.disconnect(); } }, { rootMargin: '0px 0px -30%' }).observe($('.pc-pic', s)); }
    // The choice travels to the contact form in this tab.
    for (const a of $$('[data-pc-pick]', s)) a.addEventListener('click', () => {
      const p = a.closest('[data-pk]'), size = $('.pk__size', p)?.textContent, sum = $('.pc-now', p).textContent.replace(/\s+/g, ' ').trim(), what = `${$('h2', s).textContent}: ${$('.pk__name', p).textContent}${size ? ` (${size})` : ''}, ${sum}.`;
      K.idea(K.arabic ? `اخترت من صفحة الأسعار:\n${what}\n` : `I chose this on your Pricing page:\n${what}\n`);
    });
  }

  // ── The film of the first stage: 4, 8 or all 14 shots of 43 frames each. The white line shows the time of the open package. ──
  const cut = $('[data-pc-cut]'), stage = cut.closest('[data-pc-s]'), line = $('[data-pc-line]'), mark = $('[data-pc-head]'), clock = $('[data-pc-time]'), button = $('[data-pc-play]');
  const SHOT = 43 / 24, SHOTS = { 1: 4, 2: 8, 3: 14 }, LONG = { 1: 15, 2: 60, 3: 120 }; let paused = calm, frame = 0, told = '';
  const end = () => SHOTS[stage.dataset.show] * SHOT, time = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const ready = () => { if (!cut.src) cut.src = innerWidth < 700 ? cut.dataset.small : cut.dataset.src; };
  function draw() { const p = K.clamp(cut.currentTime / end()), long = LONG[stage.dataset.show], text = `${time(p * long)} / ${time(long)}`; mark.style.left = `${(p * 100).toFixed(2)}%`; if (text !== told) clock.textContent = told = text; }
  function tick() { frame = 0; if (cut.currentTime >= end() - .05) cut.currentTime = 0; draw(); if (!cut.paused) frame = requestAnimationFrame(tick); }
  function label() { const on = !cut.paused; button.closest('.v-film').classList.toggle('is-running', on); button.setAttribute('aria-label', K.say(on ? 'Pause the film' : 'Play the film')); }
  function seek({ x, w }) { ready(); cut.currentTime = K.clamp(x / w, 0, .995) * end(); draw(); }
  function play() {
    if (at === sections.indexOf(stage) && !paused && !document.hidden) { ready(); cut.play().catch(() => {}); } else if (!cut.paused) cut.pause();
    if (!calm) for (const v of $$('[data-pc-film]', deck)) { if (v.closest('.is-here') && !document.hidden) v.play().catch(() => {}); else v.pause(); }
  }
  cut.addEventListener('play', () => { label(); if (!frame) frame = requestAnimationFrame(tick); }); cut.addEventListener('pause', label); cut.addEventListener('ended', () => { cut.currentTime = 0; cut.play().catch(() => {}); });
  button.addEventListener('click', () => { paused = !cut.paused; if (paused) cut.pause(); else { ready(); cut.play().catch(() => {}); } });
  stage.addEventListener('pc:show', () => { if (cut.currentTime >= end()) cut.currentTime = 0; draw(); }); document.addEventListener('visibilitychange', play);
  K.drag(line, { start: p => { seek(p); }, move: p => { seek(p); } }); draw();

  let later = 0; const again = () => { clearTimeout(later); later = setTimeout(measure, 120); };
  if (head) new ResizeObserver(() => { if (head.classList.contains('is-scrolled')) again(); }).observe(head); addEventListener('resize', again); document.fonts?.ready.then(measure); measure();
})();
