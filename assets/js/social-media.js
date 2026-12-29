/* The Social Media page: a phone that measures attention, then a week planned from what worked. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-sm]'); if (!K || !root) return;
  const { $, $$, clamp, mix, ease, put, say, calm, rtl } = K, B = window.CEREVIK.bo, feed = $('[data-sm-feed]'), phone = $('[data-sm-phone]'), field = $('[data-sm-field]'), timer = $('[data-sm-timer]'), thumb = $('[data-sm-thumb]'), verdict = $('[data-sm-verdict]'), posts = $$('[data-post]'), rows = Object.fromEntries($$('[data-row]').map(r => [r.dataset.row, r])), bubbles = $$('[data-bub]'), names = posts.map(p => p.dataset.post);
  const held = Object.fromEntries(names.map(n => [n, 0])); let mine = false, begun = false, now = null, demo = null, finished = false, total = 0;
  K.font('Anton', 'anton-latin-400-normal.woff2'); K.font('Bricolage Grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', '200 800'); K.font('Geist Mono', 'geist-mono-latin-wght-normal.woff2', '100 900');

  // ── Two posts are drawn live, in the phone and in their bubbles ──
  const arts = $$('[data-art]', root).map(el => ({ el, kind: el.dataset.art, view: K.canvas(el, null, { max: 1.5 }), box: el.closest('[data-post]') }));
  function wave(c, w, h, t) { c.fillStyle = '#021A13'; c.fillRect(0, 0, w, h); const C2 = ['#51D9B8', '#0BA981', '#99EFD6', '#EAFFF8']; c.lineCap = 'round'; for (let k = 0; k < 9; k++) { const u = (t * .32 + k / 9) % 1, r = u * Math.max(w, h) * .82, lw = w * .085 * Math.sin(u * Math.PI); if (lw < 1) continue; c.strokeStyle = C2[k % 4]; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 4.2 + k * 2.1 + t * .8, q = r * (1 + .13 * Math.sin(a * 5 + t * 3)), x = w / 2 + Math.cos(a) * q, y = h / 2 + Math.sin(a) * q; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); } }
  function drawArt(a, t) { a.view.fit(); const { c, w, h, d } = a.view; if (!w) return; c.setTransform(d, 0, 0, d, 0, 0); if (a.kind === 'motion') wave(c, w, h, t); else { const s = h * (a.box ? .00188 : .0021), y0 = h * (a.box ? .84 : .8); B.world(c, w, h, { mood: .72, way: t * 210, y0, cx: w * .46, s, t }); c.save(); c.translate(w * .46, y0); c.scale(s, -s); const u = t % 3.4, P = u > 2.2 ? B.jump((u - 2.2) / 1.2, .8, 0, 120) : B.walk(t * 1.5, .72, 0); B.draw(c, P, { mood: .72, seed: Math.floor(t * 8), look_x: .5, look_y: .1 }); c.restore(); } }

  // ── Attention ──
  function looking() { const box = feed.getBoundingClientRect(); let best = null, most = 0; for (const p of posts) { const b = p.getBoundingClientRect(), v = Math.min(b.bottom, box.bottom) - Math.max(b.top, box.top); if (v > most) { most = v; best = p.dataset.post; } } return most > box.height * .34 ? best : null; }
  const label = k => rows[k].querySelector('span').textContent;
  function table() {
    const order = [...names].sort((a, b) => held[b] - held[a] || names.indexOf(a) - names.indexOf(b)), top = Math.max(2.5, held[order[0]]); order.forEach((k, i) => { const r = rows[k]; put(r, '--rank', i); put(r.children[1], '--v', (held[k] / top).toFixed(3)); const s = `${held[k].toFixed(1)} ${say('s')}`; if (r.children[2].textContent !== s) r.children[2].textContent = s; r.classList.toggle('is-now', k === now && begun); });
    const seen = names.filter(k => held[k] > .25).length; if (mine && !finished && (seen >= 6 || feed.scrollTop + feed.clientHeight > feed.scrollHeight - 60)) { finished = true; } if (finished) { const k = order[0], s = held[k].toFixed(1); const line = K.arabic ? `أكثر ما أوقفك: ${label(k)}، ${s} ثانية.` : `${label(k)} held you longest: ${s} seconds.`; if (verdict.textContent !== line) verdict.textContent = line; }
  }
  function reset() { for (const k of names) held[k] = 0; begun = finished = false; total = 0; verdict.textContent = ''; }
  function claim() { if (mine) return; mine = true; demo = null; put(thumb, 'opacity', 0); reset(); begun = true; }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => feed.addEventListener(e, claim, { passive: true }));
  // A mouse can drag the feed too, with a little momentum
  // Reels are user-initiated and pause when another post or the page leaves view.
  const reels = $$('[data-sm-video]', feed);
  for (const v of reels) {
    const button = v.parentElement.querySelector('[data-sm-play]');
    button.addEventListener('click', () => { claim(); v.play().catch(() => {}); });
    v.addEventListener('play', () => { claim(); for (const other of reels) if (other !== v) other.pause(); button.hidden = true; });
    v.addEventListener('ended', () => { button.hidden = false; });
  }
  const reelObserver = new IntersectionObserver(entries => {
    for (const e of entries) if (e.intersectionRatio < .2) e.target.pause();
  }, { threshold: [.2] });
  reels.forEach(v => reelObserver.observe(v));
  document.addEventListener('visibilitychange', () => { if (document.hidden) reels.forEach(v => v.pause()); });
  let grab = null, glide = 0; feed.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.target.closest('button, video')) { grab = { y: e.clientY }; glide = 0; e.preventDefault(); feed.focus({ preventScroll: true }); } }); addEventListener('pointermove', e => { if (!grab) return; const d = grab.y - e.clientY; grab.y = e.clientY; feed.scrollTop += d; glide = mix(glide, d, .5); }); addEventListener('pointerup', () => { grab = null; });
  feed.addEventListener('click', e => { const like = e.target.closest('.sm-like'), vote = e.target.closest('[data-vote]'); if (like) like.setAttribute('aria-pressed', like.getAttribute('aria-pressed') !== 'true'); if (vote) vote.parentElement.querySelectorAll('[data-vote]').forEach(b => { b.classList.toggle('is-on', b === vote); b.setAttribute('aria-pressed', b === vote); }); });
  $('[data-act="again"]').addEventListener('click', () => { mine = true; demo = null; put(thumb, 'opacity', 0); glide = 0; reels.forEach(v => { v.pause(); if (v.readyState) v.currentTime = 0; v.parentElement.querySelector('[data-sm-play]').hidden = false; }); feed.scrollTo({ top: 0, behavior: 'instant' }); reset(); table(); });
  $('[data-idea-link]').addEventListener('click', () => { const best = [...names].sort((a, b) => held[b] - held[a]).filter(k => held[k] > .3).slice(0, 3).map(k => `${label(k)} (${held[k].toFixed(1)} ${say('s')})`).join(', '); K.idea(K.arabic ? `جرّبت الهاتف على موقعكم.\nأكثر ما أوقفني: ${best || '-'}\n\nأريد محتوى لـ: ` : `I tried the phone on your site.\nWhat held me longest: ${best || '-'}\n\nI want content for: `); });

  // ── The posts around the phone: longer looks, bigger bubbles. They push each other aside. ──
  const bod = bubbles.map((el, i) => ({ el, k: el.dataset.bub, x: 0, y: 0, vx: 0, vy: 0, r: 0, i })); let area = null;
  function place() { const w = field.clientWidth, h = field.clientHeight, f = field.getBoundingClientRect(), p = phone.getBoundingClientRect(), small = innerWidth <= 900; area = { w, h, small, phone: { x0: p.left - f.left, x1: p.right - f.left, y0: p.top - f.top, y1: p.bottom - f.top } }; const side = rtl ? -1 : 1, edge = side > 0 ? area.phone.x1 : area.phone.x0; area.cx = small ? w / 2 : (edge + (side > 0 ? w : 0)) / 2 + side * 6; area.cy = small ? (area.phone.y0 + area.phone.y1) / 2 : h * .54; area.unit = small ? w * .13 : Math.min(150, Math.abs((side > 0 ? w : 0) - edge) * .36); bod.forEach(b => { if (!b.x) { const a = b.i / bod.length * 6.283; b.x = area.cx + Math.cos(a) * area.unit * 1.2; b.y = area.cy + Math.sin(a) * area.unit * 1.6; } }); }
  function pack(dt, t) {
    if (!area) return; const top = Math.max(3, ...names.map(k => held[k])), { small } = area; let full = 0; for (const b of bod) { b.want = area.unit * (small ? .62 : .34 + .86 * Math.sqrt(held[b.k] / top)); full += b.want * b.want * Math.PI; } const room = (Math.abs((rtl ? 0 : area.w) - (rtl ? area.phone.x0 : area.phone.x1)) + 40) * (area.h - 100) * .6, fit = small ? 1 : Math.min(1, Math.sqrt(room / full)); for (const b of bod) b.r += (b.want * fit - b.r) * (1 - Math.exp(-dt * 5));
    for (let n = 0; n < 4; n++) { for (const b of bod) { if (small) { const col = b.i % 2 ? 1 : 0; b.vx += ((col ? area.w - area.unit * .2 : area.unit * .2) - b.x) * dt * 3.5; b.vy += (area.phone.y0 + (Math.floor(b.i / 2) + .5) / Math.ceil(bod.length / 2) * (area.phone.y1 - area.phone.y0) - b.y) * dt * 3.5; } else { b.vx += (area.cx - b.x) * dt * 1.7; b.vy += (area.cy - b.y) * dt * .85; } } if (!small) for (const a of bod) for (const b of bod) { if (a.i >= b.i) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, gap = a.r + b.r + 9 - d; if (gap > 0) { const f = gap / d * .5; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; } }
      if (!small) for (const b of bod) { const inside = rtl ? area.phone.x0 + 26 : area.phone.x1 - 26; if (rtl ? b.x + b.r > inside : b.x - b.r < inside) b.x = rtl ? inside - b.r : inside + b.r; b.y = clamp(b.y, 92 + b.r, area.h - b.r - 14); b.x = clamp(b.x, -b.r * .3, area.w + b.r * .3); } }
    const damp = Math.exp(-dt * 4.5); for (const b of bod) { b.vx *= damp; b.vy *= damp; b.x += b.vx * dt * 3; b.y += b.vy * dt * 3; put(b.el, 'transform', `translate3d(${b.x.toFixed(1)}px,${(b.y + Math.sin(t * .9 + b.i) * 4).toFixed(1)}px,0) scale(${(b.r / 100).toFixed(3)})`); }
  }
  new ResizeObserver(place).observe(root); place(); K.quiet(root, $('[data-pl]'));

  if (calm) { begun = true; mine = true; arts.forEach(a => drawArt(a, .35)); bod.forEach(b => { b.r = area.unit * .7; }); for (let i = 0; i < 160; i++) pack(.05, 0); setInterval(() => { if (document.hidden || root.getBoundingClientRect().bottom < 200) return; const k = looking(); if (k && feed.scrollTop > 4) { held[k] += .2; now = k; table(); } }, 200); table(); }
  else {
    // Until somebody scrolls, a borrowed thumb shows how it works.
    const beats = [4.5, 4.5, 1.2, 2.6, .8, 1.4, 2.2]; demo = { i: 0, wait: 4.5, from: 0, to: 0, t: 1 }; let px = 0, py = 0, tx = 0, ty = 0, flip = 0; root.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    K.loop(root, (t, dt) => {
      if (demo) { begun = true; if (demo.t < 1) { demo.t = Math.min(1, demo.t + dt / .62); const k = 1 - (1 - demo.t) ** 3; feed.scrollTop = mix(demo.from, demo.to, k); put(thumb, 'opacity', (Math.sin(demo.t * Math.PI) * .95).toFixed(2)); put(thumb, 'transform', `translateY(${(-k * 190).toFixed(0)}px)`); } else if ((demo.wait -= dt) < 0) { demo.i++; if (demo.i >= posts.length) { demo.i = 0; } demo.from = feed.scrollTop; demo.to = demo.i ? posts[demo.i].offsetTop - 8 : 0; demo.t = 0; demo.wait = demo.i < 2 ? 4.5 : beats[2 + (demo.i - 2) % 5]; } }
      if (!grab && Math.abs(glide) > .3) { feed.scrollTop += glide; glide *= Math.exp(-dt * 4.4); }
      const k = looking(); if (begun && k && !document.hidden) { held[k] += dt; total += dt; } now = k; if ((flip += dt) > .12) { flip = 0; table(); const s = k && begun ? `${held[k].toFixed(1)} ${say('s')}` : ''; if (s) timer.textContent = s; timer.classList.toggle('is-on', Boolean(s)); }
      const q = 1 - Math.exp(-dt * 4); px += (tx - px) * q; py += (ty - py) * q; put(phone, '--ry', `${(-7 * (rtl ? -1 : 1) + px * 6).toFixed(2)}deg`); put(phone, '--rx', `${(3 - py * 5).toFixed(2)}deg`); pack(dt, t); for (const a of arts) if (!a.box || a.box.dataset.post === k) drawArt(a, t);
    });
  }

  // ── The planner ──
  const section = $('[data-pl]'), stage = $('[data-pl-stage]'), cards = $$('[data-pl-card]'), days = $$('[data-pl-days] span'), steps = $$('[data-pl-step]'), TITLES = JSON.parse($('[data-pl-data]').textContent), who = $$('input[name="pl-business"]'), OLD = ['#3c5a50', '#2b4740', '#587067', '#3a5f55', '#4a6a5c', '#2f5047', '#5d7a70'];
  const RESULT = { restaurant: [92, 64, 71, 48, 58, 80, 36], clinic: [66, 74, 58, 90, 52, 82, 40], property: [94, 86, 60, 55, 49, 72, 44], shop: [84, 57, 76, 68, 93, 70, 47] }; let business = 'restaurant', prog = 0, on = -1; const seed = K.rng(12), mess = cards.map((_, i) => [((i % 5) + .12 + seed() * .76) / 5, ((i / 5 | 0) + .1 + seed() * .8) / 3, seed() - .5]);
  cards.forEach((c, i) => c.style.setProperty('--oc', OLD[(i * 3) % 7]));
  function fill() { const T = TITLES[business], R = RESULT[business], best = [...R.keys()].sort((a, b) => R[b] - R[a]).slice(0, 2); cards.forEach((c, i) => { const d = i % 7, src = i < 7 ? d : best.includes(d) ? d : [best[0], best[1]][[1, 4].indexOf(d)] ?? d; c.querySelector('[data-pl-title]').textContent = say(T[src]); if (i >= 7) { const from = cards[src]; c.className = from.className.replace(' is-best', '') + ' pl-card--next'; c.querySelector('small').textContent = from.querySelector('small').textContent; c.querySelector('.pl-card__art').innerHTML = from.querySelector('.pl-card__art').innerHTML; } else c.classList.toggle('is-best', best.includes(i) && prog > .8); c.res = R[d]; }); scene(prog); }
  who.forEach(r => r.addEventListener('change', () => { business = r.value; fill(); }));
  function scene(p) {
    prog = p; const w = stage.clientWidth, h = stage.clientHeight, small = innerWidth <= 900, cols = small ? 4 : 7, x0 = small ? 16 : rtl ? w * .035 : w * .36, x1 = small ? w - 16 : rtl ? w * .64 : w * .965, gap = small ? 9 : 12, cw = Math.min((x1 - x0 - gap * (cols - 1)) / cols, small ? 200 : (h - 330) / 2 / 1.46 * 1.12), H = cw * 1.46, span = cw * cols + gap * (cols - 1), left = (x0 + x1 - span) / 2; put(stage, '--cw', `${cw.toFixed(1)}px`);
    const keep = ease(.14, .24, p), plan = ease(.25, .43, p), create = v => ease(.5 + v * .02, .57 + v * .02, p), rate = ease(.78, .9, p), top = small ? 100 : h * .5 - H * .5 - (small ? 0 : 6), up = small ? 0 : 1; const R = RESULT[business], best = [...R.keys()].sort((a, b) => R[b] - R[a]).slice(0, 2);
    days.forEach((d, i) => { const c = i % cols, r = i / cols | 0; put(d, 'transform', `translate(${(left + (rtl ? cols - 1 - c : c) * (cw + gap)).toFixed(1)}px,${(small ? top + r * (H + 34) - 18 : top + H + 14).toFixed(1)}px)`); put(d, '--o', plan.toFixed(2)); });
    cards.forEach((c, i) => {
      const d = i % 7, next = i >= 7, [a, b, rot] = mess[i], col = d % cols, row = d / cols | 0, gx = left + (rtl ? cols - 1 - col : col) * (cw + gap), gy = small ? top + row * (H + 34) : next ? top + H + 44 : top, good = [0, 3, 5, 8, 10].includes(i), mx = x0 + a * (x1 - x0 - cw), my = (small ? 90 : 96) + b * ((small ? h * .52 : h - 120) - H - (small ? 90 : 60)); let x = mix(mx, gx, plan), y = mix(my, gy, plan), r = mix(rot * 34, 0, plan), s = 1, o = 1, fresh = plan, made = create(d);
      if (!good) { const drop = keep * (1 - plan); y += drop * h * .16; r += drop * rot * 40; o = 1 - .7 * keep * (1 - plan); } else s = 1 + .1 * keep * (1 - plan);
      if (next) { const n = ease(.86 + d * .008, .93 + d * .008, p); o *= mix(1, .34, plan) + (1 - .34) * n * plan; made = n; fresh = plan; y += (1 - n) * plan * 10; } put(c, 'transform', `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`); put(c, 'opacity', o.toFixed(3)); put(c, 'zIndex', good ? 2 : 1); put(c, '--new', fresh.toFixed(3)); put(c, '--art', made.toFixed(3));
      if (!next) { const bar = R[d] / 100 * (small ? 0 : Math.max(40, top - 150)) * rate; put(c, '--bar', bar.toFixed(1)); put(c, '--baro', small ? 0 : rate.toFixed(2)); c.classList.toggle('is-best', best.includes(d) && rate > .6); const out = c.querySelector('output'), text = best.includes(d) && rate > .6 ? say('Repeat this') : ''; if (out.textContent !== text) out.textContent = text; }
    });
    const n = p < .24 ? 0 : p < .49 ? 1 : p < .77 ? 2 : 3; if (n !== on) { on = n; steps.forEach((li, i) => li.classList.toggle('is-on', i === n || calm)); } void up;
  }
  fill(); new ResizeObserver(() => scene(prog)).observe(stage); if (calm) { prog = 1; fill(); } else K.scrub(section, stage, scene);
})();
