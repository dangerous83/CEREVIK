/* ==========================================================================
   CEREVIK — living pictures on the AI Video page
   One small engine: a film becomes a texture, and every picture can dissolve into noise and come back.
   · The opening: ten people from our films, five at a time. Hold the button and they return to noise.
   · The process: one finished shot goes from words to a sketch, to noise, to film.
   Without WebGL2 (or with a slow graphics card) the same films simply play as videos.
   ========================================================================== */
(() => {
  'use strict';
  const d = document, C = window.CEREVIK = window.CEREVIK || {}, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, saving = !!navigator.connection?.saveData;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const scrollTop = () => C.scroll ? C.scroll.y : scrollY, onScroll = f => { if (C.scroll) C.scroll.on(f); else addEventListener('scroll', f, { passive: true }); };
  const offset = el => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };

  const VERT = `#version 300 es
in vec2 p; uniform vec4 uRect; uniform vec2 uRes; out vec2 v;
void main(){ v = p; vec2 q = (uRect.xy + p * uRect.zw) / uRes * 2. - 1.; gl_Position = vec4(q.x, -q.y, 0., 1.); }`;
  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec4 uCell; uniform vec2 uPx; uniform float uN, uT, uSeed, uLight, uSketch, uWipe, uEdge; in vec2 v; out vec4 o;
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 h3(vec2 p){ return vec3(h(p), h(p + 57.3), h(p + 113.9)); }
float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float lum(vec2 u, float l){ return dot(textureLod(uTex, u, l).rgb, vec3(.3, .59, .11)); }
void main(){
  vec2 uv = uCell.xy + v * uCell.zw, px = v * uPx;
  // Every small region wakes up at its own moment.
  float own = soft(px / 74. + uSeed) * .7 + h(floor(px / 11.) + uSeed) * .3, q = clamp(uN * 1.62 - own * .62, 0., 1.);
  vec3 c = textureLod(uTex, uv, q * 6.4).rgb;
  float tick = floor(uT * 20.); vec3 fine = h3(floor(px / 1.5) + tick * 7.1), wide = h3(floor(px / 8.) + tick * 3.7 + uSeed), z = fine * .62 + wide * .38 - .5;
  if (uWipe < 1.) { float g = dot(c, vec3(.3, .59, .11)); vec3 raw = mix(vec3(g), c, .3) * .62 + .15; c = v.x < uWipe ? c : raw; }
  if (uSketch > 0.) {
    vec2 e = uCell.zw / uPx * 1.35; float a = lum(uv + vec2(e.x, 0), 1.) - lum(uv - vec2(e.x, 0), 1.), b = lum(uv + vec2(0, e.y), 1.) - lum(uv - vec2(0, e.y), 1.);
    float line = smoothstep(.03, .17, length(vec2(a, b))) * (.72 + .28 * fine.x); c = mix(c, mix(vec3(.014, .062, .05), vec3(.72, .97, .88), line), uSketch);
  }
  vec3 noise = vec3(.016, .105, .082) + z.x * vec3(.28, .84, .68) + (z.y - z.z) * .055;
  float s = smoothstep(0., .92, q); c = mix(c, noise, s * .95) + z * .30 * q * (1. - q);
  c += (fine.x - .5) * .038;
  c *= uLight * (1. - uEdge * pow(abs(v.x - .5) * 2., 7.));
  // The line that brings in the final colours is a thin blade of light.
  if (uWipe > 0. && uWipe < 1.) { float w = abs(v.x - uWipe) * uPx.x; c += vec3(.90, 1., .97) * exp(-w * w / 2.2) + vec3(.20, .82, .64) * exp(-w / 13.) * .8; }
  o = vec4(c, 1.);
}`;

  /** Turns a video (or a still, until the video is there) into a texture and draws panels from it. */
  function living(canvas, video, still) {
    let gl; try { gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch { gl = null; }
    if (!gl) return null;
    const info = gl.getExtension('WEBGL_debug_renderer_info'), card = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software|basic render/i.test(card) && !/[?&#]gl=1/.test(location.href)) return null;
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog); const u = {}; ['uRect', 'uRes', 'uTex', 'uCell', 'uPx', 'uN', 'uT', 'uSeed', 'uLight', 'uSketch', 'uWipe', 'uEdge'].forEach(n => { u[n] = gl.getUniformLocation(prog, n); });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    const me = { ready: false, lost: false, fresh: false, moving: false };
    const load = src => { try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); me.ready = true; me.mip = false; me.fresh = true; } catch { me.lost = true; } };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); me.lost = true; });
    if (still) { const go = () => { if (!me.moving) load(still); }; if (still.complete && still.naturalWidth) go(); else still.addEventListener('load', go, { once: true }); }
    const next = () => { if (me.lost) return; if (video.readyState >= 2) { me.moving = true; load(video); me.onframe?.(); } video.requestVideoFrameCallback?.(next); };
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(next); else video.addEventListener('timeupdate', next);
    me.size = (w, h, dpr) => { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } gl.viewport(0, 0, W, H); gl.uniform2f(u.uRes, w, h); me.dpr = dpr; };
    me.draw = (panels, t) => {
      if (!me.ready || me.lost) return false;
      if (!me.mip && panels.some(p => p.n > .004 || p.sketch)) { gl.generateMipmap(gl.TEXTURE_2D); me.mip = true; } else if (!me.mip && !me.once) { gl.generateMipmap(gl.TEXTURE_2D); me.once = me.mip = true; }
      gl.uniform1f(u.uT, t % 600); me.fresh = false;
      // Sharp pictures need no smaller copies of the frame.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, me.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      panels.forEach((p, i) => { gl.uniform4f(u.uRect, ...p.rect); gl.uniform4f(u.uCell, ...p.cell); gl.uniform2f(u.uPx, p.rect[2] * me.dpr, p.rect[3] * me.dpr); gl.uniform1f(u.uN, p.n); gl.uniform1f(u.uSeed, p.seed ?? i * 9.7); gl.uniform1f(u.uLight, p.light); gl.uniform1f(u.uSketch, p.sketch || 0); gl.uniform1f(u.uWipe, p.wipe ?? 1); gl.uniform1f(u.uEdge, p.edge ?? 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
      return true;
    };
    return me;
  }
  const density = (w, h, most) => Math.min(devicePixelRatio || 1, 2, Math.sqrt(most / Math.max(1, w * h)));

  /* ---------- The opening ------------------------------------------------- */
  const cast = $('[data-cast]');
  if (cast) {
    const film = $('[data-cast-film]', cast), canvas = $('[data-cast-canvas]', cast), still = $('[data-cast-still]', cast), people = $$('[data-cast-one]', cast), box = $('[data-cast-people]', cast), hold = $('[data-cast-hold]', cast);
    const LOOP = 14, WAKE = [2, 1, 0, 1.6, 2.6], who = people.map(p => ({ el: p, toB: +p.dataset.toB, toA: +p.dataset.toA, a: JSON.parse(p.dataset.a), b: JSON.parse(p.dataset.b), side: '', x: 0, w: 0, y: 0, h: 0, light: 1 }));
    const away = () => cast.classList.contains('is-away'), start = () => { if (away()) return; if (film.preload === 'none') film.preload = 'auto'; film.play().catch(() => {}); };
    let gl = null, w = 1, h = 1, raf = 0, last = 0, born = 0, seen = true, held = false, holdN = 0, scrollN = 0, stretch = 0, slow = 0, count = 0, warm = 0, hot = -1;
    const plain = () => { gl = null; canvas.hidden = true; cast.classList.add('is-plain', 'is-live'); };

    // Which film a face belongs to changes with the face.
    const name = t => who.forEach(p => { const inB = p.toB < p.toA ? t >= p.toB && t < p.toA : t >= p.toB || t < p.toA, side = inB ? 'b' : 'a'; if (side === p.side) return; p.side = side; const f = p[side]; p.el.dataset.privateFilm = f.id; p.el.dataset.filmTitle = f.title; p.el.dataset.poster = f.poster; p.el.setAttribute('aria-label', f.label); $('b', p.el).textContent = f.title; $('small span', p.el).textContent = f.time; });
    const measure = () => { w = box.clientWidth; h = box.clientHeight; who.forEach(p => { p.x = p.el.offsetLeft; p.w = p.el.offsetWidth; p.y = p.el.offsetTop; p.h = p.el.offsetHeight; }); };
    const cell = (i, p, zoom) => { const a = p.w / p.h, sw = (a < .5 ? a / .5 : 1) / zoom, sh = (a < .5 ? 1 : .5 / a) / zoom, top = clamp(.37 - .37 * sh, 0, 1 - sh); return [(i + .5 - sw / 2) / 5, top, sw / 5, sh]; };
    const near = (t, c) => { const x = ((t - c + LOOP * 1.5) % LOOP) - LOOP / 2; return x < 0 ? ease(-.6, -.04, x) : 1 - ease(.04, 1.7, x); };
    const wake = () => { if (!raf && gl && seen && !away() && !d.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    function loop(now) {
      raf = 0; if (!gl) return; if (gl.lost) return plain(); if (!seen || away() || d.hidden) return;
      if (d.querySelector('dialog[open]')) { film.pause(); setTimeout(() => { start(); wake(); }, 400); return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!gl.ready) { raf = requestAnimationFrame(loop); return; }
      if (!born) born = now;
      const t = gl.moving ? film.currentTime : .7, age = (now - born) / 1000; name(t);
      holdN = clamp(holdN + dt * (held ? 2.6 : -1.25), 0, 1.9);
      if (stretch > now) measure();
      let busy = held || holdN > 0 || stretch > now || age < 3.4;
      const panels = who.map((p, i) => {
        const first = 1 - ease(WAKE[i] * .26, WAKE[i] * .26 + 1.7, age), back = ease(0, 1, holdN - WAKE[i] * .32), n = Math.max(first, near(t, p.toB), near(t, p.toA), back, scrollN * (.7 + WAKE[i] * .12));
        const want = hot < 0 ? 1 : hot === i ? 1.08 : .5; p.light += (want - p.light) * Math.min(1, dt * 6); if (Math.abs(want - p.light) > .004 || n > .002) busy = true;
        return { rect: [p.x, p.y, p.w, p.h], cell: cell(i, p, hot === i ? 1.04 : 1), n: clamp(n), light: p.light, seed: i * 9.7 + (p.side === 'b' ? 4.3 : 0), edge: .6 };
      });
      if (busy || gl.fresh) { gl.draw(panels, now / 1000); if (!cast.classList.contains('is-live')) cast.classList.add('is-live'); }
      // A card that cannot keep up gets the plain video.
      if (age > 1 && dt < .05) { slow += dt; if (++count === 50) { if (slow / count > .034 && ++warm > 1) return plain(); slow = count = 0; } }
      raf = requestAnimationFrame(loop);
    }
    name(.7);
    if (!calm) {
      if (!saving) { film.addEventListener('loadedmetadata', () => { film.currentTime = .7; }, { once: true }); gl = living(canvas, film, still); const soon = () => setTimeout(start, 350); if (d.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true }); /* first the picture, then the film */ film.addEventListener('timeupdate', () => { if (!gl) name(film.currentTime); }); }
      if (gl) {
        const fit = () => { measure(); gl?.size(w, h, density(w, h, 2.4e6)); wake(); }; new ResizeObserver(fit).observe(box); fit();
        const settle = () => { stretch = performance.now() + 1100; wake(); };
        people.forEach((p, i) => { const on = () => { hot = i; settle(); }, off = () => { if (hot === i) hot = -1; settle(); }; p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') on(); }); p.addEventListener('pointerleave', off); p.addEventListener('focus', () => { if (p.matches(':focus-visible')) on(); }); p.addEventListener('blur', off); });
        const press = on => { if (held === on) return; held = on; cast.classList.toggle('is-noise', on); wake(); };
        hold.addEventListener('pointerdown', e => { e.preventDefault(); hold.setPointerCapture?.(e.pointerId); press(true); }); ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => hold.addEventListener(n, () => press(false)));
        hold.addEventListener('contextmenu', e => e.preventDefault()); hold.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(true); } }); hold.addEventListener('keyup', () => press(false));
        onScroll(() => { scrollN = ease(.5, 1.05, scrollTop() / Math.max(1, cast.offsetHeight)); });
      } else plain();
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { if (!saving) start(); wake(); } else film.pause(); }).observe(cast);
      d.addEventListener('visibilitychange', wake);
      cast.addEventListener('cast:slide', () => { if (away()) film.pause(); else { if (!saving) start(); wake(); } });
    } else plain();
  }

  /* ---------- From words to screen ----------------------------------------- */
  const room = $('[data-develop]');
  if (room) {
    const stage = $('[data-develop-stage]', room), screen = $('[data-develop-screen]', room), film = $('[data-develop-film]', room), canvas = $('[data-develop-canvas]', room), still = $('[data-develop-still]', room), words = $('[data-words]', room), steps = $$('[data-develop-step]', room), bar = $('[data-develop-bar]', room);
    let gl = null, asked = false, Q = 0, top = 0, span = 1, w = 1, h = 1, seen = false, raf = 0, shown = -1, last = '';
    const measure = () => { top = offset(room); span = Math.max(1, room.offsetHeight - stage.clientHeight); w = screen.clientWidth; h = screen.clientHeight; gl?.size(w, h, density(w, h, 1.6e6)); };
    const step = () => {
      const n = Q < .2 ? 0 : Q < .42 ? 1 : Q < .74 ? 2 : 3; if (n !== shown) { shown = n; steps.forEach((s, i) => { s.classList.toggle('is-on', i === n); s.classList.toggle('is-done', i < n); }); }
      bar.style.transform = `scaleX(${Q.toFixed(4)})`; words.style.opacity = (1 - ease(.15, .22, Q)).toFixed(3);
      if (!gl) { const f = Q < .18 ? 'grayscale(1) brightness(.3)' : Q < .42 ? 'grayscale(1) contrast(1.9) brightness(.7)' : Q < .74 ? `blur(${(22 * (1 - ease(.44, .7, Q))).toFixed(1)}px) saturate(.4)` : 'none'; if (f !== last) screen.style.setProperty('--look', last = f); }
    };
    const loop = now => { raf = 0; if (!gl || !seen || d.hidden) return; if (gl.lost) { gl = null; canvas.hidden = true; room.classList.add('is-plain'); return step(); }
      const sketch = 1 - ease(.42, .46, Q), n = Q < .42 ? 0 : Q < .5 ? ease(.42, .47, Q) : 1 - ease(.5, .72, Q);
      gl.draw([{ rect: [0, 0, w, h], cell: [0, 0, 1, 1], n, light: .28 + .72 * ease(.16, .24, Q), sketch: Q < .46 ? (n > .97 ? 0 : sketch) : 0, wipe: Q < .74 ? 0 : clamp((Q - .76) / .13), seed: 3.1 }], now / 1000); room.classList.add('is-live'); raf = requestAnimationFrame(loop); };
    const wake = () => { if (!raf && gl && seen && !d.hidden) raf = requestAnimationFrame(loop); };
    const follow = () => { Q = clamp((scrollTop() - top) / span); step(); wake(); };
    if (calm) { room.classList.add('is-plain'); }
    else {
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !asked) { asked = true; if (!saving) { film.preload = 'auto'; } gl = living(canvas, film, still); if (!gl) { canvas.hidden = true; room.classList.add('is-plain'); } measure(); follow(); } if (seen && !saving) film.play().catch(() => {}); else film.pause(); wake(); }, { rootMargin: '40% 0px' }).observe(room);
      let late = 0; new ResizeObserver(() => { clearTimeout(late); late = setTimeout(() => { measure(); follow(); }, 60); }).observe(d.body); onScroll(follow); d.addEventListener('visibilitychange', wake); measure(); follow();
    }
  }
})();
