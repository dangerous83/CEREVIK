/* The Brand Identity page: a brand grows from a name, then its symbol is drawn step by step. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, B = window.CEREVIK?.brand, root = document.querySelector('[data-bi]'); if (!K || !B || !root) return;
  const { $, $$, clamp, mix, ease, put, say, calm, rtl } = K, scope = [root, $('[data-drawn]')];
  const plane = $('[data-plane]'), symbol = $('[data-mark]'), input = $('[data-bi-name]'), pad = $('[data-pad]'), rx = $('[data-pad-x]'), ry = $('[data-pad-y]'), moodOut = $('[data-mood-out]'), names = $$('[data-brand-name]'), hexes = $$('[data-hex]'), spec = $('[data-type-spec]');
  // Until a name is typed the page shows a sample; it is never sent on as the visitor's own brand.
  const sample = input.defaultValue, first = names.map(n => n.textContent);
  const goal = { b: rx.value / 100, f: ry.value / 100 }, now = { ...goal }; let name = input.value, turn = 0, brand = null, spin = 1, next = null, touched = false, stale = true, px = 0, py = 0, tx = 0, ty = 0;
  const MOOD = [['Calm and classic', 'Calm and modern', 'Calm and futuristic'], ['Balanced and classic', 'Balanced and modern', 'Balanced and futuristic'], ['Bold and classic', 'Bold and modern', 'Bold and futuristic']], third = v => v < .34 ? 0 : v < .67 ? 1 : 2;
  const mood = () => say(MOOD[third(goal.b)][third(goal.f)]);

  function paint() {
    brand = B.make({ name, bold: now.b, future: now.f, turn }); const { palette: p, type } = brand, k = spin < .5 ? 1 - ease(0, .5, spin) : ease(.5, 1, spin), a = spin < .5 ? ease(0, .5, spin) * 110 : (ease(.5, 1, spin) - 1) * 110;
    symbol.innerHTML = spin < 1 ? `<g transform="rotate(${a.toFixed(1)}) scale(${Math.max(.001, k).toFixed(3)})">${brand.art}</g>` : brand.art;
    for (const el of scope) { for (const key of ['main', 'deep', 'accent', 'paper', 'ink', 'on', 'stage', 'stage2']) put(el, `--b-${key}`, p[key]); put(el, '--bfont', `'${type.family}'`); put(el, '--bw', String(type.weight)); put(el, '--btrack', `${type.track}em`); put(el, '--bscale', String(type.scale)); put(el, '--fit', Math.min(1, 9 / Math.max(1, [...name].length)).toFixed(3)); }
    for (const h of hexes) h.textContent = p[h.dataset.hex].toUpperCase(); spec.textContent = `${type.family} ${type.weight}`; stale = true;
  }
  function dot() { put(pad, '--x', `${(rtl ? 1 - goal.b : goal.b) * 100}%`); put(pad, '--y', `${(1 - goal.f) * 100}%`); rx.value = Math.round(goal.b * 100); ry.value = Math.round(goal.f * 100); const m = mood(); moodOut.textContent = m; rx.setAttribute('aria-valuetext', m); ry.setAttribute('aria-valuetext', m); }
  function change(fn) { if (calm) { fn(); paint(); return; } if (next) { next = fn; return; } next = fn; spin = 0; }
  function rename() { const value = input.value.trim() || sample; names.forEach((n, i) => { n.textContent = value === sample ? first[i] : value; }); root.classList.toggle('is-named', value !== sample); $('[data-drawn-word]').textContent = value; clearTimeout(rename.t); rename.t = setTimeout(() => { if (value !== name) change(() => { name = value; turn = 0; }); }, 180); }
  input.addEventListener('input', () => { touched = true; rename(); }); input.addEventListener('focus', () => input.select()); $('[data-bi-desk]').addEventListener('submit', e => { e.preventDefault(); input.blur(); });
  $('[data-act="turn"]').addEventListener('click', () => { touched = true; change(() => { turn++; }); });
  const grab = p => { touched = true; goal.b = clamp(rtl ? 1 - p.x / p.w : p.x / p.w); goal.f = clamp(1 - p.y / p.h); dot(); if (calm) { Object.assign(now, goal); paint(); } }; K.drag(pad, { start: grab, move: grab });
  rx.addEventListener('input', () => { touched = true; goal.b = rx.value / 100; dot(); if (calm) { now.b = goal.b; paint(); } }); ry.addEventListener('input', () => { touched = true; goal.f = ry.value / 100; dot(); if (calm) { now.f = goal.f; paint(); } });
  $('[data-idea-link]').addEventListener('click', () => { const p = brand.palette, colours = [p.main, p.accent, p.deep, p.paper].map(v => v.toUpperCase()).join(', '); K.idea(K.arabic ? `جرّبت مولّد الهوية على موقعكم.${name === sample ? '' : `\nالاسم: ${name}`}\nالطابع: ${mood()}\nالألوان: ${colours}\nالخط: ${brand.type.family}\n\nنشاطي التجاري: ` : `I grew a brand on your site.${name === sample ? '' : `\nName: ${name}`}\nMood: ${mood()}\nColours: ${colours}\nType: ${brand.type.family}\n\nMy business: `); });

  // ── The table ──
  let k = 1, ox = 0, oy = 0;
  function fit() {
    const w = root.clientWidth, h = root.clientHeight, phone = w <= 900, desk = $('[data-bi-desk]');
    if (phone) { k = w / 900; oy = desk.offsetTop - w * .78; ox = rtl ? -w * .1 : -w * .42; }
    else { k = Math.min(w * .655 / 1500, h * .77 / 900); ox = rtl ? w * .015 : w - 1500 * k * 1.035; oy = Math.max(92, h * .134); }
  }
  new ResizeObserver(fit).observe(root); addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const place = t => { const sway = calm ? 0 : Math.sin(t * .35); put(plane, 'transform', `translate3d(${(ox - px * 26).toFixed(1)}px,${(oy - py * 18).toFixed(1)}px,0) scale(${k.toFixed(4)}) rotateX(${(27 - py * 5).toFixed(2)}deg) rotateY(${(px * 5 - 5).toFixed(2)}deg) rotateZ(${(-9 + sway * .7).toFixed(2)}deg)`); put(root, '--shine', (px * .6 + sway * .3).toFixed(3)); put(root, '--tilt', py.toFixed(3)); };

  // Until somebody touches it, the mood wanders once through all four corners.
  const TOUR = [[.66, .3], [.14, .16], [.2, .88], [.94, .92], [.66, .3]];
  B.fonts().then(() => { paint(); }); fit(); dot(); paint(); place(0); requestAnimationFrame(() => root.classList.add('is-set'));
  if (!calm) K.loop(root, (t, dt) => {
    if (!touched && t > 2.4 && t < 18.4) { const s = (t - 2.4) / 4, i = Math.min(3, Math.floor(s)), u = ease(.12, .88, s - i); goal.b = mix(TOUR[i][0], TOUR[i + 1][0], u); goal.f = mix(TOUR[i][1], TOUR[i + 1][1], u); dot(); }
    const s = 1 - Math.exp(-dt * 7), db = goal.b - now.b, df = goal.f - now.f, moving = Math.abs(db) + Math.abs(df) > .0012; if (moving) { now.b += db * s; now.f += df * s; }
    if (next || spin < 1) { const was = spin; spin = Math.min(1, spin + dt / .72); if (next && was < .5 && spin >= .5) { next(); next = null; } }
    if (moving || spin < 1 || paint.was < 1) paint(); paint.was = spin;
    const p = 1 - Math.exp(-dt * 4); px += (tx - px) * p; py += (ty - py) * p; place(t);
  });

  // ── Drawn, step by step ──
  const drawn = $('[data-drawn]'), stage = $('[data-drawn-stage]'), ideas = $('[data-drawn-ideas]'), hero = $('[data-drawn-hero]'), lineG = $('[data-drawn-line]'), guide = $('[data-drawn-guide]'), fillG = $('[data-drawn-fill]'), ringG = $('[data-drawn-ring]'), word = $('[data-drawn-word]'), steps = $$('[data-drawn-step]');
  const SPOTS = [[0, 0], [-300, -290], [0, -300], [300, -290], [-310, 0], [310, 0], [-300, 290], [0, 300], [300, 290]]; let cells = [], on = -1;
  function sketch() {
    stale = false; const m = brand; lineG.innerHTML = m.art.replaceAll('mk-a', 'mk-c').replaceAll('mk-b', 'mk-d'); fillG.innerHTML = m.art.replaceAll('mk-a', 'mk-e').replaceAll('mk-b', 'mk-f'); guide.innerHTML = m.guide;
    ideas.innerHTML = SPOTS.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="bi-idea">${(i ? B.make({ name, bold: clamp(now.b + (i % 3 - 1) * .3), future: clamp(now.f + ((i * 2) % 3 - 1) * .3), turn: turn + i }) : m).art.replaceAll('mk-', `mk-${i}`)}</g></g>`).join(''); cells = [...ideas.children].map(g => g.firstElementChild);
  }
  function scene(P) {
    if (stale) sketch(); const zoom = ease(.29, .44, P), lift = ease(.62, .74, P), big = mix(1.02, 3.1, zoom) * mix(1, .8, lift);
    cells.forEach((g, i) => { const t = ease(.015 + i * .017, .06 + i * .017, P); put(g, 'opacity', (t * (1 - (i ? zoom : ease(.29, .31, P))) * (i ? .8 : 1)).toFixed(3)); g.setAttribute('transform', `scale(${(mix(.8, 1.02, t) * (i ? 1 - zoom * .25 : 1)).toFixed(3)})`); });
    put(ringG, '--dash', (100 - ease(.2, .28, P) * 100).toFixed(1)); put(ringG, 'opacity', (1 - ease(.31, .37, P)).toFixed(3));
    hero.setAttribute('transform', `translate(0 ${(-lift * 78).toFixed(1)}) scale(${big.toFixed(3)})`); put(hero, 'opacity', P > .29 ? '1' : '0');
    put(guide, 'opacity', (ease(.37, .47, P) * (1 - ease(.64, .76, P))).toFixed(3)); guide.setAttribute('transform', `rotate(${((1 - ease(.37, .52, P)) * -40).toFixed(1)})`); put(lineG, 'opacity', (1 - ease(.54, .64, P)).toFixed(3)); put(fillG, 'opacity', ease(.52, .64, P).toFixed(3));
    put(word, 'opacity', ease(.64, .74, P).toFixed(3)); put(word, 'transform', `translateY(${((1 - ease(.64, .76, P)) * 40).toFixed(1)}px)`);
    const f = ease(.8, .96, P); put(drawn, '--flood', `${(f * 130).toFixed(1)}%`); stage.classList.toggle('is-flooded', f > .3);
    const n = P < .3 ? 0 : P < .53 ? 1 : P < .8 ? 2 : 3; if (n !== on) { on = n; steps.forEach((li, i) => li.classList.toggle('is-on', i === n || calm)); }
  }

  if (calm) scene(.78); else { let P = 0; K.scrub(drawn, stage, p => { P = p; scene(p); }, .16); K.loop(drawn, () => { if (stale) scene(P); }); }
  K.quiet(root, drawn);
})();
