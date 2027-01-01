/* Files of the team: one storage for everything members send each other inside the panel. The team chat uses it (team-chat.mjs), and any other
   part of the panel can: the browser uploads with assets/js/team-files.js, the server ties the file to its owner with `tie`.
   · Only somebody who is signed in sends or opens a file. The caller (analytics.mjs) has checked that.
   · A file travels in pieces of 8 MB, so a long video arrives on a phone too, and a broken piece is sent again alone.
   · `owner` says where a file belongs, such as "chat:<message>". While it is empty, only the member who sent it can open it, and after a day it leaves.
   · The first bytes decide whether the browser may show a file. Everything else is only downloaded, and no program is taken.
   · The storage is the private bucket of the website. `STORE` keeps all files of the website together inside Cloudflare's free 10 GB. */
import { kindOf, nameOf, readUpTo, SHOWN } from './files.mjs';
import { soundOf } from './desk.mjs';
import { byteRange } from './films.mjs';
import { meta, setMeta } from './mail.mjs';
import { mayOpen } from './rights.mjs';

const MB = 1048576, HOUR = 3600000, DAY = 24 * HOUR;
/* The size of a piece and of a file stand in assets/js/team-files.js too. `waiting` is what one member may have on the way at once. */
export const LIMITS = { part: 8 * MB, file: 200 * MB, waiting: 30 }, STORE = 9000 * MB;
/* `SHELF` is what planned posts may take (social.mjs). The library of Social media (library.mjs) leaves that much free, so a full library never stops a post. */
export const SHELF = 1000 * MB, LIBRARY = 'library:';
const ENDINGS = new Set('jpg jpeg png gif webp heic heif avif svg bmp tif tiff mp4 mov m4v webm mkv avi 3gp mp3 m4a wav ogg oga opus aac amr flac pdf doc docx xls xlsx csv ppt pptx txt rtf odt ods odp pages numbers key zip rar 7z psd ai eps indd fig sketch xd ttf otf woff woff2 srt vtt'.split(' '));
const TYPES = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac', flac: 'audio/flac' };
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS team_files (id TEXT PRIMARY KEY, member TEXT NOT NULL, owner TEXT NOT NULL DEFAULT '', name TEXT NOT NULL, type TEXT NOT NULL DEFAULT '', size INTEGER NOT NULL, created INTEGER NOT NULL, upload TEXT NOT NULL DEFAULT '', stored INTEGER NOT NULL DEFAULT 0)",
  'CREATE INDEX IF NOT EXISTS team_files_owner ON team_files(owner)',
  'CREATE TABLE IF NOT EXISTS team_file_parts (file TEXT NOT NULL, part INTEGER NOT NULL, etag TEXT NOT NULL, PRIMARY KEY (file, part))'
];
const ready = new WeakMap();
export function prepareFiles(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}
export const uuid = value => /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value || '');
const place = id => `team/${id}`;
const no = (error, status = 400) => ({ error, status });

/** What the browser may show, by the first bytes: a type of TYPES, or ''. A program gives null. */
function typeOf(bytes, ending) {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 16));
  if (/^(?:MZ|\x7fELF|#!(?!AMR))/.test(head)) return null;
  const picture = kindOf(bytes); if (SHOWN.has(picture)) return TYPES[picture];
  if (picture) return ''; // HEIC, PDF and office files are downloaded.
  const sound = soundOf(bytes); if (sound) return TYPES[sound] || '';
  if (head.slice(4, 8) === 'ftyp') return /^(?:avi[fs]|he[iv])/.test(head.slice(8, 12)) ? '' : TYPES.mp4;
  return head.startsWith('\x1A\x45\xDF\xA3') && ending === 'webm' ? TYPES.webm : '';
}

/** Everything in the bucket, films and files of clients too. Counted at most once an hour, and what the team sent since then is added. */
async function used(env, db, now) {
  let kept = {}; try { kept = JSON.parse(await meta(db, 'team:store') || '{}'); } catch { /* counted again */ }
  if (!(now - kept.at < HOUR)) {
    let size = 0, cursor; do { const page = await env.FILM_BUCKET.list({ cursor }); for (const o of page.objects) size += o.size; cursor = page.truncated ? page.cursor : ''; } while (cursor);
    // Files that are still on the way are not in the bucket yet.
    const waiting = await db.prepare('SELECT COALESCE(SUM(size), 0) AS n FROM team_files WHERE stored = 0').first();
    kept = { at: now, size: size + Number(waiting.n) }; await setMeta(db, 'team:store', JSON.stringify(kept));
  }
  const since = await db.prepare('SELECT (SELECT COALESCE(SUM(size), 0) FROM team_files WHERE created > ?1) + (SELECT COALESCE(SUM(size), 0) FROM social_media WHERE created > ?1) AS n').bind(kept.at).first();
  return kept.size + Number(since.n);
}
/** What the library of Social media may still take. */
export async function roomFor(env, db, now) {
  const posts = Number((await db.prepare('SELECT COALESCE(SUM(size), 0) AS n FROM social_media').first()).n);
  return Math.max(0, STORE - await used(env, db, now) - Math.max(0, SHELF - posts));
}

async function remove(env, db, rows) {
  if (!rows.length) return;
  for (const row of rows) if (row.upload && !row.stored) await env.FILM_BUCKET.resumeMultipartUpload(place(row.id), row.upload).abort().catch(() => {});
  await env.FILM_BUCKET.delete(rows.map(row => place(row.id)));
  const ids = JSON.stringify(rows.map(row => row.id));
  await db.batch([db.prepare('DELETE FROM team_file_parts WHERE file IN (SELECT value FROM json_each(?))').bind(ids), db.prepare('DELETE FROM team_files WHERE id IN (SELECT value FROM json_each(?))').bind(ids), db.prepare("DELETE FROM analytics_meta WHERE key = 'team:store'")]);
}
/** Deletes the files of one owner, or of a list of owners, for good. */
export async function dropOwned(env, db, owner) { await prepareFiles(db); await remove(env, db, (await db.prepare('SELECT id, upload, stored FROM team_files WHERE owner IN (SELECT value FROM json_each(?))').bind(JSON.stringify([owner].flat())).all()).results); }
/** Are all of these files here, sent by this member, and not used anywhere yet? */
export async function mayTie(db, member, ids) {
  if (!ids.length) return true; await prepareFiles(db);
  const row = await db.prepare("SELECT COUNT(*) AS n FROM team_files WHERE id IN (SELECT value FROM json_each(?)) AND member = ? AND stored = 1 AND owner = ''").bind(JSON.stringify(ids), member).first();
  return Number(row.n) === ids.length;
}
/** The statement that gives files to an owner. Run it in one batch with whatever the owner is, after `mayTie`. */
export const tie = (db, member, ids, owner) => db.prepare("UPDATE team_files SET owner = ? WHERE id IN (SELECT value FROM json_each(?)) AND member = ? AND stored = 1 AND owner = ''").bind(owner, JSON.stringify(ids), member);
/** The files of many owners: { owner: [{ id, name, type, size }] }. */
export async function filesOf(db, owners) {
  if (!owners.length) return {}; await prepareFiles(db); const found = {};
  const rows = await db.prepare('SELECT id, owner, name, type, size FROM team_files WHERE owner IN (SELECT value FROM json_each(?)) ORDER BY created, id').bind(JSON.stringify(owners)).all();
  for (const { owner, ...file } of rows.results) (found[owner] ||= []).push(file);
  return found;
}

// ── From the browser: start, the pieces, or stop ──
async function start(env, db, now, member, data) {
  const { id, size } = data, given = typeof data.name === 'string' ? data.name.slice(0, 300).replace(/[\ud800-\udfff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '') : '', ending = /\.([a-z0-9]{1,8})$/i.exec(given)?.[1].toLowerCase() || '';
  if (!uuid(id) || !Number.isSafeInteger(size) || size < 1) return no('This file is empty or cannot be read.');
  if (!ENDINGS.has(ending)) return no('This kind of file cannot be sent. Put it in a ZIP file first.', 415);
  if (size > LIMITS.file) return no('This file is larger than 200 MB.', 413);
  const before = await db.prepare('SELECT member, size FROM team_files WHERE id = ?').bind(id).first();
  if (before) return before.member === member && before.size === size ? { ok: true } : no('Please choose the file again.', 409);
  await remove(env, db, (await db.prepare("SELECT id, upload, stored FROM team_files WHERE owner = '' AND created < ? LIMIT 20").bind(now - DAY).all()).results);
  if (await used(env, db, now) + size > STORE) return no('The storage is full. Alvin can delete old files in the chat to make room.', 413);
  if (data.use === 'library' && size > await roomFor(env, db, now)) return no('There is not enough space left for this file. Remove some files you no longer need first.', 413);
  const upload = size > LIMITS.part ? (await env.FILM_BUCKET.createMultipartUpload(place(id), { httpMetadata: { contentType: 'application/octet-stream' } })).uploadId : '';
  const taken = await db.prepare(`INSERT OR IGNORE INTO team_files (id, member, name, size, created, upload) SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE (SELECT COUNT(*) FROM team_files WHERE member = ?2 AND owner = '') < ?7`)
    .bind(id, member, nameOf(encodeURIComponent(given), ending), size, now, upload, LIMITS.waiting).run();
  return taken.meta?.changes ? { ok: true } : no('Too many files at once. Please send the first ones.', 429);
}
async function piece(request, env, db, member, id, part) {
  const file = uuid(id) && await db.prepare('SELECT * FROM team_files WHERE id = ? AND member = ?').bind(id, member).first();
  if (!file) return no('Please choose the file again.', 404);
  if (file.stored) return { ok: true, stored: true };
  const parts = Math.ceil(file.size / LIMITS.part), length = part < parts ? LIMITS.part : file.size - (parts - 1) * LIMITS.part;
  if (!Number.isInteger(part) || part < 1 || part > parts) return no('Invalid request');
  const bytes = await readUpTo(request, length); if (bytes?.length !== length) return no('This piece did not arrive whole.');
  if (part === 1) {
    const type = typeOf(bytes, file.name.split('.').pop());
    if (type === null) { await remove(env, db, [file]); return no('Programs cannot be sent here.', 415); }
    await db.prepare('UPDATE team_files SET type = ? WHERE id = ?').bind(type, id).run();
  }
  const done = () => db.batch([db.prepare('UPDATE team_files SET stored = 1 WHERE id = ?').bind(id), db.prepare('DELETE FROM team_file_parts WHERE file = ?').bind(id)]);
  if (!file.upload) { await env.FILM_BUCKET.put(place(id), bytes, { httpMetadata: { contentType: 'application/octet-stream' } }); await done(); return { ok: true, stored: true }; }
  try {
    const way = env.FILM_BUCKET.resumeMultipartUpload(place(id), file.upload), { etag } = await way.uploadPart(part, bytes);
    await db.prepare('INSERT INTO team_file_parts (file, part, etag) VALUES (?, ?, ?) ON CONFLICT(file, part) DO UPDATE SET etag = excluded.etag').bind(id, part, etag).run();
    const here = (await db.prepare('SELECT part AS partNumber, etag FROM team_file_parts WHERE file = ? ORDER BY part').bind(id).all()).results;
    if (here.length < parts) return { ok: true };
    await way.complete(here);
  } catch (error) { if ((await env.FILM_BUCKET.head(place(id)))?.size !== file.size) throw error; /* It was finished before, only the answer got lost. */ }
  await done(); return { ok: true, stored: true };
}

const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; media-src 'self'; sandbox",
  // The browser may keep a picture, but asks every time whether it may still show it. After signing out the answer is no.
  'Cache-Control': 'private, no-cache', Vary: 'Cookie' };
async function hand(request, env, db, member, url) {
  const id = url.searchParams.get('id'), file = uuid(id) && await db.prepare("SELECT name, type, size, owner FROM team_files WHERE id = ? AND stored = 1 AND (owner <> '' OR member = ?)").bind(id, member).first();
  // The library belongs to Social media, so its files open only for whoever may open that page.
  if (!file || file.owner.startsWith(LIBRARY) && !(await mayOpen(db, member)).includes('social')) return no('This file is not here any more.', 404);
  const etag = `"${id}"`; if (request.headers.get('If-None-Match') === etag) return new Response(null, { status: 304, headers: { ...SAFE, ETag: etag } });
  const asked = request.headers.get('If-Range'); let range = null;
  try { range = byteRange(!asked || asked === etag ? request.headers.get('Range') : null, file.size); } catch { return new Response(null, { status: 416, headers: { ...SAFE, 'Content-Range': `bytes */${file.size}` } }); }
  const object = await env.FILM_BUCKET.get(place(id), range ? { range } : undefined); if (!object) return no('This file is not here any more.', 404);
  const shown = file.type && !url.searchParams.has('save'), plain = file.name.replace(/[^\x20-\x7e]|["\\%]/g, '_'), full = encodeURIComponent(file.name).replace(/['()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return new Response(object.body, { status: range ? 206 : 200, headers: { ...SAFE, ETag: etag, 'Accept-Ranges': 'bytes', 'Content-Type': shown ? file.type : 'application/octet-stream', 'Content-Length': String(range ? range.length : file.size),
    ...(range ? { 'Content-Range': `bytes ${range.offset}-${range.offset + range.length - 1}/${file.size}` } : {}), 'Content-Disposition': `${shown ? 'inline' : 'attachment'}; filename="${plain}"; filename*=UTF-8''${full}` } });
}

/** /api/admin/files. GET ?id opens a file (&save=1 downloads it), POST ?id&part takes a piece, POST with JSON starts or stops an upload. */
export async function handleTeamFiles({ request, env, url }, db, now, { member, bodyJSON }) {
  if (!env.FILM_BUCKET) return no('The storage of the files is not connected.', 503);
  await prepareFiles(db);
  if (request.method === 'GET') return hand(request, env, db, member, url);
  if (url.searchParams.has('part')) return piece(request, env, db, member, url.searchParams.get('id'), Number(url.searchParams.get('part')));
  const data = await bodyJSON(request);
  if (data?.action === 'start') return start(env, db, now, member, data);
  if (data?.action === 'stop' && uuid(data.id)) { await remove(env, db, (await db.prepare("SELECT id, upload, stored FROM team_files WHERE id = ? AND member = ? AND owner = ''").bind(data.id, member).all()).results); return { ok: true }; }
  return no('Invalid request');
}
