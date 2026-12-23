/* The homepage stage for browsers without WebGL2. Same interface as stage-gl.js:
   the symbol comes from prism.js, the loose light from field.js. */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {};
  const { sin, cos, min, max, floor, abs, PI } = Math, TAU = 2 * PI;
  const HUES = 4, LEVELS = 10, STRIDE = 5;
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  C.stage2D = canvas => {
    const pen = canvas.getContext('2d');
    if (!pen || !C.prism) return null;
    const symbol = C.prism(), stamps = {}, bins = Array.from({ length: HUES * LEVELS }, () => []);
    let w = 1, h = 1;

    const tone = (hue, light) => {
      const pair = light ? [[5, 158, 122], [0, 69, 56]] : hue < .5 ? [[5, 140, 107], [82, 242, 194]] : [[82, 242, 194], [237, 255, 247]];
      const t = light ? hue : (hue * 2) % 1.0001;
      return pair[0].map((v, i) => Math.round(mix(v, pair[1][i], t))).join(',');
    };
    function stamp(kind, hue, light) {
      const key = kind + hue + light;
      if (stamps[key]) return stamps[key];
      const c = document.createElement('canvas'), size = kind === 'mist' ? 160 : 64, q = c.getContext('2d'); c.width = c.height = size;
      const g = q.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2), ink = tone(hue, light);
      const stops = kind === 'dot' ? [[0, 1], [.3, 1], [1, 0]] : kind === 'mist' ? [[0, 1], [.35, .55], [.7, .14], [1, 0]] : [[0, 1], [.12, .68], [.35, .27], [.65, .04], [1, 0]];
      stops.forEach(([at, a]) => g.addColorStop(at, `rgba(${ink},${a})`));
      q.fillStyle = g; q.fillRect(0, 0, size, size);
      return stamps[key] = c;
    }

    // The ring: a few thin strands and one light with a long tail. It swells with the heartbeat and never jumps.
    function orbit(s, light, front) {
      const power = s.birth * (1 - ease(.05, .33, s.p));
      if (power < .01) return;
      pen.save(); pen.translate(s.cx, s.cy); pen.rotate(.36 - .05 * sin(s.t * .21)); pen.scale(1, .40 + .05 * sin(s.t * .17));
      const R = s.r * (1 + s.p * 2.6), beat = Math.exp(-((((s.t / 3.6) % 1 - .66) / .13) ** 2)), head = s.t * .58;
      pen.strokeStyle = light ? '#04805f' : '#5ff2cb'; pen.lineWidth = 1;
      for (let k = 0; k < 7; k++) { pen.beginPath(); pen.arc(0, 0, R * (1.32 + k * .035 + .012 * sin(s.t * .5 + k)), front ? 0 : PI, front ? PI : TAU); pen.globalAlpha = power * (.10 + .10 * beat) * (1 - abs(k - 3) * .18); pen.stroke(); }
      pen.strokeStyle = light ? '#025a44' : '#d9fff3';
      for (let k = 0; k < 64; k++) {
        const a = ((head - k * .045) % TAU + TAU) % TAU; if ((a < PI) !== front) continue;
        const q = k / 64; pen.beginPath(); pen.arc(0, 0, R * 1.42, a - .046, a + .002); pen.globalAlpha = power * .8 * (1 - q) ** 2 * min(1, (k + .5) / 5); pen.lineWidth = 1 + 2.4 * (1 - q); pen.stroke();
      }
      pen.restore();
    }

    function points({ data, count }, light) {
      bins.forEach(b => { b.length = 0; });
      for (let k = 0; k < count * STRIDE; k += STRIDE) {
        const size = data[k + 2], alpha = data[k + 3], hue = min(HUES - 1, floor(data[k + 4] * HUES));
        if (size > 3.2) {
          pen.globalAlpha = min(1, alpha);
          pen.drawImage(stamp(size > 9 ? 'glow' : 'dot', (hue + .5) / HUES, light), data[k] - size / 2, data[k + 1] - size / 2, size, size);
        } else bins[hue * LEVELS + min(LEVELS - 1, floor(alpha * LEVELS))].push(k);
      }
      bins.forEach((bin, b) => {
        if (!bin.length) return;
        pen.globalAlpha = min(1, (b % LEVELS + .6) / LEVELS * 1.15);
        pen.fillStyle = `rgb(${tone((floor(b / LEVELS) + .5) / HUES, light)})`;
        for (const k of bin) { const d = max(1, data[k + 2] * .82); pen.fillRect(data[k] - d / 2, data[k + 1] - d / 2, d, d); }
      });
    }

    function frame(s) {
      const light = !!s.day, glow = light ? 'source-over' : 'lighter';
      pen.globalCompositeOperation = 'source-over'; pen.globalAlpha = 1; pen.clearRect(0, 0, w, h);
      pen.globalCompositeOperation = glow;
      const fog = stamp('mist', .2, light);
      for (let i = 0; i < 5; i++) {
        const R = min(w, h) * (.75 + .3 * sin(i * 2.2)), a = i * 1.7 + s.t * .05 * (i % 2 ? 1 : -1);
        pen.globalAlpha = s.haze * (light ? .05 : .065) * (.7 + .3 * sin(s.t * .4 + i * 2));
        pen.drawImage(fog, s.cx + cos(a) * w * .27 - R, s.cy + sin(a * 1.3) * h * .24 - R * .7, R * 2, R * 1.4);
      }
      if (s.p < .98) {
        orbit(s, light, false);
        const k = s.p > 0 ? 1 : ease(0, .62, s.birth); // the petals grow out of the light
        pen.save(); pen.globalCompositeOperation = 'source-over'; pen.translate(s.cx + s.r * .569 * (1 - k), s.cy + s.r * .146 * (1 - k));
        if (k > .004) symbol(pen, { ...s, r: s.r * k, px: s.nx, py: s.ny, time: s.t, exit: 0 }, s.p, light);
        pen.restore();
        orbit(s, light, true);
      }
      if (s.call > .003) { // the light that waits, and its echoes
        const x = s.cx + s.r * .569, y = s.cy + s.r * .146, reach = min(h * .66, max(w * .46, h * .33)), R = s.r * .42 * (1 + .30 * s.heat) * s.tight, body = s.r * (.75 + .4 * s.heat + .06 * sin(s.t * 2.1)); pen.globalCompositeOperation = glow; pen.lineWidth = 1; pen.strokeStyle = light ? '#04805f' : '#7dffd9';
        for (let k = 0; k < 12; k++) { const r = ((s.pulse + floor(k / 3) * .25) % 1 + 1) % 1, q = reach * (.13 + .87 * r) * (1 + (k % 3 - 1) * (.012 + .05 * r)); pen.globalAlpha = s.rings * (1 - r) ** 1.45 * ease(0, .22, r) * (k % 3 === 1 ? .55 : .28); pen.beginPath(); pen.ellipse(x, y, q, q * .42, .36, 0, TAU); pen.stroke(); }
        for (let k = 0; k < 13; k++) { pen.globalAlpha = s.call * (.22 + .22 * sin(s.t * .9 + k * 1.7) ** 2); pen.beginPath(); pen.ellipse(x, y, max(.1, R * (.85 + .3 * ((k * .618) % 1))), max(.1, R * abs(cos(s.t * (.2 + .03 * k) * (k % 2 ? 1 : -1) + k * 2.4))), k * 1.1 + s.t * .09, 0, TAU); pen.stroke(); }
        pen.globalAlpha = s.call * .85 * (1 - ease(1, 2.4, s.tight)); pen.drawImage(stamp('glow', .5, light), x - body, y - body, body * 2, body * 2); pen.drawImage(stamp('glow', .9, light), x - body * .35, y - body * .35, body * .7, body * .7);
      }
      if (s.count) { pen.globalCompositeOperation = glow; points(s, light); }
      pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over';
    }
    return {
      kind: '2d', scale: 1, frame,
      resize(width, height) {
        w = width; h = height;
        const dpr = min(window.devicePixelRatio || 1, 1.5, 1900 / w);
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); pen.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      },
      clear() { pen.clearRect(0, 0, w, h); },
      ease: () => false
    };
  };
})();
