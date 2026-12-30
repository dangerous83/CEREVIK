/* Trends, on the page of the team (/trends) and in the panel (/admin): AI videos with pictures and a player, and the reports of the team.
   Titles and reports are always written as text, never as HTML. */
(() => {
  'use strict';
  const box = document.querySelector('[data-trends]'); if (!box) return;
  const owner = box.dataset.trends === 'owner', page = document.querySelector('[data-trend-page]');
  const $ = (s, c = box) => c.querySelector(s), $$ = (s, c = box) => [...c.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v); } n.append(...kids.flat().filter(Boolean)); return n; };
  async function ask(data, path = '') {
    const r = await fetch(data ? `/api/trends${path}` : `/api/trends?as=${owner ? 'owner' : 'team'}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' });
    const result = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(result.error || 'This does not work right now. Please try again.'), { status: r.status, open: result.open }); return result;
  }
  const say = (text, tone = '') => { const line = $('[data-trend-say]'); line.textContent = text; line.dataset.tone = tone; };
  const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', day: 'numeric', month: 'short' }), full = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const ago = ts => { const m = Math.max(0, Math.round((state.now - ts) / 60000)); return m < 2 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 2880 ? 'yesterday' : day.format(ts); };
  // The server checks every address too. Here nothing but a web address ever becomes a link.
  const out = (href, props, ...kids) => /^https?:\/\//i.test(href) ? el('a', { ...props, href, target: '_blank', rel: 'noopener noreferrer nofollow' }, ...kids) : el('span', props, ...kids);

  // The same names as KINDS in server/trends.mjs.
  const KIND = { film: 'Short films', ad: 'Ads and products', animation: 'Animation', music: 'Music videos', effect: 'Effects and tricks', how: 'How it is made' };
  const SVG = 'http://www.w3.org/2000/svg', FIRST = 13, MORE = 37, ROW = 14, ONE = 3;
  const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 });
  let state = null, kind = 'all', model = 'all', wide = false, timer = 0, looks = 0;

  /** Redraws a list only when it changed, so the keyboard focus stays where it is. */
  const drawn = new WeakMap();
  const fill = (list, key, make) => { if (drawn.get(list) === key) return; drawn.set(list, key); list.replaceChildren(...make()); };
  const triangle = () => { const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M8.5 5.5v13l10-6.5z'); s.append(p); const go = el('span', { class: 'ops-trend__go' }); go.append(s); return go; };
  /** The small picture of a video, the best size first. YouTube answers a missing one with a grey picture 120 wide; then the next size is taken. */
  function thumb(id, sizes) {
    const left = [...sizes], img = el('img', { alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' }), next = () => { const size = left.shift(); if (size) img.src = `https://i.ytimg.com/vi/${id}/${size}.jpg`; else img.style.visibility = 'hidden'; };
    img.addEventListener('load', () => { if (img.naturalWidth <= 120) next(); }); img.addEventListener('error', next); next(); return img;
  }
  const LARGE = ['maxresdefault', 'hqdefault'], SMALL = ['mqdefault', 'hqdefault'], UPRIGHT = ['oar2', 'hqdefault'];
  const nameOf = id => state.models.find(m => m.id === id)?.name || '';
  const facts = v => [v.by, v.views > 0 && `${short.format(v.views)} views`, v.created && ago(v.created)].filter(Boolean).join(' · ');
  const card = (list, large) => (v, i) => el('li', {}, el('button', { type: 'button', 'aria-label': `Watch ${v.title}`, onclick: () => watch(list, i) },
    el('span', { class: 'ops-trend__pic' }, thumb(v.id, v.short ? UPRIGHT : large && !i ? LARGE : SMALL), large && el('b', { class: 'ops-trend__rank', text: i + 1 }), triangle(), el('span', { class: 'ops-trend__daily', text: `${short.format(v.daily)} a day` })),
    el('span', { class: 'ops-trend__what' }, el('b', { text: v.title }), el('small', { text: facts(v) }), !v.short && el('small', { class: 'ops-trend__tags' }, [...v.models.map(nameOf), KIND[v.kind]].filter(Boolean).slice(0, 4).map(t => el('i', { text: t }))))));

  // ── The player: it stands over the page, and nothing of YouTube is loaded before somebody presses a picture ──
  let view = null;
  function watch(list, at) {
    const v = list[at]; if (!v) return;
    if (!view) { view = el('dialog', { class: 'ops-trend__view', 'aria-label': 'Watch the video' }); view.addEventListener('close', () => view.replaceChildren()); view.addEventListener('click', event => { if (event.target === view) view.close(); }); box.append(view); }
    const step = (n, text) => list[at + n] && el('button', { type: 'button', class: 'ops-button', text, onclick: () => watch(list, at + n) });
    view.classList.toggle('is-upright', Boolean(v.short));
    view.replaceChildren(el('div', { class: 'ops-trend__stage' }, el('iframe', { src: `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0`, title: v.title, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin' })),
      el('div', { class: 'ops-trend__about' }, el('b', { text: v.title }), el('p', { class: 'ops-small', text: facts(v) }),
        el('p', { class: 'ops-trend__acts' }, step(-1, 'Previous'), step(1, 'Next'), out(`https://www.youtube.com/${v.short ? 'shorts/' : 'watch?v='}${v.id}`, { class: 'ops-button', text: 'Open on YouTube' }),
          !owner && el('button', { type: 'button', class: 'ops-button', text: 'Report to Alvin', onclick: () => { view.close(); suggest({ title: v.title, link: `https://www.youtube.com/watch?v=${v.id}` }); } }), el('button', { type: 'button', class: 'ops-button ops-button--main', text: 'Close', onclick: () => view.close() }))));
    // The keyboard starts on Close, not inside YouTube's player, where Escape would not reach this page.
    if (!view.open) view.showModal(); $('.ops-button--main', view).focus({ preventScroll: true });
  }
  /** Without a choice at most three of one channel, so that it stays mixed. */
  const mixed = list => { const from = new Map(); return list.filter(v => { const n = (from.get(v.by) || 0) + 1; from.set(v.by, n); return n <= ONE; }); };
  function moving() {
    const all = state.videos, made = all.filter(v => v.kind !== 'how'), sum = list => list.reduce((n, v) => n + v.daily, 0);
    const models = state.models.map(m => { const list = all.filter(v => v.models.includes(m.id)); return { ...m, list, daily: sum(list) }; }).filter(m => m.list.length).sort((a, b) => b.daily - a.daily).slice(0, 8);
    // Each model shows a picture of its own, also when one film was made with two of them.
    const used = new Set(); for (const m of models) { m.top = m.list.find(v => !v.short && !used.has(v.id)) || m.list[0]; used.add(m.top.id); }
    if (!models.some(m => m.id === model)) model = 'all';
    const ofModel = list => model === 'all' ? list : list.filter(v => v.models.includes(model));
    const count = Object.keys(KIND).filter(k => k !== 'how').map(k => [k, ofModel(made).filter(v => v.kind === k).length]).filter(([, n]) => n); if (!count.some(([k]) => k === kind)) kind = 'all';
    const chips = $('[data-trend-kinds]'); chips.hidden = count.length < 2;
    fill(chips, JSON.stringify([count, kind, model]), () => [['all', ofModel(made).length], ...count].map(([k, n]) => el('button', { type: 'button', 'data-kind': k, 'aria-pressed': String(k === kind), onclick: () => { kind = k; wide = false; moving(); $$('button', chips).find(b => b.dataset.kind === k)?.focus(); } }, KIND[k] || 'All', el('i', { text: n }))));
    const row = $('[data-trend-models]'); row.hidden = models.length < 2;
    fill(row, JSON.stringify([models.map(m => [m.id, m.list.length, m.daily, m.top.id]), model]), () => models.map((m, i) => el('button', { type: 'button', 'data-model': m.id, 'aria-pressed': String(m.id === model), onclick: () => { model = m.id === model ? 'all' : m.id; kind = 'all'; wide = false; moving(); $$('button', row).find(b => b.dataset.model === m.id)?.focus({ preventScroll: true }); } },
      el('span', { class: 'ops-trend__pic' }, thumb(m.top.id, SMALL)), el('span', { class: 'ops-trend__what' }, el('b', { text: `${i + 1}. ${m.name}` }), el('small', { text: `${m.list.length} ${m.list.length === 1 ? 'video' : 'videos'}` }), el('small', { text: `${short.format(m.daily)} views a day` })))));
    const chosen = kind !== 'all' || model !== 'all', pick = list => { const fits = ofModel(list).filter(v => kind === 'all' || v.kind === kind); return chosen ? fits : mixed(fits); };
    const films = pick(made.filter(v => !v.short)), shown = films.slice(0, wide ? MORE : FIRST), upright = pick(made.filter(v => v.short)).slice(0, ROW), how = kind === 'all' ? (model === 'all' ? mixed : ofModel)(all.filter(v => v.kind === 'how')).slice(0, ROW) : [];
    const draw = (name, list, large, empty) => fill($(`[data-trend-list="${name}"]`), JSON.stringify([list, list.map(v => ago(v.created)), empty]), () => list.length ? list.map(card(list, large)) : [el('li', { class: 'ops-empty', text: empty })]);
    draw('wide', shown, true, all.length ? 'Nothing of this kind right now.' : state.more ? 'Collecting the newest AI videos…' : 'No videos have arrived yet. YouTube is asked again every 20 minutes.');
    for (const [name, list] of [['short', upright], ['how', how]]) { $(`[data-trend-part="${name}"]`).hidden = !list.length; if (list.length) draw(name, list, false, ''); }
    const more = $('[data-trend-all]'), rest = Math.min(films.length, MORE) - FIRST; more.hidden = rest <= 0; more.textContent = wide ? 'Show less' : `Show ${rest} more`;
    $('[data-trend-checked]').textContent = state.checked ? `Checked ${ago(state.checked)}. The views come from YouTube.` : '';
  }
  /** The number of a YouTube video in the link of a report, so it shows its picture too. */
  function film(link) {
    try { const u = new URL(link), host = u.hostname.replace(/^(?:www|m|music)\./, ''), path = u.pathname.split('/'); const id = host === 'youtu.be' ? path[1] : host === 'youtube.com' ? u.searchParams.get('v') || (['shorts', 'embed', 'live'].includes(path[1]) ? path[2] : '') : ''; return /^[\w-]{11}$/.test(id || '') ? { id, short: path[1] === 'shorts' } : null; } catch { return null; }
  }
  function suggest(t) {
    const form = $('[data-trend-form]'); form.elements.title.value = t.title.slice(0, 140); form.elements.link.value = t.link; say('');
    form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); form.elements[form.elements.name.value ? 'note' : 'name'].focus({ preventScroll: true });
  }
  const act = async data => { try { await ask(data); await load(); } catch (e) { say(e.message, 'bad'); } };
  /** The second press does it. */
  const sure = (button, words, go) => { if (button.dataset.sure) { go(); return; } const before = button.textContent; button.dataset.sure = '1'; button.textContent = words; setTimeout(() => { delete button.dataset.sure; button.textContent = before; }, 5000); };
  const seen = r => { const v = { ...film(r.link), title: r.title, by: '', views: 0, created: 0 }; return el('button', { type: 'button', class: `ops-trend__pic${v.short ? ' is-upright' : ''}`, 'aria-label': `Watch ${r.title}`, onclick: () => watch([v], 0) }, thumb(v.id, v.short ? UPRIGHT : SMALL), triangle()); };
  function reports() {
    const list = $('[data-trend-reports]'), fresh = state.reports.filter(r => r.state === 'new').length, badge = document.querySelector('[data-trends-badge]');
    if (badge) { badge.hidden = !fresh; badge.textContent = fresh; }
    list.replaceChildren(...(state.reports.length ? state.reports.map(r => el('li', { 'data-state': r.state },
      el('p', { class: 'ops-trend__who' }, el('b', { text: r.name }), el('time', { text: full.format(r.created) }), r.state === 'good' ? el('i', { text: 'Good idea' }) : owner && r.state === 'new' && el('i', { class: 'is-new', text: 'New' })),
      film(r.link) && seen(r), el('h4', { text: r.title }), r.note && el('p', { class: 'ops-trend__note', text: r.note }),
      (r.link || owner) && el('p', { class: 'ops-trend__acts' }, r.link && out(r.link, { class: 'ops-link', text: 'Open the link', title: r.link }),
        owner && r.state !== 'good' && el('button', { type: 'button', class: 'ops-link', text: 'Good idea', onclick: () => act({ action: 'mark', id: r.id, state: 'good' }) }),
        owner && r.state === 'new' && el('button', { type: 'button', class: 'ops-link', text: 'Seen', onclick: () => act({ action: 'mark', id: r.id, state: 'seen' }) }),
        owner && el('button', { type: 'button', class: 'ops-link', text: 'Remove', onclick: event => sure(event.currentTarget, 'Press again to remove', () => act({ action: 'remove', id: r.id })) }))))
      : [el('li', { class: 'ops-empty', text: owner ? 'Nothing yet. When somebody reports a trend, you see it here and get a pop-up on the devices with alerts.' : 'Nothing yet. Be the first.' })]));
  }
  function access() {
    const l = state.lock;
    $('[data-trend-access]').textContent = l ? `Open. The password was set on ${full.format(l.since)}. Signed in now: ${l.devices} ${l.devices === 1 ? 'device' : 'devices'}.` : 'Closed. Set a password first, then send your team the address and the password.';
    $('[data-trend-lock-label]').textContent = l ? 'Set a new password' : 'Choose a password for your team'; $('[data-trend-close]').hidden = !l;
  }
  async function load() {
    clearTimeout(timer);
    try {
      state = await ask(); moving(); reports(); if (owner) access(); else { page.dataset.state = 'open'; $('[data-trend-gate]', page).hidden = true; $('[data-trend-room]', page).hidden = false; }
      // The channels are asked while the page is open, a few at a time. Look again soon until all have answered, then every five minutes.
      timer = setTimeout(load, state.more && ++looks < 9 ? 8000 : 300000);
    } catch (e) { if (!owner && e.status === 401) gate(e.open === false ? 'This page is not open yet. Ask Alvin for the password.' : state ? 'Please sign in again.' : ''); else { if (!owner && !state) gate(e.message); else say(e.message, 'bad'); timer = setTimeout(load, 300000); } }
  }
  $('[data-trend-all]').addEventListener('click', () => { wide = !wide; moving(); });

  // ── The panel of the owner ──
  if (owner) {
    const form = $('[data-trend-lock]'), input = $('#trend-password'), show = $('[data-trend-show]');
    const reveal = on => { input.type = on ? 'text' : 'password'; show.textContent = on ? 'Hide' : 'Show'; show.setAttribute('aria-pressed', String(on)); };
    show.addEventListener('click', () => reveal(input.type === 'password'));
    form.addEventListener('submit', async event => {
      event.preventDefault(); const button = $('[type="submit"]', form); button.disabled = true;
      try { await ask({ action: 'password', password: input.value }); input.value = ''; reveal(false); await load(); say('Saved. Send your team the address and this password.', 'good'); } catch (e) { say(e.message, 'bad'); } finally { button.disabled = false; }
    });
    $('[data-trend-close]').addEventListener('click', event => sure(event.currentTarget, 'Press again to close it', async () => { await act({ action: 'close' }); say('Closed. Nobody but you can open Trends now.', 'good'); }));
    $('[data-trend-copy]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(`${location.origin}/trends`); say('Address copied.', 'good'); } catch { say('Please copy the address by hand.', 'bad'); } });
    // Nothing plays on a closed page or after signing out.
    document.addEventListener('cerevik:page', () => view?.close()); const ops = document.querySelector('[data-ops]'); if (ops) new MutationObserver(() => { if (ops.dataset.state !== 'open') view?.close(); }).observe(ops, { attributes: true, attributeFilter: ['data-state'] });
    let opened = false;
    document.addEventListener('cerevik:panel', () => { looks = 0; load().then(() => { if (!opened && location.hash === '#trends') setTimeout(() => box.closest('section').scrollIntoView({ behavior: 'smooth' }), 900); opened = true; }); });
    return;
  }

  // ── The page of the team ──
  const login = $('[data-trend-login]', page), message = $('[data-trend-message]', page), door = $('[data-trend-gate]', page), room = $('[data-trend-room]', page);
  function gate(text = '') { state = null; view?.close(); page.dataset.state = 'gate'; door.hidden = false; room.hidden = true; message.textContent = text; login.elements.password.value = ''; }
  login.addEventListener('submit', async event => {
    event.preventDefault(); const button = $('.ops-gate__go', page); button.disabled = true; door.classList.remove('is-refused'); message.textContent = 'Checking…';
    try { await ask({ password: login.elements.password.value }, '/login'); login.elements.password.value = ''; message.textContent = ''; looks = 0; await load(); scrollTo(0, 0); } catch (e) { message.textContent = e.message; door.classList.add('is-refused'); login.elements.password.select(); } finally { button.disabled = false; }
  });
  $('[data-trend-out]', page).addEventListener('click', async () => { try { await ask({}, '/logout'); clearTimeout(timer); gate('Signed out.'); } catch (e) { say(e.message, 'bad'); } });
  const form = $('[data-trend-form]'), ME = 'cerevik-team-name'; try { form.elements.name.value = localStorage.getItem(ME) || ''; } catch { /* Private browsing: nothing is remembered. */ }
  form.addEventListener('submit', async event => {
    event.preventDefault(); const button = $('[type="submit"]', form), f = form.elements, who = f.name.value; button.disabled = true; say('Sending…');
    try { await ask({ action: 'report', name: who, title: f.title.value, link: f.link.value, note: f.note.value }); try { localStorage.setItem(ME, who); } catch { /* Same. */ } for (const k of ['title', 'link', 'note']) f[k].value = ''; await load(); say('Sent to Alvin. Thank you!', 'good'); }
    catch (e) { if (e.status === 401) gate('Please sign in again.'); else say(e.message, 'bad'); } finally { button.disabled = false; }
  });
  load();
})();
