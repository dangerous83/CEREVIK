/* Assets, a part of the page Social media: pictures and videos that are kept, to use them in posts again (server/library.mjs).
   They travel in pieces with team-files.js. The small pictures of the wall are made in this browser before a file is sent.
   "Use in a post" gives a copy to the planner (CEREVIK.planner in admin-social.js), the same way as a file from this device. */
(() => {
  'use strict';
  const box = document.querySelector('[data-library]'); if (!box) return;
  const C = window.CEREVIK, pages = C.pages, store = C.teamFiles, $ = (s, c = box) => c.querySelector(s), $$ = (s, c = box) => [...c.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat().filter(Boolean)); return n; };
  const ask = async data => { const r = await fetch(`/api/admin/social${data ? '' : '?library'}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }), answer = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(r.status === 401 ? 'Your session ended. Please sign in again.' : answer.error || 'Please try again.'), { status: r.status }); return answer; };
  const say = (text, tone = '') => { const line = $('[data-library-say]'); line.textContent = text; line.dataset.tone = tone; };
  const MB = 1048576, weight = n => n >= 1000 * MB ? `${(n / (1024 * MB)).toFixed(1)} GB` : n >= MB ? `${Math.round(n / MB)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`, clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', day: 'numeric', month: 'short', year: 'numeric' });
  const SHAPES = [['9:16', 9 / 16], ['4:5', 4 / 5], ['3:4', 3 / 4], ['1:1', 1], ['4:3', 4 / 3], ['1.91:1', 1.91], ['16:9', 16 / 9]], ratio = f => f.width && f.height ? f.width / f.height : 1, shape = f => f.width ? (SHAPES.find(([, r]) => Math.abs(ratio(f) / r - 1) < .02) || [''])[0] : '';

  let files = null, kind = '', find = '';
  // ── The wall: each file at its real shape, every row as high as its neighbours ──
  const match = (f, word, only) => (!only || (only === 'video') === f.video) && f.name.toLowerCase().includes(word.trim().toLowerCase());
  const facts = f => [shape(f), f.seconds ? clock(f.seconds) : '', weight(f.size)].filter(Boolean).join(' · ');
  const tile = (f, press, more = {}) => el('li', { style: `--r:${Math.min(2.4, Math.max(.45, ratio(f))).toFixed(4)}`, 'data-id': f.id }, el('button', { type: 'button', onclick: press, 'aria-label': `${f.video ? 'Video' : 'Picture'} ${f.name}, ${facts(f)}`, ...more },
    el('span', { class: 'lb-pic' }, f.thumb ? el('img', { src: `/api/admin/social?thumb=${f.id}`, alt: '', loading: 'lazy', decoding: 'async' }) : el('em', { text: f.video ? 'Video' : 'Picture' }), f.video && el('i', { text: f.seconds ? `▶ ${clock(f.seconds)}` : '▶' })), el('b', { text: f.name }), el('small', { text: facts(f) })));
  function draw() {
    if (!files) return; const list = files.files.filter(f => match(f, find, kind));
    $('.lb-tools').hidden = !files.files.length && files.free !== null && !files.used; $('[data-library-grid]').replaceChildren(...(list.length ? list.map(f => tile(f, () => look(f.id))) : [el('li', { class: 'ops-empty', text: files.files.length ? 'Nothing with this name. Try another word.' : 'Nothing stored yet. Add your first picture or video above.' })]));
    $('[data-library-space]').textContent = `${files.files.length} ${files.files.length === 1 ? 'file' : 'files'}, ${files.used ? weight(files.used) : '0 MB'} used${files.free === null ? '' : ` · ${weight(files.free)} free`}`; $('[data-library-space]').hidden = false;
  }
  async function load() { try { files = await ask(); draw(); return true; } catch (e) { say(e.message, 'bad'); return false; } }
  $('[data-library-find]').addEventListener('input', e => { find = e.target.value; draw(); });
  for (const b of $$('[data-library-kind]')) b.addEventListener('click', () => { kind = b.dataset.libraryKind; $$('[data-library-kind]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });

  // ── Adding ──
  const small = (source, w, h) => { const k = Math.min(1, 520 / Math.max(w, h)), c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) }), x = c.getContext('2d'); x.fillStyle = '#061B14'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(source, 0, 0, c.width, c.height); return c; };
  const text = c => c.toDataURL('image/jpeg', .74), dark = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2]; return sum / (d.length / 4) < 36; };
  async function picture(file) { const image = await createImageBitmap(file).catch(() => { throw new Error('This picture could not be opened. Please use JPG, PNG or WebP.'); }), { width, height } = image, thumb = text(small(image, width, height)); image.close(); return { width, height, thumb }; }
  /** A video this browser cannot show is stored all the same, without a small picture. */
  const video = file => new Promise(done => {
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' }), url = URL.createObjectURL(file); let again = false;
    const end = thumb => { clearTimeout(timer); const found = { width: v.videoWidth, height: v.videoHeight, seconds: Number.isFinite(v.duration) ? v.duration : 0, thumb }; v.onseeked = v.onerror = null; v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); done(found); }, timer = setTimeout(() => end(''), 12000);
    v.onerror = () => end(''); v.onloadedmetadata = () => { v.currentTime = .001; };
    v.onseeked = () => { try { const c = small(v, v.videoWidth, v.videoHeight); if (!again && v.duration > 1 && dark(c)) { again = true; v.currentTime = Math.min(1.5, v.duration / 2); return; } end(text(c)); } catch { end(''); } };
    v.src = url;
  });
  const line = [], way = $('[data-library-way]'); let running = false;
  function add(list) {
    for (const file of list) {
      const job = { file, film: file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(file.name), stopped: false, up: null };
      job.row = el('li', {}, el('span', { text: file.name }), el('small', { text: 'Waiting' }), el('button', { type: 'button', class: 'ops-link', text: 'Stop', 'aria-label': `Stop ${file.name}`, onclick: () => { job.stopped = true; job.up?.stop(); job.row.remove(); } }), el('i')); job.note = $('small', job.row);
      if (!job.film && !file.type.startsWith('image/')) { fail(job, 'This is not a picture or a video.'); continue; } if (file.size > store.most) { fail(job, 'This file is over 200 MB. Please export it smaller.'); continue; }
      way.append(job.row); line.push(job);
    }
    if (!running) work();
  }
  function fail(job, why) { way.append(job.row); job.row.classList.add('is-bad'); job.note.textContent = why; const b = $('button', job.row); b.textContent = 'OK'; b.setAttribute('aria-label', `Close the note about ${job.file.name}`); }
  async function work() {
    running = true; let good = 0; say('');
    for (let job; job = line.shift();) {
      if (job.stopped) continue;
      try {
        job.note.textContent = 'Getting ready'; const seen = await (job.film ? video : picture)(job.file); if (job.stopped) continue;
        job.up = store.send(job.file, part => { job.row.style.setProperty('--v', part); job.note.textContent = `${Math.round(part * 100)}%`; }, 'library'); const { id } = await job.up.done; if (job.stopped) continue;
        const keep = () => ask({ action: 'library-add', id, ...seen }); await keep().catch(e => { if (e.status) throw e; return keep(); });
        job.row.remove(); good++; await load();
      } catch (e) { if (!job.stopped) fail(job, e.message); }
    }
    running = false; if (good) say(good === 1 ? 'Stored.' : `${good} files stored.`, 'good');
  }
  addEventListener('beforeunload', e => { if (running) e.preventDefault(); });
  const drop = $('[data-library-drop]'), pick = $('[data-library-files]');
  pick.addEventListener('change', () => { add([...pick.files]); pick.value = ''; });
  for (const name of ['dragenter', 'dragover']) drop.addEventListener(name, e => { e.preventDefault(); drop.classList.add('is-over'); });
  for (const name of ['dragleave', 'drop']) drop.addEventListener(name, e => { e.preventDefault(); drop.classList.remove('is-over'); });
  drop.addEventListener('drop', e => add([...e.dataTransfer.files]));

  // ── One file, large ──
  const host = document.querySelector('[data-sheet="social"]'), ops = document.querySelector('[data-ops]'); let open = null;
  function dialog(cls, name, ...kids) {
    open?.close(); const d = open = el('dialog', { class: cls, 'aria-label': name }, ...kids); d.addEventListener('close', () => { $$('video', d).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); d.remove(); if (open === d) open = null; }); d.addEventListener('click', e => { if (e.target === d) d.close(); });
    host.append(d); d.showModal(); return d;
  }
  async function use(list) { open?.close(); pages.open('social/write'); await C.planner.stored(list); }
  function look(id) {
    const f = files.files.find(x => x.id === id); if (!f) return; const src = store.link(f.id);
    const note = f.post ? '' : f.size > 95 * MB ? 'This video is over 95 MB, so it can be stored and downloaded, but not sent in a post. Export it smaller for that.' : 'A post takes only MP4 or MOV videos. This one can be stored and downloaded.';
    const acts = el('p', { class: 'lb-acts' }, f.post && el('button', { type: 'button', class: 'ops-button ops-button--main', text: 'Use in a post', onclick: () => C.planner.room() ? use([f]) : (warn.textContent = 'The post you are writing already has ten files.') }), el('a', { class: 'ops-button', href: store.link(f.id, true), download: f.name, text: 'Download' }), el('button', { type: 'button', class: 'ops-button', text: 'Remove', onclick: () => { acts.hidden = true; sure.hidden = false; $('button', sure).focus(); } }), el('button', { type: 'button', class: 'ops-button', text: 'Close', onclick: () => d.close() }));
    const warn = el('p', { class: 'lb-note', role: 'status', text: note });
    const sure = el('div', { class: 'ops-post__sure', hidden: true }, el('b', { text: 'Remove this file for good? Posts you already made with it stay.' }), el('button', { type: 'button', class: 'ops-button', text: 'Keep it', onclick: () => { sure.hidden = true; acts.hidden = false; } }), el('button', { type: 'button', class: 'ops-button', text: 'Yes, remove it', onclick: async e => { const b = e.currentTarget; b.disabled = true; try { await ask({ action: 'library-remove', id: f.id }); d.close(); await load(); say(`${f.name} is removed.`, 'good'); } catch (x) { b.disabled = false; sure.hidden = true; acts.hidden = false; warn.textContent = x.message; } } }));
    const stage = f.video ? el('video', { src, controls: true, playsinline: true, preload: 'metadata', poster: f.thumb && `/api/admin/social?thumb=${f.id}`, onerror: () => { if (open === d) warn.textContent = 'This browser cannot play this video. You can download it.'; } }) : el('img', { src, alt: f.name });
    const d = dialog('lb-look', f.name, el('div', { class: 'lb-stage', style: `--r:${ratio(f)}` }, stage), el('div', { class: 'lb-side' }, el('h3', { text: f.name }), el('p', { text: [f.width ? `${shape(f) ? `${shape(f)}, ` : ''}${f.width} × ${f.height}` : '', f.seconds ? clock(f.seconds) : '', weight(f.size)].filter(Boolean).join(' · ') }), el('p', { text: `Stored ${day.format(f.created)} by ${f.member}` }), warn, acts, sure));
  }

  // ── From "Write a post": choose stored files ──
  document.querySelector('[data-library-pick]').addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true; const ok = await load(); b.disabled = false; if (!ok) { pages.open('social/assets'); return; }
    const room = C.planner.room(), on = new Set(), grid = el('ol', { class: 'lb-grid' }), go = el('button', { type: 'button', class: 'ops-button ops-button--main' }), hint = el('p', { class: 'lb-note', role: 'status' }), search = el('input', { type: 'search', placeholder: 'Find by name', 'aria-label': 'Find by name', autocomplete: 'off', oninput: () => fill() });
    const count = () => { go.disabled = !on.size; go.textContent = on.size > 1 ? `Add ${on.size} to the post` : 'Add to the post'; };
    const fill = () => { const list = files.files.filter(f => match(f, search.value, '')); grid.replaceChildren(...(list.length ? list.map(f => tile(f, x => { const t = x.currentTarget; hint.textContent = ''; if (on.has(f.id)) on.delete(f.id); else if (on.size >= room) { hint.textContent = room ? `This post has room for ${room} more.` : 'This post already has ten files.'; return; } else on.add(f.id); t.setAttribute('aria-pressed', String(on.has(f.id))); count(); }, { 'aria-pressed': String(on.has(f.id)), disabled: !f.post, title: f.post ? null : 'Too large, or not a kind a post can take' })) : [el('li', { class: 'ops-empty', text: files.files.length ? 'Nothing with this name.' : 'Nothing stored yet. Add files under Assets first.' })])); };
    go.addEventListener('click', () => use([...on].map(id => files.files.find(f => f.id === id)).filter(Boolean))); fill(); count();
    const d = dialog('lb-choose', 'Choose from your Assets', el('header', {}, el('h3', { text: 'Choose from your Assets' }), search), grid, hint, el('footer', {}, go, el('button', { type: 'button', class: 'ops-button', text: 'Close', autofocus: true, onclick: () => d.close() })));
  });

  document.addEventListener('cerevik:page', e => { open?.close(); if (e.detail.page === 'social' && e.detail.part === 'assets' && pages.may('social')) load(); });
  new MutationObserver(() => { if (ops.dataset.state !== 'open') open?.close(); }).observe(ops, { attributes: true, attributeFilter: ['data-state'] });
})();
