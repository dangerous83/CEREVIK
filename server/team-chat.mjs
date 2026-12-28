/* The chat of the team in the panel (/admin#chat): one room for every member, live, with files and videos (team-files.mjs), and who is online.
   · The name on a message comes from the sign-in, never from the browser.
   · Live: the browser asks and the server holds the question for up to 24 seconds, until something is new. That is one question in 24 seconds
     for each open panel, because all questions together share the free 100,000 a day of the website.
   · Online: the panel is open somewhere and the member is signed in. It goes out at once with "Sign out", and about a minute after the panel is closed.
   · Nothing leaves by time. Only the CEO deletes a message; its place in the talk then says so. */
import { readUpTo } from './files.mjs';
import { limit } from './guard.mjs';
import { CEO } from './lock.mjs';
import { dropOwned, filesOf, mayTie, prepareFiles, tie, uuid } from './team-files.mjs';

const PAGE = 40, HELD = 24000, STEP = 2000, ONLINE = 70000, LONGEST = 4000, FILES = 10;
/* rev grows with every new or deleted message, so a browser only asks for what is above the last one it has. seq is the order of the talk. */
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS chat_messages (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, rev INTEGER NOT NULL, member TEXT NOT NULL, ts INTEGER NOT NULL, text TEXT NOT NULL DEFAULT '', gone INTEGER NOT NULL DEFAULT 0)",
  'CREATE INDEX IF NOT EXISTS chat_messages_rev ON chat_messages(rev)',
  "CREATE TABLE IF NOT EXISTS chat_members (member TEXT PRIMARY KEY, seen INTEGER NOT NULL DEFAULT 0, read INTEGER NOT NULL DEFAULT 0, session TEXT NOT NULL DEFAULT '')"
];
const ready = new WeakMap();
function prepare(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).then(() => prepareFiles(db)).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}
const no = (error, status = 400) => ({ error, status }), wait = ms => new Promise(done => setTimeout(done, ms));
const NEXT = '(SELECT COALESCE(MAX(rev), 0) + 1 FROM chat_messages)';
/** A text with its line breaks, without control signs and without signs that turn the reading direction. */
const words = value => typeof value !== 'string' ? '' : value.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\n{4,}/g, '\n\n\n').trim();

const dress = async (db, rows) => { const files = await filesOf(db, rows.filter(m => !m.gone).map(m => `chat:${m.id}`)); return rows.map(m => ({ ...m, files: files[`chat:${m.id}`] || [] })); };
/** Is this member here? Their panel answered a moment ago, and the sign-in it answered with is still open. ?1 is now, ?2 is ONLINE before now. */
const HERE = '(seen > ?2 AND EXISTS (SELECT 1 FROM admin_sessions s WHERE s.token = p.session AND s.expires > ?1))';
/** Everybody who can sign in, with the time their panel last answered and the last message they have seen. */
async function people(db, now, members) {
  const rows = await db.prepare(`SELECT member, seen, read, ${HERE} AS online FROM chat_members p`).bind(now, now - ONLINE).all(), known = new Map(rows.results.map(p => [p.member, p]));
  return members.map(name => { const p = known.get(name); return { name, online: Boolean(p?.online), seen: p?.seen || 0, read: p?.read || 0 }; });
}

async function ask({ url }, db, now, { member, session, members }) {
  const number = name => { const n = Number(url.searchParams.get(name)); return Number.isSafeInteger(n) && n > 0 ? n : 0; };
  const list = members?.length ? members : [member], before = number('before'), known = url.searchParams.has('after');
  if (before) {
    const rows = (await db.prepare('SELECT seq, id, rev, member, ts, text, gone FROM chat_messages WHERE seq < ? ORDER BY seq DESC LIMIT ?').bind(before, PAGE + 1).all()).results;
    return { messages: await dress(db, rows.slice(0, PAGE).reverse()), more: rows.length > PAGE };
  }
  await db.prepare('INSERT INTO chat_members (member, seen, session) VALUES (?1, ?2, ?3) ON CONFLICT(member) DO UPDATE SET seen = ?2, session = ?3 WHERE seen < ?2 - 15000 OR NOT EXISTS (SELECT 1 FROM admin_sessions s WHERE s.token = chat_members.session)').bind(member, now, session).run();
  let after = number('after');
  const mark = url.searchParams.get('mark') || '';
  /* One small question for everything that can be new: the last change, the sign-in of this browser, who is online, and who has seen what. */
  const look = async at => await db.prepare(`SELECT (SELECT COALESCE(MAX(rev), 0) FROM chat_messages) AS rev, EXISTS (SELECT 1 FROM admin_sessions WHERE token = ?3 AND expires > ?1) AS open,
    (SELECT group_concat(member || ':' || read || ':' || ${HERE}, ',') FROM (SELECT * FROM chat_members ORDER BY member) p) AS mark`).bind(at, at - ONLINE, session).first();
  let state = await look(now), at = now;
  while (known && state.open && state.rev <= after && state.mark === mark && at - now < HELD) { await wait(STEP); at = Date.now(); state = await look(at); }
  if (!state.open) return no('Please sign in.', 401);
  let rows, more = false;
  if (known) {
    rows = (await db.prepare('SELECT seq, id, rev, member, ts, text, gone FROM chat_messages WHERE rev > ? ORDER BY rev LIMIT 200').bind(after).all()).results;
    after = rows.length === 200 ? rows[199].rev : Math.max(state.rev, ...rows.map(m => m.rev)); rows.sort((a, b) => a.seq - b.seq);
  } else {
    rows = (await db.prepare('SELECT seq, id, rev, member, ts, text, gone FROM chat_messages ORDER BY seq DESC LIMIT ?').bind(PAGE + 1).all()).results;
    more = rows.length > PAGE; rows = rows.slice(0, PAGE).reverse(); after = state.rev;
  }
  const unread = await db.prepare('SELECT COUNT(*) AS n FROM chat_messages WHERE seq > COALESCE((SELECT read FROM chat_members WHERE member = ?1), 0) AND member <> ?1 AND gone = 0').bind(member).first();
  return { now: at, me: member, ceo: member === CEO, after, mark: state.mark || '', messages: await dress(db, rows), more, unread: Number(unread.n), people: await people(db, at, list) };
}

async function act({ request, env }, db, now, { member }) {
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return no('Invalid request');
  const raw = await readUpTo(request, 32768); if (!raw) return no('This message is too long.', 413);
  const data = JSON.parse(new TextDecoder().decode(raw)); if (!data || typeof data !== 'object') return no('Invalid request');
  if (data.action === 'send') {
    const text = words(data.text), ids = data.files === undefined ? [] : data.files;
    if (!uuid(data.id) || !Array.isArray(ids) || ids.length > FILES || !ids.every(uuid) || new Set(ids).size !== ids.length) return no('Invalid request');
    if (!text && !ids.length) return no('Please write a message or add a file.');
    if ([...text].length > LONGEST) return no(`This message is too long. ${LONGEST} letters fit in one.`, 413);
    // The number comes from the browser, so a second try after a lost answer makes no second message.
    if (await db.prepare('SELECT 1 AS yes FROM chat_messages WHERE id = ?').bind(data.id).first()) return { ok: true };
    if (!await limit(db, `chat-team:${member}:${Math.floor(now / 60000)}`, 60, now + 60000)) return no('That was very fast. Please wait a minute.', 429);
    if (!await mayTie(db, member, ids)) return no('A file is not here any more. Please add it again.', 409);
    await db.batch([
      db.prepare(`INSERT OR IGNORE INTO chat_messages (id, rev, member, ts, text) VALUES (?, ${NEXT}, ?, ?, ?)`).bind(data.id, member, now, text), tie(db, member, ids, `chat:${data.id}`),
      db.prepare('INSERT INTO chat_members (member, seen, read) SELECT ?1, ?2, seq FROM chat_messages WHERE id = ?3 ON CONFLICT(member) DO UPDATE SET read = MAX(read, excluded.read)').bind(member, now, data.id)
    ]);
    return { ok: true };
  }
  if (data.action === 'read') {
    if (!Number.isSafeInteger(data.seq) || data.seq < 1) return no('Invalid request');
    await db.prepare('INSERT INTO chat_members (member, seen, read) SELECT ?1, ?2, COALESCE(MIN(?3, MAX(seq)), 0) FROM chat_messages WHERE 1 ON CONFLICT(member) DO UPDATE SET read = excluded.read WHERE read < excluded.read').bind(member, now, data.seq).run();
    return { ok: true };
  }
  if (data.action === 'delete') {
    if (member !== CEO) return no('Only the CEO can delete a message.', 403);
    if (!uuid(data.id)) return no('Invalid request');
    await dropOwned(env, db, `chat:${data.id}`);
    await db.prepare(`UPDATE chat_messages SET text = '', gone = 1, rev = ${NEXT} WHERE id = ? AND gone = 0`).bind(data.id).run();
    return { ok: true };
  }
  return no('Invalid request');
}

/** /api/admin/chat. The caller has checked the sign-in and where the question comes from. `who` is { member, session, members }. */
export async function handleTeamChat(context, db, now, who) { await prepare(db); return context.request.method === 'GET' ? ask(context, db, now, who) : act(context, db, now, who); }
