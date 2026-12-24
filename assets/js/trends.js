/* Trends, on the page of the team (/trends) and in the panel (/admin). Headlines and reports are always written as text, never as HTML. */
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
  const TOPIC = { social: 'Social media', design: 'Design', ai: 'AI creative' };
  // The server checks every address too. Here nothing but a web address ever becomes a link.
  const out = (href, props, ...kids) => /^https?:\/\//i.test(href) ? el('a', { ...props, href, target: '_blank', rel: 'noopener noreferrer nofollow' }, ...kids) : el('span', props, ...kids);

  let state = null, topic = 'all', timer = 0, looks = 0;

  const PLACE = { PH: 'Philippines', AE: 'UAE', SG: 'Singapore', AU: 'Australia', NZ: 'New Zealand', CA: 'Canada', US: 'USA' };
  let place = 'all', wide = false, subject = '';
  const number = new Intl.NumberFormat('en-US', { notation: 'compact' });
  const plain = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  /** The picture, or a quiet tile with a letter when there is none. */
  function art(n, query) {
    const frame = el('span', { class: 'ops-trend__art', 'data-letter': (n.source || n.title).slice(0, 1).toUpperCase() });
    if (n.picture) frame.append(el('img', { src: `/api/trends/picture?${new URLSearchParams(query)}`, alt: '', loading: 'lazy', decoding: 'async', width: 320, height: 180, onerror: event => event.currentTarget.remove() }));
    return frame;
  }
  const tell = n => !owner && el('button', { type: 'button', class: 'ops-link', 'aria-label': `Report to Alvin: ${n.title}`, text: 'Report', onclick: () => suggest(n) });
  /** Redraws a list only when it changed, so pictures do not flicker and the place in the list stays. */
  const drawn = new WeakMap();
  const fill = (list, key, make) => { if (drawn.get(list) === key) return; drawn.set(list, key); list.replaceChildren(...make()); };

  function searches() {
    const all = new Map();
    for (const s of state.searches || []) {
      const key = plain(s.title), seen = all.get(key); // The same search in several markets is one card.
      if (!seen) all.set(key, { ...s, places: [s.geo], each: { [s.geo]: s.volume } }); else { seen.places.push(s.geo); seen.each[s.geo] = s.volume; if (!seen.picture && s.picture) Object.assign(seen, { id: s.id, picture: s.picture }); }
    }
    const rows = [...all.values()].filter(s => place === 'all' || s.places.includes(place)).map(s => ({ ...s, volume: place === 'all' ? Object.values(s.each).reduce((a, b) => a + b, 0) : s.each[place] })).sort((a, b) => b.volume - a.volume || b.started - a.started);
    const shown = rows.slice(0, wide ? 40 : 10), more = $('[data-trend-all]');
    $$('[data-trend-place]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.trendPlace === place)));
    more.hidden = rows.length <= 10; more.textContent = wide ? 'Show less' : `Show all ${rows.length}`;
    fill($('[data-trend-searches]'), JSON.stringify([place, shown.map(s => [s.id, s.volume, s.picture, s.places, ago(s.started)]), state.more]), () => shown.length ? shown.map((s, i) => el('li', {},
      out(s.link, { class: 'ops-trend__card' }, art(s, { search: s.id }), el('b', { class: 'ops-trend__rank', text: i + 1 }), s.volume > 0 && el('span', { class: 'ops-trend__hot', text: `${number.format(s.volume)}+ searches` }),
        el('strong', { class: 'ops-trend__title', text: s.title }), s.headline && el('span', { class: 'ops-trend__why', text: s.headline })),
      el('p', { class: 'ops-small', text: `${place === 'all' ? `${s.places.length > 3 ? `${s.places.length} markets` : s.places.map(p => PLACE[p]).join(', ')}, ` : ''}started ${ago(s.started)}` }), tell({ title: s.title, url: s.link })))
      : [el('li', { class: 'ops-empty', text: state.more ? 'Fetching what people search for…' : 'Nothing here right now. It is checked again every hour.' })]);
  }

  // Names worth following. The number says how many headlines of the last seven days are about each.
  const NAMES = ['Instagram', 'TikTok', 'YouTube', 'Facebook', 'WhatsApp', 'Threads', 'LinkedIn', 'Pinterest', 'Snapchat', 'Reddit', 'Meta', 'Reels', 'Influencers', 'Creators', 'Canva', 'Figma', 'Adobe', 'Photoshop', 'Midjourney', 'Runway', 'Sora', 'Veo', 'OpenAI', 'ChatGPT', 'Gemini', 'Claude', 'Muse', 'AI video', 'AI film', 'AI ads', 'Branding', 'Logo', 'Packaging'];
  const about = (n, name) => new RegExp(`\\b${name.replace(/s$/, '')}s?\\b`, 'i').test(n.title);
  const COMMON = new Set('about after again against also amid and are been before being but can could does for from get gets has have how into its just like more most new not now off our out over says than that the their them they this through too top under until use using was what when where which while who why will with you your'.split(' '));
  /** The same story on several websites becomes one card that counts them: that is what makes news a trend. */
  function stories(rows) {
    const found = [];
    for (const n of rows) {
      const words = new Set(plain(n.title).split(' ').filter(w => w.length > 2 && !COMMON.has(w)));
      const same = found.find(f => { if (Math.abs(f.published - n.published) > 5 * 86400000) return false; let shared = 0; for (const w of words) if (f.words.has(w)) shared++; return shared >= 3 && shared / Math.min(words.size, f.words.size) >= 0.6; });
      if (!same) found.push({ ...n, words, sites: new Set([n.source]) }); else { same.sites.add(n.source); if (!same.picture && n.picture) Object.assign(same, { picture: n.picture, shot: n.url }); }
    }
    return found;
  }
  function headlines() {
    // News about a design tool that is really about its AI belongs to both groups.
    const inTopic = state.news.filter(n => topic === 'all' || n.topic === topic || topic === 'ai' && n.topic === 'design' && /\bAI\b/.test(n.title)).sort((a, b) => b.published - a.published);
    const week = inTopic.filter(n => n.published > state.now - 7 * 86400000), talk = NAMES.map(name => [name, week.filter(n => about(n, name)).length]).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 7);
    if (!talk.some(([name]) => name === subject)) subject = '';
    const bar = $('[data-trend-talk]'); bar.hidden = !talk.length;
    fill($('.ops-chips', bar), JSON.stringify([talk, subject]), () => talk.map(([name, n]) => el('button', { type: 'button', 'aria-pressed': String(name === subject), onclick: () => { subject = name === subject ? '' : name; headlines(); $('[data-trend-news]').scrollTop = 0; $$('button', bar).find(b => b.firstChild.data === name)?.focus(); } }, name, el('i', { text: n }))));
    const recent = n => n.published > state.now - 4 * 86400000 && n.sites.size > 1 ? n.sites.size : 1;
    const rows = stories(subject ? week.filter(n => about(n, subject)) : inTopic).sort((a, b) => recent(b) - recent(a) || b.published - a.published);
    $$('[data-trend-topic]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.trendTopic === topic)));
    fill($('[data-trend-news]'), JSON.stringify([topic, subject, rows.map(n => [n.url, n.picture, n.sites.size, ago(n.published)]), state.more]), () => rows.length ? rows.map(n => el('li', {},
      out(n.url, { class: 'ops-trend__card' }, art(n, { news: n.shot || n.url }), n.sites.size > 1 && el('span', { class: 'ops-trend__hot', text: `On ${n.sites.size} websites` }), el('strong', { class: 'ops-trend__title', text: n.title })),
      el('p', { class: 'ops-small', text: `${n.source}, ${ago(n.published)}${topic === 'all' ? `, ${TOPIC[n.topic]}` : ''}` }), tell(n)))
      : [el('li', { class: 'ops-empty', text: state.more ? 'Fetching the latest headlines…' : 'No headlines here right now. They are checked again every two hours.' })]);
    $('[data-trend-checked]').textContent = state.checked ? `Checked ${ago(state.checked)}.` : '';
  }
  function suggest(n) {
    const form = $('[data-trend-form]'); form.elements.title.value = n.title.slice(0, 140); form.elements.link.value = n.url; say('');
    form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); form.elements[form.elements.name.value ? 'note' : 'name'].focus({ preventScroll: true });
  }
  const act = async data => { try { await ask(data); await load(); } catch (e) { say(e.message, 'bad'); } };
  /** The second press does it. */
  const sure = (button, words, go) => { if (button.dataset.sure) { go(); return; } const before = button.textContent; button.dataset.sure = '1'; button.textContent = words; setTimeout(() => { delete button.dataset.sure; button.textContent = before; }, 5000); };
  function reports() {
    const list = $('[data-trend-reports]'), fresh = state.reports.filter(r => r.state === 'new').length, badge = document.querySelector('[data-trends-badge]');
    if (badge) { badge.hidden = !fresh; badge.textContent = fresh; }
    list.replaceChildren(...(state.reports.length ? state.reports.map(r => el('li', { 'data-state': r.state },
      el('p', { class: 'ops-trend__who' }, el('b', { text: r.name }), el('time', { text: full.format(r.created) }), r.state === 'good' ? el('i', { text: 'Good idea' }) : owner && r.state === 'new' && el('i', { class: 'is-new', text: 'New' })),
      el('h4', { text: r.title }), r.note && el('p', { class: 'ops-trend__note', text: r.note }),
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
      state = await ask(); searches(); headlines(); reports(); if (owner) access(); else { page.dataset.state = 'open'; $('[data-trend-gate]', page).hidden = true; $('[data-trend-room]', page).hidden = false; }
      // Sources are asked while the page is open. Look again soon until all have answered, then every five minutes.
      timer = setTimeout(load, state.more && ++looks < 9 ? 8000 : 300000);
    } catch (e) { if (!owner && e.status === 401) gate(e.open === false ? 'This page is not open yet. Ask Alvin for the password.' : state ? 'Please sign in again.' : ''); else { if (!owner && !state) gate(e.message); else say(e.message, 'bad'); timer = setTimeout(load, 300000); } }
  }
  $$('[data-trend-topic]').forEach(b => b.addEventListener('click', () => { topic = b.dataset.trendTopic; subject = ''; if (state) headlines(); $('[data-trend-news]').scrollTop = 0; }));

  $$('[data-trend-place]').forEach(b => b.addEventListener('click', () => { place = b.dataset.trendPlace; wide = false; if (state) searches(); }));
  $('[data-trend-all]').addEventListener('click', () => { wide = !wide; searches(); });

  // ── The panel of the owner ──
  if (owner) {
    const form = $('[data-trend-lock]'), input = $('#trend-password'), show = $('[data-trend-show]');
    const seen = on => { input.type = on ? 'text' : 'password'; show.textContent = on ? 'Hide' : 'Show'; show.setAttribute('aria-pressed', String(on)); };
    show.addEventListener('click', () => seen(input.type === 'password'));
    form.addEventListener('submit', async event => {
      event.preventDefault(); const button = $('[type="submit"]', form); button.disabled = true;
      try { await ask({ action: 'password', password: input.value }); input.value = ''; seen(false); await load(); say('Saved. Send your team the address and this password.', 'good'); } catch (e) { say(e.message, 'bad'); } finally { button.disabled = false; }
    });
    $('[data-trend-close]').addEventListener('click', event => sure(event.currentTarget, 'Press again to close it', async () => { await act({ action: 'close' }); say('Closed. Nobody but you can open Trends now.', 'good'); }));
    $('[data-trend-copy]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(`${location.origin}/trends`); say('Address copied.', 'good'); } catch { say('Please copy the address by hand.', 'bad'); } });
    let opened = false;
    document.addEventListener('cerevik:panel', () => { looks = 0; load().then(() => { if (!opened && location.hash === '#trends') setTimeout(() => box.closest('section').scrollIntoView({ behavior: 'smooth' }), 900); opened = true; }); });
    return;
  }

  // ── The page of the team ──
  const login = $('[data-trend-login]', page), message = $('[data-trend-message]', page), door = $('[data-trend-gate]', page), room = $('[data-trend-room]', page);
  function gate(text = '') { state = null; page.dataset.state = 'gate'; door.hidden = false; room.hidden = true; message.textContent = text; login.elements.password.value = ''; }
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
