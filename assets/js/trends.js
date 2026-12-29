/* Trends, on the page of the team (/trends) and in the panel (/admin). Names of trends and reports are always written as text, never as HTML. */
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
  const KIND = { play: 'Memes and challenges', art: 'Art, photo and design', stars: 'Music, film and stars', games: 'Games', life: 'Lifestyle', tech: 'Internet and AI' };
  const NETWORK = { bluesky: 'Bluesky', mastodon: 'Mastodon' }, FIRST = 8;
  const short = new Intl.NumberFormat('en-US', { notation: 'compact' }), exact = new Intl.NumberFormat('en-US');
  let state = null, kind = 'all', wide = false, timer = 0, looks = 0;

  /** Redraws a list only when it changed, so the keyboard focus stays where it is. */
  const drawn = new WeakMap();
  const fill = (list, key, make) => { if (drawn.get(list) === key) return; drawn.set(list, key); list.replaceChildren(...make()); };
  /** People a day over the last week, the oldest day first. */
  function week(t) {
    const most = Math.max(...t.week); if (t.week.length < 3 || !most) return null;
    return el('span', { class: 'ops-trend__week', role: 'img', title: 'People a day, last 7 days', 'aria-label': `People a day, the oldest day first: ${t.week.join(', ')}` }, t.week.map(n => { const bar = el('i'); bar.style.height = `${Math.max(8, Math.round(n / most * 100))}%`; return bar; }));
  }
  const row = t => el('li', {},
    el('b', { class: 'ops-trend__rank', text: t.rank }),
    el('div', { class: 'ops-trend__what' },
      el('p', {}, out(t.link, { class: 'ops-trend__title', text: t.title }), t.hot && el('span', { class: 'ops-trend__hot', text: 'Hot' })),
      t.about && el('p', { class: 'ops-trend__about', text: t.about }),
      el('p', { class: 'ops-small', text: [KIND[t.kind], t.started && `started ${ago(t.started)}`, t.people && `${exact.format(t.people)} people`].filter(Boolean).join(', ') })),
    week(t),
    el('p', { class: 'ops-trend__posts', title: `${exact.format(t.posts)} posts` }, el('b', { text: short.format(t.posts) }), t.posts === 1 ? ' post' : ' posts'),
    !owner && el('button', { type: 'button', class: 'ops-link', 'aria-label': `Report to Alvin: ${t.title}`, text: 'Report', onclick: () => suggest(t) }));
  function moving() {
    const nets = $$('[data-trend-net]').map(part => ({ part, id: part.dataset.trendNet, rows: state.trends.filter(t => t.place === part.dataset.trendNet).map((t, i) => ({ ...t, rank: i + 1 })) }));
    const count = Object.keys(KIND).map(k => [k, state.trends.filter(t => t.kind === k).length]).filter(([, n]) => n); if (!count.some(([k]) => k === kind)) kind = 'all';
    const chips = $('[data-trend-kinds]'), waiting = state.more || state.left.waiting > 0; chips.hidden = count.length < 2;
    fill(chips, JSON.stringify([count, kind]), () => [['all', state.trends.length], ...count].map(([k, n]) => el('button', { type: 'button', 'data-kind': k, 'aria-pressed': String(k === kind), onclick: () => { kind = k; wide = false; moving(); $$('button', chips).find(b => b.dataset.kind === k)?.focus(); } }, KIND[k] || 'All', el('i', { text: n }))));
    let more = 0;
    for (const { part, id, rows } of nets) {
      const fits = rows.filter(t => kind === 'all' || t.kind === kind), shown = wide ? fits : fits.slice(0, FIRST); more += Math.max(0, fits.length - FIRST);
      const empty = rows.length ? 'Nothing in this subject right now.' : state.more ? `Asking ${NETWORK[id]}…` : waiting ? `The names from ${NETWORK[id]} are being sorted. They appear here by themselves.` : `Nothing from ${NETWORK[id]} right now. It is asked again every hour.`;
      fill($('ol', part), JSON.stringify([shown, shown.map(t => t.started && ago(t.started)), empty]), () => shown.length ? shown.map(row) : [el('li', { class: 'ops-empty', text: empty })]);
    }
    const all = $('[data-trend-all]'), left = state.left.news; all.hidden = !more; all.textContent = wide ? 'Show less' : `Show ${more} more`;
    $('[data-trend-checked]').textContent = [state.checked && `Checked ${ago(state.checked)}.`, left && `${left} ${left === 1 ? 'name was' : 'names were'} left out as news, an event or unclear.`].filter(Boolean).join(' ');
  }
  function suggest(t) {
    const form = $('[data-trend-form]'); form.elements.title.value = t.title.slice(0, 140); form.elements.link.value = t.link; say('');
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
      state = await ask(); moving(); reports(); if (owner) access(); else { page.dataset.state = 'open'; $('[data-trend-gate]', page).hidden = true; $('[data-trend-room]', page).hidden = false; }
      // The networks are asked while the page is open. Look again soon until both have answered and every name is sorted, then every five minutes.
      timer = setTimeout(load, (state.more || state.left.waiting) && ++looks < 9 ? 8000 : 300000);
    } catch (e) { if (!owner && e.status === 401) gate(e.open === false ? 'This page is not open yet. Ask Alvin for the password.' : state ? 'Please sign in again.' : ''); else { if (!owner && !state) gate(e.message); else say(e.message, 'bad'); timer = setTimeout(load, 300000); } }
  }
  $('[data-trend-all]').addEventListener('click', () => { wide = !wide; moving(); });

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
