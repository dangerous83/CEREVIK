/* The AI agent in the panel (server/agent.mjs). Everybody who is signed in asks, by voice or by typing, and it answers out loud. The answer is never shown as
   text, because the owner wants to hear it; only a device without any voice gets the words.
   There is one agent. On /admin#agent it sits in the page, on every other page in the card behind the green button, and it goes on talking
   when somebody changes the page. The talk is remembered here for the next question, and forgotten when the panel is closed. */
(() => {
  'use strict';
  const ops = document.querySelector('[data-ops]'), box = ops?.querySelector('[data-agent]'); if (!box) return;
  const $ = (s, c = ops) => c.querySelector(s), $$ = (s, c = ops) => [...c.querySelectorAll(s)], wait = ms => new Promise(done => setTimeout(done, ms));
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v); } n.append(...kids.flat().filter(Boolean)); return n; };
  /* Asking is for the whole team. The page with the website editor is for whoever may open it, and the voice for the CEO (server/rights.mjs). */
  const inside = () => ops.dataset.state === 'open', owner = () => inside() && window.CEREVIK.pages.owner();
  const editor = window.CEREVIK.website;
  // The address of this file comes from its content. A server of Cloudflare kept the script from before under the address of the one that opened
  // the agent for the team (30 December 2026). This line gives it a new address.
  box.dataset.edition = '2';
  const dock = $('[data-agent-dock]'), opener = $('[data-agent-open]'), dockSeat = $('[data-agent-dock-seat]'), pageSeat = $('[data-agent-seat]'), face = $('[data-agent-face]'), field = $('#ag-question'), keys = $$('[data-agent-do]', box);
  const show = (name, text = '') => { const n = $(`[data-agent-${name}]`, box); n.hidden = !text; n.textContent = text; return n; };

  // ── What it is doing now ──
  const SAYS = { idle: 'Tap and ask me anything.', opening: '', listening: 'I am listening.', thinking: 'Let me think.', speaking: '', tap: 'Your answer is ready.', after: 'Tap to ask me something else.' };
  const KEYS = { idle: ['ask'], opening: ['cancel'], listening: ['done', 'cancel'], thinking: ['cancel'], speaking: ['next', 'stop'], tap: ['hear', 'cancel'], after: ['again', 'repeat'] };
  let state = 'idle', turn = 0, last = null, asked = '';
  function set(next, text = next === 'speaking' && asked ? `“${asked}”` : SAYS[next]) {
    // The question stands under the sound bars as soon as it is known, and in the place of the words while the answer is heard.
    show('asked', asked && ['thinking', 'tap'].includes(next) ? `“${asked}”` : '');
    const active = document.activeElement, held = keys.includes(active);
    state = box.dataset.state = opener.dataset.state = next; $('[data-agent-say]').textContent = text;
    for (const b of keys) b.hidden = !KEYS[next].includes(b.dataset.agentDo) || b.dataset.agentDo === 'repeat' && !last;
    const first = keys.find(b => !b.hidden); face.setAttribute('aria-label', first.textContent); if (held && active.hidden) first.focus({ preventScroll: true });
    move();
  }
  const busy = () => !['idle', 'after'].includes(state), rest = text => set(last ? 'after' : 'idle', text || undefined);

  // ── The sound bars ──
  /* Every bar shows how loud it was a moment ago. While the agent speaks, its voice begins in the middle and runs out to both sides, with two
     paler echoes behind it. While it listens, the voice of whoever speaks comes in from both sides. While it thinks, a light wanders over quiet bars. */
  const still = matchMedia('(prefers-reduced-motion: reduce)'), board = $('[data-agent-wave]'), ink = board.getContext('2d'), STEP = 16, trail = new Float32Array(160), tall = new Float32Array(200), light = new Float32Array(200);
  let level = () => 0, frame = 0, shown = 0, clock = 0, painted = 0, echo = 0, W = 0, H = 0, D = 1, tint = null;
  const back = ms => { if (still.matches) return .6; const at = Math.min(trail.length - 2, ms / STEP), i = at | 0; return (trail[i] + (trail[i + 1] - trail[i]) * (at - i)) ** .85; };
  function paint(now) {
    painted = now; const t = now / 1000, small = W < 420, wide = small ? 4 : 6, pitch = small ? 10 : 13, half = Math.min(99, Math.floor((W / 2 - wide) / pitch)), most = H / 2 - wide / 2 - 1, live = state === 'speaking', quick = still.matches ? 1 : live || state === 'listening' ? .62 : .17;
    const bar = (x, h, a) => { ink.globalAlpha = a; ink.beginPath(); ink.moveTo(x, H / 2 - h); ink.lineTo(x, H / 2 + h); ink.stroke(); };
    echo += (live - echo) * quick; ink.setTransform(D, 0, 0, D, 0, 0); ink.clearRect(0, 0, W, H); ink.lineCap = 'round'; ink.lineWidth = wide; ink.strokeStyle = tint;
    for (let k = -half; k <= half; k++) {
      const d = Math.abs(k), i = k + half, x = W / 2 + k * pitch, taper = Math.cos(d / (half + 1) * Math.PI / 2), grain = .78 + .22 * Math.sin(d * 2.4 + t * 1.7); let h = 0, a = .35;
      if (live) { h = back(d * 22) * taper * grain; a = .5 + .5 * taper; }
      else if (state === 'listening') { h = back((half - d) * 15) * (.35 + .65 * taper) * grain * .9; a = .95; }
      else if (state === 'thinking') { const near = Math.exp(-(((k - half * .84 * Math.sin(t * 1.9)) / 2.6) ** 2)); h = near * .38; a = .28 + .72 * near; }
      else if (state !== 'opening') { const ready = state === 'tap'; h = (ready ? .2 : .085) * taper * (1 + Math.sin(t * (ready ? 3.4 : 1.5) - d * .4)); a = .42 + .43 * taper; }
      tall[i] += (Math.max(.5, h * most) - tall[i]) * quick; light[i] += (a - light[i]) * quick;
      if (echo > .02) for (const e of [2, 1]) bar(x, Math.min(most, Math.max(.5, back(d * 22 + e * 150) * taper * (1 + e * .15) * most)), echo * taper * (e === 2 ? .14 : .28));
      bar(x, tall[i], light[i]);
    }
  }
  function move() { if (!W) return; if (still.matches) paint(0); else if (!frame) frame = requestAnimationFrame(draw); }
  function draw(now) {
    frame = 0; const on = state === 'listening' || state === 'speaking'; if (!W) return; move(); if (!on && state !== 'thinking' && now - painted < 30) return; // At rest half of the pictures are enough.
    const heard = on ? Math.min(1, level()) : 0; shown += (heard - shown) * (heard > shown ? .5 : .16); face.style.setProperty('--l', shown.toFixed(3));
    for (clock = Math.max(clock, now - 2500); clock + STEP <= now; clock += STEP) { trail.copyWithin(1, 0); trail[0] = shown; } paint(now);
  }
  still.addEventListener('change', move);
  // The bars are drawn for the size they have. In a closed card they have none, and then nothing runs.
  new ResizeObserver(() => {
    W = board.clientWidth; H = board.clientHeight; if (!W) return; D = Math.min(3, devicePixelRatio || 1); board.width = Math.round(W * D); board.height = Math.round(H * D); tall.fill(.5); light.fill(.35);
    tint = ink.createLinearGradient(0, 0, W, 0); for (const [at, green] of [[0, '#1B7F67'], [.24, '#3CC7A4'], [.5, '#D9FFF2'], [.76, '#3CC7A4'], [1, '#1B7F67']]) tint.addColorStop(at, green); move();
  }).observe(board);
  const loud = data => { let sum = 0; for (const v of data) sum += v * v; return Math.sqrt(sum / data.length); };

  // ── Its mouth ──
  const RATE = 24000; let out = null, meter = null, spoke = false, current = null; const wave = new Float32Array(512);
  /** Browsers only play sound after a tap, so this is called in every tap that leads to an answer. */
  function unlock() {
    try { navigator.audioSession.type = 'playback'; } catch { /* Only Safari has it. There it plays although the phone is set to silent. */ }
    try { if (!out) { out = new AudioContext({ sampleRate: RATE }); meter = out.createAnalyser(); meter.fftSize = 512; meter.connect(out.destination); } if (out.state !== 'running') out.resume().catch(() => {}); } catch { out = null; }
    if (!spoke && window.speechSynthesis) { spoke = true; speechSynthesis.getVoices(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
  }
  const TAGALOG = /\b(ang|mga|ng|sa|hindi|naman|natin|kayo|po|yung|para|wala|tayo|ito)\b/gi;
  /** The voice of the device, when there is no ElevenLabs. It says whether anybody could hear it. */
  function aloud(text, word) {
    const speech = window.speechSynthesis; if (!speech) return Promise.resolve(false);
    const tongue = /[\u0600-\u06ff]/.test(text) ? 'ar' : (text.match(TAGALOG) || []).length > 2 ? 'fil' : 'en', fits = speech.getVoices().filter(v => v.lang.toLowerCase().startsWith(tongue)), u = new SpeechSynthesisUtterance(text);
    u.voice = fits.find(v => /natural|premium|enhanced|siri/i.test(v.name)) || fits.find(v => /google|samantha|daniel/i.test(v.name)) || fits.find(v => v.default) || fits[0] || null; u.lang = u.voice?.lang || { ar: 'ar-SA', fil: 'fil-PH', en: 'en-US' }[tongue];
    return new Promise(done => { let began = false; const late = setTimeout(() => { if (!began) { speech.cancel(); done(false); } }, 5000); u.onstart = () => { began = true; }; u.onboundary = event => { if (event.name !== 'sentence') word(); }; u.onend = () => { clearTimeout(late); done(began || text.length < 3); }; u.onerror = () => { clearTimeout(late); done(began); }; speech.speak(u); });
  }
  /** One answer on its way to the ear. Pieces of sound go one behind the other without a gap, and all of it stays for "Hear it again". */
  function mouth(kept = []) {
    let at = 0, odd = null, line = Promise.resolve(), began = false, over = false, tell; const playing = new Set(), quiet = new Promise(done => { tell = done; });
    const m = { kept, gone: false };
    const start = how => { level = how; if (!began) { began = true; if (state === 'thinking') set('speaking'); } }, check = () => { if (over && !playing.size) tell(); };
    m.sound = bytes => {
      if (m.gone || !out) return; if (!Object.isFrozen(kept)) kept.push(bytes);
      const all = odd ? new Uint8Array([...odd, ...bytes]) : bytes, n = all.length >> 1; odd = all.length % 2 ? all.slice(-1) : null; if (!n) return;
      const view = new DataView(all.buffer, all.byteOffset, n * 2), buffer = out.createBuffer(1, n, RATE), wide = buffer.getChannelData(0); for (let i = 0; i < n; i++) wide[i] = view.getInt16(i * 2, true) / 32768;
      const node = out.createBufferSource(); node.buffer = buffer; node.connect(meter); at = Math.max(at, out.currentTime + .08); node.start(at); at += buffer.duration; playing.add(node); node.onended = () => { playing.delete(node); check(); };
      if (!began) { start(() => { meter.getFloatTimeDomainData(wave); return loud(wave) * 4.6; }); if (out.state !== 'running') { out.resume().catch(() => {}); setTimeout(() => { if (!m.gone && out.state !== 'running' && state === 'speaking') set('tap'); }, 700); } }
    };
    m.say = text => {
      if (!Object.isFrozen(kept)) kept.push(text);
      line = line.then(async () => { while (playing.size && !m.gone) await wait(60); if (m.gone) return; const from = performance.now(); let beat = 0;
        // Nobody can measure the voice of the device. Many of them tell when a word begins, and then every word gives a beat.
        start(() => { const now = performance.now(), t = (now - from) / 1000, sway = Math.abs(Math.sin(t * 8.4) * Math.sin(t * 2.3 + 1)); return beat ? .08 + Math.exp((beat - now) / 210) * (.5 + .4 * sway) : .22 + .5 * sway; });
        if (!await aloud(text, () => { beat = performance.now(); }) && !m.gone) { const n = $('[data-agent-words]'); n.textContent = `${n.textContent}${n.textContent ? ' ' : ''}${text}`; n.hidden = false; } });
    };
    m.end = async () => { over = true; check(); await line; await Promise.race([quiet, new Promise(done => { m.free = done; })]); };
    m.stop = () => { if (m.gone) return; m.gone = true; for (const node of playing) { node.onended = null; try { node.stop(); } catch { /* It had not begun. */ } } playing.clear(); window.speechSynthesis?.cancel(); tell(); m.free?.(); };
    return m;
  }

  // ── Its ear ──
  const EAR = new URL(box.dataset.ear, document.baseURI).href; let ear = null;
  const deaf = () => { ear?.stop(); ear = null; };
  /** What was said, as a small sound file: one channel, 16,000 numbers a second, which is all that the AI needs. */
  function pack(pieces, rate) {
    const n = pieces.length * 2048, step = rate / 16000, size = Math.floor(n / step), bytes = new Uint8Array(44 + size * 2), view = new DataView(bytes.buffer), word = (at, text) => { for (let i = 0; i < 4; i++) bytes[at + i] = text.charCodeAt(i); };
    let top = .05; for (const p of pieces) for (const v of p) if (Math.abs(v) > top) top = Math.abs(v); const gain = Math.min(8, .92 / top);
    word(0, 'RIFF'); view.setUint32(4, 36 + size * 2, true); word(8, 'WAVE'); word(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, 16000, true); view.setUint32(28, 32000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); word(36, 'data'); view.setUint32(40, size * 2, true);
    for (let i = 0; i < size; i++) { const from = i * step, to = Math.min(n, from + step); let sum = 0, all = 0; for (let k = Math.floor(from); k < to; k++) { const part = Math.min(k + 1, to) - Math.max(k, from); sum += pieces[k >> 11][k & 2047] * part; all += part; } view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sum / (all || 1) * gain)) * 32767, true); }
    let text = ''; for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(text);
  }
  const BLOCKED = { NotAllowedError: 'The microphone is blocked. Press the sign beside the address of this page, allow the microphone, and tap again. You can also type.', NotFoundError: 'I find no microphone on this device. Please type your question.', NotReadableError: 'Another app is using your microphone. Close it and tap again, or type your question.' };
  /** Listens until nobody speaks for a moment. After an answer it listens again by itself (`again`), and goes quiet when nothing comes. */
  async function listen(again = false) {
    if (!inside() || editor.blocked()) return;
    const mine = fresh(); asked = ''; if (!again) { show('words'); show('note'); $('[data-agent-goto]').hidden = true; }
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) { rest(BLOCKED.NotFoundError); return; }
    set('opening'); setTimeout(() => { if (mine === turn && state === 'opening') $('[data-agent-say]').textContent = 'Please allow the microphone.'; }, 600);
    try { navigator.audioSession.type = 'play-and-record'; } catch { /* Only Safari has it. */ }
    let stream, context;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (error) { if (mine === turn) { rest(BLOCKED[error.name] || 'The microphone did not start. Please tap again, or type your question.'); if (error.name !== 'AbortError' && matchMedia('(hover: hover)').matches) field.focus({ preventScroll: true }); } return; }
    const close = () => { stream.getTracks().forEach(t => t.stop()); context?.close().catch(() => {}); };
    try {
      if (mine !== turn) { close(); return; }
      context = new AudioContext(); if (context.state !== 'running') context.resume().catch(() => {}); await context.audioWorklet.addModule(EAR); if (mine !== turn) { close(); return; }
      const node = new AudioWorkletNode(context, 'agent-mic'), mute = context.createGain(); mute.gain.value = 0; context.createMediaStreamSource(stream).connect(node).connect(mute).connect(context.destination);
      const pieces = [], heights = [], step = 2048 / context.sampleRate; let height = 0, heard = 0, quiet = 0, first = -1, end = 0;
      const stop = () => { node.port.onmessage = null; node.port.postMessage(0); close(); }, finish = () => { deaf(); if (pieces.length * step < .4) { rest(again ? '' : 'I did not hear anything.'); return; } ask({ sound: pack(pieces.slice(first < 0 ? 0 : Math.max(0, first - 9), first < 0 ? pieces.length : end + 9), context.sampleRate) }); };
      ear = { stop, finish }; level = () => Math.max(0, height - .006) * 7;
      node.port.onmessage = ({ data }) => {
        // How loud the room is by itself is learned all the time, so it also works beside a fan or in a café.
        height = loud(data); pieces.push(data); heights.push(height); if (heights.length > 70) heights.shift();
        const room = heights.length < 12 ? .005 : [...heights].sort((a, b) => a - b)[Math.floor(heights.length / 5)], voice = height > Math.max(.012, room * 2.2);
        if (voice) { heard += step; quiet = 0; if (first < 0 && heard > .12) first = pieces.length; end = pieces.length; } else { quiet += step; if (first < 0 && quiet > .35) heard = 0; }
        if (first >= 0 && quiet > 1.35 || pieces.length * step > 40) finish(); else if (first < 0 && pieces.length * step > (again ? 7 : 9)) { deaf(); rest(again ? '' : 'I did not hear anything.'); }
      };
      set('listening', again ? 'Anything else?' : SAYS.listening);
    } catch { close(); if (mine === turn) rest('The microphone did not start. Please tap again, or type your question.'); }
  }

  // ── A question and its answer ──
  let abort = null, past = [], before = 0;
  /** A new turn begins: whatever ran before is over. */
  function fresh() { editor.thinking(false); abort?.abort(); abort = null; deaf(); current?.stop(); current = null; return ++turn; }
  /** The server sends messages (1) and pieces of sound (2) in one answer, each with its length in front. */
  async function* packets(body) {
    const reader = body.getReader(); let have = new Uint8Array(0);
    for (;;) {
      const { value, done } = await reader.read(); if (done) return;
      const all = new Uint8Array(have.length + value.length); all.set(have); all.set(value, have.length); have = all;
      while (have.length >= 5) { const size = new DataView(have.buffer, have.byteOffset).getUint32(1); if (have.length < 5 + size) break; yield [have[0], have.slice(5, 5 + size)]; have = have.subarray(5 + size); }
    }
  }
  const reading = new TextDecoder();
  /** Sends something to the agent, plays what it says, and gives every message to `on`. */
  async function send(path, data, voice, on) {
    abort = new AbortController(); const r = await fetch(`/api/admin/agent${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: abort.signal });
    if (!/octet-stream/.test(r.headers.get('Content-Type') || '')) { const said = await r.json().catch(() => ({})); throw Object.assign(new Error(r.status === 401 ? 'You are signed out. Please open the panel again and sign in.' : said.error || 'That did not work. Please try again.'), { said: true }); }
    for await (const [kind, bytes] of packets(r.body)) { if (voice.gone) return; if (kind === 2) voice.sound(bytes); else { const e = JSON.parse(reading.decode(bytes)); if (e.t === 'say') voice.say(e.text); else if (e.t === 'error') throw Object.assign(new Error(e.text), { said: true }); else on(e); } }
  }
  const why = error => error.said ? error.message : navigator.onLine ? 'The connection broke. Please ask again.' : 'You are offline. Please ask again when the internet is back.';
  const BYE = /^\W*(thanks?|thank you|bye|good ?bye|ok(ay)?|no|nothing|stop|that'?s (all|it)|salamat|sige|wala|شكرا|لا)\b.{0,24}$/i;
  async function ask({ sound, question }) {
    if (!inside() || editor.blocked()) return;
    const site = editor.selection();
    const mine = fresh(), voice = current = mouth();
    if (site) editor.thinking(true); let end = null, nothing = false;
    if (Date.now() - before > 1200000) past = []; before = Date.now();
    asked = question || ''; show('words'); show('note'); $('[data-agent-goto]').hidden = true; try { navigator.audioSession.type = 'playback'; } catch { /* Only Safari has it. */ } set('thinking');
    try {
      await send('/ask', site ? {sound,question,site} : { sound, question, past: past.slice(-8), page: location.hash.slice(1).split('/').slice(0, 2).join('/') }, voice, e => {
        if (!inside() || mine !== turn) return;
        if (e.t === 'draft') { editor.preview(e.draft); return; }
        if (e.t === 'nothing') nothing = true; else if (e.t === 'heard') { asked = e.text; if (state === 'thinking') show('asked', `“${asked}”`); } else if (e.t === 'looking' && state === 'thinking') $('[data-agent-say]').textContent = 'I am looking it up.';
        else if (e.t === 'note') noted(e); else if (e.t === 'end') { end = e; past.push({ role: 'user', content: e.question }, { role: 'assistant', content: e.text }); if (e.page) lead(e); }
      });
      if (nothing) { rest('I did not catch that. Please say it again.'); return; }
      last = { sound: Object.freeze(voice.kept), question: asked }; await voice.end();
    } catch (error) { if (mine === turn) { voice.stop(); rest(why(error)); } return; }
    finally { if (site && mine === turn) editor.thinking(false); }
    if (mine !== turn || voice.gone) return; before = Date.now();
    // After a spoken question it listens once more, so a talk needs no tapping.
    if (sound && end && !BYE.test(end.question) && !document.hidden && $('[data-agent-words]').hidden) listen(true); else rest('');
  }
  function noted({ code, text }) { const n = show('note', text); if (code === 'none') n.append(' ', el('a', { class: 'ops-link', href: '#agent', text: 'Connect it', onclick: () => setTimeout(() => $('#ag-key').focus(), 350) })); if (owner() && code !== 'busy' && code !== 'away') info = null; }
  /** The page that fits the answer. It opens by itself only when somebody asked for that. */
  function lead({ page, name, open }) { const a = $('[data-agent-goto]'); if (open) { window.CEREVIK.pages.open(page); return; } if (location.hash === `#${page}`) return; a.href = `#${page}`; a.textContent = `Open: ${name}`; a.hidden = false; }
  async function repeat() { if (!last) return; fresh(); const mine = turn, voice = current = mouth(last.sound); asked = last.question; show('words'); set('thinking', ''); for (const part of last.sound) typeof part === 'string' ? voice.say(part) : voice.sound(part); await voice.end(); if (mine === turn && !voice.gone) rest(''); }

  const DO = {
    ask: () => { unlock(); listen(); }, again: () => { unlock(); listen(); }, next: () => { unlock(); listen(); }, repeat: () => { unlock(); repeat(); }, done: () => { unlock(); ear?.finish(); },
    hear: () => { unlock(); set('speaking'); }, stop: () => { fresh(); rest(''); }, cancel: () => { fresh(); rest(); }
  };
  for (const b of keys) b.addEventListener('click', () => DO[b.dataset.agentDo]());
  face.addEventListener('click', () => keys.find(b => !b.hidden)?.click());
  $('[data-agent-form]').addEventListener('submit', event => { event.preventDefault(); const question = field.value.trim(); if (!question) { field.focus(); return; } field.value = ''; unlock(); ask({ question }); });
  // Who begins to type does not want to be listened to.
  field.addEventListener('input', () => { if (state === 'listening' || state === 'opening') { fresh(); rest(); } });
  $$('[data-agent-try]', box).forEach(b => b.addEventListener('click', () => { unlock(); ask({ question: b.textContent }); }));

  // ── Where it sits: on its own page, or in the card behind the green button ──
  const home = () => window.CEREVIK.pages.at() === 'agent';
  function card(on, back = true) { if (dock.hidden === !on) return; dock.hidden = !on; opener.setAttribute('aria-expanded', String(on)); ops.classList.toggle('has-agent', on); if (on) dock.focus({ preventScroll: true }); else { if (!home() && busy()) { fresh(); rest(); } if (back) opener.focus({ preventScroll: true }); } }
  function sit() { if (!inside()) { opener.hidden = true; card(false,false); return; } const seat = home() ? pageSeat : dockSeat; if (box.parentNode !== seat) { const held = box.contains(document.activeElement) && document.activeElement; seat.append(box); if (held && !held.hidden) held.focus({ preventScroll: true }); } opener.hidden = home(); if (home()) { card(false, false); settings(); editor.load(); } else if (editor.selection()) { fresh(); rest(); editor.leave(); } else if (busy()) card(true); }
  document.addEventListener('cerevik:agent-reset', () => { fresh(); rest(); });
  opener.addEventListener('click', () => { if (!inside()) return; if (!dock.hidden) { card(false); return; } card(true); unlock(); listen(); });
  // Home leads to the page of the agent. Whoever cannot open that page gets the card instead.
  $('[data-ask-agent]')?.addEventListener('click', event => { if (window.CEREVIK.pages.may('agent')) return; event.preventDefault(); if (dock.hidden) opener.click(); });
  $('[data-agent-close]').addEventListener('click', () => card(false)); $('header a', dock).addEventListener('click', () => { fresh(); rest(); });
  dock.addEventListener('keydown', event => { if (event.key === 'Escape') { event.stopPropagation(); card(false); } });
  document.addEventListener('cerevik:page', () => { if (ops.dataset.state === 'open') sit(); });
  // Nothing goes on behind a closed door: signing out ends the talk and forgets it.
  new MutationObserver(() => { if (ops.dataset.state !== 'open') { opener.hidden = true; editor.clear(); fresh(); field.value = ''; list.replaceChildren(); past = []; last = null; info = null; asked = ''; show('words'); show('note'); rest(); card(false, false); $('[data-agent-box]').close(); } }).observe(ops, { attributes: true, attributeFilter: ['data-state'] });
  addEventListener('pagehide', () => { fresh(); });

  // ── Its voice: the owner's ElevenLabs account ──
  const side = $('[data-agent-voice]'), list = $('[data-agent-voice-list]'), more = $('[data-agent-more]'); let info = null, wide = false;
  const voiceBox = $('[data-agent-box]'), keyField = $('#ag-key'), idField = $('#ag-voice-id'), setter = $('[data-agent-set]');
  const tone = (text, how = '') => { for (const n of [$('[data-agent-voice-say]'), $('[data-agent-box-say]')]) { n.textContent = text; n.dataset.tone = how; } }, many = n => Number(n).toLocaleString('en-GB');
  async function settings() { if (info || !inside()) return; try { const r = await fetch('/api/admin/agent?voices=1'); if (!r.ok) throw new Error(); const result = await r.json(); if (!inside()) return; info = result; drawn(); } catch { $('[data-agent-voice-lead]').textContent = 'The voice could not be checked. Please open this page again.'; } }
  function drawn() {
    const { voice, voices = [], credits: c, trouble, left, brain } = info; side.dataset.voice = voice.connected ? 'on' : 'off';
    // ElevenLabs ends its old standard voices on 31 December 2026. Until the change is over, whoever uses one is told so.
    const ends = Date.now() < Date.UTC(2027, 1, 1) && voices.some(v => v.id === voice.id && !v.mine), stays = voices.some(v => v.mine) ? 'A voice marked “Yours” stays.' : 'Add a voice from the Voice Library there, and it stays.';
    $('[data-agent-voice-lead]').textContent = voice.connected ? `It speaks with ${voice.name}, from your ElevenLabs account.${ends ? ` This is a standard voice, and ElevenLabs ends the old ones on 31 December 2026. ${stays}` : ''}` : 'Now it speaks with the voice of this device. Paste your ElevenLabs key, and it speaks with your voice.';
    setter.hidden = false; setter.textContent = voice.connected ? 'Change key or voice ID' : 'Connect my voice'; setter.classList.toggle('ops-button--main', !voice.connected); keyField.placeholder = voice.connected ? 'Already saved' : 'Paste your key here'; if (voice.connected && !voiceBox.open) idField.value = voice.id; $('[data-agent-off]').hidden = !voice.connected; if (trouble || voice.problem) tone(voice.problem || trouble, 'bad');
    const own = voices.filter(v => v.mine), few = wide ? voices : [...new Set([...voices.filter(v => v.id === voice.id), ...own, ...voices])].slice(0, Math.max(6, Math.min(own.length + 1, 12)));
    $('[data-agent-voices]').hidden = !voice.connected || !voices.length; more.hidden = voices.length <= few.length; more.textContent = `Show all ${voices.length} voices`;
    list.replaceChildren(...(wide ? voices : few).map(v => el('li', {}, el('button', { type: 'button', class: 'ag-voice', 'aria-pressed': String(v.id === voice.id), onclick: () => sample({ action: 'voice', id: v.id }, v.name) }, el('b', { text: v.name }), el('small', { text: ([v.mine && 'yours', v.about].filter(Boolean).join(', ') || 'from ElevenLabs').replace(/^./, c => c.toUpperCase()) })))));
    const bar = $('[data-agent-credits]'); bar.hidden = !(voice.connected && c?.all); if (c?.all) bar.replaceChildren(el('i', { style: `--v:${Math.min(1, c.used / c.all).toFixed(3)}` }), el('p', { text: `${many(c.used)} of ${many(c.all)} ElevenLabs credits used.${c.back ? ` New ones come on ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Manila' }).format(c.back)}.` : ''}` }));
    $('[data-agent-left]').textContent = brain ? `${left} questions left today.` : 'The AI is not switched on for this website yet.';
  }
  /** Saves a key or chooses a voice, and lets it be heard at once. */
  async function sample(data, name) {
    const mine = fresh(), voice = current = mouth(Object.freeze([])), form = $('[data-agent-key]'); asked = ''; unlock(); let bad = ''; tone(name ? `Asking ${name} to speak` : 'Checking the key'); set('thinking', ''); form.classList.add('is-working');
    try { await send('', data, voice, e => { if (e.t === 'voice') { info = { ...info, voice: e.voice, voices: e.voices || info?.voices }; voiceBox.close(); keyField.value = ''; drawn(); tone(data.action === 'voice' ? `${e.voice.name.replace(/^t/, 'T')} is chosen.` : 'Connected. This is how it sounds.', 'good'); } else if (e.t === 'note') bad = e.text; }); if (bad) tone(bad, 'bad'); await voice.end(); }
    catch (error) { if (mine === turn) tone(why(error), 'bad'); }
    finally { form.classList.remove('is-working'); }
    if (mine === turn) { rest(); if (data.action === 'connect' && info?.voice.connected) { const said = tone.last; info = null; await settings(); if (said) tone(...said); } }
  }
  setter.addEventListener('click', () => { tone(''); if (info?.voice.connected) idField.value = info.voice.id; voiceBox.showModal(); (info?.voice.connected ? idField : keyField).focus(); });
  $('[data-agent-key]').addEventListener('submit', event => {
    event.preventDefault(); const key = keyField.value.trim(), id = idField.value.trim();
    if (key) sample({ action: 'connect', key, voice: id }); else if (!info?.voice.connected) { tone('Please paste your ElevenLabs key first.', 'bad'); keyField.focus(); } else if (!id) { tone('Please paste a voice ID.', 'bad'); idField.focus(); } else sample({ action: 'voice', id }, 'this voice');
  });
  // A key that was typed is not left standing in a closed box.
  $('[data-agent-box-close]').addEventListener('click', () => voiceBox.close()); voiceBox.addEventListener('click', event => { if (event.target === voiceBox) voiceBox.close(); });
  voiceBox.addEventListener('close', () => { keyField.value = ''; });
  more.addEventListener('click', () => { wide = true; drawn(); list.querySelector('button')?.focus({ preventScroll: true }); });
  $('[data-agent-off]').addEventListener('click', async event => {
    const b = event.currentTarget; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Press again to disconnect'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Disconnect ElevenLabs'; }, 5000); return; }
    const r = await fetch('/api/admin/agent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"action":"remove"}' }).catch(() => null); if (!r?.ok) { tone('That did not work. Please try again.', 'bad'); return; } info = { ...info, voice: { connected: false }, voices: [], credits: null }; drawn(); tone('Disconnected. The key is deleted here. You can also delete it in ElevenLabs.');
  });
})();
