/* The SEO page. A light with four scores in orbit, the journey of one search told by scrolling, and an example page the visitor improves. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-sx]'); if (!K || !root) return;
  const { $, $$, clamp, mix, ease, put, calm, rtl } = K, TAU = Math.PI * 2;

  // ── The light ──
  const lamp = $('[data-sx-lamp]'), big = $('[data-sx-big]'), num = $('[data-sx-num]'), rings = $$('[data-sx-ring]'), say = $('[data-sx-say]'), nameEl = $('[data-sx-name]'), textEl = $('[data-sx-text]');
  const at = { x: 0, y: 0, r: 1, s: 1 }, spots = rings.map(() => [0, 0]), rnd = K.rng(20261225); let on = rings.findIndex(b => b.getAttribute('aria-pressed') === 'true'), beam = null, count = 0, hand = false;
  const scene = K.canvas($('[data-sx-canvas]'), () => { place(); if (calm) light(8, 0); }, { max: 1.5 });
  function place() {
    const o = root.getBoundingClientRect(), b = big.getBoundingClientRect(), l = lamp.getBoundingClientRect(); at.x = b.left - o.left + b.width / 2; at.y = b.top - o.top + b.height / 2; at.r = b.width / 2; at.s = l.width;
    rings.forEach((el, i) => { const q = el.firstElementChild.getBoundingClientRect(); spots[i] = [q.left - o.left + q.width / 2, q.top - o.top + q.height / 2]; });
  }
  new ResizeObserver(place).observe(lamp);
  // Orbits: a few bundles of fine lines. Each: half width, half height (parts of the lamp), tilt, strands, speed.
  const ORBITS = [[.74, .3, .23, 6, .16], [.5, .42, .3, 5, -.12], [.36, .17, .2, 4, .3], [1.02, .43, .2, 4, .07]], WIRES = Array.from({ length: 20 }, () => [rnd() * TAU, rnd() * Math.PI, .12 + rnd() * .3]);
  const SPARKS = Array.from({ length: 64 }, () => { const o = ORBITS[Math.floor(rnd() * 4)]; return [o, rnd() * TAU, .86 + rnd() * .34, .05 + rnd() * .16, .5 + rnd() * 1.4]; });
  function light(t) {
    const { c, w, h } = scene, { x, y, r, s } = at; if (!w || r < 5) return; c.clearRect(0, 0, w, h); c.globalCompositeOperation = 'lighter';
    // the beam looks at the chosen score
    const [bx, by] = spots[on], goal = Math.atan2(by - y, bx - x), far = Math.hypot(bx - x, by - y) + s * .16; if (beam === null) beam = goal; beam += Math.atan2(Math.sin(goal - beam), Math.cos(goal - beam)) * (calm ? 1 : .07);
    c.save(); c.translate(x, y); c.rotate(beam); const g = c.createLinearGradient(r * 1.02, 0, far, 0); g.addColorStop(0, 'rgba(81,217,184,.34)'); g.addColorStop(1, 'rgba(81,217,184,0)'); c.fillStyle = g; for (const k of [1, .62, .3]) { c.beginPath(); c.moveTo(r * 1.02, -r * .16 * k); c.lineTo(far, -s * .13 * k); c.lineTo(far, s * .13 * k); c.lineTo(r * 1.02, r * .16 * k); c.fill(); } c.restore();
    const glow = c.createRadialGradient(x, y, 0, x, y, r * 2.1), breath = .9 + Math.sin(t * .9) * .1; glow.addColorStop(0, `rgba(120,240,208,${.3 * breath})`); glow.addColorStop(.3, `rgba(20,150,116,${.26 * breath})`); glow.addColorStop(1, 'rgba(5,80,60,0)'); c.fillStyle = glow; c.fillRect(x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
    for (const [a, b, tilt, n, v] of ORBITS) { const turn = c.createConicGradient(t * v * 2.2, x, y); [[0, .75], [.12, .1], [.4, .04], [.56, .5], [.7, .06], [1, .75]].forEach(([p, o]) => turn.addColorStop(p, `rgba(126,236,208,${o})`)); c.strokeStyle = turn; for (let i = 0; i < n; i++) { const k = 1 + i * .018 + Math.sin(t * .4 + i * 1.7) * .008; c.lineWidth = i ? .7 : 1.7; c.globalAlpha = i ? .5 : .95; c.beginPath(); c.ellipse(x, y, a * s * k, b * s * k * (1 - i * .012), tilt + i * .006, 0, TAU); c.stroke(); } }
    c.lineWidth = .8; for (const [tilt, phase, o] of WIRES) { c.globalAlpha = o; c.strokeStyle = '#8AF0D4'; c.beginPath(); c.ellipse(x, y, r * .8, r * .8 * Math.abs(Math.cos(phase + t * .24)), tilt + t * .05, 0, TAU); c.stroke(); }
    c.fillStyle = '#C9FFEF'; for (const [[a, b, tilt], from, k, v, z] of SPARKS) { const q = from + t * v, ex = Math.cos(q) * a * s * k, ey = Math.sin(q) * b * s * k; c.globalAlpha = .2 + .6 * Math.abs(Math.sin(q * 2.3 + from)); c.beginPath(); c.arc(x + ex * Math.cos(tilt) - ey * Math.sin(tilt), y + ex * Math.sin(tilt) + ey * Math.cos(tilt), z, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  const value = i => Number(rings[i].style.getPropertyValue('--v'));
  function choose(i, by) {
    on = i; rings.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); nameEl.textContent = $('.sx-ring__name', rings[i]).textContent; textEl.textContent = $('[data-sx-line]', rings[i]).textContent;
    if (by) { hand = true; say.setAttribute('aria-live', 'polite'); } const v = value(i); cancelAnimationFrame(count); if (calm) { put(big, '--v', String(v)); num.textContent = v; light(8); return; }
    const began = performance.now(); big.style.setProperty('--v', '0'); requestAnimationFrame(() => big.style.setProperty('--v', String(v))); const run = now => { const p = ease(0, 1, (now - began) / 900); num.textContent = Math.round(v * p); if (p < 1) count = requestAnimationFrame(run); }; count = requestAnimationFrame(run);
  }
  rings.forEach((b, i) => { b.addEventListener('click', () => choose(i, true)); b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && on !== i) choose(i, true); }); });
  if (!calm) {
    const loop = K.loop(root, t => { light(t); scene.pace(); }); let turns = 0;
    // One quiet round through the four scores, then it rests. A hand on the rings ends it at once.
    const tour = setInterval(() => { if (hand || turns >= 4) { clearInterval(tour); return; } if (!loop.running) return; turns++; choose((on + 1) % 4); }, 4600);
  }
  K.quiet(root, $('[data-sj]'));

  // ── The journey of one search: a pure function of the scroll ──
  const sj = $('[data-sj]'), stage = $('[data-sj-stage]'), room = $('[data-sj-room]'), tags = $$('[data-sj-tag]'), you = $('[data-sj-you]'), ask = $('[data-sj-ask]'), query = $('[data-sj-query]'), stepsEl = $$('[data-sj-step]'), words = query.textContent;
  const N = 20, PLACE = [0, 1, 2, 3, 4], net = [[-.02, .04]], seed = K.rng(77); let p = 0;
  for (let tries = 0; net.length < N && tries < 4000; tries++) { const q = [(seed() - .5) * 1.78, (seed() - .5) * 1.62], gap = .27; if (q[0] > .5 && q[1] > .42) continue; /* the round buttons live there */ if (net.every(n => Math.hypot(n[0] - q[0], (n[1] - q[1]) * .82) > gap)) net.push(q); } while (net.length < N) net.push([(seed() - .5) * 1.7, (seed() - .5) * 1.5]);
  // The small light walks from the lower corner to the nearest page it has not seen; the last page has no link and stays dark.
  const route = [], lonely = net.reduce((a, n, i) => i && n[0] + n[1] * .8 > net[a][0] + net[a][1] * .8 ? i : a, 1), MATCH = [0, ...[4, 7, 12, 17, 9].filter(i => i !== lonely).slice(0, 4)]; { const left = new Set(net.map((_, i) => i).filter(i => i !== lonely)); let k = [...left].reduce((a, b) => net[b][0] < net[a][0] ? b : a); while (left.size) { left.delete(k); route.push(k); k = [...left].reduce((a, b) => a < 0 || Math.hypot(net[b][0] - net[k][0], net[b][1] - net[k][1]) < Math.hypot(net[a][0] - net[k][0], net[a][1] - net[k][1]) ? b : a, -1); } }
  const EXTRA = Array.from({ length: 9 }, () => [route[Math.floor(seed() * (N - 1))], route[Math.floor(seed() * (N - 1))]]).filter(([a, b]) => a !== b), seen = net.map((_, i) => i === lonely ? 9 : route.indexOf(i) / (N - 2));
  const table = K.canvas($('[data-sj-canvas]'), () => journey(p)), box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); };
  function journey(q) {
    p = q; const { c, w: W, h: H } = table; if (!W) return; c.clearRect(0, 0, W, H); const flip = rtl ? -1 : 1, cx = W / 2, cy = H / 2, U = Math.min(W * .47, H * .5), sx = Math.min(W * .46, H * .62), sy = H * .43;
    const walk = clamp((p - .015) / .175), zoom = ease(.2, .27, p) * (1 - ease(.41, .47, p)), file = ease(.42, .52, p), pick = ease(.66, .72, p), list = ease(.77, .87, p), top = ease(.87, .95, p), cw = U * .2, ch = cw * 1.26;
    // links
    const net2 = i => [cx + net[i][0] * sx * flip, cy + net[i][1] * sy], fade = 1 - ease(.19, .25, p); if (fade > .01) { c.lineWidth = 1; const line = (a, b, o) => { const [x1, y1] = net2(a), [x2, y2] = net2(b); c.strokeStyle = `rgba(153,239,214,${o * fade})`; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }; EXTRA.forEach(([a, b]) => line(a, b, .1)); route.forEach((k, i) => { if (i) line(route[i - 1], k, seen[k] < walk ? .62 : .16); }); }
    const rows = Math.min(H * .115, 66), wide = Math.min(W * .76, 520), listTop = cy - rows * 1.5;
    const card = i => {
      const mine = i === 0, m = MATCH.indexOf(i), [nx, ny] = net2(i), gx = cx + ((i * 7 % N) % 5 - 2) * cw * 1.42 * flip, gy = cy + rows * .3 + (Math.floor((i * 7 % N) / 5) - 1.5) * ch * 1.22; let x = mix(nx, gx, file), y = mix(ny, gy, file), w = cw, h = ch, o = 1, lit = mine ? 1 : seen[i] < walk ? .62 : .16;
      if (i === lonely) o = 1 - file; if (mine) { x = mix(x, cx, zoom); y = mix(y, cy, zoom); w = mix(w, U * .92, zoom); h = mix(h, U * 1.34, zoom); } else o *= 1 - zoom * .93;
      if (pick) { if (m < 0) o *= mix(1, .13, pick) * (1 - list); else lit = mix(lit, mine ? 1 : .85, pick); }
      if (list && m >= 0) { const slow = [2, 0, 1, 3, 4][m], now = mix(slow, PLACE[m], top); x = mix(x, cx, list); y = mix(y, listTop + now * rows * 1.16, list); w = mix(w, wide, list); h = mix(h, rows, list); }
      return { x, y, w, h, o, lit, mine, m };
    };
    const cards = net.map((_, i) => card(i)); for (const k of [...cards.slice(1), cards[0]]) {
      if (k.o < .01) continue; const { x, y, w, h, lit, mine, m } = k, L = x - w / 2, T = y - h / 2, flat = m >= 0 ? list : 0; c.globalAlpha = k.o; c.save(); if (mine) { c.shadowColor = 'rgba(81,217,184,.55)'; c.shadowBlur = 34; } c.fillStyle = mine ? '#EAFFF8' : `rgb(${mix(9, 176, lit) | 0},${mix(48, 226, lit) | 0},${mix(37, 208, lit) | 0})`; box(c, x, y, w, h, Math.min(16, w * .1)); c.fill(); c.restore();
      const ink = mine ? '#06513F' : '#02221A', bar = (bx, by, bw, bh, o = .7) => { c.globalAlpha = k.o * o; c.fillStyle = ink; const real = rtl ? 2 * x - bx - bw : bx; c.beginPath(); c.roundRect(real, by, Math.max(0, bw), bh, Math.min(bh / 2, 6)); c.fill(); };
      if (flat < 1) { const f = 1 - flat; bar(L + w * .12, T + h * .1, w * .56, h * .075, .95 * f); bar(L + w * .12, T + h * .23, w * .4, h * .045, .6 * f); for (let i = 0; i < 3; i++) bar(L + w * .12, T + h * (.33 + i * .065), w * [.76, .7, .48][i], h * .024, .42 * f); bar(L + w * .12, T + h * .56, w * .76, h * .24, .3 * f); bar(L + w * .12, T + h * .86, w * .3, h * .05, .8 * f); }
      if (flat > 0) { const r = h * .3; bar(L + h * .9, T + h * .26, w * .5, h * .15, .9 * flat); bar(L + h * .9, T + h * .58, w * .66, h * .09, .5 * flat); c.globalAlpha = k.o * flat; c.fillStyle = mine ? '#05916F' : 'rgba(2,34,26,.18)'; const nx = rtl ? 2 * x - L - h * .48 : L + h * .48; c.beginPath(); c.arc(nx, y, r, 0, TAU); c.fill(); c.fillStyle = mine ? '#fff' : '#02221A'; c.font = `600 ${h * .3}px "Open Sans", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(Math.round((y - listTop) / (rows * 1.16)) + 1), nx, y + 1); }
    }
    c.globalAlpha = 1;
    // the small light on its way
    if (fade > .01) { const s = walk * (route.length - 1), i = Math.min(route.length - 2, Math.floor(s)), [x1, y1] = net2(route[i]), [x2, y2] = net2(route[i + 1]), k = ease(0, 1, s - i), x = mix(x1, x2, k), y = mix(y1, y2, k), g = c.createRadialGradient(x, y, 0, x, y, 46); g.addColorStop(0, `rgba(255,255,255,${fade})`); g.addColorStop(.12, `rgba(190,255,236,${.8 * fade})`); g.addColorStop(1, 'rgba(81,217,184,0)'); c.fillStyle = g; c.fillRect(x - 46, y - 46, 92, 92); }
    // reading: a line of light goes down the page and names what it finds
    const me = cards[0], read = clamp((p - .265) / .125), scan = zoom * (read > 0 && read < 1 ? 1 : 0); if (scan > .5) { const y = me.y - me.h / 2 + me.h * read, g = c.createLinearGradient(0, y - 40, 0, y); g.addColorStop(0, 'rgba(81,217,184,0)'); g.addColorStop(1, 'rgba(81,217,184,.42)'); c.fillStyle = g; c.fillRect(me.x - me.w / 2, y - 40, me.w, 40); c.fillStyle = '#05916F'; c.fillRect(me.x - me.w / 2 - 10, y - 1, me.w + 20, 2); }
    const SPOT = [[.13, 1], [.25, -1], [.4, 1], [.68, -1], [.88, 1]]; tags.forEach((t, i) => { const [ty, side] = SPOT[i], o = zoom * ease(ty, ty + .08, read), tw = t.offsetWidth, edge = side * flip; put(t, 'opacity', o.toFixed(3)); if (o < .01) return; const x = clamp(edge > 0 ? me.x + me.w / 2 - tw * .28 : me.x - me.w / 2 - tw * .72, 8, W - tw - 8); put(t, 'transform', `translate(${x.toFixed(1)}px,${(me.y - me.h / 2 + me.h * ty - 18 + (1 - o) * 14).toFixed(1)}px)`); });
    const label = 1 - ease(.19, .24, p) + ease(.5, .55, p) * (1 - ease(.76, .8, p)) + ease(.93, .96, p); put(you, 'opacity', clamp(label).toFixed(3)); put(you, 'transform', `translate(${(p > .85 ? (rtl ? me.x - me.w / 2 + 14 : me.x + me.w / 2 - you.offsetWidth - 14) : me.x - you.offsetWidth / 2).toFixed(1)}px,${(p > .85 ? me.y - you.offsetHeight / 2 : me.y - me.h / 2 - 38).toFixed(1)}px)`);
    const asked = ease(.55, .6, p), typed = clamp((p - .59) / .07), lineText = words.slice(0, Math.round(words.length * typed)); put(ask, 'opacity', asked.toFixed(3)); if (query.textContent !== lineText) query.textContent = lineText; const askY = mix(H * .03, Math.max(H * .02, listTop - rows / 2 - ask.offsetHeight - 26), list); put(ask, 'transform', `translate(${((W - ask.offsetWidth) / 2).toFixed(1)}px,${(askY - (1 - asked) * 20).toFixed(1)}px)`);
    const s = p < .2 ? 0 : p < .42 ? 1 : p < .55 ? 2 : p < .77 ? 3 : 4; stepsEl.forEach((e, i) => e.classList.toggle('is-on', i === s));
  }
  if (calm) journey(1); else K.scrub(sj, stage, journey, .015);

  // ── The example page ──
  const sl = $('[data-sl]'), rowsEl = $$('.sl-row', sl), mine = $('[data-sl-mine]'), fixes = $$('[data-sl-fix]'), holder = $('[data-sl-list]'), nowEl = $('[data-sl-now]'), all = $('[data-sl-all]'), none = $('[data-sl-none]');
  function rank() {
    let power = 0; for (const f of fixes) { if (f.checked) power += Number(f.value); for (const e of $$(`[data-sl-on="${f.dataset.slFix}"]`, sl)) e.hidden = !f.checked; for (const e of $$(`[data-sl-off="${f.dataset.slFix}"]`, sl)) e.hidden = f.checked; }
    const before = rowsEl.map(r => r.getBoundingClientRect().top), order = [...rowsEl].sort((a, b) => (b === mine ? power : Number(b.dataset.slPower)) - (a === mine ? power : Number(a.dataset.slPower))); order.forEach((r, i) => { holder.append(r); $('[data-sl-place]', r).textContent = i + 1; }); nowEl.textContent = order.indexOf(mine) + 1;
    if (!calm) rowsEl.forEach((r, i) => { const d = before[i] - r.getBoundingClientRect().top; if (Math.abs(d) > 1) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.22,.8,.24,1)' }); });
    const full = fixes.every(f => f.checked); all.hidden = full; none.hidden = !full;
  }
  const set = v => { fixes.forEach(f => { f.checked = v; }); rank(); (v ? none : all).focus(); };
  fixes.forEach(f => f.addEventListener('change', rank)); all.addEventListener('click', () => set(true)); none.addEventListener('click', () => set(false)); rank();
})();
