/* The desk of the sales team in the panel: the tasks of each colleague (#tasks) and what the team reports to the CEO (#report). Everything is
   kept on the server (server/desk.mjs). Deleting asks for the password of the CEO, and the server checks it. This device keeps only the name
   that was chosen last. */
(() => {
  'use strict';
  const rooms = { tasks: document.querySelector('[data-desk="tasks"]'), report: document.querySelector('[data-desk="report"]') }; if (!rooms.tasks || !rooms.report) return;
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat(3).filter(x => x || x === 0)); return n; };
  const SIGNS = {
    tick: 'm5 12.5 4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', cross: 'm7 7 10 10M17 7 7 17', clock: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 7.8V12l2.8 2', bin: 'M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5', pen: 'M5 19l.8-3.6L15.6 5.6a1.8 1.8 0 0 1 2.6 0l.2.2a1.8 1.8 0 0 1 0 2.6L8.6 18.2z', back: 'M9 7 4.5 11.5 9 16M5 11.5h9a5 5 0 0 1 0 10h-2',
    play: 'M8 5.5v13l10.5-6.5z',
    work: 'M6.5 4h11M6.5 20h11M8 4c0 4.2 8 5.4 8 8s-8 3.8-8 8M16 4c0 4.2-8 5.4-8 8s8 3.8 8 8', discount: 'M12.5 4.5H19V11l-8.5 8.5L4 13zM15.7 7.8v.1M9.3 12.2l3 3', unpaid: 'M4 7h16v10.5H4zM12 9.8a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8M7 12.2v.1M17 12.2v.1', papers: 'M6 3.5h8.5L19 8v12.5H6zM14 3.5V8.5h5M9 12.5h7M9 16h4.5', file: 'M16.5 8.5 9.8 15.2a1.9 1.9 0 0 0 2.7 2.7l6.6-6.6a3.7 3.7 0 0 0-5.3-5.3L7 12.8a5.6 5.6 0 0 0 7.9 7.9l3.6-3.6', note: 'M4.5 5.5h15v10.5H11l-4.5 3.5V16h-2zM8 9.5h8M8 12.5h5', down: 'M12 4.5v11M7 11l5 5 5-5M5 19.5h14', lock: 'M6.5 11h11v8.5h-11zM8.8 11V8a3.2 3.2 0 0 1 6.4 0v3'
  };
  const ico = name => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); for (const [k, v] of Object.entries({ class: 'ico', viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); p.setAttribute('d', SIGNS[name]); s.append(p); return s; };
  const button = (text, onclick, { main = false, sign = '', cls = '', ...props } = {}) => el('button', { type: 'button', class: `ops-button${main ? ' ops-button--main' : ''}${cls ? ` ${cls}` : ''}`, onclick, ...props }, sign && ico(sign), el('span', { text }));
  const quiet = (text, sign, onclick, props = {}) => el('button', { type: 'button', class: 'dk-quiet', onclick, ...props }, ico(sign), el('span', { text }));

  const TEAM = JSON.parse(document.querySelector('[data-admin-people]').textContent), ME = 'cerevik-desk-name', CURRENCIES = ['AED', 'USD', 'SGD', 'PHP', 'CAD', 'AUD', 'NZD'], MAX = 10 * 1048576;
  const short = name => { const parts = name.split(' '); return parts.length > 1 ? parts.slice(0, -1).join(' ') : name; };
  const remember = name => { try { localStorage.setItem(ME, name); } catch { /* a private window */ } }, last = () => { try { return localStorage.getItem(ME) || ''; } catch { return ''; } };
  let faces = [...TEAM]; // Who was deleted in the admin cannot be chosen any more, but keeps the picture on older tasks.
  document.addEventListener('cerevik:gone', event => { faces = TEAM.filter(p => !event.detail.some(photo => p.photo.includes(`/${photo}-480.`))); });
  const face = name => { const p = TEAM.find(t => t.name === name); return p ? el('img', { class: 'dk-face', src: p.photo, alt: '', width: 480, height: 600, loading: 'lazy', decoding: 'async' }) : el('i', { class: 'dk-face', 'aria-hidden': 'true', text: name.slice(0, 1).toUpperCase() }); };

  // ── Days. The server says which day it is in the Philippines ──
  const at = day => Date.parse(`${day}T00:00:00Z`), plus = (day, n) => new Date(at(day) + n * 86400000).toISOString().slice(0, 10), between = (a, b) => Math.round((at(b) - at(a)) / 86400000);
  const DAY = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }), LONG = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }), WHEN = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Manila' });
  const nameOfDay = (day, today) => { const n = between(today, day); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : Math.abs(n) < 200 ? DAY.format(at(day)) : LONG.format(at(day)); };
  const days = n => `${n} ${n === 1 ? 'day' : 'days'}`;

  async function ask(path, data) {
    const r = await fetch(`/api/admin/${path}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }).catch(() => { throw new Error('No connection. Please check your internet and try again.'); }), said = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 401 ? 'Your session ended. Please sign in again.' : said.error || 'That did not work. Please try again.'); return said;
  }

  // ── One line at the bottom that says what happened, with Undo where it can be undone ──
  const bar = el('div', { class: 'dk-said', role: 'status', 'aria-live': 'polite', hidden: true }); document.querySelector('[data-ops]').append(bar); let fade = 0;
  function say(text, { undo, bad = false } = {}) { clearTimeout(fade); bar.classList.toggle('is-bad', bad); bar.replaceChildren(ico(bad ? 'cross' : 'tick'), el('span', { text }), ...(undo ? [button('Undo', () => { bar.hidden = true; undo(); })] : [])); bar.hidden = false; fade = setTimeout(() => { bar.hidden = true; }, undo ? 9000 : 5000); }

  // ── Pieces of a form ──
  let numbers = 0;
  function field(label, control, { hint = '', wide = false } = {}) { const id = control.id ||= `dk-${++numbers}`; return el('div', { class: `dk-field${wide ? ' dk-field--wide' : ''}` }, el('label', { for: id }, label, hint && el('small', { text: hint })), control); }
  const input = (name, props = {}) => el('input', { name, autocomplete: 'off', ...props }), area = (name, value, props = {}) => { const a = el('textarea', { name, rows: 3, ...props }); a.value = value || ''; return a; };
  /** The faces of the team to choose from, and a line for a name that is not there. */
  function who(chosen, title) {
    const group = `dk-who-${++numbers}`, known = faces.some(p => p.name === chosen), other = input('other', { maxlength: 60, placeholder: 'Write the name', 'aria-label': 'Another name', value: chosen && !known ? chosen : '' }), box = el('span', { class: 'dk-other', hidden: !chosen || known }, other);
    const choice = (value, picture, text) => el('label', { class: 'dk-pick' }, el('input', { type: 'radio', name: group, value, checked: chosen ? (value ? value === chosen : !known) : false, onchange: () => { box.hidden = Boolean(value); if (!value) other.focus(); } }), picture, el('span', { text }));
    const node = el('fieldset', { class: 'dk-who' }, el('legend', { text: title }), el('div', {}, faces.map(p => choice(p.name, face(p.name), short(p.name))), choice('', el('i', { class: 'dk-face' }, ico('plus')), 'Another name')), box);
    return { node, value: () => { const on = node.querySelector('input[type="radio"]:checked'); return !on ? '' : on.value || other.value.trim(); } };
  }
  /** Buttons for one choice. `list`: [value, text]. */
  function choice(title, list, chosen, change) { const group = `dk-choice-${++numbers}`; return el('fieldset', { class: 'dk-choice' }, el('legend', { text: title }), el('div', {}, list.map(([value, text]) => el('label', {}, el('input', { type: 'radio', name: group, value, checked: value === chosen, onchange: () => change(value) }), el('span', { text }))))); }
  /** Runs what a button does, once at a time, and shows the reason when it fails. */
  async function run(node, out, work) { if (node.disabled) return; node.disabled = true; out.textContent = ''; try { await work(); } catch (e) { out.textContent = e.message; } finally { node.disabled = false; } }

  /** "Only the CEO can delete": the question for the password, in the card itself. */
  function deleter(what, work, { yes = 'Delete forever', no = 'Keep it' } = {}) {
    const out = el('p', { class: 'dk-error', role: 'alert' }), password = input('ceo', { type: 'password', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', maxlength: 200, required: true, id: `dk-${++numbers}` }), go = el('button', { type: 'submit', class: 'ops-button ops-button--bad' }, el('span', { text: yes }));
    const form = el('form', { class: 'dk-delete', 'data-kind': `delete ${what}`, onsubmit: event => { event.preventDefault(); run(go, out, async () => { try { await work(password.value); } catch (e) { password.select(); throw e; } }); } }, el('p', {}, ico('lock'), el('span', {}, el('b', { text: 'Only the CEO can delete. ' }), what)), el('label', { for: password.id, text: 'Password of the CEO' }), el('div', {}, password, go, button(no, () => form.remove())), out);
    return form;
  }
  /** Opens a small form in a card, and closes the one that was open there. */
  function unfold(card, form) { const old = card.querySelector('.dk-delete, .dk-inline'), same = Boolean(old) && old.dataset.kind === form.dataset.kind; old?.remove(); if (same) return; card.append(form); form.querySelector('input:not([type="file"]), textarea')?.focus(); }

  // A list is not drawn again while somebody writes in it. What came in the meantime is shown afterwards.
  const busy = room => Boolean(sure.open || [...room.querySelectorAll('audio')].some(a => !a.paused) || room.querySelector('.dk-delete, .dk-inline') || room.querySelector('.is-leaving'));
  let page = '', part = ''; const S = { tasks: null, report: null }, only = { tasks: '', report: '' }, looked = { tasks: 0, report: 0 };
  async function load(name, force = false) {
    try { const fresh = await ask(name); looked[name] = Date.now(); S[name] = fresh; badges(); if (force || !busy(rooms[name])) (name === 'tasks' ? drawTasks : drawReport)(); }
    catch (e) { if (!S[name]) rooms[name].replaceChildren(el('div', { class: 'dk-empty' }, el('p', { text: e.message }), button('Try again', () => load(name, true)))); else if (force) say(e.message, { bad: true }); }
  }
  /** The names above a list: everybody, or one colleague. */
  function names(name, list) {
    const count = new Map(); list.forEach(x => count.set(x.person, (count.get(x.person) || 0) + 1)); const all = [...new Set([...TEAM.map(p => p.name), ...count.keys()])].filter(n => count.has(n) || n === only[name]);
    if (all.length < 2 && !only[name]) return null;
    const one = (value, text, n, picture) => el('button', { type: 'button', class: 'dk-name', 'aria-pressed': String(only[name] === value), onclick: () => { only[name] = value; if (value) remember(value); (name === 'tasks' ? drawTasks : drawReport)(); } }, picture, el('span', { text }), el('b', { text: n }));
    return el('div', { class: 'dk-names', role: 'group', 'aria-label': 'Show' }, one('', 'Everybody', list.length), all.map(n => one(n, short(n), count.get(n) || 0, face(n))));
  }

  // ═════════ Tasks ═════════
  let taskForm = null;
  const late = (t, today) => Boolean(t.due && t.due < today);
  function taskEditor(task, person) {
    const today = S.tasks.today, monday = plus(today, (8 - new Date(at(today)).getUTCDay()) % 7 || 7), out = el('p', { class: 'dk-error', role: 'alert' }), start = task?.start || today;
    const picker = who(task?.person || person || only.tasks, 'Whose task is it?'), title = input('title', { maxlength: 160, required: true, placeholder: 'For example: call the ten restaurants from the list', value: task?.title }), client = input('client', { maxlength: 100, value: task?.client }), note = area('note', task?.note, { maxlength: 800 }), due = input('due', { type: 'date', value: task?.due, min: '2026-01-01' }), day = input('start', { type: 'date', value: start, min: '2026-01-01', 'aria-label': 'First day' }), other = el('span', { class: 'dk-other' }, day);
    let begin = start <= today ? 'now' : start === plus(today, 1) ? 'next' : 'day'; const turn = value => { begin = value; other.hidden = value !== 'day'; if (value === 'day' && day.value <= today) day.value = monday; }; turn(begin);
    const go = el('button', { type: 'submit', class: 'ops-button ops-button--main' }, el('span', { text: task ? 'Save' : 'Save the task' })); let id = task?.id || crypto.randomUUID(), saved = Boolean(task); const files = papers(true);
    const form = el('form', { class: 'dk-form', onsubmit: event => { event.preventDefault(); run(go, out, async () => {
      const name = picker.value(); if (!name) throw new Error('Please choose whose task it is.');
      await ask('tasks', { action: saved ? 'change' : 'add', id, person: name, title: title.value, client: client.value, note: note.value, due: due.value, start: begin === 'now' ? (task && task.start <= today ? task.start : today) : begin === 'next' ? plus(today, 1) : day.value });
      saved = true; try { await files.send(id, name); } catch (e) { load('tasks'); throw new Error(`The task is saved, but one file is missing. ${e.message}`); }
      if (task) { taskForm = null; say('Saved.'); } else { id = crypto.randomUUID(); saved = false; title.value = client.value = note.value = due.value = ''; say(`${short(name)} has a new task.`); title.focus(); }
      await load('tasks', true);
    }); } },
      el('div', { class: 'dk-form__head' }, el('h2', { text: task ? 'Change the task' : 'New task' }), el('button', { type: 'button', class: 'ops-icon ops-icon--sm', 'aria-label': 'Close', onclick: () => { taskForm = null; drawTasks(); } }, ico('cross'))),
      picker.node, el('div', { class: 'dk-fields' }, field('What is there to do?', title, { wide: true }), field('Client', client, { hint: 'if there is one' }), field('Finished by', due, { hint: 'if there is a last day' }), field('More about it', note, { wide: true, hint: 'phone number, link, what matters' })), files.node,
      el('div', { class: 'dk-when' }, choice('When does it begin?', [['now', 'Now'], ['next', 'Tomorrow'], ['day', 'On another day']], begin, turn), other),
      el('div', { class: 'dk-form__go' }, go, button(task ? 'Do not change it' : 'Close', () => { taskForm = null; drawTasks(); }), out));
    return form;
  }
  function openTask(task, person) { taskForm = taskEditor(task, person); drawTasks(); taskForm.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); taskForm.querySelector('input[name="title"]').focus({ preventScroll: true }); }

  function taskLine(t, today) {
    const n = t.due ? between(today, t.due) : 0, when = t.start > today ? `Begins ${nameOfDay(t.start, today)}${t.due ? `, finished by ${nameOfDay(t.due, today)}` : ''}` : !t.due ? '' : n < 0 ? `${days(-n)} late` : `Finished by ${nameOfDay(t.due, today)}`;
    const line = el('li', { class: `dk-task${n < 0 ? ' is-late' : ''}` },
      el('button', { type: 'button', class: 'dk-check', 'aria-label': `Finished: ${t.title}`, onclick: event => askSure(t, line, event.currentTarget) }, ico('tick')),
      el('div', { class: 'dk-task__text' }, el('b', { text: t.title }), t.client && el('span', { class: 'dk-client', text: t.client }), t.note && el('p', { text: t.note }), when && el('span', { class: 'dk-due' }, ico('clock'), when), proofs(t)),
      el('div', { class: 'dk-acts' }, el('button', { type: 'button', class: 'dk-mini', 'aria-label': `Add a file: ${t.title}`, title: 'Add a file', onclick: () => unfold(line, addProof(t)) }, ico('file')), el('button', { type: 'button', class: 'dk-mini', 'aria-label': `Change: ${t.title}`, title: 'Change', onclick: () => openTask(t) }, ico('pen')), el('button', { type: 'button', class: 'dk-mini', 'aria-label': `Delete: ${t.title}`, title: 'Delete', onclick: () => unfold(line, deleter('This task leaves the list for good.', async password => { await ask('tasks', { action: 'delete', id: t.id, password }); say('Deleted.'); await load('tasks', true); })) }, ico('bin'))));
    return line;
  }
  // ── The files of a task: what shows that the work is done ──
  const HEAR = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac', amr: 'audio/amr', flac: 'audio/flac' };
  /** Fetches the sound when somebody wants to hear it. A browser that cannot play this kind offers to save it. */
  async function listen(f, start) {
    start.disabled = true;
    try {
      const r = await fetch(`/api/admin/report/file?id=${f.id}`); if (!r.ok) throw new Error('This file is not here any more.');
      const src = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: HEAR[f.kind] })), player = el('audio', { controls: true, src, 'aria-label': f.name });
      const cannot = () => { URL.revokeObjectURL(src); player.replaceWith(el('p', { class: 'dk-none', text: 'This device cannot play this file here. Press its name to save it.' })); };
      player.addEventListener('error', cannot, { once: true }); start.closest('li').append(player); start.remove(); player.play().catch(() => {});
    } catch (e) { start.disabled = false; say(e.message, { bad: true }); }
  }
  function proofs(t) {
    const mine = S.tasks.files.filter(f => f.task === t.id); if (!mine.length) return null;
    return el('ul', { class: 'dk-proofs' }, mine.map(f => { const line = el('li', {}, el('a', { href: `/api/admin/report/file?id=${f.id}`, ...(f.picture ? { target: '_blank', rel: 'noopener' } : { download: '' }) }, f.picture ? el('img', { src: `/api/admin/report/file?id=${f.id}`, alt: '', loading: 'lazy' }) : el('i', { text: f.kind.toUpperCase() }), el('span', {}, el('b', { text: f.name }), el('small', { text: size(f.size) }))), f.sound && button('Listen', event => listen(f, event.currentTarget), { sign: 'play' })); return line; }));
  }
  function addProof(t) {
    const list = papers(true), out = el('p', { class: 'dk-error', role: 'alert' }), go = el('button', { type: 'submit', class: 'ops-button ops-button--main' }, el('span', { text: 'Save the file' }));
    const form = el('form', { class: 'dk-inline', 'data-kind': 'file', onsubmit: event => { event.preventDefault(); run(go, out, async () => { if (!list.some()) throw new Error('Please choose a file first.'); await list.send(t.id, t.person); say('The file is there.'); await load('tasks', true); }); } }, list.node, el('div', {}, go, button('Cancel', () => form.remove())), out); return form;
  }

  // ── "Are you sure it is done?" ──
  const sure = el('dialog', { class: 'dk dk-sure', 'aria-labelledby': 'dk-sure-title' }); document.querySelector('[data-ops]').append(sure);
  sure.addEventListener('click', event => { if (event.target === sure && !sure.querySelector('.is-sending')) sure.close(); }); sure.addEventListener('cancel', event => { if (sure.querySelector('.is-sending')) event.preventDefault(); });
  function askSure(t, line, check) {
    if (line.classList.contains('is-done')) return;
    const files = papers(true), out = el('p', { class: 'dk-error', role: 'alert' }), yes = el('button', { type: 'submit', class: 'ops-button ops-button--main' }, ico('tick'), el('span', { text: 'Yes, it is done' })), no = button('Not yet', () => sure.close());
    const form = el('form', { onsubmit: event => { event.preventDefault(); run(yes, out, async () => {
      form.classList.add('is-sending'); no.disabled = true;
      try { await files.send(t.id, t.person); await ask('tasks', { action: 'done', id: t.id }); } finally { form.classList.remove('is-sending'); no.disabled = false; }
      sure.close(); leave(t, line, check);
    }); } }, el('h2', { id: 'dk-sure-title', text: 'Are you sure it is done?' }), el('div', { class: 'dk-sure__task' }, face(t.person), el('div', {}, el('b', { text: t.title }), el('span', { class: 'dk-client', text: [t.person, t.client].filter(Boolean).join(', ') }))),
      el('p', { class: 'dk-sure__why', text: 'The CEO checks it in “Finished”. You can add a file that shows your work.' }), files.node, out, el('div', { class: 'dk-form__go' }, yes, no));
    sure.replaceChildren(form); sure.showModal(); yes.focus();
  }
  function leave(t, line, check) {
    line.classList.add('is-done', 'is-leaving'); check.disabled = true;
    say(`Finished: ${t.title}`, { undo: () => move('back', t, 'The task is on the list again.') });
    setTimeout(() => { line.style.height = `${line.offsetHeight}px`; line.offsetHeight; line.classList.add('is-gone'); setTimeout(() => { line.remove(); load('tasks', true); }, 340); }, 650);
  }
  /** Finished, Trash and back again. */
  async function move(action, t, text, undo) { try { await ask('tasks', { action, id: t.id }); say(text, { undo }); } catch (e) { say(e.message, { bad: true }); } await load('tasks', true); }
  /** A list by days: Finished and Trash. */
  function overList(list, when, line) {
    const byDay = new Map(); list.forEach(t => { const day = new Date(t[when] + 8 * 3600000).toISOString().slice(0, 10); byDay.set(day, [...(byDay.get(day) || []), t]); });
    return [...byDay].map(([day, all]) => el('section', { class: 'dk-day' }, el('h2', { text: nameOfDay(day, S.tasks.today).replace(/^./, c => c.toUpperCase()) }), el('ul', { class: 'dk-list' }, all.map(line))));
  }
  const overLine = (t, acts) => el('li', { class: 'dk-task is-over' }, face(t.person), el('div', { class: 'dk-task__text' }, el('b', { text: t.title }), el('span', { class: 'dk-client', text: [t.person, t.client, `finished ${WHEN.format(t.done)}`].filter(Boolean).join(', ') }), t.note && el('p', { text: t.note }), proofs(t)), el('div', { class: 'dk-acts' }, acts));

  function drawTasks() {
    const { today, open, done, trash, trashed } = S.tasks, room = rooms.tasks, mine = t => !only.tasks || t.person === only.tasks;
    if (part === 'done' && page === 'tasks') {
      const list = done.filter(mine), line = t => overLine(t, [quiet('Not done yet', 'back', () => move('back', t, 'The task is on the list again.'), { title: 'Back to the list of the colleague' }), quiet('Move to Trash', 'bin', () => move('trash', t, 'Moved to Trash.', () => move('restore', t, 'It is in “Finished” again.')))]);
      room.replaceChildren(...[names('tasks', done), list.length && el('p', { class: 'dk-tip', text: 'Look at each task. When all is OK, move it to Trash, so this list stays short.' }), ...overList(list, 'done', line), !list.length && el('div', { class: 'dk-empty' }, el('h2', { text: 'Nothing is waiting here' }), el('p', { text: 'A task that somebody ticks off moves here, with the name, the day and the files.' }))].filter(Boolean)); return;
    }
    if (part === 'trash' && page === 'tasks') {
      const list = trash.filter(mine), top = el('div', { class: 'dk-bin' }), all = `${trashed} ${trashed === 1 ? 'task' : 'tasks'}`, seen = S.tasks.now;
      const line = t => { const row = overLine(t, [quiet('Put it back', 'back', () => move('restore', t, 'It is in “Finished” again.')), el('button', { type: 'button', class: 'dk-mini', 'aria-label': `Delete: ${t.title}`, title: 'Delete forever', onclick: () => unfold(row, deleter('This task and its files are gone for good.', async password => { await ask('tasks', { action: 'delete', id: t.id, password }); say('Deleted.'); await load('tasks', true); })) }, ico('bin'))]); return row; };
      top.append(el('p', { class: 'dk-tip', text: 'Everything here can still be put back. Only the CEO can empty Trash.' }), button('Empty Trash', () => unfold(top, deleter(`${all} with all files, of everybody, will be gone for good.`, async password => { await ask('tasks', { action: 'empty', before: seen, password }); say('Trash is empty.'); await load('tasks', true); }, { yes: 'Empty Trash', no: 'Keep everything' })), { sign: 'bin' }));
      room.replaceChildren(...[trashed && top, names('tasks', trash), ...overList(list, 'trashed', line), !list.length && el('div', { class: 'dk-empty' }, el('h2', { text: 'Trash is empty' }), el('p', { text: 'Finished tasks that you have checked can be moved here.' }))].filter(Boolean)); return;
    }
    const order = (a, b) => (a.due || '9').localeCompare(b.due || '9') || a.created - b.created, busyNames = [...new Set([...TEAM.map(p => p.name), ...open.map(t => t.person)])], with_ = busyNames.filter(n => open.some(t => t.person === n) && (!only.tasks || n === only.tasks)), free = busyNames.filter(n => !open.some(t => t.person === n));
    const card = name => { const mine = open.filter(t => t.person === name), now = mine.filter(t => t.start <= today).sort(order), next = mine.filter(t => t.start > today).sort((a, b) => a.start.localeCompare(b.start) || order(a, b)), role = TEAM.find(p => p.name === name)?.role, overdue = now.filter(t => late(t, today)).length;
      return el('section', { class: 'dk-person', 'aria-label': name }, el('header', {}, face(name), el('div', {}, el('h2', { text: name }), el('p', { text: overdue ? `${overdue} of ${mine.length} ${overdue === 1 ? 'is' : 'are'} late` : role || `${mine.length} ${mine.length === 1 ? 'task' : 'tasks'}` })), el('button', { type: 'button', class: 'dk-mini dk-mini--add', 'aria-label': `New task for ${name}`, title: 'New task', onclick: () => openTask(null, name) }, ico('plus'))),
        el('h3', {}, 'To do now', el('b', { text: now.length })), now.length ? el('ul', { class: 'dk-list' }, now.map(t => taskLine(t, today))) : el('p', { class: 'dk-none', text: 'Nothing to do now.' }),
        next.length ? [el('h3', {}, 'Coming next', el('b', { text: next.length })), el('ul', { class: 'dk-list dk-list--next' }, next.map(t => taskLine(t, today)))] : null); };
    room.replaceChildren(...[
      taskForm || el('div', { class: 'dk-top' }, button('New task', () => openTask(null), { main: true, sign: 'plus' })), names('tasks', open),
      with_.length ? el('div', { class: `dk-people${with_.length === 1 ? ' is-one' : ''}` }, with_.map(card)) : el('div', { class: 'dk-empty' }, el('h2', { text: only.tasks ? `${short(only.tasks)} has no open task` : 'No open tasks' }), el('p', { text: 'Press “New task”, choose a name and write what there is to do.' })),
      !only.tasks && free.length && with_.length ? el('section', { class: 'dk-free' }, el('h2', { text: 'Without a task' }), el('div', {}, free.map(n => el('button', { type: 'button', class: 'dk-name', 'aria-label': `New task for ${n}`, onclick: () => openTask(null, n) }, face(n), el('span', { text: short(n) }), ico('plus'))))) : null
    ].filter(Boolean));
  }

  // ═════════ Report ═════════
  const KINDS = {
    work: { tab: 'Pending work', one: 'Pending work', pick: 'Work is not finished', text: 'What is still missing, and until when', done: 'It is finished', none: 'No work is pending.' },
    discount: { tab: 'Discount requests', one: 'Asks for a discount', pick: 'A client asks for a discount', text: 'Who asks, for what, and how much', done: 'It is answered', none: 'No client waits for an answer about a discount.' },
    unpaid: { tab: 'Not paid', one: 'Not paid', pick: 'A client has not paid', text: 'Who, how much, and since when', done: 'The client paid', none: 'No client owes a payment.' },
    papers: { tab: 'Invoices and quotations', one: 'Documents', pick: 'Invoice or quotation', text: 'Keep the document here, with its client', done: '', none: 'No invoice or quotation is here yet.' }
  }, LABELS = [['invoice', 'Invoice'], ['quotation', 'Quotation'], ['other', 'Other document']], labelOf = k => LABELS.find(l => l[0] === k)?.[1] || 'Document';
  const money = (amount, currency) => `${currency} ${Number(amount).toLocaleString('en-US', { maximumFractionDigits: 2 })}`, sums = list => { const by = {}; list.forEach(r => { by[r.currency] = (by[r.currency] || 0) + r.amount; }); return Object.entries(by).map(([c, n]) => money(n, c)).join(' + '); };
  const size = n => n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
  let reportForm = null;

  /** The place for documents in a form: choose or drop, and say for each what it is. */
  function papers(proof = false) {
    let list = []; const rows = el('ul', { class: 'dk-chosen' }), out = el('p', { class: 'dk-error', role: 'alert' }), id = `dk-${++numbers}`, pick = el('input', { type: 'file', id, multiple: true, accept: proof ? '.pdf,.jpg,.jpeg,.png,audio/*,.mp3,.m4a,.wav,.ogg,.opus,.aac,.amr' : '.pdf,.jpg,.jpeg,.png,.webp,.gif,.heic,.docx,.xlsx,.pptx', onchange: () => { add(pick.files); pick.value = ''; } });
    const guess = name => /quot/i.test(name) ? 'quotation' : /inv|bill|receipt/i.test(name) ? 'invoice' : 'other';
    function add(files) { out.textContent = ''; for (const file of files) { if (file.size > MAX) { out.textContent = `“${file.name}” is larger than 10 MB.`; continue; } if (proof && !/\.(pdf|jpe?g|png|mp3|m4a|wav|ogg|oga|opus|aac|amr|flac|3gp|mp4)$/i.test(file.name) && !/^audio\//.test(file.type)) { out.textContent = `“${file.name}” does not fit here. Please use a PDF, a JPEG, a PNG or an audio file.`; continue; } list.push({ file, id: crypto.randomUUID(), label: guess(file.name) }); } draw(); }
    function draw() { rows.replaceChildren(...list.map(f => { const kind = el('select', { 'aria-label': `What is ${f.file.name}?`, onchange: () => { f.label = kind.value; } }, LABELS.map(([v, t]) => el('option', { value: v, text: t }))); kind.value = f.label; return el('li', {}, ico('papers'), el('span', {}, el('b', { text: f.file.name }), el('small', { text: size(f.file.size) })), !proof && kind, el('button', { type: 'button', class: 'dk-mini', 'aria-label': `Take ${f.file.name} away`, onclick: () => { list = list.filter(x => x !== f); draw(); } }, ico('cross'))); })); }
    const drop = el('label', { class: 'dk-drop', for: id, ondragover: e => { e.preventDefault(); drop.classList.add('is-over'); }, ondragleave: () => drop.classList.remove('is-over'), ondrop: e => { e.preventDefault(); drop.classList.remove('is-over'); add(e.dataTransfer.files); } }, pick, ico('file'), el('span', {}, el('b', { text: proof ? 'Add a file' : 'Add an invoice, a quotation or another document' }), el('small', { text: `${proof ? 'PDF, JPEG, PNG or audio' : 'PDF, picture, Word, Excel or PowerPoint'}, up to 10 MB each` })));
    return { node: el('div', { class: `dk-papers${proof ? ' is-proof' : ''}` }, drop, rows, out), some: () => list.length > 0,
      /** Sends one after the other. What has arrived leaves the list, so a second try sends only the rest. */
      async send(report, person) { while (list.length) { const f = list[0], r = await fetch('/api/admin/report/file', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'X-Report': report, 'X-File': f.id, 'X-File-Name': encodeURIComponent(f.file.name), 'X-File-Label': f.label, 'X-Person': encodeURIComponent(person) }, body: f.file }).catch(() => null), said = r && await r.json().catch(() => ({})); if (!r?.ok) throw new Error(`“${f.file.name}”: ${said?.error || 'The file did not arrive. Please try again.'}`); list.shift(); draw(); } } };
  }
  function reportEditor(report, kind) {
    const out = el('p', { class: 'dk-error', role: 'alert' }), picker = who(report?.person || only.report || last(), report ? 'Whose report is it?' : 'Who are you?'), box = el('div', { class: 'dk-fields' }), files = papers(), id = report?.id || crypto.randomUUID(); let now = report?.kind || kind || '', saved = false;
    const f = { client: input('client', { maxlength: 100, value: report?.client }), about: input('about', { maxlength: 160, value: report?.about }), amount: input('amount', { inputmode: 'decimal', maxlength: 14, value: report?.amount ?? '', placeholder: '0' }), wish: input('wish', { maxlength: 80, value: report?.wish, placeholder: '10%, or AED 200 less' }), due: input('due', { type: 'date', value: report?.due, min: '2024-01-01' }), note: area('note', report?.note, { maxlength: 1000 }), currency: el('select', { name: 'currency', 'aria-label': 'Currency' }, CURRENCIES.map(c => el('option', { value: c, text: c }))) }; f.currency.value = report?.currency || 'AED';
    const amount = (label, hint) => { const n = field(label, f.amount, { hint }), pair = el('span', { class: 'dk-money' }); f.amount.replaceWith(pair); pair.append(f.currency, f.amount); return n; };
    const go = el('button', { type: 'submit', class: 'ops-button ops-button--main' }, el('span', { text: report ? 'Save' : 'Send the report' })), rest = el('div', { class: 'dk-rest', hidden: !now });
    function shape(k) {
      now = k; rest.hidden = false;
      box.replaceChildren(...({
        work: () => [field('What is not finished yet?', f.about, { wide: true }), field('Client', f.client, { hint: 'if there is one' }), field('Finished by', f.due, { hint: 'if you know the day' }), field('What is still missing?', f.note, { wide: true })],
        discount: () => [field('Client', f.client), field('Which service?', f.about), amount('Price now', 'if you know it'), field('Which discount?', f.wish), field('Why does the client ask?', f.note, { wide: true })],
        unpaid: () => [field('Client', f.client), field('For what?', f.about), amount('How much is not paid?'), field('Should have paid by', f.due), field('What did the client say?', f.note, { wide: true })],
        papers: () => [field('Client', f.client), field('For what?', f.about), amount('Amount', 'if there is one'), field('Note', f.note, { hint: 'if there is something to know' })]
      })[k]());
    }
    if (now) shape(now);
    const kinds = report ? null : el('fieldset', { class: 'dk-kinds' }, el('legend', { text: 'What is it about?' }), el('div', {}, Object.entries(KINDS).map(([k, v]) => el('label', {}, el('input', { type: 'radio', name: `dk-kind-${numbers}`, value: k, checked: k === now, onchange: () => shape(k) }), ico(k), el('b', { text: v.pick }), el('small', { text: v.text })))));
    rest.append(box, ...(report ? [] : [files.node]), el('div', { class: 'dk-form__go' }, go, button('Close', () => { reportForm = null; drawReport(); }), out));
    return el('form', { class: 'dk-form', novalidate: true, onsubmit: event => { event.preventDefault(); run(go, out, async () => {
      const person = picker.value(); if (!person) throw new Error('Please choose a name.'); if (!report && now === 'papers' && !saved && !files.some()) throw new Error('Please add the document first.');
      const number = f.amount.value.replace(/[,\s]/g, ''); if (number && !/^\d+(\.\d+)?$/.test(number)) throw new Error('Please write the amount as a number, such as 1500.');
      if (!saved) { await ask('report', { action: report ? 'change' : 'add', id, kind: now, person, by: last(), client: f.client.value, about: f.about.value, note: f.note.value, amount: ['discount', 'unpaid', 'papers'].includes(now) ? number : '', currency: f.currency.value, wish: now === 'discount' ? f.wish.value : '', due: ['work', 'unpaid'].includes(now) ? f.due.value : '' }); saved = !report; }
      if (!report) { remember(person); try { await files.send(id, person); } catch (e) { load('report'); throw new Error(`Your report is saved, but one document is missing. ${e.message}`); } }
      reportForm = null; only.report = only.report && only.report !== person ? '' : only.report; say(report ? 'Saved.' : 'Your report is there. Thank you.'); await load('report', true); if (!report && page === 'report' && part !== 'all' && part !== now) window.CEREVIK.pages.open(`report/${now}`);
    }); } }, el('div', { class: 'dk-form__head' }, el('h2', { text: report ? 'Change the report' : 'New report' }), el('button', { type: 'button', class: 'ops-icon ops-icon--sm', 'aria-label': 'Close', onclick: () => { reportForm = null; drawReport(); } }, ico('cross'))), picker.node, kinds, rest);
  }
  function openReport(report, kind) { reportForm = reportEditor(report, kind); drawReport(); reportForm.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); reportForm.querySelector('.dk-form__head button').focus({ preventScroll: true }); }

  const act = async (data, text) => { await ask('report', data); say(text); await load('report', true); };
  function inline(kind, label, text, { needed = false, main, work, sign }) {
    const out = el('p', { class: 'dk-error', role: 'alert' }), words = area('text', '', { rows: 2, maxlength: 600, required: needed }), go = el('button', { type: 'submit', class: 'ops-button ops-button--main' }, sign && ico(sign), el('span', { text: main }));
    const form = el('form', { class: 'dk-inline', 'data-kind': kind, onsubmit: event => { event.preventDefault(); run(go, out, () => work(words.value)); } }, field(label, words, { hint: text }), el('div', {}, go, button('Cancel', () => form.remove())), out); return form;
  }
  function fileLine(f, client, card) {
    const line = el('li', { class: 'dk-file' }, el('a', { href: `/api/admin/report/file?id=${f.id}`, ...(f.picture ? { target: '_blank', rel: 'noopener' } : { download: '' }) }, f.picture ? el('img', { src: `/api/admin/report/file?id=${f.id}`, alt: '', loading: 'lazy' }) : el('i', { text: f.kind.toUpperCase() }), el('span', {}, el('b', { text: client || f.name }), el('small', { text: [client ? f.name : '', size(f.size), client ? `${short(f.person)}, ${WHEN.format(f.created).split(',')[0]}` : ''].filter(Boolean).join(' · ') })), el('em', { text: labelOf(f.label) })), el('button', { type: 'button', class: 'dk-mini', 'aria-label': `Delete ${f.name}`, title: 'Delete', onclick: () => unfold(card || line, deleter(`“${f.name}” is gone for good.`, async password => { await ask('report', { action: 'delete-file', id: f.id, password }); say('Deleted.'); await load('report', true); })) }, ico('bin')));
    return line;
  }
  function reportCard(r) {
    const { today, notes, files } = S.report, mine = files.filter(f => f.report === r.id), told = notes.filter(n => n.report === r.id), kind = KINDS[r.kind], over = r.due ? between(r.due, today) : 0, by = last() || r.person, title = r.client || r.about, card = el('article', { class: `dk-report dk-report--${r.kind}${r.closed ? ' is-closed' : ''}`, 'aria-label': `${kind.one}: ${title}` });
    const facts = [r.amount !== null && [r.kind === 'discount' ? 'Price now' : 'Amount', money(r.amount, r.currency)], r.wish && ['Asks for', r.wish], r.due && [r.kind === 'unpaid' ? 'Should have paid by' : 'Finished by', LONG.format(at(r.due))]].filter(Boolean);
    const addFiles = () => { const list = papers(), out = el('p', { class: 'dk-error', role: 'alert' }), go = el('button', { type: 'submit', class: 'ops-button ops-button--main' }, el('span', { text: 'Save the document' })), form = el('form', { class: 'dk-inline', 'data-kind': 'file', onsubmit: event => { event.preventDefault(); run(go, out, async () => { if (!list.some()) throw new Error('Please choose a document first.'); await list.send(r.id, by); say('The document is there.'); await load('report', true); }); } }, list.node, el('div', {}, go, button('Cancel', () => form.remove())), out); return form; };
    const WORDS = { note: '', changed: 'Changed. Before, it said:', closed: 'Settled.', opened: 'Open again.' };
    card.append(...[
      el('header', {}, el('span', { class: 'dk-kind' }, ico(r.kind), kind.one), !r.closed && over > 0 && el('span', { class: 'dk-late', text: `${days(over)} late` }), r.closed ? el('span', { class: 'dk-ok' }, ico('tick'), `Settled ${WHEN.format(r.closed).split(',')[0]}`) : null),
      el('h3', { text: title }), r.client && r.about && el('p', { class: 'dk-about', text: r.about }), facts.length && el('dl', {}, facts.map(([k, v]) => el('div', {}, el('dt', { text: k }), el('dd', { text: v })))), r.note && el('p', { class: 'dk-text', text: r.note }),
      mine.length && el('ul', { class: 'dk-files' }, mine.map(f => fileLine(f, '', card))),
      told.length && el('ol', { class: 'dk-told' }, told.map(n => el('li', { class: `is-${n.kind}` }, el('small', { text: `${short(n.person)}, ${WHEN.format(n.ts)}` }), (WORDS[n.kind] || n.text) && el('p', { text: [WORDS[n.kind], n.text].filter(Boolean).join(n.kind === 'changed' ? '\n' : ' ') })))),
      el('div', { class: 'dk-by' }, face(r.person), el('span', {}, el('b', { text: r.person }), ` on ${WHEN.format(r.created)}`),
        el('button', { type: 'button', class: 'dk-mini', 'aria-label': `Change: ${title}`, title: 'Change', onclick: () => openReport(r) }, ico('pen')),
        el('button', { type: 'button', class: 'dk-mini', 'aria-label': `Delete: ${title}`, title: 'Delete', onclick: () => unfold(card, deleter('This report leaves for good, with its notes and documents.', async password => { await ask('report', { action: 'delete', id: r.id, password }); say('Deleted.'); await load('report', true); })) }, ico('bin'))),
      el('footer', {}, r.closed ? button('Open it again', () => act({ action: 'open', id: r.id, by }, 'The report is open again.').catch(e => say(e.message, { bad: true })), { sign: 'back' }) : kind.done && button(kind.done, () => unfold(card, inline('close', 'How did it end?', 'if there is something to say', { main: kind.done, sign: 'tick', work: text => act({ action: 'close', id: r.id, by, text }, 'Settled. You find it under “Settled”.') })), { sign: 'tick', cls: 'dk-settle' }),
        quiet('Note', 'note', () => unfold(card, inline('note', 'Your note', '', { needed: true, main: 'Save the note', work: text => act({ action: 'note', id: r.id, by, text }, 'Your note is there.') }))), quiet('Document', 'file', () => unfold(card, addFiles())))
    ].filter(Boolean));
    return card;
  }
  function drawReport() {
    const { reports, files } = S.report, room = rooms.report, mine = x => !only.report || x.person === only.report, open = reports.filter(r => !r.closed && r.kind !== 'papers'), closed = reports.filter(r => r.closed).sort((a, b) => b.closed - a.closed), byId = new Map(reports.map(r => [r.id, r]));
    const order = { work: (a, b) => (a.due || '9').localeCompare(b.due || '9'), unpaid: (a, b) => (a.due || '9').localeCompare(b.due || '9'), discount: (a, b) => a.created - b.created };
    const group = (kind, alone) => { const list = open.filter(r => r.kind === kind && mine(r)).sort(order[kind]), clients = new Set(list.map(r => r.client.toLowerCase())).size; if (!list.length) return alone ? el('div', { class: 'dk-empty' }, el('h2', { text: KINDS[kind].none }), el('p', { text: 'When there is something to tell, press “New report”.' })) : null;
      return el('section', { class: 'dk-group' }, el('div', { class: 'dk-group__head' }, el('h2', { text: KINDS[kind].tab }), el('p', { text: kind === 'unpaid' ? `${sums(list)} from ${clients} ${clients === 1 ? 'client' : 'clients'}` : `${list.length} open` })), el('div', { class: 'dk-reports' }, list.map(reportCard))); };
    const top = reportForm || el('div', { class: 'dk-top' }, button('New report', () => openReport(null, KINDS[part] ? part : ''), { main: true, sign: 'plus' }));
    let body, people = open;
    if (part === 'papers') {
      people = files; const list = files.filter(mine); const rows = label => { const some = list.filter(f => f.label === label); return some.length ? el('section', { class: 'dk-group' }, el('div', { class: 'dk-group__head' }, el('h2', { text: { invoice: 'Invoices', quotation: 'Quotations', other: 'Other documents' }[label] }), el('p', { text: String(some.length) })), el('ul', { class: 'dk-files dk-files--all' }, some.map(f => { const r = byId.get(f.report); return fileLine(f, r?.client || r?.about || f.name); }))) : null; };
      const loose = reports.filter(r => r.kind === 'papers' && mine(r));
      body = list.length || loose.length ? [LABELS.map(([l]) => rows(l)), loose.length ? el('details', { class: 'dk-more' }, el('summary', {}, `Amounts and notes to these documents (${loose.length})`), el('div', { class: 'dk-reports' }, loose.map(reportCard))) : null] : el('div', { class: 'dk-empty' }, el('h2', { text: KINDS.papers.none }), el('p', { text: 'Press “New report” and choose “Invoice or quotation”.' }));
    } else if (part === 'closed') { people = closed; const list = closed.filter(mine); body = list.length ? el('div', { class: 'dk-reports' }, list.map(reportCard)) : el('div', { class: 'dk-empty' }, el('h2', { text: 'Nothing is settled yet' }), el('p', { text: 'A report moves here when the work is finished, the client paid, or the discount is answered.' })); }
    else if (KINDS[part]) { people = open.filter(r => r.kind === part); body = group(part, true); }
    else { const groups = [group('unpaid'), group('discount'), group('work')].filter(Boolean); body = groups.length > 1 ? el('div', { class: 'dk-board' }, groups) : groups; if (!groups.length) body = el('div', { class: 'dk-empty' }, el('h2', { text: only.report ? `${short(only.report)} has no open report` : 'Nothing is open' }), el('p', { text: 'When a client asks for a discount, has not paid, or work is not finished, write it here.' })); }
    room.replaceChildren(...[top, names('report', people), ...[body].flat(3)].filter(Boolean));
  }

  // ── The numbers in the menu, on the parts and on the front page ──
  function badges() {
    const pages = window.CEREVIK.pages, set = (query, n) => { const b = document.querySelector(query); b.textContent = n; b.hidden = !n; };
    if (S.tasks) { const { today, open } = S.tasks, now = open.filter(t => t.start <= today), over = now.filter(t => late(t, today)); set('[data-tasks-badge]', now.length);
      for (const a of rooms.tasks.closest('[data-sheet]').querySelectorAll('[data-part]')) { const n = { done: S.tasks.done.length, trash: S.tasks.trashed }[a.dataset.part] || 0; let b = a.querySelector('b'); if (!b) { b = el('b'); a.append(b); } b.textContent = n; b.hidden = !n; }
      const whose = [...new Set(over.map(t => short(t.person)))].join(', '); pages.tell('tasks', { todo: over.length ? [{ rank: 30, title: over.length === 1 ? 'One task of your team is late' : `${over.length} tasks of your team are late`, text: `${whose}: ${over[0].title}`, button: 'See the tasks', to: 'tasks' }] : [] }); }
    if (S.report) { const { reports, files, today } = S.report, open = reports.filter(r => !r.closed && r.kind !== 'papers'), of = k => open.filter(r => r.kind === k), wait = of('discount'), owe = of('unpaid').filter(r => !r.due || r.due < today); set('[data-report-badge]', open.length);
      for (const a of rooms.report.closest('[data-sheet]').querySelectorAll('[data-part]')) { const k = a.dataset.part, n = k === 'all' ? open.length : k === 'papers' ? files.length : k === 'closed' ? 0 : of(k).length; let b = a.querySelector('b'); if (!b) { b = el('b'); a.append(b); } b.textContent = n; b.hidden = !n; }
      pages.tell('report', { todo: [wait.length && { rank: 25, title: wait.length === 1 ? `${wait[0].client} asks for a discount` : `${wait.length} clients ask for a discount`, text: wait.length === 1 ? `${wait[0].wish}. Reported by ${wait[0].person}.` : wait.map(r => r.client).join(', '), button: 'Look at it', to: 'report/discount' }, owe.length && { rank: 28, title: owe.length === 1 ? `${owe[0].client} has not paid` : `${owe.length} payments are late`, text: `${sums(owe)} is open.`, button: 'See who', to: 'report/unpaid' }].filter(Boolean) }); }
  }

  document.addEventListener('cerevik:page', ({ detail }) => { page = detail.page; part = detail.part; if (!rooms[page]) return; if (S[page]) (page === 'tasks' ? drawTasks : drawReport)(); if (Date.now() - looked[page] > 5000) load(page); });
  let opened = false; document.addEventListener('cerevik:panel', () => { load('tasks'); load('report'); if (opened) return; opened = true; setInterval(() => { if (!document.hidden) { load('tasks'); load('report'); } }, 90000); });
})();
