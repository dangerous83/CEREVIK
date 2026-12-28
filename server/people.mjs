/* The team inside the panel: each member has a page of their own (/admin#team/connie) with a picture, a cover, a few words and posts, and the
   others visit it, like it and answer. Home shows each member their own things (assets/js/admin-people.js).
   · Who writes is never taken from the browser: it is the member of the sign-in (admin_sessions.member).
   · Only the owner of a page writes on it. A post or an answer is deleted by who wrote it, or by the CEO.
   · Pictures and videos lie in the one private storage of the team (team-files.mjs) and open only for somebody who is signed in. Nothing
     of it is in the repository, which is public.
   · Whoever was deleted in Team credentials is not shown any more: the names always come from the list of the sign-in. */
import { readUpTo } from './files.mjs';
import { CEO, memberNames } from './lock.mjs';
import { dropOwned, filesOf, mayTie, prepareFiles, tie, uuid } from './team-files.mjs';

const PAGE = 10;
/* The same numbers stand in assets/js/admin-people.js. */
export const LIMITS = { files: 6, text: 3000, bio: 200, answer: 800 };
const STYLES = 6; // The drawn avatars of admin-people.css.
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS people_profiles (member TEXT PRIMARY KEY, bio TEXT NOT NULL DEFAULT '', avatar TEXT NOT NULL DEFAULT '', cover TEXT NOT NULL DEFAULT '', updated INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS people_posts (id TEXT PRIMARY KEY, member TEXT NOT NULL, text TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL)",
  'CREATE INDEX IF NOT EXISTS people_posts_created ON people_posts(created)',
  'CREATE TABLE IF NOT EXISTS people_answers (id TEXT PRIMARY KEY, post TEXT NOT NULL, member TEXT NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS people_answers_post ON people_answers(post)',
  'CREATE TABLE IF NOT EXISTS people_likes (post TEXT NOT NULL, member TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY (post, member))'
];
const ready = new WeakMap();
function prepare(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).then(() => prepareFiles(db)).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}

class Refused extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
const idOf = value => { if (!uuid(value)) throw new Refused('Invalid request'); return value; };
/* Whose a file is, in the storage of the team. A picture of a profile carries its own number too, so the old one can leave alone. */
const ofPost = id => `post:${id}`, ofProfile = (use, member, id) => `${use}:${member}:${id}`;
/** Files this member has just sent and nobody uses yet, and only of these kinds. */
async function fresh(db, member, ids, kinds) {
  if (!await mayTie(db, member, ids)) return false;
  return (await db.prepare('SELECT type FROM team_files WHERE id IN (SELECT value FROM json_each(?))').bind(JSON.stringify(ids)).all()).results.every(f => kinds.test(f.type));
}
/** A text without control signs and without signs that turn the reading direction. */
function words(value, maximum) {
  const text = typeof value === 'string' ? value.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\n{3,}/g, '\n\n').trim() : '';
  if ([...text].length > maximum) throw new Refused(`This text is too long. ${maximum} letters fit.`);
  return text;
}
async function dataOf(request) {
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) throw new Refused('Invalid request');
  const bytes = await readUpTo(request, 32768); if (!bytes) throw new Refused('This text is too long.', 413);
  let data; try { data = JSON.parse(new TextDecoder().decode(bytes)); } catch { throw new Refused('Invalid request'); }
  if (!data || typeof data !== 'object') throw new Refused('Invalid request'); return data;
}

// ── Reading ──
async function everybody(db, me, names) {
  const [profiles, posts] = await db.batch([db.prepare('SELECT member, bio, avatar, cover FROM people_profiles'), db.prepare('SELECT member, COUNT(*) AS n FROM people_posts GROUP BY member')]);
  return { me, ceo: me === CEO, people: names.map(name => { const { member, ...kept } = profiles.results.find(p => p.member === name) || { bio: '', avatar: '', cover: '' }; return { name, ...kept, posts: posts.results.find(p => p.member === name)?.n || 0 }; }) };
}
async function posts(db, me, names, params) {
  const whose = params.get('posts'), before = Number(params.get('before')) || Number.MAX_SAFE_INTEGER, known = JSON.stringify(names);
  if (whose !== 'all' && !names.includes(whose)) throw new Refused('This page is not here any more.', 404);
  const found = (await db.prepare(`SELECT id, member, text, created FROM people_posts WHERE member IN (SELECT value FROM json_each(?1)) AND (?2 = 'all' OR member = ?2) AND created < ?3 ORDER BY created DESC LIMIT ${PAGE + 1}`).bind(known, whose, before).all()).results;
  const list = found.slice(0, PAGE), ids = JSON.stringify(list.map(p => p.id));
  const files = await filesOf(db, list.map(p => ofPost(p.id))), [answers, likes] = await db.batch([
    db.prepare('SELECT id, post, member, text, created FROM people_answers WHERE post IN (SELECT value FROM json_each(?1)) AND member IN (SELECT value FROM json_each(?2)) ORDER BY created').bind(ids, known),
    db.prepare('SELECT post, member FROM people_likes WHERE post IN (SELECT value FROM json_each(?1)) AND member IN (SELECT value FROM json_each(?2)) ORDER BY created').bind(ids, known)
  ]);
  const of = (rows, id) => rows.results.filter(r => r.post === id).map(({ post, ...r }) => r);
  return { more: found.length > PAGE, posts: list.map(p => ({ ...p, files: (files[ofPost(p.id)] || []).map(f => ({ id: f.id, video: f.type.startsWith('video/') })), answers: of(answers, p.id), likes: of(likes, p.id).map(l => l.member) })) };
}

// ── Writing ──
async function change(env, db, now, me, names, data) {
  const { action } = data;
  if (action === 'profile') {
    const old = await db.prepare('SELECT bio, avatar, cover FROM people_profiles WHERE member = ?').bind(me).first() || { bio: '', avatar: '', cover: '' }, next = { ...old }, taken = [];
    if (data.bio !== undefined) next.bio = words(data.bio, LIMITS.bio);
    for (const use of ['avatar', 'cover']) {
      const value = data[use]; if (value === undefined || value === old[use]) continue;
      // '' is the photo of the team page (or no cover), 'style-3' a drawn avatar, everything else a picture this member has just sent.
      if (value !== '' && !(use === 'avatar' && /^style-\d$/.test(value) && Number(value.slice(6)) >= 1 && Number(value.slice(6)) <= STYLES)
        && !(uuid(value) && await fresh(db, me, [value], /^image\//))) throw new Refused('This picture is not here any more. Please choose it again.');
      if (uuid(value)) taken.push(tie(db, me, [value], ofProfile(use, me, value)));
      next[use] = value;
    }
    await db.batch([...taken, db.prepare('INSERT INTO people_profiles (member, bio, avatar, cover, updated) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(member) DO UPDATE SET bio = ?2, avatar = ?3, cover = ?4, updated = ?5').bind(me, next.bio, next.avatar, next.cover, now)]);
    for (const use of ['avatar', 'cover']) if (old[use] !== next[use] && uuid(old[use])) await dropOwned(env, db, ofProfile(use, me, old[use])).catch(() => {});
    return { ok: true };
  }
  const id = idOf(data.id);
  if (action === 'post') {
    const files = Array.isArray(data.files) ? data.files : [], text = words(data.text, LIMITS.text);
    if (files.length > LIMITS.files || !files.every(uuid) || new Set(files).size !== files.length) throw new Refused('Invalid request');
    if (!text && !files.length) throw new Refused('Please write something, or add a picture.');
    // The number comes from the browser, so a second try after a lost answer makes no second post.
    if (await db.prepare('SELECT 1 AS yes FROM people_posts WHERE id = ?').bind(id).first()) return { ok: true };
    if (!await fresh(db, me, files, files.length > 1 ? /^image\// : /^(?:image|video)\//)) throw new Refused('A post takes pictures or one video. Please add them again.');
    await db.batch([db.prepare('INSERT INTO people_posts (id, member, text, created) VALUES (?, ?, ?, ?)').bind(id, me, text, now), ...(files.length ? [tie(db, me, files, ofPost(id))] : [])]);
    return { ok: true };
  }
  if (action === 'delete-answer') {
    const done = await db.prepare('DELETE FROM people_answers WHERE id = ?1 AND (member = ?2 OR ?2 = ?3)').bind(id, me, CEO).run();
    if (!done.meta?.changes) throw new Refused('This answer is not here any more.', 404); return { ok: true };
  }
  const post = await db.prepare('SELECT member FROM people_posts WHERE id = ?').bind(id).first();
  if (!post || !names.includes(post.member)) throw new Refused('This post is not here any more.', 404);
  if (action === 'delete') {
    if (post.member !== me && me !== CEO) throw new Refused('Only who wrote this post can delete it.', 403);
    if (!env.FILM_BUCKET) throw new Refused('The storage of the pictures is not connected.', 503);
    await dropOwned(env, db, ofPost(id));
    await db.batch(['people_answers WHERE post', 'people_likes WHERE post', 'people_posts WHERE id'].map(where => db.prepare(`DELETE FROM ${where} = ?`).bind(id)));
    return { ok: true };
  }
  if (action === 'like') {
    await (data.on ? db.prepare('INSERT OR IGNORE INTO people_likes (post, member, created) VALUES (?, ?, ?)').bind(id, me, now) : db.prepare('DELETE FROM people_likes WHERE post = ? AND member = ?').bind(id, me)).run();
    return { ok: true };
  }
  if (action === 'answer') {
    const text = words(data.text, LIMITS.answer); if (!text) throw new Refused('Please write your comment.');
    await db.prepare('INSERT OR IGNORE INTO people_answers (id, post, member, text, created) VALUES (?, ?, ?, ?, ?)').bind(idOf(data.answer), id, me, text, now).run();
    return { ok: true };
  }
  throw new Refused('Invalid request');
}

/** /api/admin/people. The caller has checked the sign-in and where the question comes from; `me` is who signed in. */
export async function handlePeople({ request, env, url }, db, now, me) {
  try {
    await prepare(db); const names = await memberNames(db) || [CEO];
    if (!names.includes(me)) throw new Refused('Please sign in again.', 401);
    if (request.method !== 'GET') return await change(env, db, now, me, names, await dataOf(request));
    return url.searchParams.has('posts') ? await posts(db, me, names, url.searchParams) : await everybody(db, me, names);
  } catch (error) { if (error instanceof Refused) return { error: error.message, status: error.status }; throw error; }
}
