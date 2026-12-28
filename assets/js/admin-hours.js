/* The working hours in the panel (#hours). For a member it keeps the clock running: a beat every minute while the panel is open, also behind
   another window, and a timer in every [data-hours-clock]. The report stands in every [data-hours]; the server sends the CEO everybody
   and a member only their own hours (server/hours.mjs), so both can be put on any page of the panel. */
(() => {
  'use strict';
  // The dashboard of a member keeps a place free for the timer.
  document.querySelectorAll('[data-dash-slot="time"]').forEach(slot => { const a = document.createElement('a'); a.className = 'hr-clock'; a.href = '#hours'; a.hidden = true; a.dataset.hoursClock = ''; slot.append(a); });
  const ops = document.querySelector('[data-ops]'), clocks = [...document.querySelectorAll('[data-hours-clock]')], rooms = [...document.querySelectorAll('[data-hours]')], question = document.querySelector('[data-hours-ask]'); if (!ops || !rooms.length) return;
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat(3).filter(x => x || x === 0)); return n; };
  const MINUTE = 60000, DAY = 86400000, zoned = options => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', ...options }); return ts => f.format(ts); };
  const time = zoned({ hour: '2-digit', minute: '2-digit' }), date = zoned({ weekday: 'short', day: 'numeric', month: 'short' }), noon = day => Date.parse(`${day}T04:00:00Z`), shift = (day, by) => new Date(Date.parse(`${day}T00:00:00Z`) + by * DAY).toISOString().slice(0, 10);
  const two = n => String(n).padStart(2, '0'), running = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; };
  const long = ms => { const m = Math.round(ms / MINUTE); return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${two(m % 60)}m`; };
  const isOpen = () => ops.dataset.state === 'open';

  async function ask(path, data) {
    const r = await fetch(`/api/admin/hours${path}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), keepalive: true } : { cache: 'no-store' }).catch(() => { throw new Error('No connection. Please check your internet and try again.'); }), said = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(r.status === 401 ? 'Your session ended. Please sign in again.' : said.error || 'That did not work. Please try again.'), { status: r.status }); return said;
  }

  // ── The clock of a member. `got` is when the answer came, on the clock of this device ──
  let mine = null, got = 0, sent = 0, turn = 0;
  function stop() { mine = null; clocks.forEach(c => { c.hidden = true; }); question.hidden = true; }
  async function beat(extra = { action: 'beat' }) {
    if (!isOpen()) return; const ticket = ++turn; sent = Date.now();
    try { const said = await ask('', { ...extra, touch: navigator.maxTouchPoints || 0 }); if (ticket !== turn || !isOpen()) return; if (!said.clock) { stop(); return; } mine = said; got = Date.now(); drawClock(); drawQuestion(); }
    catch (e) { if (e.status === 401) stop(); else if (extra.gap) throw e; }
  }
  /** Without an answer for five minutes the time does not count, so the timer waits too. */
  const tick = () => mine.worked + Math.min(Date.now() - got, 5 * MINUTE);
  function drawClock() {
    clocks.forEach(c => { if (!c.firstChild) c.append(el('i', { 'aria-hidden': 'true' }), el('b', { role: 'timer' }), el('span', {})); c.hidden = false; c.querySelector('b').textContent = running(tick()); c.querySelector('span').textContent = `since ${time(mine.login)}`; c.setAttribute('aria-label', `Your working time today, signed in since ${time(mine.login)}`); });
  }
  function drawQuestion() {
    const gap = mine.gap; question.hidden = !gap; if (!gap || question.dataset.gap === String(gap.id)) return; question.dataset.gap = gap.id;
    const out = el('small', { role: 'alert' }), answer = (text, action, cls = '') => el('button', { type: 'button', class: `ops-button${cls}`, text, onclick: async event => { const b = event.currentTarget; b.disabled = true; try { await beat({ action, gap: gap.id }); load(); } catch (e) { out.textContent = e.message; b.disabled = false; } } });
    question.replaceChildren(el('p', {}, el('b', { text: `Your timer stopped from ${time(gap.from)} to ${time(gap.until)}. ` }), `Were you working in these ${long(gap.until - gap.from)}? Alvin sees time that you add.`), el('div', {}, answer('Yes, I was working', 'work', ' ops-button--main'), answer('No, a break', 'break')), out);
  }

  // ── The report ──
  const SPANS = [['Today', 0], ['7 days', 6], ['30 days', 29]], ENDS = { live: 'Working now', out: 'Logged out', everywhere: 'Signed out everywhere', expired: 'Signed out after 8 hours', closed: 'Page closed' };
  let data = null, days = 6, from = '', to = '', only = '', asked = 0, dataAt = 0, looked = false;
  const face = name => { const pic = [...document.querySelectorAll('[data-member]')].find(b => b.dataset.member === name)?.querySelector('img'); return pic ? el('img', { class: 'hr-face', src: pic.getAttribute('src'), alt: '', width: 480, height: 480 }) : el('i', { class: 'hr-face', 'aria-hidden': 'true', text: name.slice(0, 1) }); };
  const device = v => v.system ? `${v.device}, ${v.system}` : v.device, sum = (list, key) => list.reduce((t, v) => t + v[key], 0), since = () => Date.now() - dataAt;
  const period = () => { const end = days === null ? to : data?.today || ''; return days === null ? { from, to } : end ? { from: shift(end, -days), to: end } : null; };
  async function load() {
    const ticket = ++asked;
    try {
      if (!data) { const first = await ask(''); if (ticket !== asked) return; data = first; dataAt = Date.now(); }
      const p = period(), said = await ask(`?from=${p.from}&to=${p.to}`); if (ticket !== asked) return; data = said; dataAt = Date.now(); draw();
    } catch (e) { if (ticket !== asked) return; const old = rooms[0].querySelector('[data-hours-error]'); if (old) old.textContent = e.message; else rooms.forEach(r => r.replaceChildren(el('p', { class: 'ops-empty', text: e.message }), el('button', { type: 'button', class: 'ops-button', text: 'Try again', onclick: load }))); }
  }
  function choose(next) { days = next; load(); }
  function pick(which, value) {
    // While a year is being typed the browser reports years such as 0002.
    if (!/^20\d{2}-\d{2}-\d{2}$/.test(value)) return; const p = period(); from = which === 'from' ? value : p.from; to = which === 'to' ? value : p.to; if (from > to) { if (which === 'from') to = from; else from = to; } days = null; load();
  }
  const card = p => {
    const live = p.live[0];
    return el('li', { class: live ? 'is-live' : '' }, face(p.member), el('div', {}, el('h3', { text: p.member }), el('p', { class: 'hr-state', text: live ? 'Working now' : 'Not signed in' })),
      el('p', { class: 'hr-timer' }, live ? el('b', { 'data-hours-tick': p.worked, text: running(p.worked + since()) }) : el('b', { text: p.worked ? long(p.worked) : '–' }), el('span', { text: 'today' })),
      el('p', { class: 'hr-more', text: live ? `Log in ${time(live.login)} · ${[...new Set(p.live.map(device))].join(' and ')}` : p.login ? `Last log in: ${date(p.login)}, ${time(p.login)}` : 'No log in recorded yet' }));
  };
  const row = v => {
    const notes = [v.added && `${long(v.added)} added by the member`, v.away && `Away ${long(v.away)}`, v.double >= MINUTE && `${long(v.double)} counted on another device`].filter(Boolean).join(' · '), next = v.out && date(v.out) !== date(v.login);
    return el('tr', { class: v.live ? 'is-live' : '' }, data.ceo && el('th', { scope: 'row', text: v.member }), el('td', { 'data-name': 'Day', text: date(v.login) }), el('td', { 'data-name': 'Log in', text: time(v.login) }),
      el('td', { 'data-name': 'Log out' }, v.live ? '–' : `${time(v.out)}${next ? ` (${date(v.out)})` : ''}`, el('small', { text: ENDS[v.how] })), el('td', { 'data-name': 'Device', text: device(v) }),
      el('td', { 'data-name': 'Worked' }, el('b', { text: long(v.worked) }), notes && el('small', { text: notes })));
  };
  function draw() {
    const p = { from: data.from, to: data.to }, all = data.visits, names = [...new Set([...data.people.map(x => x.member), ...all.map(v => v.member)])]; if (only && !names.includes(only)) only = '';
    const shown = only ? all.filter(v => v.member === only) : all, order = names.map(name => { const own = all.filter(v => v.member === name); return { name, worked: sum(own, 'worked'), added: sum(own, 'added'), days: new Set(own.map(v => v.day)).size }; }).sort((a, b) => b.worked - a.worked), most = Math.max(1, ...order.map(o => o.worked));
    const file = `/api/admin/hours?from=${p.from}&to=${p.to}&file=1`, day = (label, which) => { const box = el('input', { type: 'date', value: p[which], max: data.today, onchange: event => pick(which, event.target.value) }); return el('label', {}, el('span', { text: label }), box); };
    for (const room of rooms) {
      if (room.contains(document.activeElement) && document.activeElement.type === 'date') continue; // A date that is being typed is left alone.
      room.replaceChildren(
        el('section', {}, el('h2', { text: data.ceo ? 'Right now' : 'Your time' }), data.people.length ? el('ul', { class: 'hr-now' }, data.people.map(card)) : el('p', { class: 'ops-empty', text: 'There is no team member with a login.' })),
        el('section', {}, el('div', { class: 'hr-head' }, el('h2', { text: 'Report' }), el('div', { class: 'ops-seg', role: 'group', 'aria-label': 'Period' }, SPANS.map(([text, n]) => el('button', { type: 'button', 'aria-pressed': String(days === n), text, onclick: () => choose(n) }))), el('div', { class: 'hr-dates' }, day('From', 'from'), day('To', 'to')), el('a', { class: 'ops-button', href: file, download: '', text: 'Download for Excel' })),
          el('p', { class: 'ops-error', role: 'alert', 'data-hours-error': true }),
          data.ceo && el('ul', { class: 'hr-sum' }, order.map(o => el('li', {}, el('button', { type: 'button', 'aria-pressed': String(only === o.name), onclick: () => { only = only === o.name ? '' : o.name; draw(); } }, face(o.name), el('span', { text: o.name }), el('i', { style: `--v:${(o.worked / most).toFixed(4)}` }), el('b', { text: o.worked ? long(o.worked) : '0m' }), el('small', { text: `${o.days} ${o.days === 1 ? 'day' : 'days'}` }))))),
          !data.ceo && el('p', { class: 'hr-total' }, el('b', { text: long(sum(all, 'worked')) }), (n => ` in ${n} ${n === 1 ? 'day' : 'days'}`)(new Set(all.map(v => v.day)).size)),
          el('div', { class: 'hr-list' }, data.ceo && el('h3', { text: only ? `Every log in of ${only}` : 'Every log in' }), shown.length ? el('table', { class: 'ops-table' }, el('thead', {}, el('tr', {}, [data.ceo && 'Name', 'Day', 'Log in', 'Log out', 'Device', 'Worked'].filter(Boolean).map(h => el('th', { scope: 'col', text: h })))), el('tbody', {}, shown.map(row))) : el('p', { class: 'ops-empty', text: 'No log in on these days.' }))),
        el('details', { class: 'hr-how' }, el('summary', { text: 'How the time is counted' }), el('ul', {}, [
          'The time starts at log in and runs while the admin stays open on the device, also behind another window.',
          'It ends at log out. When somebody only closes the page, or the device sleeps, it ends at that moment. Up to 5 minutes, such as a refresh, still count.',
          'Whoever comes back after a longer gap is asked: were you working? Time added this way is marked in the report.',
          'Two devices at once count once. A shift that passes midnight belongs to the day it began.',
          'A log in lasts 8 hours. After that, please sign in again so the timer goes on.',
          'The timer shows that the admin was open. It cannot see what somebody did. All times are Philippine time.'].map(text => el('li', { text })))));
    }
  }
  const visible = () => rooms.some(r => r.offsetParent !== null);
  function look() { if (!isOpen() || document.hidden || !visible()) return; load(); }

  setInterval(() => {
    if (!isOpen()) { if (mine || data) { stop(); data = null; asked++; rooms.forEach(r => r.replaceChildren()); } return; }
    if (mine) { if (Date.now() - sent >= MINUTE - 1500) beat(); if (!document.hidden) drawClock(); }
    else if (looked && Date.now() - sent >= 5 * MINUTE) beat(); // The first answer was lost, or this is the CEO, who has no clock.
    if (!document.hidden) { document.querySelectorAll('[data-hours-tick]').forEach(b => { b.textContent = running(Number(b.dataset.hoursTick) + since()); }); if (data && since() > MINUTE && visible() && !document.querySelector('.hr-how[open]')) look(); }
  }, 1000);
  // Closing the page says so at once, so the end of the time is exact. A page that comes back is asked about the gap.
  addEventListener('pagehide', () => { if (mine) beat(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (mine && Date.now() - sent > 5000) beat(); look(); });
  document.addEventListener('cerevik:panel', () => { stop(); data = null; only = ''; days = 6; looked = true; delete question.dataset.gap; beat(); look(); });
  document.addEventListener('cerevik:page', look);
  // A browser that saves energy puts quiet pages to sleep. One that holds a lock is left awake.
  navigator.locks?.request('cerevik-hours', { mode: 'shared' }, () => new Promise(() => {})).catch(() => {});
})();
