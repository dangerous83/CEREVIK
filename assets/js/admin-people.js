/* The team in the panel. Home (#home) begins with the dashboard of whoever is signed in: their picture, their tasks, what the others posted.
   Team pages (#team, #team/connie) are the pages of the members, with posts. The server knows who is signed in and decides who may do what
   (server/people.mjs); the buttons here only follow it. When somebody signs out, everything of theirs leaves this page. */
(() => {
  'use strict';
  const ops = document.querySelector('[data-ops]'), room = document.querySelector('[data-people]'), dash = document.querySelector('[data-dash]'); if (!ops || !room || !dash) return;
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat(3).filter(x => x || x === 0)); return n; };
  const SIGNS = {
    heart: 'M12 19.5S4.5 15 4.5 9.4A4 4 0 0 1 12 7.6a4 4 0 0 1 7.5 1.8C19.5 15 12 19.5 12 19.5z', talk: 'M4.5 5.5h15v10.5H11l-4.5 3.5V16h-2z', bin: 'M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5', pen: 'M5 19l.8-3.6L15.6 5.6a1.8 1.8 0 0 1 2.6 0l.2.2a1.8 1.8 0 0 1 0 2.6L8.6 18.2z',
    picture: 'M4.5 5.5h15v13h-15zM4.5 15.5l4-4 3.5 3.5 2.5-2.5 5 5M15.3 9.2v.1', cross: 'm7 7 10 10M17 7 7 17', people: 'M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM3 19.5c.4-3.4 2.8-5.2 6-5.2s5.6 1.8 6 5.2M15.8 5.4a3.2 3.2 0 0 1 0 5.8M17.6 14.6c2 .7 3.2 2.4 3.4 4.9', next: 'M5 12h14M13 6l6 6-6 6'
  };
  const ico = name => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); for (const [k, v] of Object.entries({ class: 'ico', viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); p.setAttribute('d', SIGNS[name]); s.append(p); return s; };
  const button = (text, onclick, { main = false, sign = '', ...props } = {}) => el('button', { type: 'button', class: `ops-button${main ? ' ops-button--main' : ''}`, onclick, ...props }, sign && ico(sign), el('span', { text }));
  const small = (text, onclick, props = {}) => el('button', { type: 'button', class: 'pp-small', onclick, ...props }, el('span', { text }));

  const TEAM = JSON.parse(document.querySelector('[data-admin-members]').textContent), FILES = 6, STYLES = 6;
  let state = null, asked = 0, turn = 0, page = '', part = 'all';
  const fixed = name => TEAM.find(m => m.name === name) || { name, slug: name.toLowerCase().replace(/[^a-z]+/g, '-'), full: name, role: '', photo: '' };
  const file = id => `/api/admin/files?id=${id}`, about = name => state?.people.find(p => p.name === name), link = name => `#team/${fixed(name).slug}`;

  async function ask(path = '', data) {
    const r = await fetch(`/api/admin/people${path}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }).catch(() => { throw new Error('No connection. Please check your internet and try again.'); }), said = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 401 ? 'Your session ended. Please sign in again.' : said.error || 'That did not work. Please try again.'); return said;
  }
  /** The picture of a member as it is now: their own, a drawn avatar, or the photo of the About page. */
  function face(name, cls = '', chosen = about(name)?.avatar || '') {
    const classes = `pp-face ${cls}`.trim(), src = /^style-/.test(chosen) ? '' : chosen ? file(chosen) : fixed(name).photo;
    return src ? el('img', { class: classes, src, alt: '', width: 480, height: 480, decoding: 'async' }) : el('i', { class: `${classes} pp-${chosen || 'style-1'}`, 'aria-hidden': 'true', text: name.slice(0, 1).toUpperCase() });
  }
  const WHEN = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Manila' }), HOUR = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Manila' });
  const ago = ts => { const m = Math.floor((Date.now() - ts) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : WHEN.format(ts); };
  const time = ts => el('time', { datetime: new Date(ts).toISOString(), title: `${WHEN.format(ts)}, Philippine time`, text: ago(ts) });
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  /** Runs what a button does, once at a time, and shows the reason when it fails. */
  async function run(node, out, work) { if (node.disabled) return; node.disabled = true; out.textContent = ''; try { await work(); } catch (e) { out.textContent = e.message; } finally { node.disabled = false; } }
  /** A second press on the same place deletes, so nothing is lost by accident. */
  function deleter(label, work) {
    const box = el('span', { class: 'pp-sure' }), out = el('small', { role: 'alert' }), start = () => box.replaceChildren(el('button', { type: 'button', class: 'pp-icon', 'aria-label': label, title: label, onclick: () => { const yes = small('Delete', () => run(yes, out, work), { class: 'pp-small is-bad' }); box.replaceChildren(yes, small('Keep', () => { start(); box.firstChild.focus(); }), out); yes.focus(); } }, ico('bin')));
    start(); return box;
  }

  // ── Pictures and videos on their way to the server ──
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const jpeg = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('This picture could not be read.')), 'image/jpeg', .87));
  const imageOf = async source => { try { return await createImageBitmap(source, { imageOrientation: 'from-image' }); } catch { throw new Error('This picture cannot be opened here. Please use a JPEG or a PNG.'); } };
  /** Draws a picture again, so it is small and no longer says where it was taken. A moving GIF stays as it is. */
  async function pictureOf(source) {
    if (source.type === 'image/gif') return source;
    const image = await imageOf(source), k = Math.min(1, 1800 / Math.max(image.width, image.height)), c = canvas(image.width * k, image.height * k), pen = c.getContext('2d');
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height); pen.drawImage(image, 0, 0, c.width, c.height); image.close(); return jpeg(c);
  }
  /** A video goes as it is, but only when this browser can show it: the others would see nothing either. */
  const videoFits = url => new Promise((ok, no) => {
    const v = document.createElement('video'), stop = text => { clearTimeout(timer); v.removeAttribute('src'); text ? no(new Error(text)) : ok(); }, timer = setTimeout(() => stop('This video could not be read.'), 20000);
    v.muted = true; v.preload = 'metadata'; v.onloadedmetadata = () => stop(v.videoWidth ? '' : 'A browser cannot show this video. Please save it as MP4 (H.264) first.'); v.onerror = () => stop('A browser cannot show this video. Please save it as MP4 (H.264) first.'); v.src = url;
  });
  /** Sends one file to the storage of the team (team-files.js) and gives its number. `progress` hears how much has arrived. */
  const send = async (blob, progress) => (await window.CEREVIK.teamFiles.send(blob instanceof File ? blob : new File([blob], 'picture.jpg', { type: 'image/jpeg' }), progress).done).id;

  /** A box over the page. It closes with Escape, with Close, and when somebody signs out. */
  function box(title, cls, ...kids) {
    const d = el('dialog', { class: `pp-dialog ${cls}`, 'aria-label': title }, el('header', {}, el('h2', { text: title }), el('button', { type: 'button', class: 'pp-icon', 'aria-label': 'Close', onclick: () => d.close() }, ico('cross'))), ...kids);
    d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d && cls === 'pp-look') d.close(); }); ops.append(d); d.showModal(); return d;
  }

  /** Cuts a picture: drag it, or make it larger. `done` gets the finished picture. */
  function cutter(image, ratio, width, done) {
    const c = canvas(width, width / ratio), pen = c.getContext('2d'), least = Math.max(c.width / image.width, c.height / image.height); let zoom = 1, x = .5, y = ratio === 1 ? .35 : .5, held = null;
    const hold = v => Math.max(0, Math.min(1, v)), draw = () => { const k = least * zoom, w = image.width * k, h = image.height * k; pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height); pen.drawImage(image, (c.width - w) * x, (c.height - h) * y, w, h); };
    const shift = (dx, dy) => { const k = least * zoom, w = image.width * k - c.width, h = image.height * k - c.height; if (w > 1) x = hold(x - dx / w); if (h > 1) y = hold(y - dy / h); draw(); };
    c.className = `pp-cut${ratio === 1 ? ' is-round' : ''}`; c.tabIndex = 0; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Your picture. Drag it, or move it with the arrow keys.');
    c.addEventListener('pointerdown', e => { held = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', e => { if (!held) return; const s = c.width / c.clientWidth; shift((e.clientX - held[0]) * s, (e.clientY - held[1]) * s); held = [e.clientX, e.clientY]; });
    for (const end of ['pointerup', 'pointercancel']) c.addEventListener(end, () => { held = null; });
    c.addEventListener('keydown', e => { const to = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (to) { e.preventDefault(); shift(...to); } });
    const range = el('input', { type: 'range', min: 1, max: 3, step: .02, value: 1, 'aria-label': 'Closer', oninput: () => { zoom = Number(range.value); draw(); } }); draw();
    const out = el('p', { class: 'pp-error', role: 'alert' }), go = button('Use this picture', () => run(go, out, async () => done(await jpeg(c))), { main: true });
    return el('div', { class: 'pp-cutter' }, c, el('label', { class: 'pp-zoom' }, el('span', { text: 'Closer' }), range), el('div', { class: 'pp-acts' }, go), out);
  }

  /** My picture, my cover and a few words about me. */
  function edit() {
    const mine = about(state.me); let avatar = mine.avatar, cover = mine.cover;
    const body = el('div', { class: 'pp-edit' }), out = el('p', { class: 'pp-error', role: 'alert' }), bio = el('textarea', { rows: 2, maxlength: 200, id: 'pp-bio', placeholder: 'For example: I look after our clients in the UAE.' }); bio.value = mine.bio;
    const pick = use => { const input = el('input', { type: 'file', accept: 'image/*', class: 'sr-only', tabindex: -1, onchange: async () => { const chosen = input.files[0]; input.value = ''; if (!chosen) return; out.textContent = '';
      try { const image = await imageOf(chosen); body.replaceChildren(cutter(image, use === 'avatar' ? 1 : 3.4, use === 'avatar' ? 640 : 1600, async blob => { const id = await send(blob); if (use === 'avatar') avatar = id; else cover = id; draw(); }), button('Back', draw)); } catch (e) { out.textContent = e.message; } } }); return input; };
    const newFace = pick('avatar'), newCover = pick('cover');
    function draw() {
      const option = (value, label) => el('button', { type: 'button', 'aria-pressed': String(avatar === value), 'aria-label': label, title: label, onclick: () => { avatar = value; draw(); } }, face(state.me, '', value));
      const save = button('Save', () => run(save, out, async () => { await ask('', { action: 'profile', bio: bio.value, avatar, cover }); d.close(); await load(); }), { main: true });
      body.replaceChildren(
        el('div', { class: 'pp-edit__face' }, avatar ? face(state.me, 'pp-face--big', avatar) : el('img', { class: 'pp-face pp-face--big', src: fixed(state.me).photo, alt: '' }), el('div', {}, el('h3', { text: 'Your picture' }), button('Choose a picture', () => newFace.click(), { sign: 'picture' }), newFace)),
        el('div', {}, el('h3', { text: 'Or an avatar' }), el('div', { class: 'pp-styles' }, fixed(state.me).photo && el('button', { type: 'button', 'aria-pressed': String(!avatar), 'aria-label': 'Your team photo', title: 'Your team photo', onclick: () => { avatar = ''; draw(); } }, el('img', { class: 'pp-face', src: fixed(state.me).photo, alt: '' })), Array.from({ length: STYLES }, (_, i) => option(`style-${i + 1}`, `Avatar ${i + 1}`)))),
        el('div', {}, el('h3', { text: 'Your cover' }), el('div', { class: 'pp-cover' }, cover && el('img', { src: file(cover), alt: '' })), el('div', { class: 'pp-acts' }, button('Choose a cover', () => newCover.click(), { sign: 'picture' }), cover && button('Without a cover', () => { cover = ''; draw(); }), newCover)),
        el('div', {}, el('label', { for: 'pp-bio' }, el('h3', { text: 'About you' })), bio), el('div', { class: 'pp-acts' }, save, button('Cancel', () => d.close())), out);
    }
    draw(); const d = box('Edit my page', 'pp-dialog--edit', body);
  }

  // ── Writing a post ──
  let composer = null; // One for the whole visit, so words that are half written stay when another page is opened.
  function writer() {
    let items = [], busy = false; const out = el('p', { class: 'pp-error', role: 'alert' }), text = el('textarea', { rows: 3, maxlength: 3000, 'aria-label': 'Your post', placeholder: `What is new, ${state.me}?`, oninput: () => { text.style.height = 'auto'; text.style.height = `${Math.min(420, text.scrollHeight + 2)}px`; } });
    const shelf = el('ul', { class: 'pp-shelf' }), input = el('input', { type: 'file', accept: 'image/*,video/mp4,video/quicktime', multiple: true, class: 'sr-only', tabindex: -1, onchange: () => { const files = [...input.files]; input.value = ''; add(files); } });
    const leave = item => { items = items.filter(i => i !== item); URL.revokeObjectURL(item.url); draw(); };
    const draw = () => { shelf.hidden = !items.length; shelf.replaceChildren(...items.map(i => el('li', {}, i.video ? el('video', { src: `${i.url}#t=0.1`, muted: true, playsinline: true, preload: 'metadata' }) : el('img', { src: i.url, alt: '' }), i.bar = el('span', { class: 'pp-bar', hidden: true }), el('button', { type: 'button', class: 'pp-icon', 'aria-label': 'Take it away', onclick: () => { if (!busy) leave(i); } }, ico('cross'))))); };
    async function add(files) {
      if (busy) return; out.textContent = '';
      for (const f of files) {
        const video = f.type.startsWith('video/') || /\.(mp4|mov|m4v)$/i.test(f.name); let url = '';
        try {
          if (!video && !f.type.startsWith('image/')) throw new Error(`${f.name} is not a picture or a video.`);
          if (items.some(i => i.video) || video && items.length) throw new Error('A post takes pictures or one video, not both.');
          if (items.length >= FILES) throw new Error(`A post takes ${FILES} pictures.`);
          if (video && f.size > window.CEREVIK.teamFiles.most) throw new Error('This video is over 200 MB. Please make it shorter or smaller.');
          const blob = video ? f : await pictureOf(f); url = URL.createObjectURL(blob); if (video) await videoFits(url); items.push({ blob, url, video }); draw();
        } catch (e) { if (url) URL.revokeObjectURL(url); out.textContent = e.message; break; }
      }
    }
    let id = crypto.randomUUID();
    const go = button('Post', () => run(go, out, async () => {
      if (!text.value.trim() && !items.length) throw new Error('Please write something, or add a picture.');
      busy = true; box.classList.add('is-busy');
      try {
        for (const i of items) if (!i.id) { i.bar.hidden = false; i.id = await send(i.blob, p => i.bar.style.setProperty('--done', p)); }
        await ask('', { action: 'post', id, text: text.value, files: items.map(i => i.id) });
        items.forEach(i => URL.revokeObjectURL(i.url)); items = []; id = crypto.randomUUID(); text.value = ''; text.style.height = ''; draw();
      } finally { busy = false; box.classList.remove('is-busy'); }
      await load();
    }), { main: true });
    const box = el('section', { class: 'pp-write', 'aria-label': 'Write a post' }, el('div', { class: 'pp-write__top' }, el('span', { 'data-my-face': true }), text), shelf, el('div', { class: 'pp-write__acts' }, button('Picture or video', () => input.click(), { sign: 'picture' }), input, go), out);
    box.addEventListener('dragover', e => e.preventDefault()); box.addEventListener('drop', e => { e.preventDefault(); add([...e.dataTransfer.files]); });
    draw(); return box;
  }

  // ── A post ──
  function look(id) { box('Picture', 'pp-look', el('img', { src: file(id), alt: '' })); }
  function postCard(p) {
    const out = el('p', { class: 'pp-error', role: 'alert' }), mine = p.member === state.me, talk = el('ul', { class: 'pp-talk' }), likes = el('button', { type: 'button', class: 'pp-like' }), who = el('span', { class: 'pp-who' });
    const again = () => {
      const on = p.likes.includes(state.me); likes.setAttribute('aria-pressed', String(on)); likes.replaceChildren(ico('heart'), el('span', { text: on ? 'Liked' : 'Like' })); who.textContent = p.likes.map(n => n === state.me ? 'You' : n).join(', ');
      talk.hidden = !p.answers.length; talk.replaceChildren(...p.answers.map(a => el('li', {}, el('a', { href: link(a.member), tabindex: -1, 'aria-hidden': 'true' }, face(a.member)), el('div', {}, el('p', {}, el('a', { href: link(a.member), text: a.member }), ' ', time(a.created)), el('p', { class: 'pp-text', text: a.text })),
        (a.member === state.me || state.ceo) && deleter('Delete this comment', async () => { await ask('', { action: 'delete-answer', id: a.id }); p.answers = p.answers.filter(x => x !== a); again(); }))));
    };
    likes.addEventListener('click', () => run(likes, out, async () => { const on = !p.likes.includes(state.me); await ask('', { action: 'like', id: p.id, on }); p.likes = on ? [...p.likes, state.me] : p.likes.filter(n => n !== state.me); again(); }));
    const say = el('input', { maxlength: 800, autocomplete: 'off', placeholder: 'Write a comment', 'aria-label': `Comment on the post of ${p.member}` }), send = el('button', { type: 'submit', class: 'ops-button' }, el('span', { text: 'Send' })); let number = crypto.randomUUID();
    const form = el('form', { class: 'pp-say', onsubmit: e => { e.preventDefault(); if (!say.value.trim()) return; run(send, out, async () => { const text = say.value.trim(); await ask('', { action: 'answer', id: p.id, answer: number, text }); p.answers.push({ id: number, member: state.me, text, created: Date.now() }); number = crypto.randomUUID(); say.value = ''; again(); }); } }, say, send);
    again();
    const card = el('article', { class: 'pp-post', 'aria-label': `Post of ${p.member}` },
      el('header', {}, el('a', { href: link(p.member), tabindex: -1, 'aria-hidden': 'true' }, face(p.member)), el('p', {}, el('a', { href: link(p.member), text: fixed(p.member).full }), time(p.created)), (mine || state.ceo) && deleter('Delete this post', async () => { await ask('', { action: 'delete', id: p.id }); card.remove(); await load(); })),
      p.text && el('p', { class: 'pp-text', text: p.text }),
      p.files.length > 0 && el('div', { class: 'pp-media', 'data-n': p.files.length }, p.files.map((f, n) => f.video ? el('video', { src: `${file(f.id)}#t=0.1`, controls: true, playsinline: true, preload: 'metadata', 'aria-label': `Video of ${p.member}` }) : el('button', { type: 'button', 'aria-label': `Open picture ${n + 1} of ${p.member}`, onclick: () => look(f.id) }, el('img', { src: file(f.id), alt: '', loading: 'lazy', decoding: 'async' })))),
      el('footer', {}, likes, who), talk, form, out);
    return card;
  }

  // ── Team pages ──
  async function drawTeam() {
    const mine = ++turn, name = part === 'all' ? '' : state.people.find(p => fixed(p.name).slug === part)?.name;
    const faces = el('nav', { class: 'pp-faces', 'aria-label': 'Pages of the team' }, el('a', { href: '#team', 'aria-current': part === 'all' && 'page' }, el('i', { class: 'pp-face pp-face--all' }, ico('people')), el('span', { text: 'Everybody' })),
      state.people.map(p => el('a', { href: link(p.name), 'aria-current': p.name === name && 'page' }, face(p.name), el('span', { text: p.name === state.me ? 'My page' : p.name }))));
    if (name === undefined) { room.replaceChildren(faces, el('p', { class: 'ops-empty', text: 'This page is not here any more.' })); return; }
    const who = name && about(name), list = el('div', { class: 'pp-list' }, el('p', { class: 'cr-wait' }, el('span'), 'Opening the posts'));
    const top = name && el('section', { class: 'pp-top', 'aria-label': `About ${name}` }, el('div', { class: 'pp-cover' }, who.cover && el('img', { src: file(who.cover), alt: '' })), el('div', { class: 'pp-top__who' }, face(name, 'pp-face--big'), el('div', {}, el('h2', { text: fixed(name).full }), el('p', { text: [fixed(name).role, count(who.posts, 'post')].filter(Boolean).join(' · ') }), who.bio && el('p', { class: 'pp-text', text: who.bio })), name === state.me && button('Edit my page', edit, { sign: 'pen' })));
    if (!name || name === state.me) { composer ||= writer(); composer.querySelector('[data-my-face]').replaceChildren(face(state.me)); }
    // Pages that are read again keep their height, so the screen does not jump.
    const kept = composer?.contains(document.activeElement) ? document.activeElement : null; room.replaceChildren(...[faces, top, (!name || name === state.me) && composer, list].filter(Boolean)); kept?.focus({ preventScroll: true });
    faces.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    const more = async before => {
      const got = await ask(`?posts=${encodeURIComponent(name || 'all')}${before ? `&before=${before}` : ''}`); if (mine !== turn) return;
      if (!before) list.replaceChildren(); if (!before && !got.posts.length) list.append(el('p', { class: 'pp-none', text: name && name !== state.me ? `${name} has not posted anything yet.` : 'Nothing here yet. Write the first post.' }));
      list.append(...got.posts.map(postCard)); if (got.more) { const out = el('p', { class: 'pp-error', role: 'alert' }), next = button('Older posts', () => run(next, out, async () => { await more(got.posts.at(-1).created); next.remove(); out.remove(); })); list.append(next, out); }
    };
    try { await more(); } catch (e) { if (mine === turn) list.replaceChildren(el('p', { class: 'pp-error', role: 'alert', text: e.message })); }
  }

  // ── Home: my dashboard ──
  const at = name => dash.querySelector(`[data-dash-${name}]`);
  const heading = (id, text, to, more) => el('header', {}, el('h2', { id, text }), el('a', { class: 'ops-link', href: to }, more, ico('next')));
  async function drawHome() {
    const me = state.me, who = about(me), full = fixed(me).full, hour = Number(HOUR.format(Date.now())), mine = turn;
    at('me').replaceChildren(el('div', { class: 'pp-cover' }, who.cover && el('img', { src: file(who.cover), alt: '' })), el('div', { class: 'pp-top__who' }, face(me, 'pp-face--big'), el('div', {}, el('h2', { text: `Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, ${me}` }), el('p', { text: fixed(me).role })), el('div', { class: 'pp-acts' }, el('a', { class: 'ops-button ops-button--main', href: link(me) }, 'My page'), button('Change my picture', edit, { sign: 'picture' }))));
    const [tasks, news] = await Promise.allSettled([fetch('/api/admin/tasks', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(); return r.json(); }), ask('?posts=all')]); if (state?.me !== me || mine !== turn) return;
    if (tasks.status === 'fulfilled') {
      const { open, today } = tasks.value, list = open.filter(t => t.person === full && t.start <= today).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
      at('tasks').replaceChildren(heading('pp-tasks-title', list.length ? `My tasks (${list.length})` : 'My tasks', '#tasks', 'All tasks'), list.length ? el('ul', { class: 'pp-tasks' }, list.slice(0, 4).map(t => el('li', {}, el('b', { text: t.title }), el('span', { class: t.due && t.due < today && 'is-late', text: [t.client, t.due && (t.due < today ? 'late' : t.due === today ? 'until today' : `until ${WHEN.format(Date.parse(`${t.due}T00:00:00+08:00`)).split(',')[0]}`)].filter(Boolean).join(' · ') })))) : el('p', { class: 'pp-none', text: 'Nothing is waiting for you.' })); at('tasks').hidden = false;
    }
    if (news.status === 'fulfilled') {
      const list = news.value.posts.slice(0, 3);
      at('news').replaceChildren(heading('pp-news-title', 'New from the team', '#team', 'Team pages'), list.length ? el('ul', { class: 'pp-news' }, list.map(p => el('li', {}, el('a', { href: link(p.member) }, face(p.member), el('span', {}, el('b', { text: p.member }), ' ', time(p.created), el('span', { text: p.text || (p.files[0]?.video ? 'Posted a video' : count(p.files.length, 'picture')) })), p.files[0] && !p.files[0].video && el('img', { src: file(p.files[0].id), alt: '', loading: 'lazy' }))))) : el('p', { class: 'pp-none', text: 'Nobody has posted yet.' })); at('news').hidden = false;
    }
  }

  async function draw() { if (!state) return; if (page === 'team') await drawTeam(); else if (page === 'home') await drawHome(); }
  async function load() {
    const started = ++asked;
    try { const got = await ask(); if (started !== asked || ops.dataset.state !== 'open') return; state = got; document.dispatchEvent(new CustomEvent('cerevik:people', { detail: got })); }
    catch (e) { if (started !== asked || state) return; for (const place of [room, at('me')]) place.replaceChildren(el('p', { class: 'pp-error', role: 'alert', text: e.message }), button('Try again', load)); return; }
    await draw();
  }
  /** Nothing of a member stays on the page for the next one who signs in here. */
  function forget() { asked++; turn++; state = null; composer = null; document.querySelectorAll('.pp-dialog').forEach(d => d.close()); room.replaceChildren(); at('me').replaceChildren(); for (const place of ['tasks', 'news']) { at(place).hidden = true; at(place).replaceChildren(); } }
  new MutationObserver(() => { if (ops.dataset.state !== 'open') forget(); }).observe(ops, { attributes: true, attributeFilter: ['data-state'] });
  document.addEventListener('cerevik:page', event => { ({ page, part } = event.detail); document.querySelectorAll('.pp-dialog').forEach(d => d.close()); if (ops.dataset.state === 'open' && ['home', 'team'].includes(page)) load(); });

  // For the other parts of the panel: who is signed in, and the picture of a member as it is now. `cerevik:people` says when they change.
  (window.CEREVIK = window.CEREVIK || {}).people = { face, me: () => state?.me || '', all: () => state?.people || [] };
})();
