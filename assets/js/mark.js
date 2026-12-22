/* A small identity engine. A name and two feelings (calm to bold, classic to future) give a symbol,
   a palette and a typeface. The same input always gives the same brand. Needs kit.js. */
(() => {
  'use strict';
  const { mix, clamp, hash, rng } = window.CEREVIK.kit, TAU = Math.PI * 2, n = v => Math.round(v * 100) / 100;
  const at = (r, a) => `${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}`;
  const shape = (d, tone, extra = '') => `<path d="${d}" fill="var(--m${tone})"${extra}/>`, stroke = (d, tone, w, cap = 'butt') => `<path d="${d}" fill="none" stroke="var(--m${tone})" stroke-width="${n(w)}" stroke-linecap="${cap}"/>`;
  const ring = r => `<circle r="${n(r)}"/>`, line = (x1, y1, x2, y2) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}"/>`;

  /* Each family draws inside a circle of radius 92 and also returns its construction lines. */
  const FAMILIES = {
    bloom(r, b, f) {
      const count = 3 + Math.floor(r() * 5), base = r() * TAU, len = 92, inner = mix(3, 17, f), wide = Math.min(mix(26, 45, b) * Math.sqrt(5 / count) * 1.12, 60), tip = mix(.1, .92, f), twist = mix(0, 30, f) * (r() < .5 ? -1 : 1), three = count % 2 ? 3 : 2; let art = '', guide = ring(92) + ring(inner + 3);
      const body = len - inner, d = `M0 ${n(-inner)}C${n(-wide * 1.08 + twist)} ${n(-inner - body * .3)} ${n(-wide * tip + twist * .5)} ${n(-len)} 0 ${-len}C${n(wide * tip + twist * .5)} ${n(-len)} ${n(wide * 1.08 + twist)} ${n(-inner - body * .3)} 0 ${n(-inner)}Z`;
      for (let i = 0; i < count; i++) { const a = i * 360 / count + base * 360 / TAU; art += `<g transform="rotate(${n(a)})">${shape(d, i % three + 1, ' style="mix-blend-mode:var(--blend,normal)"')}</g>`; guide += `<g transform="rotate(${n(a)})">${line(0, 0, 0, -104)}<ellipse cy="${n(-inner - body / 2)}" rx="${n(wide * .82)}" ry="${n(body / 2)}"/></g>`; }
      return { art, guide };
    },
    orbit(r, b, f) {
      const count = 3 + Math.floor(r() * 2), wide = mix(6.5, 14.5, b), gap = mix(10, 4.6, b), open = r() * TAU, spiral = mix(.1, 1.2, f) * (r() < .5 ? -1 : 1), cap = f > .5 ? 'round' : 'butt'; let art = '', guide = line(-104, 0, 104, 0) + line(0, -104, 0, 104), left = 92;
      for (let i = 0; i < count; i++) { const rad = 92 - wide / 2 - i * (wide + gap); if (rad < wide) break; const cut = mix(.5, 1.6, r()), from = open + i * spiral + cut / 2, to = from + TAU - cut; art += stroke(`M${at(rad, from)}A${n(rad)} ${n(rad)} 0 ${to - from > Math.PI ? 1 : 0} 1 ${at(rad, to)}`, i % 3 + 1, wide, cap); guide += ring(rad + wide / 2) + ring(rad - wide / 2) + line(0, 0, Math.cos(from) * 104, Math.sin(from) * 104); left = rad - wide / 2 - gap; }
      if (left > 4) art += `<circle r="${n(left * .82)}" fill="var(--m${count % 3 + 1})"/>`; return { art, guide };
    },
    tiles(r, b, f) {
      const g = r() < .45 ? 3 : 2, half = 84, gap = Math.max(-.5, mix(-1.6, 7, f)), s = (half * 2 - gap * (g - 1)) / g, hole = b > .8 ? 0 : mix(.6, .2, b / .8) * s, mirror = r() < .5; let art = '', guide = ''; const cells = [];
      for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) cells.push([x, y, Math.floor(r() * 5), Math.floor(r() * 4), 1 + Math.floor(r() * 3)]);
      if (mirror) cells.forEach(c => { if (c[0] >= g / 2) { const twin = cells.find(k => k[1] === c[1] && k[0] === g - 1 - c[0]); if (twin && twin !== c) { c[2] = twin[2]; c[3] = [1, 0, 3, 2][twin[3]]; c[4] = twin[4]; } } });
      for (const [x, y, kind, turn, tone] of cells) {
        const cx = -half + x * (s + gap) + s / 2, cy = -half + y * (s + gap) + s / 2, h = s / 2, k = hole; let d;
        // Quarter ring, half disc, full disc, leaf, block: all from the same corner logic.
        if (kind < 2) d = `M${n(-h)} ${n(h)}A${n(s)} ${n(s)} 0 0 1 ${n(h)} ${n(-h)}${k > .5 ? `V${n(-h + (s - k))}A${n(k)} ${n(k)} 0 0 0 ${n(-h + (s - k))} ${n(h)}Z` : `V${n(h)}Z`}`;
        else if (kind === 2) d = `M${n(-h)} ${n(h)}V${n(-h)}A${n(s)} ${n(s)} 0 0 1 ${n(h)} ${n(h)}Z`;
        else if (kind === 3) d = `M${n(-h)} ${n(-h)}H0A${n(h)} ${n(h)} 0 0 1 ${n(h)} 0V${n(h)}H0A${n(h)} ${n(h)} 0 0 1 ${n(-h)} 0Z`;
        else { const c = h * mix(.52, .98, b); d = `M${n(-c)} 0A${n(c)} ${n(c)} 0 1 1 ${n(c)} 0A${n(c)} ${n(c)} 0 1 1 ${n(-c)} 0Z`; }
        art += `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${turn * 90})">${shape(d, tone)}</g>`; guide += `<rect x="${n(cx - h)}" y="${n(cy - h)}" width="${n(s)}" height="${n(s)}"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(h)}"/>`;
      }
      return { art, guide: guide + line(-104, -half, 104, -half) + line(-104, half, 104, half) + line(-half, -104, -half, 104) + line(half, -104, half, 104) };
    },
    horizon(r, b, f) {
      const count = 4 + Math.floor(r() * 3), slant = mix(0, -34, f) * (r() < .5 ? 1 : -1), grow = r() < .5, R = 92; let y = -R, art = '', guide = ring(R); const gaps = [], bars = [];
      for (let i = 0; i < count; i++) { bars.push(1 + (grow ? i : count - i) * .55); gaps.push((1 + (grow ? count - i : i) * .4) * mix(1.15, .34, b)); } const total = bars.reduce((a, v) => a + v, 0) + gaps.slice(1).reduce((a, v) => a + v, 0), u = R * 2 / total;
      bars.forEach((v, i) => { const y1 = Math.max(-R + .01, y), y2 = Math.min(R - .01, y + v * u), x1 = Math.sqrt(R * R - y1 * y1), x2 = Math.sqrt(R * R - y2 * y2); art += shape(`M${n(-x1)} ${n(y1)}H${n(x1)}A${R} ${R} 0 0 1 ${n(x2)} ${n(y2)}H${n(-x2)}A${R} ${R} 0 0 1 ${n(-x1)} ${n(y1)}Z`, i % 3 + 1); guide += line(-104, y1, 104, y1) + line(-104, y2, 104, y2); y = y2 + (gaps[i + 1] || 0) * u; });
      const g = `rotate(${n(slant)})`; return { art: `<g transform="${g}">${art}</g>`, guide: `<g transform="${g}">${guide}</g>` };
    },
    knot(r, b, f) {
      const count = 2 + Math.floor(r() * 3), wide = mix(5, 16, b), rx = 92 - wide / 2, ry = rx * mix(.34, .62, f) * (count === 2 ? 1.12 : 1), base = r() * 180; let art = '', guide = ring(92);
      for (let i = 0; i < count; i++) { const a = n(base + i * 180 / count); art += `<g transform="rotate(${a})"><ellipse rx="${n(rx)}" ry="${n(ry)}" fill="none" stroke="var(--m${i % 3 + 1})" stroke-width="${n(wide)}" style="mix-blend-mode:var(--blend,normal)"/></g>`; guide += `<g transform="rotate(${a})"><ellipse rx="${n(rx + wide / 2)}" ry="${n(ry + wide / 2)}"/><ellipse rx="${n(rx - wide / 2)}" ry="${n(ry - wide / 2)}"/>${line(-104, 0, 104, 0)}</g>`; }
      return { art, guide };
    },
    initial(r, b, f, letter) {
      const cut = r() < .5, size = 150, text = `<text text-anchor="middle" y="${n(size * .36)}" font-size="${size}" style="font-family:var(--bfont);font-weight:var(--bw)">${letter}</text>`, slant = mix(0, 26, f), y = mix(-8, 14, r());
      const guide = ring(92) + line(-104, y - slant, 104, y + slant) + line(-104, -54, 104, -54) + line(-104, 54, 104, 54) + `<rect x="-92" y="-92" width="184" height="184"/>`;
      if (cut) { const gap = mix(3, 7, b), move = mix(8, 26, f); return { art: `<clipPath id="mk-a"><path d="M-130-130H130V${n(y + slant - gap / 2)}L-130 ${n(y - slant - gap / 2)}Z"/></clipPath><clipPath id="mk-b"><path d="M-130 ${n(y - slant + gap / 2)}L130 ${n(y + slant + gap / 2)}V130H-130Z"/></clipPath><g clip-path="url(#mk-a)" fill="var(--m1)">${text}</g><g transform="translate(${n(move)} 0)"><g clip-path="url(#mk-b)" fill="var(--m2)">${text}</g></g>`, guide }; }
      return { art: `<circle r="92" fill="var(--m1)"/><g fill="var(--m4)" transform="scale(.82)">${text}</g><circle cx="${n(mix(52, 66, f))}" cy="${n(mix(-52, -64, f))}" r="${n(mix(9, 19, b))}" fill="var(--m2)"/>`, guide };
    }
  };
  const ORDER = Object.keys(FAMILIES);

  // ── Colour: OKLCH in, honest hex out ──
  function rgb([L, C, H]) {
    for (let c = C; ; c -= .004) { const a = Math.max(0, c) * Math.cos(H * TAU / 360), b = Math.max(0, c) * Math.sin(H * TAU / 360), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; const v = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; if (c <= 0 || v.every(x => x > -.002 && x < 1.002)) return v.map(x => Math.round(clamp(x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055) * 255)); }
  }
  const hex = c => '#' + rgb(c).map(v => v.toString(16).padStart(2, '0')).join('');
  const light = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  // Every brand on this site grows in the CEREVIK world, so its colours come from the green family: forest, emerald, jade, mint, sea.
  const HUES = [160, 163, 166, 169, 172, 175, 178], SHIFT = [0, 5, -6, 9, 12, -9];
  function palette(r, b, f) {
    const h = HUES[Math.floor(r() * HUES.length)] + f * 6, turn = SHIFT[Math.floor(r() * SHIFT.length)], C = mix(mix(.075, .12, f), mix(.165, .235, f), b);
    const main = [mix(mix(.47, .7, f), mix(.55, .66, f), b), C, h], deep = [mix(.27, .23, b), mix(.045, .075, b), h], paper = [.966, .013, h + 24], accent = [mix(.86, .83, b), mix(.075, .15, b), h + turn], ink = [.21, .03, h];
    const p = Object.fromEntries(Object.entries({ main, deep, paper, accent, ink }).map(([k, v]) => [k, hex(v)])); p.on = light(p.main) > .32 ? p.deep : p.paper; p.stage = '#010F0B'; p.stage2 = '#0A5B47'; return p;
  }
  // ── Type: from an old-style serif to a wide geometric ──
  const face = (b, f) => f < .36 ? { family: 'Fraunces', weight: Math.round(mix(300, 860, b)), track: -.025, scale: 1 } : f < .68 ? { family: 'Bricolage Grotesque', weight: Math.round(mix(300, 800, b)), track: -.035, scale: 1 } : { family: 'Unbounded', weight: Math.round(mix(280, 860, b)), track: -.045, scale: .74 };
  const FILES = { Fraunces: ['fraunces-latin-wght-normal.woff2', '100 900'], 'Bricolage Grotesque': ['bricolage-grotesque-latin-wght-normal.woff2', '200 800'], Unbounded: ['unbounded-latin-wght-normal.woff2', '200 900'] }, loaded = new Set();

  window.CEREVIK.brand = {
    families: ORDER.length, light, hex,
    /** turn: 0 is the first idea for a name, 1 the second, and so on. */
    make({ name, bold = .5, future = .5, turn = 0 }) {
      const clean = String(name).trim() || 'A', seed = hash(clean.toLowerCase()), b = clamp(bold), f = clamp(future), first = [...clean][0].toUpperCase().replace(/[<&>]/g, 'A'), family = ORDER[(seed + turn) % ORDER.length], r = rng(seed + turn * 7919);
      const { art, guide } = FAMILIES[family](r, b, f, first); return { art, guide, family, palette: palette(rng(seed * 31 + Math.floor(turn / ORDER.length) * 977 + turn * 13), b, f), type: face(b, f), name: clean };
    },
    fonts(names = Object.keys(FILES)) { return Promise.all(names.filter(k => !loaded.has(k)).map(k => { loaded.add(k); return window.CEREVIK.kit.font(k, ...FILES[k]); })); }
  };
})();
