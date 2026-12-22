/* A small poster press. A headline and a layout become four ink plates, which are printed on top of
   each other. Overlapping inks mix, the way they do on paper. Needs kit.js. */
(() => {
  'use strict';
  const K = window.CEREVIK.kit, { clamp, mix, rng } = K, TAU = Math.PI * 2;
  const INKS = {
    mint: { paper: '#EFFBF6', inks: ['#1FC19B', '#05664F', '#99EFD6', '#01140E'] }, leaf: { paper: '#F3FBF7', inks: ['#05916F', '#0A3D30', '#51D9B8', '#010F0B'] }, moss: { paper: '#DDF7EC', inks: ['#0BA981', '#02382B', '#99EFD6', '#01140E'] },
    sunrise: { paper: '#F6EFE0', inks: ['#FF5B49', '#00747C', '#FFC21A', '#1B1A19'] }, pool: { paper: '#F4F1EA', inks: ['#FF52A8', '#0A62D6', '#FFE23A', '#16171F'] },
    forest: { paper: '#F1F0E4', inks: ['#FF7A2F', '#0B7A4B', '#9BE4C4', '#132019'] }, market: { paper: '#F7EEE6', inks: ['#E8292F', '#5B3FD0', '#FFB38A', '#1A1420'] }
  };
  const LAYOUTS = ['sunrise', 'overprint', 'grid', 'ripple', 'arches', 'ribbon'];
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const AR = /[\u0600-\u06ff]/, family = (name, s) => AR.test(s) ? '"Noto Sans Arabic", "Segoe UI", Tahoma, Arial, sans-serif' : `"${name}", "Open Sans", Impact, sans-serif`;
  const tone = a => `rgba(0,0,0,${clamp(a).toFixed(3)})`;

  /** Splits a headline over a few lines that look balanced. */
  function wrap(text, most) {
    const words = text.trim().split(/\s+/).filter(Boolean); if (words.length <= most) return words; let best = [words.join(' ')], score = Infinity;
    for (let n = 1; n <= Math.min(most, words.length); n++) { const goal = text.length / n, out = []; let line = ''; for (const w of words) { if (line && out.length < n - 1 && (line + ' ' + w).length > goal * 1.18) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; } out.push(line); const longest = Math.max(...out.map(l => l.length)), s = longest * n ** .6 + (most === n ? 0 : 1); if (s < score) { score = s; best = out; } }
    return best;
  }
  /** Draws a line of text so that it fills a box exactly. */
  function fill(g, s, x, y, w, h, font, weight = 400) {
    const size = 200; g.save(); g.font = `${weight} ${size}px ${family(font, s)}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const m = g.measureText(s), tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    g.translate(x, y); g.scale(w / Math.max(1, tw), h / Math.max(1, th)); g.fillText(s, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent); g.restore();
  }
  /** Sets a headline at one size, as large as the box allows. Returns the height used. */
  function set(g, text, x, y, w, h, font, { weight = 400, lead = .92, align = 'left', from = 'top', most = 3 } = {}) {
    let lines = [text], top = 0; g.save(); g.font = `${weight} 100px ${family(font, text)}`; for (let n = 1; n <= most; n++) { const t = wrap(text, n), wide = Math.max(...t.map(l => g.measureText(l).width)), size = Math.min(w / wide * 100, h / (t.length * lead)); if (size > top * 1.04) { top = size; lines = t; } } g.restore(); g.save(); g.textBaseline = 'alphabetic'; g.font = `${weight} 100px ${family(font, lines.join(''))}`; const wide = Math.max(...lines.map(l => g.measureText(l).width)), size = Math.min(w / wide * 100, h / (lines.length * lead)), all = size * lead * lines.length; g.font = `${weight} ${size}px ${family(font, lines.join(''))}`; const rtl = AR.test(lines.join('')); if (rtl) align = 'right'; g.textAlign = align; const ox = align === 'left' ? x : align === 'right' ? x + w : x + w / 2, oy = from === 'top' ? y : y + h - all;
    lines.forEach((l, i) => g.fillText(l, ox, oy + size * lead * (i + .84))); g.restore(); return { size, all };
  }
  const upper = s => s.toLocaleUpperCase('en');

  const DRAW = {
    sunrise([a, b, c, k], W, H, t, r) {
      const wide = W > H * 1.25, u = Math.min(W, H) / 100, R = Math.min(W * .37, H * .31) * (wide ? 1.2 : 1), cx = wide ? W * .72 : W * .5, cy = wide ? H * .46 : H * .37;
      let g = c.createLinearGradient(0, 0, 0, H * .86); g.addColorStop(0, tone(.08)); g.addColorStop(1, tone(.92)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      a.fillStyle = tone(1); a.beginPath(); a.arc(cx, cy, R, 0, TAU); a.fill(); let y = cy + R * .1; for (let i = 0; i < 9; i++) { const h = R * (.026 + i * .0155); a.clearRect(cx - R * 1.1, y, R * 2.2, h); y += h + R * (.098 - i * .0055); }
      for (let i = 0; i < 3; i++) { const top = cy + R * (.62 + i * .3), amp = u * (6 + r() * 6), f = 1.2 + r() * 1.4, p = r() * TAU; g = b.createLinearGradient(0, top - amp, 0, top + R * .7); g.addColorStop(0, tone(.42 + i * .22)); g.addColorStop(1, tone(.8 + i * .1)); b.save(); b.globalCompositeOperation = 'destination-out'; b.fillStyle = '#000'; const path = () => { b.beginPath(); b.moveTo(0, H); for (let x = 0; x <= W; x += W / 60) b.lineTo(x, top + Math.sin(x / W * TAU * f + p) * amp + Math.sin(x / W * TAU * 2.7 + p * 2) * amp * .3); b.lineTo(W, H); b.closePath(); }; path(); b.fill(); b.restore(); b.fillStyle = g; path(); b.fill(); }
      const box = wide ? [W * .055, H * .2, W * .42, H * .7] : [W * .07, H * .66, W * .86, H * .285]; // The words are left out of every ink, so the paper itself is the headline.
      if (wide) { k.fillStyle = tone(1); set(k, upper(t), ...box, 'Anton', { lead: 1.04, from: 'bottom', most: 2 }); } else for (const g of [a, b, c]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; set(g, upper(t), ...box, 'Anton', { lead: 1.04, from: 'bottom', most: wide ? 2 : 3 }); g.restore(); }
    },
    overprint([a, b, c, k], W, H, t, r) {
      const lines = wrap(upper(t), W > H * 1.6 ? 2 : W > H ? 2 : 4), plates = [a, b, c], first = Math.floor(r() * 3), pad = Math.min(W, H) * .055, top = pad * 1.9, h = (H - top - pad) / (lines.length - (lines.length - 1) * .17), step = h * .83;
      lines.forEach((l, i) => { const g = plates[(first + i) % 3]; g.fillStyle = tone(1); fill(g, l, pad, top + i * step, W - pad * 2, h, 'Anton'); });
      if (lines.length < 3) { const g = plates[(first + 2) % 3]; g.fillStyle = tone(1); g.beginPath(); g.arc(W * (.3 + r() * .4), top + (H - top) * (.36 + r() * .2), Math.min(W, H) * .27, 0, TAU); g.fill(); }
    },
    grid([a, b, c, k], W, H, t, r) {
      const cell = Math.sqrt(W * H / (W > H * 1.8 || H > W * 1.8 ? 10 : 12)), nx = Math.max(2, Math.round(W / cell)), ny = Math.max(2, Math.round(H / cell)), sw = W / nx, sh = H / ny, inks = [a, b, c], want = Math.max(2, Math.ceil(nx * .66)), rows = ny > 2 ? 2 : 1, tx = 0, ty = ny - rows; let last = -1;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        if (x >= tx && x < tx + want && y >= ty) continue; let i = Math.floor(r() * 3); if (i === last) i = (i + 1) % 3; last = i;
        const put = (g, kind, turn, v) => { g.save(); g.translate(x * sw + sw / 2, y * sh + sh / 2); g.rotate(turn * TAU / 4); const w = turn % 2 ? sh : sw, h = turn % 2 ? sw : sh; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.fillStyle = tone(v); g.beginPath();
          if (kind === 0) g.ellipse(-w / 2, h / 2, w, h, 0, 0, TAU); else if (kind === 1) g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); else if (kind === 2) { g.moveTo(-w / 2, h / 2); g.lineTo(w / 2, h / 2); g.lineTo(w / 2, -h / 2); } else if (kind === 3) { for (let s = 0; s < 5; s++) g.rect(-w / 2, -h / 2 + h * s / 5, w, h / 10); } else if (kind === 4) { const q = g.createLinearGradient(-w / 2, 0, w / 2, 0); q.addColorStop(0, tone(.06)); q.addColorStop(1, tone(1)); g.fillStyle = q; g.rect(-w / 2, -h / 2, w, h); } else { g.ellipse(-w / 2, 0, w / 2, h / 2, 0, 0, TAU); g.ellipse(w / 2, 0, w / 2, h / 2, 0, 0, TAU); } g.fill(); g.restore(); };
        put(inks[i], Math.floor(r() * 6), Math.floor(r() * 4), 1); if (r() < .62) put(inks[(i + 1 + Math.floor(r() * 2)) % 3], Math.floor(r() * 5), Math.floor(r() * 4), r() < .5 ? 1 : .55);
      }
      k.fillStyle = tone(1); const pad = Math.min(sw, sh) * .12; set(k, t, tx * sw + pad * 1.1, ty * sh + pad, want * sw - pad * 2, rows * sh - pad * 2.2, 'Bricolage Grotesque', { weight: 800, lead: .94, from: 'bottom', most: W > H * 1.6 ? 2 : 3 });
    },
    ripple([a, b, c, k], W, H, t, r) {
      const u = Math.hypot(W, H), one = [W * (.2 + r() * .2), H * (.2 + r() * .14)], two = [W * (.66 + r() * .2), H * (.42 + r() * .16)], gap = u * .0215;
      const rings = (g, [x, y], n, thick) => { g.strokeStyle = tone(1); g.lineWidth = gap * thick; for (let i = 1; i < n; i++) { g.beginPath(); g.arc(x, y, i * gap, 0, TAU); g.stroke(); } }; rings(a, one, 56, .5); rings(b, two, 56, .5);
      c.fillStyle = tone(1); c.beginPath(); c.arc(mix(one[0], two[0], .5), mix(one[1], two[1], .5), Math.min(W, H) * .29, 0, TAU); c.fill();
      const pad = Math.min(W, H) * .07, box = [pad, H * (W > H * 1.3 ? .4 : .62), W * (W > H * 1.3 ? .5 : .86), H * (W > H * 1.3 ? .52 : .32)];
      k.fillStyle = tone(1); k.save(); const plate = [a, b]; const m = set(k, t, ...box, 'Unbounded', { weight: 800, lead: 1.02, from: 'bottom', most: W > H * 1.3 ? 2 : 3 }); k.restore(); // Rings stay clear of the words.
      for (const g of plate) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,1)'; g.fillRect(0, box[1] + box[3] - m.all - pad * .7, W, H); g.restore(); }
    },
    arches([a, b, c, k], W, H, t, r) {
      const wide = W > H * 1.25, n = 5, span = wide ? Math.min(W * .5, H * .96) : W * .86, x0 = wide ? W - span - H * .06 : W * .07, base = H * (wide ? 1 : .985), top = wide ? H * .08 : H * .33, step = span / (n * 2 + 1.2), flip = r() < .5;
      c.fillStyle = tone(1); c.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; const shape = (g, i) => { const w = span - i * step * 2, x = x0 + i * step, y = top + i * step * 1.02, R = w / 2; g.beginPath(); g.moveTo(x, base); g.lineTo(x, y + R); g.arc(x + R, y + R, R, Math.PI, 0); g.lineTo(x + w, base); g.closePath(); }; shape(c, 0); c.fill(); c.restore();
      for (let i = 0; i < n + 1; i++) { const w = span - i * step * 2; if (w <= 0) break; const g = i % 2 ? b : a, x = x0 + i * step, q = g.createLinearGradient(x, 0, x + w, 0), dir = (i % 2 === 0) === flip; q.addColorStop(0, tone(dir ? 1 : .12)); q.addColorStop(1, tone(dir ? .12 : 1)); for (const p of [a, b]) { p.save(); p.globalCompositeOperation = 'destination-out'; p.fillStyle = '#000'; shape(p, i); p.fill(); p.restore(); } g.fillStyle = q; shape(g, i); g.fill(); }
      k.fillStyle = tone(1); if (wide) set(k, t, H * .09, H * .14, W - span - H * .24, H * .76, 'Bricolage Grotesque', { weight: 800, lead: .92 }); else set(k, t, W * .07, H * .075, W * .86, H * .235, 'Bricolage Grotesque', { weight: 800, lead: .9, most: 2 });
    },
    ribbon([a, b, c, k], W, H, t, r) {
      const u = Math.min(W, H), R = u * .115, n = 420, p = Array.from({ length: 6 }, () => r() * TAU), wide = W > H * 1.25; let g = c.createLinearGradient(0, H, W, 0); g.addColorStop(0, tone(.75)); g.addColorStop(1, tone(.02)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const at = s => [W * (.5 + .4 * Math.sin(s * TAU * (wide ? 1.5 : 1) + p[0]) * (.7 + .3 * Math.sin(s * TAU * 2 + p[1]))), H * (wide ? .5 : .42) + H * (wide ? .34 : .33) * Math.sin(s * TAU * (wide ? 1 : 1.5) + p[2])];
      for (let i = 0; i <= n; i++) { const s = i / n, [x, y] = at(s), [x2, y2] = at(s + .004), ang = Math.atan2(y2 - y, x2 - x) + Math.PI / 2, rad = R * (.82 + .22 * Math.sin(s * TAU * 2 + p[3])), nx = Math.cos(ang) * rad, ny = Math.sin(ang) * rad;
        for (const q of [a, b, c]) { q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath(); q.arc(x, y, rad, 0, TAU); q.fill(); q.restore(); }
        const ga = a.createLinearGradient(x - nx, y - ny, x + nx, y + ny); ga.addColorStop(0, tone(1)); ga.addColorStop(.5, tone(.62)); ga.addColorStop(1, tone(.05)); a.fillStyle = ga; a.beginPath(); a.arc(x, y, rad, 0, TAU); a.fill();
        const gb = b.createLinearGradient(x - nx, y - ny, x + nx, y + ny); gb.addColorStop(0, tone(.04)); gb.addColorStop(.55, tone(.12)); gb.addColorStop(1, tone(.96)); b.fillStyle = gb; b.beginPath(); b.arc(x, y, rad, 0, TAU); b.fill(); }
      k.fillStyle = tone(1); set(k, upper(t), W * .06, H * (wide ? .36 : .66), W * (wide ? .6 : .88), H * (wide ? .57 : .28), 'Anton', { lead: 1.03, from: 'bottom', most: wide ? 2 : 3 });
    }
  };

  window.CEREVIK.poster = {
    INKS, LAYOUTS,
    fonts: () => Promise.all([K.font('Anton', 'anton-latin-400-normal.woff2'), K.font('Bricolage Grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', '200 800'), K.font('Unbounded', 'unbounded-latin-wght-normal.woff2', '200 900')]),
    /** Four plates in black; where a plate is dark, ink goes on the paper. */
    plates({ text = 'Make it clear', layout = 'sunrise', seed = 1, w = 900, h = 1200, no = 0 }) {
      const list = [0, 1, 2, 3].map(() => canvas(w, h)), g = list.map(c => c.getContext('2d')); DRAW[layout](g, w, h, String(text).trim() || 'Make it clear', rng(seed));
      // The small print every sheet carries.
      const u = Math.min(w, h) / 100, k = g[3]; if (layout === 'overprint' || layout === 'sunrise' || layout === 'ribbon') { k.fillStyle = '#000'; k.font = `600 ${u * 2.1}px "Open Sans", sans-serif`; k.fillStyle = '#000'; k.textAlign = 'left'; k.fillText('CEREVIK PRESS', u * 5.5, u * 7.4); k.textAlign = 'right'; k.fillText(no ? `No. ${String(no).padStart(2, '0')}` : '4 INKS', w - u * 5.5, u * 7.4); }
      return list;
    },
    /** Prints the plates with plain mixing, for small pictures and for browsers without WebGL. */
    flat(plates, set, { scale = 1, only } = {}) {
      const { paper, inks } = INKS[set], w = Math.round(plates[0].width * scale), h = Math.round(plates[0].height * scale), out = canvas(w, h), o = out.getContext('2d'); o.fillStyle = paper; o.fillRect(0, 0, w, h); o.globalCompositeOperation = 'multiply';
      plates.forEach((p, i) => { if (only && !only.includes(i)) return; o.drawImage(this.tint(p, inks[i], scale), 0, 0); }); return out;
    },
    tint(plate, ink, scale = 1) { const t = canvas(plate.width * scale, plate.height * scale), g = t.getContext('2d'); g.drawImage(plate, 0, 0, t.width, t.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = ink; g.fillRect(0, 0, t.width, t.height); return t; }
  };
})();
