/* The desk of the sales team in the panel: the tasks of each colleague (/admin#tasks) and what the team reports to the CEO (/admin#report):
   work that is not finished, clients who ask for a discount, clients who have not paid, invoices and quotations.
   Everybody who is signed in to the panel may write, tick off and settle. Nobody loses anything by that: a change keeps what stood there
   before in the history of the report. A finished task can be moved to Trash and put back. Deleting for good, and emptying Trash, is for the
   CEO alone and asks for a password of its own every time (lock.mjs, delete-seal.mjs). */
import { handOut, kindOf, nameOf, readUpTo, SHOWN } from './files.mjs';
import { count, networkOf } from './guard.mjs';
import { dayOf } from './audience.mjs';
import { deleteLock } from './lock.mjs';

const MB = 1048576, HOUR = 3600000;
/* The size of one file stands in assets/js/admin-desk.js too. `total` is for all files of the desk together. */
export const LIMITS = { file: 10 * MB, count: 12, total: 1024 * MB };
export const KINDS = ['work', 'discount', 'unpaid', 'papers'], CURRENCIES = ['AED', 'USD', 'SGD', 'PHP', 'CAD', 'AUD', 'NZD'], LABELS = ['invoice', 'quotation', 'other'];
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS desk_tasks (id TEXT PRIMARY KEY, person TEXT NOT NULL, title TEXT NOT NULL, client TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', start TEXT NOT NULL, due TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS desk_reports (id TEXT PRIMARY KEY, person TEXT NOT NULL, kind TEXT NOT NULL, client TEXT NOT NULL DEFAULT '', about TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', amount REAL, currency TEXT NOT NULL DEFAULT 'AED', wish TEXT NOT NULL DEFAULT '', due TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, closed INTEGER NOT NULL DEFAULT 0)",
  'CREATE TABLE IF NOT EXISTS desk_notes (id TEXT PRIMARY KEY, report TEXT NOT NULL, ts INTEGER NOT NULL, person TEXT NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS desk_notes_report ON desk_notes(report)',
  'CREATE TABLE IF NOT EXISTS desk_files (id TEXT PRIMARY KEY, report TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, label TEXT NOT NULL, size INTEGER NOT NULL, person TEXT NOT NULL, created INTEGER NOT NULL, stored INTEGER NOT NULL DEFAULT 0)',
  'CREATE INDEX IF NOT EXISTS desk_files_report ON desk_files(report)'
];
const ready = new WeakMap();
/** The list of tasks is older than its Trash, so the column is added once to the list that is already there. */
async function addTrash(db) {
  const there = () => db.prepare("SELECT 1 AS yes FROM pragma_table_info('desk_tasks') WHERE name = 'trashed'").first();
  if (await there()) return;
  try { await db.prepare('ALTER TABLE desk_tasks ADD COLUMN trashed INTEGER NOT NULL DEFAULT 0').run(); } catch (error) { if (!await there()) throw error; }
}
function prepare(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).then(() => addTrash(db)).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}

class Refused extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
const uuid = value => /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value || '');
const place = (report, id) => `desk/${report}/${id}`;
/** A text without control signs. `lines`: line breaks stay. */
function words(value, maximum, lines = false) {
  let text = typeof value === 'string' ? value.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ') : '';
  text = lines ? text.replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n') : text.replace(/\s+/g, ' ');
  return [...text.trim()].slice(0, maximum).join('');
}
const needed = (text, message) => { if (!text) throw new Refused(message); return text; };
function date(value) {
  if (!value) return '';
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) throw new Refused('Please choose the day again.');
  return value;
}
const personOf = data => needed(words(data.person, 60), 'Please choose a name.');
const idOf = value => { if (!uuid(value)) throw new Refused('Invalid request'); return value; };

/** Only the CEO deletes. Wrong passwords are counted, and after eight of them the place waits a quarter of an hour. */
async function onlyCeo(request, db, now, password, digest) {
  const lock = await deleteLock(db); if (!lock) throw new Refused('The password for deleting is not set up yet.', 503);
  if (typeof password !== 'string' || !password.trim() || password.length > 200) throw new Refused('Please type the password of the CEO.', 403);
  const key = `desk-delete:${await digest(`${networkOf(request)}:${Math.floor(now / 900000)}`)}`;
  if (await count(db, key, now + 900000) > 8) throw new Refused('Too many wrong passwords. Please wait 15 minutes.', 429);
  if (!await lock.fits(password.trim())) throw new Refused('This is not the password. Only the CEO can delete.', 403);
  await db.prepare('DELETE FROM analytics_limits WHERE key = ?').bind(key).run();
}

// ── Tasks ──
const taskOf = (data, now) => {
  const task = { person: personOf(data), title: needed(words(data.title, 160), 'Please write what there is to do.'), client: words(data.client, 100), note: words(data.note, 800, true), start: date(data.start) || dayOf(now), due: date(data.due) };
  if (task.due && task.due < task.start) throw new Refused('The last day is before the first day.');
  return task;
};
async function tasks(request, env, db, now, { bodyJSON, digest }) {
  if (request.method === 'GET') {
    const LINE = 'id, person, title, client, note, start, due, created, done, trashed';
    const [open, done, trash, all, files] = await db.batch([
      db.prepare(`SELECT ${LINE} FROM desk_tasks WHERE done = 0 AND trashed = 0 ORDER BY created LIMIT 1000`),
      db.prepare(`SELECT ${LINE} FROM desk_tasks WHERE done > 0 AND trashed = 0 ORDER BY done DESC LIMIT 200`),
      db.prepare(`SELECT ${LINE} FROM desk_tasks WHERE trashed > 0 ORDER BY trashed DESC LIMIT 200`),
      db.prepare('SELECT COUNT(*) AS n FROM desk_tasks WHERE trashed > 0'),
      db.prepare('SELECT id, report AS task, name, kind, size, person, created FROM desk_files WHERE stored = 1 AND report IN (SELECT id FROM desk_tasks) ORDER BY created')
    ]);
    return { now, today: dayOf(now), open: open.results, done: done.results, trash: trash.results, trashed: all.results[0].n, files: files.results.map(f => ({ ...f, picture: SHOWN.has(f.kind), sound: SOUNDS.has(f.kind) })) };
  }
  const data = await bodyJSON(request);
  if (data?.action === 'empty') {
    // `before` is the moment the CEO saw the list. What somebody moved to Trash after that stays.
    const before = Number(data.before); if (!(before > 0)) throw new Refused('Invalid request');
    await onlyCeo(request, db, now, data.password, digest);
    await dropFiles(env, db, (await db.prepare('SELECT id, report FROM desk_files WHERE report IN (SELECT id FROM desk_tasks WHERE trashed > 0 AND trashed <= ?)').bind(before).all()).results);
    await db.prepare('DELETE FROM desk_tasks WHERE trashed > 0 AND trashed <= ?').bind(before).run();
    return { ok: true };
  }
  const id = idOf(data?.id);
  if (data.action === 'delete') {
    await onlyCeo(request, db, now, data.password, digest);
    await dropFiles(env, db, (await db.prepare('SELECT id, report FROM desk_files WHERE report = ?').bind(id).all()).results);
    await db.prepare('DELETE FROM desk_tasks WHERE id = ?').bind(id).run(); return { ok: true };
  }
  if (data.action === 'add') {
    const t = taskOf(data, now); // The number comes from the browser, so a second try after a lost answer makes no second task.
    await db.prepare('INSERT OR IGNORE INTO desk_tasks (id, person, title, client, note, start, due, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, t.person, t.title, t.client, t.note, t.start, t.due, now).run();
    return { ok: true };
  }
  let done;
  if (data.action === 'change') { const t = taskOf(data, now); done = await db.prepare('UPDATE desk_tasks SET person = ?, title = ?, client = ?, note = ?, start = ?, due = ? WHERE id = ?').bind(t.person, t.title, t.client, t.note, t.start, t.due, id).run(); }
  else if (data.action === 'done') done = await db.prepare('UPDATE desk_tasks SET done = CASE done WHEN 0 THEN ? ELSE done END WHERE id = ?').bind(now, id).run();
  else if (data.action === 'back') done = await db.prepare('UPDATE desk_tasks SET done = 0, trashed = 0 WHERE id = ?').bind(id).run();
  // Only what is finished may go to Trash without the password. From there it can come back.
  else if (data.action === 'trash') done = await db.prepare('UPDATE desk_tasks SET trashed = CASE trashed WHEN 0 THEN ? ELSE trashed END WHERE id = ? AND done > 0').bind(now, id).run();
  else if (data.action === 'restore') done = await db.prepare('UPDATE desk_tasks SET trashed = 0 WHERE id = ?').bind(id).run();
  else throw new Refused('Invalid request');
  if (!done.meta?.changes) throw new Refused('This task is not here any more.', 404);
  return { ok: true };
}

// ── Reports ──
const NAMES = { person: 'Name', client: 'Client', about: 'About', wish: 'Discount', due: 'Day', money: 'Amount', note: 'Text' };
const money = r => r.amount === null ? '' : `${r.currency} ${Number(r.amount).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
function reportOf(data, kind) {
  const amount = data.amount === '' || data.amount === null || data.amount === undefined ? null : Math.round(Number(data.amount) * 100) / 100;
  if (amount !== null && !(amount >= 0 && amount < 1e9)) throw new Refused('Please write the amount as a number.');
  const r = { person: personOf(data), kind, client: words(data.client, 100), about: words(data.about, 160), note: words(data.note, 1000, true), amount, currency: CURRENCIES.includes(data.currency) ? data.currency : 'AED', wish: words(data.wish, 80), due: date(data.due) };
  if (kind === 'work') needed(r.about, 'Please write what is not finished yet.'); else needed(r.client, 'Please write the name of the client.');
  if (kind === 'discount') needed(r.wish, 'Please write which discount the client asks for.');
  if (kind === 'unpaid' && !r.amount) throw new Refused('Please write how much is not paid.');
  return r;
}
const noteRow = (db, now, report, person, kind, text) => db.prepare('INSERT INTO desk_notes (id, report, ts, person, kind, text) VALUES (?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), report, now, person, kind, text);
async function reports(request, env, db, now, { bodyJSON, digest }) {
  if (request.method === 'GET') {
    // Everything that is open, every invoice and quotation, and the last two hundred that are settled.
    const chosen = "SELECT id FROM desk_reports WHERE closed = 0 OR id IN (SELECT id FROM desk_reports WHERE closed > 0 ORDER BY closed DESC LIMIT 200) OR id IN (SELECT report FROM desk_files)";
    const [list, notes, files] = await db.batch([
      db.prepare(`SELECT * FROM desk_reports WHERE id IN (${chosen}) ORDER BY created DESC`),
      db.prepare(`SELECT id, report, ts, person, kind, text FROM desk_notes WHERE report IN (${chosen}) ORDER BY ts`),
      db.prepare('SELECT id, report, name, kind, label, size, person, created FROM desk_files WHERE stored = 1 AND report IN (SELECT id FROM desk_reports) ORDER BY created DESC')
    ]);
    return { today: dayOf(now), reports: list.results, notes: notes.results, files: files.results.map(f => ({ ...f, picture: SHOWN.has(f.kind) })) };
  }
  const data = await bodyJSON(request), id = idOf(data?.id);
  if (data.action === 'add') {
    if (!KINDS.includes(data.kind)) throw new Refused('Please choose what your report is about.');
    const r = reportOf(data, data.kind);
    await db.prepare('INSERT OR IGNORE INTO desk_reports (id, person, kind, client, about, note, amount, currency, wish, due, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, r.person, r.kind, r.client, r.about, r.note, r.amount, r.currency, r.wish, r.due, now).run();
    return { ok: true };
  }
  if (data.action === 'delete-file') {
    await onlyCeo(request, db, now, data.password, digest);
    const file = await db.prepare('SELECT report FROM desk_files WHERE id = ?').bind(id).first();
    if (file) { await dropFiles(env, db, [{ id, report: file.report }]); }
    return { ok: true };
  }
  const old = await db.prepare('SELECT * FROM desk_reports WHERE id = ?').bind(id).first();
  if (data.action === 'delete') {
    await onlyCeo(request, db, now, data.password, digest); if (!old) return { ok: true };
    await dropFiles(env, db, (await db.prepare('SELECT id, report FROM desk_files WHERE report = ?').bind(id).all()).results);
    await db.batch([db.prepare('DELETE FROM desk_notes WHERE report = ?').bind(id), db.prepare('DELETE FROM desk_reports WHERE id = ?').bind(id)]);
    return { ok: true };
  }
  if (!old) throw new Refused('This report is not here any more.', 404);
  const by = words(data.by, 60) || old.person, text = words(data.text, 600, true);
  if (data.action === 'note') { await noteRow(db, now, id, by, 'note', needed(text, 'Please write your note.')).run(); return { ok: true }; }
  if (data.action === 'close' || data.action === 'open') {
    const closing = data.action === 'close'; if (closing === old.closed > 0) return { ok: true };
    await db.batch([db.prepare('UPDATE desk_reports SET closed = ? WHERE id = ?').bind(closing ? now : 0, id), noteRow(db, now, id, by, closing ? 'closed' : 'opened', text)]);
    return { ok: true };
  }
  if (data.action === 'change') {
    const r = reportOf(data, old.kind), was = { ...old, money: money(old) }, is = { ...r, money: money(r) };
    // What stood there before stays in the history, because only the CEO may take something away.
    const before = Object.keys(NAMES).filter(k => (was[k] || '') !== (is[k] || '')).map(k => `${NAMES[k]}: ${was[k] || 'empty'}`);
    if (!before.length) return { ok: true };
    await db.batch([db.prepare('UPDATE desk_reports SET person = ?, client = ?, about = ?, note = ?, amount = ?, currency = ?, wish = ?, due = ? WHERE id = ?').bind(r.person, r.client, r.about, r.note, r.amount, r.currency, r.wish, r.due, id), noteRow(db, now, id, by, 'changed', before.join('\n'))]);
    return { ok: true };
  }
  throw new Refused('Invalid request');
}

// ── Invoices, quotations and other files ──
async function dropFiles(env, db, rows) {
  if (!rows.length) return; if (!env.FILM_BUCKET) throw new Refused('The storage of the files is not connected.', 503);
  for (let i = 0; i < rows.length; i += 1000) await env.FILM_BUCKET.delete(rows.slice(i, i + 1000).map(f => place(f.report, f.id)));
  await db.prepare('DELETE FROM desk_files WHERE id IN (SELECT value FROM json_each(?))').bind(JSON.stringify(rows.map(f => f.id))).run();
}
/** Sound, by its first bytes: mp3, m4a, wav, ogg (the voice messages of WhatsApp), aac, amr or flac. A film is not taken. */
export function soundOf(bytes) {
  if (bytes.length < 12) return '';
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 256));
  if (head.startsWith('ID3')) return 'mp3';
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WAVE') return 'wav';
  if (head.startsWith('OggS')) return /OpusHead|\x01vorbis|Speex/.test(head) ? 'ogg' : '';
  if (head.startsWith('#!AMR')) return 'amr';
  if (head.startsWith('fLaC')) return 'flac';
  if (bytes[0] === 0xFF && (bytes[1] & 0xF6) === 0xF0) return 'aac';
  if (bytes[0] === 0xFF && (bytes[1] & 0xE6) === 0xE2) return 'mp3';
  if (head.slice(4, 8) !== 'ftyp') return '';
  // The same kind of box holds films too. The part "moov" says what is inside: sound (soun), and no picture (vide).
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let at = 0; at + 16 <= bytes.length;) {
    const size = view.getUint32(at) === 1 ? Number(view.getBigUint64(at + 8)) : view.getUint32(at) || bytes.length - at; if (size < 8) return '';
    if (view.getUint32(at + 4) === 0x6D6F6F76) { const inside = new TextDecoder('latin1').decode(bytes.subarray(at, at + size)); return /hdlr[^]{8}soun/.test(inside) && !/hdlr[^]{8}vide/.test(inside) ? 'm4a' : ''; }
    at += size;
  }
  return '';
}
const SOUNDS = new Set(['mp3', 'm4a', 'wav', 'ogg', 'aac', 'amr', 'flac']), PROOF = new Set(['pdf', 'jpg', 'png']);

/** Files of a report, and of a task: there only PDF, JPEG, PNG and sound. */
async function files({ request, env, url }, db, now) {
  const bucket = env.FILM_BUCKET; if (!bucket) throw new Refused('The storage of the files is not connected.', 503);
  if (request.method === 'GET') {
    const id = url.searchParams.get('id'), file = uuid(id) && await db.prepare('SELECT report, name, kind FROM desk_files WHERE id = ? AND stored = 1').bind(id).first(), object = file && await bucket.get(place(file.report, id));
    if (!object) throw new Refused('This file is not here any more.', 404);
    return handOut(object, file);
  }
  const head = name => request.headers.get(name), id = idOf(head('X-File')), report = idOf(head('X-Report')), label = LABELS.includes(head('X-File-Label')) ? head('X-File-Label') : 'other';
  let person = ''; try { person = words(decodeURIComponent(head('X-Person') || ''), 60); } catch { /* the name of the report is used */ }
  const task = await db.prepare('SELECT person FROM desk_tasks WHERE id = ?').bind(report).first(), about = task || await db.prepare('SELECT person FROM desk_reports WHERE id = ?').bind(report).first();
  if (!about) throw new Refused('This task or report is not here any more.', 404);
  const before = await db.prepare('SELECT report, stored FROM desk_files WHERE id = ?').bind(id).first();
  if (before?.stored && before.report === report) return { ok: true }; // The same file again, because the first answer got lost.
  const bytes = await readUpTo(request, LIMITS.file); if (!bytes) throw new Refused('This file is larger than 10 MB.', 413);
  const known = kindOf(bytes), kind = !task ? known : PROOF.has(known) ? known : soundOf(bytes);
  if (!kind) throw new Refused(task ? 'Please use a PDF, a JPEG, a PNG or an audio file.' : 'Please use a PDF, a picture, or a Word, Excel or PowerPoint file.', 415);
  // An upload that broke off leaves its place free after an hour.
  await dropFiles(env, db, (await db.prepare('SELECT id, report FROM desk_files WHERE stored = 0 AND created < ? LIMIT 20').bind(now - HOUR).all()).results);
  const taken = await db.prepare(`INSERT OR IGNORE INTO desk_files (id, report, name, kind, label, size, person, created) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8
    WHERE (SELECT COUNT(*) FROM desk_files WHERE report = ?2) < ?9 AND (SELECT COALESCE(SUM(size), 0) FROM desk_files) + ?6 <= ?10`).bind(id, report, nameOf(head('X-File-Name'), kind), kind, label, bytes.length, person || about.person, now, LIMITS.count, LIMITS.total).run();
  if (!taken.meta?.changes) throw new Refused(`There is no room for this file. One ${task ? 'task' : 'report'} holds ${LIMITS.count} files.`, 413);
  try { await bucket.put(place(report, id), bytes, { httpMetadata: { contentType: 'application/octet-stream' } }); await db.prepare('UPDATE desk_files SET stored = 1 WHERE id = ?').bind(id).run(); }
  catch { await dropFiles(env, db, [{ id, report }]).catch(() => {}); throw new Refused('The file could not be saved. Please try again.', 503); }
  return { ok: true };
}

/** /api/admin/tasks, /api/admin/report and /api/admin/report/file. The caller has checked the sign-in and where the question comes from. */
export async function handleDesk(context, db, now, route, tools) {
  await prepare(db);
  try { return route.endsWith('/file') ? await files(context, db, now) : route.endsWith('/tasks') ? await tasks(context.request, context.env, db, now, tools) : await reports(context.request, context.env, db, now, tools); }
  catch (error) { if (error instanceof Refused) return { error: error.message, status: error.status }; throw error; }
}
