/* The Assets of the page Social media (the owner's wish, 1 January 2027): a place that keeps his pictures and videos, to use them in posts again and again.
   The files themselves lie in the storage of the team (team-files.mjs, `team/<id>`, owner "library:<id>"), apart from the files of posts under social/,
   so the daily clean-up of posts (socialCare) never touches them. A post made from a stored file gets a copy of its own, and the stored one stays.
   Only whoever may open Social media lists, opens or adds them (analytics.mjs checks the page, `hand` in team-files.mjs each file). Nothing here is public. */
import { LIMITS, LIBRARY, dropOwned, mayTie, prepareFiles, roomFor, tie, uuid } from './team-files.mjs';

const MB = 1048576, POST = 95 * MB, SCHEMA = "CREATE TABLE IF NOT EXISTS social_library (file TEXT PRIMARY KEY, member TEXT NOT NULL, created INTEGER NOT NULL, width INTEGER NOT NULL DEFAULT 0, height INTEGER NOT NULL DEFAULT 0, seconds REAL NOT NULL DEFAULT 0, thumb TEXT NOT NULL DEFAULT '')";
const ready = new WeakMap(), ownerOf = id => `${LIBRARY}${id}`;
const prepare = async db => { await prepareFiles(db); if (!ready.has(db)) ready.set(db, db.prepare(SCHEMA).run().catch(error => { ready.delete(db); throw error; })); return ready.get(db); };
const number = (value, most) => Number.isFinite(value) && value > 0 ? Math.min(most, value) : 0;

/** Everything that is stored, the newest first, and the space that is left. */
export async function library(env, db, now) {
  if (!env.FILM_BUCKET) return { error: 'The storage is not connected.' };
  await prepare(db);
  const rows = (await db.prepare("SELECT f.id, f.name, f.type, f.size, l.member, l.created, l.width, l.height, l.seconds, l.thumb <> '' AS thumb FROM social_library l JOIN team_files f ON f.id = l.file AND f.stored = 1 ORDER BY l.created DESC, f.id LIMIT 2000").all()).results;
  const free = await roomFor(env, db, now).catch(() => null); // The list shows even when the storage cannot be counted.
  return { files: rows.map(f => ({ ...f, thumb: Boolean(f.thumb), video: f.type.startsWith('video/'), post: f.type.startsWith('image/') || f.type === 'video/mp4' && f.size <= POST })), used: rows.reduce((sum, f) => sum + f.size, 0), free, most: LIMITS.file };
}
/** The small picture of one file. */
export async function libraryThumb(request, db, id) {
  await prepare(db); const row = uuid(id) && await db.prepare('SELECT thumb FROM social_library WHERE file = ?').bind(id).first(); if (!row?.thumb) return null;
  const headers = { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-cache', Vary: 'Cookie', ETag: `"${id}"`, 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow', 'Content-Security-Policy': "default-src 'none'" };
  return request.headers.get('If-None-Match') === headers.ETag ? new Response(null, { status: 304, headers }) : new Response(Uint8Array.from(atob(row.thumb), c => c.charCodeAt(0)), { headers });
}
/** Takes a file that this member has just sent (assets/js/team-files.js) into the library. */
export async function libraryAdd(db, now, member, data) {
  await prepare(db); if (!uuid(data.id)) return { error: 'Invalid request' };
  const file = await db.prepare('SELECT type, owner FROM team_files WHERE id = ? AND member = ?').bind(data.id, member).first();
  if (file?.owner === ownerOf(data.id)) return { ok: true }; // Only the answer got lost.
  if (!file || !await mayTie(db, member, [data.id])) return { error: 'This file did not arrive. Please add it again.' };
  if (!/^(?:image|video)\//.test(file.type)) return { error: 'Only pictures (JPG, PNG, WebP, GIF) and videos (MP4, MOV, WebM) can be stored here.' };
  const thumb = typeof data.thumb === 'string' && data.thumb.length < 160000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(data.thumb) ? data.thumb.slice(23) : '';
  await db.batch([
    db.prepare('INSERT OR REPLACE INTO social_library (file, member, created, width, height, seconds, thumb) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(data.id, member, now, Math.round(number(data.width, 100000)), Math.round(number(data.height, 100000)), number(data.seconds, 86400), thumb),
    tie(db, member, [data.id], ownerOf(data.id))
  ]);
  return { ok: true };
}
/** Deletes one file for good. The CEO may remove every file, a member only what they stored. */
export async function libraryRemove(env, db, member, owner, id) {
  await prepare(db); const row = uuid(id) && await db.prepare('SELECT member FROM social_library WHERE file = ?').bind(id).first(); if (!row) return { ok: true }; // Gone already.
  if (!owner && row.member !== member) return { error: `Only Alvin and ${row.member} can remove this file.` };
  await dropOwned(env, db, ownerOf(id)); await db.prepare('DELETE FROM social_library WHERE file = ?').bind(id).run(); return { ok: true };
}
