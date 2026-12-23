/* The voice of the petals.
   Every sound of the opening is made here, in the browser: nothing is downloaded.
   All notes come from the scale of the theme song (E minor pentatonic), so a hand
   on the petals always fits the music.
   Browsers allow sound only after a press, so unlock() belongs in a press.

     C.petals.prepare()            makes the notes while the page has nothing else to do
     C.petals.unlock()             asks the browser, gives true when sound is on
     C.petals.bloom(times, late)   the touch and the reveal, on the same times as the picture
     C.petals.note(petal, u, vel)  one touch, u runs from the heart to the tip
     C.petals.enter()              the chord that opens the journey */
(() => {
  'use strict';
  const C = window.CEREVIK ||= {}, Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  const { sin, cos, exp, PI, min, max, floor, random } = Math, hz = n => 440 * 2 ** ((n - 69) / 12);
  // Eight notes per petal, from the heart to the tip: left, top (high) and lower petal (deep).
  const NOTES = [[59, 62, 64, 67, 69, 71, 74, 76], [67, 69, 71, 74, 76, 79, 81, 83], [52, 55, 57, 59, 62, 64, 67, 69]];
  const PLACE = [-.38, .3, -.2], LOUD = .46;

  // ── What can be made before there is any sound ──
  const RATE = 44100, tones = new Map(); let hall = null, hiss = null;
  const blank = (channels, seconds) => new AudioBuffer({ numberOfChannels: channels, length: floor(RATE * seconds), sampleRate: RATE });
  /** A large, dark hall: noise that dies away, the bright part first. */
  function space() {
    if (hall) return; hall = blank(2, 3.8); hiss = blank(1, 2);
    for (let ch = 0; ch < 2; ch++) { const d = hall.getChannelData(ch); let y = 0; for (let i = 0; i < d.length; i++) { const t = i / RATE; y += (.05 + .62 * exp(-t * 1.8)) * (random() * 2 - 1 - y); d[i] = y * exp(-t * 1.75) * (1 - exp(-t * 70)); } }
    const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
  }
  /** One note, between a harp and a glass: seven pure tones, the high ones die first. */
  function tone(n) {
    if (tones.has(n)) return tones.get(n);
    const f = hz(n), long = 1.55 * (330 / f) ** .3, b = blank(1, min(3.6, long * 2.4)), d = b.getChannelData(0), N = d.length;
    for (const [k, a, t] of [[1, 1, 1], [1.0021, .45, 1.15], [2.001, .30, .62], [3.004, .13, .36], [4.18, .085, .2], [5.43, .045, .13], [6.83, .025, .08]]) {
      if (f * k > RATE * .42) continue;
      const w = 2 * PI * f * k / RATE, cw = cos(w), sw = sin(w), q = exp(-1 / (t * long * .42 * RATE)), end = min(N, floor(t * long * 5 * RATE)); let c = 1, s = 0, g = a * .5;
      for (let i = 0; i < end; i++) { d[i] += g * s; const x = c * cw - s * sw; s = s * cw + c * sw; c = x; g *= q; }
    }
    for (let i = 0, m = floor(RATE * .003); i < m; i++) d[i] *= i / m;
    for (let i = 0, m = floor(RATE * .06); i < m; i++) d[N - 1 - i] *= i / m;
    tones.set(n, b); return b;
  }

  function player(ctx) {
    space();
    const dry = ctx.createGain(), send = ctx.createGain(), late = ctx.createDelay(.1), room = ctx.createConvolver(), wet = ctx.createGain(), out = ctx.createGain(), soft = ctx.createDynamicsCompressor(), clean = ctx.createBiquadFilter();
    wet.gain.value = 1.5; out.gain.value = LOUD; late.delayTime.value = .022; clean.type = 'highpass'; clean.frequency.value = 190; // no deep tones in the hall, they would blur
    soft.threshold.value = -13; soft.knee.value = 12; soft.ratio.value = 5; soft.attack.value = .004; soft.release.value = .24;
    dry.connect(soft); send.connect(clean).connect(late).connect(room).connect(wet).connect(soft); soft.connect(out).connect(ctx.destination);
    room.buffer = hall;
    const spread = p => { if (!ctx.createStereoPanner) return ctx.createGain(); const s = ctx.createStereoPanner(); s.pan.value = max(-1, min(1, p)); return s; };
    function play(buffer, at, level, pan = 0, { speed = 1, hallway = .55, swell = 0 } = {}) {
      const s = ctx.createBufferSource(), g = ctx.createGain(), p = spread(pan), far = ctx.createGain();
      s.buffer = buffer; s.playbackRate.value = speed; far.gain.value = hallway;
      if (swell) { g.gain.value = 0; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + swell); } else g.gain.value = level;
      s.connect(g).connect(p); p.connect(dry); p.connect(far).connect(send); s.start(at); return s;
    }
    // Air: noise through a moving window.
    function air(at, length, from, to, level, { pan = 0, peak = .6, q = .9, hallway = .7 } = {}) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = spread(pan), far = ctx.createGain(); far.gain.value = hallway;
      s.buffer = hiss; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + length);
      g.gain.value = 0; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(level, at + length * peak); g.gain.exponentialRampToValueAtTime(.0001, at + length);
      s.connect(f).connect(g).connect(p); p.connect(dry); p.connect(far).connect(send); s.start(at, random()); s.stop(at + length + .05);
    }
    // A deep, round push, felt more than heard.
    function deep(at, level, note = 28, length = 2) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(hz(note + 15), at); o.frequency.exponentialRampToValueAtTime(hz(note), at + .28);
      g.gain.value = 0; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(level, at + .03); g.gain.exponentialRampToValueAtTime(.0001, at + length);
      const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.frequency.value = hz(note + 12); g2.gain.value = .35; o2.connect(g2).connect(g); // small speakers hear the octave
      o.connect(g); g.connect(dry); const far = ctx.createGain(); far.gain.value = .25; g.connect(far).connect(send); for (const x of [o, o2]) { x.start(at); x.stop(at + length + .05); }
    }
    // Many quiet voices that open like a mouth.
    function choir(notes, at, rise, hold, fall, level, bright) {
      const f = ctx.createBiquadFilter(), g = ctx.createGain(), far = ctx.createGain(), lfo = ctx.createOscillator(), sway = ctx.createGain(), end = at + rise + hold + fall; far.gain.value = .9;
      f.type = 'lowpass'; f.Q.value = .5; f.frequency.setValueAtTime(240, at); f.frequency.exponentialRampToValueAtTime(bright, at + rise); f.frequency.setTargetAtTime(300, at + rise + hold, fall * .3);
      g.gain.value = 0; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + rise); g.gain.setTargetAtTime(0, at + rise + hold, fall * .28);
      lfo.frequency.value = 4.6; sway.gain.value = 4; lfo.connect(sway); lfo.start(at); lfo.stop(end);
      notes.forEach((n, i) => [-8, 7].forEach((cents, k) => {
        const o = ctx.createOscillator(), p = spread((i / max(1, notes.length - 1) - .5) * 1.1 * (k ? 1 : -1)); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = cents; sway.connect(o.detune); o.connect(p).connect(f); o.start(at + k * .02); o.stop(end);
      }));
      f.connect(g); g.connect(dry); g.connect(far).connect(send);
    }
    // Wind chimes: a run of very small bells.
    function chimes(at, length, count, level, up = true) {
      const scale = [86, 88, 91, 93, 95, 98, 100, 103, 105, 107, 110];
      for (let i = 0; i < count; i++) { const q = i / (count - 1), n = scale[min(scale.length - 1, floor((up ? q : 1 - q) * scale.length * .98))]; play(tone(n), at + length * q ** .85 + random() * .035, level * (.55 + .45 * random()) * (.5 + .5 * sin(PI * min(1, q * 1.25))), q * 1.3 - .65, { hallway: 1.1, speed: 1 + (random() - .5) * .004 }); }
    }

    return {
      out, tone, NOTES,
      bloom(at, { INHALE, START, FULL, RING }) {
        const fire = at + INHALE, full = fire + FULL;
        // The touch: a small bell, and its echoes further and further away
        [0, .16, .32, .48, .64].forEach((t, i) => { const p = i ? i % 2 ? .55 : -.55 : 0; play(tone(88), at + t, .20 * .5 ** i, p, { hallway: .7 + i * .35 }); play(tone(95), at + t + .014, .075 * .5 ** i, -p, { hallway: .9 + i * .35 }); });
        play(tone(64), at, .13, 0, { hallway: .8 });
        // The light breathes in
        air(at, INHALE * 1.06, 260, 4200, .085, { peak: .93, q: .8 }); air(at + INHALE * .25, INHALE * .8, 900, 7600, .035, { peak: .92, pan: .3 });
        for (const [n, p] of [[64, -.3], [71, .3], [76, 0]]) { const b = tone(n), m = floor(min(b.length, RATE * INHALE)), r = blank(1, m / RATE + .0001), a = b.getChannelData(0), z = r.getChannelData(0); for (let i = 0; i < m; i++) z[i] = a[m - 1 - i] * (i / m) ** 1.5; play(r, at, .3, p, { hallway: .8 }); }
        // The seed takes fire
        deep(fire, .55); air(fire, .5, 900, 160, .10, { peak: .04, q: .6 }); choir([40, 47, 52, 59], fire, 1.5, FULL - 1.3, 2.6, .034, 900);
        play(tone(76), fire, .20, .1, { hallway: 1.1 }); play(tone(88), fire + .01, .07, -.1, { hallway: 1.3 });
        // Each petal unfolds with its own run and the sound of silk
        [1, 0, 2].forEach(id => { const t = fire + START[id] + .06; [0, 2, 3, 5, 6, 7].forEach((k, i) => play(tone(NOTES[id][k]), t + i * .078 + i * i * .004, .17 + i * .022, PLACE[id] + i * .03, { hallway: .75 })); air(t - .05, 1.15, 700, 3400, .020, { pan: PLACE[id], peak: .34, q: .7 }); });
        // The ring is drawn
        chimes(fire + RING[0], RING[1] - RING[0], 24, .050);
        // Everything is open
        deep(full, .34, 31, 2.6); choir([43, 50, 55, 59, 62, 69], full - .55, .75, .9, 4.4, .040, 2100);
        [55, 62, 67, 71, 74, 81, 86].forEach((n, i) => play(tone(n), full + i * .030, .24 - i * .012, (i - 3) * .16, { hallway: .9 }));
        chimes(full + .12, 1.1, 14, .030, false); air(full - .1, 1.6, 5200, 1800, .018, { peak: .2, q: .6 });
      },
      note(id, k, vel, pan) { const t = ctx.currentTime + .002, n = NOTES[id][k]; play(tone(n), t, .05 + .17 * vel, pan, { hallway: .9 }); if (vel > .55) play(tone(n + 12), t + .012, .03 * vel, -pan, { hallway: 1.3 }); },
      enter() { const t = ctx.currentTime + .01; deep(t, .42, 28, 1.8); choir([52, 59, 64, 67, 74], t, .5, .5, 2.8, .030, 1800); [52, 59, 64, 67, 71, 74, 79, 83].forEach((n, i) => play(tone(n), t + i * .034, .24 - i * .01, (i - 3.5) * .15, { hallway: .9 })); chimes(t + .2, .9, 14, .034); }
    };
  }

  const SONG = [28, 31, 40, 43, 47, 50, 52, 55, 59, 62, 64, 67, 69, 71, 74, 76, 81, 86, 88, 91, 93, 95, 98, 100, 103, 105, 107, 110];
  let ctx = null, voice = null, muted = false, asleep = false, sleep = 0, voices = 0;
  try { muted = localStorage.getItem('cerevik-petals') === 'off'; } catch { /* Private window: sound follows the press. */ }
  const alive = () => !!voice && !muted && (asleep || ctx.state === 'running');
  /** Silence for a while: the sound card may rest. The next note wakes it. */
  function stay() { clearTimeout(sleep); sleep = setTimeout(() => { asleep = true; ctx.suspend(); }, 24000); }
  function sing(f) { if (!alive()) return; stay(); if (ctx.state === 'running') { asleep = false; f(); } else ctx.resume().then(() => { asleep = false; f(); }).catch(() => {}); }
  /** Small portions of work between two frames, so nothing stutters and the first press is answered at once. */
  function prepare() {
    const list = [...new Set([88, 95, 64, 71, 76, ...NOTES.flat(), ...SONG.filter(n => n >= 55)])], idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 700 }) : f => setTimeout(f, 40);
    const next = () => { try { if (!hall) space(); else if (list.length) tone(list.shift()); else return; } catch { return; } idle(next); };
    if (document.readyState === 'complete') idle(next); else addEventListener('load', () => idle(next), { once: true });
  }
  async function open() {
    if (!ctx) { try { ctx = new Context({ latencyHint: 'interactive', sampleRate: RATE }); } catch { ctx = new Context(); } }
    if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(ok => setTimeout(ok, 400))]);
    if (ctx.state !== 'running') return false;
    voice ||= player(ctx);
    stay(); return true;
  }
  const level = to => { if (voice) { const g = voice.out.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + .18); } };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { asleep = !!voice; ctx.suspend(); } else if (voice) ctx.resume().then(() => { asleep = false; }).catch(() => {}); });

  C.petals = {
    player, prepare, get on() { return alive(); }, get muted() { return muted; },
    unlock: () => open().catch(() => false),
    bloom(times, late = 0) { sing(() => voice.bloom(Math.max(0, ctx.currentTime + .02 - min(.3, late)), times)); },
    note(id, u, vel, pan = 0) {
      if (voices > 12) return; sing(() => { voices++; setTimeout(() => voices--, 900); voice.note(id, min(7, floor(u * 8)), min(1, max(0, vel)), pan); });
    },
    enter() { sing(() => voice.enter()); },
    mute(off) { muted = off; try { localStorage.setItem('cerevik-petals', off ? 'off' : 'on'); } catch { /* As above. */ } level(off ? 0 : LOUD); }
  };
})();
