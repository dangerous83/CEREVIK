/* ==========================================================================
   CEREVIK — AI Mood Engine
   A generative ambient soundtrack composed live with the Web Audio API.
   No audio files: pads, plucks, bells, bass and soft percussion are
   synthesised and sequenced in the browser, so the loop never repeats exactly.
   Browsers only allow sound after a visitor interaction — the engine never
   autoplays; it remembers the visitor's choice and resumes on their next tap.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.querySelector('[data-mood]');
  if (!root) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { root.hidden = true; return; }

  const $ = s => root.querySelector(s);
  const fab = $('[data-mood-toggle]'), panel = $('[data-mood-panel]'), closeBtn = $('[data-mood-close]');
  const playBtn = $('[data-mood-play]'), playLabel = $('[data-mood-play-label]'), volEl = $('[data-mood-vol]');
  const nameEl = $('[data-mood-name]'), viz = $('[data-mood-viz]'), moodBtns = Array.from(root.querySelectorAll('[data-mood-set]'));
  const quick = Array.from(document.querySelectorAll('[data-mood-quick]'));
  const KEY = 'cerevik-audio';

  let state = { on: false, mood: 'calm', vol: 55 };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } };

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[(Math.random() * arr.length) | 0];

  let ctx = null, master, dry, revSend, delaySend, delayNode, analyser, noiseBuf;
  let playing = false, timer = 0, nextTime = 0, step = 0, sustained = [], vizRaf = 0;

  /* ---------- Audio graph ---------------------------------------------- */
  function init() {
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3;
    analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = .82;
    dry = ctx.createGain(); dry.gain.value = 1;

    // Reverb from a generated impulse response
    const conv = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 3.4), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
    conv.buffer = ir;
    revSend = ctx.createGain(); revSend.gain.value = 1;
    const revOut = ctx.createGain(); revOut.gain.value = .55;
    revSend.connect(conv); conv.connect(revOut);

    // Tempo-synced feedback delay
    delayNode = ctx.createDelay(2);
    const fb = ctx.createGain(); fb.gain.value = .34;
    const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2400;
    delaySend = ctx.createGain(); delaySend.gain.value = 1;
    const delOut = ctx.createGain(); delOut.gain.value = .5;
    delaySend.connect(delayNode); delayNode.connect(dlp); dlp.connect(fb); fb.connect(delayNode); dlp.connect(delOut); delOut.connect(revSend);

    dry.connect(master); revOut.connect(master); delOut.connect(master);
    master.connect(comp); comp.connect(analyser); analyser.connect(ctx.destination);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }

  const volGain = () => Math.pow(state.vol / 100, 2) * .8;

  /* ---------- Voices --------------------------------------------------- */
  function pad(notes, t, dur, o = {}) {
    const { type = 'sawtooth', cutoff = 900, gain = .045, attack = 2, release = 3, detune = 9, wet = .7 } = o;
    const out = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = .5;
    f.frequency.setValueAtTime(cutoff * .45, t); f.frequency.linearRampToValueAtTime(cutoff, t + attack * 1.4); f.frequency.linearRampToValueAtTime(cutoff * .6, t + dur + release);
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(gain, t + attack); out.gain.setValueAtTime(gain, t + dur); out.gain.linearRampToValueAtTime(0, t + dur + release);
    notes.forEach(n => [-detune, detune].forEach(dt => {
      const osc = ctx.createOscillator(); osc.type = type; osc.frequency.value = mtof(n); osc.detune.value = dt + rand(-3, 3);
      osc.connect(f); osc.start(t); osc.stop(t + dur + release + .1);
    }));
    f.connect(out); out.connect(dry);
    const s = ctx.createGain(); s.gain.value = wet; out.connect(s); s.connect(revSend);
  }
  function pluck(n, t, o = {}) {
    const { type = 'triangle', gain = .07, decay = .5, cutoff = 2600, delay = .5, wet = .4 } = o;
    const osc = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    osc.type = type; osc.frequency.value = mtof(n);
    f.type = 'lowpass'; f.frequency.setValueAtTime(cutoff, t); f.frequency.exponentialRampToValueAtTime(Math.max(200, cutoff * .2), t + decay);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + decay);
    osc.connect(f); f.connect(g); g.connect(dry);
    const ds = ctx.createGain(); ds.gain.value = delay; g.connect(ds); ds.connect(delaySend);
    const rs = ctx.createGain(); rs.gain.value = wet; g.connect(rs); rs.connect(revSend);
    osc.start(t); osc.stop(t + decay + .05);
  }
  function bell(n, t, gain = .035) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 3.2);
    [[1, 1], [2.01, .35], [3.98, .12]].forEach(([r, a]) => {
      const osc = ctx.createOscillator(), og = ctx.createGain(); osc.type = 'sine'; osc.frequency.value = mtof(n) * r; og.gain.value = a;
      osc.connect(og); og.connect(g); osc.start(t); osc.stop(t + 3.3);
    });
    g.connect(dry); const rs = ctx.createGain(); rs.gain.value = 1.1; g.connect(rs); rs.connect(revSend);
    const ds = ctx.createGain(); ds.gain.value = .35; g.connect(ds); ds.connect(delaySend);
  }
  function bass(n, t, dur, o = {}) {
    const { type = 'sine', gain = .12, cutoff = 420 } = o;
    const osc = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    osc.type = type; osc.frequency.value = mtof(n); f.type = 'lowpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .02); g.gain.setTargetAtTime(gain * .6, t + .05, .2); g.gain.setTargetAtTime(0, t + dur, .08);
    osc.connect(f); f.connect(g); g.connect(dry); osc.start(t); osc.stop(t + dur + .5);
  }
  function kick(t, o = {}) {
    const { gain = .32, from = 120, to = 42, decay = .45, wet = 0 } = o;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(from, t); osc.frequency.exponentialRampToValueAtTime(to, t + .12);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + decay);
    osc.connect(g); g.connect(dry); if (wet) { const rs = ctx.createGain(); rs.gain.value = wet; g.connect(rs); rs.connect(revSend); }
    osc.start(t); osc.stop(t + decay + .05);
  }
  function hat(t, gain = .018, decay = .05) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7200;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + decay);
    src.connect(f); f.connect(g); g.connect(dry); src.start(t, Math.random()); src.stop(t + decay + .02);
  }
  function swell(t, dur, gain = .05) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; src.loop = true; f.type = 'bandpass'; f.Q.value = 2.5;
    f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(4200, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + dur * .95); g.gain.linearRampToValueAtTime(0, t + dur + .05);
    src.connect(f); f.connect(g); g.connect(dry); const rs = ctx.createGain(); rs.gain.value = .8; g.connect(rs); rs.connect(revSend);
    src.start(t); src.stop(t + dur + .1);
  }
  function drone(notes, o = {}) {
    const { type = 'sawtooth', cutoff = 380, gain = .04 } = o, t = ctx.currentTime;
    const f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 1.5;
    lfo.frequency.value = .05; lg.gain.value = cutoff * .6; lfo.connect(lg); lg.connect(f.frequency); lfo.start(t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 4);
    const oscs = notes.map((n, i) => { const o2 = ctx.createOscillator(); o2.type = type; o2.frequency.value = mtof(n); o2.detune.value = i * 7 - 7; o2.connect(f); o2.start(t); return o2; });
    f.connect(g); g.connect(dry); const rs = ctx.createGain(); rs.gain.value = .6; g.connect(rs); rs.connect(revSend);
    sustained.push({ g, nodes: [...oscs, lfo] });
  }
  function stopSustained(at = ctx.currentTime) {
    sustained.forEach(s => { s.g.gain.cancelScheduledValues(at); s.g.gain.setTargetAtTime(0, at, .4); s.nodes.forEach(n => { try { n.stop(at + 2); } catch (e) { /* already stopped */ } }); });
    sustained = [];
  }

  /* ---------- Moods ---------------------------------------------------- */
  const MOODS = {
    calm: {
      name: 'Calm', bpm: 66,
      chords: [[53, 57, 60, 64], [57, 60, 64, 67], [50, 53, 57, 60, 64], [46, 50, 53, 57]],
      scale: [77, 81, 84, 86, 89, 91, 93],
      step(s, t, bar, spb) {
        const c = this.chords[Math.floor(bar / 2) % 4];
        if (s === 0 && bar % 2 === 0) pad(c, t, spb * 32, { cutoff: 1100, gain: .04, attack: 2.6, release: 4, type: 'triangle' });
        if (s === 0 && bar % 2 === 0) pad(c.slice(0, 2).map(n => n - 12), t, spb * 32, { cutoff: 500, gain: .035, attack: 3, release: 4, type: 'sawtooth', wet: .4 });
        if (s % 2 === 0 && Math.random() < .14) bell(pick(this.scale), t + rand(0, .03), .028);
      }
    },
    focus: {
      name: 'Focus', bpm: 84,
      chords: [[57, 60, 64, 67, 71], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 64]],
      step(s, t, bar, spb) {
        const c = this.chords[Math.floor(bar / 2) % 4];
        if (s === 0 && bar % 2 === 0) pad(c, t, spb * 32, { cutoff: 800, gain: .028, attack: 1.6, release: 2.5 });
        if (s === 0 || s === 8) bass(c[0] - 24, t, spb * 6, { gain: .13 });
        if (s % 2 === 0) { const pattern = [0, 2, 1, 3, 2, 4, 3, 1]; const idx = pattern[(s / 2) % 8] % c.length; if (Math.random() < .85) pluck(c[idx] + 12, t, { gain: .05, decay: .45, cutoff: 2200 }); }
        if (s % 4 === 2) hat(t, .012);
      }
    },
    cinematic: {
      name: 'Cinematic', bpm: 60,
      chords: [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64]],
      start() { drone([26, 38, 45], { cutoff: 320, gain: .05 }); },
      step(s, t, bar, spb) {
        const c = this.chords[Math.floor(bar / 2) % 4];
        if (s === 0 && bar % 2 === 0) {
          pad(c, t, spb * 32, { cutoff: 1300, gain: .04, attack: 3, release: 4.5 });
          pad(c.map(n => n + 12), t + spb * 4, spb * 28, { cutoff: 2400, gain: .014, attack: 4, release: 4, type: 'triangle', wet: 1 });
          kick(t, { gain: .38, from: 90, to: 30, decay: 1.6, wet: .9 });
        }
        if (bar % 4 === 3 && s === 8) swell(t, spb * 8, .05);
        if (s === 0 && Math.random() < .5) bell(c[c.length - 1] + 24, t + spb * 2, .02);
      }
    },
    uplift: {
      name: 'Uplift', bpm: 104,
      chords: [[48, 52, 55, 59], [53, 57, 60, 64], [45, 48, 52, 55], [50, 55, 59, 62]],
      step(s, t, bar, spb) {
        const c = this.chords[bar % 4];
        if (s === 0) pad(c, t, spb * 16, { cutoff: 1400, gain: .02, attack: 1.2, release: 2, type: 'triangle' });
        const notes = [c[0], c[1], c[2], c[3], c[0] + 12, c[1] + 12, c[2] + 12, c[3] + 12];
        const cut = 1600 + (Math.sin((bar * 16 + s) / 128 * Math.PI * 2) * .5 + .5) * 2400;
        if (s % 2 === 0) pluck(notes[(s * 3) % 8] + 12, t, { type: 'triangle', gain: .045, decay: .32, cutoff: cut, delay: .4, wet: .35 });
        if (s % 8 === 0) kick(t, { gain: .16, from: 110, to: 48, decay: .35 });
        if (s % 4 === 2) hat(t, .012, .03);
        if (s % 4 === 0) bass(c[0] - 12, t, spb * 3, { type: 'triangle', gain: .05, cutoff: 500 });
      }
    }
  };

  if (!MOODS[state.mood]) state.mood = 'calm';

  /* ---------- Sequencer ------------------------------------------------ */
  function schedule() {
    const m = MOODS[state.mood], spb = 60 / m.bpm / 4;
    while (nextTime < ctx.currentTime + .18) {
      m.step(step % 16, nextTime, Math.floor(step / 16), spb);
      nextTime += spb; step++;
    }
  }
  function startSeq() {
    const m = MOODS[state.mood];
    step = 0; nextTime = ctx.currentTime + .08;
    delayNode.delayTime.setValueAtTime(60 / m.bpm * .75, ctx.currentTime);
    if (m.start) m.start();
    clearInterval(timer); timer = setInterval(schedule, 30); schedule();
  }

  async function play() {
    if (!ctx) init();
    if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) { return; } }
    if (playing) return;
    playing = true; state.on = true; save();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(volGain(), ctx.currentTime + 1.6);
    startSeq(); render(); drawViz();
  }
  function pause() {
    if (!ctx || !playing) return;
    playing = false; state.on = false; save();
    clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, .25);
    stopSustained();
    setTimeout(() => { if (!playing && ctx.state === 'running') ctx.suspend(); }, 1600);
    render();
  }
  function setMood(id) {
    if (!MOODS[id]) return;
    const was = playing;
    state.mood = id; save();
    if (was && ctx) {
      clearInterval(timer);
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(0, now, .15);
      stopSustained(now);
      setTimeout(() => {
        if (!playing) return;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(volGain(), ctx.currentTime, .5);
        startSeq();
      }, 600);
    } else play();
    render();
  }

  /* ---------- UI ------------------------------------------------------- */
  function render() {
    const m = MOODS[state.mood];
    root.classList.toggle('is-playing', playing);
    root.classList.toggle('is-waiting', !playing && state.on);
    nameEl.textContent = `${m.name} · ${playing ? 'live' : state.on ? 'tap to resume' : 'off'}`;
    playBtn.setAttribute('aria-pressed', String(playing));
    playLabel.textContent = playing ? 'Pause' : 'Play';
    moodBtns.forEach(b => b.setAttribute('aria-checked', String(b.dataset.moodSet === state.mood)));
    quick.forEach(q => {
      q.setAttribute('aria-pressed', String(playing));
      const l = q.querySelector('[data-mood-quick-label]'); if (l) l.textContent = playing ? `Now playing · ${m.name}` : 'Play the mood';
      const eq = q.querySelector('.mood__eq'); if (eq) eq.classList.toggle('is-playing', playing);
    });
    volEl.value = state.vol;
  }

  function drawViz() {
    if (!viz) return;
    cancelAnimationFrame(vizRaf);
    const c = viz.getContext('2d'), W = viz.width, H = viz.height;
    const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    const bars = 48;
    const loop = () => {
      c.clearRect(0, 0, W, H);
      if (analyser && playing) analyser.getByteFrequencyData(data);
      const g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#05916F'); g.addColorStop(1, '#99EFD6');
      c.fillStyle = g;
      const bw = W / bars;
      for (let i = 0; i < bars; i++) {
        const v = data && playing ? data[Math.floor(i * data.length / bars * .7)] / 255 : (Math.sin(performance.now() / 600 + i * .4) * .5 + .5) * .06;
        const h = Math.max(2, v * H * .9);
        c.globalAlpha = .35 + v * .65;
        c.fillRect(i * bw + bw * .2, (H - h) / 2, bw * .6, h);
      }
      c.globalAlpha = 1;
      if (playing || !panel.hidden) vizRaf = requestAnimationFrame(loop);
    };
    loop();
  }

  function openPanel(open) {
    panel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) drawViz();
  }

  fab.addEventListener('click', () => openPanel(panel.hidden));
  closeBtn.addEventListener('click', () => { openPanel(false); fab.focus(); });
  document.addEventListener('click', e => { if (!panel.hidden && !root.contains(e.target) && !e.target.closest('[data-mood-quick]')) openPanel(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); fab.focus(); } });
  playBtn.addEventListener('click', () => (playing ? pause() : play()));
  moodBtns.forEach((b, i) => {
    b.addEventListener('click', () => setMood(b.dataset.moodSet));
    b.addEventListener('keydown', e => {
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!dir) return; e.preventDefault();
      const n = moodBtns[(i + dir + moodBtns.length) % moodBtns.length]; n.focus(); setMood(n.dataset.moodSet);
    });
  });
  volEl.addEventListener('input', () => {
    state.vol = +volEl.value; save();
    if (ctx && playing) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(volGain(), ctx.currentTime, .05); }
  });
  quick.forEach(q => q.addEventListener('click', () => (playing ? pause() : play())));

  // Resume on the visitor's first interaction if they left the ambience on.
  if (state.on) {
    const EVENTS = ['pointerdown', 'pointerup', 'keydown'];
    const cleanup = () => EVENTS.forEach(t => document.removeEventListener(t, resume, true));
    const resume = e => {
      if (playing) { cleanup(); return; }
      if (e.type === 'keydown' && e.key === 'Escape') return;
      // Let the audio controls' own handlers decide what happens.
      if (e.target.closest && e.target.closest('[data-mood-play], [data-mood-quick], [data-mood-set]')) { cleanup(); return; }
      play().then(() => { if (playing) cleanup(); });
    };
    EVENTS.forEach(t => document.addEventListener(t, resume, true));
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !playing) return;
    if (document.hidden) master.gain.setTargetAtTime(0, ctx.currentTime, .3);
    else master.gain.setTargetAtTime(volGain(), ctx.currentTime, .5);
  });

  render();
})();
