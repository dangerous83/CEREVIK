/* The Pricing page: the three petals of the symbol are a film, a website and a brand. A petal opens from the hinge with
   a picture of our work inside, light runs from it to the number, and the number counts to the new price. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-pr]'); if (!K || !root) return;
  const { $, $$, clamp, mix, ease, calm, rtl } = K, IDS = ['films', 'identity', 'websites'], H = [74, 19], view = $('[data-pr-view]'), desk = $('[data-pr-desk]'), aed = $('[data-pr-aed]'), usd = $('[data-pr-usd]'), say = $('[data-pr-say]'), send = $('[data-pr-send]');
  const BOX = [[-139, -99, 214, 119], [48, -135, 86, 162], [-105, 12, 180, 126]], CROP = [[.5, .5], [.5, .12], [0, 0]], LABEL = [[-104, 0], [126, 12], [10, 112]], SPREAD = [-.05, .07, -.045];
  const pics = new Map(), picture = src => { let p = pics.get(src); if (!p) { p = new Image(); p.decoding = 'async'; p.src = src; p.addEventListener('load', refresh); pics.set(src, p); } return p; }, ready = p => p && p.complete && p.naturalWidth > 0;

  const petals = IDS.map((id, i) => {
    const group = $(`[data-pr-group="${id}"]`), tag = $(`[data-pr-tag="${id}"]`), path = new Path2D(K.SYMBOL[i]), line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); line.setAttribute('d', K.SYMBOL[i]);
    // Veins fan out from the hinge and are tied together by short cross lines.
    const long = line.getTotalLength(), veins = new Path2D(), N = 15, tip = line.getPointAtLength(long * .5), ribs = [];
    for (let k = 0; k < N; k++) { const e = line.getPointAtLength(long * (.1 + .8 * k / (N - 1))), q = [mix(H[0], tip.x, .42) + (e.x - tip.x) * .16, mix(H[1], tip.y, .42) + (e.y - tip.y) * .16]; ribs.push(s => [(1 - s) ** 2 * H[0] + 2 * s * (1 - s) * q[0] + s * s * e.x, (1 - s) ** 2 * H[1] + 2 * s * (1 - s) * q[1] + s * s * e.y]); veins.moveTo(...H); veins.quadraticCurveTo(...q, e.x, e.y); }
    for (let k = 0; k < N - 1; k++) for (let s = .3 + (k % 2) * .06; s < .97; s += .125) { veins.moveTo(...ribs[k](s)); veins.lineTo(...ribs[k + 1](Math.min(.99, s + (k < N / 2 ? .05 : -.05)))); }
    const p = { id, i, group, tag, path, veins, on: i === 0, open: i === 0 ? 1 : 0, hover: 0, turn: 0, wave: 1, pic: '', old: '', fade: 1, get input() { return $('input:checked', group); } }; p.pic = p.input.dataset.picture; return p;
  });
  let active = petals[0], over = null, shown = [Number(aed.textContent.replace(/\D/g, '')), Number(usd.textContent.replace(/\D/g, ''))], count = null; const sparks = [], lean = { x: 0, y: 0, tx: 0, ty: 0 };
  const money = n => Math.round(n).toLocaleString('en-US'), write = () => { aed.textContent = money(shown[0]); usd.textContent = money(shown[1]); };

  // ── The picture ──
  const small = () => innerWidth <= 900, canvas = $('[data-pr-canvas]'), sheet = K.canvas(canvas, () => { place(); refresh(); }, { max: small() ? 2 : 1.5 }), at = { x: 0, y: 0, k: 1 }, sprite = document.createElement('canvas'), chance = K.rng(7), motes = Array.from({ length: small() ? 18 : 44 }, () => ({ x: chance(), y: chance(), s: 1 + chance() * 2.2, f: chance() * 6.28, v: .3 + chance() }));
  { sprite.width = sprite.height = 64; const s = sprite.getContext('2d'), g = s.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(240,255,250,1)'); g.addColorStop(.14, 'rgba(170,245,222,.85)'); g.addColorStop(.4, 'rgba(81,217,184,.2)'); g.addColorStop(1, 'rgba(5,145,111,0)'); s.fillStyle = g; s.fillRect(0, 0, 64, 64); }
  const glow = (c, x, y, r, a) => { c.globalAlpha = a; c.drawImage(sprite, x - r, y - r, r * 2, r * 2); };
  function place() {
    const a = canvas.getBoundingClientRect(), b = view.getBoundingClientRect(); if (!b.width) return;
    at.k = Math.min(b.width / 318, b.height / (small() ? 296 : 322)); at.x = b.left - a.left + b.width / 2 + 2 * at.k; at.y = b.top - a.top + b.height * (small() ? .5 : .47); at.vx = b.left - a.left; at.vy = b.top - a.top;
    for (const p of petals) { const t = p.tag, x = clamp(at.x - at.vx + LABEL[p.i][0] * at.k - t.offsetWidth / 2, 0, b.width - t.offsetWidth), y = clamp(at.y - at.vy + LABEL[p.i][1] * at.k - t.offsetHeight / 2, 0, b.height - t.offsetHeight); t.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
  }
  const pose = (c, p) => { const s = .97 + .05 * p.open + .02 * p.hover; c.translate(...H); c.rotate(p.turn); c.scale(s, s); c.translate(-H[0], -H[1]); };
  function cover(c, p, src, a) {
    const im = pics.get(src); if (!ready(im) || a <= 0) return; const [x, y, w, h] = BOX[p.i], k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (1.2 - .14 * p.open), W = im.naturalWidth * k, HH = im.naturalHeight * k;
    c.globalAlpha = a; c.drawImage(im, x - (W - w) * CROP[p.i][0], y - (HH - h) * CROP[p.i][1], W, HH);
  }
  function petal(c, p) {
    const lit = p.open, warm = p.hover; c.save(); pose(c, p);
    c.globalAlpha = 1; const g = c.createRadialGradient(...H, 4, ...H, 210); g.addColorStop(0, 'rgba(120,240,208,.5)'); g.addColorStop(.35, 'rgba(12,96,74,.42)'); g.addColorStop(1, 'rgba(4,46,35,.5)'); c.fillStyle = g; c.fill(p.path);
    c.save(); c.clip(p.path);
    if (lit > .01) {
      const R = 6 + 236 * lit; c.save(); c.beginPath(); c.arc(...H, R, 0, 7); c.clip(); if (p.fade < 1) cover(c, p, p.old, 1); cover(c, p, p.pic, p.fade); c.globalAlpha = .9; const s = c.createRadialGradient(...H, 0, ...H, 120); s.addColorStop(0, 'rgba(190,255,236,.95)'); s.addColorStop(.16, 'rgba(81,217,184,.5)'); s.addColorStop(.6, 'rgba(5,145,111,.1)'); s.addColorStop(1, 'rgba(5,145,111,0)'); c.fillStyle = s; c.fillRect(-150, -150, 300, 300); c.restore();
    }
    c.globalCompositeOperation = 'lighter'; c.lineWidth = .55; c.strokeStyle = '#7FF0CF'; c.globalAlpha = mix(.5 + .3 * warm, .13, lit); c.stroke(p.veins);
    if (p.wave < 1) { const R = 250 * p.wave; for (const [w, a] of [[26, .1], [9, .22], [2, .8]]) { c.globalAlpha = a * (1 - p.wave); c.lineWidth = w; c.strokeStyle = '#BFFCE8'; c.beginPath(); c.arc(...H, R, 0, 7); c.stroke(); } }
    c.restore(); c.globalCompositeOperation = 'lighter'; const e = .35 + .4 * lit + .25 * warm; for (const [w, a, col] of [[9, .05, '#51D9B8'], [4, .12, '#51D9B8'], [1.1, .85, '#A9F7DF']]) { c.lineWidth = w; c.globalAlpha = a * e; c.strokeStyle = col; c.stroke(p.path); }
    c.restore();
  }
  function draw(t) {
    const { c, w, h, d } = sheet; if (!w) return; c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h);
    const X = at.x + lean.x * 10, Y = at.y + lean.y * 8 + (calm ? 0 : Math.sin(t * .8) * at.k * 1.6);
    c.globalCompositeOperation = 'lighter'; for (const m of motes) glow(c, ((m.x + Math.sin(t * .05 * m.v + m.f) * .04) % 1) * w, (((m.y - t * .008 * m.v) % 1 + 1) % 1) * h, m.s * 3.2, .08 + .22 * (.5 + .5 * Math.sin(t * m.v + m.f)));
    // Fine rings of light around the symbol; one bright stretch travels along them.
    c.save(); c.translate(X, Y); c.scale(at.k, at.k); c.rotate(-.34); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-4, 10, 150 + i * 1.1, 56 + i * 2.6, 0, 0, 6.284); c.lineWidth = .4; c.globalAlpha = .13; c.strokeStyle = '#51D9B8'; c.stroke(); const a = t * .34 + i * .07; c.beginPath(); c.ellipse(-4, 10, 150 + i * 1.1, 56 + i * 2.6, 0, a, a + .9 + i * .05); c.lineWidth = .7; c.globalAlpha = .4; c.strokeStyle = '#C9FFEE'; c.stroke(); } c.restore();
    c.globalCompositeOperation = 'source-over'; c.save(); c.translate(X, Y); c.scale(at.k, at.k); for (const p of petals) { c.globalCompositeOperation = 'source-over'; petal(c, p); } c.restore();
    c.globalCompositeOperation = 'lighter'; const hx = X + H[0] * at.k, hy = Y + H[1] * at.k, beat = calm ? .5 : .5 + .5 * Math.sin(t * 1.7); glow(c, hx, hy, at.k * (44 + 10 * beat), .75); glow(c, hx, hy, at.k * 13, 1);
    for (const s of sparks) { const q = clamp(s.age / s.long), f = u => [(1 - u) ** 2 * s.a[0] + 2 * u * (1 - u) * s.b[0] + u * u * s.c[0], (1 - u) ** 2 * s.a[1] + 2 * u * (1 - u) * s.b[1] + u * u * s.c[1]], u = q * q * (3 - 2 * q), [x, y] = f(u), [x0, y0] = f(Math.max(0, u - .07)); if (s.age < 0) continue; c.globalAlpha = .7 * Math.min(1, (1 - q) * 5); c.lineWidth = s.r * .32; c.strokeStyle = '#A9F7DF'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); glow(c, x, y, s.r * 2.2, Math.min(1, (1 - q) * 5)); }
    c.globalAlpha = 1;
  }
  const near = (v, to, dt, speed) => mix(v, to, 1 - Math.exp(-dt * speed));
  function step(t, dt) {
    lean.x = near(lean.x, lean.tx, dt, 3); lean.y = near(lean.y, lean.ty, dt, 3);
    for (const p of petals) { p.open = near(p.open, p.on ? 1 : 0, dt, p.on ? 3.6 : 6); if (p.open < .004) p.open = 0; p.hover = near(p.hover, over === p ? 1 : 0, dt, 9); p.wave = Math.min(1, p.wave + dt * 1.15); if (ready(pics.get(p.pic))) p.fade = Math.min(1, p.fade + dt * 2.2); p.turn = near(p.turn, SPREAD[p.i] * (p.on ? 1 : .1) + Math.sin(t * .7 + p.i * 2) * .012 + lean.x * .02 * (p.i === 1 ? 1 : -1), dt, 5); }
    for (let i = sparks.length; i--;) if ((sparks[i].age += dt) > sparks[i].long) sparks.splice(i, 1);
    if (count) { count.t += dt; const q = ease(0, 1, clamp((count.t - .28) / .75)); shown = [mix(count.from[0], count.to[0], q), mix(count.from[1], count.to[1], q)]; if (q >= 1) { shown = count.to; count = null; } write(); }
    draw(t); sheet.pace();
  }
  function refresh() { if (calm) { for (const p of petals) { p.open = p.on ? 1 : 0; p.fade = p.wave = 1; p.turn = p.on ? SPREAD[p.i] : 0; } draw(0); } }
  function light(p) {
    p.wave = 0; if (calm) return; const a = canvas.getBoundingClientRect(), b = aed.getBoundingClientRect(), hinge = [at.x + H[0] * at.k, at.y + H[1] * at.k], [x, y, w, h] = BOX[p.i];
    if (b.bottom < 0 || b.top > innerHeight) return; for (let i = 0; i < 38; i++) sparks.push({ a: [at.x + (x + w * (.15 + Math.random() * .7)) * at.k, at.y + (y + h * (.2 + Math.random() * .6)) * at.k], b: [hinge[0] + (Math.random() - .5) * 160, hinge[1] + (Math.random() - .3) * 260], c: [b.left - a.left + Math.random() * b.width, b.top - a.top + b.height * (.3 + Math.random() * .5)], age: -Math.random() * .3, long: .65 + Math.random() * .5, r: 2 + Math.random() * 4 });
  }

  // ── The choice ──
  function total(quiet) {
    const on = petals.filter(p => p.on), to = on.reduce((s, p) => [s[0] + Number(p.input.dataset.aed), s[1] + Number(p.input.dataset.usd)], [0, 0]); if (calm || quiet) { shown = to; count = null; write(); } else count = { from: shown, to, t: 0 };
    for (const p of petals) { p.tag.setAttribute('aria-pressed', p.on); p.group.classList.toggle('is-open', p === active); }
    const lead = on.includes(active) ? active : on[0]; send.href = send.href.replace(/#.*$/, `#interest=${lead.input.dataset.interest}`); if (!quiet) say.textContent = `${$('.pr__from').textContent} ${$('.pr__cur').textContent} ${money(to[0])}`; refresh();
  }
  function touch(p) { if (!p.on) { p.on = true; active = p; light(p); } else if (p !== active) { active = p; p.wave = 0; } else if (petals.filter(q => q.on).length > 1) { p.on = false; active = petals.find(q => q.on); } else p.wave = 0; total(); }
  for (const p of petals) {
    p.tag.addEventListener('click', () => touch(p)); p.tag.addEventListener('pointerenter', () => { over = p; }); p.tag.addEventListener('pointerleave', () => { over = null; });
    p.group.addEventListener('change', () => { p.on = true; const next = p.input.dataset.picture; if (next !== p.pic) { p.old = p.pic; p.pic = next; p.fade = 0; picture(next); } light(p); total(); });
  }
  const probe = document.createElement('canvas').getContext('2d'), find = e => { const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left - at.x) / at.k, y = (e.clientY - b.top - at.y) / at.k; return petals.find(p => probe.isPointInPath(p.path, x, y)) || null; };
  view.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || e.target.closest('button')) return; over = find(e); view.style.cursor = over ? 'pointer' : ''; }); view.addEventListener('pointerleave', () => { over = null; }); view.addEventListener('click', e => { if (e.target.closest('button')) return; const p = find(e); if (p) touch(p); });
  root.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = root.getBoundingClientRect(); lean.tx = (e.clientX - b.left) / b.width * 2 - 1; lean.ty = (e.clientY - b.top) / Math.min(b.height, innerHeight) * 2 - 1; }, { passive: true });
  desk.addEventListener('submit', e => e.preventDefault());
  const words = p => { const l = p.input.closest('label'); return `${$('legend', p.group).textContent}: ${$('b', l).textContent}${rtl ? '، ' : ', '}${$('small', l).textContent}`; };
  send.addEventListener('click', () => { const on = petals.filter(p => p.on), sum = money(on.reduce((s, p) => s + Number(p.input.dataset.aed), 0)); K.idea(K.arabic ? `اخترت من صفحة الأسعار:\n${on.map(words).join('\n')}\nيبدأ من ${sum} درهم.` : `My choice on your Pricing page:\n${on.map(words).join('\n')}\nStarts from AED ${sum}.`); });
  $('[data-ls-send]')?.addEventListener('click', e => { const s = $('.lead', e.currentTarget.closest('.ls__text')).textContent, n = $('.ls__price .pr__sum b').textContent; K.idea(K.arabic ? `أريد باقة الانطلاق: ${s}\nتبدأ من ${n} درهم.` : `I want the launch set: ${s}\nStarts from AED ${n}.`); });

  root.classList.add('is-live'); for (const p of petals) picture(p.pic); new ResizeObserver(() => { place(); refresh(); }).observe(view); place(); total(true); K.quiet(root);
  if (!calm) { petals[0].open = 0; petals[0].wave = 0; K.loop(root, step); }
  addEventListener('load', () => setTimeout(() => $$('input', desk).forEach(i => picture(i.dataset.picture)), 1500), { once: true });
})();
