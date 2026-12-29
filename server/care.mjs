/* Keeps client messages safe. Every message lies in two places: the database (the inbox of the panel) and, as a small file of
   its own, the private bucket under enquiry-copies/<day>/. If the database is down when somebody writes, the file alone holds the
   message until the database is back. Nothing here is public, and a copy never stays longer than its message (90 days, or 30 in Trash). */
import { ensureEnquiries } from './enquiries.mjs';
import { enquiryAlert, raise } from './alerts.mjs';
import { dropFiles } from './files.mjs';
import { dropChats } from './whatsapp.mjs';
import { briefText } from './brief.mjs';
import { NO_PARTNERS } from './partners.mjs';

const HOUR = 3600000, DAY = 24 * HOUR, KEEP = 90 * DAY, TRASH = 30 * DAY, WARN = 7 * DAY;
const SHELF = 'enquiry-copies/', BATCH = 40;
const dayOf = ts => new Date(ts).toISOString().slice(0, 10), uuid = value => /^[a-f0-9-]{36}$/.test(value || '');
const keyOf = ({ id, created }) => `${SHELF}${dayOf(Number(created))}/${id}.json`;

/** Saves the second copy. True when it is really there. */
export async function keepCopy(env, { id, created, kind, payload, delivery = 'queued', country = '' }) {
  if (!env.FILM_BUCKET) return false;
  try { await env.FILM_BUCKET.put(keyOf({ id, created }), JSON.stringify({ id, created, kind, payload, delivery, country }), { httpMetadata: { contentType: 'application/json' } }); return true; }
  catch { return false; }
}

async function copies(env, prefix) {
  const found = new Map(); let cursor;
  for (let page = 0; page < 10; page++) {
    const part = await env.FILM_BUCKET.list({ prefix, cursor });
    for (const { key } of part.objects) { const id = key.slice(-41, -5); if (uuid(id)) found.set(id, key); }
    if (!part.truncated) break; cursor = part.cursor;
  }
  return found;
}
/** Puts messages back into the inbox that only the copy has, and tells the owner about them like about any new message. */
async function bringBack(env, db, now, found, known) {
  let left = BATCH;
  for (const [id, key] of found) {
    if (known.has(id) || !left--) continue;
    const object = await env.FILM_BUCKET.get(key), m = object && await object.json().catch(() => null);
    if (!m || m.id !== id || !['project-enquiry', 'newsletter'].includes(m.kind) || !(m.created > now - KEEP)) continue;
    const held = m.delivery === 'held', back = await db.prepare('INSERT OR IGNORE INTO enquiries (id, created, kind, payload, delivery, country) VALUES (?, ?, ?, ?, ?, ?)').bind(id, m.created, m.kind, m.payload, held ? 'held' : m.delivery === 'whatsapp' ? 'whatsapp' : 'queued', m.country || '').run();
    if (back.meta?.changes && !held) await enquiryAlert(env, now, id, m.kind, JSON.parse(m.payload)).catch(() => {});
  }
}
const claim = async (db, key, value) => Boolean((await db.prepare('INSERT INTO analytics_meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE value <> excluded.value').bind(key, value).run()).meta?.changes);

/** Once an hour: are there copies the inbox does not know? Once a day: both places are compared, and what is too old leaves both. */
export async function careForEnquiries(env, db, now) {
  await ensureEnquiries(db);
  if (!await claim(db, 'care:hour', String(Math.floor(now / HOUR)))) return;
  const daily = await claim(db, 'care:day', dayOf(now));
  if (daily) {
    // The copy goes first. If that fails the message stays, or the copy would bring it back tomorrow.
    const old = (await db.prepare('SELECT id, created FROM enquiries WHERE created < ? OR (trashed > 0 AND trashed < ?) LIMIT 500').bind(now - KEEP, now - TRASH).all()).results;
    if (old.length) {
      if (env.FILM_BUCKET) await env.FILM_BUCKET.delete(old.map(keyOf));
      await dropChats(db, old.map(row => row.id)); // The WhatsApp chat behind a message, if there is one.
      await db.prepare('DELETE FROM enquiries WHERE id IN (SELECT value FROM json_each(?))').bind(JSON.stringify(old.map(row => row.id))).run();
    }
    const leaving = await db.prepare("SELECT COUNT(*) AS n FROM enquiries WHERE kind = 'project-enquiry' AND trashed = 0 AND delivery <> 'held' AND created < ? AND created > COALESCE((SELECT CAST(value AS INTEGER) FROM analytics_meta WHERE key = 'copy:saved'), 0)").bind(now - KEEP + WARN).first();
    if (Number(leaving?.n)) await raise(env, db, now, { id: `leaving:${Math.floor(now / WARN)}`, kind: 'problem', title: Number(leaving.n) === 1 ? 'A client message leaves your inbox soon' : `${leaving.n} client messages leave your inbox soon`, body: 'Messages stay for 90 days. Open the inbox and press Save a copy to keep them.', url: '/admin#inbox' });
  }
  if (!env.FILM_BUCKET) return;
  const known = new Map((await db.prepare(`SELECT id, created FROM enquiries${daily ? '' : ' WHERE created > ?'}`).bind(...(daily ? [] : [now - 3 * DAY])).all()).results.map(row => [row.id, row]));
  if (!daily) { for (const day of [now, now - DAY]) await bringBack(env, db, now, await copies(env, `${SHELF}${dayOf(day)}/`), known); return; }
  const found = await copies(env, SHELF);
  const stale = [...found].filter(([id, key]) => !known.has(id) && Date.parse(key.slice(SHELF.length, SHELF.length + 10)) < now - KEEP - DAY).map(([, key]) => key).slice(0, 1000);
  if (stale.length) await env.FILM_BUCKET.delete(stale);
  await bringBack(env, db, now, found, known);
  const alone = [...known.keys()].filter(id => !found.has(id)).slice(0, BATCH);
  for (const row of alone.length ? (await db.prepare('SELECT id, created, kind, payload, delivery, country FROM enquiries WHERE id IN (SELECT value FROM json_each(?))').bind(JSON.stringify(alone)).all()).results : []) await keepCopy(env, row);
}

/** Delete forever: only what already lies in Trash, either these messages (`ids`) or everything put there up to `before`.
    The second copy goes first, or it would bring the message back within the hour. If a step fails the message stays in Trash. */
export async function removeForever(env, db, { ids, before, all = true }) {
  const mine = all ? '' : ` AND ${NO_PARTNERS}`;
  const rows = (await (ids ? db.prepare(`SELECT id, created FROM enquiries WHERE trashed > 0 AND id IN (SELECT value FROM json_each(?))${mine}`).bind(JSON.stringify(ids))
    : db.prepare(`SELECT id, created FROM enquiries WHERE trashed > 0 AND trashed <= ?${mine} LIMIT 500`).bind(before)).all()).results;
  if (!rows.length) return 0;
  const gone = JSON.stringify(rows.map(row => row.id));
  if (env.FILM_BUCKET) await env.FILM_BUCKET.delete(rows.map(keyOf));
  await dropFiles(env, db, rows.map(row => row.id));
  await dropChats(db, rows.map(row => row.id));
  await db.batch([
    db.prepare("DELETE FROM alerts WHERE id IN (SELECT 'enquiry:' || value FROM json_each(?))").bind(gone), // The pop-up kept the name and the first words.
    db.prepare('DELETE FROM enquiries WHERE trashed > 0 AND id IN (SELECT value FROM json_each(?))').bind(gone)
  ]);
  return rows.length;
}

// ── One file with every message, for the owner's own computer ──
const COLUMNS = ['name', 'email', 'company', 'phone', 'services', 'details', 'message', 'links', 'files', 'budget', 'timeline', 'source', 'ref'];
const local = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Manila', dateStyle: 'short', timeStyle: 'short' });
/** A table program would run a text that starts like a formula. The mark in front keeps it a text. */
const cell = value => { const text = String(value ?? ''); return `"${(/^[\s]*[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`; };
/** `all` is false for whoever may not see the partnership applications (partners.mjs). */
export async function everyMessage(db, now, all = true) {
  const rows = (await db.prepare(`SELECT created, kind, payload, delivery, trashed FROM enquiries${all ? '' : ` WHERE ${NO_PARTNERS}`} ORDER BY created DESC`).all()).results;
  const lines = [['Received (Philippine time)', 'Kind', 'Folder', ...COLUMNS.map(c => c === 'ref' ? 'Reference' : c[0].toUpperCase() + c.slice(1))], ...rows.map(r => { const p = JSON.parse(r.payload); return [local.format(r.created), r.kind === 'newsletter' ? 'Newsletter' : 'Project', r.trashed ? 'Trash' : r.delivery === 'held' ? 'Looks like spam' : 'Inbox', ...COLUMNS.map(c => c === 'details' ? briefText(p.brief) : p[c])]; })];
  await db.prepare("INSERT INTO analytics_meta (key, value) VALUES ('copy:saved', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(String(now)).run();
  return `\ufeff${lines.map(line => line.map(cell).join(',')).join('\r\n')}\r\n`;
}
