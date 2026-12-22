/* The Logo Branding page: a workbench of materials, then one logo from 16 pixels to 40 metres. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-lm]'); if (!K || !root) return;
  const { $, $$, clamp, mix, ease, put, calm, rtl } = K, slab = $('[data-lm-slab]'), canvas = $('[data-lm-canvas]'), still = $('[data-lm-still]'), input = $('[data-lm-initials]'), radios = $$('input[name="lm-material"]');
  const PETALS = K.SYMBOL.map(d => new Path2D(d)), NAMES = ['foil', 'neon', 'stone', 'thread', 'glass', 'paper'], GLOW = ['rgba(233,180,90,.22)', 'rgba(40,255,184,.24)', 'rgba(220,226,230,.16)', 'rgba(86,130,220,.2)', 'rgba(80,220,180,.2)', 'rgba(255,240,214,.18)'];
  let letters = '', now = 0, from = 0, turn = 1, age = 9, grid = [], last = 0, on = -1;
  const FONT = '"Bricolage Grotesque", "Noto Sans Arabic", "Open Sans", Arial, sans-serif';
  /** Draws the logo of the moment, centred, `size` wide at most. */
  function logo(c, size, color) {
    c.save(); c.fillStyle = color;
    if (!letters) { const k = size / 268; c.scale(k, k); for (const p of PETALS) c.fill(p); }
    else { c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `800 100px ${FONT}`; try { c.letterSpacing = '4px'; } catch { /* Older browsers keep normal spacing. */ } const m = c.measureText(letters), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(size / w, size * .92 / h); c.scale(k, k); c.fillText(letters, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
    c.restore();
  }

  // ── The bench ──
  const press = null, /* finished pictures instead of live materials: they took a minute to start on some computers */ light = { x: -.4, y: .5, z: .62 }, goal = { x: -.4, y: .5 }; let hands = 0, rx = 0, ry = 0;
  function cast() { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); logo(g, letters.length > 1 ? 392 : 356, '#000'); press?.shape(c); tiny(); }
  const show = time => press?.render({ time, light: [light.x, light.y, light.z], from, to: now, mix: turn, age });
  if (!press) { slab.classList.add('is-still'); still.hidden = false; $('.lm-own .k-text').hidden = true; }
  function pick(i) { if (i === now && turn >= 1) return; from = now; now = i; turn = calm ? 1 : 0; age = 0; root.style.setProperty('--glow', GLOW[i]); if (!press) still.src = `${K.root}assets/img/materials/${NAMES[i]}.webp`; else if (calm) { age = 9; show(3); } }
  radios.forEach(r => r.addEventListener('change', () => { hands = 1; pick(Number(r.value)); }));
  input.addEventListener('input', () => { letters = input.value.replace(/\s/g, '').toLocaleUpperCase('en').slice(0, 3); cast(); if (calm) show(3); }); $('[data-lm-desk]').addEventListener('submit', e => { e.preventDefault(); input.blur(); });
  const aim = e => { const b = canvas.getBoundingClientRect(); goal.x = clamp((e.clientX - b.left) / b.width * 2 - 1, -1.5, 1.5); goal.y = clamp(1 - (e.clientY - b.top) / b.height * 2, -1.5, 1.5); aim.at = performance.now(); if (calm) { light.x = goal.x; light.y = goal.y; show(3); } };
  root.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || e.target === canvas) aim(e); }, { passive: true }); canvas.addEventListener('pointerdown', aim);
  $('[data-idea-link]').addEventListener('click', () => { const m = $$('.lm-item b')[now].textContent; K.idea(K.arabic ? `جرّبت الشعار على موقعكم${letters ? ` بالأحرف: ${letters}` : ''}.\nالخامة التي أعجبتني: ${m}\n\nنشاطي التجاري: ` : `I tried a logo on your site${letters ? ` with the initials ${letters}` : ''}.\nThe material I liked: ${m}\n\nMy business: `); });
  root.style.setProperty('--glow', GLOW[0]);
  K.font('Bricolage Grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', '200 800').then(() => { if (letters) cast(); }); cast(); show(3);
  if (press) { new ResizeObserver(() => { if (calm) show(3); }).observe(canvas); }
  if (!calm) K.loop(root, (t, dt) => {
    // Until somebody picks a material, the bench shows them one after another.
    if (!hands && t > 5 && t - (pick.t || 0) > 5.2) { pick.t = t; const n = (now + 1) % 6; radios[n].checked = true; pick(n); }
    if (!aim.at || performance.now() - aim.at > 4000) { goal.x = Math.cos(t * .6) * .62; goal.y = .3 + Math.sin(t * .8) * .42; } const k = 1 - Math.exp(-dt * 6); light.x += (goal.x - light.x) * k; light.y += (goal.y - light.y) * k; turn = Math.min(1, turn + dt / 1.25); age += dt;
    const s = 1 - Math.exp(-dt * 5); rx += (light.y * 5 - rx) * s; ry += (light.x * 6 - ry) * s; put(slab, '--rx', `${rx.toFixed(2)}deg`); put(slab, '--ry', `${ry.toFixed(2)}deg`); show(t);
  });

  // ── One logo, seven sizes ──
  const section = $('[data-lz]'), stage = $('[data-lz-stage]'), steps = $$('[data-lz-step]');
  function tiny() { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d', { willReadFrequently: true }); g.translate(8, 8); logo(g, 15.4, '#000'); const d = g.getImageData(0, 0, 16, 16).data; grid = Array.from({ length: 256 }, (_, i) => d[i * 4 + 3] / 255); }
  const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }, disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, fade = (c, x1, y1, x2, y2, ...s) => { const g = c.createLinearGradient(x1, y1, x2, y2); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; }, glowOf = (c, x, y, r, a, b = 'rgba(0,0,0,0)') => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; }, shade = (c, on, x = 0, y = 8, b = 20, a = .4) => { c.shadowColor = on ? `rgba(0,0,0,${a})` : 'transparent'; c.shadowBlur = on ? b * shade.k : 0; c.shadowOffsetX = on ? x * shade.k : 0; c.shadowOffsetY = on ? y * shade.k : 0; };
  const MINT = '#51D9B8', PALE = '#99EFD6', DEEP = '#07382B';
  const WORLD = [
    c => { // Browser tab
      box(c, -1300, -900, 2600, 1800, 0, '#0f1a17'); box(c, -1300, -108, 2600, 1100, 0, '#1a2824'); box(c, -96, -96, 1000, 320, 34, '#2b3c37'); box(c, -760, -80, 620, 160, 30, '#213029'); disc(c, -690, 0, 42, '#56736a'); box(c, -620, -16, 340, 32, 16, '#456158');
      const s = 6.25; grid.forEach((a, i) => { const x = (i % 16 - 8) * s, y = (Math.floor(i / 16) - 8) * s; c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x + .25, y + .25, s - .5, s - .5); if (a > .04) { c.globalAlpha = Math.min(1, a * 1.1); c.fillStyle = MINT; c.fillRect(x + .25, y + .25, s - .5, s - .5); c.globalAlpha = 1; } });
      box(c, 96, -20, 480, 40, 20, '#dce9e4'); c.strokeStyle = '#8ba79d'; c.lineWidth = 7; c.beginPath(); c.moveTo(780, -22); c.lineTo(824, 22); c.moveTo(824, -22); c.lineTo(780, 22); c.stroke(); box(c, -700, 268, 1700, 128, 64, '#101a17'); box(c, -610, 316, 520, 32, 16, '#4b665d');
    },
    c => { // App icon
      box(c, -1400, -1000, 2800, 2000, 0, '#17130f'); c.fillStyle = glowOf(c, -200, -300, 1300, 'rgba(120,90,60,.35)'); c.fillRect(-1400, -1000, 2800, 2000); shade(c, true, 0, 40, 90, .7); box(c, -560, -1100, 1120, 2200, 150, '#0a0c0c'); shade(c, false); box(c, -528, -1068, 1056, 2136, 124, fade(c, -528, -900, 528, 900, '#0f5a47', '#083a4b', '#1b1440'));
      const T = ['#ff7a5c', '#f7c948', '#4f8cff', '#e9e4da', '#b06cff', '#22c1a0', '#ff5fa2', '#7d8b99']; let i = 0; for (let y = -3; y <= 3; y++) for (let x = -2; x <= 1; x++) { if (!x && !y) continue; const X = x * 250, Y = y * 292; box(c, X - 86, Y - 86, 172, 172, 42, T[(i = i + 3) % 8]); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); if (i % 4 === 0) c.arc(X, Y, 40, 0, 7); else if (i % 4 === 1) c.roundRect(X - 42, Y - 30, 84, 60, 14); else if (i % 4 === 2) { c.moveTo(X - 26, Y - 40); c.lineTo(X + 42, Y); c.lineTo(X - 26, Y + 40); } else { c.roundRect(X - 44, Y + 2, 22, 38, 6); c.roundRect(X - 11, Y - 24, 22, 64, 6); c.roundRect(X + 22, Y - 44, 22, 84, 6); } c.fill(); box(c, X - 46, Y + 108, 92, 14, 7, 'rgba(255,255,255,.5)'); }
      shade(c, true, 0, 14, 34, .5); box(c, -86, -86, 172, 172, 42, fade(c, 0, -86, 0, 86, '#0b4c3a', '#04231b')); shade(c, false); logo(c, 100, PALE); box(c, -46, 108, 92, 14, 7, '#fff');
    },
    c => { // Business card
      box(c, -1400, -1000, 2800, 2000, 0, '#2a2f2d'); c.fillStyle = glowOf(c, -300, -420, 1500, 'rgba(214,228,220,.34)'); c.fillRect(-1400, -1000, 2800, 2000);
      const card = (x, y, a, f, draw) => { c.save(); c.translate(x, y); c.rotate(a); shade(c, true, 10, 16, 30, .45); box(c, -188, -112, 376, 224, 7, f); shade(c, false); draw?.(); c.restore(); }, back = () => { c.save(); c.translate(-120, -56); logo(c, 38, '#0b4c3a'); c.restore(); box(c, -140, 14, 130, 13, 6, '#0b4c3a'); box(c, -140, 42, 190, 8, 4, '#aab8b2'); box(c, -140, 60, 160, 8, 4, '#aab8b2'); };
      card(-392, 206, -.34, '#f4f1ea', back); card(330, -262, .28, '#f4f1ea', back); card(-330, -240, .12, '#0b4c3a', () => logo(c, 84, PALE)); card(410, 210, -.16, '#0b4c3a', () => logo(c, 84, PALE)); card(16, 14, -.07, '#f4f1ea'); card(8, 7, -.035, '#0b4c3a'); card(0, 0, 0, fade(c, -188, -112, 188, 112, '#0f5a45', '#072f24')); logo(c, 100, fade(c, -50, -50, 50, 50, '#f8e2a6', '#c8913a', '#fbe9ba'));
      c.save(); c.translate(180, 330); c.rotate(-.3); shade(c, true, 6, 12, 20, .5); box(c, -330, -11, 600, 22, 11, '#121a18'); box(c, 40, -11, 14, 22, 0, '#d9a94b'); shade(c, false); c.restore();
    },
    c => { // Coffee cup
      box(c, -1500, -1000, 3000, 2000, 0, fade(c, 0, -900, 0, 500, '#c9a77c', '#e9d3b2')); for (const [x, y, r, a] of [[-620, -340, 150, .5], [-260, -470, 110, .4], [430, -400, 190, .5], [820, -200, 130, .4], [-980, -160, 170, .45]]) disc(c, x, y, r, `rgba(255,240,205,${a})`); box(c, -1500, 296, 3000, 900, 0, fade(c, 0, 296, 0, 700, '#7a4c2c', '#4a2b18')); box(c, -1500, 296, 3000, 7, 0, 'rgba(255,230,190,.4)');
      const cup = (x, k, main) => { c.save(); c.translate(x, 0); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(26, 302 / k * .98, 150, 20, 0, 0, 7); c.fill(); const body = (t, b, y1, y2, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(-t, y1); c.lineTo(t, y1); c.lineTo(b, y2); c.quadraticCurveTo(0, y2 + 14, -b, y2); c.closePath(); c.fill(); }; body(146, 104, -196, 292, fade(c, -146, 0, 146, 0, '#d8d3ca', '#ffffff', '#fbf8f2', '#b9b2a6')); body(137, 119, -92, 122, fade(c, -137, 0, 137, 0, '#0a4031', '#14735a', '#0f5b47', '#062a20')); box(c, -160, -226, 320, 40, 14, fade(c, -160, 0, 160, 0, '#1b1b1b', '#4b4b4b', '#111')); box(c, -132, -256, 264, 38, 14, fade(c, -132, 0, 132, 0, '#222', '#555', '#151515')); if (main) { c.save(); c.scale(1 / k, 1 / k); logo(c, 100, '#f4efe4'); c.restore(); } c.restore(); }; cup(420, .86, false); cup(0, 1, true);
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [-34, 10, 52]) { c.beginPath(); c.moveTo(x, -276); c.bezierCurveTo(x - 34, -320, x + 34, -352, x, -404); c.stroke(); }
    },
    c => { // Shopfront
      box(c, -1700, -1000, 3400, 2000, 0, fade(c, 0, -900, 0, 300, '#0a1730', '#29406b', '#d98a5b')); box(c, -1700, -560, 1210, 1000, 0, '#1a2230'); box(c, 490, -470, 1300, 900, 0, '#202a38'); for (let i = 0; i < 26; i++) box(c, i % 2 ? 540 + (i % 9) * 74 : -1180 + (i % 9) * 74, -430 + Math.floor(i / 5) * 92, 38, 52, 3, i % 3 ? 'rgba(255,214,140,.65)' : 'rgba(120,150,190,.25)');
      box(c, -490, -430, 980, 800, 0, fade(c, 0, -430, 0, 370, '#15513f', '#0b3227')); box(c, -430, -92, 860, 184, 6, '#062119'); box(c, -430, -92, 860, 4, 0, 'rgba(255,255,255,.2)'); c.fillStyle = glowOf(c, 0, 0, 250, 'rgba(120,255,215,.34)'); c.fillRect(-430, -92, 860, 184); logo(c, 100, '#dffff5');
      for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f5efe2' : '#1c8a6c'; c.beginPath(); c.moveTo(-430 + i * 66.2, 98); c.lineTo(-430 + (i + 1) * 66.2, 98); c.lineTo(-452 + (i + 1) * 69.6, 156); c.arc(-452 + (i + .5) * 69.6, 156, 34.8, 0, Math.PI); c.closePath(); c.fill(); }
      box(c, -410, 176, 560, 170, 4, fade(c, 0, 176, 0, 346, '#ffe2a6', '#f0ae5a')); for (const x of [-330, -190, -50, 80]) { disc(c, x, 214, 13, '#fff6dc'); box(c, x - 34, 276, 68, 70, 5, 'rgba(110,60,22,.65)'); } box(c, 196, 170, 190, 200, 4, '#0a241c'); box(c, 210, 184, 162, 130, 3, '#ffd693'); disc(c, 226, 340, 6, '#d9a94b'); box(c, -1700, 370, 3400, 700, 0, fade(c, 0, 370, 0, 640, '#3a3f49', '#1a1d24')); box(c, -1700, 370, 3400, 9, 0, '#6b7180');
      for (const x of [-452, 432]) { box(c, x - 26, 322, 52, 50, 5, '#c08a55'); for (let i = 0; i < 7; i++) disc(c, x + Math.cos(i * 2.4) * 27, 296 + Math.sin(i * 2.4) * 24, 22, i % 2 ? '#2f8f63' : '#1f6e4b'); } const p = (x, f) => { disc(c, x, 238, 13, '#e8b48c'); box(c, x - 18, 254, 36, 68, 15, f); box(c, x - 14, 312, 12, 62, 5, '#1b2230'); box(c, x + 2, 312, 12, 62, 5, '#1b2230'); }; p(-560, '#f2c66d'); p(-522, '#c2503e');
    },
    c => { // Delivery van
      box(c, -1800, -1000, 3600, 2000, 0, fade(c, 0, -700, 0, 80, '#7cc4d8', '#e8f3ea')); disc(c, 420, -260, 74, '#fff3cf'); const r = K.rng(9); for (let i = 0; i < 24; i++) { const w = 70 + r() * 90, h = 120 + r() * 230, x = -1500 + i * 128; box(c, x, 70 - h, w, h, 2, ['#9db9bd', '#87a7ad', '#b2c8c7'][i % 3]); for (let k = 0; k < 10; k++) box(c, x + 10 + (k % 3) * w / 3.4, 84 - h + Math.floor(k / 3) * 32, w / 6, 15, 1, 'rgba(255,255,255,.4)'); }
      box(c, -1800, 66, 3600, 30, 0, '#5f9c74'); for (let i = 0; i < 14; i++) { const x = -1400 + i * 212; box(c, x - 4, 20, 8, 60, 2, '#6d4a30'); disc(c, x, -4, 34, '#3f8a5f'); disc(c, x + 20, 14, 24, '#57a374'); } box(c, -1800, 92, 3600, 700, 0, '#39424a'); for (let i = 0; i < 18; i++) box(c, -1700 + i * 200, 152, 104, 7, 2, '#e8dfc4');
      c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(24, 119, 196, 11, 0, 0, 7); c.fill(); c.fillStyle = fade(c, 0, -80, 0, 100, '#17876a', '#0a4d3b'); c.beginPath(); c.moveTo(-158, -66); c.quadraticCurveTo(-158, -80, -144, -80); c.lineTo(112, -80); c.quadraticCurveTo(132, -80, 146, -62); c.lineTo(178, -18); c.lineTo(202, 0); c.quadraticCurveTo(212, 8, 212, 26); c.lineTo(212, 88); c.lineTo(-158, 88); c.closePath(); c.fill(); c.fillStyle = '#bfe6ea'; c.beginPath(); c.moveTo(86, -62); c.lineTo(114, -62); c.quadraticCurveTo(126, -62, 134, -50); c.lineTo(160, -10); c.lineTo(86, -10); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(74, -78); c.lineTo(74, 86); c.moveTo(172, -8); c.lineTo(172, 86); c.stroke(); box(c, 198, 22, 14, 20, 4, '#fff3b8'); box(c, -158, 62, 370, 14, 2, '#f2c66d'); logo(c, 100, '#f3fffb');
      for (const x of [-92, 148]) { disc(c, x, 92, 27, '#14181b'); disc(c, x, 92, 14, '#c5ccd0'); disc(c, x, 92, 5, '#5c6468'); }
    },
    c => { // Rooftop, seen from above
      box(c, -1900, -1200, 3800, 2400, 0, '#3f6f53'); const r = K.rng(21); c.fillStyle = '#444b50'; for (let x = -1800; x < 1900; x += 330) c.fillRect(x - 24, -1200, 48, 2400); for (let y = -1140; y < 1200; y += 270) c.fillRect(-1900, y - 24, 3800, 48);
      for (let i = -6; i < 6; i++) for (let j = -5; j < 5; j++) { const x = -1800 + (i + 6) * 330 + 24, y = -1140 + (j + 5) * 270 + 24, main = x < 0 && x + 282 > 0 && y < 0 && y + 222 > 0; if (main) continue; if (r() < .16) { for (let k = 0; k < 13; k++) disc(c, x + 24 + r() * 232, y + 20 + r() * 178, 9 + r() * 11, ['#2e5d42', '#4c8a63', '#5fa074'][k % 3]); continue; } const n = r() < .5 ? 1 : 2; for (let k = 0; k < n; k++) { const w = n === 1 ? 246 : 116, X = x + 18 + k * 130, h = 120 + r() * 72; box(c, X + 13, y + 22, w, h, 2, 'rgba(0,0,0,.3)'); box(c, X, y + 12, w, h, 2, ['#c9c4b8', '#a9b2b5', '#d9d2c2', '#8e989c', '#b98e74'][Math.floor(r() * 5)]); box(c, X + 9, y + 21, w - 18, h - 18, 1, 'rgba(255,255,255,.14)'); box(c, X + 18, y + 30, 26, 18, 2, 'rgba(0,0,0,.2)'); } }
      box(c, -118, -80, 270, 212, 3, 'rgba(0,0,0,.34)'); box(c, -138, -102, 270, 206, 3, '#dfe5e1'); box(c, -129, -93, 252, 188, 2, '#0c4a39'); logo(c, 100, '#eafff8'); for (const [x, y] of [[-112, -78], [-88, -78], [92, 66], [92, 44]]) { box(c, x, y, 17, 14, 2, '#9fb0aa'); disc(c, x + 8.5, y + 7, 4.4, '#53645e'); }
      for (let i = 0; i < 90; i++) { const v = i % 2, line = v ? -1800 + Math.floor(r() * 11) * 330 : -1140 + Math.floor(r() * 9) * 270, pos = -1800 + r() * 3600, side = r() < .5 ? -12 : 5, f = ['#f5f5f2', '#d24b3c', '#f2c66d', '#4e8fd0', '#2b3034'][i % 5]; if (v) box(c, line + side, pos, 7, 14, 2, f); else box(c, pos, line + side, 14, 7, 2, f); }
      c.save(); c.translate(250, -190); c.rotate(.5); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 9, 74, 0, 0, 7); c.ellipse(0, -4, 78, 10, 0, 0, 7); c.ellipse(0, 62, 28, 6, 0, 0, 7); c.fill(); c.restore();
    }
  ];
  const STEP = Math.log(5); let view = null; view = K.canvas($('[data-lz-art]'), () => { if (view) scene(last); });
  function scene(p) {
    last = p; const { c, w, h, d } = view; if (!w) return; const phone = w <= 900, z = clamp(p * 6.45 - .2, 0, 6), i = Math.min(5, Math.floor(z)), f = z - i, S = phone ? Math.min(w * .232, h * .14) : Math.min(w * .128, h * .205), cx = phone ? w * .5 : w * (rtl ? .31 : .69), cy = phone ? h * .4 : h * .5; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    // The next world comes from far too close; the present one shrinks into its logo.
    const e = f < .16 ? 0 : f > .84 ? 1 : ease(.16, .84, f), draw = (n, k, a) => { if (n > 6 || a <= .003) return; const s = S / 100 * k; shade.k = s * d; c.globalAlpha = a; if (a < 1) { const m = draw.b ||= document.createElement('canvas'); if (m.width !== c.canvas.width || m.height !== c.canvas.height) { m.width = c.canvas.width; m.height = c.canvas.height; } const g = m.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, m.width, m.height); g.setTransform(d * s, 0, 0, d * s, d * cx, d * cy); WORLD[n](g); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(m, 0, 0); c.setTransform(d, 0, 0, d, 0, 0); } else { c.save(); c.translate(cx, cy); c.scale(s, s); WORLD[n](c); c.restore(); } c.globalAlpha = 1; };
    if (e > .3) draw(i + 1, Math.exp((1 - e) * STEP), 1); if (e < .72) draw(i, Math.exp(-e * STEP), 1 - ease(.38, .7, e));
    const n = Math.round(z); if (n !== on) { on = n; steps.forEach((li, k) => li.classList.toggle('is-on', k === n || calm)); }
  }
  tiny(); if (calm) scene(.38); else K.scrub(section, stage, scene); K.quiet(root, section);
})();
