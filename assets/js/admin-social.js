/* The post planner of the panel: write a post, let the AI suggest the words, tick where it goes, and plan the day and time.
   Pictures are cut to the chosen shape in this browser, before they are sent. The whole picture is kept, so the cut can still be moved later. */
document.querySelectorAll('[data-post]').forEach(box => {
  'use strict';
  const second = box.dataset.post === '2', page = second ? 'social2' : 'social', api = `/api/admin/${page}`, mediaPath = name => second ? `${api}/media?name=${encodeURIComponent(name)}` : `/media/post/${name}`;
  const $ = (s, c = box) => c.querySelector(s), $$ = (s, c = box) => [...c.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat().filter(Boolean)); return n; };
  const ask = async (data, path = '') => { const r = await fetch(`${api}${path}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }), result = await r.json().catch(() => ({})); if (!r.ok) throw new Error(r.status === 401 ? 'Your session ended. Please sign in again.' : result.error || 'Please try again.'); return result; };
  /** Answers stand where the eye is: under the buttons of the form, or above the list. */
  const say = (text, tone = '', where = 'form') => { for (const line of $$('[data-post-say]')) { const here = line.dataset.postSay === where; line.textContent = here ? text : ''; line.dataset.tone = tone; if (here && text && tone === 'bad') { const r = line.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 70) line.scrollIntoView({ behavior: 'smooth', block: 'center' }); } } };
  /** About the connection: beside the key, where the eye is, and below as well, for when that box closes. */
  const tell = (text, tone = '') => { const line = $('[data-post-link-say]'); line.textContent = text; line.dataset.tone = tone; say(text, tone); };
  const form = $('[data-post-form]'), field = name => form.elements[name];

  // ── Time: everything is planned in Philippine time (UTC+8, no summer time) ──
  const HOUR = 3600000, DAY = 24 * HOUR, HOME = 8 * HOUR, pad = n => String(n).padStart(2, '0');
  const zoneOffset = () => second ? ({'Asia/Manila':8,'Asia/Dubai':4,'Asia/Riyadh':3,'Asia/Singapore':8,UTC:0}[field('timezone').value] ?? 8) * HOUR : HOME;
  const dayOf = ts => new Date(ts + zoneOffset()).toISOString().slice(0, 10), timeOf = ts => new Date(ts + zoneOffset()).toISOString().slice(11, 16), toTime = (day, time) => /^\d{4}-\d\d-\d\d$/.test(day) && /^\d\d:\d\d/.test(time) ? Date.parse(`${day}T${time.slice(0, 5)}:00Z`) - zoneOffset() : 0;
  const words = (options, zone = 'Asia/Manila') => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: zone, ...options }); return ts => f.format(ts); };
  const zone = () => second ? field('timezone').value : 'Asia/Manila', dayName = ts => words({ weekday: 'short', day: 'numeric', month: 'short' }, zone())(ts), monthName = words({ month: 'long', year: 'numeric' }, 'UTC'), hour = ts => words({ hour: '2-digit', minute: '2-digit' }, zone())(ts), dubai = words({ weekday: 'short', hour: '2-digit', minute: '2-digit' }, 'Asia/Dubai');

  let state = null, media = [], editing = '', month = dayOf(Date.now()).slice(0, 7), busy = 0, seen = '', to = null, shape = '', picked = false, view = '', locked = new Set();

  // ── Where it goes ──
  const plain = t => t.length, points = t => [...t].length;
  const NETS = {
    instagram: { name: 'Instagram', types: ['post', 'reel', 'story'], text: 2200, count: t => t.length + (t.match(/\n/g) || []).length }, facebook: { name: 'Facebook', types: ['post', 'reel', 'story'], text: 5000, count: plain, above: true },
    linkedin: { name: 'LinkedIn', text: 3000, count: t => t.replace(/https?:\/\/\S+/g, 'x'.repeat(24)).length, above: true }, threads: { name: 'Threads', text: 500, count: points, above: true }, bluesky: { name: 'Bluesky', text: 300, count: points, above: true }, tiktok: { name: 'TikTok', text: 2200, count: plain }, twitter: { name: 'X', text: 25000, count: plain, above: true }
  };
  if (second) NETS.youtube = { name: 'YouTube', text: 5000, count: plain };
  const TYPES = { post: 'Post', reel: 'Reel', story: 'Story' };
  const OTHER = { googlebusiness: 'Google Business', youtube: 'YouTube', pinterest: 'Pinterest', mastodon: 'Mastodon' };
  const channels = () => state?.account?.channels || [], netOf = c => NETS[c?.service]?.name || OTHER[c?.service] || c?.service || 'Buffer', first = c => NETS[c.service]?.types ? 'post' : '';
  const targets = () => channels().filter(c => to && c.id in to).map(c => ({ c, type: to[c.id] })), open4 = () => targets().filter(t => !locked.has(t.c.id));
  /** A new post goes to Instagram. Every other place is ticked by hand. */
  const usual = () => { if (!channels().length) return null; const c = channels().find(c => c.service === (second ? 'tiktok' : 'instagram') && !c.problem); return c ? { [c.id]: second ? '' : 'post' } : {}; };
  const waiting = c => (state?.posts || []).filter(p => p.id !== editing && p.to.some(t => t.channel === c.id && t.state === 'scheduled')).length;
  function places() {
    const all = channels(), where = $('[data-post-where]'); where.hidden = !all.length; if (all.length && !to) to = usual();
    const now = JSON.stringify([all, to, [...locked], all.map(waiting)]); if (where.dataset.now === now) return; where.dataset.now = now;
    const at = document.activeElement?.dataset?.place;
    $('ul', where).replaceChildren(...all.map(c => { const on = Boolean(to && c.id in to), out = locked.has(c.id), n = waiting(c); return el('li', { class: on ? 'is-on' : '' },
      el('label', { class: 'ops-post__check' }, el('input', { type: 'checkbox', 'data-place': c.id, checked: on, disabled: out || Boolean(c.problem) && !on, onchange: e => { if (e.target.checked) { to[c.id] = first(c); view = c.id; } else delete to[c.id]; fitShape(); draw(); } }), el('span', {}, el('b', { text: netOf(c) }), el('i', { text: out ? 'Already out' : c.problem || `${c.name}${n ? ` · ${n} of 10 waiting` : ''}` }))),
      on && NETS[c.service]?.types && el('span', { class: 'ops-post__types', role: 'group', 'aria-label': `What to make on ${netOf(c)}` }, NETS[c.service].types.map(t => el('button', { type: 'button', 'data-place': `${c.id}:${t}`, 'aria-pressed': String(to[c.id] === t), disabled: out, text: TYPES[t], onclick: () => { to[c.id] = t; view = c.id; fitShape(); draw(); } })))); }));
    if (at) $(`[data-place="${at}"]`)?.focus();
  }

  // ── Shapes ──
  const SHAPES = [['', 'As it is'], ['4:5', 'Portrait'], ['1:1', 'Square'], ['1.91:1', 'Wide'], ['16:9', 'Film'], ['9:16', 'Tall']], LOW = 4 / 5, HIGH = 1.91;
  const value = id => { const [w, h] = id.split(':').map(Number); return w / h; }, near = (a, b) => Math.abs(a / b - 1) < .02;
  const tall = t => t.type === 'story' || t.type === 'reel';
  /** Does this shape suit every place that is ticked? */
  const suits = id => open4().every(t => tall(t) ? id === '9:16' : t.c.service === 'instagram' ? id !== '9:16' : t.c.service === 'linkedin' ? id !== '9:16' : true);
  function fitShape() { if (!picked || !suits(shape)) shape = suits('') ? '' : open4().some(tall) && !strict() ? '9:16' : ''; }
  const strict = () => open4().some(t => t.c.service === 'instagram' && t.type === 'post');
  /** The shape a picture is sent in. "As it is" follows the first file, because the pictures of one post share one shape. */
  const target = () => { if (shape) return value(shape); const own = media[0]?.own || media[0]?.ratio || LOW; return strict() ? Math.min(HIGH, Math.max(LOW, own)) : Math.min(2, Math.max(.5, own)); };
  const whole = m => !shape || m.fit;
  const inside = m => !strict() || !m.image || m.image.width / m.image.height >= .8 && m.image.width / m.image.height <= 1.91;
  const recipe = m => { const r = target(); return near(m.own || r, r) && (whole(m) || m.z === 1) && inside(m) ? `${r.toFixed(3)}` : whole(m) ? `${r.toFixed(3)} whole` : `${r.toFixed(3)} ${m.x.toFixed(3)} ${m.y.toFixed(3)} ${m.z.toFixed(2)}`; };
  const clock = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`, shapeName = r => (SHAPES.slice(1).find(([id]) => near(value(id), r)) || [r > 1 ? 'wider than high' : 'higher than wide'])[0];

  /** What does not work, or works differently than one may think. `bad` stops the planning. */
  function notes() {
    const list = [], films = media.filter(m => m.type === 'video'), alone = media.length === 1 && films.length === 1, add = (tone, t, text) => list.push({ tone, text: `${netOf(t.c)}: ${text}` });
    for (const t of open4()) {
      const { service } = t.c, kind = t.type, bad = text => add('bad', t, text), note = text => add('', t, text), most = kind === 'story' && service === 'instagram' ? 60 : service === 'instagram' ? 900 : service === 'facebook' ? kind === 'reel' ? 90 : kind === 'story' ? 60 : 14400 : service === 'linkedin' ? 1800 : 0;
      if (second && !alone) bad('add exactly one MP4 video.');
      if (second && service === 'youtube' && !field('yt_title').value.trim()) bad('enter a YouTube title.');
      if (kind === 'reel' && media.length && !alone) bad('a reel is one video, without pictures.');
      if (kind === 'story' && service === 'facebook' && media.length > 1) bad('a story takes one picture or one video.');
      if (['facebook', 'linkedin', 'bluesky', 'tiktok'].includes(service) && kind !== 'reel' && kind !== 'story' && films.length && media.length > 1) bad('pictures or one video, not both in one post.');
      for (const m of films) {
        if (most && m.seconds > most + .5) bad(`this video is ${clock(m.seconds)} long. ${kind === 'post' || !kind ? 'The limit is' : `A ${kind} takes`} ${most < 120 ? `${most} seconds` : `${most / 60} minutes`}${kind === 'post' || !kind ? '' : ' at most'}. Please shorten it first.`);
        if (service === 'facebook' && m.ratio && (kind === 'reel' && (m.ratio < .52 || m.ratio > 1.95) || kind === 'story' && (m.ratio < .25 || m.ratio > 4))) bad(`this video is too ${m.ratio > 1 ? 'wide' : 'narrow'} for a ${kind}.`);
        else if ((tall(t) || service === 'instagram' && alone) && m.ratio && !near(m.ratio, 9 / 16)) note(`this video is ${shapeName(m.ratio)}, not 9:16, so it does not fill the screen. Videos cannot be cut here.`);
        else if (service === 'instagram' && kind === 'post' && media.length > 1 && m.ratio && (m.ratio < .795 || m.ratio > 1.785)) bad('a video beside other files has to be between 4:5 and 16:9, or it does not go out by itself. Post it alone as a reel.');
        else if (service === 'instagram' && kind === 'post' && media.length > 1 && m.ratio && !near(m.ratio, target())) note('it cuts a video in a set to the shape of the first file.');
      }
      if (service === 'instagram' && kind === 'post' && alone) note('a single video always goes out as a reel there.');
      if (service === 'instagram' && kind === 'post' && shape === '9:16' && media.some(m => m.type === 'image')) bad('a post cannot be 9:16. Choose another shape, or make it a story.');
      if (kind === 'story' && media.some(m => m.type === 'image') && !near(target(), 9 / 16)) note('a story fills the screen only in 9:16.');
      if (service === 'linkedin' && shape === '9:16' && media.some(m => m.type === 'image')) note('it may cut a 9:16 picture in the feed.');
      if (kind === 'story') note('a story goes out without your words. Text, links, music and stickers have to be in the picture already.');
      if (waiting(t.c) >= 10) note('ten posts are waiting there. Free Buffer accounts may not take more until one is out.');
    }
    return list;
  }

  // ── Pictures and videos ──
  const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  const jpeg = (canvas, quality) => new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error('This picture could not be read.')), 'image/jpeg', quality));
  function small(source, w, h) { const c = canvasOf(150, Math.min(188, Math.max(80, 150 * h / w))), k = Math.max(c.width / w, c.height / h), x = c.getContext('2d'); x.drawImage(source, (c.width - w * k) / 2, (c.height - h * k) / 2, w * k, h * k); return c.toDataURL('image/jpeg', .66); }
  /** Draws a picture in its shape: cut where the owner wants it, or whole on a soft copy of itself. It is never stretched. `move` shifts it, in pixels of `c`. */
  function paint(c, m, all = whole(m), [dx, dy] = [0, 0]) {
    const { width: w, height: h } = m.image, x = c.getContext('2d'), at = (k, px, py) => x.drawImage(m.image, (c.width - w * k) * px, (c.height - h * k) * py, w * k, h * k), cover = Math.max(c.width / w, c.height / h);
    if (dx || dy) {
      const alone = all && !near(m.own, c.width / c.height), k = alone ? Math.min(c.width / w, c.height / h) : cover * (all ? 1 : m.z), [px, py] = all ? [.5, .5] : [m.x, m.y], spot = [(c.width - w * k) * px + dx, (c.height - h * k) * py + dy, w * k, h * k];
      x.fillStyle = '#010F0B'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; if (alone) { x.filter = `blur(${Math.round(c.width / 28)}px) brightness(.72)`; at(cover * 1.12, .5, .5); x.filter = 'none'; } else extend(c, m.image, spot);
      return x.drawImage(m.image, ...spot);
    }
    x.fillStyle = '#010F0B'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    if (!all) return at(cover * m.z, m.x, m.y);
    if (near(m.own, c.width / c.height)) return at(cover, .5, .5);
    x.filter = `blur(${Math.round(c.width / 28)}px) brightness(.72)`; at(cover * 1.12, .5, .5); x.filter = 'none'; at(Math.min(c.width / w, c.height / h), .5, .5);
  }
  /** Fills what a moved picture leaves empty at an edge: the picture again, turned over at that edge, sharp where they touch and soon soft. */
  function extend(c, image, [X, Y, W, H]) {
    const x = c.getContext('2d');
    for (const [gap, edge, flat, first] of [[Y, Y, false, true], [c.height - Y - H, Y + H, false, false], [X, X, true, true], [c.width - X - W, X + W, true, false]]) {
      if (gap < .5) continue; const e = edge + (first ? 1 : -1); // One pixel under the picture, so that no line shows between them.
      const turned = (to, a, b) => { if (flat) to.setTransform(-a, 0, 0, b, 2 * e * a, 0); else to.setTransform(a, 0, 0, -b, 0, 2 * e * b); to.drawImage(image, X, Y, W, H); to.setTransform(1, 0, 0, 1, 0, 0); };
      turned(x, 1, 1);
      // Soft in every browser: very small, then twice as big again and again.
      let s = canvasOf(Math.max(6, c.width / 90), Math.max(6, c.height / 90)), y = s.getContext('2d'); const a = s.width / c.width, b = s.height / c.height; y.imageSmoothingQuality = 'high'; y.setTransform(a, 0, 0, b, 0, 0); y.drawImage(image, X, Y, W, H); turned(y, a, b);
      for (let i = 0; i < 5; i++) { const n = canvasOf(s.width * 2, s.height * 2); y = n.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(s, 0, 0, n.width, n.height); s = n; }
      const to = first ? edge - gap * .3 : edge + gap * .3, k = flat ? s.width / c.width : s.height / c.height, g = flat ? y.createLinearGradient(edge * k, 0, to * k, 0) : y.createLinearGradient(0, edge * k, 0, to * k); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); y.globalCompositeOperation = 'destination-in'; y.fillStyle = g; y.fillRect(0, 0, s.width, s.height);
      x.drawImage(s, 0, 0, c.width, c.height);
    }
  }
  async function picture(file) {
    const image = await createImageBitmap(file).catch(() => { throw new Error(`${file.name || 'This picture'} could not be opened. Please use JPG, PNG or WebP.`); });
    const k = Math.min(1, 2400 / Math.max(image.width, image.height)), c = canvasOf(image.width * k, image.height * k), x = c.getContext('2d'); x.fillStyle = '#010F0B'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(image, 0, 0, c.width, c.height); image.close();
    return { image: c, own: c.width / c.height };
  }
  /** The whole picture of a post that was saved before. */
  const wake = m => m.type !== 'image' || m.image ? Promise.resolve() : m.waking ||= fetch(mediaPath(`${m.src || m.id}.jpg`)).then(r => { if (!r.ok) throw new Error('A picture of this post is not here any more. Please add it again.'); return r.blob(); }).then(picture).then(p => { Object.assign(m, p); draw(); }).finally(() => { m.waking = null; });
  /** Makes the files that go out. Only pictures that were changed are made and sent again. A draft needs no video with a cover in it yet. */
  async function finish(as) {
    if (!second && as !== 'draft') await film();
    for (const m of media) {
      if (m.type !== 'image') continue; await wake(m); const now = `${recipe(m)} b`, r = target(); if (m.made === now && m.id) continue;
      const { width: w, height: h } = m.image, need = whole(m) ? Math.max(w, h * r) : Math.min(w, h * r) / m.z, wide = Math.min(r < .7 ? 1080 : 1440, Math.max(640, need)), size = Math.round(wide / 4) * 4;
      // Instagram counts exactly: 0.7998 is not 4:5 any more, and Buffer would then only send a reminder. So the height is rounded to the inner side.
      let high = Math.round(size / r); if (r > .79 && r < 1.92) { if (size / high < .8) high = Math.floor(size / .8); if (size / high > 1.91) high = Math.ceil(size / 1.91); } const c = canvasOf(size, high); paint(c, m);
      m.thumb = small(c, c.width, c.height); m.id = near(m.own, r) && now === `${r.toFixed(3)} b` && w <= 1440 ? m.src : await send({ type: 'image', key: m.key, blob: await jpeg(c, .92) }); m.made = now;
    }
  }
  function video(file) {
    return new Promise((ok, no) => {
      let at = 0, looked = false; const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' }), url = URL.createObjectURL(file), fail = text => { clearTimeout(timer); URL.revokeObjectURL(url); no(new Error(text)); }, timer = setTimeout(() => finish(''), 12000);
      const finish = thumb => { clearTimeout(timer); ok({ type: 'video', blob: file, thumb, at, ratio: v.videoWidth ? v.videoWidth / v.videoHeight : 0, seconds: Number.isFinite(v.duration) ? v.duration : 0, url }); };
      v.onerror = () => fail(`${file.name} could not be opened. Please export it as MP4.`);
      v.onloadedmetadata = () => { if (v.duration < 3) return fail('A video needs at least 3 seconds.'); v.currentTime = .001; };
      v.onseeked = () => { try { if (!looked && black(v)) { looked = true; at = usually(v.duration); v.currentTime = at / 1000; return; } finish(small(v, v.videoWidth, v.videoHeight)); } catch { finish(''); } };
      v.src = url;
    });
  }
  function send(item) {
    return new Promise((ok, no) => {
      const x = new XMLHttpRequest(); x.open('POST', `${api}/file?type=${item.type}&size=${item.blob.size}`); x.setRequestHeader('Content-Type', item.type === 'video' ? 'video/mp4' : 'image/jpeg');
      x.upload.onprogress = e => { item.part = e.loaded / e.total; const bar = $(`[data-file="${item.key}"] i`); if (bar) bar.style.setProperty('--v', item.part); };
      x.onload = () => { let r = {}; try { r = JSON.parse(x.responseText); } catch { /* not our answer */ } x.status === 200 && r.id ? ok(r.id) : no(new Error(r.error || 'The file did not arrive. Please try again.')); };
      x.onerror = () => no(new Error('The file did not arrive. Please check your connection.')); x.send(item.blob);
    });
  }
  async function add(files) {
    let looked = false; const had = media.length;
    for (const [n, file] of files.entries()) {
      if (media.length >= (second ? 1 : 10)) { say(second ? 'Account 2 takes one video per post.' : 'One post takes ten pictures or videos.', 'bad'); break; }
      const moving = file.type.startsWith('video/') || /\.(mp4|mov|m4v)$/i.test(file.name);
      if (second && (!moving || !/\.mp4$/i.test(file.name))) { say('Account 2 accepts MP4 video only.', 'bad'); continue; }
      if (!moving && !file.type.startsWith('image/')) { say(`${file.name} is not a picture or a video.`, 'bad'); continue; }
      if (moving && file.size > 95 * 1048576) { say(`${file.name} is over 95 MB. Please export it a little smaller.`, 'bad'); continue; }
      busy++; say('Getting the file ready…'); buttons(); let item;
      try {
        if (moving) { item = await video(file); item.key = Math.random().toString(36).slice(2); media.push(item); draw(); if (n === files.length - 1) { looked = true; look(); } item.id = await send(item); }
        else { item = { type: 'image', key: Math.random().toString(36).slice(2), x: .5, y: .5, z: 1, fit: false, ...await picture(file) }; item.thumb = small(item.image, item.image.width, item.image.height); media.push(item); draw(); if (n === files.length - 1) { looked = true; look(); } item.src = await send({ type: 'image', key: item.key, blob: await jpeg(item.image, .93) }); item.id = item.src; }
        say(moving ? 'Ready.' : 'Ready. Choose a shape below if you like.', 'good');
      } catch (e) { media = media.filter(m => m !== item); say(e.message, 'bad'); }
      busy--; draw();
    }
    if (!looked && media.length > had) look();
  }
  /** Files from the Assets (admin-library.js). Each comes as a copy and goes the same way as a file from this device, with its cover and all checks. */
  async function stored(list) {
    const files = []; busy++; buttons();
    for (const f of list) {
      say(`Opening ${f.name} from your Assets…`);
      try { const r = await fetch(window.CEREVIK.teamFiles.link(f.id)); if (!r.ok) throw 0; files.push(new File([await r.blob()], f.name, { type: f.type })); } catch { busy--; buttons(); say(`${f.name} could not be opened. Please try again.`, 'bad'); return; }
    }
    busy--; await add(files);
  }
  if (!second) window.CEREVIK.planner = { stored, room: () => 10 - media.length };
  const drop = $('[data-post-drop]'), pick = $('[data-post-files]');
  pick.addEventListener('change', () => { add([...pick.files]); pick.value = ''; });
  for (const name of ['dragenter', 'dragover']) drop.addEventListener(name, e => { e.preventDefault(); drop.classList.add('is-over'); });
  for (const name of ['dragleave', 'drop']) drop.addEventListener(name, e => { e.preventDefault(); drop.classList.remove('is-over'); });
  drop.addEventListener('drop', e => add([...e.dataTransfer.files]));

  // ── The post as it will look ──
  const CONTACT = box.dataset.contact, own = () => ['hook', 'body', 'cta', 'tags'].map(n => field(n).value.trim());
  /** The contact lines stand above the hashtags, unless they are switched off or already written by hand. Alone they are no post. */
  const caption = () => { const [hook, body, cta, tags] = own(), any = [hook, body, cta, tags].some(Boolean); return [hook, body, cta, any && field('contact').checked && !/info@cerevik\.com/i.test([hook, body, cta, tags].join(' ')) ? CONTACT : '', tags].filter(Boolean).join('\n\n'); };
  const address = m => m.url || mediaPath(`${m.id}.${m.type === 'video' ? 'mp4' : 'jpg'}`);
  let shown = 0, frame = null;
  function draw() {
    places(); cover(); if (second) $('[data-youtube-fields]').hidden = !targets().some(t => t.c.service === 'youtube') && channels().length > 0; const due = toTime(field('day').value, field('time').value), text = caption(), tags = (text.match(/#[\p{L}\p{N}_]+/gu) || []).length, all = targets(), worded = all.filter(t => t.type !== 'story' && NETS[t.c.service]);
    $('[data-post-media]').replaceChildren(...media.map((m, i) => el('li', { 'data-file': m.key || m.id, class: i === shown && media.length > 1 ? 'is-on' : '' }, m.thumb ? el('img', { src: m.thumb, alt: '' }) : m.type === 'image' ? el('img', { src: address(m), alt: '' }) : el('span', { text: 'Video' }), !m.id && el('i', {}), el('button', { type: 'button', 'aria-label': 'Remove this file', text: '×', onclick: () => { media = media.filter(x => x !== m); shown = 0; draw(); } }))));
    drop.classList.toggle('has-files', media.length > 0);
    const sizes = worded.map(t => [netOf(t.c), NETS[t.c.service].count(text), NETS[t.c.service].text]), many = tags > 5 && all.some(t => t.c.service === 'instagram' && t.type !== 'story');
    $('[data-post-count]').textContent = `${sizes.length ? sizes.map(([n, a, b]) => `${n} ${a.toLocaleString('en')} of ${b.toLocaleString('en')}`).join(' · ') : `${text.length.toLocaleString('en')} characters`}${tags ? ` · ${tags} ${tags === 1 ? 'hashtag' : 'hashtags'}${many ? ', Instagram may count only 5' : ''}` : ''}`; $('[data-post-count]').dataset.tone = many || sizes.some(([, a, b]) => a > b) ? 'bad' : '';
    $('[data-post-when]').textContent = due ? `${dayName(due)}, ${hour(due)} in ${second ? zone() : 'the Philippines'} · ${dubai(due)} in Dubai` : 'Choose a day and a time.';
    $('[data-post-ai]').hidden = all.length > 0 && !all.some(t => ['instagram', 'tiktok', 'youtube'].includes(t.c.service));
    shown = Math.min(shown, Math.max(0, media.length - 1)); const m = media[shown];
    // Shapes: only for pictures.
    const cut = $('[data-post-cut]'), pictures = media.some(x => x.type === 'image'); cut.hidden = !media.length; $('[data-post-shapes]').hidden = !pictures;
    if (pictures) $('[data-post-shapes]').replaceChildren(...[...SHAPES].sort((a, b) => suits(b[0]) - suits(a[0])).map(([id, name]) => el('button', { type: 'button', 'aria-pressed': String(shape === id), 'data-shape': id, class: suits(id) ? '' : 'is-off', title: suits(id) ? '' : 'Does not suit every place you ticked', onclick: () => { shape = id; picked = true; draw(); $(`[data-shape="${id}"]`).focus(); } }, el('i', { style: `aspect-ratio:${id ? value(id) : m?.own || .8}` }), el('span', { text: name }), id && el('small', { text: id }))));
    const movable = m?.type === 'image' && shape !== ''; $('[data-post-zoom]').hidden = !movable; if (movable) { field('fit').checked = Boolean(m.fit); field('zoom').value = m.z; field('zoom').disabled = Boolean(m.fit); }
    $('[data-post-film]').textContent = m?.type === 'video' && m.ratio ? `This video is ${shapeName(m.ratio)}${m.seconds ? `, ${clock(m.seconds)} long` : ''}. A video keeps its own shape here.` : movable ? m.fit ? 'The whole picture shows, on a soft copy of itself.' : 'Drag the picture in the preview to choose what shows.' : '';
    $('[data-post-notes]').replaceChildren(...(media.length || all.some(t => t.type === 'story') ? notes() : []).map(n => el('li', { 'data-tone': n.tone, text: n.text })));
    // The preview, one place at a time.
    if (!all.some(t => t.c.id === view)) view = all[0]?.c.id || ''; const now = all.find(t => t.c.id === view), tabs = $('[data-post-tabs]'); tabs.hidden = all.length < 2;
    tabs.replaceChildren(...all.map(t => el('button', { type: 'button', 'aria-pressed': String(t.c.id === view), text: netOf(t.c), onclick: () => { view = t.c.id; draw(); } })));
    const stage = $('[data-post-stage]'), story = now?.type === 'story', r = target(); $('.ops-post__phone').dataset.look = story ? 'story' : NETS[now?.c.service]?.above ? 'above' : '';
    if (m?.type === 'image' && !m.image) wake(m).catch(e => say(e.message, 'bad'));
    const key = !m ? '' : m.type === 'video' ? address(m) : m.image ? `${m.key || m.id} ${recipe(m)}` : `wait ${m.id}`;
    if (stage.dataset.now !== key) {
      stage.dataset.now = key; const live = m?.image && frame?.isConnected && frame.item === m ? frame : null;
      if (m?.image) { frame = live || el('canvas', { role: 'img', 'aria-label': 'The picture of this post' }); frame.width = 640; frame.height = Math.round(640 / r); frame.item = m; paint(frame, m); if (!live) { stage.replaceChildren(frame); hold(frame, () => m, () => shape !== '' && !m.fit); } }
      else stage.replaceChildren(!m ? el('p', { text: 'Your picture or video' }) : m.type === 'video' ? el('video', { src: key, controls: true, muted: true, playsinline: true, preload: 'metadata' }) : el('p', { text: 'Opening the picture…' }));
    }
    if (m?.type === 'video') poster($('video', stage), m);
    stage.classList.toggle('is-movable', Boolean(movable && !m.fit)); stage.hidden = !m && NETS[now?.c.service]?.above === true && !tall(now); stage.style.aspectRatio = now && tall(now) ? '9 / 16' : String(m ? m.type === 'video' ? m.ratio || LOW : r : LOW);
    const dots = $('[data-post-dots]'); dots.hidden = media.length < 2; dots.replaceChildren(...media.map((x, i) => el('button', { type: 'button', 'aria-label': `Show file ${i + 1}`, 'aria-pressed': String(i === shown), onclick: () => { shown = i; draw(); } })));
    const name = now?.c.name || 'your account'; $('[data-post-name]').textContent = name;
    $('[data-post-caption]').replaceChildren(...(story ? [el('span', { text: 'A story shows no words under it.' })] : text ? NETS[now?.c.service]?.above ? [text] : [el('b', { text: name }), ` ${text}`] : [el('span', { text: 'Your words appear here.' })]));
    buttons(); if (!second) wall();
  }
  /** Moves the cut with a finger or the mouse, or with the arrow keys. */
  const bound = n => Math.min(1, Math.max(0, n));
  /** How far a picture can be moved in its shape, to the side and up, in pixels of the screen. */
  const roomIn = (c, m) => { const k = Math.max(c.width / m.image.width, c.height / m.image.height) * m.z, b = c.getBoundingClientRect(), s = Math.min(b.width / c.width, b.height / c.height) || 1; return [(m.image.width * k - c.width) * s, (m.image.height * k - c.height) * s]; };
  function hold(c, item, free) {
    let last = null; const by = (dx, dy) => { const m = item(), [w, h] = roomIn(c, m); if (w > 1) m.x = bound(m.x - dx / w); if (h > 1) m.y = bound(m.y - dy / h); draw(); };
    c.tabIndex = 0; c.addEventListener('pointerdown', e => { if (!free()) return; last = [e.clientX, e.clientY]; try { c.setPointerCapture(e.pointerId); } catch { /* not needed */ } e.preventDefault(); c.focus(); });
    c.addEventListener('pointermove', e => { if (!last) return; const [x, y] = last; last = [e.clientX, e.clientY]; by(e.clientX - x, e.clientY - y); });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { last = null; });
    c.addEventListener('keydown', e => { const go = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (go && free()) { e.preventDefault(); by(...go); } });
  }

  // ── The cover of a video ──
  /* As in Instagram: a moment of the video, or a picture of one's own. No place takes a picture from another program, and Facebook and LinkedIn take not
     even a moment. The first frame is the one that shows for sure on Instagram. So every other cover is put on the first frame of the video, made in this
     browser (src/cover-film.mjs) when the post is planned, and that video goes to every place.
     The square is what the profile shows. Instagram always takes the middle of a cover, 3:4, and lets no other program say anything else. So when the owner
     drags the square, the cover itself is moved until the square stands in its middle, also when it is a frame of the video (`still`). */
  const coverBox = $('[data-post-cover]'), faceBox = $('[data-cover-face]'), sheet = $('canvas', faceBox), probe = $('video', faceBox), strip = $('[data-cover-strip] div');
  /** The moment a new video starts with when its first frame is black: one second in. Otherwise the first frame is the cover. */
  function usually(seconds) { return Math.round(1000 * Math.min(1, (seconds || 0) / 3)); }
  function black(v) { const c = canvasOf(24, 24), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(v, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2]; return sum / (3 * 576) < 14; }
  /** Where Buffer can set a cover. */
  const takes = t => t.c.service === 'instagram' && t.type !== 'story' || t.c.service === 'tiktok';
  const covers = () => media.length === 1 && media[0].type === 'video' && (second ? open4().some(t => t.c.service === 'tiktok') : !channels().length || open4().some(t => t.type !== 'story')) ? media[0] : null;
  const ownCover = m => m?.from === 'own' && m.cover ? m.cover : null, cutOf = o => `${o.pic} ${o.fit ? 'whole' : `${o.x.toFixed(3)} ${o.y.toFixed(3)} ${o.z.toFixed(2)}`}`;
  const onProfile = () => !second && (!channels().length || open4().some(t => takes(t) && t.c.service === 'instagram')), shapeOf = m => m.ratio || 9 / 16;
  /** The part of the cover that the profile shows, to the side and up: 1 is all of it. */
  const partOf = r => [Math.min(1, .75 / r), Math.min(1, r / .75)];
  /** The square of the cover that is chosen now. sx and sy: 0 is the left or upper end, .5 the middle, 1 the right or lower end. */
  const square = m => { const s = ownCover(m) || (m.still ||= {}); s.sx ??= .5; s.sy ??= .5; return s; };
  const shift = (m, c) => { const s = square(m), [w, h] = partOf(shapeOf(m)); return onProfile() ? [Math.round((1 - w) * c.width * (.5 - s.sx)), Math.round((1 - h) * c.height * (.5 - s.sy))] : [0, 0]; };
  const moved = m => shift(m, { width: 1080, height: 1080 / shapeOf(m) }).some(Boolean);
  /** What has to be put on the first frame: an own picture, or a frame that is another one or whose square was moved. */
  const inFilm = m => !second && m && (ownCover(m) || (moved(m) || m.at > 0 ? m.still ||= {} : null)), recipeOf = m => { const o = ownCover(m), s = square(m); return `${o ? cutOf(o) : `at ${m.at}`}${moved(m) ? ` ${s.sx.toFixed(3)} ${s.sy.toFixed(3)}` : ''}`; };
  const exact = ms => `${Math.floor(ms / 60000)}:${pad(Math.floor(ms / 1000) % 60)}.${Math.floor(ms / 100) % 10}`;
  let wanted = -1, reached = -1, posterSoon = 0;
  /** The cover as it is now, for the small pictures, the preview and "Your Instagram". */
  function faced(m, item, all, r) {
    const key = `${item.key || ''} ${recipeOf(m)} ${r}`; if (m.faceKey === key) return false; m.faceKey = key; const c = canvasOf(540, 540 / r); paint(c, item, all, shift(m, c)); m.view = c; m.thumb = small(c, c.width, c.height); return true;
  }
  /** The frame at the chosen moment, as a picture. */
  const asItem = image => ({ image, own: image.width / image.height, x: .5, y: .5, z: 1 });
  function shoot(v, long) { const k = Math.min(1, long / Math.max(v.videoWidth, v.videoHeight)), c = canvasOf(v.videoWidth * k, v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c; }
  /** Leads the video in the cover box to the wanted moment. While the slider moves, only the newest wish counts. */
  function seek() {
    const m = covers(); if (!m || probe.dataset.of !== address(m) || probe.readyState < 2 || probe.seeking) return;
    if (reached !== wanted) { reached = wanted; probe.currentTime = Math.max(0, Math.min(wanted / 1000, (probe.duration || m.seconds) - .02)) + .001; return; }
    if (m.shotAt !== m.at) { m.shot = asItem(shoot(probe, 960)); m.shotAt = m.at; } if (!ownCover(m)?.image && faced(m, m.shot, false, m.shot.own)) draw(); if (!m.strip) frieze(m);
  }
  for (const n of ['loadeddata', 'seeked']) probe.addEventListener(n, seek);
  /** Eight looks at the video in a row, under the slider. */
  async function frieze(m) {
    m.strip = Array.from({ length: 8 }, () => canvasOf(68, 100)); strip.replaceChildren(...m.strip); const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' });
    try {
      const ready = wait(v, 'loadeddata', 20000); v.src = address(m); await ready; const w = v.videoWidth, h = v.videoHeight, k = Math.max(68 / w, 100 / h);
      for (const [i, c] of m.strip.entries()) { const there = wait(v, 'seeked'); v.currentTime = v.duration * (i + .5) / 8; await there; c.getContext('2d').drawImage(v, (68 - w * k) / 2, (100 - h * k) / 2, w * k, h * k); }
    } catch { /* The slider works without them. */ } finally { v.removeAttribute('src'); v.load(); }
  }
  function poster(v, m) { if (!v || !m.view || v.dataset.face === m.faceKey) return; v.dataset.face = m.faceKey; clearTimeout(posterSoon); posterSoon = setTimeout(() => { v.poster = m.view.toDataURL('image/jpeg', .8); if (v.paused) v.load(); }, v.poster ? 300 : 0); }
  function cover() {
    const m = covers(); coverBox.hidden = !m; if (!m) { if (probe.dataset.of) { delete probe.dataset.of; probe.removeAttribute('src'); probe.load(); } return; }
    m.from ||= m.cover ? 'own' : 'film'; if (!(m.at >= 0)) m.at = 0;
    const own = m.from === 'own', o = ownCover(m), r = shapeOf(m), high = m.seconds * 1000 || 1, names = (some, end) => [...new Set(open4().filter(some).map(t => netOf(t.c) + end))], free4 = names(t => t.type !== 'story' && !takes(t), ''), tales = names(t => t.type === 'story', ' story'), ig = onProfile();
    if (probe.dataset.of !== address(m)) { probe.dataset.of = address(m); reached = -1; probe.src = address(m); } wanted = m.at; seek(); if (m.strip && strip.firstChild !== m.strip[0]) strip.replaceChildren(...m.strip); else if (!m.strip) strip.replaceChildren();
    for (const b of $$('[data-cover-from]')) b.setAttribute('aria-pressed', String(b.dataset.coverFrom === m.from));
    $('[data-cover-film]').hidden = own; $('[data-cover-own]').hidden = !own; $('[data-cover-move]').hidden = !o; $('[data-cover-file] span').textContent = o ? 'Choose another picture' : 'Choose a picture';
    field('at').max = Math.max(1, Math.floor(high - 40)); if (Number(field('at').value) !== m.at) field('at').value = m.at; $('[data-cover-time]').textContent = `${exact(m.at)} / ${exact(high)}`;
    faceBox.style.aspectRatio = String(r); faceBox.dataset.shape = r > 1.05 ? 'wide' : ''; sheet.hidden = !o?.image; probe.hidden = Boolean(o?.image);
    if (o && !o.image) wakeCover(o).then(draw, e => say(e.message, 'bad'));
    if (o?.image) { const w = 540, h = Math.round(540 / r); if (sheet.width !== w || sheet.height !== h) { sheet.width = w; sheet.height = h; } paint(sheet, o, o.fit); field('closer').value = o.z; field('closer').disabled = o.fit; field('coverfit').checked = o.fit; faced(m, o, o.fit, r); }
    // The square: what the profile shows, 3:4.
    const s = square(m), [wide, tall] = partOf(r), sideways = wide < 1, there = sideways ? s.sx : s.sy, free = Math.min(wide, tall) < .97, off = ig && moved(m), loose = Boolean(o?.image && !o.fit && roomIn(sheet, o).some(n => n > 1)); lines.hidden = !ig;
    lines.style.inset = `${100 * (1 - tall) * s.sy}% ${100 * (1 - wide) * (1 - s.sx)}% ${100 * (1 - tall) * (1 - s.sy)}% ${100 * (1 - wide) * s.sx}%`; lines.dataset.free = free ? sideways ? 'x' : 'y' : ''; lines.tabIndex = free ? 0 : -1; lines.setAttribute('aria-disabled', String(!free)); lines.setAttribute('aria-orientation', sideways ? 'horizontal' : 'vertical'); lines.setAttribute('aria-valuenow', String(Math.round(there * 100)));
    lines.setAttribute('aria-valuetext', Math.abs(there - .5) < .005 ? 'In the middle' : `${Math.round(Math.abs(there - .5) * 200)}% to the ${sideways ? there < .5 ? 'left' : 'right' : there < .5 ? 'top' : 'bottom'}`); $('[data-cover-middle]').hidden = !off; faceBox.classList.toggle('is-movable', loose); sheet.tabIndex = loose ? 0 : -1;
    const soft = o?.image && Math.min(o.image.width, o.image.height * r) / (o.fit ? 1 : o.z) < Math.min(720, r < 1 ? 720 : 960);
    $('[data-cover-say]').replaceChildren(...[
      own ? !o ? 'JPG or PNG, best 1080 × 1920 pixels. Until you choose one, the frame stays the cover.' : o.fit ? 'The whole picture shows, on a soft copy of itself.' : loose ? free && ig ? 'To move the picture itself, drag it outside the square.' : 'Drag the picture to choose what shows.' : '' : 'Slide to the moment you want. People see it before the video plays.',
      ig && (!free ? 'The lines mark what your profile shows. The Reels tab shows all of it.' : !off ? 'Drag the square to choose what your profile shows. The Reels tab shows all of it.' : 'Your profile shows the square. Instagram always takes the middle, so the whole cover moves with it, and a soft edge fills the gap.'), soft && 'This picture is small, so the cover may look soft. 1080 × 1920 pixels are best.',
      inFilm(m) && 'It becomes the very first frame of the video, for a blink. That is where Instagram takes the cover from.',
      free4.length > 0 && `${free4.join(' and ')}: Buffer cannot set the cover there, so another frame may show. To be sure of it, post this video there by hand and choose the cover.`, tales.length > 0 && `${tales.join(' and ')}: a story has no cover.`].filter(Boolean).map(text => el('span', { text })));
  }
  const wakeCover = o => o.image ? Promise.resolve() : o.waking ||= fetch(mediaPath(`${o.pic}.jpg`)).then(r => { if (!r.ok) throw new Error('The picture of the cover is not here any more. Please choose it again.'); return r.blob(); }).then(picture).then(p => { Object.assign(o, p); }).finally(() => { o.waking = null; });
  for (const b of $$('[data-cover-from]')) b.addEventListener('click', () => { const m = covers(); if (!m) return; m.from = b.dataset.coverFrom; draw(); if (m.from === 'own' && !m.cover) $('[data-cover-file] input').click(); });
  field('at').addEventListener('input', e => { const m = covers(); if (m) m.at = Math.round(Number(e.target.value)); });
  for (const b of $$('[data-cover-step]')) b.addEventListener('click', () => { const m = covers(); if (!m) return; m.at = Math.round(Math.min(Number(field('at').max), Math.max(0, m.at + Number(b.dataset.coverStep) * 1000 / 25))); draw(); });
  field('closer').addEventListener('input', e => { const o = ownCover(covers()); if (o) o.z = Number(e.target.value); }); field('coverfit').addEventListener('input', e => { const o = ownCover(covers()); if (o) o.fit = e.target.checked; });
  /* Dragging the square. Where the square has no room, to the side of an upright cover, the picture under it moves with the finger. At the end of its way
     the square stays, and a picture that is bigger than the cover goes on under it. */
  const lines = $('[data-cover-lines]'); let grip = null;
  function pull(dx, dy, from, snap) {
    const m = covers(); if (!m) return; const s = square(m), o = ownCover(m), b = faceBox.getBoundingClientRect(), parts = partOf(shapeOf(m)), room = o?.image && !o.fit ? roomIn(sheet, o) : [0, 0];
    [[dx, b.width, 'sx', 'x'], [dy, b.height, 'sy', 'y']].forEach(([d, side, name, axis], i) => {
      const way = (1 - parts[i]) * side, slack = room[i] > 1 ? room[i] : 0; if (Math.min(...parts) >= .97 || way < 1) { if (slack) o[axis] = bound(from[axis] - d / slack); return; }
      const want = from[name] * way + d, now = Math.min(way, Math.max(0, want)); s[name] = snap && Math.abs(now / way - .5) < .06 ? .5 : now / way; if (slack) o[axis] = bound(from[axis] + (want - now) / slack);
    });
    draw();
  }
  const gripped = (m, more) => { const s = square(m); return { sx: s.sx, sy: s.sy, x: s.x ?? .5, y: s.y ?? .5, ...more }; };
  lines.addEventListener('pointerdown', e => { const m = covers(); if (!m || e.button) return; grip = gripped(m, { px: e.clientX, py: e.clientY }); try { lines.setPointerCapture(e.pointerId); } catch { /* not needed */ } lines.classList.add('is-held'); });
  lines.addEventListener('pointermove', e => { if (grip) pull(e.clientX - grip.px, e.clientY - grip.py, grip, true); });
  for (const n of ['pointerup', 'pointercancel']) lines.addEventListener(n, () => { grip = null; lines.classList.remove('is-held'); });
  lines.addEventListener('keydown', e => { const m = covers(), go = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (m && go) { e.preventDefault(); pull(...go, gripped(m), false); } });
  $('[data-cover-middle]').addEventListener('click', () => { const m = covers(); if (!m) return; Object.assign(square(m), { sx: .5, sy: .5 }); draw(); lines.focus({ preventScroll: true }); });
  hold(sheet, () => ownCover(covers()), () => { const o = ownCover(covers()); return Boolean(o?.image && !o.fit); });
  $('[data-cover-drop]').addEventListener('click', () => { const m = covers(); if (!m) return; m.cover = null; m.from = 'film'; m.faceKey = ''; draw(); });
  $('[data-cover-file] input').addEventListener('change', async e => {
    const file = e.target.files[0], m = covers(); e.target.value = ''; if (!file || !m) return; const before = m.cover; busy++; buttons();
    try {
      if (!file.type.startsWith('image/')) throw new Error('A cover is a picture: JPG, PNG or WebP.');
      const o = { pic: '', key: Math.random().toString(36).slice(2), x: .5, y: .5, z: 1, fit: false, ...await picture(file) }; m.cover = o; m.from = 'own'; draw(); o.pic = await send({ type: 'image', key: 'cover', blob: await jpeg(o.image, .93) }); say('');
    } catch (x) { m.cover = before; m.faceKey = ''; say(x.message, 'bad'); }
    busy--; draw();
  });
  /** The chosen frame in its full size. */
  async function still(m) {
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' });
    try { const ready = wait(v, 'loadeddata', 30000); v.src = address(m); await ready; const there = wait(v, 'seeked', 20000); v.currentTime = Math.max(0, Math.min(m.at / 1000, v.duration - .02)) + .001; await there; return asItem(shoot(v, 1920)); }
    catch { throw new Error('The frame for the cover could not be read. Please choose another moment and try again.'); } finally { v.removeAttribute('src'); v.load(); }
  }
  /** Opens the new video and looks: its first frame has to be the cover, and it has to be as long as before. Otherwise nothing goes out. */
  async function proven(blob, m, painted) {
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' }), url = URL.createObjectURL(blob), look = (from, w, h) => { const c = canvasOf(32, 32), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(from, 0, 0, w, h, 0, 0, 32, 32); return x.getImageData(0, 0, 32, 32).data; };
    try {
      const ready = wait(v, 'loadeddata', 30000); v.src = url; await ready; const there = wait(v, 'seeked', 20000); v.currentTime = .001; await there;
      const want = canvasOf(540, 540 / shapeOf(m)); painted(want); const a = look(v, v.videoWidth, v.videoHeight), b = look(want, want.width, want.height); let off = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3) off += Math.abs(a[i] - b[i]); off /= 3072;
      if (off > 16 || m.seconds && Math.abs(v.duration - m.seconds) > .5) throw new Error('wrong');
    } catch { throw new Error('This browser did not get your cover onto the first frame. Nothing was posted. Please try again, or use Chrome on a computer.'); } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
  }
  /** Puts a cover into the video and sends that video. What was made before and still fits is used again. */
  async function film() {
    const m = covers(), o = inFilm(m), own = ownCover(m); if (!o) return; if (own) await wakeCover(own); const now = `first ${m.id} ${recipeOf(m)}`; if (o.film && o.made === now) return;
    const tellHow = p => say(`Putting your cover into the video… ${Math.round(p * 100)}%. Please keep this page open.`); tellHow(0);
    const { coverFilm } = await import(new URL(box.dataset.coverFilm, document.baseURI).href).catch(() => { throw new Error('The part that writes the video did not load. Please press Save draft, reload this page and try again.'); });
    const whole = m.blob || await fetch(address(m)).then(r => { if (!r.ok) throw new Error('The video of this post is not here any more. Please add it again.'); return r.blob(); });
    const item = own || await still(m), made = await coverFilm({ film: whole, paint: c => paint(c, item, Boolean(own?.fit), shift(m, c)), progress: tellHow }).catch(e => { throw new Error(`${e.message.replace('choose a frame of the video', 'export the video with the cover as its first frame')} Nothing was posted.`); });
    await proven(made.blob, m, c => paint(c, item, Boolean(own?.fit), shift(m, c))); say('Sending the video with your cover…');
    o.film = await send({ type: 'video', key: m.key || m.id, blob: made.blob }); o.at = made.at; o.made = now;
  }
  field('zoom').addEventListener('input', e => { const m = media[shown]; if (m) m.z = Number(e.target.value); }); field('fit').addEventListener('input', e => { const m = media[shown]; if (m) m.fit = e.target.checked; });
  function buttons() { const still = busy > 0 || media.some(m => !m.id); $$('[data-post-as]').forEach(b => { b.disabled = still || b.dataset.wait === '1'; }); $('[data-post-new]').hidden = !editing && !media.length && !caption() && !field('topic').value; $('[data-post-mode]').textContent = editing ? 'Change this post' : 'New post'; lock(); }
  form.addEventListener('input', e => { $('[data-post-sure]').hidden = true; draw(); if (second && e.target.name === 'timezone' && state) { month = dayOf(Date.now()).slice(0,7); planner(); } }); form.addEventListener('submit', e => e.preventDefault());

  // ── The words ──
  const WORDS = ['hook', 'body', 'cta', 'tags'], CALLED = { topic: 'What is this post about', hook: 'Hook title', body: 'Description', cta: 'Call to action', tags: 'Hashtags' }, KEYS = { hook: 'hook', body: 'description', cta: 'cta', tags: 'hashtags' };
  /** The fields that hold the owner's own words. The AI never replaces those without a yes. */
  const typed = new Set(); let turn = 0, offer = null, back = null, tongue = 'en';
  try { tongue = localStorage.getItem(second ? 'cerevik-post2-lang' : 'cerevik-post-lang') || 'en'; } catch { /* Private window. */ }
  const tellAI = (text, tone = '') => { const line = $('[data-post-ai-say]'); line.textContent = text; line.dataset.tone = tone; };
  const wait = (node, event, ms = 8000) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('slow')), ms); node.addEventListener(event, () => { clearTimeout(t); ok(); }, { once: true }); node.addEventListener('error', () => { clearTimeout(t); no(new Error('unreadable')); }, { once: true }); });
  /** A small JPEG for the AI. */
  function shot(source, w, h, side) {
    const k = Math.min(1, side / Math.max(w, h)), c = canvasOf(Math.max(1, w * k), Math.max(1, h * k)); c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
    for (const q of [.76, .6, .45, .3]) { const url = c.toDataURL('image/jpeg', q); if (url.length < 215000) return url; } return '';
  }
  /** Up to `many` moments of a video, first to last. Many small looks are taken over the whole length; of each stretch the clearest one stays (words
      that have finished appearing have the most edges), what repeats is left out, and the free places go to the moments that differ most. */
  async function frames(m, many) {
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' }), all = [], tiny = canvasOf(36, 36), eye = tiny.getContext('2d', { willReadFrequently: true });
    try {
      const ready = wait(v, 'loadeddata', 20000); v.src = address(m); await ready; const long = Number.isFinite(v.duration) ? v.duration : 0, looks = long ? Math.max(many, Math.min(36, Math.round(long * 1.3))) : 1, k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight));
      for (let i = 0; i < looks; i++) {
        if (long) { const there = wait(v, 'seeked'); v.currentTime = long * (looks === 1 ? .4 : .02 + .96 * i / (looks - 1)); await there; }
        const c = canvasOf(Math.max(1, v.videoWidth * k), Math.max(1, v.videoHeight * k)); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); eye.drawImage(c, 0, 0, 36, 36);
        const px = eye.getImageData(0, 0, 36, 36).data, grey = Array.from({ length: 1296 }, (_, j) => (px[j * 4] * 3 + px[j * 4 + 1] * 6 + px[j * 4 + 2]) / 10); let edges = 0; for (let j = 1; j < 1296; j++) if (j % 36) edges += Math.abs(grey[j] - grey[j - 1]); all.push({ i, c, grey, edges });
      }
    } catch (e) { if (!all.length) throw e; } finally { v.removeAttribute('src'); v.load(); }
    const apart = (a, b) => a.grey.reduce((sum, g, j) => sum + Math.abs(g - b.grey[j]), 0) / 1296, kept = [], parts = Math.min(all.length, Math.max(1, Math.round(many * .75)));
    for (let p = 0; p < parts; p++) { const best = all.slice(Math.floor(p * all.length / parts), Math.floor((p + 1) * all.length / parts)).sort((a, b) => b.edges - a.edges)[0]; if (best && !kept.some(x => apart(x, best) < 1.2)) kept.push(best); }
    while (kept.length < many) { const next = all.filter(x => !kept.includes(x)).map(x => ({ x, far: Math.min(...kept.map(y => apart(x, y))) })).sort((a, b) => b.far - a.far)[0]; if (!next || next.far < 1.2) break; kept.push(next.x); }
    return kept.sort((a, b) => a.i - b.i).map(x => shot(x.c, x.c.width, x.c.height, 640)).filter(Boolean);
  }
  async function shots() {
    const some = media.slice(0, 10), films = some.filter(m => m.type === 'video').length, each = some.length === 1 ? 12 : Math.max(1, Math.min(5, Math.floor((12 - (some.length - films)) / (films || 1)))), list = [];
    for (const m of some) { if (m.type === 'video') list.push(...await frames(m, each)); else { await wake(m); list.push(shot(m.image, m.image.width, m.image.height, some.length === 1 ? 896 : 640)); } }
    return list.filter(Boolean).slice(0, 12);
  }
  /** The first 90 seconds of the sound, small enough to send. Nothing when the video is silent. */
  async function sound(m) {
    try {
      if (m.seconds > 600) return ''; const file = m.blob || await fetch(address(m)).then(r => r.blob()), heard = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await file.arrayBuffer()), n = Math.min(heard.length, 90 * 16000), out = new Uint8Array(44 + n), d = new DataView(out.buffer), a = heard.getChannelData(0), b = heard.numberOfChannels > 1 ? heard.getChannelData(1) : a; let loud = 0;
      const word = (at, t) => [...t].forEach((c, i) => { out[at + i] = c.charCodeAt(0); }); word(0, 'RIFF'); d.setUint32(4, 36 + n, true); word(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 16000, true); d.setUint32(28, 16000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); word(36, 'data'); d.setUint32(40, n, true);
      for (let i = 0; i < n; i++) { const x = (a[i] + b[i]) / 2; loud = Math.max(loud, Math.abs(x)); out[44 + i] = Math.max(0, Math.min(255, Math.round(128 + x * 127))); }
      if (loud < .02) return ''; const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(new Blob([out])); }); return url.slice(url.indexOf(',') + 1);
    } catch { return ''; } // No sound in the file, or a kind this browser cannot open.
  }
  const put = (n, text) => { field(n).value = text; grow(field(n)); typed.delete(n); };
  function choices() {
    const box = $('[data-post-offer]'), names = offer ? Object.keys(offer) : []; box.hidden = !names.length; if (names.length) $('b', box).textContent = `You wrote this yourself: ${names.map(n => CALLED[n]).join(', ')}. Replace it with the idea of the AI?`;
    $('[data-post-undo]').hidden = !back;
  }
  /* What the AI understood about these very files. The words are written from that, or from the line of the owner, never from the look of the post.
     Until one of the two is there, every button that writes is locked. */
  let brief = null, briefOf = '', asks = false, works = '';
  const files = () => media.map(m => m.key || m.id).join(' '), told = () => typed.has('topic') && field('topic').value.trim().length > 3 ? field('topic').value.trim() : '', knows = () => media.length > 0 && brief && briefOf === files();
  function lock() {
    if (!state) return; const free = !works && (Boolean(told()) || knows()), first = !works && !free && media.length > 0 && !asks; // A saved post that was opened again: the button starts the look.
    $('[data-post-suggest]').disabled = !(free || first); $$('[data-post-again]').forEach(b => { b.disabled = !free; });
    const line = $('[data-post-state]'), film = media.some(m => m.type === 'video'); line.dataset.state = works || (asks && !told() ? 'ask' : free ? 'ready' : 'idle'); line.hidden = !state.ai || !media.length && !works && !free;
    line.textContent = works === 'watch' ? film ? 'Watching your video…' : 'Reading your picture…' : works === 'write' ? 'Writing the words…' : asks && !told() ? 'Tell me in one short line' : free ? 'Ready' : `The AI has not looked at ${film ? 'this video' : 'this picture'} yet`;
    $('[data-post-think]').dataset.busy = works ? '1' : '';
  }
  const question = why => { asks = true; tellAI(`${why} What is this post for? Write one short line above, for example "Promo for our website service", and press Enter.`, 'bad'); };
  /** Looks at everything first: the whole length of a video, the words on the screen and the voice. Gives back whether the purpose is clear. */
  async function understand(mine) {
    works = 'watch'; asks = false; brief = null; const which = files(), film = media.length === 1 && media[0].type === 'video'; lock(); tellAI(film ? 'The AI looks at the whole video, reads the words on the screen and listens to the voice. This can take half a minute.' : 'The AI reads what the post says.');
    let pictures = [], heard = ''; try { [pictures, heard] = await Promise.all([shots(), film ? sound(media[0]) : '']); } catch { /* Asked below. */ }
    if (mine !== turn) return false; let r = {}; if (pictures.length) try { r = await ask({ action: 'watch', pictures, sound: heard, video: film }); } catch (e) { r = { said: e.message }; }
    if (mine !== turn) return false; works = '';
    if (which !== files()) { look(); return false; }
    if (!r.brief) { question(r.unclear ? 'I looked at all of it, but there are no words or voice that tell me.' : r.said || 'The AI could not look into this file.'); lock(); field('topic').focus({ preventScroll: true }); return false; }
    brief = r.brief; briefOf = which; if (!told()) put('topic', brief.about); lock(); return true;
  }
  /** `only` is one field, or nothing for all of them. */
  async function think({ only = '' } = {}) {
    const mine = ++turn; offer = null; choices();
    if (!told() && !knows()) { if (!media.length) { tellAI('Add a picture or a video, or say in a few words what this post is for.', 'bad'); field('topic').focus(); return; } if (!await understand(mine)) return; }
    works = 'write'; asks = false; lock(); tellAI('');
    try {
      const low = Math.min(...targets().map(t => NETS[t.c.service]?.text || 9999), 9999), line = told();
      const { idea, safe, left } = await ask({ action: 'suggest', told: line, brief: knows() ? brief : null, lang: tongue, only, before: only ? field(only).value : seen, few: targets().some(t => t.c.service === 'instagram'), room: low < 2000 ? Math.max(120, low - (field('contact').checked ? CONTACT.length : 0) - 60) : 0 });
      state.left = left; if (mine !== turn) { render(false); return; } // A new post was started in the meantime.
      const was = Object.fromEntries(['topic', ...WORDS].map(n => [n, field(n).value])), own = [...typed]; let kept = {};
      if (only) put(only, idea[only]); else { seen = idea.hook; for (const n of WORDS) { if (!idea[n]) continue; if (typed.has(n) && field(n).value.trim()) kept[n] = idea[n]; else put(n, idea[n]); } }
      back = WORDS.some(n => was[n].trim()) ? { was, own } : null; offer = Object.keys(kept).length ? kept : null;
      render(false); draw(); choices(); tellAI(safe ? 'The AI drifted away from the subject, so this is a safe text about the service. Press again for another one.' : only ? 'Here is another one.' : line ? 'Written from your line. Please read it before it goes out.' : 'Written from what your post is for. Is the line above not right? Correct it and press Enter, and I write it again.', 'good');
    } catch (e) { if (mine === turn) tellAI(e.message, 'bad'); } finally { if (mine === turn) { works = ''; lock(); } }
  }
  /** A file was added: the AI looks at it by itself. It writes only when the owner has not written anything yet. */
  async function look() {
    if (!state?.ai) return; const own = WORDS.some(n => typed.has(n)); if (told()) { if (!own) think(); return; }
    if (own) { const mine = ++turn; if (await understand(mine)) tellAI('Your own words stay. Press the button if you want the AI to write.'); return; }
    think();
  }
  function calm() { turn++; typed.clear(); offer = back = brief = null; briefOf = works = ''; asks = false; choices(); tellAI(''); lock(); }
  // The line of the owner wins: a corrected purpose writes the words again.
  let lineWas = ''; field('topic').addEventListener('focus', e => { lineWas = e.target.value.trim(); });
  field('topic').addEventListener('change', e => { const line = e.target.value.trim(); if (state?.ai && line.length > 3 && line !== lineWas && (media.length || WORDS.some(n => field(n).value.trim()))) { lineWas = line; think(); } });
  field('topic').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); const was = lineWas, line = e.target.value.trim(); e.target.blur(); if (line.length > 3 && line === was && !works) think(); } });
  $('[data-post-suggest]').addEventListener('click', () => think());
  for (const b of $$('[data-post-again]')) b.addEventListener('click', () => think({ only: b.dataset.postAgain }));
  $('[data-post-offer-yes]').addEventListener('click', () => { for (const [n, text] of Object.entries(offer || {})) put(n, text); offer = null; choices(); draw(); });
  $('[data-post-offer-no]').addEventListener('click', () => { offer = null; choices(); });
  $('[data-post-undo]').addEventListener('click', () => { if (!back) return; for (const [n, text] of Object.entries(back.was)) put(n, text); back.own.forEach(n => typed.add(n)); back = offer = null; choices(); draw(); tellAI('The words from before are back.'); });
  const tongues = () => $$('[data-post-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.postLang === tongue))); tongues();
  for (const b of $$('[data-post-lang]')) b.addEventListener('click', () => { tongue = b.dataset.postLang; try { localStorage.setItem(second ? 'cerevik-post2-lang' : 'cerevik-post-lang', tongue); } catch { /* Private window. */ } tongues(); });
  form.addEventListener('input', e => { const n = e.target.name; if (n !== 'topic' && !WORDS.includes(n)) return; if (e.target.value.trim()) typed.add(n); else typed.delete(n); lock(); });
  const grow = n => { if (n.tagName !== 'TEXTAREA') return; n.style.height = 'auto'; n.style.height = `${Math.min(340, n.scrollHeight + 2)}px`; };
  form.addEventListener('input', e => grow(e.target));

  // ── Save, plan, post ──
  let ref = '', follow = '';
  /** Says what became of a post that was sent right now. */
  function followed() {
    const p = follow && state.posts.find(p => p.id === follow); if (!p || p.to.some(t => t.state === 'working' || t.state === 'scheduled' && !t.hold)) return; follow = '';
    const out = p.to.filter(t => t.state === 'published').map(t => netOf(channels().find(c => c.id === t.channel))), no = p.to.filter(t => t.state !== 'published').map(t => `${netOf(channels().find(c => c.id === t.channel))}: ${t.error || STATES[t.state] || ''}`);
    say(`${out.length ? `It is out on ${out.join(' and ')}. ` : ''}${no.length ? `Not out. ${no.join(' ')}` : ''}`.trim(), no.length ? 'bad' : 'good');
  }
  function empty() { calm(); ref = crypto.randomUUID(); $('[data-post-sure]').hidden = true; editing = ''; media = []; seen = ''; shown = 0; to = usual(); locked = new Set(); shape = ''; picked = false; view = ''; form.reset(); $$('textarea', form).forEach(n => { n.style.height = ''; }); const soon = Date.now() + DAY; field('day').value = dayOf(soon); field('time').value = '19:00'; draw(); }
  function open(p) {
    calm(); editing = p.id; media = p.media.map((m, i) => ({ x: .5, y: .5, z: 1, ...m, thumb: i ? '' : p.thumb, ...(m.cover?.pic ? { cover: { ...m.cover }, from: 'own' } : m.cover ? { cover: null, still: { ...m.cover }, from: 'film' } : {}) }));
    to = Object.fromEntries(p.to.filter(t => channels().some(c => c.id === t.channel)).map(t => [t.channel, t.type])); if (!Object.keys(to).length && !p.to.length) to = usual(); locked = new Set(p.to.filter(t => t.state === 'published').map(t => t.channel)); shape = SHAPES.some(([id]) => id === p.shape) ? p.shape : ''; picked = true; view = ''; shown = 0; seen = p.hook; field('topic').value = '';
    for (const n of ['hook', 'body', 'cta', 'tags']) { field(n).value = p[n]; grow(field(n)); if (p[n]) typed.add(n); } if (second) { for (const n of ['yt_title','yt_category','yt_type','yt_privacy']) field(n).value = p[n] || field(n).value; field('yt_kids').checked = Boolean(p.yt_kids); } field('ai').checked = p.ai; field('contact').checked = p.contact || !WORDS.some(n => p[n]);
    if (second) field('timezone').value = p.timezone || 'Asia/Manila';
    if (p.due) { field('day').value = dayOf(p.due); field('time').value = timeOf(p.due); }
    window.CEREVIK.pages.open(page + '/write'); draw(); say('Change what you like, then plan it again.');
  }
  async function save(as, sured) {
    const due = toTime(field('day').value, field('time').value), stop = as === 'draft' ? null : !channels().length ? null : !open4().length ? { text: 'Tick where this post should go.' } : notes().find(n => n.tone === 'bad'); if (stop) { say(stop.text, 'bad'); return; }
    const names = open4().map(t => `${netOf(t.c)}${t.type && t.type !== 'post' ? ` (${t.type})` : ''}`), listing = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
    const sure = $('[data-post-sure]');
    if (as === 'now' && !sured) { $('b', sure).textContent = `Post it on ${listing || (second ? 'Account 2' : 'Instagram')} right now?`; sure.hidden = false; say(''); $('button', sure).focus(); return; }
    sure.hidden = true; $$('[data-post-as]').forEach(b => { b.dataset.wait = '1'; }); buttons(); say(as === 'now' ? 'Sending it to Buffer…' : as === 'draft' ? 'Saving…' : 'Sending it to Buffer. A video can take a minute.');
    try {
      await finish(as);
      const r = await ask({ action: 'save', ...(second ? Object.fromEntries(['yt_title','yt_category','yt_type','yt_privacy','yt_kids','timezone'].map(n => [n, n === 'yt_kids' ? field(n).checked : field(n).value])) : {}), as, id: editing || undefined, ref, due, hook: field('hook').value, body: field('body').value, cta: field('cta').value, tags: field('tags').value, contact: field('contact').checked, ai: field('ai').checked, shape, to: targets().map(t => ({ channel: t.c.id, type: t.type })), media: media.map(m => m.type === 'video' ? { id: m.id, ratio: m.ratio, seconds: m.seconds, at: m.at, cover: covers() === m && inFilm(m) ? (({ pic = '', x, y, z, fit, sx, sy, film, at, made }) => ({ pic, x, y, z, fit, sx, sy, film, at, made }))(inFilm(m)) : undefined } : { id: m.id, src: m.src || m.id, ratio: target(), x: m.x, y: m.y, z: m.z, fit: Boolean(m.fit), made: m.made }), thumb: media[0]?.thumb || '' });
      if (due && as !== 'now') month = dayOf(due).slice(0, 7);
      if (r.bad?.length) { empty(); await load(); say(`Not everything is in order. ${r.bad.join(' ')} Look at Your posts.`, 'bad'); return; }
      if (as === 'now') follow = r.id;
      say(r.unsure ? 'Buffer did not answer in time. This page checks by itself whether the post arrived. Please do not plan it again yet.' : as === 'now' ? `On its way to ${listing}. A picture takes some seconds, a video some minutes.` : as === 'draft' ? 'Saved as a draft. It does not go out until you plan it.' : !r.sure ? 'Buffer took it, but has not confirmed it yet. Look at Your posts: it is planned once it says "Goes out by itself".' : `Done, and Buffer confirms it. It goes out by itself on ${dayName(due)} at ${hour(due)}, on ${listing}. There is nothing to press in Buffer.`, r.unsure || as === 'schedule' && !r.sure ? '' : 'good'); empty(); await load();
    } catch (e) { say(e.message, 'bad'); } finally { $$('[data-post-as]').forEach(b => { delete b.dataset.wait; }); buttons(); }
  }
  $$('[data-post-as]').forEach(b => b.addEventListener('click', () => save(b.dataset.postAs, Boolean(b.closest('[data-post-sure]'))))); $('[data-post-sure-no]').addEventListener('click', () => { $('[data-post-sure]').hidden = true; });
  $('[data-post-new]').addEventListener('click', () => { empty(); say(''); });

  // ── The profile on Instagram ──
  /* Drawn here, three in a row, 3:4, the newest first, in a box that scrolls. "Live now" holds what is online, "Planned" also what waits in
     Buffer and the post in the form. A press opens a post in a player over the panel. */
  let showing = 'live', online = null, asking = false, onSocial = false; const lost = new Set(); // Pictures that did not open: not asked for with every letter that is typed.
  for (const b of $$('[data-wall-view]')) b.addEventListener('click', () => { showing = b.dataset.wallView; $$('[data-wall-view]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('[data-wall-tiles]').scrollTop = 0; wall(); });
  const ig = () => channels().find(c => c.service === 'instagram' && !c.problem) || channels().find(c => c.service === 'instagram'), dayShort = words({ day: 'numeric', month: 'short' });
  const VIDEO = 'M8 5.5v13l10.5-6.5z', SET = 'M8 4h12v12h-2.5V6.5H8zM4 8h12v12H4z';
  const sign = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
  /** What is online, what is planned, and the post in the form at the place it will take. */
  function tiles() {
    const c = ig(), now = Date.now(), here = new Map(), list = [];
    for (const p of state.posts) for (const t of p.to) if (t.channel === c.id && t.type !== 'story' && ['scheduled', 'working', 'published'].includes(t.state)) here.set(t.id || p.id, { p, t });
    // Buffer was asked after it went out and does not have it: it was deleted there. And what the profile does not show (`gone`) is not online.
    if (online?.channel === c.id) for (const [id, { t, p }] of here) if (online.gone?.includes(id) || t.state === 'published' && !online.posts.some(w => w.id === id) && online.posts.length < 50 && online.seen > (p.published || 0) + 5 * 60000) here.delete(id);
    const own = ({ p, t }, w) => { const first = p.media[0], out = t.state === 'published'; return { id: w?.id || t.id || p.id, post: p.id, out, held: t.hold, at: out ? p.published || t.due : t.due || p.due, link: t.link || w?.link || '', text: w?.text || [p.hook, p.body, p.cta, p.tags].filter(Boolean).join('\n\n'), video: first?.type === 'video', many: p.media.length > 1, pics: [w?.pic, first?.type === 'image' && (!out || !w) && address(first), p.thumb].filter(Boolean), files: w?.files || p.media.map(m => ({ video: m.type === 'video', src: address(m), pic: m.type === 'video' ? p.thumb : address(m) })) }; };
    for (const w of online?.channel === c.id ? online.posts : []) { const mine = here.get(w.id); here.delete(w.id); if (mine) list.push(own(mine, w)); else if (w.out || !w.ours) list.push({ ...w, out: w.out || w.at < now, pics: w.pic ? [w.pic] : [] }); }
    for (const mine of here.values()) list.push(own(mine));
    if (showing === 'live') return list.filter(x => x.out).sort((a, b) => b.at - a.at);
    const type = to?.[c.id], first = media[0];
    if (first && type && type !== 'story' && !locked.has(c.id)) { const i = list.findIndex(x => x.post && x.post === editing); if (i >= 0) list.splice(i, 1); list.push({ id: 'new', fresh: true, at: Math.max(now, toTime(field('day').value, field('time').value)), text: field('hook').value, video: first.type === 'video', many: media.length > 1, pics: [first.thumb].filter(Boolean), item: first }); }
    return list.sort((a, b) => Number(Boolean(a.out)) - Number(Boolean(b.out)) || b.at - a.at);
  }
  function tile(x) {
    const text = (x.text || '').split('\n')[0].slice(0, 80), when = x.at ? `${dayShort(x.at)}, ${hour(x.at)}` : '', says = `${x.fresh ? 'The post you are writing' : x.out ? 'Online' : 'Planned'}${when ? `, ${when}` : ''}${text ? `: ${text}` : ''}`, none = () => el('span', { class: 'ops-post__words', text: text || 'No picture here' });
    const kids = []; let face;
    if (x.item?.image) { const r = target(); face = el('canvas'); face.width = 360; face.height = Math.round(360 / r); paint(face, x.item); } // The cut of the form, while it is being moved.
    else if (x.item?.view) { const v = x.item.view; face = canvasOf(v.width, v.height); face.getContext('2d').drawImage(v, 0, 0); } // The cover of the form.
    else { const left = x.pics.filter(src => !lost.has(src)); face = left.length ? el('img', { src: left.shift(), alt: '', loading: 'lazy', decoding: 'async', onerror: e => { lost.add(e.currentTarget.getAttribute('src')); const n = left.shift(); if (n) e.currentTarget.src = n; else e.currentTarget.replaceWith(none()); } }) : none(); }
    kids.push(face, (x.many || x.video) && sign(x.many ? SET : VIDEO), !x.out && el('em', { text: x.fresh ? 'New post' : x.held ? 'Needs a repair' : when }));
    const shell = x.out ? el('button', { type: 'button', 'aria-label': `${says}. ${x.video ? 'Plays' : 'Opens'} here`, title: text, onclick: () => show(x.id) }, kids)
      : x.post && !x.fresh ? el('button', { type: 'button', 'aria-label': `${says}. Opens Your posts`, title: text, onclick: () => { window.CEREVIK.pages.open('social/posts'); $(`[data-id="${x.post}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, kids) : el('div', { role: 'img', 'aria-label': says }, kids);
    return el('li', { 'data-tile': x.fresh ? 'new' : x.out ? 'out' : 'planned' }, shell);
  }
  function wall() {
    const part = $('[data-wall]'), c = state && ig(), plan = showing === 'plan'; part.hidden = false;
    $('[data-wall-tip]').textContent = !state ? '' : !c ? 'Connect your Instagram in Buffer to see your posts here.' : plan ? 'Planned posts come first, then what is online.' : 'Press a post to watch it here.';
    if (!c) { $('[data-wall-sum]').textContent = ''; $('[data-wall-tiles]').replaceChildren(el('li', { class: 'is-empty', text: state ? 'No post to show yet.' : 'Reading your Instagram…' })); $('[data-wall-say]').textContent = ''; $('[data-wall-new]').disabled = !state; part.dataset.now = ''; return; }
    if (onSocial && !asking && online?.channel !== c.id) read();
    const all = tiles(), out = all.filter(x => x.out).length, planned = all.filter(x => !x.out && !x.fresh).length, first = media[0], reading = asking || !online;
    const key = JSON.stringify([c.name, showing, asking, online?.seen, online?.problem, all.map(({ item, text, ...x }) => [x, x.fresh ? '' : text]), plan && first?.image ? recipe(first) : '']); if (part.dataset.now === key) return; part.dataset.now = key;
    $('[data-wall-name]').textContent = c.name; $('[data-wall-sum]').textContent = plan ? planned ? `${planned} planned` : 'Nothing planned' : !online ? 'Reading…' : `${out} ${out === 1 ? 'post' : 'posts'}`;
    const list = $('[data-wall-tiles]'), top = list.scrollTop, at = document.activeElement?.closest?.('[data-wall-tiles] li'), n = at ? [...at.parentNode.children].indexOf(at) : -1;
    list.replaceChildren(...(all.length ? all.map(tile) : [el('li', { class: 'is-empty', text: reading ? 'Reading your Instagram…' : 'No post to show yet.' })])); list.scrollTop = top; if (n >= 0) list.children[n]?.firstElementChild.focus({ preventScroll: true });
    $('[data-wall-new]').disabled = asking;
    const say = $('[data-wall-say]'); say.textContent = asking ? '' : online?.problem ? `${online.problem} ${online.seen ? `This is from ${dayName(online.seen)}, ${hour(online.seen)}.` : 'Only posts from this planner show here.'}` : ''; say.dataset.tone = online?.problem ? 'bad' : '';
  }
  async function read(fresh) {
    if (asking) return; asking = true; const c = ig()?.id || ''; if (fresh) wall();
    try { online = await ask(null, `?wall=${fresh ? 'new' : '1'}`); } catch (e) { online = { posts: [], seen: 0, ...online, problem: e.message }; }
    online.channel = c; asking = false; wall(); // Kept under the channel it was asked for, so an answer that failed is not asked for again and again.
  }
  // ── The player: a post as large as the screen allows, with its words ──
  let player = null; const stop = () => $$('video', player).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
  /** A video that is not kept here plays in Instagram's own player, in the same window. */
  const theirs = (x, pic) => { const code = /^https:\/\/www\.instagram\.com\/(reel|p|tv)\/([\w-]+)/.exec(x.link || ''); return code ? el('iframe', { src: `https://www.instagram.com/${code[1]}/${code[2]}/embed/`, title: 'The video on Instagram', allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowfullscreen: true, sandbox: 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox' }) : el('img', { src: pic, alt: '' }); };
  /** Instagram's player tells how tall it is. It is always white, so it gets no more room than it needs. */
  addEventListener('message', e => {
    const frame = e.origin === 'https://www.instagram.com' && player && $$('iframe', player).find(f => f.contentWindow === e.source); if (!frame) return;
    let said; try { said = JSON.parse(e.data); } catch { return; } const tall = said?.type === 'MEASURE' ? Number(said.details?.height) : 0; if (tall > 100 && tall < 4000) frame.style.height = `${Math.ceil(tall)}px`;
  });
  function show(id) {
    const all = tiles().filter(x => x.out), at = all.findIndex(x => x.id === id), x = all[at]; if (!x) return;
    if (!player) { player = el('dialog', { class: 'ops-ig', 'aria-label': 'Watch the post' }); player.addEventListener('close', () => { stop(); player.replaceChildren(); }); player.addEventListener('click', e => { if (e.target === player) player.close(); }); $('[data-wall]').append(player); }
    const step = (n, text) => el('button', { type: 'button', class: 'ops-button', text, disabled: !all[at + n], onclick: () => show(all[at + n].id) });
    const face = f => {
      if (!f.video) return el('img', { src: f.src || f.pic, alt: '', decoding: 'async' }); if (!f.src) return theirs(x, f.pic);
      return el('video', { src: f.src, poster: f.pic, controls: true, playsinline: true, preload: 'metadata', onplay: e => $$('video', player).forEach(v => v !== e.currentTarget && v.pause()), onerror: e => { if (player.open && e.currentTarget.isConnected && e.currentTarget.getAttribute('src')) e.currentTarget.replaceWith(theirs(x, f.pic)); } });
    };
    const files = x.files?.length ? x.files : [{ video: false, src: x.pics[0] || '' }], stage = el('div', { class: 'ops-ig__stage' }, files.map(face)), shut = el('button', { type: 'button', class: 'ops-button ops-button--main', text: 'Close', onclick: () => player.close() });
    const turn = (n, text, d) => el('button', { type: 'button', class: 'ops-icon', 'aria-label': text, onclick: () => stage.scrollBy({ left: n * stage.clientWidth, behavior: 'smooth' }) }, line(d));
    stop(); player.replaceChildren(el('div', { class: 'ops-ig__show' }, stage, files.length > 1 && el('p', { class: 'ops-ig__turn' }, turn(-1, 'The picture before', 'M14.5 5l-7 7 7 7'), el('span', { text: `${files.length} in this post` }), turn(1, 'The next picture', 'M9.5 5l7 7-7 7'))),
      el('div', { class: 'ops-ig__side' }, el('p', { class: 'ops-ig__who' }, $('[data-wall-box] .ops-symbol').cloneNode(true), el('span', {}, el('b', { text: ig()?.name || 'Instagram' }), el('small', { text: x.at ? `${dayName(x.at)}, ${hour(x.at)}` : '' }))), el('p', { class: 'ops-ig__words', tabindex: '0', text: x.text || 'No words under this post.' }),
        el('p', { class: 'ops-ig__acts' }, step(-1, 'Previous'), step(1, 'Next'), x.link && el('a', { class: 'ops-button', href: x.link, target: '_blank', rel: 'noopener noreferrer', text: 'Open on Instagram' }), shut)));
    if (!player.open) player.showModal(); shut.focus({ preventScroll: true }); player.scrollTop = 0; $('video', stage)?.play().catch(() => {});
  }
  const line = d => { const s = sign(d); s.setAttribute('class', 'ico'); for (const [k, v] of Object.entries({ fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) s.setAttribute(k, v); return s; };
  if (!second) $('[data-wall-new]').addEventListener('click', () => read(true));
  // Another page, Back in the browser or signing out: an open player would lock the whole panel.
  const ops = document.querySelector('[data-ops]'); new MutationObserver(() => { if (ops.dataset.state !== 'open') player?.close(); }).observe(ops, { attributes: true, attributeFilter: ['data-state'] });
  if (!second) document.addEventListener('cerevik:page', e => { onSocial = e.detail.page === 'social'; player?.close(); if (!onSocial) return; if (state && ig()) read(); else wall(); });

  // ── The planner ──
  const STATES = { draft: 'Draft', scheduled: 'Goes out by itself', working: 'On its way', published: 'Sent', failed: 'Failed' };
  const at = p => p.state === 'published' ? p.published : p.due;
  function planner() {
    const [y, m] = month.split('-').map(Number), first = Date.UTC(y, m - 1, 1), start = first - ((new Date(first).getUTCDay() + 6) % 7) * DAY, weeks = Math.ceil((new Date(Date.UTC(y, m, 0)).getUTCDate() + (first - start) / DAY) / 7), today = dayOf(Date.now()), chosen = field('day').value;
    $('[data-post-month]').textContent = monthName(first);
    $('[data-post-days]').replaceChildren(...Array.from({ length: weeks * 7 }, (_, i) => {
      const day = new Date(start + i * DAY).toISOString().slice(0, 10), posts = state.posts.filter(p => at(p) && dayOf(at(p)) === day).sort((a, b) => at(a) - at(b));
      return el('li', { class: `${day.slice(0, 7) === month ? '' : 'is-other '}${day === today ? 'is-today ' : ''}${day === chosen ? 'is-chosen' : ''}` },
        el('button', { type: 'button', class: 'ops-post__day', 'aria-label': `Plan for ${dayName(Date.parse(`${day}T04:00:00Z`))}`, disabled: day < today, onclick: () => { field('day').value = day; draw(); planner(); window.CEREVIK.pages.open(page + '/write'); } }, el('span', { text: String(Number(day.slice(8))) })),
        posts.slice(0, 3).map(p => el('button', { type: 'button', class: 'ops-post__chip', 'data-state': p.state, title: `${STATES[p.state]}: ${p.hook || p.body}`, 'aria-label': `${STATES[p.state]}, ${hour(at(p))}: ${(p.hook || p.body || 'post').slice(0, 60)}`, onclick: () => ['published', 'working'].includes(p.state) ? $(`[data-id="${p.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) : open(p) }, p.thumb && el('img', { src: p.thumb, alt: '' }), el('time', { text: hour(at(p)) }))), posts.length > 3 && el('small', { text: `+${posts.length - 3}` }));
    }));
  }
  function listed() {
    const rank = { failed: 0, working: 1, scheduled: 2, draft: 3, published: 4 }, posts = [...state.posts].sort((a, b) => rank[a.state] - rank[b.state] || (a.state === 'published' ? at(b) - at(a) : (at(a) || Infinity) - (at(b) || Infinity))).slice(0, 40);
    $('[data-post-list]').replaceChildren(...(posts.length ? posts.map(p => el('li', { 'data-id': p.id, 'data-state': p.state }, p.thumb ? el('img', { src: p.thumb, alt: '' }) : el('span', { class: 'ops-post__none' }), el('div', {}, el('b', { text: (p.hook || p.body || 'No words yet').split('\n')[0].slice(0, 90) }), el('small', {}, el('em', { text: p.to.some(t => t.hold) ? 'Needs a repair' : STATES[p.state] }), at(p) ? ` · ${dayName(at(p))}, ${hour(at(p))}` : ''), p.error && el('p', { text: p.error }), p.to.map(t => { const c = channels().find(c => c.id === t.channel); return el('p', { class: 'ops-post__at', 'data-state': t.hold || t.state === 'scheduled' && c?.problem ? 'failed' : t.state || 'draft' }, el('b', { text: `${netOf(c)}${t.type && t.type !== 'post' ? ` ${t.type}` : ''}` }), p.state !== 'draft' && ` ${t.hold ? 'Would not go out by itself' : t.state === 'scheduled' && c?.problem ? 'Cannot go out'  : t.state === 'scheduled' && !t.sure ? 'Planned, still to be checked with Buffer' : STATES[t.state || 'draft']}`, t.state === 'scheduled' && c?.problem && el('span', { text: c.problem }), t.link && [' ', el('a', { class: 'ops-link', href: t.link, target: '_blank', rel: 'noopener noreferrer', text: 'Open' })], t.error && el('span', { text: t.error })); })),
      el('span', { class: 'ops-post__acts' }, p.to.some(t => t.hold) && el('button', { type: 'button', class: 'ops-button', text: 'Repair', onclick: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Repairing…'; try { await ask({ action: 'repair', id: p.id }); await load(); say(`Repaired. It goes out by itself on ${dayName(p.due)} at ${hour(p.due)}.`, 'good', 'list'); } catch (x) { await load(); say(x.message, 'bad', 'list'); } } }), !second && window.CEREVIK.pages.may('ads') && p.to.filter(t => t.state === 'published' && t.id && t.type !== 'story' && ['instagram', 'facebook', 'linkedin', 'tiktok'].includes(channels().find(c => c.id === t.channel)?.service)).map(t => el('button', { type: 'button', class: 'ops-link', text: p.to.length > 1 ? `Boost on ${netOf(channels().find(c => c.id === t.channel))}` : 'Boost', title: 'Prepare an ad from this post. Nothing is paid here.', onclick: () => { document.dispatchEvent(new CustomEvent('cerevik:boost', { detail: t.id })); window.CEREVIK.pages.open('ads/boost'); } })), !['published', 'working'].includes(p.state) && el('button', { type: 'button', class: 'ops-link', text: 'Change', onclick: () => open(p) }), p.state !== 'working' && el('button', { type: 'button', class: 'ops-link', text: p.state === 'published' ? 'Hide' : 'Remove', onclick: e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Sure?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = p.state === 'published' ? 'Hide' : 'Remove'; } }, 4000); return; } ask({ action: 'remove', id: p.id }).then(() => { if (editing === p.id) empty(); say(p.state === 'published' ? 'Hidden here. It stays online.' : p.to.some(t => t.state === 'published') ? 'Removed here and in Buffer. What is already out stays online.' : 'Removed, in Buffer too. It will not go out.', 'good', 'list'); return load(); }).catch(x => say(x.message, 'bad', 'list')); } })))) : [el('li', { class: 'ops-empty', text: 'Nothing planned yet. Your first post appears here and in the calendar.' })]));
  }
  for (const b of $$('[data-post-step]')) b.addEventListener('click', () => { const [y, m] = month.split('-').map(Number); month = new Date(Date.UTC(y, m - 1 + Number(b.dataset.postStep), 1)).toISOString().slice(0, 7); planner(); });

  function render(all = true) {
    const a = state.account, link = $('[data-post-link]');
    box.dataset.linked = String(Boolean(a && !a.broken)); link.hidden = Boolean(a && !a.broken); $('[data-post-off]').hidden = !a; $('[data-post-owner]').hidden = !a?.owner; $('[data-post-owner]').textContent = a?.owner ? `Posts go through this Buffer account: ${a.owner}` : '';
    const chip = box.closest('.ops-post').querySelector('[data-post-account]'); chip.textContent = a ? a.broken ? 'Needs you' : `${a.channels.filter(c => !c.problem).length} connected` : 'Not connected yet'; chip.dataset.tone = a && !a.broken ? 'good' : 'wait';
    $('[data-post-link-title]').textContent = a?.broken ? 'Buffer needs you' : 'Buffer is not connected yet'; $('p', link).textContent = a?.broken || (second && state.configuration === false ? 'Ask the server administrator to configure BUFFER_SECOND_SECRET before connecting. Drafts remain available.' : '') || 'You can already write, plan and save drafts. Posts go out through your Buffer account, on the minute, once its key is in.';
    $('[data-post-think]').hidden = !window.CEREVIK.pages.owner();
    $('[data-post-left]').textContent = state.ai ? `${state.left} free ${state.left === 1 ? 'idea' : 'ideas'} left today` : 'The AI is not switched on yet. Write the words yourself.'; $$('[data-post-suggest], [data-post-again], .ops-post__lang').forEach(b => { b.hidden = !state.ai; });
    if (all) { planner(); listed(); if (!second) front(); }
  }
  /** What the front page may say about the posts. */
  function front() {
    const a = state.account, now = Date.now(), bad = state.posts.filter(p => p.state === 'failed' || p.to.some(t => t.hold)), next = state.posts.filter(p => p.state === 'scheduled' && p.due > now).sort((x, y) => x.due - y.due), drafts = state.posts.filter(p => p.state === 'draft');
    window.CEREVIK.pages.tell('posts', { todo: [
      ...(a?.broken ? [{ rank: 12, title: 'Buffer needs you', text: a.broken, button: 'Repair it', to: 'social' }] : !a ? [{ rank: 45, title: 'Connect Buffer', text: 'Then your posts go out by themselves.', button: 'Connect it', to: 'social' }] : []),
      ...(bad.length ? [{ rank: 11, title: bad.length === 1 ? 'One post did not go out' : `${bad.length} posts did not go out`, text: (bad[0].hook || bad[0].body || '').split('\n')[0].slice(0, 110), button: 'See what happened', to: 'social/posts' }] : []),
      ...(a && !a.broken && !next.length ? [drafts.length ? { rank: 20, title: 'No post is planned', text: `You have ${drafts.length === 1 ? 'a draft' : `${drafts.length} drafts`}. Choose a day and it goes out by itself.`, button: 'Open your posts', to: 'social/posts' } : { rank: 20, title: 'No post is planned', text: 'Write one now and choose the day it goes out.', button: 'Write a post', to: 'social/write' }] : [])],
    now: [{ rank: 4, name: 'Posts planned', value: String(next.length), note: next.length ? `Next: ${dayName(next[0].due)}, ${hour(next[0].due)}` : 'Nothing planned yet', to: 'social/posts' }] });
  }
  let watch = 0;
  async function load(fresh) { try { state = await ask(null, fresh ? '?fresh=1' : ''); render(); draw(); followed(); clearTimeout(watch); if (state.posts.some(p => p.state === 'working' || p.state === 'scheduled' && p.due - Date.now() < 60000)) watch = setTimeout(() => load(), 7000); } catch (e) { say(e.message, 'bad'); } }

  $('[data-post-key]').addEventListener('submit', async event => { event.preventDefault(); const input = $('input', event.currentTarget), b = $('button', event.currentTarget); b.disabled = true; b.textContent = 'Saving…'; tell('Checking the key with Buffer. This can take a moment.'); try { const r = await ask({ action: 'key', key: input.value }); input.value = ''; await load(); tell(`Connected through Buffer: ${r.names.join(', ')}. Nothing was posted.`, 'good'); } catch (e) { tell(e.message, 'bad'); } finally { b.disabled = false; b.textContent = 'Save'; } });
  $('[data-post-off]').addEventListener('click', async event => { const b = event.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Press again to disconnect'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Disconnect Buffer'; }, 5000); return; } try { await ask({ action: 'disconnect' }); say('The key is removed here. Posts that are already waiting in Buffer still go out from there.'); await load(); } catch (e) { say(e.message, 'bad'); } });
  if (second) { $('[data-cover-from=own]').hidden = true; $('[data-cover-lines]').hidden = true; }
  empty(); let opened = false;
  const start = () => { if (!window.CEREVIK.pages.may(page)) return; if (opened) { load(); return; } opened = true; load(true); setInterval(() => { if (!document.hidden && window.CEREVIK.pages.may(page)) load(); }, 60000); };
  document.addEventListener('cerevik:panel', start); document.addEventListener('cerevik:may', start);
});
