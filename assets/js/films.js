/* ==========================================================================
   CEREVIK — AI film pages
   · The lamp: a light walks across the green picture and follows the hand
   · Film cards show their real colours and play a silent moment under the hand
   · The player: a cover until the first press, one film at a time, the theme song steps aside
   · Guides: the table of contents follows, the brief can be copied or sent
   ========================================================================== */
(() => {
  'use strict';
  const d = document, C = window.CEREVIK = window.CEREVIK || {}, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)').matches, saving = !!navigator.connection?.saveData, arabic = d.documentElement.lang === 'ar';
  const tell = (action, video) => d.dispatchEvent(new CustomEvent('cerevik:film', { detail: { action, film: video.dataset.film, title: video.dataset.filmTitle } }));

  /* ---------- The lamp -------------------------------------------------- */
  const lamp = $('[data-lamp]'), picture = lamp && $('.lamp__pic', lamp), real = lamp && $('.lamp__real', lamp);
  if (real) {
    const glass = d.createElement('div'); glass.className = 'lamp__glass'; real.replaceWith(glass); glass.append(real);
    let w = 0, h = 0, size = 0, x = 0, y = 0, tx = 0, ty = 0, moved = 0, seen = false, running = 0, last = 0;
    const measure = () => { w = picture.offsetWidth; h = picture.offsetHeight; size = Math.round(Math.min(Math.max(260, w * .36), h * .92, 620)); glass.style.setProperty('--d', `${size}px`); real.style.width = `${w}px`; real.style.height = `${h}px`; };
    const place = () => { const l = x - size / 2, t = y - size / 2; glass.style.transform = `translate3d(${l.toFixed(1)}px,${t.toFixed(1)}px,0)`; real.style.transform = `translate3d(${(-l).toFixed(1)}px,${(-t).toFixed(1)}px,0)`; };
    const side = arabic ? -1 : 1, rest = t => { const narrow = w < 900; tx = w * (.5 + side * (narrow ? .06 : .2) + Math.sin(t / 5200) * (narrow ? .24 : .19)); ty = h * ((narrow ? .3 : .42) + Math.sin(t / 3700 + 1) * .13); };
    const step = now => { running = 0; if (!seen || d.hidden) return; const dt = Math.min(50, now - last); last = now; if (now - moved > 2600) rest(now); const k = 1 - Math.exp(-dt / (now - moved > 2600 ? 620 : 130)); x += (tx - x) * k; y += (ty - y) * k; place(); if (!calm.matches) running = requestAnimationFrame(step); };
    const go = () => { if (!running && seen && !calm.matches) { last = performance.now(); running = requestAnimationFrame(step); } };
    measure(); rest(1400); x = tx; y = ty; moved = -9999; place();
    const wake = () => lamp.classList.add('is-awake'); const first = $('img', real); if (first.complete) requestAnimationFrame(wake); else first.addEventListener('load', wake, { once: true });
    new ResizeObserver(() => { measure(); if (calm.matches) { rest(1400); x = tx; y = ty; } place(); }).observe(picture);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(lamp); d.addEventListener('visibilitychange', go);
    if (mouse) lamp.addEventListener('pointermove', e => { const b = picture.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; moved = performance.now(); if (calm.matches) { x = tx; y = ty; place(); } }, { passive: true });
  }

  /* ---------- Film cards ------------------------------------------------- */
  const cards = $$('[data-film-card]');
  if (mouse) cards.filter(c => c.dataset.clip).forEach(card => {
    let clip = null, wait = 0;
    const play = () => {
      if (calm.matches || saving) return;
      // A whole film starts some way in, a short preview at its first picture.
      if (!clip) { clip = Object.assign(d.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', className: 'fc__clip', src: card.dataset.clip }); clip.setAttribute('aria-hidden', 'true'); clip.addEventListener('loadedmetadata', () => { if (clip.duration > 20) clip.currentTime = Math.min(clip.duration * .22, 30); }, { once: true }); clip.addEventListener('playing', () => clip.classList.add('is-on')); $('.fc__pic', card).after(clip); }
      clip.play().catch(() => {});
    };
    card.addEventListener('pointerenter', () => { wait = setTimeout(play, 260); });
    card.addEventListener('pointerleave', () => { clearTimeout(wait); if (clip) { clip.pause(); clip.classList.remove('is-on'); } });
  });
  // A finger cannot rest on a card, so the one in the middle of the screen shows its colours.
  else if ('IntersectionObserver' in window) { const eye = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('is-lit', e.isIntersecting)), { rootMargin: '-32% 0px -32%' }); cards.forEach(c => eye.observe(c)); }

  /* ---------- The player -------------------------------------------------- */
  const screens = $$('[data-film-screen]').map(box => ({ box, video: $('video', box), cover: $('[data-film-play]', box) }));
  screens.forEach(({ box, video, cover }) => {
    let quarter = 0, started = false;
    video.tabIndex = -1;
    cover.addEventListener('click', () => { box.classList.add('is-on'); video.tabIndex = 0; video.play().catch(() => {}); video.focus({ preventScroll: true }); });
    video.addEventListener('play', () => { box.classList.add('is-on'); video.tabIndex = 0; screens.forEach(s => { if (s.video !== video) s.video.pause(); }); C.song?.guest?.('film', true); if (!started) { started = true; tell('start', video); } });
    ['pause', 'ended'].forEach(n => video.addEventListener(n, () => { if (screens.every(s => s.video.paused)) C.song?.guest?.('film', false); }));
    video.addEventListener('timeupdate', () => { const q = Math.floor(video.currentTime / video.duration * 4) || 0; if (q > quarter && q < 4) { quarter = q; tell(`progress-${q * 25}`, video); } });
    video.addEventListener('ended', () => { if (quarter < 9) { quarter = 9; tell('complete', video); } box.classList.remove('is-on'); video.tabIndex = -1; });
  });

  /* ---------- Guides ------------------------------------------------------- */
  const toc = $$('.guide__toc a');
  if (toc.length) { const parts = toc.map(a => $(a.getAttribute('href'))), here = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) toc.forEach((a, i) => a.classList.toggle('is-here', parts[i] === e.target)); }), { rootMargin: '-22% 0px -68%' }); parts.forEach(p => p && here.observe(p)); }
  const brief = $('[data-brief]');
  if (brief) {
    const text = $('textarea', brief), copy = $('[data-brief-copy]', brief), word = $('.btn__text', copy), before = word.textContent;
    copy.addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText(text.value); } catch { text.select(); ok = d.execCommand?.('copy'); } word.textContent = ok ? 'Copied' : 'Press Ctrl + C'; setTimeout(() => { word.textContent = before; }, 2200); });
    $('[data-brief-send]', brief).addEventListener('click', () => { try { sessionStorage.setItem('cerevik-idea', text.value.trim()); } catch { /* The form simply starts empty. */ } });
  }
})();
