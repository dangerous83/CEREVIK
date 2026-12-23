/* The CEREVIK brand film.
   In view it plays without sound by itself: its words are in the picture. The button starts it again from the
   beginning with sound; the theme song steps aside. The light of the film falls on the page around it.
   Computers get the original quality. If the line cannot carry it, the film goes on in a lighter version. */
(() => {
  'use strict';
  const d = document, C = window.CEREVIK = window.CEREVIK || {}, root = d.querySelector('[data-bf]');
  if (!root) return;
  const $ = n => root.querySelector(`[data-bf-${n}]`), video = $('video'), stage = $('stage'), box = $('screen'), cover = $('cover'), play = $('play'), end = $('end'), line = $('line'), light = $('light'), pen = light.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, net = navigator.connection, thin = !!net && (net.saveData || /(^|-)2g|3g/.test(net.effectiveType || '')), phone = matchMedia('(max-width: 760px), (pointer: coarse) and (max-width: 1100px)').matches;
  const QUIET = thin || phone ? '-small' : '', LOUD = thin ? '-small' : phone ? '-light' : '';
  const tell = action => d.dispatchEvent(new CustomEvent('cerevik:film', { detail: { action, film: video.dataset.film, title: video.dataset.filmTitle } }));
  let mode = 'still', kind = null, seen = 0, quarter = 0, stuck = 0;
  video.controls = false; video.tabIndex = -1; root.classList.add('is-ready');

  function load(to, at = 0) { if (kind === to) { if (Math.abs(video.currentTime - at) > .05) video.currentTime = at; return; } kind = to; video.src = `/media/${video.dataset.film}${to}.mp4`; video.preload = 'auto'; video.load(); if (at) video.addEventListener('loadedmetadata', () => { video.currentTime = at; }, { once: true }); }
  /** Without sound, by itself, while somebody can see it. */
  function quiet() { if (mode === 'loud' || mode === 'over' || calm || thin) return; if (mode !== 'quiet') { mode = 'quiet'; video.muted = true; video.loop = true; if (kind === null) load(QUIET); } video.play().catch(() => { mode = 'still'; }); }
  /** With sound, from the beginning. */
  function loud() {
    mode = 'loud'; quarter = 0; root.classList.add('is-loud'); root.classList.remove('is-over'); end.hidden = true;
    video.loop = false; video.muted = false; video.volume = 1; load(LOUD); video.controls = true; video.tabIndex = 0;
    C.song?.guest?.('brand-film', true); video.play().catch(() => {}); video.focus({ preventScroll: true }); tell('start');
    const b = box.getBoundingClientRect(), top = innerWidth < 760 ? 90 : 78, room = innerHeight - top; // the whole film in view
    if (b.top < top || b.bottom > innerHeight) { const y = scrollY + b.top + b.height / 2 - top - room / 2; C.scroll?.to ? C.scroll.to(y, { ms: 900 }) : scrollTo({ top: y, behavior: 'smooth' }); }
  }
  play.addEventListener('click', loud); $('again').addEventListener('click', loud);
  box.addEventListener('click', e => { if (mode !== 'loud' && !e.target.closest('a,button')) loud(); });

  video.addEventListener('playing', () => { cover.classList.add('is-gone'); clearTimeout(stuck); shine(); });
  video.addEventListener('waiting', () => { clearTimeout(stuck); if (kind === '' && !video.paused) stuck = setTimeout(() => { if (!video.paused && video.readyState < 3) { const at = video.currentTime; load('-light', at); video.play().catch(() => {}); } }, 2600); });
  video.addEventListener('play', () => { if (mode === 'loud' || mode === 'over') { mode = 'loud'; root.classList.remove('is-over'); end.hidden = true; C.song?.guest?.('brand-film', true); } });
  video.addEventListener('pause', () => { if (mode === 'loud') C.song?.guest?.('brand-film', false); });
  video.addEventListener('timeupdate', () => { const k = video.currentTime / (video.duration || 60); line.style.transform = `scaleX(${k.toFixed(4)})`; if (mode !== 'loud') return; const q = Math.floor(k * 4); if (q > quarter && q < 4) { quarter = q; tell(`progress-${q * 25}`); } });
  video.addEventListener('ended', () => { if (mode !== 'loud') return; mode = 'over'; tell('complete'); C.song?.guest?.('brand-film', false); if (d.fullscreenElement === video) d.exitFullscreen?.().catch?.(() => {}); video.webkitExitFullscreen?.(); video.controls = false; video.tabIndex = -1; end.hidden = false; root.classList.add('is-over'); root.classList.remove('is-loud'); });

  // ── The light of the film on the page ──
  let shining = 0;
  function shine() { if (shining || calm || phone) return; shining = setInterval(() => { if (video.paused || !seen) { clearInterval(shining); shining = 0; return; } try { pen.drawImage(video, 0, 0, 32, 18); light.classList.add('is-on'); } catch { /* not ready yet */ } }, 90); }

  // ── In and out of view; the screen grows as it arrives ──
  new IntersectionObserver(([e]) => { if (e.isIntersecting && kind === null && !calm && !thin) load(QUIET); }, { rootMargin: '700px 0px' }).observe(stage);
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio; if (seen > .42) { quiet(); if (!video.paused) shine(); } else if (seen < .12 && !video.paused && d.fullscreenElement !== video) video.pause(); }, { threshold: [0, .12, .42, .7] }).observe(box);
  d.addEventListener('visibilitychange', () => { if (d.hidden) { if (mode === 'quiet') video.pause(); } else if (seen > .42) { if (mode === 'quiet') quiet(); } });
  let asked = 0; const grow = () => { asked = 0; const b = stage.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * 1.02 - b.top) / (innerHeight * (phone ? .5 : .78)))), e = k * k * (3 - 2 * k); stage.style.setProperty('--grow', e.toFixed(4)); };
  if (!calm) { const ask = () => { asked ||= requestAnimationFrame(grow); }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); grow(); }
})();
