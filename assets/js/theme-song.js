/* ==========================================================================
   CEREVIK — the theme song
   One song for the whole website, as one endless loop (made by tools/theme-song.py).
   It starts when the visitor wants it, goes on where it was on the next page,
   keeps quiet while a film plays, and stops when nobody is looking.
   Nothing is loaded before that: the file comes with the first press.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.querySelector('[data-song]');
  if (!root) return;
  const $ = s => root.querySelector(s), say = text => window.CEREVIK_TRANSLATE ? window.CEREVIK_TRANSLATE(text) : text;
  const main = $('[data-song-toggle]'), state = $('[data-song-state]'), place = $('[data-song-at]'), loud = $('[data-song-vol]'), wave = $('[data-song-wave]');
  const quick = [...document.querySelectorAll('[data-song-quick]')], file = new URL(root.dataset.song, location.href).href;
  const KEY = 'cerevik-audio', SEAT = 'cerevik-song', LONG = +place.max;

  // What the visitor chose is kept; where the song was is kept for this visit only.
  const memory = { on: false, vol: 60 }; try { const m = JSON.parse(localStorage.getItem(KEY) || '{}'); if (typeof m.on === 'boolean') memory.on = m.on; if (m.vol >= 0 && m.vol <= 100) memory.vol = m.vol; } catch { /* Private window: nothing is kept. */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* As above. */ } };
  let seat = 0; try { seat = Math.min(LONG, Math.max(0, +sessionStorage.getItem(SEAT) || 0)); } catch { /* As above. */ }
  const remember = () => { if (song) try { sessionStorage.setItem(SEAT, el.currentTime.toFixed(2)); } catch { /* As above. */ } };

  const el = new Audio(); el.loop = true; el.preload = 'auto'; el.volume = 0;
  let song = '', coming = null, open = false, wanted = false, waiting = false, lent = null, where = null, fading = 0; const guests = new Set(), listeners = new Set();
  const full = () => Math.pow(memory.vol / 100, 1.4), playing = () => !!song && !el.paused;

  // ── Loading: the whole file at once, because iPhones do not play it in pieces from this server ──
  const fetchSong = () => coming ||= fetch(file).then(r => { if (!r.ok) throw new Error(`song ${r.status}`); return r.blob(); }).then(b => URL.createObjectURL(b)).catch(e => { coming = null; throw e; });
  /** A tenth of a second of silence. Played inside the visitor's press, it allows the song to start when it has arrived. */
  function silence() { const n = 800, v = new DataView(new ArrayBuffer(44 + n)), t = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0))); t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true); for (let i = 0; i < n; i++) v.setUint8(44 + i, 128); return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })); }

  /** Volume by small steps, so nothing starts or stops with a knock. */
  function fade(to, ms, then) { cancelAnimationFrame(fading); const from = el.volume, t0 = performance.now(); if (document.hidden || ms <= 0) { el.volume = to; then?.(); return; } const step = now => { const k = Math.min(1, (now - t0) / ms); el.volume = Math.min(1, Math.max(0, from + (to - from) * k)); if (k < 1) fading = requestAnimationFrame(step); else then?.(); }; fading = requestAnimationFrame(step); }
  const quiet = () => guests.size > 0 || document.hidden;

  async function start() {
    wanted = true; draw();
    try {
      if (!song) {
        if (!open) { el.src = silence(); await el.play(); open = true; }
        waiting = false; draw(); const url = await fetchSong(); if (!song) { song = url; el.src = url; await new Promise(ok => { el.addEventListener('loadedmetadata', ok, { once: true }); setTimeout(ok, 1500); }); el.currentTime = where ? Math.max(0, where()) : seat; }
      }
      if (!wanted || quiet()) { draw(); return; }
      if (where) { el.currentTime = Math.max(0, where()); where = null; }
      await el.play(); waiting = false; fade(full(), 900);
      if (lent === null && !memory.on) { memory.on = true; keep(); }
    } catch (e) {
      if (e.name === 'NotAllowedError') { waiting = true; listen(); } // the browser wants a press first
      else if (e.name !== 'AbortError') { wanted = false; waiting = false; }
    }
    draw();
  }
  function stop(ms = 420) { wanted = false; waiting = false; remember(); fade(0, ms, () => { if (!wanted) el.pause(); draw(); }); draw(); }
  const rest = ms => { if (!song || el.paused) return; remember(); fade(0, ms, () => { if (quiet() || !wanted) el.pause(); }); }, wake = () => { if (wanted && !quiet()) start(); };
  function toggle() { if (wanted && !waiting) { memory.on = false; lent = null; stop(); } else { memory.on = true; start(); } keep(); }

  // The browser refused to start by itself: the next press anywhere starts it.
  const PRESS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'], own = e => e.target.closest?.('[data-song-toggle], [data-song-quick]');
  let ears = false; const hear = e => { if (!wanted || !waiting) return deaf(); if (own(e) || e.key === 'Escape' || e.type === 'pointerdown' && e.pointerType === 'touch') return; start().then(() => { if (!waiting) deaf(); }); };
  const listen = () => { if (ears) return; ears = true; PRESS.forEach(n => document.addEventListener(n, hear, true)); }, deaf = () => { ears = false; PRESS.forEach(n => document.removeEventListener(n, hear, true)); };

  // ── What the visitor sees ──
  let said = '';
  function draw() {
    const on = wanted && !waiting, sound = playing() && open && el.src === song, text = !wanted ? 'Off' : waiting ? 'Press anywhere to continue' : sound || guests.size ? 'Playing' : 'Loading';
    root.classList.toggle('is-playing', on && sound); root.classList.toggle('is-waiting', wanted && waiting); root.classList.toggle('is-loading', on && !sound && !guests.size); main.setAttribute('aria-pressed', String(on)); main.setAttribute('aria-label', say(on ? 'Pause the CEREVIK theme song' : 'Play the CEREVIK theme song')); if (state.textContent !== say(text)) state.textContent = say(text);
    for (const q of quick) { q.setAttribute('aria-pressed', String(on)); const l = q.querySelector('[data-song-label]'); if (l) l.textContent = say(on ? 'Theme song playing' : 'Play our theme song'); q.querySelector('.song__eq')?.classList.toggle('is-playing', on && sound); }
    const key = `${on}|${sound}`; if (key !== said) { said = key; listeners.forEach(f => f(on)); }
  }
  const run = () => { const t = song && el.src === song ? el.currentTime : seat; if (document.activeElement !== place || !place.matches(':active')) place.value = t; wave.style.setProperty('--at', (t / LONG).toFixed(4)); };
  loud.value = memory.vol; run();

  main.addEventListener('click', () => { toggle(); if (!matchMedia('(hover: hover)').matches) { root.classList.add('is-open'); clearTimeout(main._t); main._t = setTimeout(() => root.classList.remove('is-open'), 5200); } });
  quick.forEach(q => q.addEventListener('click', toggle));
  loud.addEventListener('input', () => { memory.vol = +loud.value; keep(); cancelAnimationFrame(fading); if (playing()) el.volume = full(); });
  place.addEventListener('input', () => { seat = +place.value; if (song) el.currentTime = seat; else try { sessionStorage.setItem(SEAT, String(seat)); } catch { /* As above. */ } wave.style.setProperty('--at', (seat / LONG).toFixed(4)); });
  for (const n of ['playing', 'pause', 'waiting', 'stalled']) el.addEventListener(n, draw); el.addEventListener('timeupdate', run);
  root.addEventListener('pointerenter', () => { fetchSong().catch(() => {}); }, { once: true });

  // ── Good manners: never over a film, never in a tab nobody looks at ──
  const FILM = '[data-ai-player], [data-screening], [data-reel], .filmview';
  new MutationObserver(list => { for (const { target: d } of list) if (d.tagName === 'DIALOG' && d.matches(FILM)) { if (d.open) { guests.add(d); rest(300); } else if (guests.delete(d)) wake(); } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { remember(); el.pause(); } else wake(); });
  addEventListener('pagehide', () => { remember(); el.pause(); }); addEventListener('pageshow', e => { if (e.persisted) wake(); });

  /* For the other scripts. borrow(): a scene plays the song at a place of its own; giveBack(): the visitor's choice counts again. */
  (window.CEREVIK ||= {}).song = {
    get on() { return wanted && !waiting; }, get playing() { return playing() && el.src === song && el.volume > 0; }, get time() { return el.currentTime; }, toggle, fetch: () => fetchSong().catch(() => {}), listen: f => { listeners.add(f); f(wanted && !waiting); },
    silence, begin() { if (!wanted) start(); },
    borrow(at) { if (lent === null) lent = wanted; where = at; if (playing()) { cancelAnimationFrame(fading); el.currentTime = Math.max(0, at()); where = null; if (el.volume < full()) fade(full(), 160); } else start(); },
    seek(t) { if (!playing()) return; el.currentTime = Math.max(0, t); el.volume = 0; fade(full(), 140); },
    /** A film on the page: the song steps aside while it plays and comes back afterwards. */
    guest(key, on) { if (on) { guests.add(key); rest(300); } else if (guests.delete(key)) wake(); },
    hush(on) { if (playing()) { if (on) fade(0, 60); else fade(full(), 140); } },
    giveBack() { if (lent === null) return; const before = lent; lent = null; where = null; if (!before) stop(700); }
  };
  draw(); if (memory.on && !navigator.connection?.saveData) start(); // it was on: go on where it was
})();
