/* The "Instagram" part of the panel: write a post, let the AI suggest the words, and plan the day and time.
   Pictures are made ready for Instagram in this browser, before they are sent. */
(() => {
  'use strict';
  const box = document.querySelector('[data-post]'); if (!box) return;
  const $ = (s, c = box) => c.querySelector(s), $$ = (s, c = box) => [...c.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat().filter(Boolean)); return n; };
  const ask = async (data, path = '') => { const r = await fetch(`/api/admin/social${path}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }), result = await r.json().catch(() => ({})); if (!r.ok) throw new Error(r.status === 401 ? 'Your session ended. Please sign in again.' : result.error || 'Please try again.'); return result; };
  const say = (text, tone = '') => { const line = $('[data-post-say]'); line.textContent = text; line.dataset.tone = tone; };
  /** About the connection: beside the key, where the eye is, and below as well, for when that box closes. */
  const tell = (text, tone = '') => { const line = $('[data-post-link-say]'); line.textContent = text; line.dataset.tone = tone; say(text, tone); };
  const form = $('[data-post-form]'), field = name => form.elements[name];

  // ── Time: everything is planned in Philippine time (UTC+8, no summer time) ──
  const HOUR = 3600000, DAY = 24 * HOUR, HOME = 8 * HOUR, pad = n => String(n).padStart(2, '0');
  const dayOf = ts => new Date(ts + HOME).toISOString().slice(0, 10), timeOf = ts => new Date(ts + HOME).toISOString().slice(11, 16), toTime = (day, time) => /^\d{4}-\d\d-\d\d$/.test(day) && /^\d\d:\d\d/.test(time) ? Date.parse(`${day}T${time.slice(0, 5)}:00+08:00`) : 0;
  const words = (options, zone = 'Asia/Manila') => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: zone, ...options }); return ts => f.format(ts); };
  const dayName = words({ weekday: 'short', day: 'numeric', month: 'short' }), monthName = words({ month: 'long', year: 'numeric' }), hour = words({ hour: '2-digit', minute: '2-digit' }), dubai = words({ weekday: 'short', hour: '2-digit', minute: '2-digit' }, 'Asia/Dubai');

  let state = null, media = [], editing = '', month = dayOf(Date.now()).slice(0, 7), busy = 0, seen = '';

  // ── Pictures and videos ──
  const LOW = 4 / 5, HIGH = 1.91;
  const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  const jpeg = (canvas, quality) => new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error('This picture could not be read.')), 'image/jpeg', quality));
  function small(source, w, h) { const c = canvasOf(150, Math.min(188, Math.max(80, 150 * h / w))), k = Math.max(c.width / w, c.height / h), x = c.getContext('2d'); x.drawImage(source, (c.width - w * k) / 2, (c.height - h * k) / 2, w * k, h * k); return c.toDataURL('image/jpeg', .66); }
  /** Instagram takes 4:5 to 1.91:1, and every picture of a set has the shape of the first. Nothing is cut off: a picture that does not fit rests on a soft copy of itself. */
  async function picture(file, shape) {
    const image = await createImageBitmap(file).catch(() => { throw new Error(`${file.name} could not be opened. Please use JPG, PNG or WebP.`); });
    const own = image.width / image.height, ratio = shape || Math.min(HIGH, Math.max(LOW, own)), fits = Math.abs(own - ratio) < .012, width = Math.max(320, Math.min(1440, fits ? image.width : Math.max(image.width, image.height * ratio))), c = canvasOf(width, width / ratio), x = c.getContext('2d');
    x.fillStyle = '#010F0B'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    if (!fits) { const k = Math.max(c.width / image.width, c.height / image.height) * 1.12; x.filter = `blur(${Math.round(width / 28)}px) brightness(.72)`; x.drawImage(image, (c.width - image.width * k) / 2, (c.height - image.height * k) / 2, image.width * k, image.height * k); x.filter = 'none'; }
    const k = fits ? Math.max(c.width / image.width, c.height / image.height) : Math.min(c.width / image.width, c.height / image.height); x.drawImage(image, (c.width - image.width * k) / 2, (c.height - image.height * k) / 2, image.width * k, image.height * k); image.close();
    return { type: 'image', blob: await jpeg(c, .92), thumb: small(c, c.width, c.height), ratio, padded: !fits };
  }
  function video(file) {
    return new Promise((ok, no) => {
      const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' }), url = URL.createObjectURL(file), fail = text => { clearTimeout(timer); URL.revokeObjectURL(url); no(new Error(text)); }, timer = setTimeout(() => finish(''), 12000);
      const finish = thumb => { clearTimeout(timer); ok({ type: 'video', blob: file, thumb, ratio: v.videoWidth ? v.videoWidth / v.videoHeight : 9 / 16, url }); };
      v.onerror = () => fail(`${file.name} could not be opened. Please export it as MP4.`);
      v.onloadedmetadata = () => { if (v.duration < 3) return fail('A video needs at least 3 seconds.'); if (v.duration > 900) return fail('Instagram takes videos up to 15 minutes.'); v.currentTime = Math.min(1, v.duration / 3); };
      v.onseeked = () => { try { finish(small(v, v.videoWidth, v.videoHeight)); } catch { finish(''); } };
      v.src = url;
    });
  }
  function send(item) {
    return new Promise((ok, no) => {
      const x = new XMLHttpRequest(); x.open('POST', `/api/admin/social/file?type=${item.type}&size=${item.blob.size}`); x.setRequestHeader('Content-Type', item.type === 'video' ? 'video/mp4' : 'image/jpeg');
      x.upload.onprogress = e => { item.part = e.loaded / e.total; const bar = $(`[data-file="${item.key}"] i`); if (bar) bar.style.setProperty('--v', item.part); };
      x.onload = () => { let r = {}; try { r = JSON.parse(x.responseText); } catch { /* not our answer */ } x.status === 200 && r.id ? ok(r.id) : no(new Error(r.error || 'The file did not arrive. Please try again.')); };
      x.onerror = () => no(new Error('The file did not arrive. Please check your connection.')); x.send(item.blob);
    });
  }
  async function add(files) {
    for (const file of files) {
      if (media.length >= 10) { say('Instagram takes ten pictures or videos in one post.', 'bad'); break; }
      const moving = file.type.startsWith('video/') || /\.(mp4|mov|m4v)$/i.test(file.name);
      if (!moving && !file.type.startsWith('image/')) { say(`${file.name} is not a picture or a video.`, 'bad'); continue; }
      if (moving && file.size > 95 * 1048576) { say(`${file.name} is over 95 MB. Please export it a little smaller.`, 'bad'); continue; }
      busy++; say('Getting the file ready…'); buttons(); let item;
      try {
        const first = media[0]; item = moving ? await video(file) : await picture(file, first ? Math.min(HIGH, Math.max(LOW, first.ratio)) : 0); item.key = Math.random().toString(36).slice(2); item.url ||= URL.createObjectURL(item.blob); media.push(item); draw();
        item.id = await send(item); say(item.padded ? 'Ready. The shape did not fit Instagram, so the whole picture rests on a soft copy of itself.' : 'Ready.', 'good');
      } catch (e) { media = media.filter(m => m !== item); say(e.message, 'bad'); }
      busy--; draw();
    }
  }
  const drop = $('[data-post-drop]'), pick = $('[data-post-files]');
  pick.addEventListener('change', () => { add([...pick.files]); pick.value = ''; });
  for (const name of ['dragenter', 'dragover']) drop.addEventListener(name, e => { e.preventDefault(); drop.classList.add('is-over'); });
  for (const name of ['dragleave', 'drop']) drop.addEventListener(name, e => { e.preventDefault(); drop.classList.remove('is-over'); });
  drop.addEventListener('drop', e => add([...e.dataTransfer.files]));

  // ── The post as it will look ──
  const caption = () => ['hook', 'body', 'cta', 'tags'].map(n => field(n).value.trim()).filter(Boolean).join('\n\n');
  const address = m => m.url || `/media/post/${m.id}.${m.type === 'video' ? 'mp4' : 'jpg'}`;
  let shown = 0;
  function draw() {
    const due = toTime(field('day').value, field('time').value), text = caption(), tags = (text.match(/#[\p{L}\p{N}_]+/gu) || []).length;
    $('[data-post-media]').replaceChildren(...media.map(m => el('li', { 'data-file': m.key || m.id }, m.thumb ? el('img', { src: m.thumb, alt: '' }) : m.type === 'image' ? el('img', { src: address(m), alt: '' }) : el('span', { text: 'Video' }), !m.id && el('i', {}), el('button', { type: 'button', 'aria-label': 'Remove this file', text: '×', onclick: () => { media = media.filter(x => x !== m); shown = 0; draw(); } }))));
    drop.classList.toggle('has-files', media.length > 0);
    $('[data-post-count]').textContent = `${text.length.toLocaleString('en')} of 2,200 characters${tags ? ` · ${tags} ${tags === 1 ? 'hashtag' : 'hashtags'}${tags > 5 ? ', Instagram may count only 5' : ''}` : ''}`; $('[data-post-count]').dataset.tone = text.length > 2200 || tags > 5 ? 'bad' : '';
    $('[data-post-when]').textContent = due ? `${dayName(due)}, ${hour(due)} in the Philippines · ${dubai(due)} in Dubai` : 'Choose a day and a time.';
    shown = Math.min(shown, Math.max(0, media.length - 1)); const m = media[shown], stage = $('[data-post-stage]'), now = m ? `${address(m)}` : '';
    if (stage.dataset.now !== now) { stage.dataset.now = now; stage.replaceChildren(!m ? el('p', { text: 'Your picture or video' }) : m.type === 'video' ? el('video', { src: now, controls: true, muted: true, playsinline: true, preload: 'metadata' }) : el('img', { src: now, alt: 'The picture of this post' })); }
    stage.style.aspectRatio = m?.ratio ? String(m.ratio) : '4 / 5';
    const dots = $('[data-post-dots]'); dots.hidden = media.length < 2; dots.replaceChildren(...media.map((x, i) => el('button', { type: 'button', 'aria-label': `Show file ${i + 1}`, 'aria-pressed': String(i === shown), onclick: () => { shown = i; draw(); } })));
    const name = state?.account?.username || 'your account'; $('[data-post-name]').textContent = name;
    $('[data-post-caption]').replaceChildren(...(text ? [el('b', { text: name }), ` ${text}`] : [el('span', { text: 'Your words appear here.' })]));
    buttons();
  }
  function buttons() { const still = busy > 0 || media.some(m => !m.id); $$('[data-post-as]').forEach(b => { b.disabled = still || b.dataset.wait === '1'; }); $('[data-post-new]').hidden = !editing && !media.length && !caption() && !field('topic').value; $('[data-post-mode]').textContent = editing ? 'Change this post' : 'New post'; }
  form.addEventListener('input', draw); form.addEventListener('submit', e => e.preventDefault());

  // ── The words ──
  $('[data-post-suggest]').addEventListener('click', async event => {
    const b = event.currentTarget, topic = field('topic').value.trim(); if (topic.length < 4) { say('Tell the AI in a few words what this post is about.', 'bad'); field('topic').focus(); return; }
    b.disabled = true; say('Thinking of a hook…');
    try { const { idea, left } = await ask({ action: 'suggest', topic, before: seen }); seen = idea.hook; for (const n of ['hook', 'body', 'cta', 'tags']) { field(n).value = idea[n]; grow(field(n)); } state.left = left; render(false); draw(); say('Change anything you like. Press it again for another idea.', 'good'); }
    catch (e) { say(e.message, 'bad'); } finally { b.disabled = false; }
  });
  const grow = n => { if (n.tagName !== 'TEXTAREA') return; n.style.height = 'auto'; n.style.height = `${Math.min(340, n.scrollHeight + 2)}px`; };
  form.addEventListener('input', e => grow(e.target));

  // ── Save, plan, post ──
  function empty() { editing = ''; media = []; seen = ''; shown = 0; form.reset(); $$('textarea', form).forEach(n => { n.style.height = ''; }); const soon = Date.now() + DAY; field('day').value = dayOf(soon); field('time').value = '19:00'; draw(); }
  function open(p) {
    editing = p.id; media = p.media.map((m, i) => ({ ...m, thumb: i ? '' : p.thumb })); shown = 0; seen = p.hook; field('topic').value = '';
    for (const n of ['hook', 'body', 'cta', 'tags']) { field(n).value = p[n]; grow(field(n)); } field('ai').checked = p.ai;
    if (p.due) { field('day').value = dayOf(p.due); field('time').value = timeOf(p.due); }
    draw(); say('Change what you like, then plan it again.'); form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function save(as, button) {
    if (as === 'now' && !button.dataset.sure) { button.dataset.sure = '1'; const text = button.textContent; button.textContent = 'Press again to post it now'; setTimeout(() => { delete button.dataset.sure; button.textContent = text; }, 5000); return; }
    const due = toTime(field('day').value, field('time').value);
    $$('[data-post-as]').forEach(b => { b.dataset.wait = '1'; }); buttons(); say(as === 'now' ? 'Sending it to Instagram…' : 'Saving…');
    try {
      await ask({ action: 'save', as, id: editing || undefined, due, hook: field('hook').value, body: field('body').value, cta: field('cta').value, tags: field('tags').value, ai: field('ai').checked, media: media.map(m => m.id), thumb: media[0]?.thumb || '' });
      if (due && as !== 'now') month = dayOf(due).slice(0, 7);
      say(as === 'now' ? 'On its way. A picture takes some seconds, a video some minutes.' : as === 'draft' ? 'Saved as a draft. It does not go out until you plan it.' : `Planned for ${dayName(due)}, ${hour(due)}.`, 'good'); empty(); await load();
    } catch (e) { say(e.message, 'bad'); } finally { $$('[data-post-as]').forEach(b => { delete b.dataset.wait; }); buttons(); }
  }
  $$('[data-post-as]').forEach(b => b.addEventListener('click', () => save(b.dataset.postAs, b)));
  $('[data-post-new]').addEventListener('click', () => { empty(); say(''); });

  // ── The planner ──
  const STATES = { draft: 'Draft', scheduled: 'Planned', working: 'On its way', published: 'Posted', failed: 'Did not go out', missed: 'Missed its time' };
  const at = p => p.state === 'published' ? p.published : p.due;
  function planner() {
    const [y, m] = month.split('-').map(Number), first = Date.UTC(y, m - 1, 1), start = first - ((new Date(first).getUTCDay() + 6) % 7) * DAY, weeks = Math.ceil((new Date(Date.UTC(y, m, 0)).getUTCDate() + (first - start) / DAY) / 7), today = dayOf(Date.now()), chosen = field('day').value;
    $('[data-post-month]').textContent = monthName(first);
    $('[data-post-days]').replaceChildren(...Array.from({ length: weeks * 7 }, (_, i) => {
      const day = new Date(start + i * DAY).toISOString().slice(0, 10), posts = state.posts.filter(p => at(p) && dayOf(at(p)) === day).sort((a, b) => at(a) - at(b));
      return el('li', { class: `${day.slice(0, 7) === month ? '' : 'is-other '}${day === today ? 'is-today ' : ''}${day === chosen ? 'is-chosen' : ''}` },
        el('button', { type: 'button', class: 'ops-post__day', 'aria-label': `Plan for ${dayName(Date.parse(`${day}T04:00:00Z`))}`, disabled: day < today, onclick: () => { field('day').value = day; draw(); planner(); } }, el('span', { text: String(Number(day.slice(8))) })),
        posts.slice(0, 3).map(p => el('button', { type: 'button', class: 'ops-post__chip', 'data-state': p.state, title: `${STATES[p.state]}: ${p.hook || p.body}`, 'aria-label': `${STATES[p.state]}, ${hour(at(p))}: ${(p.hook || p.body || 'post').slice(0, 60)}`, onclick: () => ['published', 'working'].includes(p.state) ? $(`[data-id="${p.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) : open(p) }, p.thumb && el('img', { src: p.thumb, alt: '' }), el('time', { text: hour(at(p)) }))), posts.length > 3 && el('small', { text: `+${posts.length - 3}` }));
    }));
  }
  function listed() {
    const rank = { failed: 0, missed: 0, working: 1, scheduled: 2, draft: 3, published: 4 }, posts = [...state.posts].sort((a, b) => rank[a.state] - rank[b.state] || (a.state === 'published' ? at(b) - at(a) : (at(a) || Infinity) - (at(b) || Infinity))).slice(0, 40);
    $('[data-post-list]').replaceChildren(...(posts.length ? posts.map(p => el('li', { 'data-id': p.id, 'data-state': p.state }, p.thumb ? el('img', { src: p.thumb, alt: '' }) : el('span', { class: 'ops-post__none' }), el('div', {}, el('b', { text: (p.hook || p.body || 'No words yet').split('\n')[0].slice(0, 90) }), el('small', {}, el('em', { text: STATES[p.state] }), at(p) ? ` · ${dayName(at(p))}, ${hour(at(p))}` : ''), p.error && el('p', { text: p.error })),
      el('span', { class: 'ops-post__acts' }, p.link && el('a', { class: 'ops-link', href: p.link, target: '_blank', rel: 'noopener noreferrer', text: 'Open' }), !['published', 'working'].includes(p.state) && el('button', { type: 'button', class: 'ops-link', text: 'Change', onclick: () => open(p) }), p.state !== 'working' && el('button', { type: 'button', class: 'ops-link', text: p.state === 'published' ? 'Hide' : 'Remove', onclick: e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Sure?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = p.state === 'published' ? 'Hide' : 'Remove'; } }, 4000); return; } ask({ action: 'remove', id: p.id }).then(() => { if (editing === p.id) empty(); say(p.state === 'published' ? 'Hidden here. It stays on Instagram.' : 'Removed. It will not go out.'); return load(); }).catch(x => say(x.message, 'bad')); } })))) : [el('li', { class: 'ops-empty', text: 'Nothing planned yet. Your first post appears here and in the calendar.' })]));
  }
  for (const b of $$('[data-post-step]')) b.addEventListener('click', () => { const [y, m] = month.split('-').map(Number); month = new Date(Date.UTC(y, m - 1 + Number(b.dataset.postStep), 1)).toISOString().slice(0, 7); planner(); });

  function render(all = true) {
    const a = state.account, link = $('[data-post-link]');
    box.dataset.linked = String(Boolean(a && !a.broken)); link.hidden = Boolean(a && !a.broken); $('[data-post-off]').hidden = !a;
    const chip = document.querySelector('[data-post-account]'); chip.textContent = a ? a.broken ? 'Connect again' : `@${a.username}` : 'Not connected yet'; chip.dataset.tone = a && !a.broken ? 'good' : 'wait';
    $('[data-post-link-title]').textContent = a?.broken ? 'Instagram asks you to connect again' : 'Instagram is not connected yet';
    if (!rekey) { $('[data-post-key]').hidden = state.key; $('[data-post-join]').hidden = !state.key; }
    $('[data-post-clock]').hidden = state.clock;
    $('[data-post-left]').textContent = state.ai ? `${state.left} free ${state.left === 1 ? 'idea' : 'ideas'} left today` : 'The AI is not switched on yet. Write the words yourself.'; $('[data-post-suggest]').hidden = !state.ai;
    if (all) { planner(); listed(); }
  }
  let watch = 0, rekey = false;
  async function load() { try { state = await ask(); render(); draw(); clearTimeout(watch); if (state.posts.some(p => p.state === 'working' || p.state === 'scheduled' && p.due - Date.now() < 60000)) watch = setTimeout(load, 7000); } catch (e) { say(e.message, 'bad'); } }

  $('[data-post-key]').addEventListener('submit', async event => { event.preventDefault(); const input = $('input', event.currentTarget), b = $('button', event.currentTarget); b.disabled = true; b.textContent = 'Saving…'; tell('Checking the key with Composio. This can take a moment.'); try { await ask({ action: 'key', key: input.value }); input.value = ''; rekey = false; await load(); if (!await joined()) tell('The key is saved. Now press Connect Instagram.', 'good'); } catch (e) { tell(e.message, 'bad'); } finally { b.disabled = false; b.textContent = 'Save'; } });
  $('[data-post-rekey]').addEventListener('click', () => { rekey = true; $('[data-post-key]').hidden = false; $('[data-post-join]').hidden = true; $('#ops-post-key').focus(); });
  $('[data-post-connect]').addEventListener('click', async event => { const b = event.currentTarget; b.disabled = true; tell('Opening the Instagram login…'); const tab = window.open('', '_blank'); if (tab) tab.opener = null; try { const r = await ask({ action: 'link' }); if (!r.tab || !tab) { tab?.close(); location.assign(r.url); return; } tab.location.replace(r.url); tell('Log in and press Allow in the new tab. This page notices it by itself.'); for (let i = 0; i < 90 && !state.account; i++) { await new Promise(done => setTimeout(done, 5000)); if (await joined()) break; } } catch (e) { tab?.close(); tell(e.message, 'bad'); await load(); } finally { b.disabled = false; } });
  /** Is it connected by now? Says nothing when it is not, except for a reason that waiting does not solve. */
  async function joined() { try { const r = await ask({ action: 'finish' }); await load(); tell(`Connected to @${r.username}. Nothing was posted.`, 'good'); return true; } catch (e) { if (!/not connected yet/.test(e.message)) { tell(e.message, 'bad'); return true; } return false; } }
  /** Back from Instagram: the address says so, and the server looks at what came of it. */
  async function back() { const here = new URL(location.href); if (!here.searchParams.has('instagram')) { if (state?.key && !state.account) await joined(); return false; } history.replaceState(null, '', '/admin#instagram'); if (!state?.waiting) return true; tell('Asking Instagram…'); try { const r = await ask({ action: 'finish' }); await load(); tell(`Connected to @${r.username}. Nothing was posted.`, 'good'); } catch (e) { tell(e.message, 'bad'); } return true; }
  $('[data-post-off]').addEventListener('click', async event => { const b = event.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Press again to disconnect'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Disconnect Instagram'; }, 5000); return; } try { await ask({ action: 'disconnect' }); say('Instagram is disconnected. Planned posts stay here but cannot go out.'); await load(); } catch (e) { say(e.message, 'bad'); } });
  empty(); let opened = false;
  document.addEventListener('cerevik:panel', () => { if (opened) { load(); return; } opened = true; load().then(back).then(() => { if (location.hash === '#instagram') setTimeout(() => box.closest('section').scrollIntoView({ behavior: 'smooth' }), 900); }); setInterval(() => { if (!document.hidden) load(); }, 60000); });
})();
