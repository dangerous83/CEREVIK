/* A tall film that explains (src/talk-film.mjs). A cover until the first press, then the film with sound on the page itself.
   The theme song steps aside while it plays. It pauses when it is out of sight, and when another one starts. */
(() => {
  'use strict';
  const d = document, C = window.CEREVIK = window.CEREVIK || {}, say = t => window.CEREVIK_AR?.[t] || t;
  d.querySelectorAll('[data-tf]').forEach(root => {
    const $ = n => root.querySelector(`[data-tf-${n}]`), video = $('video'), play = $('play'), status = $('status'), key = `talk-${video.dataset.film}`;
    const tell = action => d.dispatchEvent(new CustomEvent('cerevik:film', { detail: { action, film: video.dataset.film, title: video.dataset.filmTitle } }));
    let on = false, quarter = 0;
    const rest = () => { on = false; root.classList.remove('is-on'); video.controls = false; video.tabIndex = -1; };
    const start = () => {
      if (on) return;
      on = true; quarter = 0; status.textContent = ''; root.classList.add('is-on'); video.controls = true; video.tabIndex = 0; video.muted = false; video.volume = 1; if (video.ended) video.currentTime = 0;
      video.play().catch(() => {}); video.focus({ preventScroll: true }); tell('start');
      const b = root.getBoundingClientRect(), top = 84; if (b.top < top || b.bottom > innerHeight) { const y = scrollY + b.top - Math.max(top, (innerHeight - b.height) / 2); C.scroll?.to ? C.scroll.to(y, { ms: 700 }) : scrollTo({ top: y, behavior: 'smooth' }); }
    };
    rest(); root.classList.add('is-ready');
    play.addEventListener('click', start); $('cover').addEventListener('click', start);
    video.addEventListener('play', () => C.song?.guest?.(key, true));
    video.addEventListener('pause', () => C.song?.guest?.(key, false));
    video.addEventListener('timeupdate', () => { const q = Math.floor(video.currentTime / (video.duration || 47) * 4); if (on && q > quarter && q < 4) { quarter = q; tell(`progress-${q * 25}`); } });
    video.addEventListener('ended', () => { tell('complete'); C.song?.guest?.(key, false); if (d.fullscreenElement === video) d.exitFullscreen?.().catch?.(() => {}); video.webkitExitFullscreen?.(); const had = d.activeElement === video; rest(); if (had) play.focus({ preventScroll: true }); });
    const failed = () => { if (!on) return; C.song?.guest?.(key, false); rest(); status.textContent = say('This film could not load. Please try again in a moment.'); };
    video.addEventListener('error', failed); video.querySelector('source').addEventListener('error', failed);
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && !video.paused && d.fullscreenElement !== video && d.pictureInPictureElement !== video) video.pause(); }).observe(root);
    // One sound at a time: another video with sound, or a window that opens over the page, stops this film, and this film stops the others.
    d.addEventListener('play', e => { if (e.target === video) d.querySelectorAll('video').forEach(v => { if (v !== video && !v.paused && !v.muted) v.pause(); }); else if (e.target.tagName === 'VIDEO' && !e.target.muted && !video.paused) video.pause(); }, true);
    d.addEventListener('click', () => setTimeout(() => { if (!video.paused && d.querySelector('dialog[open]')) video.pause(); }, 60));
    d.addEventListener('cerevik:film', e => { if (e.detail.action === 'start' && e.detail.film !== video.dataset.film && !video.paused) video.pause(); });
  });
})();
