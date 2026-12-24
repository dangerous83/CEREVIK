/* Shared tools for the interactive service pages: loops that rest off screen, canvases and
   shaders that fit their box, dragging, scroll progress, seeded chance and small sounds. */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {}, d = document;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const css = new WeakMap();
  const kit = C.kit = {
    calm, clamp, mix, ease, rtl: getComputedStyle(d.documentElement).direction === 'rtl', arabic: d.documentElement.lang === 'ar', root: d.documentElement.dataset.root || '',
    $: (s, c = d) => c.querySelector(s), $$: (s, c = d) => [...c.querySelectorAll(s)],
    /** The CEREVIK symbol as three exact curves, centred on 0,0 and about 270 wide. */
    SYMBOL: ['M74 19C-15 -2 -86 -18 -111 -25C-132 -31 -137 -46 -115 -68C-91 -89 -76 -98 -55 -88C-31 -75 12 -48 52 -30C59 -27 60 -11 74 19Z', 'M74 19C94 26 112 -23 123 -67C131 -106 135 -133 113 -133C98 -134 77 -108 54 -85C29 -55 54 -31 74 19Z', 'M74 19C38 5 4 22 -45 34C-85 45 -103 113 -78 123C-57 134 -31 137 -14 120C11 94 39 58 74 19Z'],
    say: text => window.CEREVIK_AR?.[text] || text,
    /** Writes a style only when it changed. */
    put(el, key, value) { let m = css.get(el); if (!m) css.set(el, m = {}); if (m[key] !== value) { m[key] = value; if (key[0] === '-') el.style.setProperty(key, value); else el.style[key] = value; } },
    offset(el) { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; },
    hash(text) { let h = 2166136261; for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; },
    /** Repeatable chance: the same seed always gives the same numbers. */
    rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },

    /** Calls fn(seconds, delta) on every frame while the element is on screen and the tab is in view.
        Before anybody is there (see smooth.js) it draws single pictures, each two seconds
        further on so an opening has arrived, and the page itself loads first. */
    loop(el, fn, { margin = '120px' } = {}) {
      let id = 0, last = 0, time = 0, seen = false, wanted = true, awake = !C.awake;
      const step = now => { id = requestAnimationFrame(step); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; time += dt; fn(time, dt); };
      const still = () => { if (awake || id || !seen || !wanted || d.hidden) return; requestAnimationFrame(() => { if (!awake && seen && wanted) for (let i = 0; i < 2; i++) fn(++time, 1); }); };
      const go = () => { if (!awake) { still(); return; } if (id || !seen || !wanted || d.hidden) return; last = performance.now(); id = requestAnimationFrame(step); }, halt = () => { cancelAnimationFrame(id); id = 0; };
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); else halt(); }, { rootMargin: margin }).observe(el);
      d.addEventListener('visibilitychange', () => { if (d.hidden) halt(); else go(); });
      if (!awake) { C.awake(() => { awake = true; go(); }); const later = () => setTimeout(still, 1200); if (d.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); }
      return { start() { wanted = true; go(); }, stop() { wanted = false; halt(); }, get running() { return id !== 0; }, get time() { return time; } };
    },
    /** A 2D canvas in CSS pixels, sharp on every screen. */
    canvas(canvas, onsize, { max = 2 } = {}) {
      let quality = 1, kept = 1, before = 0, slow = 0, frames = 0, spent = 0, last = 0, settled = false;
      const c = canvas.getContext('2d'), me = { c, w: 0, h: 0, d: 1, fit(quiet) { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false; const k = Math.min(max, devicePixelRatio || 1) * quality; if (w === me.w && h === me.h && k === me.d) return false; me.w = w; me.h = h; me.d = k; canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); c.setTransform(k, 0, 0, k, 0, 0); if (quiet !== true) onsize?.(w, h); return true; },
        /** Once per drawn frame. A slow computer gets a softer picture instead of a slow one; where that does not help (30 pictures a second to save power), the sharp one comes back. */
        pace() {
          const now = performance.now(), dt = now - last; last = now; if (settled || dt > 250) { frames = spent = 0; return; }
          frames++; spent += dt; if (frames < 40) return; const avg = spent / frames; frames = spent = 0;
          if (before) { const helped = avg < before * .88; before = slow = 0; if (!helped) { quality = kept; settled = true; me.fit(true); return; } }
          if (avg < 27) { slow = 0; return; } if (++slow < 2 || quality <= .7) return;
          before = avg; kept = quality; quality = Math.max(.7, quality * (avg > 40 ? .7 : .84)); me.fit(true);
        } };
      new ResizeObserver(() => me.fit()).observe(canvas); if (me.fit(true)) queueMicrotask(() => onsize?.(me.w, me.h)); return me;
    },
    /** Pointer dragging for mouse, pen and touch. Handlers get {x, y, dx, dy, event} in pixels inside the element. */
    drag(el, { start, move, end, hover, mouseOnly = false }) {
      const at = e => { const b = el.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, w: b.width, h: b.height }; }, live = new Map();
      el.addEventListener('pointerdown', e => { if (e.button || mouseOnly && e.pointerType !== 'mouse') return; const p = at(e); if (start?.({ ...p, dx: 0, dy: 0, id: e.pointerId, event: e }) === false) return; live.set(e.pointerId, p); try { el.setPointerCapture(e.pointerId); } catch { /* The pointer has already left. */ } });
      el.addEventListener('pointermove', e => { const p = at(e), from = live.get(e.pointerId); if (!from) { hover?.({ ...p, event: e }); return; } live.set(e.pointerId, p); move?.({ ...p, dx: p.x - from.x, dy: p.y - from.y, id: e.pointerId, event: e }); });
      const stop = e => { if (!live.delete(e.pointerId)) return; end?.({ ...at(e), id: e.pointerId, event: e }); }; el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
      return live;
    },
    /** Progress of a tall section with a sticky stage inside: `from` when it arrives, 1 when it leaves. A story that begins with an
        empty sheet starts a little later (`from`), so that nobody arrives at a blank stage. */
    scrub(section, stage, fn, from = 0) {
      let top = 0, span = 1, was = -1;
      const measure = () => { top = kit.offset(section); span = Math.max(1, section.offsetHeight - stage.offsetHeight); run(true); }, run = force => { const p = from + (1 - from) * clamp((scrollY - top) / span); if (force || p !== was) { was = p; fn(p); } };
      new ResizeObserver(measure).observe(section); addEventListener('resize', measure); addEventListener('load', measure); if (C.scroll?.on) C.scroll.on(() => run()); else addEventListener('scroll', () => run(), { passive: true }); measure();
      return { get p() { return was; }, to(p, ms = 1400) { const y = top + span * clamp((p - from) / (1 - from)); if (C.scroll?.to && !calm) C.scroll.to(y, { ms }); else scrollTo({ top: y, behavior: 'instant' }); } };
    },

    /** One fragment shader over the whole canvas. Returns null when there is no real graphics card. */
    gl(canvas, fragment, { alpha = false, scale = 1, max = 2, min = .42 } = {}) {
      const g = canvas.getContext('webgl2', { alpha, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); if (!g) return null;
      const make = (type, code) => { const s = g.createShader(type); g.shaderSource(s, code); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(s)); return null; } return s; };
      const program = code => { const v = make(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}'), f = make(g.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;precision highp int;out vec4 outColor;\n${code}`); if (!v || !f) return null; const p = g.createProgram(); g.attachShader(p, v); g.attachShader(p, f); g.linkProgram(p); return g.getProgramParameter(p, g.LINK_STATUS) ? { p, at: new Map() } : null; };
      const main = program(fragment); if (!main) return null; g.bindVertexArray(g.createVertexArray());
      let quality = scale, frames = 0, spent = 0, last = 0, lost = false, using = null; const units = new Map();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
      const me = { g, program, main, w: 1, h: 1, get quality() { return quality; }, get lost() { return lost; },
        use(prog) { if (using !== prog) { using = prog; g.useProgram(prog.p); } return me; },
        fit() { const k = Math.min(max, devicePixelRatio || 1) * quality, w = Math.max(2, Math.round(canvas.clientWidth * k)), h = Math.max(2, Math.round(canvas.clientHeight * k)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } me.w = w; me.h = h; return me; },
        set(name, ...v) { const m = using.at; if (!m.has(name)) m.set(name, g.getUniformLocation(using.p, name)); const u = m.get(name); if (!u) return me; const a = v.length === 1 && v[0].length ? v[0] : v; if (a.length > 4) g.uniform1fv(u, a); else g[`uniform${a.length}f`](u, ...a); return me; },
        int(name, v) { const m = using.at; if (!m.has(name)) m.set(name, g.getUniformLocation(using.p, name)); g.uniform1i(m.get(name), v); return me; },
        /** Uploads a picture or canvas and binds it to a sampler. */
        texture(name, source, { smooth = true, wrap = false, mips = false, format } = {}) { let t = units.get(name); if (!t) { t = { unit: units.size, tex: g.createTexture() }; units.set(name, t); } g.activeTexture(g.TEXTURE0 + t.unit); g.bindTexture(g.TEXTURE_2D, t.tex); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
          if (source.data instanceof Float32Array) g.texImage2D(g.TEXTURE_2D, 0, g.R16F, source.width, source.height, 0, g.RED, g.FLOAT, source.data); else if (source.data && source.width) { g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, format || g.R8, source.width, source.height, 0, format === g.RGBA8 ? g.RGBA : g.RED, g.UNSIGNED_BYTE, source.data); } else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, source);
          const f = smooth ? g.LINEAR : g.NEAREST; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); if (mips) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mips ? g.LINEAR_MIPMAP_LINEAR : f); for (const s of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, s, wrap ? g.REPEAT : g.CLAMP_TO_EDGE); return me; },
        bind() { for (const [name, t] of units) me.int(name, t.unit); return me; },
        draw() { if (lost) return; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, me.w, me.h); g.drawArrays(g.TRIANGLES, 0, 3); me.pace(); },
        /** Slow machine? Fewer pixels, same picture. */
        pace() { const now = performance.now(), dt = now - last; last = now; if (dt > 250) { frames = spent = 0; return; } frames++; spent += dt; if (frames < 36) return; const avg = spent / frames; frames = spent = 0; if (avg > 25 && quality > min) quality = Math.max(min, quality * (avg > 45 ? .66 : .82)); } };
      return me.use(main);
    },

    /** Any picture in the CEREVIK greens: dark parts turn evergreen, light parts turn mint. */
    greens: (() => {
      let ramp = null; const make = () => { const stops = [[0, 1, 15, 11], [.3, 3, 62, 48], [.58, 5, 145, 111], [.84, 81, 217, 184], [1, 226, 255, 246]]; ramp = new Uint8Array(768); for (let i = 0; i < 256; i++) { const v = i / 255; let k = 0; while (k < 3 && v > stops[k + 1][0]) k++; const a = stops[k], b = stops[k + 1], m = (v - a[0]) / (b[0] - a[0]); for (let q = 0; q < 3; q++) ramp[i * 3 + q] = mix(a[q + 1], b[q + 1], m); } };
      return (source, w, h) => {
        if (!ramp) make(); const out = d.createElement('canvas'); out.width = w; out.height = h; const x = out.getContext('2d', { willReadFrequently: true }); x.drawImage(source, 0, 0, w, h); const data = x.getImageData(0, 0, w, h), px = data.data, n = w * h, light = new Uint8Array(n), bins = new Uint32Array(256);
        for (let i = 0; i < n; i++) { const v = (px[i * 4] * 77 + px[i * 4 + 1] * 150 + px[i * 4 + 2] * 29) >> 8; light[i] = v; bins[v]++; }
        let lo = 0, hi = 255, a = 0; while (lo < 254 && (a += bins[lo]) < n * .01) lo++; a = 0; while (hi > lo + 1 && (a += bins[hi]) < n * .01) hi--; let sum = 0; for (let v = 0; v < 256; v++) sum += bins[v] * clamp((v - lo) / (hi - lo));
        const mean = sum / n, gamma = mean > .4 ? Math.log(.4) / Math.log(Math.min(.86, mean)) : Math.max(.62, Math.log(.34) / Math.log(Math.max(.06, mean))), tone = new Uint8Array(256); for (let v = 0; v < 256; v++) tone[v] = Math.round(Math.pow(clamp((v - lo) / (hi - lo)), gamma) * .94 * 255);
        for (let i = 0; i < n; i++) { const k = tone[light[i]] * 3; px[i * 4] = ramp[k]; px[i * 4 + 1] = ramp[k + 1]; px[i * 4 + 2] = ramp[k + 2]; } x.putImageData(data, 0, 0); return out;
      };
    })(),
    /** The chat bubble and the arrow keep out of the way while these sections are on screen. */
    quiet: (() => { const on = new Set(), io = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) on.add(e.target); else on.delete(e.target); d.documentElement.classList.toggle('on-craft', on.size > 0); }, { rootMargin: '-45% 0px -45%' }); return (...els) => els.filter(Boolean).forEach(el => io.observe(el)); })(),
    /** Hands an idea over to the contact form. It stays in this tab and never goes into a link. */
    idea(text) { try { sessionStorage.setItem('cerevik-idea', text); } catch { /* The form simply starts empty. */ } },
    /** Loads a font from assets/fonts only when a page needs it. */
    font(family, file, weight = '400') { const f = new FontFace(family, `url(${kit.root}assets/fonts/${file}) format('woff2')`, { weight, display: 'swap' }); return f.load().then(() => { d.fonts.add(f); }).catch(() => {}); },
    /** Small sounds, made on the spot. Silent until the visitor asks for sound. */
    sound() {
      let a = null, out = null;
      const on = () => { if (!a) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; a = new A(); out = a.createGain(); out.gain.value = .5; const squeeze = a.createDynamicsCompressor(); out.connect(squeeze).connect(a.destination); } if (a.state === 'suspended') a.resume(); return a; };
      return { on, get ctx() { return a; }, get out() { return out; }, get now() { return a ? a.currentTime : 0; },
        tone(freq, { at = 0, long = .2, type = 'sine', gain = .2, slide = 0, attack = .005 } = {}) { if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), v = a.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + long); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(gain, t + attack); v.gain.exponentialRampToValueAtTime(.0001, t + long); o.connect(v).connect(out); o.start(t); o.stop(t + long + .02); },
        noise({ at = 0, long = .1, gain = .2, low = 0, high = 0, attack = .001 } = {}) { if (!a) return; const t = a.currentTime + at, n = Math.ceil(a.sampleRate * long), b = a.createBuffer(1, n, a.sampleRate), data = b.getChannelData(0); for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; let last = s; if (low) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low; last.connect(f); last = f; } if (high) { const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = high; last.connect(f); last = f; } const v = a.createGain(); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(gain, t + attack); v.gain.exponentialRampToValueAtTime(.0001, t + long); last.connect(v).connect(out); s.start(t); } };
    }
  };
})();
