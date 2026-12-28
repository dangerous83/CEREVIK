/* The chat of the team (/admin#chat, server/team-chat.mjs): one room for every member, live, with files, pictures and videos, and who is online.
   It fills every element with data-team-chat, wherever that stands, and puts the last words into [data-dash-slot="chat"] when a page has that box.
   One question is always waiting at the server while the panel is open, on every page of it, so the menu can say what is new. */
(() => {
  'use strict';
  const box = document.querySelector('[data-team-chat]'), ops = document.querySelector('[data-ops]'); if (!box || !ops) return;
  const pages = window.CEREVIK.pages, store = window.CEREVIK.teamFiles, LONGEST = 4000, MOST = 10, ZONE = 'Asia/Manila';
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat(3).filter(Boolean)); return n; };
  const SHAPES = { clip: 'm19 11.5-7.3 7.3a4.6 4.6 0 0 1-6.5-6.5l7.8-7.8a3.1 3.1 0 0 1 4.4 4.4l-7.7 7.7a1.5 1.5 0 0 1-2.2-2.2l7-7', send: 'M4.5 12 20 4.5 15.5 20l-3.7-6.3zM11.8 13.7 20 4.5', plus: 'M12 5v14M5 12h14', cross: 'm7 7 10 10M17 7 7 17', down: 'M12 5v14M6 13l6 6 6-6', save: 'M12 4v11M7 10.5l5 5 5-5M5 20h14', file: 'M6 3.5h8L19 8.5v12H6zM14 3.5v5h5', bin: 'M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.5 10.5v5.5M13.5 10.5v5.5', talk: 'M4.5 5h15v11H12l-4.5 4v-4h-3z' };
  const icon = name => { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); for (const [k, v] of Object.entries({ class: 'ico', viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); p.setAttribute('d', SHAPES[name]); s.append(p); return s; };
  const shown = options => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, ...options }); return ts => f.format(new Date(ts)); };
  const clock = shown({ hour: '2-digit', minute: '2-digit' }), date = shown({ weekday: 'long', day: 'numeric', month: 'long' }), dayOf = shown({ year: 'numeric', month: '2-digit', day: '2-digit' });
  const dayName = ts => { const d = dayOf(ts); return d === dayOf(Date.now() + offset) ? 'Today' : d === dayOf(Date.now() + offset - 86400000) ? 'Yesterday' : date(ts); };
  const weight = n => n < 1000 ? `${n} B` : n < 1e6 ? `${Math.round(n / 1000)} KB` : `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} MB`;
  const list = names => names.length < 2 ? names[0] || '' : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;

  // ── Pictures of the members: the ones of the sign-in, or those they chose for themselves (admin-people.js) ──
  const faces = new Map([...document.querySelectorAll('[data-member]')].map(b => [b.dataset.member, b.querySelector('img')?.getAttribute('src')]));
  const picture = name => window.CEREVIK.people?.face?.(name) || (faces.get(name) ? el('img', { src: faces.get(name), alt: '', width: 480, height: 480, decoding: 'async' }) : name.slice(0, 1));
  const face = name => el('span', { class: 'ct-face', 'aria-hidden': 'true', 'data-face': name }, picture(name));
  document.addEventListener('cerevik:people', () => document.querySelectorAll('.ct-face').forEach(f => f.replaceChildren(picture(f.dataset.face)))); // Somebody chose a new picture.

  // ── The room ──
  const talk = el('ol', { class: 'ct-talk', 'aria-label': 'Messages' }), scroller = el('div', { class: 'ct-scroll', tabindex: 0, role: 'log', 'aria-label': 'Team chat' }, talk);
  const older = el('button', { type: 'button', class: 'ops-button ct-older', hidden: true, text: 'Show earlier messages', onclick: () => earlier() }); scroller.prepend(older);
  const jump = el('button', { type: 'button', class: 'ct-jump', hidden: true, onclick: () => bottom(true) }, icon('down'), el('span', { text: 'New messages' }));
  const seen = el('p', { class: 'ct-seen' }), live = el('p', { class: 'ct-live', role: 'status' }), tray = el('ul', { class: 'ct-tray', hidden: true, 'aria-label': 'Files you are about to send' }), says = el('p', { class: 'ct-says', role: 'alert' });
  const picker = el('input', { type: 'file', multiple: true, tabindex: -1, 'aria-hidden': 'true', onchange: () => { add(picker.files); picker.value = ''; } });
  const field = el('textarea', { rows: 1, maxlength: LONGEST, placeholder: 'Message', 'aria-label': 'Your message', enterkeyhint: touch ? 'enter' : 'send' }), go = el('button', { type: 'submit', class: 'ct-send', 'aria-label': 'Send' }, icon('send'));
  const form = el('form', { class: 'ct-write' }, tray, says, el('div', { class: 'ct-line' }, el('button', { type: 'button', class: 'ct-add', 'aria-label': 'Add files, pictures or videos', title: 'Add files, pictures or videos', onclick: () => picker.click() }, icon('clip')), picker, field, go));
  const team = el('ul', { class: 'ct-team' }), count = el('h2', { class: 'ct-count' });
  const room = el('section', { class: 'ct-room', 'aria-label': 'Team chat' }, scroller, jump, live, form);
  box.classList.add('ct'); box.replaceChildren(el('aside', { class: 'ct-side', 'aria-label': 'Who is online' }, count, team), room);

  let me = '', ceo = false, after = 0, mark = '', offset = 0, people = [], unread = 0, more = false, told = 0, running = null, sticky = true, readTo = 0, fresh = true;
  const messages = new Map(), waiting = new Map(), nodes = new Map(), days = new Map(); let chosen = [];
  const here = () => pages.at() === 'chat' && !document.hidden && ops.dataset.state === 'open';

  async function ask(path, data, signal) {
    const r = await fetch(`/api/admin/chat${path}`, { credentials: 'same-origin', cache: 'no-store', signal, ...(data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}) }), answer = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(answer.error || 'The chat does not answer right now.'), { status: r.status }); return answer;
  }

  // ── Live ──
  async function run() {
    const stop = running = new AbortController(); let bad = 0;
    while (running === stop) {
      try {
        const answer = await ask(fresh ? '' : `?after=${after}&mark=${encodeURIComponent(mark)}`, null, AbortSignal.any ? AbortSignal.any([stop.signal, AbortSignal.timeout(45000)]) : stop.signal);
        if (running !== stop) return; const slow = bad; bad = 0; if (slow) live.textContent = ''; take(answer);
      } catch (e) {
        if (running !== stop) return; if (e.status === 401) { running = null; live.textContent = 'You are signed out. Please sign in again.'; return; }
        if (++bad > 1) live.textContent = 'No connection. Trying again…'; await new Promise(done => setTimeout(done, Math.min(30000, 1500 * 2 ** bad)));
      }
    }
  }
  function leave() {
    running?.abort(); running = null; me = ''; ceo = false; after = 0; mark = ''; people = []; unread = 0; more = false; told = 0; readTo = 0; fresh = true; sticky = true;
    messages.clear(); waiting.clear(); nodes.clear(); days.clear(); chosen.forEach(f => f.up.stop()); chosen = []; showTray(); field.value = ''; grow(); talk.replaceChildren(); seen.textContent = ''; live.textContent = ''; says.textContent = ''; badge(); look.close?.();
    const slot = document.querySelector('[data-dash-slot="chat"]'); if (slot) slot.replaceChildren();
  }
  // Whoever signs in next on this device starts with an empty room.
  const door = () => { if (ops.dataset.state === 'open') { if (!running) { leave(); run(); } } else if (running || me) leave(); };
  new MutationObserver(door).observe(ops, { attributes: true, attributeFilter: ['data-state'] });

  function take(a) {
    const first = fresh; fresh = false; ({ me, ceo, after, mark, people, unread } = a); offset = a.now - Date.now(); if (first) more = a.more;
    readTo = Math.max(readTo, people.find(p => p.name === me)?.read || 0);
    const oldest = first ? 0 : Math.min(...[...messages.values()].map(m => m.seq), Infinity);
    for (const m of a.messages) { waiting.delete(m.id); if (first || !more || m.seq >= oldest) messages.set(m.id, m); }
    const news = a.messages.filter(m => m.member !== me && !m.gone && m.seq > Math.max(told, readTo)); told = Math.max(told, ...a.messages.map(m => m.seq));
    draw(); showTeam(); if (news.length) tell(news, first); read(); badge();
  }
  async function earlier() {
    older.disabled = true; const from = scroller.scrollHeight - scroller.scrollTop;
    try { const a = await ask(`?before=${Math.min(...[...messages.values()].map(m => m.seq))}`); a.messages.forEach(m => messages.set(m.id, m)); more = a.more; sticky = false; draw(); scroller.scrollTop = scroller.scrollHeight - from; }
    catch (e) { live.textContent = e.message; } finally { older.disabled = false; }
  }
  /** Tells the server what this member has seen: only while the chat is really open in front of them, at its end. */
  function read() {
    if (!here() || !sticky || !me) return; const last = Math.max(0, ...[...messages.values()].map(m => m.seq)); if (last <= readTo) return;
    const before = readTo; readTo = last; unread = 0; badge(); ask('', { action: 'read', seq: last }).catch(() => { readTo = before; });
  }

  // ── What is new, outside of this page ──
  const preview = m => m.text ? m.text.replace(/\s+/g, ' ').slice(0, 140) : m.files.length === 1 ? { image: 'Sent a picture', video: 'Sent a video', audio: 'Sent a sound' }[m.files[0].type.split('/')[0]] || `Sent ${m.files[0].name}` : `Sent ${m.files.length} files`;
  function tell(news, first) {
    if (here()) { if (!sticky) jump.hidden = false; return; }
    const last = news.at(-1), many = first ? unread : news.length, title = many > 1 ? `${many} new messages in the team chat` : `${last.member} wrote to the team`, text = `${many > 1 ? `${last.member}: ` : ''}${preview(last)}`;
    const toasts = document.querySelector('[data-toasts]'), card = el('div', { class: 'ops-toast ct-toast' }, face(last.member), el('div', { onclick: () => { pages.open('chat'); card.remove(); } }, el('b', { text: title }), el('p', { text })), el('button', { type: 'button', 'aria-label': 'Dismiss', onclick: () => card.remove() }, icon('plus')));
    toasts.querySelector('.ct-toast')?.remove(); while (toasts.children.length > 2) toasts.firstElementChild.remove(); toasts.append(card); setTimeout(() => card.remove(), 10000);
    // A pop-up of the device, only when alerts are switched on there and the panel is open behind something else.
    if (document.hidden && !first && window.Notification?.permission === 'granted') navigator.serviceWorker?.getRegistration('/admin').then(w => w?.showNotification(title, { body: text, icon: '/assets/img/icon-192.png', badge: '/assets/img/icon-192.png', tag: 'team-chat', data: { url: '/admin#chat' } })).catch(() => {});
  }
  function badge() {
    const b = document.querySelector('[data-chat-badge]'); if (b) { b.hidden = !unread; b.textContent = unread > 99 ? '99+' : unread; }
    const on = people.filter(p => p.online), others = on.filter(p => p.name !== me).map(p => p.name), last = [...messages.values()].filter(m => !m.gone).sort((a, b) => a.seq - b.seq).slice(-3);
    pages.tell('chat', me ? { todo: unread ? [{ rank: 12, title: unread === 1 ? 'A new message from your team' : `${unread} new messages from your team`, text: last.length ? `${last.at(-1).member}: ${preview(last.at(-1))}` : '', button: 'Open the team chat', to: 'chat' }] : [], now: [{ rank: 2.5, name: 'Team online', value: String(on.length), note: others.length ? list(others) : 'Only you right now', to: 'chat' }] } : {});
    const slot = document.querySelector('[data-dash-slot="chat"]'); if (slot && me) slot.replaceChildren(el('div', { class: 'ct-mini' }, el('h2', { text: 'Team chat' }), last.map(m => el('p', {}, face(m.member), el('span', {}, el('b', { text: m.member }), preview(m)))), el('a', { class: 'ops-button', href: '#chat', text: unread ? `Read ${unread} new` : 'Open the team chat' })));
  }
  function showTeam() {
    const sorted = [...people].sort((a, b) => b.online - a.online || b.seen - a.seen), on = people.filter(p => p.online).length;
    count.textContent = `${on} online now`;
    team.replaceChildren(...sorted.map(p => el('li', { class: p.online ? 'is-online' : '' }, face(p.name), el('span', {}, el('b', { text: p.name === me ? 'You' : p.name }), el('small', { text: p.online ? 'Online' : p.seen ? `Last here ${dayOf(p.seen) === dayOf(Date.now() + offset) ? '' : `${dayName(p.seen)}, `}${clock(p.seen)}` : 'Not here yet' })))));
  }

  // ── Messages ──
  /** Web addresses in a text become links. Everything else stays text. */
  const linked = text => text.split(/(https?:\/\/[^\s<>"]+)/).flatMap((part, i) => { if (i % 2 === 0) return part ? [document.createTextNode(part)] : []; const end = /[.,;:!?)\]}'’]*$/.exec(part)[0], href = part.slice(0, part.length - end.length); return [el('a', { href, target: '_blank', rel: 'noopener noreferrer', text: href }), document.createTextNode(end)]; });
  const saveLink = f => el('a', { class: 'ct-file', href: store.link(f.id, true), download: f.name }, icon('file'), el('span', {}, el('b', { text: f.name }), el('small', { text: weight(f.size) })), icon('save'));
  function fileOf(f) {
    const kind = f.type.split('/')[0];
    if (kind === 'image') return el('button', { type: 'button', class: 'ct-pic', 'aria-label': `Open the picture ${f.name}`, onclick: () => open(f) }, el('img', { src: store.link(f.id), alt: f.name, loading: 'lazy', decoding: 'async' }));
    if (kind === 'video' || kind === 'audio') { const player = el(kind, { src: `${store.link(f.id)}${kind === 'video' ? '#t=0.1' : ''}`, controls: true, preload: 'metadata', playsinline: true, 'aria-label': f.name }), holder = el('div', { class: `ct-${kind}` }, player, saveLink(f)); player.addEventListener('error', () => { player.remove(); holder.prepend(el('small', { text: `This ${kind} cannot play here. Please download it.` })); }); return holder; }
    return saveLink(f);
  }
  const look = el('dialog', { class: 'ct-look', onclick: e => { if (e.target === look) look.close(); }, onclose: () => look.replaceChildren() }); ops.append(look);
  function open(f) { look.setAttribute('aria-label', f.name); look.replaceChildren(el('img', { src: store.link(f.id), alt: f.name }), el('div', {}, el('span', { text: f.name }), el('a', { class: 'ops-button', href: store.link(f.id, true), download: f.name }, icon('save'), 'Download'), el('button', { type: 'button', class: 'ops-button', text: 'Close', onclick: () => look.close() }))); look.showModal(); }
  function sure(m, button) {
    const line = el('div', { class: 'ct-sure', role: 'group' }, el('span', { text: 'Delete it for everybody, for good?' }), el('button', { type: 'button', class: 'ops-button ops-button--bad', text: 'Delete', onclick: async e => { e.target.disabled = true; try { await ask('', { action: 'delete', id: m.id }); line.remove(); } catch (x) { line.firstChild.textContent = x.message; e.target.disabled = false; } } }), el('button', { type: 'button', class: 'ops-button', text: 'Keep', onclick: () => { line.remove(); button.focus(); } }));
    const holder = button.closest('.ct-msg'); holder.querySelector('.ct-sure')?.remove(); holder.append(line); line.querySelector('button').focus();
  }
  function build(m) {
    const mine = m.member === me, pics = m.files.filter(f => f.type.startsWith('image/')), rest = m.files.filter(f => !f.type.startsWith('image/'));
    const bin = ceo && !m.gone && !m.state && el('button', { type: 'button', class: 'ct-bin', 'aria-label': `Delete this message from ${m.member}`, title: 'Delete', onclick: e => sure(m, e.currentTarget) }, icon('bin'));
    return el('li', { class: `ct-msg${mine ? ' is-mine' : ''}${m.gone ? ' is-gone' : ''}${m.state ? ' is-waiting' : ''}` }, !mine && face(m.member), el('div', { class: 'ct-body' }, el('p', { class: 'ct-who' }, el('b', { text: mine ? 'You' : m.member }), el('time', { text: clock(m.ts), datetime: new Date(m.ts).toISOString() })),
      el('div', { class: 'ct-row' }, el('div', { class: 'ct-bubble' }, m.gone ? el('p', { text: 'This message was deleted.' }) : [m.text && el('p', { dir: 'auto' }, linked(m.text)), pics.length > 0 && el('div', { class: 'ct-pics', 'data-n': Math.min(pics.length, 3) }, pics.map(fileOf)), rest.map(fileOf)]), bin),
      m.state && el('p', { class: 'ct-state' }, m.state === 'bad' ? [el('span', { text: `${m.why} ` }), el('button', { type: 'button', class: 'ops-link', text: 'Send again', onclick: () => post(m) }), el('button', { type: 'button', class: 'ops-link', text: 'Remove', onclick: () => { waiting.delete(m.id); draw(); } })] : 'Sending…')));
  }
  function draw() {
    const all = [...[...messages.values()].sort((a, b) => a.seq - b.seq), ...waiting.values()], want = [], used = new Set(); let day = '', before = null;
    for (const m of all) {
      const d = dayOf(m.ts); if (d !== day) { day = d; before = null; let line = days.get(d); if (!line) days.set(d, line = el('li', { class: 'ct-day' }, el('span'))); line.firstChild.textContent = dayName(m.ts); want.push(line); }
      const key = `${m.rev || 0}:${m.state || ''}`; let kept = nodes.get(m.id); if (!kept || kept.key !== key) nodes.set(m.id, kept = { key, node: build(m) });
      kept.node.classList.toggle('is-next', Boolean(before && before.member === m.member && m.ts - before.ts < 300000)); want.push(kept.node); used.add(m.id); before = m;
    }
    for (const id of nodes.keys()) if (!used.has(id)) nodes.delete(id);
    if (!all.length) want.push(el('li', { class: 'ct-empty' }, icon('talk'), el('b', { text: 'This is the chat of your team' }), el('p', { text: 'Everybody who is signed in reads it. Write the first message, or drop a file here.' })));
    const last = all.filter(m => !m.gone && !m.state).at(-1), readers = last ? people.filter(p => p.name !== me && p.name !== last.member && p.read >= last.seq).map(p => p.name) : [];
    seen.textContent = readers.length ? `Seen by ${list(readers)}` : ''; const line = el('li', { class: 'ct-foot' }, seen); want.push(line);
    // Only what is new or moved is touched, so a video that is playing plays on.
    const keep = new Set(want); [...talk.children].forEach(n => { if (!keep.has(n)) n.remove(); }); want.forEach((n, i) => { if (talk.children[i] !== n) talk.insertBefore(n, talk.children[i] || null); });
    older.hidden = !more; if (sticky) bottom();
  }
  function bottom(smooth) { sticky = true; jump.hidden = true; scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth && !still ? 'smooth' : 'auto' }); read(); }
  let from = 0;
  scroller.addEventListener('scroll', () => { const end = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 60; if (end) { sticky = true; jump.hidden = true; read(); } else if (scroller.scrollTop < from - 2) sticky = false; from = scroller.scrollTop; }, { passive: true });
  new ResizeObserver(() => { if (sticky) scroller.scrollTop = scroller.scrollHeight; }).observe(talk); new ResizeObserver(() => { if (sticky) scroller.scrollTop = scroller.scrollHeight; }).observe(scroller); // Pictures that arrive, or the keyboard of a phone.

  // ── Writing ──
  function grow() { field.style.height = 'auto'; field.style.height = `${Math.min(field.scrollHeight + 2, 160)}px`; }
  function showTray() {
    tray.hidden = !chosen.length; tray.replaceChildren(...chosen.map(f => f.row)); go.classList.toggle('is-busy', chosen.some(f => !f.ready && !f.bad));
  }
  function add(files) {
    says.textContent = '';
    for (const file of files) {
      if (chosen.length >= MOST) { says.textContent = `One message takes ${MOST} files. Send these first.`; break; }
      const bar = el('i'), note = el('small', { text: weight(file.size) }), small = file.type.startsWith('image/') && file.size < 3e7 ? URL.createObjectURL(file) : '', f = { ready: false, bad: false };
      f.row = el('li', {}, small ? el('img', { src: small, alt: '', onload: () => URL.revokeObjectURL(small), onerror: e => e.target.replaceWith(icon('file')) }) : icon('file'), el('span', {}, el('b', { text: file.name }), note), el('button', { type: 'button', 'aria-label': `Remove ${file.name}`, onclick: () => { f.up.stop(); chosen = chosen.filter(x => x !== f); showTray(); field.focus(); } }, icon('cross')), bar);
      f.up = store.send(file, part => { bar.style.transform = `scaleX(${part})`; if (part < 1) note.textContent = `${Math.round(part * 100)}% of ${weight(file.size)}`; });
      f.done = f.up.done.then(() => { f.ready = true; note.textContent = `${weight(file.size)}, ready`; showTray(); }, e => { f.bad = true; if (e.status !== -1) { f.row.classList.add('is-bad'); note.textContent = e.message; showTray(); } }); chosen.push(f);
    }
    showTray(); if (!touch) field.focus();
  }
  async function post(m) {
    m.state = 'on'; waiting.set(m.id, m); draw();
    try { await ask('', { action: 'send', id: m.id, text: m.text, files: m.ids }); }
    catch (e) { if (!messages.has(m.id)) { m.state = 'bad'; m.why = e.status ? e.message : 'Not sent, no connection.'; draw(); } }
  }
  let sending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (sending || !me) return; says.textContent = '';
    if (chosen.some(f => f.bad)) { says.textContent = 'Please remove the file that could not be sent.'; return; }
    if (!field.value.trim() && !chosen.length) return;
    // The files go first, so nobody gets a message with a file that is still on the way.
    if (chosen.some(f => !f.ready)) { sending = true; says.textContent = 'Your message goes out as soon as the files have arrived.'; await Promise.all(chosen.map(f => f.done)); sending = false; says.textContent = ''; if (chosen.some(f => f.bad)) { says.textContent = 'Please remove the file that could not be sent.'; return; } }
    const text = field.value.trim(), ids = chosen.map(f => f.up.id); if (!me || !text && !ids.length) return; field.value = ''; grow(); chosen = []; showTray(); sticky = true;
    post({ id: crypto.randomUUID(), member: me, ts: Date.now() + offset, text, ids, files: [] });
  });
  field.addEventListener('input', grow);
  field.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !touch) { e.preventDefault(); form.requestSubmit(); } });
  field.addEventListener('paste', e => { if (e.clipboardData?.files.length) { e.preventDefault(); add(e.clipboardData.files); } });
  const carries = e => e.dataTransfer?.types.includes('Files');
  room.addEventListener('dragover', e => { if (carries(e)) { e.preventDefault(); room.classList.add('is-over'); } }); room.addEventListener('dragleave', e => { if (!room.contains(e.relatedTarget)) room.classList.remove('is-over'); }); room.addEventListener('drop', e => { if (carries(e)) { e.preventDefault(); room.classList.remove('is-over'); add(e.dataTransfer.files); } });

  document.addEventListener('cerevik:page', e => { if (e.detail.page === 'chat') { bottom(); badge(); } }); document.addEventListener('visibilitychange', () => { if (here()) { if (sticky) bottom(); read(); } });
  // The keyboard of a phone covers the page; the room gets the height that is left.
  window.visualViewport?.addEventListener('resize', () => box.style.setProperty('--seen', `${visualViewport.height}px`));
  // The room ends where the window ends, however tall the head of the page is.
  const measure = () => { const top = Math.round(box.getBoundingClientRect().top + scrollY); if (here() && top > 0) box.style.setProperty('--above', `${top}px`); };
  document.addEventListener('cerevik:page', measure); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.querySelector('.cr-top'));
  addEventListener('beforeunload', e => { if (chosen.some(f => !f.ready && !f.bad) || [...waiting.values()].some(m => m.state === 'on')) e.preventDefault(); });
  door();
})();
