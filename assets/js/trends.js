/* Trends, on the page of the team (/trends) and in the panel (/admin). Posts and reports are always written as text, never as HTML. */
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

  let state = null, topic = 'film', place = 'all', sort = 'rising', wide = false, timer = 0, looks = 0;

  const TOPIC = { film: 'AI film', funny: 'Funny ads', ads: 'AI advertising', higgsfield: 'Higgsfield', seedance: 'Seedance', design: 'Graphic design' }, PLACE = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
  const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  /** Views for each day the post is online: a young post with many views rises. */
  const speed = p => p.views / Math.max(1, (state.now - p.created) / 86400000);
  // Tags that say nothing about the subject.
  const EMPTY = /^(ai|fyp.*|foryou.*|for_?you.*|viral.*|trend(ing|s)?.*|explore.*|reels?|instagram|insta.*|tiktok.*|youtube.*|shorts|video|videos|100k|millionviews|f|xyzbca|parati|.*partner|.*creators?)$/;
  /** Redraws a list only when it changed, so covers do not flicker. */
  const drawn = new WeakMap();
  const fill = (list, key, make) => { if (drawn.get(list) === key) return; drawn.set(list, key); list.replaceChildren(...make()); };
  /** The caption without the call to comment and without hashtags. */
  const words = p => { const text = p.caption.replace(/#[^\s#]+/g, ' ').replace(/\s+/g, ' ').trim(); return text || p.caption || `Video by ${p.author}`; };

  function posts() {
    for (const [name, value] of [['topic', topic], ['place', place], ['sort', sort]]) $$(`[data-trend-${name}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(`data-trend-${name}`) === value)));
    const order = { rising: (a, b) => speed(b) - speed(a), views: (a, b) => b.views - a.views, new: (a, b) => b.created - a.created }[sort];
    const rows = state.posts.filter(p => (topic === 'all' || p.topics.includes(topic)) && (place === 'all' || p.place === place)).sort(order), shown = wide ? rows : rows.slice(0, 12), more = $('[data-trend-all]');
    more.hidden = rows.length <= 12; more.textContent = wide ? 'Show less' : `Show all ${rows.length}`;
    const score = new Map(); for (const p of rows) for (const t of new Set(p.tags.split(' '))) if (t.length > 2 && !EMPTY.test(t)) { const s = score.get(t) || { posts: 0, views: 0 }; s.posts++; s.views += p.views; score.set(t, s); }
    const tags = [...score].filter(([, s]) => s.posts > 1).sort((a, b) => b[1].posts - a[1].posts || b[1].views - a[1].views).slice(0, 10), bar = $('[data-trend-talk]'); bar.hidden = !tags.length;
    fill($('.ops-chips', bar), JSON.stringify(tags), () => tags.map(([t, s]) => el('button', { type: 'button', title: `${s.posts} posts, ${short.format(s.views)} views`, text: `#${t}`, onclick: async event => { const b = event.currentTarget; try { await navigator.clipboard.writeText(`#${t}`); b.textContent = 'Copied'; } catch { b.textContent = 'Not copied'; } setTimeout(() => { b.textContent = `#${t}`; }, 1400); } })));
    const none = !state.ready ? (owner ? 'Save your Composio key below, once. Then this list fills with posts from Instagram, TikTok and YouTube.' : 'Nothing here yet.')
      : state.more && looks < 14 ? 'Searching Instagram, TikTok and YouTube…' : state.trouble ? `The search did not work (${state.trouble}). It is tried again every hour.` : 'Nothing here right now. Choose another subject or app.';
    fill($('[data-trend-posts]'), JSON.stringify([topic, sort, shown.map(p => [p.id, p.views, p.picture]), shown.length ? '' : none]), () => shown.length ? shown.map((p, i) => el('li', {},
      out(p.url, { class: 'ops-trend__card' },
        el('span', { class: 'ops-trend__art', 'data-letter': PLACE[p.place].slice(0, 1) }, p.picture && el('img', { src: `/api/trends/picture?${new URLSearchParams({ post: p.id })}`, alt: '', loading: 'lazy', decoding: 'async', width: 320, height: 400, onerror: event => event.currentTarget.remove() }),
          el('b', { class: 'ops-trend__rank', text: i + 1 }), el('b', { class: 'ops-trend__place', text: PLACE[p.place] }), el('b', { class: 'ops-trend__views', text: `${short.format(p.views)} views` })),
        el('strong', { class: 'ops-trend__title', text: words(p) })),
      el('p', { class: 'ops-trend__speed', text: `${short.format(speed(p))} views a day` }),
      el('p', { class: 'ops-small', text: `${p.place === 'youtube' ? '' : '@'}${p.author}, ${ago(p.created)}${topic === 'all' ? `, ${p.topics.map(t => TOPIC[t]).join(', ')}` : ''}` }),
      !owner && el('button', { type: 'button', class: 'ops-link', 'aria-label': `Report to Alvin: ${words(p)}`, text: 'Report', onclick: () => suggest({ title: words(p), url: p.url }) })))
      : [el('li', { class: 'ops-empty', text: none })]);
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
  function wallet() {
    $('[data-trend-wallet]').textContent = state.ready ? 'On. New posts are searched twice a day.' : 'Off. In Composio open Settings, then Sessions & API Key, press Copy, and paste the key here.';
    $('[data-trend-key]').hidden = state.ready; $('[data-trend-stop]').hidden = !state.ready;
  }
  async function load() {
    clearTimeout(timer);
    try {
      state = await ask(); posts(); reports(); if (owner) { access(); wallet(); } else { page.dataset.state = 'open'; $('[data-trend-gate]', page).hidden = true; $('[data-trend-room]', page).hidden = false; }
      // Sources are asked while the page is open. Look again soon until all have answered, then every five minutes.
      timer = setTimeout(load, state.more && ++looks < 14 ? 8000 : 300000);
    } catch (e) { if (!owner && e.status === 401) gate(e.open === false ? 'This page is not open yet. Ask Alvin for the password.' : state ? 'Please sign in again.' : ''); else { if (!owner && !state) gate(e.message); else say(e.message, 'bad'); timer = setTimeout(load, 300000); } }
  }
  const choose = (name, go) => $$(`[data-trend-${name}]`).forEach(b => b.addEventListener('click', () => { go(b.getAttribute(`data-trend-${name}`)); wide = false; if (state) posts(); }));
  choose('topic', v => { topic = v; }); choose('place', v => { place = v; }); choose('sort', v => { sort = v; });
  $('[data-trend-all]').addEventListener('click', () => { wide = !wide; if (state) posts(); });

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
    const keyForm = $('[data-trend-key]'), told = (text, tone) => { const p = $('[data-trend-key-say]'); p.textContent = text; p.dataset.tone = tone; };
    keyForm.addEventListener('submit', async event => {
      event.preventDefault(); const field = $('#trend-key'), button = $('[type="submit"]', keyForm); button.disabled = true; told('Checking the key…', '');
      try { await ask({ action: 'key', key: field.value }); field.value = ''; looks = 0; await load(); told('Saved. The first posts appear in about a minute.', 'good'); } catch (e) { told(e.message, 'bad'); } finally { button.disabled = false; }
    });
    $('[data-trend-stop]').addEventListener('click', event => sure(event.currentTarget, 'Press again to stop', async () => { await act({ action: 'stop' }); told('Stopped. The key is deleted here and nothing is charged any more.', 'good'); }));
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
