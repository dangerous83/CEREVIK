/* Trends: the posts that take off on Instagram, TikTok and YouTube in the field of CEREVIK, and the trends the team reports to the owner.
   The team opens /trends with a password of its own. Its sign-in lives in another cookie and another table than the one of the
   panel, so nothing under /api/admin ever accepts it: the team cannot reach enquiries, numbers or settings.
   The posts are searched through Composio with a key the owner saves in this section. Each search is paid from the
   owner's Composio wallet, so PRICE, ROUND and SEARCHES_A_DAY below are the limits of what this can ever cost.
   Kept are link, name of the maker, start of the caption, numbers and the address of the cover. No video and no picture is stored:
   a cover is fetched for a signed-in viewer when it is shown (see `picture`), so no platform sees who looks. */
import { meta, setMeta } from './mail.mjs';
import { raise } from './alerts.mjs';
import { adminLock, pack, unpack } from './lock.mjs';
import { enter, personal, tool } from './composio.mjs';

const HOUR = 3600000, DAY = 24 * HOUR;
const ROUND = 12 * HOUR, AGAIN = HOUR, STAY = 30 * DAY; // ROUND: how often each search runs. STAY: how long a team member stays signed in.
const PRICE = '0.003', SEARCHES_A_DAY = 50; // The most one search may cost, in US dollars, and how many run in one day.
const YOUNG = 60 * DAY, FEWEST = 2000; // Older posts, and posts hardly anybody saw, are no trend.
const ROUNDS = 25000, SHORTEST = 10, REPORTS_A_DAY = 60;
export const TEAM_COOKIE = '__Host-cerevik_team';
const LOCK = 'trends:lock';

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS trend_posts (id TEXT NOT NULL, topic TEXT NOT NULL, place TEXT NOT NULL, url TEXT NOT NULL, author TEXT NOT NULL, caption TEXT NOT NULL, tags TEXT NOT NULL DEFAULT '', picture TEXT NOT NULL DEFAULT '', views INTEGER NOT NULL, likes INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, seen INTEGER NOT NULL, PRIMARY KEY (id, topic))",
  "CREATE TABLE IF NOT EXISTS trend_sources (id TEXT PRIMARY KEY, next INTEGER NOT NULL DEFAULT 0, good INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '')",
  "CREATE TABLE IF NOT EXISTS trend_reports (id TEXT PRIMARY KEY, created INTEGER NOT NULL, name TEXT NOT NULL, title TEXT NOT NULL, link TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT 'new')",
  'CREATE TABLE IF NOT EXISTS trend_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)'
];
const ready = new WeakMap();
function prepare(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}

// ── What is searched ──
const AI = /\bai\b|\bai[a-z]*(?:film|movie|video|animation|art|ads?|story|drama)|\b(?:higgs?field|seedance|dreamina|kling|runway|sora|veo|midjourney|hailuo|capcut|happywan|wan \d)/i;
const FILM = /film|movie|cinema|short|anim[ae]|drama|story|episode|trailer|series/i;
const AD = /\bads?\b|\badvert|commercial|\bspec ?ad|\bcampaign|(?:ai|spec|creative|funny|video)ads?\b/i;
const DESIGN = /design|poster|logo|typograph|illustrator|photoshop|mock-?up|branding|canva|figma/i;
// Warnings about fraud, politics and promises of quick money come up in the same searches and are nothing to learn from.
const NOISE = /\bscams?\b|\btrump\b|\bbiden\b|politic|election|\bfuck|passive income|make money online|ingresos|money ?mindset|wifi ?money|\bporn|\bnsfw\b/i;
/** The subjects, in the order of the panel. `fits` sees the caption with its hashtags. */
export const SUBJECTS = {
  film: text => AI.test(text) && FILM.test(text), funny: text => AD.test(text),
  ads: (text, place) => AD.test(text) && (place === 'instagram' || AI.test(text)), // Instagram's own search keeps to the words.
  higgsfield: text => /higgs?field/i.test(text), seedance: text => /seedance|dreamina/i.test(text), design: text => DESIGN.test(text)
};
const instagram = (topic, query) => ({ id: `ig-${query.replace(/ /g, '-')}`, topic, place: 'instagram', slug: 'GETANYAPI_INSTAGRAM_REELS_SEARCH', ask: { query } });
const tiktok = (topic, query, sort = 'most-liked') => ({ id: `tt-${query.replace(/ /g, '-')}`, topic, place: 'tiktok', slug: 'GETANYAPI_TIKTOK_SEARCH_KEYWORD', ask: { query, date_posted: 30, sort_by: sort } });
const youtube = (topic, query) => ({ id: `yt-${query.replace(/ /g, '-')}`, topic, place: 'youtube', slug: 'GETANYAPI_YOUTUBE_SEARCH', ask: { query, upload_date: 'this_month' } });
export const SOURCES = [
  instagram('film', 'ai film'), tiktok('film', 'ai film'), instagram('film', 'ai mini movie'), youtube('film', 'ai film higgsfield'),
  instagram('funny', 'funny ai commercial'), tiktok('funny', 'funny ai commercial', 'relevance'),
  instagram('ads', 'ai ad spec commercial'), tiktok('ads', 'ai commercial'),
  instagram('higgsfield', 'higgsfield'), tiktok('higgsfield', 'higgsfield', 'relevance'), youtube('higgsfield', 'higgsfield ai'),
  instagram('seedance', 'seedance'), tiktok('seedance', 'seedance', 'relevance'), youtube('seedance', 'seedance'),
  instagram('design', 'ai graphic design'), tiktok('design', 'graphic design'), tiktok('design', 'graphic design ai')
];
const HOST = { instagram: 'instagram.com', tiktok: 'tiktok.com', youtube: 'youtube.com' };

const line = (value, most) => [...String(value ?? '').replace(/[\u0000-\u001f\u007f\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, most).join('');
/** Only ordinary web addresses. Anything else (javascript:, data:, names with a password) is refused. */
export function webAddress(value, longest = 600) {
  try {
    const url = new URL(String(value || '').trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !/\.[a-z0-9-]{2,}$/i.test(url.hostname)) return '';
    return url.href.length <= longest ? url.href : '';
  } catch { return ''; }
}
const belongs = (url, host) => { const h = new URL(url).hostname; return h === host || h.endsWith(`.${host}`); };

/** The found posts as rows. Everything in them is a stranger's text and is only ever shown as text. */
export function readPosts(found, source, now) {
  return (Array.isArray(found) ? found : []).map(p => {
    const url = webAddress(p?.u), caption = line(p?.c, 220), created = Math.min(Number(p?.t) * 1000, now), views = Math.round(Number(p?.v)) || 0;
    const tags = (Array.isArray(p?.h) ? p.h : []).map(t => String(t).toLowerCase().replace(/[^\p{L}\p{N}_]/gu, '')).filter(t => t && t.length < 40).slice(0, 14).join(' ');
    if (!p?.i || !url || !belongs(url, HOST[source.place]) || !(created > now - YOUNG) || views < FEWEST) return null;
    const text = `${p.c || ''} ${tags}`; if (NOISE.test(text) || !SUBJECTS[source.topic](text, source.place)) return null;
    return { id: `${source.place}:${line(p.i, 80)}`, url, author: line(p.a, 60), caption, tags, picture: webAddress(p.p, 2000), views, likes: Math.max(0, Math.round(Number(p.l)) || 0), created };
  }).filter(Boolean);
}

async function collect(db, now, source, key) {
  const note = (text, good) => db.prepare('UPDATE trend_sources SET next = ?, note = ?, good = CASE WHEN ? THEN ? ELSE good END WHERE id = ?').bind(now + (good ? ROUND : AGAIN), text, good ? 1 : 0, now, source.id).run();
  try {
    const slot = Math.floor(now / ROUND), since = Math.floor((slot * ROUND - YOUNG) / 1000);
    // The answer is cut down before it is sent: Composio puts a long one into a file instead. The same key within one round is paid once.
    const jq = `[(.data|(.videos//.reels//[]))[]|{i:(.id//.shortcode),u:.url,v:(.views//0),l:(.likes//0),t:(.createdUtc//0),a:(.author//.username//.channel),c:((.caption//.title//"")|.[0:260]),h:((.hashtags//[])|.[0:14]),p:(.image//.thumbnail)}|select(.v>=${FEWEST} and .t>${since})]|sort_by(-.v)|.[0:16]`;
    const answer = await tool(key, 'COMPOSIO_MULTI_EXECUTE_TOOL', { sync_response_to_workbench: false, tools: [{ tool_slug: source.slug, arguments: { ...source.ask, jq, max_cost_usd: PRICE, idempotency_key: `cerevik-${source.id}-${slot}` } }] });
    const result = answer.results?.[0], found = result?.response?.data?.output;
    if (!Array.isArray(found)) { await note(line(result?.error || result?.response?.error || 'The answer could not be read.', 160), false); return; }
    const rows = readPosts(found, source, now);
    if (rows.length) await db.prepare("INSERT INTO trend_posts (id, topic, place, url, author, caption, tags, picture, views, likes, created, seen) SELECT value ->> 'id', ?1, ?2, value ->> 'url', value ->> 'author', value ->> 'caption', value ->> 'tags', value ->> 'picture', value ->> 'views', value ->> 'likes', value ->> 'created', ?3 FROM json_each(?4) WHERE true ON CONFLICT(id, topic) DO UPDATE SET author = excluded.author, caption = excluded.caption, tags = excluded.tags, picture = excluded.picture, views = excluded.views, likes = excluded.likes, seen = excluded.seen").bind(source.topic, source.place, now, JSON.stringify(rows)).run();
    await note(`${rows.length} of ${found.length}`, true);
  } catch (error) { await note(line(error.message, 160), false); }
}
/** The searches need the key of a personal Composio account: only that one can use the paid search tools without a contract of its own. */
const WALLET = 'trends:composio';
const keyOf = async db => { const own = await meta(db, WALLET); return personal(own) ? own : ''; };
async function setKey(db, value) {
  const key = String(value || '').trim(), where = 'In Composio open Settings, then Sessions & API Key, press Copy, and paste it here.';
  if (!personal(key)) return { error: `The key starts with ck_. ${where}` };
  try { await enter(key, true); } catch (e) { return { error: e.refused ? `Composio does not accept this key. ${where}` : e.message }; }
  await setMeta(db, WALLET, key);
  await db.prepare("UPDATE trend_sources SET next = 0 WHERE good = 0").run(); // What failed with the key before is tried again now.
  return { ok: true };
}
/** Runs the searches that are due, two at a time. Each is taken by one caller only, however many look at once. */
export async function trendsDue(db, now) {
  await prepare(db);
  const key = await keyOf(db); if (!key) return;
  await db.prepare(`INSERT OR IGNORE INTO trend_sources (id) VALUES ${SOURCES.map(() => '(?)').join(', ')}`).bind(...SOURCES.map(s => s.id)).run();
  const due = (await db.prepare('SELECT id FROM trend_sources WHERE next <= ?').bind(now).all()).results.map(r => r.id);
  const picked = SOURCES.filter(s => due.includes(s.id)).slice(0, 2); if (!picked.length) return;
  await Promise.all(picked.map(async source => {
    if (!await db.prepare('UPDATE trend_sources SET next = ? WHERE id = ? AND next <= ? RETURNING id').bind(now + AGAIN, source.id, now).first()) return;
    const today = await db.prepare('INSERT INTO analytics_limits (key, count, expires) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count').bind(`trends:searches:${Math.floor(now / DAY)}`, now + DAY).first();
    if (Number(today?.count) <= SEARCHES_A_DAY) await collect(db, now, source, key);
  }));
  await db.prepare('DELETE FROM trend_posts WHERE seen < ? OR created < ?').bind(now - 7 * DAY, now - YOUNG).run();
}
/** A picture up to `most` bytes, or nothing when it is larger. */
async function bytesOf(response, most) {
  const reader = response.body?.getReader(), chunks = []; let size = 0;
  while (reader) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); size += value.length; if (size > most) { await reader.cancel().catch(() => {}); return null; } }
  const all = new Uint8Array(size); let at = 0; for (const c of chunks) { all.set(c, at); at += c.length; } return all;
}
/** Shows the cover of one post of the list, and nothing else: the address comes from the database, never from the question. */
async function picture(db, id, json) {
  const row = await db.prepare("SELECT picture FROM trend_posts WHERE id = ? AND picture <> '' ORDER BY seen DESC LIMIT 1").bind(id || '').first(), nothing = () => json({ error: 'No picture' }, 404);
  if (!row) return nothing();
  try {
    const answer = await fetch(row.picture, { headers: { 'User-Agent': 'CEREVIK-Trends/1.0', Accept: 'image/webp,image/jpeg,image/png' }, signal: AbortSignal.timeout(9000) });
    const type = (answer.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    if (!answer.ok || !/^image\/(jpeg|jpg|png|webp|gif|avif)$/.test(type)) return nothing();
    const bytes = await bytesOf(answer, 6000000); if (!bytes?.length) return nothing();
    return new Response(bytes, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow' } });
  } catch { return nothing(); }
}

// ── The password of the team ──
async function stretch(password, salt, rounds) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, key, 256));
}
const lockOf = async db => { try { return JSON.parse(await meta(db, LOCK) || 'null'); } catch { return null; } };
async function fits(lock, password) {
  const a = await stretch(password, unpack(lock.salt), lock.rounds), b = unpack(lock.hash);
  let different = a.length ^ b.length; for (let i = 0; i < a.length; i++) different |= a[i] ^ b[i];
  return different === 0;
}
async function setPassword(env, db, now, value) {
  const password = typeof value === 'string' ? value.trim() : '';
  if (password.length < SHORTEST || password.length > 200) return { error: `Please use at least ${SHORTEST} characters.` };
  if (await (await adminLock(env, db))?.fits(password)) return { error: 'This is the password of your own panel. Please choose another one for the team.' };
  const salt = crypto.getRandomValues(new Uint8Array(16));
  await setMeta(db, LOCK, JSON.stringify({ salt: pack(salt), rounds: ROUNDS, hash: pack(await stretch(password, salt, ROUNDS)), since: now }));
  await db.prepare('DELETE FROM trend_sessions').run(); // A new password signs everybody out.
  return { ok: true };
}

// ── Reports ──
async function report(env, db, now, data, allowed) {
  const name = line(data.name, 40), title = line(data.title, 140), note = String(data.note ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, 1000);
  const raw = String(data.link ?? '').trim(), link = raw ? webAddress(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`) : '';
  if (name.length < 2) return { error: 'Please choose your name.' };
  if (title.length < 3) return { error: 'Please say in a few words what the trend is.' };
  if (raw && !link) return { error: 'This link does not work. Please copy the whole address from the browser or the app.' };
  if (!link && note.length < 3) return { error: 'Please add a link or a short note.' };
  if (!await allowed(`trends:reports:${Math.floor(now / DAY)}`, REPORTS_A_DAY, now + DAY)) return { error: 'That is enough for today. Please send more tomorrow.' };
  const id = crypto.randomUUID();
  await db.prepare('INSERT INTO trend_reports (id, created, name, title, link, note) VALUES (?, ?, ?, ?, ?, ?)').bind(id, now, name, title, link, note).run();
  return { ok: true, alert: () => raise(env, db, now, { id: `trend:${id}`, kind: 'report', title: `${name} reported a trend`, body: `${title}${note ? `\n${note.slice(0, 180)}` : ''}`, url: '/admin#trends' }) };
}
const uuid = value => /^[a-f0-9-]{36}$/.test(value || '');

async function state(db, now, owner) {
  const [reports, sources, sessions, posts] = (await db.batch([
    db.prepare('SELECT id, created, name, title, link, note, state FROM trend_reports ORDER BY created DESC LIMIT 100'),
    db.prepare('SELECT id, next, good, note FROM trend_sources'),
    db.prepare('SELECT COUNT(*) AS n FROM trend_sessions WHERE expires > ?').bind(now),
    db.prepare("SELECT id, topic, place, url, author, caption, tags, picture <> '' AS picture, views, likes, created FROM trend_posts WHERE seen > ? AND created > ? ORDER BY views DESC LIMIT 400").bind(now - 3 * DAY, now - YOUNG)
  ])).map(r => r.results);
  const lock = owner ? await lockOf(db) : null, ready = Boolean(await keyOf(db)), known = SOURCES.map(({ id }) => sources.find(s => s.id === id));
  // One post can belong to several subjects.
  const each = new Map(); for (const { topic, ...p } of posts) if (each.has(p.id)) each.get(p.id).topics.push(topic); else each.set(p.id, { ...p, topics: [topic] });
  return { who: owner ? 'owner' : 'team', now, ready, checked: Math.max(0, ...known.map(s => s?.good || 0)), more: ready && known.some(s => !s || s.next <= now), posts: [...each.values()], reports,
    ...(owner ? { lock: lock ? { since: lock.since, devices: Number(sessions[0].n) } : null, trouble: known.every(s => s && !s.good && s.note) ? known[0].note : '' } : {}) };
}

/** Everything under /api/trends. `tools` are the sign-in helpers of analytics.mjs; `owner` says that the panel's own session is open. */
export async function handleTrends({ request, env, waitUntil }, db, now, route, tools) {
  const { json, cookieValue, digest, random, limit, count, bodyJSON, address, owner } = tools;
  await prepare(db);
  const token = cookieValue(request, TEAM_COOKIE), known = /^[a-f0-9]{64}$/.test(token) ? await digest(token) : '';
  const team = Boolean(known && await db.prepare('SELECT 1 AS yes FROM trend_sessions WHERE token = ? AND expires > ?').bind(known, now).first());
  if (request.method === 'GET') {
    if (!['/api/trends', '/api/trends/picture'].includes(route)) return json({ error: 'Method not allowed' }, 405);
    if (!owner && !team) return json({ error: 'Please sign in.', open: Boolean(await lockOf(db)) }, 401);
    if (route === '/api/trends/picture') return picture(db, new URL(request.url).searchParams.get('post'), json);
    waitUntil(trendsDue(db, now).catch(() => {}));
    // The panel asks as the owner, the page of the team as the team, also when both are open in one browser.
    return json(await state(db, now, owner && new URL(request.url).searchParams.get('as') !== 'team'));
  }
  const data = await bodyJSON(request); if (!data || typeof data !== 'object') throw new Error('Invalid request');
  if (route === '/api/trends/login') {
    const lock = await lockOf(db); if (!lock) return json({ error: 'This page is not open yet. Ask Alvin for the password.' }, 503);
    if (typeof data.password !== 'string' || data.password.length > 256) return json({ error: 'Invalid login' }, 400);
    const place = await digest(`trends:${address}:${lock.salt}`);
    if (await count(`team-login:${place}:${Math.floor(now / 900000)}`, now + 900000) > 8) return json({ error: 'Too many attempts. Please wait 15 minutes.' }, 429, { 'Retry-After': '900' });
    if (await count(`team-login:${place}:day${Math.floor(now / DAY)}`, now + DAY) > 60) return json({ error: 'Too many attempts today. Please try again tomorrow.' }, 429, { 'Retry-After': '86400' });
    if (!await fits(lock, data.password.trim())) return json({ error: 'Incorrect password.' }, 401);
    const fresh = random();
    await db.batch([db.prepare('DELETE FROM trend_sessions WHERE expires <= ?').bind(now), db.prepare('INSERT INTO trend_sessions (token, expires) VALUES (?, ?)').bind(await digest(fresh), now + STAY)]);
    return json({ ok: true }, 200, { 'Set-Cookie': `${TEAM_COOKIE}=${fresh}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${STAY / 1000}` });
  }
  if (route === '/api/trends/logout') {
    if (known) await db.prepare('DELETE FROM trend_sessions WHERE token = ?').bind(known).run();
    return json({ ok: true }, 200, { 'Set-Cookie': `${TEAM_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
  }
  if (route !== '/api/trends') return json({ error: 'Not found' }, 404);
  if (!owner && !team) return json({ error: 'Please sign in.' }, 401);
  const answer = result => json(result, result.error ? 400 : 200);
  if (data.action === 'report') { const { alert, ...done } = await report(env, db, now, data, limit); if (alert) waitUntil(alert().catch(() => {})); return answer(done); }
  // Everything below belongs to the owner alone.
  if (!owner) return json({ error: 'Only the owner can do this.' }, 403);
  if (data.action === 'password') return answer(await setPassword(env, db, now, data.password));
  if (data.action === 'key') return answer(await setKey(db, data.key));
  if (data.action === 'stop') { await db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(WALLET).run(); return answer({ ok: true }); }
  if (data.action === 'close') { await db.batch([db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(LOCK), db.prepare('DELETE FROM trend_sessions')]); return answer({ ok: true }); }
  if (data.action === 'mark' && uuid(data.id) && ['new', 'seen', 'good'].includes(data.state)) { await db.prepare('UPDATE trend_reports SET state = ? WHERE id = ?').bind(data.state, data.id).run(); return answer({ ok: true }); }
  if (data.action === 'remove' && uuid(data.id)) { await db.prepare('DELETE FROM trend_reports WHERE id = ?').bind(data.id).run(); return answer({ ok: true }); }
  return answer({ error: 'Unknown action.' });
}
