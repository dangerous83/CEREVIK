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
    const { type = 'sawtooth', cutoff = 900, gain = .045, attack = 2, release = 3, detune = 9, wet = .7, dest = dry } = o;
    const out = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = .5;
    f.frequency.setValueAtTime(cutoff * .45, t); f.frequency.linearRampToValueAtTime(cutoff, t + attack * 1.4); f.frequency.linearRampToValueAtTime(cutoff * .6, t + dur + release);
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(gain, t + attack); out.gain.setValueAtTime(gain, t + dur); out.gain.linearRampToValueAtTime(0, t + dur + release);
    notes.forEach(n => [-detune, detune].forEach(dt => {
      const osc = ctx.createOscillator(); osc.type = type; osc.frequency.value = mtof(n); osc.detune.value = dt + rand(-3, 3);
      osc.connect(f); osc.start(t); osc.stop(t + dur + release + .1);
    }));
    f.connect(out); out.connect(dest);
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

  // Electric piano: two-operator FM, bright attack that mellows as it rings.
  function keys(notes, t, dur, o = {}) {
    const { gain = .05, bright = 1.4, wet = .5, delay = 0 } = o;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .008); g.gain.exponentialRampToValueAtTime(gain * .35, t + .5); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    notes.forEach(n => {
      const f = mtof(n), car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
      car.type = 'sine'; car.frequency.value = f; car.detune.value = rand(-4, 4);
      mod.type = 'sine'; mod.frequency.value = f * 2;
      mg.gain.setValueAtTime(f * bright, t); mg.gain.exponentialRampToValueAtTime(f * .08, t + .7);
      mod.connect(mg); mg.connect(car.frequency); car.connect(g);
      car.start(t); mod.start(t); car.stop(t + dur + .05); mod.stop(t + dur + .05);
    });
    g.connect(dry);
    const rs = ctx.createGain(); rs.gain.value = wet; g.connect(rs); rs.connect(revSend);
    if (delay) { const ds = ctx.createGain(); ds.gain.value = delay; g.connect(ds); ds.connect(delaySend); }
  }
  // Breathy sine lead with a slow attack and gentle vibrato.
  function flute(n, t, dur, gain = .03) {
    const osc = ctx.createOscillator(), g = ctx.createGain(), vib = ctx.createOscillator(), vg = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = mtof(n);
    vib.frequency.value = 5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(6, t + dur * .6); vib.connect(vg); vg.connect(osc.detune);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .25); g.gain.setTargetAtTime(0, t + dur, .5);
    osc.connect(g); g.connect(dry);
    const rs = ctx.createGain(); rs.gain.value = 1; g.connect(rs); rs.connect(revSend);
    const ds = ctx.createGain(); ds.gain.value = .3; g.connect(ds); ds.connect(delaySend);
    osc.start(t); vib.start(t); osc.stop(t + dur + 3); vib.stop(t + dur + 3);
  }
  function snare(t, gain = .09, wet = .25) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .7;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
    src.connect(f); f.connect(g); g.connect(dry);
    const rs = ctx.createGain(); rs.gain.value = wet; g.connect(rs); rs.connect(revSend);
    const tone = ctx.createOscillator(), tg = ctx.createGain(); tone.type = 'triangle'; tone.frequency.setValueAtTime(200, t); tone.frequency.exponentialRampToValueAtTime(140, t + .08);
    tg.gain.setValueAtTime(gain * .6, t); tg.gain.exponentialRampToValueAtTime(.0001, t + .1); tone.connect(tg); tg.connect(dry);
    src.start(t, Math.random()); src.stop(t + .22); tone.start(t); tone.stop(t + .12);
  }
  function clap(t, gain = .08) {
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.1; f.connect(g); g.connect(dry);
    const rs = ctx.createGain(); rs.gain.value = .4; g.connect(rs); rs.connect(revSend);
    g.gain.setValueAtTime(0, t);
    [0, .011, .023].forEach(o => { g.gain.setValueAtTime(gain, t + o); g.gain.exponentialRampToValueAtTime(gain * .15, t + o + .01); });
    g.gain.setValueAtTime(gain * .8, t + .034); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.connect(f); src.start(t, Math.random()); src.stop(t + .25);
  }
  // Short bowed-string note for ostinatos.
  function strings(n, t, dur, o = {}) {
    const { gain = .03, cutoff = 1800, wet = .6 } = o;
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = .8;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .015); g.gain.setTargetAtTime(0, t + dur, .06);
    [-7, 7].forEach(dt => { const osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = mtof(n); osc.detune.value = dt; osc.connect(f); osc.start(t); osc.stop(t + dur + .4); });
    f.connect(g); g.connect(dry);
    const rs = ctx.createGain(); rs.gain.value = wet; g.connect(rs); rs.connect(revSend);
  }
  // Looping textures: soft sea wash (Calm) and vinyl crackle (Focus).
  function sea(gain = .035) {
    const t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), wave = ctx.createGain();
    src.buffer = noiseBuf; src.loop = true; f.type = 'lowpass'; f.frequency.value = 520;
    const l1 = ctx.createOscillator(), l1g = ctx.createGain(); l1.frequency.value = .07; l1g.gain.value = 320; l1.connect(l1g); l1g.connect(f.frequency);
    const l2 = ctx.createOscillator(), l2g = ctx.createGain(); l2.frequency.value = .11; l2g.gain.value = .5; wave.gain.value = .6; l2.connect(l2g); l2g.connect(wave.gain);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 5);
    src.connect(f); f.connect(wave); wave.connect(g); g.connect(dry);
    src.start(t); l1.start(t); l2.start(t);
    sustained.push({ g, nodes: [src, l1, l2] });
  }
  function crackle(gain = .05) {
    const t = ctx.currentTime, len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() < .0006 ? rand(-1, 1) : (Math.random() * 2 - 1) * .012;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; src.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .5;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 1.5);
    src.connect(f); f.connect(g); g.connect(dry); src.start(t);
    sustained.push({ g, nodes: [src] });
  }
  // Side-chain pump: pads routed here duck on every beat (Uplift).
  let pump = null;
  function makePump() {
    const g = ctx.createGain(); g.gain.value = 1; g.connect(dry);
    pump = g; sustained.push({ g, nodes: [] });
    return g;
  }
  function duck(t, spb) { if (!pump) return; pump.gain.cancelScheduledValues(t); pump.gain.setValueAtTime(.18, t); pump.gain.linearRampToValueAtTime(1, t + spb * 3.2); }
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

  /* ---------- Moods ----------------------------------------------------
     Each mood has its own key, tempo, instruments and groove, and picks a
     new chord progression every cycle so the loop keeps changing.
       Calm      — D major, 60 bpm: sea wash, soft electric piano, breathy melody
       Focus     — lo-fi, 78 bpm: swung beat, jazzy piano chords, bass, vinyl crackle
       Cinematic — D minor, 72 bpm: drone, string ostinato, taiko drums, risers
       Uplift    — C major, 120 bpm: four-on-the-floor, pumping pads, bright arpeggio */
  function chordAt(m, bar) {
    const bpc = m.barsPerChord, cyc = Math.floor(bar / (bpc * 4));
    if (cyc !== m._cyc) {
      m._cyc = cyc;
      let next = (Math.random() * m.progs.length) | 0;
      if (m.progs.length > 1 && next === m._p) next = (next + 1) % m.progs.length;
      m._p = next;
    }
    return m.progs[m._p][Math.floor(bar / bpc) % 4];
  }

  const MOODS = {
    calm: {
      name: 'Calm', bpm: 60, barsPerChord: 2,
      progs: [
        [[50, 57, 61, 64, 66], [47, 54, 57, 62, 66], [43, 50, 54, 57, 62], [45, 52, 57, 61, 64]],
        [[43, 50, 55, 59, 62], [50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [45, 52, 57, 61, 64]],
        [[50, 54, 57, 61, 64], [43, 50, 55, 59, 64], [52, 55, 59, 62, 66], [45, 49, 52, 57, 64]]
      ],
      melody: [74, 76, 78, 81, 83, 86, 88],
      start() { sea(.04); },
      step(s, t, bar, spb) {
        const c = chordAt(this, bar), first = bar % this.barsPerChord === 0;
        if (s === 0 && first) {
          pad(c.slice(0, 3).map(n => n - 12), t, spb * 32, { type: 'sine', cutoff: 600, gain: .05, attack: 3, release: 5, detune: 4, wet: .5 });
          keys(c, t + rand(0, .04), spb * 30, { gain: .028, bright: .7, wet: .9 });
        }
        if (s === 8 && !first && Math.random() < .6) keys(c.slice(2).map(n => n + 12), t, spb * 14, { gain: .018, bright: .5, wet: 1 });
        if (s % 4 === 0 && Math.random() < .16) flute(pick(this.melody), t + rand(0, .05), spb * rand(4, 8), .026);
      }
    },
    focus: {
      name: 'Focus', bpm: 78, barsPerChord: 1,
      progs: [
        [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59]],
        [[45, 52, 55, 59, 60], [50, 53, 57, 60], [43, 53, 55, 59], [48, 52, 55, 59, 62]],
        [[50, 53, 57, 60], [43, 50, 53, 59], [48, 52, 55, 59], [45, 48, 52, 55, 59]]
      ],
      start() { crackle(.06); },
      step(s, t, bar, spb) {
        const c = chordAt(this, bar), swing = (s % 4 === 2) ? spb * .34 : 0, tt = t + swing;
        if (s === 0) keys(c, t + .02, spb * 14, { gain: .04, bright: 1.1, wet: .35 });
        if (s === 10 && Math.random() < .55) keys(c.slice(1), tt, spb * 5, { gain: .024, bright: .9, wet: .35 });
        if (s === 0) bass(c[0] - 12, t, spb * 5, { gain: .15, cutoff: 320 });
        if (s === 7) bass(c[0] - 12 + pick([0, 7, 12]), t, spb * 2, { gain: .1, cutoff: 320 });
        if (s === 14 && Math.random() < .4) bass(c[0] - 12 + 10, t, spb * 1.5, { gain: .08, cutoff: 320 });
        if (s === 0 || s === 10 || (s === 7 && Math.random() < .35)) kick(t, { gain: .26, from: 100, to: 45, decay: .32 });
        if (s === 4 || s === 12) snare(t, .07, .2);
        if (s % 2 === 0) hat(tt, s % 4 === 0 ? .014 : .009, .04);
        if (s % 4 === 2 && Math.random() < .12) keys([pick(c) + 24], tt, spb * 3, { gain: .018, bright: 1.6, wet: .5, delay: .5 });
      }
    },
    cinematic: {
      name: 'Cinematic', bpm: 72, barsPerChord: 2,
      progs: [
        [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]],
        [[50, 57, 62, 65], [41, 48, 53, 57], [48, 55, 60, 64], [46, 53, 58, 62]],
        [[46, 53, 58, 62], [43, 50, 55, 58], [50, 57, 62, 65], [45, 52, 57, 61]]
      ],
      start() { drone([26, 38, 45], { cutoff: 300, gain: .05 }); },
      step(s, t, bar, spb) {
        const c = chordAt(this, bar), first = bar % this.barsPerChord === 0;
        if (s === 0 && first) {
          pad(c.map(n => n - 12), t, spb * 32, { cutoff: 900, gain: .045, attack: 2.5, release: 4, wet: .9 });
          pad(c.map(n => n + 12), t + spb * 8, spb * 24, { cutoff: 2600, gain: .012, attack: 5, release: 4, type: 'triangle', wet: 1.2 });
        }
        // Driving string ostinato in 16ths: root, fifth, octave pattern
        const os = [c[0], c[0], c[1], c[0], c[2], c[0], c[1], c[3]];
        strings(os[s % 8] + 12, t, spb * .7, { gain: s % 4 === 0 ? .03 : .02, cutoff: 1400 + (bar % 4) * 300 });
        // Taiko-style drums
        if (s === 0) kick(t, { gain: .42, from: 95, to: 32, decay: 1.4, wet: .8 });
        if (s === 6 || s === 10) kick(t, { gain: .22, from: 150, to: 70, decay: .5, wet: .6 });
        if (s === 12 && bar % 2 === 1) { kick(t, { gain: .25, from: 140, to: 65, decay: .5, wet: .6 }); kick(t + spb * 2, { gain: .3, from: 130, to: 55, decay: .6, wet: .6 }); }
        if (bar % 4 === 3 && s === 0) swell(t, spb * 16, .045);
      }
    },
    uplift: {
      name: 'Uplift', bpm: 120, barsPerChord: 1,
      progs: [
        [[48, 52, 55, 59], [43, 50, 55, 59], [45, 52, 55, 60], [41, 48, 53, 57]],
        [[41, 48, 53, 57], [48, 52, 55, 60], [43, 50, 55, 59], [45, 52, 55, 60]],
        [[45, 52, 55, 60], [41, 48, 53, 57], [48, 52, 55, 60], [43, 50, 55, 62]]
      ],
      start() { makePump(); },
      step(s, t, bar, spb) {
        const c = chordAt(this, bar);
        if (s === 0) pad(c.map(n => n + 12), t, spb * 16, { cutoff: 2600, gain: .04, attack: .05, release: .4, detune: 14, wet: .3, dest: pump || dry });
        if (s % 4 === 0) { kick(t, { gain: .3, from: 130, to: 46, decay: .3 }); duck(t, spb); }
        if (s === 4 || s === 12) clap(t, .075);
        if (s % 4 === 2) hat(t, .022, .14); else if (s % 2 === 1) hat(t, .008, .03);
        if (s % 4 === 2) bass(c[0] - 12, t, spb * 1.4, { type: 'sawtooth', gain: .06, cutoff: 700 });
        const arp = [c[0], c[1], c[2], c[3], c[2], c[1]].map(n => n + 24);
        const cut = 1800 + (Math.sin((bar * 16 + s) / 64 * Math.PI) * .5 + .5) * 3200;
        if (s % 2 === 0 || Math.random() < .3) pluck(arp[s % 6], t, { type: 'sawtooth', gain: .034, decay: .2, cutoff: cut, delay: .3, wet: .25 });
        if (bar % 8 === 7 && s === 0) swell(t, spb * 16, .04);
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
    step = 0; nextTime = ctx.currentTime + .08; m._cyc = -1; pump = null;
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
