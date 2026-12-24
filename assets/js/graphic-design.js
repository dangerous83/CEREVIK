/* The Graphic Design page: a press that prints the visitor's poster, and the plates behind it. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, P = window.CEREVIK?.poster, root = document.querySelector('[data-gd]'); if (!K || !P || !root) return;
  const { $, $$, clamp, mix, ease, put, say, calm, rtl } = K, form = $('[data-gd-desk]'), input = $('[data-gd-text]'), sheet = $('[data-gd-sheet]'), canvas = $('[data-gd-print]'), roller = $('[data-gd-roller]'), pile = $('[data-gd-pile]'), hint = $('.gd-hint');
  if (K.arabic && input.value === input.defaultValue) input.value = input.defaultValue = 'فكرة واضحة';
  const job = { text: input.value, layout: 'sunrise', inks: 'leaf', seed: 3, no: 6 }; let plates = null, sweep = [1, 1, 1, 1], off = [[0, 0], [0, 0], [0, 0], [0, 0]], pass = null, stale = true;

  // ── Printing: paper, four screens at their own angles, a little grain, and a magnifier ──
  const gl = K.gl(canvas, `
    uniform vec2 uRes;uniform float uTime,uCells;uniform sampler2D uPlates;uniform vec3 uPaper,uInk0,uInk1,uInk2,uInk3;uniform vec4 uSweep;uniform vec2 uOff0,uOff1,uOff2,uOff3;uniform vec4 uLens;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float cover(int i,vec2 uv){if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return 0.;vec2 q=vec2(float(i%2),float(1-i/2))*.5;return 1.-texture(uPlates,clamp(uv,.001,.999)*.5+q).r;}
    float dots(float v,vec2 p,float a){float s=sin(a),c=cos(a);vec2 q=mat2(c,-s,s,c)*p*6.28318;float t=(cos(q.x)+cos(q.y))*.25+.5,w=max(fwidth(t)*.8,.02);return smoothstep(t-w,t+w,v*1.06-.03)*step(.012,v);}
    vec3 sheet(vec2 uv,float zoom){
      vec2 p=uv*vec2(1.,uRes.y/uRes.x)*uCells;float top=1.-uv.y;vec2 g=uv*vec2(900.,1200.);
      vec3 col=uPaper*(1.-.035*n(g*.5)-.03*n(g*vec2(.05,.9)));float worn=.9+.1*n(g*.035);
      vec4 a=vec4(dots(cover(0,uv+uOff0),p,.2618),dots(cover(1,uv+uOff1),p,1.309),dots(cover(2,uv+uOff2),p,0.),dots(cover(3,uv+uOff3),p,.7854));
      a*=step(vec4(top),uSweep)*worn;a*=1.-.5*vec4(smoothstep(.8,.97,n(g*1.1+3.)),smoothstep(.8,.97,n(g*1.1+31.)),smoothstep(.8,.97,n(g*1.1+67.)),smoothstep(.86,.99,n(g*1.1+97.)));
      col*=mix(vec3(1),uInk0,a.x);col*=mix(vec3(1),uInk1,a.y);col*=mix(vec3(1),uInk2,a.z);col*=mix(vec3(1),uInk3,a.w);
      vec4 wet=exp(-pow((uSweep-top)*26.,vec4(2)))*step(uSweep,vec4(.999));col+=dot(wet*a,vec4(.16));return col;}
    void main(){vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.y/uRes.x;vec2 d=(uv-uLens.xy)*vec2(1.,asp);float r=length(d),R=uLens.z;vec3 col;
      if(r<R){float bulge=1.-.16*pow(r/R,3.);col=sheet(uLens.xy+(uv-uLens.xy)/uLens.w*bulge,uLens.w);float e=r/R;col*=1.-.34*smoothstep(.72,1.,e);col+=.14*smoothstep(.5,0.,length(d/R-vec2(-.42,.46)));}
      else{col=sheet(uv,1.);col*=1.-.4*smoothstep(R*1.3,R,length(d+vec2(-.008,.016)))*step(.001,R);}
      float ring=smoothstep(R*.085,R*.06,abs(r-R))*step(.001,R);col=mix(col,vec3(.1,.09,.08)+.5*pow(max(0.,dot(normalize(d+1e-5),normalize(vec2(-.5,.8)))),6.),ring);
      col*=1.03-.09*uv.x-.05*(1.-uv.y);outColor=vec4(col,1.);}`, { max: 2 });
  const flatCanvas = gl ? null : canvas.getContext('2d'); if (!gl) { sheet.classList.add('is-flat'); hint.classList.add('is-off'); }
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), lens = { x: .62, y: .6, r: 0, goal: 0, tx: .62, ty: .6 };

  function engrave() {
    plates = P.plates({ ...job }); if (gl) { const [w, h] = [plates[0].width, plates[0].height], atlas = document.createElement('canvas'); atlas.width = w * 2; atlas.height = h * 2; const a = atlas.getContext('2d'); a.fillStyle = '#fff'; a.fillRect(0, 0, w * 2, h * 2); plates.forEach((p, i) => a.drawImage(p, (i % 2) * w, Math.floor(i / 2) * h)); gl.texture('uPlates', atlas); }
    stale = true; render();
  }
  function render(t = 0) {
    if (!plates) return; const { paper, inks } = P.INKS[job.inks];
    if (!gl) { const only = [0, 1, 2, 3].filter(i => sweep[i] >= 1), f = P.flat(plates, job.inks, { scale: .8, only }); canvas.width = f.width; canvas.height = f.height; flatCanvas.drawImage(f, 0, 0); return; }
    gl.fit(); gl.set('uRes', gl.w, gl.h).set('uTime', t).set('uCells', 96).set('uPaper', rgb(paper)).set('uSweep', sweep).set('uLens', lens.x, lens.y, lens.r, 5.2); inks.forEach((ink, i) => gl.set(`uInk${i}`, rgb(ink)).set(`uOff${i}`, off[i])); gl.bind().draw();
  }
  const slip = () => off.map((_, i) => [(Math.random() - .5) * .02, (Math.random() - .5) * .014]);

  // ── The pile: earlier prints stay on the table ──
  const SPOTS = [[-24, -22, -9], [46, -30, 10], [-20, 30, 8], [54, 26, -8], [30, 48, 5]]; let spot = 0;
  function rest(picture, data) {
    picture.job = data; picture.className = 'is-top'; const [x, y, r] = SPOTS[spot++ % SPOTS.length]; picture.style.cssText = `--x:${x}%;--y:${y}%;--r:${r}deg`; pile.append(picture); while (pile.children.length > SPOTS.length) pile.firstElementChild.remove(); void picture.offsetWidth; requestAnimationFrame(() => picture.classList.remove('is-top'));
    picture.addEventListener('click', () => { const back = { ...picture.job }; keep(); picture.remove(); Object.assign(job, back); sync(); print(); });
  }
  const keep = () => rest(P.flat(plates, job.inks, { scale: .42 }), { ...job });
  function sync() { input.value = job.text; $(`input[name="gd-layout"][value="${job.layout}"]`).checked = true; $(`input[name="gd-inks"][value="${job.inks}"]`).checked = true; }

  /** A fresh sheet, then one roller pass for each ink. */
  function print() {
    job.no++; engrave(); if (calm) { sweep = [1, 1, 1, 1]; render(); return; }
    sweep = [0, 0, 0, 0]; off = slip(); render(); sheet.classList.remove('is-new'); void sheet.offsetWidth; sheet.classList.add('is-new'); pass = { t: -.5 };
  }
  function press(dt) {
    if (!pass) return; pass.t += dt; const each = .5, i = Math.floor(pass.t / each); if (pass.t < 0) { roller.classList.remove('is-on'); return; }
    if (i > 3) { sweep = [1, 1, 1, 1]; roller.classList.remove('is-on'); const s = Math.exp(-dt * 7); off = off.map(o => o.map(v => v * s)); if (Math.abs(off[0][0]) + Math.abs(off[1][0]) + Math.abs(off[2][1]) < .0004) { off = off.map(() => [0, 0]); pass = null; } if (!gl && pass) { pass = null; render(); } return; }
    const u = pass.t / each - i, k = u * u * (3 - 2 * u); sweep = [0, 1, 2, 3].map(n => n < i ? 1 : n === i ? k : 0); roller.classList.add('is-on'); put(roller, '--ink', P.INKS[job.inks].inks[i]); put(roller, '--p', k.toFixed(4)); if (!gl && i !== pass.i) { pass.i = i; render(); }
  }

  input.addEventListener('input', () => { clearTimeout(input.t); input.t = setTimeout(() => { job.text = input.value.trim() || input.defaultValue; engrave(); }, 220); });
  form.addEventListener('submit', e => { e.preventDefault(); keep(); print(); });
  form.addEventListener('change', e => { if (e.target.type !== 'radio') return; keep(); if (e.target.name === 'gd-layout') { job.layout = e.target.value; job.seed++; } else job.inks = e.target.value; print(); });
  $('[data-act="print"]').addEventListener('click', () => { keep(); job.seed++; print(); });
  $('[data-act="surprise"]').addEventListener('click', () => { keep(); const pick = (list, not) => { const o = list.filter(v => v !== not); return o[Math.floor(Math.random() * o.length)]; }; job.layout = pick(P.LAYOUTS, job.layout); job.inks = pick(Object.keys(P.INKS), job.inks); job.seed = Math.floor(Math.random() * 9999); sync(); print(); });
  $('[data-act="save"]').addEventListener('click', () => { const big = P.flat(P.plates({ ...job, w: 1800, h: 2400 }), job.inks); big.toBlob(blob => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cerevik-poster.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); });

  // ── The magnifier follows the pointer; on touch screens a tap puts it down ──
  const look = e => { const b = canvas.getBoundingClientRect(); lens.tx = clamp((e.clientX - b.left) / b.width); lens.ty = clamp(1 - (e.clientY - b.top) / b.height); lens.goal = .2; };
  if (gl) { canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { look(e); if (calm) { Object.assign(lens, { x: lens.tx, y: lens.ty, r: .2 }); render(); } } }); canvas.addEventListener('pointerdown', e => { look(e); if (calm) { Object.assign(lens, { x: lens.tx, y: lens.ty, r: .2 }); render(); } }); canvas.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { lens.goal = 0; if (calm) { lens.r = 0; render(); } } }); }
  let px = 0, py = 0, tx = 0, ty = 0; addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  P.fonts().then(() => {
    $$('[data-thumb]').forEach((c, i) => { const f = P.flat(P.plates({ text: job.text, layout: c.dataset.thumb, seed: 3 + i, w: 288, h: 384 }), Object.keys(P.INKS)[i % 4], { scale: 1 }); c.width = 144; c.height = 192; c.getContext('2d').drawImage(f, 0, 0, 144, 192); });
    const early = [['ribbon', 'mint', 11, 'Hello again'], ['overprint', 'jade', 4, 'Open late'], ['grid', 'leaf', 21, 'Grow good things'], ['arches', 'moss', 5, 'Come in'], ['ripple', 'mint', 8, 'Louder']];
    early.forEach(([layout, inks, seed, t], i) => { const data = { text: K.arabic ? job.text : t, layout, inks, seed, no: i + 1 }; rest(P.flat(P.plates(data), inks, { scale: .42 }), data); }); print();
  });
  if (!calm) K.loop(root, (t, dt) => {
    press(dt); const s = 1 - Math.exp(-dt * 12), p = 1 - Math.exp(-dt * 4); lens.x += (lens.tx - lens.x) * s; lens.y += (lens.ty - lens.y) * s; lens.r += (lens.goal - lens.r) * (1 - Math.exp(-dt * 9)); if (lens.r < .002) lens.r = 0;
    px += (tx - px) * p; py += (ty - py) * p; put(sheet, '--ty', `${(px * 5).toFixed(2)}deg`); put(sheet, '--tx', `${(-py * 4).toFixed(2)}deg`);
    if (gl && (pass || lens.r > 0 || lens.goal || render.live)) { render(t); render.live = pass || lens.r > 0; }
  });
  new ResizeObserver(() => render()).observe(canvas);

  // ── One idea, four plates, every size ──
  const section = $('[data-gd-plates]'), stage = $('[data-gd-stage]'), art = $('[data-gd-art]'), steps = $$('[data-gd-step]'); let film = [], whole = null, sizes = [], on = -1, last = 0;
  const FORMATS = [[1200, 400], [800, 800], [540, 960], [1050, 600]], view = K.canvas(art, () => scene(last));
  function cut() {
    stale = false; const { inks } = P.INKS[job.inks], base = P.plates({ ...job, w: 600, h: 800 }); film = base.map((p, i) => P.tint(p, inks[i])); whole = P.flat(base, job.inks);
    sizes = FORMATS.map(([w, h], i) => P.flat(P.plates({ ...job, w, h, seed: job.seed + i }), job.inks, { scale: .8 }));
  }
  function scene(p) {
    last = p; if (!plates) return; if (stale) cut(); const { c, w, h } = view, phone = w <= 900, { paper, inks } = P.INKS[job.inks]; c.clearRect(0, 0, w, h);
    const cx = phone ? w * .5 : w * (rtl ? .33 : .67), cy = phone ? h * .34 : h * .52, S = phone ? Math.min(w * .58, h * .3) : Math.min(w * .27, h * .5), flat = ease(.5, .68, p), out = ease(.73, .9, p), gap = S * mix(.34, 0, flat), H = S * 4 / 3;
    const ex = [mix(.86, 1, flat), mix(-.22, 0, flat)], ey = [mix(.42, 0, flat), mix(.46, 1, flat)], base = (dx, dy) => c.setTransform(view.d * ex[0], view.d * ex[1], view.d * ey[0], view.d * ey[1], view.d * (cx + dx), view.d * (cy + dy)), flatT = () => c.setTransform(view.d, 0, 0, view.d, 0, 0);
    if (out <= 0) {
      base(0, gap * 1.5); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 26; c.fillStyle = paper; c.fillRect(-S / 2, -H / 2, S, H); c.shadowColor = 'transparent';
      // The brief: the poster as a pale proof on the sheet, until the plates print it.
      const proof = .42 * (1 - ease(.5, .64, p)); if (proof > 0) { c.globalAlpha = proof; c.drawImage(whole, -S / 2, -H / 2, S, H); c.globalAlpha = 1; }
      const joined = ease(.66, .7, p);
      [3, 2, 1, 0].forEach((i, order) => { const come = i === 3 ? 1 : ease(.24 + (2 - i) * .07, .36 + (2 - i) * .07, p), lift = i === 3 ? 0 : (3 - i), wob = (1 - flat) * Math.sin(i * 2.1) * S * .02; if (come <= 0) return; base((1 - come) * w * .4 * (rtl ? -1 : 1) + wob, gap * 1.5 - gap * (lift + .75) * (i === 3 ? mix(1.1, 1, flat) : 1));
        c.globalAlpha = come * (1 - joined); c.fillStyle = `rgba(255,255,255,${(.1 * (1 - flat)).toFixed(3)})`; c.fillRect(-S / 2, -H / 2, S, H); c.strokeStyle = `rgba(255,255,255,${(.36 * (1 - flat)).toFixed(3)})`; c.lineWidth = 1; c.strokeRect(-S / 2, -H / 2, S, H); c.globalCompositeOperation = flat > .85 ? 'multiply' : 'source-over'; c.globalAlpha = come * (1 - joined) * (flat > .85 ? 1 : .94); c.drawImage(film[i], -S / 2, -H / 2, S, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        if (flat < .6) { flatT(); const X = cx + (1 - come) * w * .4 * (rtl ? -1 : 1) + ex[0] * (S / 2) + ey[0] * (-H / 2), Y = cy + gap * 1.5 - gap * (lift + .75) + ex[1] * (S / 2) + ey[1] * (-H / 2); c.globalAlpha = come * (1 - flat / .6); c.fillStyle = inks[i] === inks[3] ? '#EAFFF8' : inks[i]; c.beginPath(); c.arc(X + 16, Y + 4, 6, 0, 7); c.fill(); c.font = `600 ${phone ? 12.5 : 14}px "Open Sans", Arial, sans-serif`; c.fillStyle = '#EAFFF8'; c.textAlign = 'left'; c.textBaseline = 'middle'; if (!phone) c.fillText(`${say('Plate')} ${order + 1}`, X + 30, Y + 4.5); c.globalAlpha = 1; } });
      if (joined > 0) { base(0, 0); c.globalAlpha = joined; c.drawImage(whole, -S / 2, -H / 2, S, H); c.globalAlpha = 1; }
    } else {
      flatT(); const card = (img, x, y, iw, a) => { const ih = iw * img.height / img.width; c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 34; c.shadowOffsetY = 18; c.drawImage(img, x - iw / 2, y - ih / 2, iw, ih); c.restore(); };
      // Where each size lands: centre and width, as parts of the free area.
      const x0 = phone ? w * .04 : w * (rtl ? .015 : .4), rw = phone ? w * .92 : w * .585, y0 = 84, rh = (phone ? h * .56 : h - 20) - y0, unit = Math.min(rw, rh * 1.12), ax = x0 + rw / 2, at = (fx, fy) => [ax + (fx - .5) * unit, y0 + rh / 2 + (fy - .5) * unit * .9];
      [[.68, .15, .62], [.5, .6, .29], [.845, .65, .22], [.165, .83, .3]].forEach(([fx, fy, fw], i) => { const t = ease(.75 + i * .025, .88 + i * .025, p), [x, y] = at(fx, fy); if (t > 0) card(sizes[i], mix(cx, x, t), mix(cy, y, t), unit * fw * mix(.5, 1, t), Math.min(1, t * 2)); });
      const [mx, my] = at(.165, .37); card(whole, mix(cx, mx, out), mix(cy, my, out), mix(S, unit * .29, out), 1);
    }
    flatT(); const n = p < .22 ? 0 : p < .48 ? 1 : p < .73 ? 2 : 3; if (n !== on) { on = n; steps.forEach((li, i) => li.classList.toggle('is-on', i === n || calm)); }
  }
  if (calm) K.loop(section, () => { if (stale && plates) scene(1); }); else { let p = 0; K.scrub(section, stage, v => { p = v; scene(v); }); K.loop(section, () => { if (stale && plates) scene(p); }); }
  $('[data-idea-link]').addEventListener('click', e => { e.preventDefault(); K.idea(K.arabic ? `صممت ملصقاً على موقعكم.\nالعنوان: ${job.text}\n\nأريد حملة عن: ` : `I made a poster on your site.\nHeadline: ${job.text}\nLayout: ${job.layout}. Inks: ${P.INKS[job.inks].inks.slice(0, 3).join(', ')}\n\nI want a campaign for: `); location.href = `${K.root}${K.arabic ? 'ar/' : ''}contact.html?interest=graphic-design`; });
  K.quiet(root, section);
})();
