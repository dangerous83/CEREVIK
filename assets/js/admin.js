/* CEREVIK audience command centre. Everything shown here comes from the private admin API.
   Text from the database is always written as text, never as HTML. */
(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s), $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const ops = $('[data-ops]'); if (!ops) return;
  const { assess, signals, people, length, percent } = window.CEREVIK.signals, sheets = window.CEREVIK.pages;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gate = $('[data-admin-login]'), room = $('[data-admin-dashboard]'), form = $('[data-admin-form]'), message = $('[data-admin-message]'), errorBox = $('[data-admin-error]');
  const catalogue = JSON.parse($('[data-admin-catalogue]').textContent), markets = JSON.parse($('[data-admin-markets]').textContent);
  const pageNames = new Map(catalogue.map(p => [p.path, p.name]));
  const HOME = 'Asia/Manila', DAY = 86400000;

  // ── Small helpers ──
  const SVG = 'http://www.w3.org/2000/svg';
  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k === 'style') n.style.cssText = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.flat().filter(k => k !== undefined && k !== null && k !== false)); return n;
  }
  const svg = (tag, props = {}, text) => { const n = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(props)) n.setAttribute(k, v); if (text !== undefined) n.textContent = text; return n; };
  const ICONS = { up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', flat: 'M5 12h14', star: 'M12 4l2.3 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.8 2.7 1.1-5.4-4-3.7 5.4-.6z', dot: 'M12 8v5M12 16.5h.01M12 3.5 21 19H3z', eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z', off: 'M4 4l16 16M9.5 5.9A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.7M6.3 7.7A15.5 15.5 0 0 0 2.5 12S6 18.5 12 18.5c1.5 0 2.8-.4 4-1', go: 'M5 12h14M13 6l6 6-6 6', out: 'M7 17 17 7M9 7h8v8', mail: 'M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5', bolt: 'M13 3 5 13.5h6L10.5 21 19 10.5h-6z', clock: 'M12 7v5l3.5 2M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', check: 'M5 12.5 10 17.5 19.5 7', plus: 'M12 5v14M5 12h14' };
  const icon = name => { const s = svg('svg', { class: 'ico', viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }); s.append(svg('path', { d: ICONS[name] })); return s; };
  const fill = (node, ...kids) => { node.replaceChildren(...kids.flat().filter(k => k !== undefined && k !== null && k !== false)); return node; };
  const count = n => Number(n || 0).toLocaleString('en');
  const one = (n, single, many = `${single}s`) => `${count(n)} ${Number(n) === 1 ? single : many}`;
  const brief = s => s === null || s === undefined || Number.isNaN(s) ? '–' : s < 60 ? `${Math.round(s)}s` : `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s`;
  const zoned = (options, zone = HOME) => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: zone, ...options }); return ts => f.format(new Date(ts)); };
  const clockFull = zoned({ hour: '2-digit', minute: '2-digit', second: '2-digit' }), clockShort = zoned({ hour: '2-digit', minute: '2-digit' });
  const dateLong = zoned({ weekday: 'long', day: 'numeric', month: 'long' }), dateShort = zoned({ day: 'numeric', month: 'short' }), dateWeek = zoned({ weekday: 'short', day: 'numeric', month: 'short' }), dateYear = zoned({ day: 'numeric', month: 'short', year: 'numeric' }), stamp = zoned({ day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const noon = day => Date.parse(`${day}T04:00:00Z`), dayName = ts => new Date(ts + 8 * 3600000).toISOString().slice(0, 10), shift = (day, by) => new Date(Date.parse(`${day}T00:00:00Z`) + by * DAY).toISOString().slice(0, 10);
  const regions = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
  const country = code => { if (!/^[A-Z]{2}$/.test(code || '') || code === 'XX') return 'Unknown'; try { return regions?.of(code) || code; } catch { return code; } };
  const pageName = path => pageNames.get(path) || path;
  // Specific names first: mail.google.com is email, not search.
  const SOURCES = [[/^mail\.|(^|\.)outlook\./, 'Email'], [/^gemini\.google/, 'Gemini'], [/^copilot\./, 'Copilot'], [/(^|\.)google\./, 'Google'], [/(^|\.)bing\.com$/, 'Bing'], [/duckduckgo/, 'DuckDuckGo'], [/(^|\.)yahoo\./, 'Yahoo'],
    [/(^|\.)facebook\.com$|^fb\.(com|me)$|(^|\.)messenger\.com$/, 'Facebook'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'LinkedIn'], [/^t\.co$|(^|\.)(twitter|x)\.com$/, 'X'], [/(^|\.)youtube\.com$|^youtu\.be$/, 'YouTube'],
    [/(^|\.)tiktok\.com$/, 'TikTok'], [/(^|\.)behance\.net$/, 'Behance'], [/(^|\.)pinterest\./, 'Pinterest'], [/(^|\.)whatsapp\.com$|^wa\.me$/, 'WhatsApp'], [/(^|\.)(chatgpt|openai)\.com$/, 'ChatGPT'], [/(^|\.)perplexity\.ai$/, 'Perplexity'], [/(^|\.)claude\.ai$/, 'Claude']];
  const CAMPAIGN_CHANNELS = {linkedin:'LinkedIn', instagram:'Instagram', facebook:'Facebook', tiktok:'TikTok'};
  const source = host => !host ? 'Direct or unknown' : SOURCES.find(([pattern]) => pattern.test(host))?.[1] || host.replace(/^www\./, '');
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Private browsing: nothing is remembered. */ } } };

  async function api(path, payload) {
    const response = await fetch(`api/admin/${path}`, { method: payload === undefined ? 'GET' : 'POST', credentials: 'same-origin', cache: 'no-store', headers: payload === undefined ? {} : { 'Content-Type': 'application/json' }, ...(payload === undefined ? {} : { body: JSON.stringify(payload) }) });
    let body; try { body = await response.json(); } catch { throw new Error('The admin service does not answer here. Open www.cerevik.com/admin and try again.'); }
    if (!response.ok) { const e = new Error(body.error || 'The request failed.'); e.status = response.status; throw e; }
    return body;
  }

  // ── State ──
  let data = null, inbox = [], report = null, notes = null, days = 30, day = '', dayData = null, inboxView = 'inbox', filter = 'all', sort = 'audience', openPage = '', allPages = false, offset = 0, newest = 0, loadedAt = 0, first = true, known = new Set();
  const cache = new Map(), now = () => Date.now() + offset;

  // ── Globe ──
  const canvas = $('[data-globe]'), tip = $('[data-globe-tip]'), roomWorld = $('[data-room-world]');
  const globe = window.CEREVIK.globe?.(canvas, { still, start: 96, tilt: 17,
    onHover(at) {
      tip.hidden = !at || !data; if (tip.hidden) return;
      fill(tip, el('b', { text: at.studio && !at.count ? 'CEREVIK studio' : people(at.count) }), el('span', { text: at.studio ? 'Philippines, your studio' : country(at.code) }));
      tip.style.transform = `translate(${Math.round(Math.max(70, Math.min(roomWorld.clientWidth - 70, at.x)))}px, ${Math.round(at.y - 16)}px) translate(-50%, -100%)`;
    }, onPick: code => pickCountry(code) }) || null;
  function world(flat) { globe?.flat(flat); $$('[data-world]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.world === 'map') === flat))); }
  $$('[data-world]').forEach(b => b.addEventListener('click', () => world(b.dataset.world === 'map')));
  if (still) world(true);
  function pickCountry(code) { globe?.focus(code); $$('[data-country]').forEach(b => b.classList.toggle('is-picked', b.dataset.country === code)); }

  // ── Gate ──
  function setState(state) { ops.dataset.state = state; gate.hidden = state === 'open'; room.hidden = state !== 'open'; }
  /* The looks of the gate: the pictures (who), the password of one member (open), the password for the list (list), the code of the phone
     (code), connecting a phone (app, backup), and the list itself (shown). */
  const user = form.elements.user, password = form.elements.password, list = $('[data-gate-list]'), LOOKS = { who: '', open: 'Open the admin', list: 'Open the list', shown: '' };
  const codeForm = $('[data-code-form]'), code = codeForm.elements.code, codeSays = $('[data-code-message]');
  const STEPS = {
    code: ['Now the code from your phone', 'Open Google Authenticator on your phone and look for “User Credential”, from CEREVIK. It shows 6 numbers.', 'Type the 6 numbers here', 'Continue'],
    app: ['Connect your phone', 'You do this only one time.', '3. Type the 6 numbers from the app here', 'Finish']
  };
  let listTimer, held = null; // held: what was typed before the code, kept only until the gate is done.
  function look(name, member) {
    gate.dataset.look = name; $('[data-gate-who]').hidden = name !== 'who'; form.hidden = name !== 'open' && name !== 'list'; list.hidden = name !== 'shown';
    codeForm.hidden = !STEPS[name]; $('[data-gate-backup]').hidden = name !== 'backup'; if (name !== 'app') { $('[data-code-qr]').replaceChildren(); $('[data-code-key]').textContent = ''; $('[data-code-link]').removeAttribute('href'); } if (name !== 'backup') $('[data-backup-codes]').replaceChildren();
    if (!STEPS[name]) held = null; else { const [title, lead, label, go] = STEPS[name]; $('[data-code-title]').textContent = title; $('[data-code-lead]').textContent = lead; $('[data-code-label]').textContent = label; $('[data-code-go]').textContent = go; $('[data-code-app]').hidden = name !== 'app'; $('[data-code-spare]').hidden = name !== 'code'; codeSays.textContent = ''; code.value = ''; code.focus(); }
    clearTimeout(listTimer); if (name !== 'shown') $('[data-gate-rows]').replaceChildren(); // No password stays in the page.
    password.value = ''; user.value = ''; gate.classList.remove('is-refused'); if (form.hidden) return;
    const face = member || $('[data-member][data-ceo]'), ceo = 'ceo' in face.dataset;
    $('[data-gate-face]').src = $('img', face).src; $('[data-gate-name]').textContent = name === 'list' ? 'Team credentials' : face.dataset.member;
    $('[data-gate-hint]').textContent = name === 'list' ? `Only ${face.dataset.member} can open this` : ceo ? 'Type your password' : 'Type your user and password';
    $('[data-gate-user]').hidden = ceo; user.required = !ceo; $('.ops-gate__go span').textContent = LOOKS[name]; message.textContent = '';
    (ceo ? password : user).focus();
  }
  /** Only members with a login have a picture here, and only they can be chosen for a new task. */
  function showMembers(names) {
    if (!names) return; const gone = [];
    $$('[data-member]').forEach(b => { const away = !names.includes(b.dataset.member); b.closest('li').hidden = away; if (away) gone.push($('img', b).getAttribute('src').match(/team\/(.+)-480/)[1]); });
    document.dispatchEvent(new CustomEvent('cerevik:gone', { detail: gone }));
  }
  /** The question before a member is deleted, in a row below the member. */
  function askDelete(m, row, ticket) {
    $('.ops-gate__sure')?.remove();
    const says = el('p', { role: 'alert' }), typed = el('input', { type: 'password', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', maxlength: 256, required: true, 'aria-label': 'Your password', placeholder: 'Your password' }), go = el('button', { type: 'submit', class: 'ops-button ops-button--bad', text: `Delete ${m.name}` });
    const ask = el('form', { onsubmit: async event => {
      event.preventDefault(); go.disabled = true; says.textContent = 'Checking…';
      try { const { team } = await api('member', { user: m.user, password: typed.value, ticket }); showMembers(team.map(one => one.name)); showList(team, ticket); $('[data-gate-said]').textContent = `${m.name} is deleted and cannot sign in any more.`; }
      catch (e) { says.textContent = e.message; go.disabled = false; typed.select(); }
    } }, el('p', {}, el('b', { text: `Delete ${m.name}? ` }), 'The login stops working now, and the picture leaves the sign-in page.'), typed, el('div', { class: 'ops-gate__acts' }, go, el('button', { type: 'button', class: 'ops-button', text: 'Keep', onclick: () => box.remove() })), says);
    const box = el('tr', { class: 'ops-gate__sure' }, el('td', { colspan: 4 }, ask)); row.after(box); typed.focus();
  }
  function showList(team, ticket) {
    look('shown'); $('[data-gate-said]').textContent = '';
    fill($('[data-gate-rows]'), team.map(m => el('tr', {}, el('th', { scope: 'row', text: m.name }), el('td', { text: m.user || 'No user needed' }), el('td', {}, el('code', { text: m.password })), el('td', {}, m.user ? el('button', { type: 'button', class: 'ops-gate__bin', 'aria-label': `Delete ${m.name}`, text: 'Delete', onclick: event => askDelete(m, event.currentTarget.closest('tr'), ticket) }) : null))));
    $('[data-gate-close]').focus(); listTimer = setTimeout(() => look('who'), 180000);
  }
  /* The first box: the password of the team. The website asks for it on the button with the three dots; here it comes only without a pass,
     so for somebody who opened /admin directly. After it, a picture leads straight to the login of that member. */
  const door = $('[data-door]'), doorForm = $('[data-door-form]'), doorSays = $('[data-door-message]'); let passed = false, behind = null;
  function askDoor(then = null) { behind = then; doorForm.reset(); doorSays.textContent = ''; door.classList.remove('is-refused'); if (!door.open) door.showModal(); doorForm.elements.door.focus(); }
  $$('[data-member]').forEach(b => b.addEventListener('click', () => { if (passed) look('open', b); else askDoor(b); }));
  doorForm.addEventListener('submit', async event => {
    event.preventDefault(); const go = $('.ops-gate__go', doorForm); go.disabled = true; doorSays.textContent = 'Checking…'; door.classList.remove('is-refused');
    try { await api('door', { password: doorForm.elements.door.value }); passed = true; doorForm.reset(); door.close(); if (behind) look('open', behind); }
    catch (e) { doorSays.textContent = e.message; door.classList.add('is-refused'); doorForm.elements.door.select(); }
    finally { go.disabled = false; }
  });
  $('[data-gate-credentials]').addEventListener('click', () => look('list'));
  $$('[data-gate-back], [data-gate-close]').forEach(b => b.addEventListener('click', () => { look('who'); message.textContent = ''; $('[data-member]').focus(); }));
  function showGate(text = '') {
    look('who'); setState('gate'); $('[data-gate-note]').textContent = text; $('[data-gate-world]').append(canvas); globe?.data([]); if (!still) world(false); tip.hidden = true; data = null; if (!passed) askDoor();
  }
  function showRoom() { if (ops.dataset.state === 'open') return; roomWorld.prepend(canvas); setState('open'); scrollTo(0, 0); ops.classList.add('is-booting'); setTimeout(() => ops.classList.remove('is-booting'), 1900); document.dispatchEvent(new CustomEvent('cerevik:panel')); }
  $('[data-password-show]').addEventListener('click', event => { const b = event.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); form.elements.password.type = on ? 'text' : 'password'; });
  form.addEventListener('submit', async event => {
    event.preventDefault(); const button = $('.ops-gate__go'); button.disabled = true; gate.classList.remove('is-refused'); gate.classList.add('is-working'); message.textContent = 'Checking…';
    try {
      const path = gate.dataset.look === 'list' ? 'credentials' : 'login', sent = { password: password.value, ...(user.required ? { user: user.value } : {}) }, got = await api(path, sent);
      if (got.need) { held = { path, sent }; if (got.need === 'app') await showApp(); else look(got.need); return; }
      if (got.team) { showList(got.team, got.ticket); return; }
      message.textContent = 'Access granted. Reading your numbers…'; gate.classList.add('is-granted'); first = true; await load(); message.textContent = ''; password.value = '';
    }
    catch (e) { if (e.status === 403) { passed = false; look('who'); askDoor(); return; } message.textContent = e.message; gate.classList.add('is-refused'); form.elements.password.select(); }
    finally { button.disabled = false; gate.classList.remove('is-working', 'is-granted'); }
  });
  /** The QR code that registers CEREVIK in the authenticator app. A setup code is needed only to replace a phone. */
  async function showApp(setup) {
    const step = held, got = await api('phone', { password: step.sent.password, setup }), qr = window.qrcode(0, 'M'); qr.addData(got.link); qr.make();
    look('app'); held = { ...step, setup }; const n = qr.getModuleCount(), drawing = svg('svg', { viewBox: `-4 -4 ${n + 8} ${n + 8}`, 'shape-rendering': 'crispEdges' }); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    drawing.append(svg('path', { d })); $('[data-code-qr]').replaceChildren(drawing); $('[data-code-key]').textContent = got.secret.match(/.{1,4}/g).join(' '); $('[data-code-link]').href = got.link;
  }
  codeForm.addEventListener('submit', async event => {
    event.preventDefault(); const button = $('.ops-gate__go', codeForm), at = gate.dataset.look, step = held; button.disabled = true; gate.classList.remove('is-refused'); gate.classList.add('is-working'); codeSays.textContent = 'Checking…';
    try {
      if (at === 'code') {
        const got = await api(step.path, { ...step.sent, code: code.value });
        if (got.need === 'app') { await showApp(code.value); return; }
        if (got.team) { showList(got.team, got.ticket); return; }
        codeSays.textContent = 'Access granted. Reading your numbers…'; first = true; await load(); look('who');
      } else {
        const got = await api('phone', { password: step.sent.password, setup: step.setup, code: code.value });
        look('backup'); fill($('[data-backup-codes]'), got.backup.map(one => el('li', {}, el('code', { text: one }))));
      }
    }
    catch (e) { codeSays.textContent = e.message; gate.classList.add('is-refused'); code.select(); }
    finally { button.disabled = false; gate.classList.remove('is-working'); }
  });
  $('[data-backup-copy]').addEventListener('click', async event => { const b = event.currentTarget; try { await navigator.clipboard.writeText($$('[data-backup-codes] code').map(c => c.textContent).join('\n')); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('[data-backup-codes]')); b.textContent = 'Marked, copy them now'; } setTimeout(() => { b.textContent = 'Copy the codes'; }, 3000); });
  $('[data-backup-done]').addEventListener('click', () => { look('who'); $('[data-gate-note]').textContent = 'Done. Your phone is connected.'; $('[data-member]').focus(); });
  async function signOut(everywhere) { try { await api('logout', { everywhere }); showGate(everywhere ? 'Signed out on every device.' : 'Signed out.'); } catch (e) { fail(e); } }
  $('[data-admin-logout]').addEventListener('click', () => signOut(false));
  const allOut = $('[data-logout-all]');
  allOut.addEventListener('click', () => { if (allOut.dataset.sure) { signOut(true); return; } allOut.dataset.sure = '1'; allOut.textContent = 'Press again to sign out everywhere'; setTimeout(() => { delete allOut.dataset.sure; allOut.textContent = 'Sign out on every device'; }, 5000); });
  function fail(e) { if (e.status === 401) { showGate('Your session ended. Please sign in again.'); return; } errorBox.textContent = e.message; errorBox.hidden = false; }

  // ── Numbers that count up once ──
  function number(node, value) {
    const from = Number(node.dataset.value || 0); node.dataset.value = value;
    if (still || document.hidden || from === value) { node.textContent = count(value); return; }
    const t0 = performance.now(), span = Math.min(1100, 420 + Math.abs(value - from) * 14);
    (function tick(t) { if (Number(node.dataset.value) !== value) return; const k = Math.min(1, Math.max(0, (t - t0) / span)), e = 1 - (1 - k) ** 4; node.textContent = count(Math.round(from + (value - from) * e)); if (k < 1) requestAnimationFrame(tick); })(t0);
  }
  /** "12 more than yesterday" with an arrow; the words carry the meaning, not only the color. */
  function delta(node, value, before, against) {
    if (before === null || before === undefined) { fill(node, el('span', { text: against.none })); node.dataset.way = 'none'; return; }
    const change = value - before; node.dataset.way = change > 0 ? 'up' : change < 0 ? 'down' : 'same';
    fill(node, icon(change > 0 ? 'up' : change < 0 ? 'down' : 'flat'), el('span', {}, el('b', { text: change ? `${count(Math.abs(change))} ${change > 0 ? 'more' : 'fewer'}` : 'The same' }), ` ${change ? 'than' : 'as'} ${against.words}`));
  }

  // ── Charts ──
  const nice = max => { if (max <= 4) return { top: Math.max(2, max), step: max <= 2 ? 1 : 2, }; const raw = max / 3, unit = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(k => k * unit).find(k => k >= raw && Number.isInteger(k)) || Math.ceil(raw); return { step, top: Math.ceil(max / step) * step }; };
  const cap = (x, y, w, h, r) => { const k = Math.min(r, w / 2, h); return `M${x} ${y + h}V${y + k}Q${x} ${y} ${x + k} ${y}H${x + w - k}Q${x + w} ${y} ${x + w} ${y + k}V${y + h}Z`; };
  const bubble = el('div', { class: 'ops-bubble', hidden: true, 'aria-hidden': 'true' }); ops.append(bubble);
  function showBubble(rows, rect) {
    fill(bubble, rows.map(([value, name, key]) => el('p', {}, key && el('i', { class: key }), el('b', { text: value }), name && el('span', { text: name })))); bubble.hidden = false;
    const w = bubble.offsetWidth, h = bubble.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, rect.left + rect.width / 2 - w / 2)), y = rect.top - h - 10;
    bubble.style.transform = `translate(${Math.round(x)}px, ${Math.round(y < 70 ? rect.bottom + 10 : y)}px)`;
  }
  const hideBubble = () => { bubble.hidden = true; };
  addEventListener('scroll', hideBubble, { passive: true });

  /** One series of columns; an optional second set (the day before) as short grey marks. */
  function columns(box, { items, height, selected = -1, average = 0, onPick, rows, every }) {
    const W = Math.round(box.clientWidth); if (!W) return; box.replaceChildren(); hideBubble();
    const left = 34, bottom = 24, top = average ? 16 : 10, H = height, plotW = W - left - 2, plotH = H - bottom - top, slot = plotW / items.length;
    const scale = nice(Math.max(1, average, ...items.map(i => Math.max(i.value || 0, i.before || 0)))), y = v => top + plotH - v / scale.top * plotH;
    const pic = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    for (let v = 0; v <= scale.top + .001; v += scale.step) { pic.append(svg('line', { x1: left, x2: W, y1: Math.round(y(v)) + .5, y2: Math.round(y(v)) + .5, class: v ? 'grid' : 'grid grid--base' }), svg('text', { x: left - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'tick' }, count(v))); }
    const band = svg('rect', { y: top - 4, width: slot, height: plotH + 4, class: 'band', visibility: 'hidden' }); pic.append(band);
    const bar = Math.max(1.5, Math.min(24, slot > 6 ? slot - Math.max(2, slot * .3) : slot - 1));
    items.forEach((item, i) => {
      const x = left + i * slot + (slot - bar) / 2;
      if (item.value) { const h = Math.max(2, plotH - (y(item.value) - top)); pic.append(svg('path', { d: cap(x, top + plotH - h, bar, h, 4), class: `bar${i === selected ? ' is-on' : ''}${item.soft ? ' is-soft' : ''}`, 'data-i': i, style: still ? '' : `--i:${i}` })); }
      if (item.before) pic.append(svg('rect', { x: left + i * slot + Math.max(0, slot * .08), y: y(item.before) - 1, width: Math.max(2, slot * .84), height: 2, rx: 1, class: 'before' }));
      if (item.tick) pic.append(svg('text', { x: i === items.length - 1 && every ? Math.min(W - 2, x + bar / 2 + 14) : x + bar / 2, y: H - 6, 'text-anchor': i === items.length - 1 && every ? 'end' : i === 0 ? 'start' : 'middle', class: `tick${i === selected ? ' is-on' : ''}` }, item.tick));
    });
    if (average) { const ay = Math.round(y(average)) + .5; pic.append(svg('line', { x1: left, x2: W, y1: ay, y2: ay, class: 'average' }), svg('rect', { x: W - 86, y: ay - 19, width: 86, height: 16, rx: 3, class: 'plate' }), svg('text', { x: W - 4, y: ay - 7, 'text-anchor': 'end', class: 'tick tick--average' }, `Average ${average < 10 ? Math.round(average * 10) / 10 : Math.round(average)}`)); }
    box.append(pic);
    const at = event => { const rect = pic.getBoundingClientRect(), i = Math.floor((event.clientX - rect.left - left) / slot); return i >= 0 && i < items.length ? i : -1; };
    const point = i => { if (i < 0) { hideBubble(); band.setAttribute('visibility', 'hidden'); return; } band.setAttribute('x', left + i * slot); band.setAttribute('visibility', 'visible'); const rect = pic.getBoundingClientRect(); showBubble(rows(items[i], i), { left: rect.left + left + i * slot, width: slot, top: rect.top + y(Math.max(items[i].value || 0, items[i].before || 0)), bottom: rect.bottom }); };
    pic.addEventListener('pointermove', event => point(at(event))); pic.addEventListener('pointerleave', () => point(-1));
    if (onPick) { pic.classList.add('can-pick'); pic.addEventListener('click', event => { const i = at(event); if (i >= 0) onPick(i); }); }
  }
  function table(name, heads, rows) { fill($(`[data-table-for="${name}"]`), el('table', { class: 'ops-table' }, el('thead', {}, el('tr', {}, heads.map(h => el('th', { scope: 'col', text: h })))), el('tbody', {}, rows.map(r => el('tr', {}, r.map((v, i) => el(i ? 'td' : 'th', i ? { text: v } : { scope: 'row', text: v }))))))); }
  $$('[data-table]').forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-expanded') !== 'true', name = b.dataset.table; b.setAttribute('aria-expanded', String(on)); b.textContent = on ? 'Show as chart' : 'Show as table'; $(`[data-table-for="${name}"]`).hidden = !on; $(`[data-chart="${name}"]`).hidden = on; if (!on) draw(); }));

  // ── Rendering ──
  const dayRows = () => { const got = new Map(data.daily.map(d => [d.day, d])); return Array.from({ length: data.range.days }, (_, i) => { const d = shift(data.range.from, i); return { audience: 0, visits: 0, views: 0, enquiries: 0, ...got.get(d), day: d, measured: d >= data.since }; }); };
  function bars(node, rows, { empty, name = r => r.label, note, onPick, max = 6 } = {}) {
    if (!rows.length) { fill(node, el('li', { class: 'ops-empty', text: empty })); return; }
    const most = Math.max(...rows.map(r => r.count)), all = rows.reduce((t, r) => t + r.count, 0);
    const item = r => { const inside = [el('span', { class: 'ops-bars__name', text: name(r) }), el('span', { class: 'ops-bars__count' }, el('b', { text: count(r.count) }), note && el('i', { text: note(r, all) })), el('span', { class: 'ops-bars__track' }, el('i', { style: `--v:${(r.count / most).toFixed(4)}` }))]; return el('li', {}, onPick ? el('button', { type: 'button', 'data-country': r.label, onclick: () => onPick(r.label) }, inside) : inside); };
    const shown = rows.slice(0, max), rest = rows.slice(max); fill(node, shown.map(item));
    if (rest.length) node.append(el('li', { class: 'ops-bars__more' }, el('button', { type: 'button', class: 'ops-link', text: `Show ${rest.length} more`, onclick: event => { event.target.closest('li').replaceWith(...rest.map(item)); } })));
  }
  const part = (r, all) => percent(all ? r.count / all : 0);

  /** "8 new, 3 returning, 2 cannot tell", or nothing while there is nothing to say. */
  const split = t => [t.fresh && `${count(t.fresh)} new`, t.back && `${count(t.back)} returning`, t.unsure && `${count(t.unsure)} we cannot tell`].filter(Boolean).join(', ');
  function renderReturns() {
    const p = data.people, box = $('[data-return]'); box.hidden = !p?.since; if (box.hidden) return;
    fill($('[data-return-facts]'), [['New visitors', p.fresh], ['Returning visitors', p.back], ['Cannot tell', p.unsure], ['Different people', p.different]].map(([k, v]) => el('div', {}, el('dt', { text: k }), el('dd', { text: count(v) }))));
    $('[data-return-note]').textContent = `Counted since ${dateYear(noon(p.since))}. ${p.since > data.range.from ? 'Earlier days cannot be split, and people from before that day count as new once. ' : ''}Returning: was here on an earlier day, counted once a day. Different people: everybody once, without the ones we cannot tell. Cannot tell: mostly the UK and Europe, where your website does not remember visitors.`;
  }
  function renderHeadline() {
    const { today, yesterday, total } = data.headline;
    number($('[data-today]'), today.audience || 0); $('[data-today-unit]').textContent = today.audience === 1 ? 'person' : 'people';
    delta($('[data-today-delta]'), today.audience || 0, yesterday ? yesterday.audience || 0 : null, { words: 'yesterday by this time', none: 'Yesterday was not measured yet' });
    $('[data-skipped-note]').textContent = data.skipped ? `${one(data.skipped, 'visit')} by robots or your own devices left out` : '';
    number($('[data-total]'), total.audience); $('[data-total-note]').textContent = `Since ${dateYear(noon(data.since))}`;
    $('[data-today-split]').textContent = split(today); $('[data-different-note]').textContent = data.people?.since && total.fresh ? `${one(total.fresh, 'different person', 'different people')} since ${dateYear(noon(data.people.since))}` : '';
    renderOnline();
  }
  function renderOnline() {
    const list = data.online || []; number($('.ops-now [data-now]'), list.length); ops.classList.toggle('has-visitors', list.length > 0);
    const where = [...new Set(list.map(v => v.page))]; $('[data-now-note]').textContent = !list.length ? 'Nobody right now' : where.length === 1 ? `Looking at ${pageName(where[0])}` : `On ${where.slice(0, 2).map(pageName).join(', ')}${where.length > 2 ? ` and ${where.length - 2} more` : ''}`;
    renderPlaces(); front();
  }
  function renderPlaces() { const live = new Set((data.online || []).map(v => v.country)), codes = new Set(data.countries.map(c => c.label)); globe?.data([...data.countries.filter(c => c.label).map(c => ({ code: c.label, count: c.count, live: live.has(c.label) })), ...[...live].filter(c => c && !codes.has(c)).map(code => ({ code, count: 1, live: true }))]); }
  function renderSpark() {
    const box = $('[data-today-spark]'), hours = cache.get(data.today)?.hours; if (!hours) { box.replaceChildren(); return; }
    const most = Math.max(1, ...hours), hour = cache.get(data.today).hour; fill(box, hours.map((v, i) => el('i', { class: i > hour ? 'is-ahead' : i === hour ? 'is-now' : '', style: `--v:${(v / most).toFixed(3)}` })));
  }
  function renderCountries() {
    const got = new Map(data.countries.map(c => [c.label, c.count])), most = Math.max(1, ...markets.map(m => got.get(m.code) || 0));
    fill($('[data-markets]'), markets.map(m => { const n = got.get(m.code) || 0; return el('li', {}, el('button', { type: 'button', 'data-country': m.code, class: n ? '' : 'is-empty', onclick: () => pickCountry(m.code) }, el('b', { class: 'ops-code', text: m.code }), el('span', { class: 'ops-markets__name', text: m.short }), el('time', { 'data-zone': m.zone, text: zoned({ hour: '2-digit', minute: '2-digit' }, m.zone)(now()) }), el('strong', { text: count(n) }), el('span', { class: 'ops-bars__track' }, el('i', { style: `--v:${(n / most).toFixed(4)}` })))); }));
    bars($('[data-list="countries"]'), data.countries, { name: r => country(r.label), note: part, empty: 'No visitors in this period yet.', onPick: pickCountry, max: 5 });
    $('[data-period-note]').textContent = `Last ${data.range.days} days`;
  }

  /* Where visitors and leads come from, side by side, to see where an ad is worth its money. Only counted numbers, no guesses. */
  let allPlaces = false;
  function renderPlacesTable() {
    const { rows, since } = data.places, named = rows.filter(r => r.country), short = 8, total = data.totals.audience, targets = new Map(markets.map(m => [m.code, m.short]));
    const land = code => targets.get(code) || country(code), best = (list, key) => list.reduce((top, r) => key(r) > (top ? key(top) : 0) ? r : top, null), share = r => r.visits ? r.interested / r.visits : 0;
    const most = best(named, r => r.audience), keen = best(named.filter(r => r.visits >= 5), share), won = best(named, r => r.leads);
    fill($('[data-places-facts]'), [['Most visitors', most && land(most.country), most && people(most.audience)], ['Most interested', keen && land(keen.country), keen ? `${count(keen.interested)} of ${one(keen.visits, 'visit')} went to contact you` : 'Needs 5 visits from one country'], ['Most leads', won && land(won.country), won ? one(won.leads, 'lead') : 'No lead with a country yet']].map(([k, v, t]) => el('div', {}, el('dt', { text: k }), el('dd', { text: v || '–' }), el('dd', { class: 'ops-small', text: t || 'Nobody yet' }))));
    const early = $('[data-places-early]'); early.hidden = total >= window.CEREVIK.signals.ENOUGH; early.textContent = `Too early to choose a country for ads: ${people(total)} so far in this period.`;
    const top = Math.max(1, ...rows.map(r => r.audience)), shown = rows.filter(r => r.audience || r.country), cell = (label, value, note, cls = '') => el('span', { role: 'cell', class: `ops-places__cell${cls}`, 'data-label': label }, el('b', { text: value }), note && el('i', { text: note }));
    fill($('[data-places]'), shown.length ? shown.slice(0, allPlaces ? undefined : short).map(r => el('div', { role: 'row', class: 'ops-places__row' },
      el('span', { role: 'rowheader', class: 'ops-places__name' }, el('b', { text: land(r.country) }), targets.has(r.country) && el('i', { text: 'Target' })),
      el('span', { role: 'cell', class: 'ops-places__cell ops-places__people', 'data-label': 'Visitors' }, el('b', { text: count(r.audience) }), el('i', { text: percent(total ? r.audience / total : 0) }), el('span', { class: 'ops-bars__track' }, el('i', { style: `--v:${(r.audience / top).toFixed(4)}` }))),
      cell('Went to contact you', count(r.interested), r.visits ? `of ${one(r.visits, 'visit')}` : ''), cell('Leads', count(r.leads), '', r.leads ? ' is-won' : ''), cell('Looked at most after Home', r.page ? pageName(r.page) : '–', '', ' ops-places__page'))) : el('p', { class: 'ops-empty', text: 'No visitors in this period yet.' }));
    const more = $('[data-places-all]'); more.hidden = shown.length <= short; more.textContent = allPlaces ? 'Show fewer countries' : 'Show all countries';
    const got = new Set(named.map(r => r.country)), none = markets.filter(m => !got.has(m.code)).map(m => m.short), lost = rows.find(r => !r.country)?.leads || 0, day = since && dateYear(noon(since));
    $('[data-places-none]').textContent = none.length ? `Target countries without a visitor or lead in this period: ${none.join(', ')}.` : '';
    $('[data-places-note]').textContent = `Visitors are counted by country since ${dateYear(noon(data.since))}${day ? `, leads since ${day}` : ''}. ${lost ? `${one(lost, 'lead')} in your inbox ${lost === 1 ? 'has' : 'have'} no country, because ${lost === 1 ? 'it' : 'they'} came before that day or the network did not say. ` : ''}Leads are briefs in your inbox, without Trash, spam and newsletter signups. A visitor on a VPN shows the country of the VPN.`;
    $('[data-places-period]').textContent = `Last ${data.range.days} days`;
  }
  $('[data-places-all]').addEventListener('click', () => { allPlaces = !allPlaces; renderPlacesTable(); if (!allPlaces) jump('audience'); });

  const TONES = { strong: 'up', gem: 'star', weak: 'down', quiet: 'off', good: 'check', notice: 'dot', wait: 'clock' };
  function act(signal) {
    if (signal.page) { sheets.open('pages'); filter = 'all'; openPage = signal.page; renderPages(); const row = $(`[data-page="${CSS.escape(signal.page)}"]`); row?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); row?.classList.add('is-flash'); setTimeout(() => row?.classList.remove('is-flash'), 1800); }
    else if (signal.filter) { filter = signal.filter; renderPages(); sheets.open('pages'); jump('pages'); } else if (signal.jump) sheets.open(signal.jump);
    closeAlerts();
  }
  const jump = id => { const target = document.getElementById(id); if (!target) return; target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); };
  const signalCard = (s, compact) => el('li', { class: 'ops-signal', 'data-tone': s.tone }, el('span', { class: 'ops-signal__icon' }, icon(TONES[s.tone] || 'dot')), el('div', {}, el('h4', { text: s.title }), el('p', { text: s.text }), !compact && s.tip && el('p', { class: 'ops-signal__tip', text: s.tip }), (s.page || s.filter || s.jump) && el('button', { type: 'button', class: 'ops-link', onclick: () => act(s) }, s.page ? 'See the numbers' : s.filter ? 'Show these pages' : 'Show me', icon('go'))));
  function renderSignals() {
    report = assess({ pages: data.pages, before: data.pagesBefore, catalogue, audience: data.totals.audience });
    notes = signals(report, { days: data.range.days, total: data.totals, before: data.before, inbox: inboxView === 'inbox' ? inbox : [], seenInbox: store.get('cerevik-ops-inbox', now() - 3 * DAY), countries: data.countries, markets, formErrors: data.totals.formErrors, refused: data.access.refused });
    for (const key of ['strong', 'weak', 'news']) fill($(`[data-signals="${key}"]`), notes[key].map(s => signalCard(s)));
    $('[data-signals-note]').textContent = `Last ${data.range.days} days`; renderBell(); front();
  }
  /** What the front page may say about messages, problems and visitors. Trash is open: the messages stay as they were. */
  let mails = [];
  function front() {
    if (!data || !notes) return; const t = data.headline.today, y = data.headline.yesterday, seen = store.get('cerevik-ops-inbox', now() - 3 * DAY), list = data.online || [];
    if (inboxView === 'inbox') mails = inbox.filter(e => e.delivery !== 'held' && e.created > seen);
    const wrong = notes.all.filter(s => /^(mail|refused|form):/.test(s.id)), slow = notes.weak.find(s => s.page), [last] = mails;
    sheets.tell('site', { todo: [
      ...(last ? [{ rank: 10, title: mails.length === 1 ? `${last.payload.name || last.payload.email} wrote to you` : `${mails.length} new messages are waiting`, text: mails.length === 1 ? (last.kind === 'newsletter' ? 'A signup for your newsletter.' : last.payload.message || last.payload.services || '').slice(0, 140) : `The last one is from ${last.payload.name || last.payload.email}.`, button: mails.length === 1 ? 'Read it' : 'Read them', to: 'messages' }] : []),
      ...wrong.map(s => ({ rank: 15, title: s.title, text: s.text, button: 'Show me', on: () => act(s) })),
      ...(slow ? [{ rank: 60, title: `The page “${pageName(slow.page)}” needs work`, text: slow.tip || slow.text, button: 'See the numbers', on: () => act(slow) }] : [])],
    now: [{ rank: 1, name: 'Visitors today', value: count(t.audience), note: y ? `${count(y.audience)} yesterday by this time` : '', to: 'analytics' }, { rank: 2, name: 'On the website now', value: count(list.length), note: $('[data-now-note]').textContent, to: 'analytics/activity' }, { rank: 3, name: 'New messages', value: count(mails.length), note: mails.length ? 'Not opened yet' : 'You have seen them all', to: 'messages' }] });
  }

  const STATES = { strong: ['Strong', 'up'], gem: ['Holds attention', 'star'], steady: ['Steady', 'check'], weak: ['Needs work', 'down'], quiet: ['Almost unseen', 'off'], unseen: ['No visitors', 'off'], new: ['Too early', 'clock'], none: ['Not judged', 'flat'] };
  const matches = { all: () => true, strong: r => ['strong', 'gem'].includes(r.status), weak: r => r.issues.some(i => !['quiet', 'unseen'].includes(i.id)), quiet: r => r.status === 'quiet', unseen: r => r.kind === 'page' && !r.audience };
  function renderPages() {
    const box = $('[data-pages]'), most = Math.max(1, ...report.rows.map(r => r.audience)), key = { audience: r => r.audience, time: r => r.time ?? -1, depth: r => r.depth ?? -1, leave: r => r.leave ?? -1, change: r => r.change ?? -Infinity }[sort];
    let rows = report.rows.filter(matches[filter]).sort((a, b) => key(b) - key(a) || b.audience - a.audience || b.views - a.views || a.name.localeCompare(b.name));
    const more = $('[data-pages-all]'), short = innerWidth < 720 ? 6 : 12; if (rows.findIndex(r => r.path === openPage) >= short) allPages = true;
    more.hidden = rows.length <= short + 1; more.textContent = allPages ? 'Show fewer pages' : `Show all ${rows.length} pages`; if (!allPages && !more.hidden) rows = rows.slice(0, short);
    $$('[data-filter]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.filter === filter)); b.lastElementChild.textContent = report.rows.filter(matches[b.dataset.filter]).length; });
    $$('[data-sort]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sort === sort)));
    $('[data-pages-note]').textContent = `${catalogue.length} pages, last ${data.range.days} days`;
    if (!rows.length) { fill(box, el('p', { class: 'ops-empty', text: filter === 'strong' ? 'No strong pages to show yet.' : 'No pages in this group. That is good news.' })); return; }
    const cell = (label, value, extra = '') => el('span', { role: 'cell', class: `ops-page__cell${extra}`, 'data-label': label }, typeof value === 'string' ? el('b', { text: value }) : value);
    fill(box, rows.map((r, i) => {
      const open = openPage === r.path, [word, mark] = STATES[r.status || 'none'], id = `page-${i}`;
      const share = data.totals.audience ? r.audience / data.totals.audience : 0;
      const main = el('div', { role: 'row', class: 'ops-page__row' },
        el('span', { role: 'cell', class: 'ops-page__name' }, el('button', { type: 'button', 'aria-expanded': String(open), 'aria-controls': id, onclick: () => { openPage = open ? '' : r.path; renderPages(); $(`[data-page="${CSS.escape(r.path)}"] button`)?.focus({ preventScroll: true }); } }, el('b', { text: r.name }), el('i', { text: r.path }), icon('plus'))),
        el('span', { role: 'cell', class: 'ops-page__state' }, el('span', { class: 'ops-state', 'data-state': r.status || 'none' }, icon(mark), word), r.status === 'strong' && r.issues.length ? el('span', { class: 'ops-state', 'data-state': 'weak', title: r.issues[0].text }, icon('dot'), 'One thing to fix') : null),
        el('span', { role: 'cell', class: 'ops-page__people', 'data-label': 'People' }, el('b', { text: count(r.audience), 'data-unit': r.audience === 1 ? 'person' : 'people' }), el('span', { class: 'ops-bars__track' }, el('i', { style: `--v:${(r.audience / most).toFixed(4)}` }))),
        cell('Time', brief(r.time)), cell('Down', r.depth === null ? '–' : percent(r.depth / 100)), cell('Left here', r.leave === null ? '–' : percent(r.leave), r.issues.some(x => x.id === 'leave') ? ' is-weak' : ''),
        cell('Change', r.change === null ? '–' : r.change > 0 ? `+${count(r.change)}` : r.change < 0 ? `−${count(-r.change)}` : '0', r.change > 0 ? ' is-up' : r.change < 0 ? ' is-down' : ''));
      const details = open && el('div', { class: 'ops-page__more', id },
        r.issues.length ? el('ul', {}, r.issues.map(x => el('li', {}, el('b', { text: x.text }), el('span', { text: x.tip })))) : el('p', { text: r.status === 'strong' ? 'This page works. Link from here to a page that needs visitors.' : r.kind !== 'page' ? 'This page is listed but not judged.' : r.status === 'new' ? `The panel judges pages once ${window.CEREVIK.signals.ENOUGH} people have visited in this period.` : 'Nothing to fix here.' }),
        el('dl', { class: 'ops-facts' }, [['Share of your audience', percent(share)], ['Times opened', count(r.views)], ['Visits that ended here', count(r.exits)], ['Opened in Arabic', count(r.arabic)]].map(([k, v]) => el('div', {}, el('dt', { text: k }), el('dd', { text: v })))),
        el('a', { class: 'ops-link', href: r.path === '/' ? './' : r.path.slice(1), target: '_blank', rel: 'noopener' }, 'Open this page', icon('out')));
      return el('article', { class: `ops-page${open ? ' is-open' : ''}`, 'data-page': r.path, 'data-state': r.status || 'none' }, main, details);
    }));
  }
  $$('[data-filter]').forEach(b => b.addEventListener('click', () => { filter = b.dataset.filter; openPage = ''; renderPages(); }));
  $$('[data-sort]').forEach(b => b.addEventListener('click', () => { sort = b.dataset.sort; renderPages(); }));
  $('[data-pages-all]').addEventListener('click', () => { allPages = !allPages; openPage = ''; renderPages(); if (!allPages) jump('pages'); });

  const DETAIL = { email: 'the email address', phone: 'the phone number', whatsapp: 'WhatsApp', assistant: 'AI agent' };
  function sentence(e) {
    const on = pageName(e.page);
    switch (e.event) {
      case 'page_view': return ['opened ', on];
      case 'lead_click': return ['went to Contact from ', on];
      case 'contact_click': return [`tapped ${DETAIL[e.target] || 'a contact link'} on `, on];
      case 'widget_open': return [`opened ${e.target === 'assistant' ? 'the AI agent' : 'the WhatsApp window'} on `, on];
      case 'form_start': return ['started the project form on ', on];
      case 'form_step': return ['moved on in the project form on ', on];
      case 'form_submit': return ['sent an enquiry from ', on];
      case 'form_error': return ['could not send the form on ', on];
      case 'newsletter_submit': return ['joined the newsletter on ', on];
      case 'newsletter_error': return ['could not join the newsletter on ', on];
      case 'design_select': return [`chose design ${e.target || ''} on `, on];
      default: return [`${e.event} on `, on];
    }
  }
  const GOOD = new Set(['form_submit', 'newsletter_submit', 'contact_click', 'lead_click', 'form_start', 'design_select', 'widget_open']), BAD = new Set(['form_error', 'newsletter_error']);
  const feedLine = (e, fresh) => { const [verb, page] = sentence(e); return el('li', { class: `${fresh ? 'is-fresh ' : ''}${GOOD.has(e.event) ? 'is-good' : BAD.has(e.event) ? 'is-bad' : ''}` }, el('time', { text: clockFull(e.ts), title: stamp(e.ts) }), el('b', { class: 'ops-code', text: e.country || '··', title: country(e.country) }), el('span', {}, verb, el('em', { text: page })), el('i', { text: `${e.device} ${e.tag || ''}` })); };
  function renderFeed() {
    const box = $('[data-feed]'); if (!data.feed.length) { fill(box, el('li', { class: 'ops-empty', text: 'Waiting for the first visitor. New activity appears here by itself.' })); return; }
    let last = ''; const lines = []; for (const e of data.feed) { const d = dateWeek(e.ts); if (d !== last) { lines.push(el('li', { class: 'ops-feed__day', text: d === dateWeek(now()) ? 'Today' : d })); last = d; } lines.push(feedLine(e)); } fill(box, lines);
    $('[data-feed-note]').textContent = 'Philippine time';
  }
  function renderFunnel() {
    const t = data.totals, steps = [['Visits', t.visits, 'came to the website'], ['Interested', t.interested, 'opened Contact or tapped a contact link'], ['Started the form', t.formStarts, 'began to write to you'], ['Sent an enquiry', t.sent, 'reached your inbox']];
    fill($('[data-funnel]'), steps.map(([name, value, note], i) => el('li', {}, el('span', { class: 'ops-funnel__bar', style: `--v:${(t.visits ? value / t.visits : 0).toFixed(4)}` }), el('b', { text: count(value) }), el('div', {}, el('strong', { text: name }), el('span', { text: note })), i ? el('i', { text: t.visits ? percent(value / t.visits) : '–' }) : el('i'))));
  }
  const ACTIONS = { lead_click: 'Went to Contact', form_start: 'Started the form', form_step: 'Next step in the form', form_submit: 'Sent an enquiry', form_error: 'Form failed', newsletter_submit: 'Joined the newsletter', newsletter_error: 'Newsletter failed', design_select: 'Chose a White Label design', contact_click: 'Tapped a contact link', widget_open: 'Opened a chat window', ad_visit: 'Came from an ad' };
  function renderLists() {
    const merged = new Map(); for (const s of data.sources) { const name = source(s.label); merged.set(name, (merged.get(name) || 0) + s.count); }
    bars($('[data-list="sources"]'), [...merged].map(([label, n]) => ({ label, count: n })).sort((a, b) => b.count - a.count), { note: part, empty: 'No visits in this period yet.' });
    bars($('[data-list="devices"]'), data.devices, { note: part, empty: 'No visits in this period yet.' });
    fill($('[data-admin-actions]'), data.actions.length ? data.actions.map(a => el('tr', {}, [ACTIONS[a.event] || a.event, pageName(a.page), DETAIL[a.target] || (a.target === 'contact' ? '' : a.target) || '–', count(a.count)].map(v => el('td', { text: v })))) : el('tr', {}, el('td', { colspan: 4, text: 'No clicks or form activity in this period yet.' })));
  }
  // ── Landing pages: what each one brings, and when Google was there ──
  function renderLanding() {
    const rows = new Map((data.landing || []).map(r => [r.page, r]));
    const overview = $('[data-landing-overview]');
    if (!rows.size) fill(overview, el('p', { class: 'ops-empty', text: 'Landing-page report is temporarily unavailable.' }));
    else {
      const sum = name => [...rows.values()].reduce((n, r) => n + Number(r[name] || 0), 0);
      fill(overview, el('p', { class: 'cr-convert__period', text: `Last ${data.range.days} days · all ${rows.size} landing pages` }),
        el('dl', { class: 'cr-convert__grid' }, [['Quote requests', sum('requests')], ['Measured page visits', sum('visits')], ['WhatsApp visits', sum('whatsapp')], ['Interested visits', sum('interested')]].map(([name, n]) => el('div', {}, el('dt', { text: name }), el('dd', { text: count(n) })))),
        el('p', { class: 'cr-convert__note', text: 'Requests are saved inbox enquiries. Other totals count measured visits per page; one visit may appear on multiple pages. WhatsApp taps do not prove a message was sent.' }));
    }
    $$('[data-landing]').forEach(card => {
      const r = rows.get(card.dataset.landing), result = $('[data-landing-result]', card), google = $('[data-landing-google]', card), link = $('[data-landing-copy]', card).dataset.landingCopy;
      if (!r) { fill(result, el('p', { class: 'ops-empty', text: 'The numbers cannot be read right now. The page itself is not affected.' })); google.replaceChildren(); return; }
      const from = new Map(); for (const s of r.sources) { const name = source(s.label); from.set(name, (from.get(name) || 0) + s.count); }
      const ways = [...from].sort((a, b) => b[1] - a[1]).slice(0, 3), most = Math.max(1, r.visits || 0, r.viewedStarts || 0, r.whatsapp || 0, r.other || 0), period = `the last ${data.range.days} days`;
      const note = !r.requests ? `None in ${period}` : `Saved in your inbox · ${period}`;
      fill(result, el('p', { class: 'cr-land__won' }, el('strong', { text: count(r.requests) }), el('span', {}, el('b', { text: r.requests === 1 ? 'request' : 'requests' }), el('i', { text: note })), r.requests > 0 && el('a', { class: 'ops-link', href: card.dataset.landing === '/business-partnership' && sheets.may('partnerships') ? '#partnerships' : '#messages' }, 'Read them', icon('go'))),
        el('dl', { class: 'cr-land__way' }, [['Measured page visits', r.visits], ['Started the form', r.viewedStarts], ['Tapped WhatsApp', r.whatsapp], ['Tapped phone or email', r.other]].map(([name, n]) => el('div', { style: `--v:${((n || 0) / most).toFixed(4)}` }, el('dt', { text: name }), el('dd', { text: count(n) })))),
        el('p', { class: 'cr-convert__rate', text: r.visits ? `${percent((r.interested || 0) / r.visits)} showed contact intent · ${count(r.audience)} counted visitors` : 'Not enough measured visits to calculate contact intent.' }),
        el('p', { class: 'cr-convert__rate', text: r.campaigns?.length ? `Tagged social visits: ${r.campaigns.map(c => `${CAMPAIGN_CHANNELS[c.channel] || c.channel} ${count(c.count)}`).join(' · ')}` : 'No measured tagged social visits in this period.' }),
        el('p', { class: 'cr-land__from', text: ways.length ? `From ${ways.map(([name, n]) => `${name === 'Direct or unknown' ? 'direct links' : name} ${count(n)}`).join(', ')}` : 'Nobody has opened it yet. Put the link into a post.' }));
      const seen = r.google || r.googleArabic, arabic = !seen ? 'It comes by itself.' : r.google && r.googleArabic ? `Arabic page: ${stamp(r.googleArabic)}` : r.google ? 'Arabic page: not yet' : 'English page: not yet';
      google.classList.toggle('is-seen', seen > 0);
      fill(google, icon(seen ? 'check' : 'clock'), el('p', {}, el('b', { text: seen ? `Google was here on ${stamp(seen)}` : 'Google has not been here yet' }), el('i', { text: arabic }),
        seen ? el('a', { class: 'ops-link', href: `https://www.google.com/search?q=${encodeURIComponent(`site:${link.replace('https://', '')}`)}`, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'See the page on Google' }, 'See it', icon('out')) : el('button', { type: 'button', class: 'ops-link', onclick: askGoogle }, 'Ask it to come', icon('go'))));
    });
  }
  function askGoogle() { const box = $('[data-landing-ask]'); box.open = true; box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); $('summary', box).focus({ preventScroll: true }); }
  $$('[data-landing-copy]').forEach(b => {
    const word = $('span', b), usual = word.textContent; let timer;
    b.addEventListener('click', async () => {
      let done = true; try { await navigator.clipboard.writeText(b.dataset.landingCopy); } catch { done = false; getSelection().selectAllChildren($('.cr-land__link', b.closest('.cr-land'))); }
      word.textContent = done ? 'Copied' : 'Link marked'; $('[data-landing-say]').textContent = done ? 'The link is copied.' : 'The link is marked. Copy it with the keys or the menu of your device.';
      clearTimeout(timer); timer = setTimeout(() => { word.textContent = usual; }, 2400);
    });
  });

  // Build the same URL for every card; the channel and language are selected from fixed values.
  $$('[data-campaign-link]').forEach(box => {
    const card = box.closest('[data-landing]'), base = $('[data-landing-copy]', card).dataset.landingCopy;
    const channel = $('[data-campaign-channel]', box), lang = $('[data-campaign-language]', box), url = $('[data-campaign-url]', box), button = $('[data-campaign-copy]', box), word = $('span', button);
    const update = () => {
      const address = new URL(base), slug = address.pathname.replace(/^\//, '');
      address.pathname = lang.value === 'ar' ? `/ar/${slug}` : `/${slug}`;
      address.search = new URLSearchParams({utm_source: Object.hasOwn(CAMPAIGN_CHANNELS, channel.value) ? channel.value : 'linkedin', utm_medium: 'organic_social', utm_campaign: slug, utm_content: lang.value === 'ar' ? 'ar' : 'en'}).toString();
      url.value = address.href;
    };
    channel.addEventListener('change', update); lang.addEventListener('change', update); update();
    let timer;
    button.addEventListener('click', async () => {
      let done = true; try { await navigator.clipboard.writeText(url.value); } catch { done = false; url.focus(); url.select(); }
      word.textContent = done ? 'Copied' : 'Link selected';
      $('[data-landing-say]').textContent = done ? 'The tracked campaign link is copied.' : 'The tracked link is selected. Copy it using your device.';
      clearTimeout(timer); timer = setTimeout(() => { word.textContent = 'Copy tracked link'; }, 2400);
    });
  });

  let accessView = 'recent', accessMember = '', accessBusy = false;
  const accessSelected = new Set(), accessKey = e => `${e.id}:${e.ts}`;
  const accessRows = () => accessView === 'archive' ? (data?.access?.archived || []) : (data?.access?.log || []);
  function accessButtons() {
    const rows = accessRows(), check = $('[data-access-all]'), action = $('[data-access-action]'), inputs = $$('[data-access-log] input');
    check.disabled = accessBusy || !rows.length; check.checked = Boolean(rows.length && rows.every(e => accessSelected.has(accessKey(e)))); check.indeterminate = !check.checked && rows.some(e => accessSelected.has(accessKey(e)));
    action.disabled = accessBusy || !accessSelected.size;
    action.classList.toggle('ops-button--bad', accessView !== 'archive');
    action.textContent = accessView === 'archive' ? 'Restore selected' : 'Delete selected';
    inputs.forEach(input => { input.checked = accessSelected.has(input.dataset.accessId); input.disabled = accessBusy; });
    $$('[data-access-view]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.accessView === accessView)); b.disabled = accessBusy; });
  }
  function renderAccess() {
    const a = data.access, words = { opened: ['Opened', 'check'], refused: ['Wrong password', 'down'], code: ['Wrong code', 'down'], phone: ['Phone connected', 'check'], removed: ['Login deleted', 'off'], locked: ['Locked for 15 minutes', 'off'] };
    if (accessMember !== a.member) { accessMember = a.member; accessView = 'recent'; accessSelected.clear(); $('[data-access-status]').textContent = ''; }
    fill($('[data-access-facts]'), [['Signed in now', one(a.sessions, 'device')], ['Refused, last 24 hours', count(a.refused)], ...(a.member ? [['You are', a.member]] : []), ['Your session ends', stamp(a.expires)]].map(([k, v]) => el('div', {}, el('dt', { text: k }), el('dd', { text: v }))));
    $('[data-access-tools]').hidden = !a.may?.includes('settings');
    const rows = accessRows(); for (const id of accessSelected) if (!rows.some(e => accessKey(e) === id)) accessSelected.delete(id);
    fill($('[data-access-log]'), rows.length ? rows.map(e => {
      const label = `${words[e.result]?.[0] || e.result}${e.member ? (e.result === 'opened' ? ' by ' : ' for ') + e.member : ''}`, id = accessKey(e);
      return el('li', { 'data-result': e.result }, el('input', { type: 'checkbox', 'data-access-id': id, 'aria-label': `Select ${label}, ${stamp(e.ts)}`, onchange: event => { event.target.checked ? accessSelected.add(id) : accessSelected.delete(id); accessButtons(); } }), icon(words[e.result]?.[1] || 'dot'), el('b', { text: label }), el('span', { text: `${country(e.country)}, ${e.device}` }), el('time', { text: stamp(e.ts) }));
    }) : el('li', { class: 'ops-empty', text: accessView === 'archive' ? 'No archived entries.' : 'No recent entries to show.' }));
    $('[data-access-note]').textContent = accessView === 'archive' ? 'Restore selected entries to History. Security records stay intact.' : 'Deleted entries move to Archive. Security records stay intact.';
    accessButtons();
  }
  $$('[data-access-view]').forEach(b => b.addEventListener('click', () => { accessView = b.dataset.accessView; accessSelected.clear(); $('[data-access-status]').textContent = ''; if (data) renderAccess(); }));
  $('[data-access-all]').addEventListener('change', e => { accessSelected.clear(); if (e.target.checked) accessRows().forEach(row => accessSelected.add(accessKey(row))); accessButtons(); });
  $('[data-access-action]').addEventListener('click', async () => {
    if (accessBusy || !accessSelected.size || !data) return;
    const member = data.access.member, action = accessView === 'archive' ? 'restore' : 'archive', ids = accessRows().filter(e => accessSelected.has(accessKey(e))).map(({ id, ts }) => ({ id, ts })), say = $('[data-access-status]');
    accessBusy = true; say.textContent = ''; accessButtons();
    try {
      const next = await api('access-view', { action, ids });
      if (!data || data.access.member !== member) return;
      data.access = next; accessSelected.clear(); say.textContent = action === 'archive' ? 'Moved to Archive. The security log is unchanged.' : 'Selected entries restored.';
    } catch (e) { if (e.status === 401) fail(e); else say.textContent = e.message; }
    finally { accessBusy = false; if (data) renderAccess(); }
  });

  // ── The visitors of one day, one line each, the newest first ──
  let guests = null, guestDay = '', guestMost = 25, guestAsk = 0, guestKey = '', spot = ''; const unfolded = new Set(), LINE = 8;
  const seconds = n => el('i', { text: brief(n) });
  /** The pages in the order they were opened. A page that was only loaded again is one step, not two. */
  const stepsOf = p => p.pages.reduce((steps, s) => { const last = steps.at(-1); if (last?.page === s.page) last.seconds += s.seconds; else steps.push({ ...s }); return steps; }, []);
  function guestRow(p) {
    const steps = stepsOf(p), id = `${p.from} ${p.country} ${p.device}`, open = unfolded.has(id) || steps.length <= LINE + 1, last = steps.at(-1), counted = guests.widgetsSince && dayName(guests.widgetsSince) <= guests.day;
    const did = [p.form === 'sent' ? 'Sent the project form' : p.form && 'Started the project form, did not send it', p.contact.length && `Tapped ${p.contact.map(c => DETAIL[c] || 'a contact link').join(' and ')}`].filter(Boolean);
    const cell = (name, props, ...kids) => el('div', { role: 'cell', 'data-name': name, ...props }, ...kids), chat = (name, yes, text) => cell(name, { class: 'ops-guest__chat', 'data-yes': yes }, yes && icon('check'), el('span', { text: counted || yes ? text : '–', title: counted || yes ? false : 'Not counted on that day yet' }));
    return el('div', { role: 'row', class: 'ops-guest', 'data-here': p.here },
      cell('Visitor', { class: 'ops-guest__who' }, el('b', { class: 'ops-code', text: p.country || '··', 'aria-hidden': 'true' }), el('div', {}, el('strong', { text: country(p.country) }), el('span', { text: `${clockShort(p.from)}, ${p.device.toLowerCase() || 'unknown device'}` }), el('span', { text: `${p.source ? `From ${source(p.source)}` : source('')}${p.back ? ', was here before' : ''}` }))),
      cell('Time', { class: 'ops-guest__time' }, el('strong', { text: brief(p.seconds) }), el('span', { text: `${one(p.pages.length, 'page')}${p.visits > 1 ? `, ${p.visits} visits` : ''}` })),
      cell('Pages', { class: 'ops-guest__path' }, el('ol', {}, (open ? steps : steps.slice(0, LINE)).map(s => el('li', { title: s.page }, el('span', { text: pageName(s.page) }), seconds(s.seconds))), !open && el('li', {}, el('button', { type: 'button', class: 'ops-link', text: `${steps.length - LINE} more`, onclick: () => { unfolded.add(id); renderGuests(true); } }))), did.length > 0 && el('p', { text: did.join('. ') })),
      cell(p.here ? 'Now on' : 'Left from', { class: 'ops-guest__left' }, p.here && el('span', { class: 'ops-guest__here', text: 'Still here' }), el('strong', { text: last ? pageName(last.page) : '–' }), !p.here && last && el('span', { text: `after ${brief(last.seconds)}` })),
      chat('AI agent', p.agent > 0, p.agent ? p.agent > 1 ? `Opened ${p.agent} times` : 'Opened' : 'No'),
      chat('WhatsApp', p.wrote > 0 || p.whatsapp > 0, p.wrote ? 'Went to WhatsApp' : p.whatsapp ? p.whatsapp > 1 ? `Opened ${p.whatsapp} times` : 'Opened' : 'No'));
  }
  function renderGuests(force) {
    const g = guests, t = g.totals, today = g.day === g.today, begun = g.widgetsSince && dayName(g.widgetsSince) <= g.day, widget = n => begun ? count(n) : '–';
    $('[data-guest-title]').textContent = today ? 'Visitors today' : `Visitors on ${dateLong(noon(g.day))}`; number($('[data-guest-total]'), t.audience || 0); $('[data-guest-unit]').textContent = t.audience === 1 ? 'visitor' : 'visitors';
    fill($('[data-guest-facts]'), [['Average time', t.audience ? brief((t.seconds || 0) / t.audience) : '–'], ['Pages opened', count(t.views)], ['Opened the AI agent', widget(t.agentOpened)], ['Opened WhatsApp', widget(t.whatsappOpened)], ['Went on to WhatsApp', count(t.whatsappSent)], ['Sent a request', count(t.submissions)]].map(([k, v]) => el('div', {}, el('dt', { text: k }), el('dd', { text: v }))));
    const input = $('[data-guest-day]'); if (document.activeElement !== input) Object.assign(input, { max: g.today, min: shift(g.today, -89), value: g.day });
    $('[data-guest-step="1"]').disabled = g.day >= g.today; $('[data-guest-step="-1"]').disabled = g.day <= shift(g.today, -89);
    const key = JSON.stringify([g.day, g.visitors]); if (force || key !== guestKey) { guestKey = key; fill($('[data-guests]'), g.visitors.length ? g.visitors.map(guestRow) : el('p', { class: 'ops-empty', text: !g.measured ? 'This day was not measured.' : today ? 'Nobody yet today. New visitors appear here by themselves.' : 'Nobody visited on this day.' })); }
    const all = $('[data-guest-all]'), rest = t.audience - g.visitors.length; all.hidden = rest < 1 || guestMost >= 300; all.textContent = `Show ${t.audience > 300 ? 'the newest 300' : `all ${count(t.audience)}`}`;
    $('[data-guest-note]').textContent = `${g.widgetsSince && dayName(g.widgetsSince) >= g.day ? `Whether somebody opened the AI agent or WhatsApp is counted since ${stamp(g.widgetsSince)}. ` : ''}Philippine time. The time runs only while a page is really in view. Robots, your own devices and visitors who pressed Decline on the cookie question are not in this list.`;
  }
  async function loadGuests(next = guestDay || data?.today, quiet = false) {
    if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(next) || next > data.today || next < shift(data.today, -89)) return;
    if (next !== guestDay) { guestMost = 25; unfolded.clear(); } guestDay = next; const ticket = ++guestAsk, box = $('.ops-guests'); if (!quiet) box.classList.add('is-loading');
    try { const result = await api(`visitors?date=${next}&most=${guestMost}`); if (ticket !== guestAsk || !data) return; guests = result; renderGuests(); } catch (e) { if (ticket === guestAsk && (!quiet || e.status === 401)) fail(e); } finally { if (ticket === guestAsk) box.classList.remove('is-loading'); }
  }
  $$('[data-guest-step]').forEach(b => b.addEventListener('click', () => loadGuests(shift(guestDay, Number(b.dataset.guestStep)))));
  $('[data-guest-day]').addEventListener('change', event => loadGuests(event.target.value)); $('[data-guest-day]').addEventListener('blur', event => { if (guestDay) event.target.value = guestDay; });
  $('[data-guest-all]').addEventListener('click', () => { guestMost = 300; loadGuests(guestDay); });
  const watching = () => spot === 'analytics/visitors';
  document.addEventListener('cerevik:page', e => { spot = `${e.detail.page}/${e.detail.part}`; if (watching()) loadGuests(guestDay || undefined, Boolean(guests)); });

  function drawDays() {
    const rows = dayRows(), box = $('[data-chart="days"]'), total = data.totals.audience, n = rows.length, full = rows.filter(r => r.measured && r.day !== data.today), average = full.length >= 5 ? full.reduce((t, r) => t + r.audience, 0) / full.length : 0, narrow = box.clientWidth < 520;
    const every = n <= 7 ? 1 : n <= 30 ? (narrow ? 7 : 5) : (narrow ? 30 : 14);
    if (!box.hidden) columns(box, { height: narrow ? 210 : 268, selected: rows.findIndex(r => r.day === day), average, every: n > 7, items: rows.map((r, i) => ({ ...r, value: r.audience, tick: i === n - 1 ? 'Today' : (n - 1 - i) % every === 0 && (n - 1 - i) >= every * (n > 7 ? .6 : 0) ? (n <= 7 ? zoned({ weekday: 'short' })(noon(r.day)) : dateShort(noon(r.day))) : '' })),
      rows: r => [[people(r.audience), r.day === data.today ? 'today so far' : dateWeek(noon(r.day))], ...(r.measured ? [[one(r.visits, 'visit'), one(r.views, 'page') + ' opened'], ...(split(r) ? [[split(r), '']] : []), ...(r.enquiries ? [[one(r.enquiries, 'enquiry', 'enquiries'), '']] : [])] : [['', 'not measured yet']])], onPick: i => pickDay(rows[i].day) });
    if (!total && !box.hidden) box.append(el('p', { class: 'ops-chart__empty', text: 'Your first visitors will appear here.' }));
    table('days', ['Day', 'People', 'New', 'Returning', 'Visits', 'Pages opened', 'Enquiries'], [...rows].reverse().map(r => [dateWeek(noon(r.day)), count(r.audience), ...['fresh', 'back'].map(k => data.people?.since && r.day >= data.people.since ? count(r[k]) : '–'), count(r.visits), count(r.views), count(r.enquiries)]));
    number($('[data-period-total]'), total);
    fill($('[data-period-sum]'), `${total === 1 ? 'person' : 'people'} in the last ${n} days`, data.before && data.before.audience ? el('em', { class: total >= data.before.audience ? 'is-up' : 'is-down', text: `${total >= data.before.audience ? '+' : '−'}${percent(Math.abs(total - data.before.audience) / data.before.audience)} against the ${n} days before` }) : null);
    $('[data-days-note]').textContent = `${dateShort(noon(data.range.from))} to ${dateShort(noon(data.today))}`;
  }
  /** Seven days by the hours of the day. The brighter, the more visits. */
  const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  function drawHeat() {
    const box = $('[data-heat]'), wide = box.clientWidth > 560, size = wide ? 1 : 3, cols = 24 / size, grid = WEEK.map(() => Array(cols).fill(0)), clock = Array(24).fill(0);
    for (const h of data.hours) { grid[(h.weekday + 6) % 7][Math.floor(h.hour / size)] += h.visits; clock[h.hour] += h.visits; }
    const most = Math.max(1, ...grid.flat()), all = clock.reduce((a, b) => a + b, 0), pair = clock.map((v, i) => v + (clock[i + 1] || 0)), best = pair.indexOf(Math.max(...pair)), two = n => `${String(n % 24).padStart(2, '0')}:00`;
    box.style.setProperty('--cols', cols);
    fill(box, grid.flatMap((row, d) => [el('i', { text: WEEK[d] }), ...row.map((v, i) => { const cell = el('span', { style: `--v:${(v / most).toFixed(3)}` }); cell.addEventListener('pointerenter', () => showBubble([[one(v, 'visit'), `${WEEK[d]}, ${two(i * size)} to ${two((i + 1) * size)}`]], cell.getBoundingClientRect())); cell.addEventListener('pointerleave', hideBubble); return cell; })]),
      el('i'), Array.from({ length: cols }, (_, i) => el('time', { text: (i * size) % 6 === 0 ? String(i * size).padStart(2, '0') : '' })));
    const note = $('[data-hours-note]');
    if (all < 20) { note.textContent = 'After about 20 visits you can see here when people come.'; box.setAttribute('aria-label', 'Not enough visits yet.'); return; }
    fill(note, 'Most visits arrive between ', el('b', { text: `${two(best)} and ${two(best + 2)}` }), ' in the Philippines. A good time to post.');
    box.setAttribute('aria-label', `Visits by weekday and hour. Busiest between ${two(best)} and ${two(best + 2)}, Philippine time.`);
  }
  function drawHours() {
    if (!dayData) return; const box = $('[data-chart="hours"]'), d = dayData;
    if (!box.hidden) columns(box, { height: 168, items: d.hours.map((v, i) => ({ value: i > d.hour ? 0 : v, before: d.before ? d.hoursBefore[i] : 0, tick: i % 6 === 0 ? `${String(i).padStart(2, '0')}:00` : '', i })),
      rows: r => [[r.i > d.hour ? 'Still to come' : people(r.value), `${String(r.i).padStart(2, '0')}:00 to ${String((r.i + 1) % 24).padStart(2, '0')}:00`, r.i > d.hour ? '' : 'is-day'], ...(d.before ? [[count(d.hoursBefore[r.i]), 'the day before', 'is-before']] : [])] });
    table('hours', ['Hour', 'People', 'The day before'], d.hours.map((v, i) => [`${String(i).padStart(2, '0')}:00`, i > d.hour ? '–' : count(v), d.before ? count(d.hoursBefore[i]) : '–']));
  }
  function draw() { if (data && ops.dataset.state === 'open') { drawDays(); drawHours(); drawHeat(); } }

  function renderDay() {
    const d = dayData, t = d.totals, title = d.current ? `Today, ${dateLong(noon(d.day)).replace(/^\w+,? /, '')}` : dateLong(noon(d.day));
    $('[data-day-title]').textContent = title; number($('[data-day-audience]'), t.audience || 0); $('[data-day-unit]').textContent = t.audience === 1 ? 'person' : 'people';
    delta($('[data-day-delta]'), t.audience || 0, d.before ? d.before.audience || 0 : null, { words: d.current ? 'yesterday by this time' : 'the day before', none: 'The day before was not measured' });
    fill($('[data-day-facts]'), [...(d.people?.since && d.day >= d.people.since ? [['New', count(t.fresh)], ['Returning', count(t.back)]] : []), ['Visits', count(t.visits)], ['Pages opened', count(t.views)], ['Time per visit', t.timed ? brief(t.seconds / t.timed) : '–'], ['Enquiries', count(t.submissions)]].map(([k, v]) => el('div', {}, el('dt', { text: k }), el('dd', { text: v }))));
    bars($('[data-day-pages]'), d.pages.map(p => ({ label: p.page, count: p.audience })), { name: r => pageName(r.label), empty: 'No pages opened.', max: 5 });
    bars($('[data-day-countries]'), d.countries, { name: r => country(r.label), empty: 'No visitors.', max: 5 });
    $('[data-day-key]').textContent = d.current ? 'Today' : 'This day'; $('.ops-legend .is-before').hidden = !d.before;
    const input = $('[data-day-input]'); if (document.activeElement !== input) Object.assign(input, { max: data.today, min: shift(data.today, -89), value: d.day });
    $('[data-day-step="1"]').disabled = d.day >= data.today; $('[data-day-step="-1"]').disabled = d.day <= shift(data.today, -89);
    drawHours();
  }
  let asked = 0;
  async function pickDay(next, quiet = false) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(next) || next > data.today || next < shift(data.today, -89)) return;
    day = next; if (!quiet) drawDays(); const ticket = ++asked, box = $('[data-day]');
    if (cache.has(day) && day !== data.today) { dayData = cache.get(day); renderDay(); return; }
    box.classList.add('is-loading');
    try { const result = await api(`day?date=${day}`); cache.set(result.day, result); if (result.day === data?.today) renderSpark(); if (ticket !== asked || !data) return; dayData = result; renderDay(); } catch (e) { if (ticket === asked) fail(e); } finally { if (ticket === asked) box.classList.remove('is-loading'); }
  }
  /** While a date is being typed the box is left alone. A date that was not finished gives way to the shown day. */
  $('[data-day-input]').addEventListener('change', event => pickDay(event.target.value)); $('[data-day-input]').addEventListener('blur', event => { if (day) event.target.value = day; });
  $$('[data-day-step]').forEach(b => b.addEventListener('click', () => pickDay(shift(day, Number(b.dataset.dayStep)))));
  $('[data-chart="days"]').addEventListener('keydown', event => { const by = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -7, ArrowUp: 7, Home: -999, End: 999 }[event.key]; if (!by) return; event.preventDefault(); const next = by === -999 ? data.range.from : by === 999 ? data.today : shift(day, by); if (next >= data.range.from && next <= data.today) pickDay(next); });

  // ── Inbox ──
  const MAIL = { queued: ['Email on its way', 'wait'], sending: ['Sending email', 'wait'], deferred: ['Email not sent', 'bad'], accepted: ['Email sent', 'good'], 'activation-required': ['Email needs activation', 'bad'], held: ['Looks like spam', 'wait'], whatsapp: ['WhatsApp', 'good'] };
  const FIELDS = { name: 'Name', email: 'Email', company: 'Company', phone: 'Phone', services: 'Services', budget: 'Budget', timeline: 'Timeline', source: 'Found CEREVIK through', links: 'Links', files: 'Files', ref: 'Reference', ad: 'Came from the ad', message: 'Message' };
  /* What a client attached. Pictures open in a new tab, everything else is saved to this computer. */
  function filesOf({ payload, files = [] }) {
    const chosen = parseInt(payload.files, 10) || 0, size = n => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`, missing = chosen - files.length;
    return el('div', { class: 'ops-files' }, el('h4', { text: 'Files' }),
      files.length > 0 && el('ul', {}, files.map(f => { const href = `/api/admin/file?id=${encodeURIComponent(f.id)}`; return el('li', {}, el('a', { href, ...(f.picture ? { target: '_blank', rel: 'noopener' } : { download: f.name }) }, f.picture ? el('img', { src: href, alt: '', loading: 'lazy', decoding: 'async' }) : el('i', { text: f.kind.toUpperCase() }), el('span', {}, el('b', { text: f.name, dir: 'auto' }), el('small', { text: `${f.picture ? 'Open' : 'Download'} · ${size(f.size)}` })))); })),
      files.length > 0 && el('p', { class: 'ops-note', text: 'The kind of each file is checked, but not for viruses. Open files only from people you expect.' }),
      missing > 0 && el('p', { class: 'ops-note', text: `${missing} of ${chosen} ${chosen === 1 ? 'file' : 'files'} did not arrive. The client chose ${payload.files.replace(/^\d+ files?: /, '').replace(/\. Open them.*$/, '')}. Ask for it in your reply.` }));
  }
  // ── Trash: Restore and Delete forever stand in the list, for one message, for the ticked ones, or for all of them ──
  let bin = { now: 0, total: 0 }, picked = new Set(), asking = '', emptying = false; // asking: the id of a message, 'picked' or 'all'
  const told = text => { $('[data-inbox-status]').textContent = text; }, letters = n => one(n, 'message');
  async function binDo(work, text) { if (emptying) return; emptying = true; errorBox.hidden = true; told(''); renderInbox(); try { const n = await work(); picked.clear(); asking = ''; await loadInbox(); told(text(n)); renderSignals(); } catch (e) { if (e.status === 401) fail(e); else { asking = ''; await loadInbox().catch(() => {}); told('That did not work just now. What is listed here is still in Trash. Please try again.'); } } finally { emptying = false; renderInbox(); } }
  const putBack = ids => binDo(async () => { for (const id of ids) await api('enquiry', { id, action: 'restore' }); return ids.length; }, n => `${letters(n)} back in your inbox.`);
  const forever = ids => binDo(async () => { let n = 0; for (let i = 0; i < ids.length; i += 80) n += (await api('enquiry', { action: 'forever', ids: ids.slice(i, i + 80) })).removed; return n; }, n => `${letters(n)} deleted forever.`);
  const emptyBin = () => binDo(async () => { let n = 0; for (let round = 0; round < 20; round++) { const { removed } = await api('enquiry', { action: 'empty', before: bin.now }); n += removed; if (removed < 500) break; } return n; }, n => `Trash is empty. ${letters(n)} deleted forever.`);
  const ask = what => { asking = what; renderInbox(); $('.ops-bin__ask button:last-child')?.focus(); };
  const push = (text, on, cls = '', label) => el('button', { type: 'button', class: `ops-button${cls}`, disabled: emptying, 'aria-label': label, onclick: on, text });
  const question = (n, yes, files) => el('div', { class: 'ops-bin__ask', role: 'alertdialog', 'aria-label': 'Delete forever?' }, el('p', {}, el('b', { text: n === 1 ? 'Delete this message forever?' : `Delete ${letters(n)} forever?` }), `${files ? ` ${n === 1 ? 'Its' : 'Their'} attached files go too.` : ''} This can’t be undone.`), push(emptying ? 'Deleting…' : n === 1 ? 'Yes, delete it' : `Yes, delete all ${count(n)}`, yes, ' ops-button--bad'), push(n === 1 ? 'Keep it' : 'Keep them', () => { asking = ''; renderInbox(); }));
  function binBar() {
    const n = picked.size; if (asking === 'all') return question(bin.total, emptyBin, inbox.some(e => e.files.length)); if (asking === 'picked') return question(n, () => forever([...picked]), inbox.some(e => picked.has(e.id) && e.files.length));
    return el('div', { class: 'ops-bin__bar' }, el('p', { text: n ? `${letters(n)} ticked` : `${letters(bin.total)} in Trash. Each leaves by itself after 30 days.` }), n ? [push('Restore', () => putBack([...picked])), push('Delete forever', () => ask('picked'), ' ops-button--bad')] : push('Empty trash', () => ask('all'), ' ops-button--bad'));
  }
  const binRow = (item, mail) => { const id = item.id, name = item.payload.name || item.payload.email; return el('div', { class: 'ops-bin__row' },
    el('label', { class: 'ops-bin__tick' }, el('input', { type: 'checkbox', 'aria-label': `Tick the message of ${name}`, 'data-tick': id, disabled: emptying, ...(picked.has(id) ? { checked: '' } : {}), onchange: e => { if (e.target.checked) picked.add(id); else picked.delete(id); asking = ''; renderInbox(); $(`[data-tick="${id}"]`)?.focus({ preventScroll: true }); } })), mail,
    asking === id ? question(1, () => forever([id]), item.files.length > 0) : el('div', { class: 'ops-bin__acts' }, push('Restore', () => putBack([id]), '', `Restore the message of ${name}`), push('Delete forever', () => ask(id), ' ops-button--bad', `Delete the message of ${name} forever`))); };

  function renderInbox() {
    const box = $('[data-admin-enquiries]'), seen = store.get('cerevik-ops-inbox', now() - 3 * DAY), badge = $('[data-inbox-badge]');
    const fresh = inboxView === 'inbox' ? inbox.filter(e => e.created > seen && e.delivery !== 'held').length : 0; badge.hidden = !fresh; badge.textContent = fresh;
    $$('[data-inbox-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.inboxView === inboxView)));
    if (!inbox.length) { fill(box, el('p', { class: 'ops-empty', text: inboxView === 'trash' ? 'Trash is empty. Messages you move here can be restored for 30 days.' : 'No enquiries yet. When someone writes to you, the message lands here first.' })); return; }
    const open = new Set($$('details[open]', box).map(d => d.dataset.id));
    const trash = inboxView === 'trash'; for (const id of picked) if (!inbox.some(e => e.id === id)) picked.delete(id);
    fill(box, trash && binBar(), inbox.map(item => {
      const p = item.payload, news = item.kind === 'newsletter', [mail, tone] = MAIL[item.delivery] || [item.delivery, 'wait'];
      const action = (label, name, mark) => el('button', { type: 'button', class: 'ops-button', onclick: async event => { const b = event.currentTarget; b.disabled = true; try { const sent = name === 'retry' ? await retryMail(item.id) : (await api('enquiry', { id: item.id, action: name }), null); await loadInbox(); $('[data-inbox-status]').textContent = name === 'retry' ? sent === null ? 'Sending the email again. Look here in a moment.' : sent ? 'Email sent.' : 'The mail service refused it again. The details are in the message.' : 'Moved to Trash. You can restore it.'; renderSignals(); } catch (e) { fail(e); b.disabled = false; } } }, mark && icon(mark), label);
      const mailed = el('details', { class: `ops-mail${item.created > seen && inboxView === 'inbox' ? ' is-new' : ''}`, 'data-id': item.id, ...(open.has(item.id) ? { open: '' } : {}) },
        el('summary', {}, el('span', { class: 'ops-mail__who' }, el('b', { text: news ? p.email : p.name || p.email }), el('i', { text: news ? 'Newsletter signup' : p.company || p.email || p.phone || '' })), el('span', { class: 'ops-mail__text', text: news ? 'Wants the monthly note.' : p.message || p.services || '' }), el('span', { class: 'ops-state', 'data-state': tone, text: mail }), el('time', { text: stamp(item.created) })),
        el('div', { class: 'ops-mail__body' }, el('dl', {}, Object.entries(p).flatMap(([k, v]) => k === 'brief' ? Object.entries(v || {}) : [[k, v]]).filter(([k, v]) => v && !['type', 'files'].includes(k)).map(([k, v]) => el('div', { class: k === 'message' ? 'is-wide' : '' }, el('dt', { text: FIELDS[k] || k }), el('dd', { text: k === 'ad' ? window.CEREVIK.campaigns?.[v] || `A deleted ad (${v})` : v })))),
          p.files && filesOf(item),
          item.delivery === 'whatsapp' && window.CEREVIK.whatsappChat?.(item),
          item.delivery_detail && el('p', { class: 'ops-note', text: `${item.delivery_detail}${item.attempts ? ` Tries: ${item.attempts}.` : ''}` }),
          !trash && el('div', { class: 'ops-mail__actions' }, [/^[^\s@<>?&]+@[^\s@<>?&]+$/.test(p.email || '') && el('a', { class: 'ops-button ops-button--main', href: `mailto:${p.email}?subject=${encodeURIComponent(news ? 'CEREVIK' : 'Your project with CEREVIK')}` }, icon('mail'), 'Reply by email'), !['accepted', 'sending', 'whatsapp'].includes(item.delivery) && action(item.delivery === 'held' ? 'Not spam, email it to me' : 'Retry email', 'retry', 'bolt'), action('Move to Trash', 'trash')])));
      return trash ? binRow(item, mailed) : mailed;
    }));
  }
  /* Sends one email again: true when it went out, false when it was refused, null when our server does it (Resend).
     Without Resend it leaves from this computer, because FormSubmit refuses the shared address of our server. */
  async function retryMail(id) {
    const { ticket, url, body } = await api('enquiry', { id, action: 'retry' }); if (!ticket) return null;
    let status = 0, result = {};
    try { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); status = r.status; result = await r.json().catch(() => ({})); } catch { /* reported below as 0 */ }
    await fetch('/api/forms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'relay', id, ticket, status, success: result.success, message: result.message || '' }) });
    return status === 200 && String(result.success) === 'true' && !/activat|check your email/i.test(result.message || '');
  }
  /* Client emails that never arrived go out by themselves when the panel opens, the newest first. After a refusal the next try waits an hour. */
  let resending = false;
  async function sendWaiting() {
    const late = inbox.filter(e => ['deferred', 'activation-required'].includes(e.delivery)).slice(0, 8);
    if (resending || inboxView !== 'inbox' || !late.length || now() - store.get('cerevik-ops-refused', 0) < 3600000) return;
    resending = true; let gone = 0;
    try { for (const item of late) { if (await retryMail(item.id) === false) { store.set('cerevik-ops-refused', now()); break; } gone++; } } catch { /* The next visit tries again. */ }
    resending = false; if (!data) return;
    await loadInbox(); renderSignals();
    if (gone) toast({ tone: 'good', jump: 'inbox', title: gone === 1 ? 'A waiting email is on its way' : `${gone} waiting emails are on their way`, text: 'They bring you client messages that had not reached your email yet.' }, 12000);
  }
  document.addEventListener('cerevik:mail', () => { store.set('cerevik-ops-refused', 0); sendWaiting().catch(() => {}); });
  function takeMail({ enquiries, saved, now: seenAt, total }) { inbox = enquiries; bin = { now: seenAt, total }; const line = $('[data-backup-note]'); line.textContent = saved ? `Last copy: ${stamp(saved)}.` : 'No copy saved on a device of yours yet.'; }
  async function loadInbox() { const view = inboxView, mail = await api(`enquiries?view=${view}`); if (view !== inboxView) return; takeMail(mail); renderInbox(); }
  $('[data-backup]').addEventListener('click', () => setTimeout(() => loadInbox().catch(() => {}), 4000));
  document.addEventListener('cerevik:campaigns', () => { if (inbox.some(e => e.payload.ad)) renderInbox(); }); // The names of the ads arrive a moment later.
  $$('[data-inbox-view]').forEach(b => b.addEventListener('click', () => openFolder(b.dataset.inboxView)));
  function openFolder(view) { inboxView = view; picked.clear(); asking = ''; told(''); loadInbox().catch(fail); }
  // Messages always opens with the inbox, also after a look into Trash.
  document.addEventListener('cerevik:page', e => { if (data && e.detail.page !== 'messages' && inboxView === 'trash') openFolder('inbox'); });
  // Looking at the inbox for two seconds marks everything in it as seen.
  let looking = 0;
  new IntersectionObserver(([entry]) => { clearTimeout(looking); if (!entry.isIntersecting || !inbox.length || inboxView !== 'inbox') return; looking = setTimeout(() => { store.set('cerevik-ops-inbox', Math.max(...inbox.map(e => e.created))); $('[data-inbox-badge]').hidden = true; renderSignals(); }, 2000); }, { threshold: 0 }).observe($('#inbox'));

  // ── Notifications ──
  const bell = $('[data-bell]'), alerts = $('[data-alerts]');
  function renderBell() {
    const ids = new Set(notes.all.map(s => s.id)), seen = store.get('cerevik-ops-seen', []).filter(id => ids.has(id)); store.set('cerevik-ops-seen', seen);
    const fresh = notes.all.filter(s => !seen.includes(s.id)); $('[data-bell-count]').hidden = !fresh.length; $('[data-bell-count]').textContent = fresh.length; bell.setAttribute('aria-label', fresh.length ? `Notifications, ${fresh.length} new` : 'Notifications');
    fill($('[data-alerts-list]'), notes.all.length ? notes.all.map(s => { const card = signalCard(s, true); if (!seen.includes(s.id)) card.classList.add('is-new'); return card; }) : el('li', { class: 'ops-empty', text: 'Nothing to report yet. Strong and weak pages appear here as people visit.' }));
    return fresh;
  }
  function openAlerts() { $('[data-toasts]').replaceChildren(); alerts.hidden = false; bell.setAttribute('aria-expanded', 'true'); requestAnimationFrame(() => alerts.classList.add('is-open')); alerts.focus({ preventScroll: true }); store.set('cerevik-ops-seen', notes.all.map(s => s.id)); $('[data-bell-count]').hidden = true; bell.setAttribute('aria-label', 'Notifications'); }
  function closeAlerts(back) { if (alerts.hidden) return; alerts.classList.remove('is-open'); bell.setAttribute('aria-expanded', 'false'); setTimeout(() => { alerts.hidden = true; }, still ? 0 : 260); if (back) bell.focus(); }
  bell.addEventListener('click', () => { if (alerts.hidden) openAlerts(); else closeAlerts(true); }); $('[data-alerts-close]').addEventListener('click', () => closeAlerts(true));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeAlerts(true); }); document.addEventListener('pointerdown', event => { if (!alerts.hidden && !alerts.contains(event.target) && !bell.contains(event.target)) closeAlerts(); });
  function toast(s, ms = 8000) {
    const box = $('[data-toasts]'), card = el('div', { class: 'ops-toast', 'data-tone': s.tone }, el('span', { class: 'ops-signal__icon' }, icon(TONES[s.tone] || 'bolt')), el('div', {}, el('b', { text: s.title }), s.text && el('p', { text: s.text })), el('button', { type: 'button', 'aria-label': 'Dismiss', onclick: () => leave() }, icon('plus')));
    let timer; const leave = () => { clearTimeout(timer); card.classList.add('is-leaving'); setTimeout(() => card.remove(), still ? 0 : 320); }, wait = () => { timer = setTimeout(leave, ms); };
    card.addEventListener('pointerenter', () => clearTimeout(timer)); card.addEventListener('pointerleave', wait); if (s.page || s.jump || s.filter) card.querySelector('div').addEventListener('click', () => { act(s); leave(); });
    while (box.children.length > 2) box.firstElementChild.remove(); box.append(card); wait();
  }

  // ── Loading ──
  async function load() {
    errorBox.hidden = true; ops.classList.add('is-loading');
    try {
      const [summary, mail] = await Promise.all([api(`summary?days=${days}`), api(`enquiries?view=${inboxView}`)]);
      if (!sheets.allow(summary.access.may)) return;
      data = summary; takeMail(mail); offset = data.now - Date.now(); newest = data.feed[0]?.ts || data.now; loadedAt = Date.now(); known = new Set(data.feed.map(e => e.tag)); if (!day || day > data.today) day = data.today;
      showRoom(); renderHeadline(); renderCountries(); renderPlacesTable(); renderSignals(); renderPages(); renderFeed(); renderFunnel(); renderLists(); renderLanding(); renderAccess(); renderInbox(); renderReturns(); drawDays(); drawHeat(); tick();
      $('[data-coverage]').textContent = `Measured since ${dateYear(noon(data.since))}.`;
      if (day !== data.today && !cache.has(data.today)) api(`day?date=${data.today}`).then(r => { cache.set(r.day, r); renderSpark(); }).catch(() => {});
      pickDay(day, true); if (!first && watching()) loadGuests(undefined, true); // The first time the page itself asks, when it opens.
      if (first) { first = false; const fresh = sheets.at() === 'home' ? [] : renderBell(), // The front page already says it.
        pick = [fresh.find(s => s.jump === 'inbox'), fresh.find(s => s.tone === 'strong'), fresh.find(s => s.tone === 'weak' && s.page)].filter(Boolean).slice(0, 2); pick.forEach((s, i) => setTimeout(() => { if (data) toast(s, 9000); }, 1500 + i * 900)); }
      sendWaiting().catch(() => {});
    } catch (e) { fail(e); if (ops.dataset.state !== 'open') throw e; } finally { ops.classList.remove('is-loading'); }
  }
  $$('[data-days]').forEach(b => b.addEventListener('click', () => { days = Number(b.dataset.days); $$('[data-days]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); load().catch(() => {}); }));
  $('[data-refresh]').addEventListener('click', () => { cache.clear(); load().catch(() => {}); });

  // ── Live: a small question every 15 seconds while the panel is open and in view ──
  let busy = false;
  async function poll() {
    if (busy || !data || document.hidden || ops.dataset.state !== 'open') return; busy = true;
    try {
      const r = await api(`live?after=${newest}`); if (!data || !sheets.allow(r.may)) return;
      if (r.today !== data.today || Date.now() - loadedAt > 600000) { cache.clear(); if (day === data.today) day = r.today; if (guestDay === data.today) guestDay = r.today; await load(); return; }
      offset = r.now - Date.now(); data.online = r.online; const t = data.headline.today, grown = (r.totals.audience || 0) - (t.audience || 0), met = (r.totals.fresh || 0) - (t.fresh || 0);
      if (grown > 0) { data.headline.total.audience += grown; } if (met > 0) data.headline.total.fresh += met; Object.assign(t, r.totals); renderHeadline();
      if (r.feed.length) {
        newest = r.feed[0].ts; const box = $('[data-feed]'); box.querySelector('.ops-empty')?.remove(); if (!box.querySelector('.ops-feed__day') || box.querySelector('.ops-feed__day').textContent !== 'Today') box.prepend(el('li', { class: 'ops-feed__day', text: 'Today' }));
        const head = box.querySelector('.ops-feed__day'); head.after(...r.feed.map(e => feedLine(e, true))); data.feed.unshift(...r.feed); data.feed.length = Math.min(data.feed.length, 80); while (box.children.length > 90) box.lastElementChild.remove();
        r.feed.filter(e => e.country && e.event === 'page_view').slice(0, 5).forEach((e, i) => setTimeout(() => globe?.burst(e.country), i * 380));
        const newcomer = r.feed.find(e => e.event === 'page_view' && !known.has(e.tag)); r.feed.forEach(e => known.add(e.tag)); if (newcomer) toast({ tone: 'good', title: `New visitor${newcomer.country ? ` from ${country(newcomer.country)}` : ''}`, text: `Looking at ${pageName(newcomer.page)}` }, 6000);
        if (day === data.today) pickDay(day, true);
      }
      if (watching() && guestDay === data.today && (r.feed.length || guests?.visitors.some(p => p.here))) loadGuests(guestDay, true);
      if (r.enquiries) { if (inboxView === 'inbox') await loadInbox(); renderSignals(); toast({ tone: 'good', jump: 'inbox', title: r.enquiries === 1 ? 'New enquiry' : `${r.enquiries} new enquiries`, text: 'Open the inbox to reply.' }, 12000); }
    } catch (e) { if (e.status === 401) fail(e); } finally { busy = false; }
  }
  setInterval(poll, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  const clock = $('[data-clock]'); let minute = '';
  function tick() { const t = now(); clock.textContent = clockFull(t); const m = clockShort(t); if (m !== minute) { minute = m; $$('[data-zone]').forEach(n => { n.textContent = zoned({ hour: '2-digit', minute: '2-digit' }, n.dataset.zone)(t); }); } }
  setInterval(() => { if (!document.hidden && data) tick(); }, 1000);

  // ── Page furniture ──
  let width = 0; new ResizeObserver(() => { if (innerWidth !== width) { width = innerWidth; draw(); } }).observe(room);
  document.addEventListener('cerevik:page', draw); // Charts can only be measured on the page that is open.

  api('session').then(s => { showMembers(s.members); passed = s.door === true; return s; }).then(s => s.authenticated ? load() : showGate()).catch(e => showGate(e.status ? '' : e.message));
})();
