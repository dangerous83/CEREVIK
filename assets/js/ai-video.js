/* The AI Video page: the screening room and the wall of films.
   The living opening and the process are in living.js. */
(() => {
  'use strict';
  const d = document;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, saving = !!navigator.connection?.saveData;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // ── Screening room: a curved wall of posters ──────────────────────────────
  const room = $('[data-room]');
  if (room) {
    const track = $('[data-room-track]', room), items = $$('[data-room-item]', track), name = $('[data-room-title]'), count = $('[data-room-count]'), glow = $('[data-room-glow]');
    let centres = [], unit = 1, middle = 0, active = -1, frame = 0;
    const layout = () => { unit = items[0].offsetWidth; middle = track.clientWidth / 2; centres = items.map(i => i.offsetLeft + i.offsetWidth / 2); bend(); };
    function bend() {
      frame = 0; const x = track.scrollLeft; let best = 0, gap = 1e9;
      items.forEach((item, i) => {
        const o = (centres[i] - x - middle) / unit, a = Math.abs(o); if (a < gap) { gap = a; best = i; }
        const t = clamp(o, -4, 4), side = Math.sign(o), pull = Math.min(1, a);
        if (!calm) item.style.transform = `perspective(1500px) translate3d(${(-t * unit * .16 - side * pull * unit * .02).toFixed(1)}px,0,${(-Math.pow(Math.min(a, 4), 1.25) * unit * .34).toFixed(1)}px) rotateY(${(-clamp(t * 26, -52, 52)).toFixed(2)}deg)`;
        item.style.setProperty('--dim', clamp(1 - a * .24, .22, 1).toFixed(3)); item.style.zIndex = 50 - Math.round(a * 4);
      });
      if (best !== active) {
        active = best; items.forEach((i, k) => i.classList.toggle('is-active', k === best));
        const button = $('button', items[best]); name.textContent = button.dataset.filmTitle; count.textContent = best + 1;
        glow.style.backgroundImage = `url("${$('img', button).src}")`; alive();
      }
    }
    // The poster in the middle comes alive for a moment, without sound. The film itself still opens with the notice.
    let inView = false, waiting = 0;
    function alive() {
      clearTimeout(waiting); items.forEach((item, i) => { const v = $('video', item); if (v && (i !== active || !inView)) { v.pause(); v.classList.remove('is-on'); } });
      if (calm || saving || !inView) return;
      waiting = setTimeout(() => {
        const item = items[active], poster = $('.room__poster', item); let v = $('video', item);
        if (!v) { v = Object.assign(d.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', src: item.dataset.moment }); v.setAttribute('aria-hidden', 'true'); v.addEventListener('playing', () => { if (items[active] === item) v.classList.add('is-on'); }); $('img', poster).after(v); } else if (!v.paused) return; else v.classList.add('is-on');
        v.play().catch(() => {});
      }, 420);
    }
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; alive(); }, { threshold: .3 }).observe(room);
    const go = i => { const to = centres[clamp(i, 0, items.length - 1)] - middle; track.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' }); };
    track.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(bend); }, { passive: true });
    $('[data-room-prev]').addEventListener('click', () => go(active - 1)); $('[data-room-next]').addEventListener('click', () => go(active + 1));
    track.addEventListener('focusin', ev => { const i = items.indexOf(ev.target.closest('[data-room-item]')); if (i >= 0 && ev.target.matches(':focus-visible')) go(i); });
    // Mouse: drag to turn the wall. A side poster comes to the front first.
    let down = null;
    track.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse' && !ev.button) { down = { x: ev.clientX, left: track.scrollLeft, moved: false, v: 0, last: ev.clientX }; } });
    addEventListener('pointermove', ev => { if (!down) return; const dx = ev.clientX - down.x; if (Math.abs(dx) > 5) { down.moved = true; track.classList.add('is-dragging'); } down.v = ev.clientX - down.last; down.last = ev.clientX; track.scrollLeft = down.left - dx * 1.2; });
    let blocked = false;
    addEventListener('pointerup', () => { if (!down) return; const was = down; down = null; if (was.moved) { blocked = true; setTimeout(() => { blocked = false; }, 60); const to = track.scrollLeft - was.v * 9; let best = 0; centres.forEach((c, i) => { if (Math.abs(c - middle - to) < Math.abs(centres[best] - middle - to)) best = i; }); go(best); setTimeout(() => track.classList.remove('is-dragging'), 420); } });
    track.addEventListener('dragstart', ev => ev.preventDefault());
    track.addEventListener('click', ev => {
      const item = ev.target.closest('[data-room-item]'); if (!item || !ev.detail) return;
      const i = items.indexOf(item); if (blocked || i !== active) { ev.stopPropagation(); ev.preventDefault(); if (!blocked) go(i); }
    }, true);
    new ResizeObserver(layout).observe(track); layout();
    // Open on the third film so the wall already curves both ways.
    requestAnimationFrame(() => { layout(); track.scrollLeft = centres[2] - middle; bend(); });
  }

  // ── Film wall ─────────────────────────────────────────────────────────────
  const wall = $('[data-wall]');
  if (wall) {
    const films = $$('.wall__item', wall), more = $('[data-wall-more]'), pattern = ['a', 'b', 'c', 'c', 'c', 'b', 'a', 'c', 'c', 'c']; let kind = 'all', open = false;
    const arrange = () => {
      const show = films.filter(f => (kind === 'all' || f.dataset.kind === kind) && (open || kind !== 'all' || !f.classList.contains('is-later')));
      films.forEach(f => { f.hidden = !show.includes(f); });
      show.forEach((f, i) => { f.dataset.size = pattern[i % 10]; });
      const rest = show.length % 5; if (rest === 1) show[show.length - 1].dataset.size = 'w'; if (rest === 3 || rest === 4) show.slice(-(rest - 2)).forEach(f => { f.dataset.size = rest === 3 ? 'w' : 'h'; });
      // On phones films stand in pairs; one without a partner takes the whole row, so no gap is left beside it.
      let pair = null; show.forEach((f, i) => { delete f.dataset.lone; const wide = 'aw'.includes(f.dataset.size); if (wide && pair) pair.dataset.lone = ''; pair = wide || pair ? null : f; if (pair && i === show.length - 1) f.dataset.lone = ''; });
      more.hidden = open || kind !== 'all';
    };
    $$('[data-kind]', $('[data-wall-filters]')).forEach(b => b.addEventListener('click', () => {
      kind = b.dataset.kind; $$('[data-kind]', b.parentNode).forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      arrange(); films.forEach(f => { if (!f.hidden) develop(f, .2); });
    }));
    more.addEventListener('click', () => { open = true; arrange(); films.filter(f => f.classList.contains('is-later')).forEach(f => develop(f, 0)); });
    arrange();
  }

  // Covers develop out of noise once, and again for a moment under the pointer.
  const N = 128, M = 72, grain = new Float32Array(N * M * 3); for (let i = 0; i < grain.length; i++) grain[i] = Math.random() - .5;
  const small = d.createElement('canvas'), sp = small.getContext('2d', { willReadFrequently: true });
  function develop(card, from = 0) {
    const img = $('img', card);
    if (calm || !sp || card._busy || !img.complete || !img.naturalWidth) return;
    card._busy = true; let cover = card._cover;
    if (!cover) { cover = card._cover = d.createElement('canvas'); cover.width = N; cover.height = M; cover.className = 'noise'; cover.setAttribute('aria-hidden', 'true'); img.after(cover); }
    const pen = cover.getContext('2d'), out = pen.createImageData(N, M), ir = img.naturalWidth / img.naturalHeight, cr = card.clientWidth / Math.max(1, card.clientHeight);
    const sw = ir > cr ? img.naturalHeight * cr : img.naturalWidth, sh = ir > cr ? img.naturalHeight : img.naturalWidth / cr, sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
    const total = Math.round(16 * (1 - from)); let n = 0, tick = 0; cover.style.opacity = 1;
    const draw_ = () => {
      if (tick++ % 3) return requestAnimationFrame(draw_);
      const k = from + (1 - from) * n / total, a = k * k * (3 - 2 * k), low = Math.max(3, Math.round(N * Math.pow(2, -6 * (1 - Math.min(1, k * 1.15)))));
      small.width = low; small.height = Math.max(2, Math.round(low * M / N)); sp.imageSmoothingQuality = 'high'; sp.drawImage(img, sx, sy, sw, sh, 0, 0, small.width, small.height);
      pen.imageSmoothingEnabled = true; pen.drawImage(small, 0, 0, small.width, small.height, 0, 0, N, M);
      let px_; try { px_ = pen.getImageData(0, 0, N, M).data; } catch { cover.style.opacity = 0; card._busy = false; return; }
      const shift = Math.floor(Math.random() * N * M) * 3, s = 1 - a;
      for (let i = 0, j = 0; i < px_.length; i += 4, j += 3) { const q = (j + shift) % grain.length, m = (grain[q] + grain[q + 1] + grain[q + 2]) / 3; for (let c = 0; c < 3; c++) out.data[i + c] = px_[i + c] * (1 - s * .75) + s * (24 + 210 * (m * .5 + grain[q + c] * .5)); out.data[i + 3] = 255; }
      pen.putImageData(out, 0, 0);
      if (n++ < total) requestAnimationFrame(draw_); else { cover.style.opacity = 0; setTimeout(() => { card._busy = false; }, 350); }
    };
    draw_();
  }
  const covers = $$('[data-develop-cover]');
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(en => { if (!en.isIntersecting) return; io.unobserve(en.target); const img = $('img', en.target); const run = () => develop(en.target); if (img.complete) run(); else img.addEventListener('load', run, { once: true }); }), { threshold: .25 });
    covers.forEach(c => { io.observe(c); c.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') develop(c, .55); }); });
  }
})();
