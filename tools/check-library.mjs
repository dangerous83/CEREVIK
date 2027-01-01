// node tools/check-library.mjs • Node 22+ • an in-memory database and storage, no live credentials and no HTTP calls.
// The Assets of Social media: who may open them, the room that is left, that a stored file survives the daily clean-up and the removal of posts.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { fixture } from './check-ceo-agent.mjs';
import { handleAnalytics } from '../server/analytics.mjs';
import { libraryCare } from '../server/library.mjs';
import { socialCare } from '../server/social.mjs';
import { SHELF, STORE } from '../server/team-files.mjs';

export const HOME = 'https://www.cerevik.com', TOKENS = { Alvin: '1'.repeat(64), Team: '2'.repeat(64), Other: '4'.repeat(64) };
/** The private bucket, in memory. `extra` stands for everything else in it, in bytes. */
export function bucket() {
  const held = new Map(), ways = new Map(), b = { held, extra: 0 }, bytes = async v => v instanceof Uint8Array ? v : new Uint8Array(await new Response(v).arrayBuffer());
  const take = key => { const d = held.get(key); return d && { size: d.length, httpEtag: `"${key}"`, etag: key }; };
  return Object.assign(b, {
    put: async (key, v) => { held.set(key, await bytes(v)); }, head: async key => take(key) || null, delete: async keys => { for (const k of [keys].flat()) held.delete(k); },
    get: async (key, { range } = {}) => { const d = held.get(key); return d ? { ...take(key), body: new Response(range ? d.slice(range.offset, range.offset + range.length) : d).body } : null; },
    list: async () => ({ objects: [...[...held].map(([key, d]) => ({ key, size: d.length })), { key: 'films', size: b.extra }], truncated: false }),
    createMultipartUpload: async key => { ways.set(key, new Map()); return { uploadId: key }; },
    resumeMultipartUpload: key => ({ uploadPart: async (n, v) => { ways.get(key).set(n, await bytes(v)); return { etag: `${n}` }; }, complete: async list => { held.set(key, Buffer.concat(list.map(p => ways.get(key).get(p.partNumber)))); }, abort: async () => { ways.delete(key); } })
  });
}
if (process.argv[1]?.endsWith('check-library.mjs')) {
  const { db, sql, env } = await fixture(), R2 = env.FILM_BUCKET = bucket(), DAY = 86400000, now = Date.now(), MB = 1048576;
  sql.prepare('INSERT INTO admin_sessions (token, member, expires) VALUES (?, ?, ?)').run(createHash('sha256').update(TOKENS.Other).digest('hex'), 'Other', now + DAY); // Signed in, without the page.
  const call = async (as, route, body, headers = {}) => { const raw = body instanceof Uint8Array, r = await handleAnalytics({ env, waitUntil: p => p.catch(() => {}), request: new Request(`${HOME}/api/admin/${route}`, { method: body ? 'POST' : 'GET', headers: { Cookie: `__Host-cerevik_admin=${TOKENS[as] || ''}`, Origin: HOME, 'Content-Type': raw ? 'application/octet-stream' : 'application/json', ...headers }, body: body && (raw ? body : JSON.stringify(body)) }) }); return r; };
  const json = async (...a) => { const r = await call(...a); return { status: r.status, ...await r.json() }; };
  const jpg = n => { const d = new Uint8Array(n).fill(7); d.set([0xff, 0xd8, 0xff, 0xe0]); return d; }, mp4 = n => { const d = new Uint8Array(n).fill(9); d.set(Buffer.from('\0\0\0\x18ftypisom')); return d; };
  const thumb = `data:image/jpeg;base64,${Buffer.from(jpg(50)).toString('base64')}`;
  async function send(as, name, data, more = {}) {
    const id = crypto.randomUUID(), began = await json(as, 'files', { action: 'start', id, name, size: data.length, use: 'library', ...more }); if (began.error) return { id, ...began };
    for (let n = 1; (n - 1) * 8 * MB < data.length; n++) { const r = await json(as, `files?id=${id}&part=${n}`, data.slice((n - 1) * 8 * MB, n * 8 * MB)); if (r.error) return { id, ...r }; }
    return { id, ...await json(as, 'social', { action: 'library-add', id, width: 1080, height: 1920, seconds: 8.2, thumb }) };
  }
  // The table as it was in the first hours, without Trash.
  sql.exec("CREATE TABLE social_library (file TEXT PRIMARY KEY, member TEXT NOT NULL, created INTEGER NOT NULL, width INTEGER NOT NULL DEFAULT 0, height INTEGER NOT NULL DEFAULT 0, seconds REAL NOT NULL DEFAULT 0, thumb TEXT NOT NULL DEFAULT '')");
  // Two files of Alvin, one of a member who has the page.
  const pic = await send('Alvin', 'villa.jpg', jpg(5000)), film = await send('Alvin', 'villa tall.mp4', mp4(9 * MB)), team = await send('Team', 'team.jpg', jpg(3000)); for (const r of [pic, film, team]) assert(r.ok, JSON.stringify(r));
  let all = await json('Alvin', 'social?library'); assert.equal(all.files.length, 3); assert.equal(all.used, 8000 + 9 * MB); const f = all.files.find(x => x.id === film.id); assert.deepEqual([f.name, f.type, f.video, f.post, f.width, f.height, f.seconds, f.thumb, f.member], ['villa tall.mp4', 'video/mp4', true, true, 1080, 1920, 8.2, true, 'Alvin']);
  assert((await json('Alvin', 'social', { action: 'library-add', id: pic.id })).ok, 'a second answer is no second file'); assert.equal((await json('Team', 'social?library')).files.length, 3);
  // Opening: whole, in parts, and not without the page or the sign-in.
  assert.equal((await (await call('Team', `files?id=${film.id}`)).arrayBuffer()).byteLength, 9 * MB); const part = await call('Alvin', `files?id=${film.id}`, null, { Range: 'bytes=0-99' }); assert.equal(part.status, 206); assert.equal((await part.arrayBuffer()).byteLength, 100);
  const small = await call('Alvin', `social?thumb=${pic.id}`); assert.equal(small.headers.get('Content-Type'), 'image/jpeg'); assert.equal((await small.arrayBuffer()).byteLength, 50);
  for (const route of ['social?library', `social?thumb=${pic.id}`]) { assert.equal((await call('Other', route)).status, 403); assert.equal((await call('', route)).status, 401); } assert.equal((await call('Other', `files?id=${pic.id}`)).status, 404); assert.equal((await call('', `files?id=${pic.id}`)).status, 401);
  for (const action of ['library-add', 'library-trash']) assert.equal((await call('Other', 'social', { action, id: pic.id })).status, 403);
  // What is refused: other kinds of files, somebody else's file, a file that never came.
  assert.match((await send('Alvin', 'list.pdf', new Uint8Array(Buffer.from('%PDF-1.7 and more words here')))).error, /Only pictures/); assert.match((await json('Alvin', 'social', { action: 'library-add', id: crypto.randomUUID() })).error, /did not arrive/);
  // The daily clean-up, a long time later, and a post made from a copy.
  sql.prepare('INSERT INTO social_media (id, created, type, size) VALUES (?, ?, ?, ?)').run(pic.id, now - 9 * DAY, 'image', 5); await R2.put(`social/${pic.id}.jpg`, jpg(5)); // The same number on purpose.
  sql.prepare('UPDATE social_library SET created = 1').run(); sql.prepare("UPDATE team_files SET created = 1 WHERE owner <> ''").run();
  await socialCare(env, db, now + 400 * DAY); await send('Alvin', 'next.jpg', jpg(900)); assert(!R2.held.has(`social/${pic.id}.jpg`), 'the copy of the post is gone'); for (const r of [pic, film, team]) assert(R2.held.has(`team/${r.id}`), 'the stored file stays');
  assert.equal((await json('Alvin', 'social?library')).files.length, 4);
  // Full: the room for planned posts stays free.
  const forget = () => sql.prepare("DELETE FROM analytics_meta WHERE key = 'team:store'").run(), held = () => [...R2.held.values()].reduce((n, d) => n + d.length, 0); R2.extra = STORE - SHELF - held() - 1000; forget();
  assert.equal((await json('Alvin', 'social?library')).free, 1000); assert.match((await send('Alvin', 'big.jpg', jpg(1001))).error, /not enough space/); assert((await send('Alvin', 'fits.jpg', jpg(1000))).ok); assert.equal((await json('Alvin', 'social?library')).free, 0);
  // Trash: a member only their own, the CEO everything. What lies there still opens, still counts, and can be put back.
  const act = (as, action, more) => json(as, 'social', { action: `library-${action}`, ...more }), one = async id => (await json('Alvin', 'social?library')).files.find(x => x.id === id), took = (await json('Alvin', 'social?library')).used;
  assert.match((await act('Team', 'trash', { id: film.id })).error, /Only Alvin/); assert.match((await act('Alvin', 'forever', { id: film.id })).error, /not in Trash/, 'nothing is deleted straight from the library'); assert(R2.held.has(`team/${film.id}`));
  for (const [as, r] of [['Alvin', film], ['Alvin', pic], ['Team', team]]) assert((await act(as, 'trash', { id: r.id })).ok); all = await json('Alvin', 'social?library'); assert.deepEqual([all.used, all.free], [took, 0]); assert.equal((await one(film.id)).left, 30); assert.equal((await call('Alvin', `files?id=${film.id}`)).status, 200);
  assert.deepEqual((await json('Team', 'social?library')).files.filter(x => x.trashed && x.mine).map(x => x.id), [team.id]); assert.match((await act('Team', 'restore', { id: film.id })).error, /Only Alvin/); assert.match((await act('Team', 'forever', { id: film.id })).error, /Only Alvin/); for (const action of ['trash', 'restore', 'forever']) assert.equal((await call('Other', 'social', { action: `library-${action}`, id: film.id })).status, 403);
  assert((await act('Alvin', 'restore', { id: film.id })).ok); assert.equal((await one(film.id)).trashed, 0); assert((await act('Alvin', 'trash', { id: film.id })).ok);
  // Emptying: a member only their own, and nothing that came after the look.
  assert.equal((await act('Team', 'forever', { before: Date.now() })).removed, 1); assert(!R2.held.has(`team/${team.id}`) && R2.held.has(`team/${film.id}`)); assert((await act('Alvin', 'forever', { id: film.id })).ok); assert(!R2.held.has(`team/${film.id}`)); assert.equal((await call('Alvin', `files?id=${film.id}`)).status, 404); assert.equal((await json('Alvin', 'social?library')).free, 9 * MB + 3000);
  sql.prepare('UPDATE social_library SET trashed = ? WHERE file = ?').run(now + DAY, pic.id); assert.equal((await act('Alvin', 'forever', { before: now })).removed, 0); assert.equal((await act('Alvin', 'forever', {})).status, 400); assert(R2.held.has(`team/${pic.id}`));
  // 30 days: one day before it stays, one day after it is gone, and files outside Trash stay.
  sql.prepare('UPDATE social_library SET trashed = ? WHERE file = ?').run(now, pic.id); await libraryCare(env, db, now + 29 * DAY); assert(R2.held.has(`team/${pic.id}`)); const rest = sql.prepare('SELECT COUNT(*) AS n FROM social_library').get().n; await libraryCare(env, db, now + 31 * DAY); assert(!R2.held.has(`team/${pic.id}`)); assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM social_library').get().n, rest - 1);
  console.log('The Assets of Social media: everything as it should be.'); process.exit(0);
}
