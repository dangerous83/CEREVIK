/* The post planner of the panel: write a post, tick where it goes (Instagram, Facebook, LinkedIn, ...), plan its day and time, and it goes out by itself.
   Buffer (buffer.com) holds the planned posts and sends them on the minute. Its key is saved in the database like the mail key and never
   leaves the server: the panel only hears the names of the channels. Every change, new time and removal here is made in Buffer first, then here.
   Pictures and videos wait in the film bucket under social/ and are removed a day after the post is out. */
import { meta, setMeta } from './mail.mjs';
import { raise } from './alerts.mjs';
import { byteRange } from './films.mjs';
import { copies, isOff } from './blog-feed.mjs';
import { library, libraryAdd, libraryForever, libraryMove, libraryThumb } from './library.mjs';
import { SHELF } from './team-files.mjs';
import { CONTACT, watch, write } from './words.mjs';

export const SOCIAL_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS social_posts (id TEXT PRIMARY KEY, created INTEGER NOT NULL, updated INTEGER NOT NULL, due INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL, hook TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', cta TEXT NOT NULL DEFAULT '', tags TEXT NOT NULL DEFAULT '',
    media TEXT NOT NULL DEFAULT '[]', thumb TEXT NOT NULL DEFAULT '', ai INTEGER NOT NULL DEFAULT 0, parts TEXT NOT NULL DEFAULT '', container TEXT NOT NULL DEFAULT '', lease INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0, error TEXT NOT NULL DEFAULT '', link TEXT NOT NULL DEFAULT '', published INTEGER NOT NULL DEFAULT 0, contact INTEGER NOT NULL DEFAULT 0)`,
  'CREATE INDEX IF NOT EXISTS social_posts_due ON social_posts(state, due)',
  'CREATE TABLE IF NOT EXISTS social_media (id TEXT PRIMARY KEY, created INTEGER NOT NULL, type TEXT NOT NULL, size INTEGER NOT NULL)'
];

/* In social_posts, `container` holds { shape, to: { channel: { type, id, state, due, sent, link, error } } }: what became of the post in each
   place, with its number in Buffer. `parts` says which file became which asset there. `state` of the row sums the places up. */
const BUFFER = 'https://api.buffer.com', UPLOADS = 'https://uploads.buffer.com/uploads';
const MINUTE = 60000, HOUR = 3600000, DAY = 86400000;
const MB = 1048576, LIMIT = { image: 8 * MB, video: 95 * MB, shelf: SHELF }; // The free storage has about 2 GB left beside the films. Buffer takes 100 MB in one go.
/* A day. Looking takes about 42 neurons for the pictures and 47 for each minute of sound, writing about 12 for each try (three at most):
   under 4,000 on the fullest day. The free 10,000 are shared with the assistant (server/chat.mjs), which takes about 5,300 on its fullest day. */
const SUGGESTIONS = 30, WATCHES = 25;
const SHOTS = 12, SHOT = 220000, SOUND = 2000000; // Small pictures the AI may look at in one go, the letters each may take, and the letters of the sound (90 seconds).

const uuid = value => typeof value === 'string' && /^[a-f0-9-]{36}$/.test(value);
const clean = (value, max) => String(value ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max);
const list = text => { try { const v = JSON.parse(text); return Array.isArray(v) ? v : []; } catch { return []; } };
const fileKey = m => `social/${m.id}.${m.type === 'video' ? 'mp4' : 'jpg'}`;
/* What each network takes, from Buffer's own pages (developers.buffer.com/guides/character-limits, support.buffer.com). `one`: pictures or one video, not both.
   `cover`: Buffer can set the cover of a video there (Pinterest is not used here). */
const plain = text => text.length, points = text => [...text].length;
const NETS = {
  instagram: { name: 'Instagram', types: ['post', 'reel', 'story'], text: 2200, count: text => text.length + (text.match(/\n/g) || []).length, need: true, most: 10, cover: true },
  facebook: { name: 'Facebook', types: ['post', 'reel', 'story'], text: 5000, count: plain, one: true, most: 10 },
  linkedin: { name: 'LinkedIn', text: 3000, count: text => text.replace(/https?:\/\/\S+/g, 'x'.repeat(24)).length, one: true, most: 20 },
  threads: { name: 'Threads', text: 500, count: points, most: 20 },
  bluesky: { name: 'Bluesky', text: 300, count: points, one: true, most: 10 },
  tiktok: { name: 'TikTok', text: 2200, count: plain, need: true, one: true, most: 10, cover: true },
  twitter: { name: 'X', text: 25000, count: plain, most: 4 }
};
const nameOf = c => NETS[c.service]?.name || c.service, typeOf = (c, type) => NETS[c.service]?.types ? NETS[c.service].types.includes(type) ? type : 'post' : '';
/** The contact lines stand above the hashtags, unless they are switched off or already written by hand. */
export const captionOf = p => [p.hook, p.body, p.cta, p.contact && !/info@cerevik\.com/i.test(`${p.hook}${p.body}${p.cta}${p.tags}`) ? CONTACT : '', p.tags].map(t => String(t || '').trim()).filter(Boolean).join('\n\n');

// ── Buffer ──
const saved = async (db, key) => { try { return JSON.parse(await meta(db, key) || 'null'); } catch { return null; } };
const forget = (db, key) => db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(key).run();
export const account = async db => { const mine = await saved(db, 'social:account'); return mine?.organization ? { channels: [], ...mine } : null; };
const saveAccount = (db, value) => setMeta(db, 'social:account', JSON.stringify(value));
const hide = (text, key) => String(text).split(key).join('…').slice(0, 300);
const fault = (text, more = {}) => Object.assign(new Error(text), more);
/** One question to Buffer. An answer that never came is marked `lost`: it may still have worked. */
export async function buffer(key, query, variables = {}) {
  let response, answer;
  try {
    response = await fetch(BUFFER, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(25000) });
    answer = await response.json();
  } catch { throw fault('Buffer did not answer.', { lost: true }); }
  const e = answer.errors?.[0], code = e?.extensions?.code || '';
  if (response.status === 401 || /^UNAUTH/.test(code)) throw fault('Buffer does not accept the key any more.', { out: true });
  if (response.status === 429 || code === 'RATE_LIMIT_EXCEEDED') throw fault('Buffer has had enough questions for now. Please try again in some minutes.');
  if (e) throw fault(code === 'FORBIDDEN' ? 'This key may not do that. Make a new key in Buffer and leave every permission ticked.' : `Buffer said: ${hide(e.message, key)}`, { missing: code === 'NOT_FOUND' || /not found/i.test(e.message || ''), lost: code === 'UNEXPECTED' });
  if (!response.ok || !answer.data) throw fault(`Buffer answered ${response.status}.`, { lost: true });
  return answer.data;
}
/** For a change: Buffer answers either with the result or with a reason in words. */
async function change(key, query, variables) {
  const result = Object.values(await buffer(key, query, variables))[0] || {};
  if (result.message) throw fault(result.__typename === 'LimitReachedError' ? `Buffer has reached its limit: ${hide(result.message, key)} On the free plan 10 posts can wait at a time in each place. Save this one as a draft and plan it later.` : `Buffer said: ${hide(result.message, key)}`, { missing: result.__typename === 'NotFoundError' });
  return result;
}
/** With `cover`, Buffer also says which moment of the video it took. */
const NODE = 'id status dueAt sentAt externalLink schedulingType notificationStatus error { message }', result = cover => `{ __typename ... on PostActionSuccess { post { ${NODE}${cover ? ' assets { ... on VideoAsset { video { thumbnailOffset } } }' : ''} } } ... on MutationError { message } }`;
const WHERE = 'In Buffer click your profile picture at the bottom left, then API, then + New Key.';

const CHANNELS = 'query ($id: OrganizationId!) { channels(input: { organizationId: $id }) { id name displayName service type isDisconnected isLocked isQueuePaused } }';
const trouble = c => c.isDisconnected ? 'Buffer has lost the connection. Reconnect it in Buffer.' : c.isLocked ? 'Locked in Buffer. Unlock it there.' : c.isQueuePaused ? 'Its queue is paused in Buffer. Resume it there.'
  : !NETS[c.service] ? 'This planner cannot post there yet.' : c.service === 'instagram' && c.type === 'profile' ? 'A personal account. Instagram lets others post only for Business and Creator accounts.' : c.service === 'facebook' && c.type === 'group' ? 'Facebook lets nobody post in groups automatically.' : '';
const short = c => ({ id: String(c.id), service: String(c.service), name: String(c.displayName || c.name || '').slice(0, 80), problem: trouble(c) });
const ORDER = Object.keys(NETS), ordered = list => list.sort((a, b) => (ORDER.indexOf(a.service) + 99) % 99 - (ORDER.indexOf(b.service) + 99) % 99);
const WHO = 'query { account { email organizations { id name } } }', who = (me, id) => [me?.email, me?.organizations?.find(o => o.id === id)?.name].filter(Boolean).join(', ').slice(0, 160);
async function connect(db, now, value) {
  const key = String(value || '').trim();
  if (!/^[\x21-\x7e]{16,500}$/.test(key)) return { error: `That does not look like a Buffer key. ${WHERE}` };
  try {
    const { account: me } = await buffer(key, WHO); let best = null;
    for (const { id } of me?.organizations || []) { const list = ordered(((await buffer(key, CHANNELS, { id })).channels || []).map(short)); if (!best || list.filter(c => !c.problem).length > best.list.filter(c => !c.problem).length) best = { id, list }; }
    if (!best?.list.length) return { error: 'This Buffer account has no channel yet. Connect your Instagram in Buffer first.' };
    if (best.list.every(c => c.problem)) return { error: `${nameOf(best.list[0])}, ${best.list[0].name}: ${best.list[0].problem}` };
    // Asks for the permission to send files, with an empty question that stores nothing.
    const may = await fetch(`${UPLOADS}/url`, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (may?.status === 403) return { error: 'This key may not send pictures. Make a new key in Buffer and leave every permission ticked.' };
    await saveAccount(db, { key, organization: best.id, owner: who(me, best.id), channels: best.list, seen: now, since: now, broken: '' });
    return { ok: true, names: best.list.filter(c => !c.problem).map(nameOf) };
  } catch (e) { return { error: e.out ? `Buffer does not accept this key. ${WHERE}` : e.message }; }
}
async function keyEnded(env, db, now, mine) {
  const why = 'Buffer does not accept the key any more. Posts that are already planned still go out. Save a new key for the next ones.';
  await saveAccount(db, { ...mine, seen: now, broken: why });
  await raise(env, db, now, { id: `social:key:${Math.floor(now / DAY)}`, kind: 'problem', title: 'Post planner: Buffer needs a new key', body: why, url: '/admin#instagram', urgent: true });
}
/** Reads the channels again, so one that is connected in Buffer later appears here by itself. */
async function refresh(env, db, now, gap) {
  const mine = await account(db); if (!mine || mine.broken || now - (mine.seen || 0) < gap) return;
  if (!mine.owner) try { const { account: me } = await buffer(mine.key, WHO); mine.owner = who(me, mine.organization); } catch { /* Only for show. */ }
  try { await saveAccount(db, { ...mine, channels: ordered(((await buffer(mine.key, CHANNELS, { id: mine.organization })).channels || []).map(short)), seen: now }); }
  catch (e) { if (e.out) await keyEnded(env, db, now, mine); }
}
/** Once a day: is every channel that has a planned post still in order? */
async function checkAccount(env, db, now) {
  await refresh(env, db, now, 12 * HOUR); const mine = await account(db); if (!mine) return;
  const used = new Set((await db.prepare("SELECT container FROM social_posts WHERE state IN ('scheduled', 'working')").all()).results.flatMap(p => Object.entries(planOf(p, mine).to).filter(([, t]) => t.state === 'scheduled').map(([id]) => id)));
  for (const c of mine.channels.filter(c => c.problem && used.has(c.id))) await raise(env, db, now, { id: `social:channel:${c.id}:${Math.floor(now / DAY)}`, kind: 'problem', title: `Post planner: ${nameOf(c)} needs you`, body: `${c.problem} Posts are planned there.`, url: '/admin#instagram', urgent: true });
}

/** Sends one file from the storage to Buffer and gives back its number there. */
async function asset(env, mine, m) {
  const object = await env.FILM_BUCKET.get(fileKey(m)); if (!object) throw fault('A file of this post is missing. Please add it again.');
  const b64 = text => btoa(text); let response, data = {};
  try {
    response = await fetch(UPLOADS, { method: 'POST', headers: { Authorization: `Bearer ${mine.key}`, 'Tus-Resumable': '1.0.0', 'Content-Type': 'application/offset+octet-stream', 'Upload-Length': String(object.size), 'Upload-Metadata': `filename ${b64(`${m.id}.${m.type === 'video' ? 'mp4' : 'jpg'}`)},organizationId ${b64(mine.organization)}` }, body: object.body, signal: AbortSignal.timeout(100000) });
    data = await response.json().catch(() => ({}));
  } catch { throw fault('A file did not reach Buffer. Please try again.'); }
  if (response.status === 401) throw fault('Buffer does not accept the key any more.', { out: true });
  if (response.status === 403) throw fault('This key may not send pictures. Make a new key in Buffer and leave every permission ticked.');
  if (!response.ok || !data.id) throw fault(response.status === 429 ? 'Buffer takes 30 files a minute. Please try again in a minute.' : `Buffer could not use a file. ${hide(data.error || '', mine.key)}`.trim());
  return String(data.id);
}

// ── What Buffer did with the posts ──
const titleOf = post => (post.hook || post.body || 'Your post').split('\n')[0].slice(0, 80);
const flat = text => String(text || '').replace(/\s+/g, ' ').trim();
/** Where a post goes. A row from the first days holds only a number, of Instagram. */
function planOf(post, mine) {
  try { const v = JSON.parse(post.container); if (v?.to) return { shape: '', ...v }; } catch { /* Not in the new form. */ }
  const first = mine?.channels.find(c => c.service === 'instagram')?.id || mine?.channel;
  return { shape: '', to: post.container && first ? { [first]: { type: 'post', id: post.container, state: post.state, due: post.due, link: post.link, sent: post.published, error: post.error } } : {} };
}
const textFor = (post, type) => type === 'story' ? '' : captionOf(post);
/** What the row says about all places together. */
function sum(P, post) {
  const all = Object.values(P.to), some = state => all.filter(t => t.state === state), waiting = some('scheduled'), out = some('published');
  return { container: JSON.stringify(P), state: some('working').length ? 'working' : waiting.length ? 'scheduled' : some('failed').length ? 'failed' : out.length ? 'published' : 'draft',
    due: waiting.length ? Math.min(...waiting.map(t => t.due || post.due)) : post.due, published: Math.max(0, ...out.map(t => t.sent || 0)), link: out.find(t => t.link)?.link || '' };
}
const set = (db, id, fields, more = '', values = []) => { const keys = Object.keys(fields); return db.prepare(`UPDATE social_posts SET ${keys.map(k => `${k} = ?`).join(', ')} WHERE id = ?${more}`).bind(...keys.map(k => fields[k]), id, ...values).run(); };

/** Why Buffer would not send this post by itself, or nothing when it will. */
const held = node => ['draft', 'needs_approval'].includes(node?.status) ? 'Buffer keeps it as a draft, so it would not go out.' : node?.status === 'scheduled' && node.schedulingType === 'notification' ? 'Buffer would only send a reminder to your phone and not post it.' : '';
/** Takes over what Buffer says about one place. `node` is null when Buffer does not have the post any more. Gives back a message for the owner, if there is one. */
function learn(now, post, c, t, node) {
  const net = c ? nameOf(c) : 'Buffer', at = `social:${post.id}:${c?.id || ''}`, url = '/admin#instagram';
  if (!node) { Object.assign(t, { id: '', state: '', error: 'Removed in Buffer, so it does not go out.' }); return null; }
  Object.assign(t, { id: String(node.id), due: Date.parse(node.dueAt || '') || t.due || post.due, error: '', hold: 0, sure: 0 });
  if (node.status === 'sent' && node.schedulingType === 'notification' && node.notificationStatus !== 'markedAsPublished') {
    Object.assign(t, { state: 'failed', error: `Buffer only sent a reminder to your phone. It is not on ${net}. Press Change and plan it again.` });
    return { id: `${at}:${post.updated}`, kind: 'problem', title: `A post did not go out on ${net}`, body: `${titleOf(post)}\nBuffer only sent a reminder.`, url, urgent: true };
  }
  if (node.status === 'sent') {
    Object.assign(t, { state: 'published', sent: Date.parse(node.sentAt || '') || now, link: /^https:\/\/[^\s"<>]+$/.test(node.externalLink || '') ? node.externalLink : '' });
    return { id: `${at}:out`, kind: 'report', title: `Your post is out on ${net}`, body: titleOf(post), url };
  }
  if (node.status === 'error') {
    Object.assign(t, { state: 'failed', error: String(node.error?.message || `${net} did not take it.`).slice(0, 300) });
    return { id: `${at}:${post.updated}`, kind: 'problem', title: `A post did not go out on ${net}`, body: `${titleOf(post)}\n${t.error}`.slice(0, 500), url, urgent: true };
  }
  if (node.status === 'sending') { t.state = 'working'; return null; }
  t.state = 'scheduled';
  const why = held(node);
  if (why) { Object.assign(t, { hold: 1, error: `${why} Press Repair.` }); return { id: `${at}:held:${post.updated}`, kind: 'problem', title: `A post would not go out by itself on ${net}`, body: `${titleOf(post)}\nOpen the planner and press Repair.`, url, urgent: true }; }
  t.sure = 1; // Buffer has it as planned and automatic.
  if (now - Math.max(t.due, post.updated) <= 15 * MINUTE) return null;
  t.error = 'Its time has passed, but Buffer has not sent it yet. Is the queue paused there?';
  return { id: `${at}:late:${t.due}`, kind: 'problem', title: `A post is late on ${net}`, body: `${titleOf(post)}\nBuffer has not sent it yet.`, url, urgent: true };
}
/** Writes the news of one row, unless the owner changed it in the meantime. */
async function keep(env, db, now, post, P, news) {
  const done = await set(db, post.id, { ...sum(P, post), lease: 0, error: '' }, ' AND container = ? AND updated = ?', [post.container, post.updated]);
  if (done.meta?.changes) for (const n of news.filter(Boolean)) await raise(env, db, now, n);
}
/** Asks for several posts in one question. One that is gone spoils the whole answer, so then each is asked for alone. */
async function ask(mine, ids) {
  const real = p => { if (!p?.id) throw fault('Buffer gave no clear answer.'); return p; }; // Only a plain "not found" counts as gone.
  const one = async id => { try { return real((await buffer(mine.key, `query ($id: PostId!) { post(input: { id: $id }) { ${NODE} } }`, { id })).post); } catch (e) { if (e.missing) return null; throw e; } };
  if (ids.length === 1) return [await one(ids[0])];
  try { const found = await buffer(mine.key, `query (${ids.map((_, i) => `$p${i}: PostId!`).join(', ')}) { ${ids.map((_, i) => `p${i}: post(input: { id: $p${i} }) { ${NODE} }`).join(' ')} }`, Object.fromEntries(ids.map((id, i) => [`p${i}`, id]))); return ids.map((_, i) => real(found[`p${i}`])); }
  catch (e) { if (!e.missing) throw e; const out = []; for (const id of ids) out.push(await one(id)); return out; }
}
/** A post whose answer got lost on the way to Buffer: is it there? It is never simply sent again. */
async function search(mine, post, channel, t) {
  const since = (t.since || post.updated) - MINUTE, found = await buffer(mine.key, `query ($org: OrganizationId!, $channel: ChannelId!, $since: DateTime!) { posts(first: 50, input: { organizationId: $org, filter: { channelIds: [$channel], startDate: $since } }) { edges { node { ${NODE} text createdAt } } } }`, { org: mine.organization, channel, since: new Date(since).toISOString() });
  return (found.posts?.edges || []).map(e => e.node).find(n => Date.parse(n.createdAt) >= since && flat(n.text) === flat(textFor(post, t.type)));
}
/** Looks after the posts that Buffer has. The free plan allows about 33 questions a day for each channel, so it asks only when there is something to learn. */
const lately = new WeakMap();
export async function socialDue(env, db, now, { panel = 0 } = {}) {
  if (!panel && now - (lately.get(db) || 0) < 10000) return;
  lately.set(db, now);
  const rows = (await db.prepare("SELECT * FROM social_posts WHERE state IN ('scheduled', 'working') AND lease < ? ORDER BY due LIMIT 20").bind(now).all()).results; if (!rows.length) return;
  const age = p => now - Math.max(p.due, p.updated), hot = rows.filter(p => p.state === 'working' || p.due <= now - 5000); if (!hot.length && !panel) return;
  const young = Math.min(...hot.map(age)), gap = !hot.length ? panel : young < 3 * MINUTE ? 12000 : young < 20 * MINUTE ? MINUTE : 30 * MINUTE;
  // One caller at a time: whoever moves the mark asks, everybody else goes on.
  const mark = await db.prepare("INSERT INTO analytics_meta (key, value) VALUES ('social:look', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE CAST(value AS INTEGER) < ?").bind(String(now), now - gap).run(); if (!mark.meta?.changes) return;
  const mine = await account(db); if (!mine) return;
  try {
    const jobs = (panel ? rows : hot).map(post => ({ post, P: planOf(post, mine), news: [] })), open = jobs.flatMap(j => Object.entries(j.P.to).filter(([, t]) => ['scheduled', 'working'].includes(t.state)).map(([id, t]) => ({ j, id, t, c: mine.channels.find(c => c.id === id) })));
    for (const { j, id, t, c } of open.filter(o => !o.t.id)) { const node = await search(mine, j.post, id, t); if (node) j.news.push(learn(now, j.post, c, t, node)); else { Object.assign(t, { state: 'failed', error: 'Buffer did not get this post. Nothing was sent. Press Change and plan it again.' }); j.news.push({ id: `social:${j.post.id}:${id}:${j.post.updated}`, kind: 'problem', title: `A post was not planned on ${c ? nameOf(c) : 'Buffer'}`, body: `${titleOf(j.post)}\nBuffer did not get it. Nothing was sent.`, url: '/admin#instagram', urgent: true }); } }
    const there = open.filter(o => o.t.id && o.t.state !== 'failed');
    for (let i = 0; i < there.length; i += 20) { const some = there.slice(i, i + 20), nodes = await ask(mine, some.map(o => o.t.id)); some.forEach((o, n) => o.j.news.push(learn(now, o.j.post, o.c, o.t, nodes[n]))); }
    for (const j of jobs) await keep(env, db, now, j.post, j.P, j.news);
  } catch (e) { if (e.out && !mine.broken) await keyEnded(env, db, now, mine); }
}

/** What is already out, for the ad centre: "Boost this post" (campaigns.mjs). The list comes from Buffer, which also knows posts that were not
    made here, with the numbers it has for each. It is kept for some hours, because the free plan allows few questions. */
export async function postsOut(db, now, { gap }) {
  const mine = await account(db), old = await saved(db, 'campaigns:posts'); if (!mine) return { linked: false, posts: [], seen: 0 };
  if (old && (now - old.seen < gap || mine.broken)) return { linked: true, ...old };
  if (gap === Infinity) return { linked: true, posts: [], seen: 0 };
  const ask = (more, sort = ', sort: [{ field: dueAt, direction: desc }]') => buffer(mine.key, `query ($org: OrganizationId!) { posts(first: 40, input: { organizationId: $org, filter: { status: [sent] }${sort} }) { edges { node { id text sentAt channelId channelService externalLink assets { thumbnail mimeType } ${more} } } } }`, { org: mine.organization });
  try {
    let found; try { found = await ask('metrics { type value } metricsUpdatedAt'); } catch (e) { if (e.out || e.lost) throw e; found = await ask('', ''); } // A key without the right to read numbers.
    const rows = (await db.prepare("SELECT container FROM social_posts WHERE container <> '' ORDER BY created DESC LIMIT 200").all()).results, story = new Set(rows.flatMap(r => Object.values(planOf(r, mine).to).filter(t => t.type === 'story').map(t => t.id)));
    // A story is gone after a day, so there is nothing left to push.
    const posts = (found.posts?.edges || []).map(e => e.node).filter(p => ['instagram', 'facebook', 'linkedin', 'tiktok'].includes(p.channelService) && !story.has(p.id)).map(p => ({ id: String(p.id), net: p.channelService, text: String(p.text || '').slice(0, 5000), sent: Date.parse(p.sentAt) || 0, link: String(p.externalLink || ''), video: /^video/.test(p.assets?.[0]?.mimeType || ''), pic: String(p.assets?.[0]?.thumbnail || ''), counted: Date.parse(p.metricsUpdatedAt) || 0, numbers: Object.fromEntries((p.metrics || []).filter(m => ['impressions', 'views', 'reach', 'reactions', 'comments', 'shares', 'saves', 'clicks'].includes(m.type)).map(m => [m.type, Number(m.value) || 0])) })).sort((a, b) => b.sent - a.sent);
    const next = { posts, seen: now }; await setMeta(db, 'campaigns:posts', JSON.stringify(next)); return { linked: true, ...next };
  } catch (e) { return { linked: true, posts: old?.posts || [], seen: old?.seen || 0, problem: e.message }; }
}

/** The profile of Instagram as a wall, for the page "Write a post": what is online and what waits in Buffer. Buffer also knows posts that were made
    in Instagram itself or straight in Buffer. `ours` marks what the planner here made, so that a post removed here also leaves the wall. `gone` names
    what Buffer calls sent but the profile does not show: stories, reminders nobody posted, and posts taken off (OFF in blog-feed.mjs).
    `files` are what the player shows, from our own copy (blog-feed.mjs) or else through this website (`wallFilm`, `smallPicture`). */
const WALL = 2; // A higher number has the wall read again after a change here.
async function wall(db, now, gap) {
  const mine = await account(db), all = mine?.channels.filter(c => c.service === 'instagram') || [], c = all.find(c => !c.problem) || all[0]; if (!c) return { channel: '', posts: [], gone: [], seen: 0 };
  const kept = await saved(db, 'social:wall'), old = kept?.channel === c.id ? kept : null;
  const tell = async (w, more = {}) => {
    const own = await copies(db), at = (id, n, what) => `/api/admin/social?${what}=${encodeURIComponent(id)}&n=${n}`, on = (w?.posts || []).filter(p => !isOff(p.id, p.link));
    const show = ({ pic, files, ...p }) => { let n = 0; files ||= pic ? [{ video: p.video, src: '', pic }] : []; const mine = own.get(p.id) || [], list = files.map((f, i) => { const still = mine[n++] || '', film = f.video ? mine[n++] || '' : ''; return { video: f.video, pic: still || (f.pic ? at(p.id, i, 'pic') : ''), src: f.video ? film || (f.src ? at(p.id, i, 'film') : '') : still || (f.pic ? at(p.id, i, 'pic') : '') }; }); return { ...p, pic: list[0]?.pic || '', files: list }; };
    return { channel: c.id, seen: w?.seen || 0, posts: on.map(show), gone: [...(w?.gone || []), ...(w?.posts || []).filter(p => !on.includes(p)).map(p => p.id)], ...more };
  };
  // A post that has just gone out shows at once, not after hours.
  const sent = Number((await db.prepare('SELECT MAX(published) AS at FROM social_posts').first())?.at || 0);
  if (mine.broken || old?.form === WALL && now - old.seen < (sent > old.seen ? Math.min(gap, 2 * MINUTE) : gap)) return tell(old);
  const ask = more => buffer(mine.key, `query ($org: OrganizationId!, $channel: ChannelId!) { posts(first: 50, input: { organizationId: $org, filter: { channelIds: [$channel], status: [sent, scheduled] }, sort: [{ field: dueAt, direction: desc }] }) { edges { node { id text status dueAt sentAt externalLink schedulingType notificationStatus assets { source thumbnail mimeType } ${more} } } } }`, { org: mine.organization, channel: c.id });
  try {
    let found; try { found = await ask('metadata { ... on InstagramPostMetadata { type } }'); } catch (e) { if (e.out || e.lost) throw e; found = await ask(''); }
    const rows = (await db.prepare("SELECT container FROM social_posts WHERE container <> '' ORDER BY created DESC LIMIT 200").all()).results.flatMap(r => Object.values(planOf(r, mine).to)).filter(t => t.id), ours = new Set(rows.map(t => t.id)), story = new Set(rows.filter(t => t.type === 'story').map(t => t.id));
    const nodes = (found.posts?.edges || []).map(e => ({ ...e.node, id: String(e.node.id) })), stays = p => p.metadata?.type !== 'story' && !story.has(p.id) && !(p.status === 'sent' && p.schedulingType === 'notification' && p.notificationStatus !== 'markedAsPublished');
    const posts = nodes.filter(stays).map(p => {
      const files = (p.assets || []).slice(0, 10).filter(a => /^(?:image|video)/.test(a.mimeType || '')).map(a => { const video = /^video/.test(a.mimeType); return { video, src: video ? String(a.source || '') : '', pic: String((video ? a.thumbnail : a.source || a.thumbnail) || '') }; });
      return { id: p.id, text: clean(p.text, 2200), out: p.status === 'sent', at: Date.parse((p.status === 'sent' ? p.sentAt : '') || p.dueAt || '') || 0, link: /^https:\/\/[^\s"<>]+$/.test(p.externalLink || '') ? p.externalLink : '', video: Boolean(files[0]?.video), many: files.length > 1, ours: ours.has(p.id), files };
    });
    const next = { form: WALL, channel: c.id, posts, gone: nodes.filter(p => !stays(p)).map(p => p.id), seen: now }; await setMeta(db, 'social:wall', JSON.stringify(next)); return await tell(next);
  } catch (e) { return tell(old, { problem: e.message }); }
}
const wallPart = async (db, q, what) => (await saved(db, 'social:wall'))?.posts?.find(p => p.id === q.get(what))?.files?.[Number(q.get('n')) || 0];
/** From where the panel fetches the files of a post: the storage of Buffer and the servers of Instagram, nothing else. */
const theirs = src => { try { const u = new URL(src); return u.protocol === 'https:' && (u.hostname === 'images.buffer.com' || /^buffer-[a-z0-9-]+\.s3\.amazonaws\.com$/.test(u.hostname) || /\.(?:cdninstagram\.com|fbcdn\.net)$/.test(u.hostname)) ? u : null; } catch { return null; } };
/** The small picture of a post. Buffer or Instagram keeps it, and the panel may only load pictures from this website, so it comes through here. */
export async function smallPicture(src, most = 4e6) {
  const url = theirs(src); if (!url) return null;
  const r = await fetch(url, { signal: AbortSignal.timeout(12000) }).catch(() => null), type = (r?.headers.get('Content-Type') || '').split(';')[0];
  if (!r?.ok || !/^image\/(?:jpeg|png|webp)$/.test(type)) return null;
  const data = await r.arrayBuffer(); if (data.byteLength > most) return null;
  return new Response(data, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'Content-Security-Policy': "default-src 'none'" } });
}
/** A video of a post that has no copy here, handed on part by part while it plays. Nothing is stored. */
async function wallFilm(request, src) {
  const url = theirs(src), part = /^bytes=\d*-\d*$/.exec(request.headers.get('Range') || '')?.[0]; if (!url) return null;
  const late = new AbortController(), clock = setTimeout(() => late.abort(), 15000), r = await fetch(url, { headers: part ? { Range: part } : {}, signal: late.signal }).catch(() => null); clearTimeout(clock); // The limit is for the answer, not for the film.
  if (![200, 206].includes(r?.status) || /^(?:text|image)\//.test(r.headers.get('Content-Type') || '')) { r?.body?.cancel().catch(() => {}); return null; }
  const headers = new Headers({ 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'Content-Security-Policy': "default-src 'none'" });
  for (const name of ['Content-Length', 'Content-Range']) if (r.headers.has(name)) headers.set(name, r.headers.get(name));
  return new Response(r.body, { status: r.status, headers });
}

/** Once a day: check the connection, and remove files that no post needs any more. */
export async function socialCare(env, db, now) {
  await checkAccount(env, db, now);
  if (!env.FILM_BUCKET) return;
  const [posts, files] = [(await db.prepare("SELECT media, state, published FROM social_posts").all()).results, (await db.prepare('SELECT id, type, created FROM social_media').all()).results];
  const needed = new Set(posts.filter(p => p.state !== 'published' || now - p.published < DAY).flatMap(p => list(p.media).flatMap(m => [m.id, m.src, m.cover?.pic, m.cover?.film])));
  for (const f of files.filter(f => !needed.has(f.id) && now - f.created > DAY).slice(0, 40)) { await env.FILM_BUCKET.delete(fileKey(f)); await db.prepare('DELETE FROM social_media WHERE id = ?').bind(f.id).run(); }
}

// ── Files ──
export { upload as uploadReachPost, save as saveReachPost };
async function upload(request, env, db, now, params) {
  // The storage has to know the size before the first byte. Some ways in lose the length, so the panel says it as well.
  const type = params.get('type'), told = Number(request.headers.get('Content-Length')), size = told || Number(params.get('size'));
  if (!env.FILM_BUCKET) return { error: 'The storage is not connected.' };
  if (!['image', 'video'].includes(type) || !Number.isSafeInteger(size) || !request.body || !(size > 0)) return { error: 'This file could not be read.' };
  if (size > LIMIT[type]) return { error: type === 'video' ? 'This video is over 95 MB. Please export it a little smaller.' : 'This picture is over 8 MB.' };
  const used = Number((await db.prepare('SELECT SUM(size) AS n FROM social_media').first())?.n || 0);
  if (used + size > LIMIT.shelf) return { error: 'The space for planned posts is full. Remove an old draft with a video first.' };
  const id = crypto.randomUUID(), file = { id, type };
  await db.prepare('INSERT INTO social_media (id, created, type, size) VALUES (?, ?, ?, ?)').bind(id, now, type, size).run();
  try { await env.FILM_BUCKET.put(fileKey(file), told ? request.body : request.body.pipeThrough(new FixedLengthStream(size)), { httpMetadata: { contentType: type === 'video' ? 'video/mp4' : 'image/jpeg' } }); }
  catch (e) { await db.prepare('DELETE FROM social_media WHERE id = ?').bind(id).run(); throw e; }
  return { ok: true, id, type };
}
/** The panel shows the files from here. The address is a long random code. */
export async function postFile(request, env, name) {
  const match = /^post\/([a-f0-9-]{36})\.(jpg|mp4)$/.exec(name), no = (status, text) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  if (!match || !env.FILM_BUCKET) return no(404, 'Not found.');
  if (request.method !== 'GET' && request.method !== 'HEAD') return no(405, 'Only reading here.');
  const key = `social/${match[1]}.${match[2]}`, head = await env.FILM_BUCKET.head(key); if (!head) return no(404, 'Not found.');
  const headers = new Headers({ 'Content-Type': match[2] === 'mp4' ? 'video/mp4' : 'image/jpeg', 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=600', ETag: head.httpEtag, 'X-Content-Type-Options': 'nosniff' });
  let range; try { range = byteRange(request.headers.get('Range'), head.size); } catch { headers.set('Content-Range', `bytes */${head.size}`); return new Response(null, { status: 416, headers }); }
  headers.set('Content-Length', String(range ? range.length : head.size)); if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`);
  if (request.method === 'HEAD') return new Response(null, { status: range ? 206 : 200, headers });
  const object = await env.FILM_BUCKET.get(key, range ? { range } : undefined);
  return object ? new Response(object.body, { status: range ? 206 : 200, headers }) : no(404, 'Not found.');
}

// ── Words from the AI (words.mjs) ──
const today = now => new Date(now).toISOString().slice(0, 10); // Cloudflare's free amount starts again at 00:00 UTC.
const usedToday = async (db, now, what) => Number((await db.prepare('SELECT count FROM analytics_limits WHERE key = ?').bind(`social-${what}:${today(now)}`).first())?.count || 0);
const use = async (db, now, what) => Number((await db.prepare('INSERT INTO analytics_limits (key, count, expires) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count').bind(`social-${what}:${today(now)}`, now + DAY).first()).count);
const suggestionsLeft = async (db, now) => Math.max(0, SUGGESTIONS - await usedToday(db, now, 'ai'));
/** The ad maker takes its words from the same free amount. */
export const ideasLeft = suggestionsLeft, useIdea = async (db, now) => SUGGESTIONS - await use(db, now, 'ai');
const OFF = 'The AI is not switched on yet. You can write the words yourself.';
/** The AI looks at the whole post and says what it is for. Pictures and sound are made small in the panel, they are not stored. */
async function look(env, db, now, data) {
  const shots = Array.isArray(data.pictures) ? data.pictures : [], sound = typeof data.sound === 'string' && data.sound.length <= SOUND && /^[A-Za-z0-9+/]+=*$/.test(data.sound) ? data.sound : '';
  if (!shots.length || shots.length > SHOTS || !shots.every(p => typeof p === 'string' && p.length <= SHOT && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p))) return { error: 'The AI could not open this file.' };
  if (!env.AI) return { error: OFF };
  if (await use(db, now, 'watch') > WATCHES) return { error: 'The AI has looked at enough files for today. It starts again at 8:00 in the morning.' };
  try { return { ok: true, ...await watch(env.AI, { pictures: shots, video: data.video === true, sound }) }; } catch { return { error: 'The AI does not answer right now.' }; }
}
/** Writes the words, from what the post is for. The writer never hears what the pictures look like. */
async function suggest(env, db, now, data) {
  const told = clean(data.told, 600), brief = data.brief && typeof data.brief === 'object' ? data.brief : null, only = ['hook', 'body', 'cta', 'tags'].includes(data.only) ? data.only : '';
  if (told.length < 4 && !brief) return { error: 'Add a picture or a video first, or say in a few words what this post is for.' };
  if (!env.AI) return { error: OFF };
  const count = await use(db, now, 'ai');
  if (count > SUGGESTIONS) return { error: 'The free ideas for today are used up. They start again at 8:00 in the morning. You can write the words yourself.' };
  try {
    const { idea, safe } = await write(env.AI, { brief, told, lang: data.lang, only, before: clean(data.before, 900), room: number(data.room, 0, 5000, 0), few: data.few === true });
    return { ok: true, idea, safe, left: SUGGESTIONS - count };
  } catch { return { error: 'The AI does not answer right now. You can write the words yourself.' }; }
}

// ── The planner in the panel ──
async function state(env, db, now, fresh) {
  // Fresh news from Buffer, unless it lets us wait. Somebody who has just opened the panel gets newer ones.
  await Promise.race([Promise.allSettled([refresh(env, db, now, fresh ? 2 * MINUTE : HOUR), socialDue(env, db, now, { panel: fresh ? 2 * MINUTE : 45 * MINUTE })]), new Promise(done => setTimeout(done, 5000))]);
  const mine = await account(db);
  const posts = (await db.prepare("SELECT id, created, due, state, hook, body, cta, tags, contact, media, thumb, ai, error, link, published, container FROM social_posts ORDER BY CASE WHEN state = 'published' THEN published WHEN due > 0 THEN due ELSE created END DESC LIMIT 200").all()).results;
  return { now, account: mine ? { broken: mine.broken || '', owner: mine.owner || '', channels: mine.channels } : null, ai: Boolean(env.AI), left: await suggestionsLeft(db, now), posts: posts.map(({ container, ...p }) => { const P = planOf({ ...p, container }, mine); return { ...p, media: list(p.media), ai: Boolean(p.ai), contact: Boolean(p.contact), shape: P.shape, to: Object.entries(P.to).map(([channel, t]) => ({ channel, id: t.id || '', type: t.type || '', state: t.state || '', due: t.due || 0, link: t.link || '', error: t.error || '', hold: Boolean(t.hold), sure: Boolean(t.sure) })) }; }) };
}
const GONE = 'This post is not here any more.', BUSY = 'This post is on its way right now, so it cannot be changed.';
async function takeBack(mine, id) {
  if (!id) return;
  try { await change(mine.key, 'mutation ($id: PostId!) { deletePost(input: { id: $id }) { __typename ... on MutationError { message } } }', { id }); }
  catch (e) { if (e.missing) return; const [node] = await ask(mine, [id]).catch(() => [e]); if (node) throw e; }
}
/** Before a planned post is touched: Buffer may just have sent it. Brings the row up to date and gives back an error, or nothing when it may be changed. */
async function free(env, db, now, mine, old, P) {
  if (old.state === 'published') return 'This post is already out.';
  if (old.state === 'working') return BUSY;
  const there = Object.entries(P.to).filter(([, t]) => t.id && ['scheduled', 'working'].includes(t.state)); if (!there.length) return '';
  if (!mine) return 'Save your Buffer key first. This post is planned in Buffer.';
  const nodes = await ask(mine, there.map(([, t]) => t.id)), was = there.map(([, t]) => t.state), news = there.map(([id, t], i) => learn(now, old, mine.channels.find(c => c.id === id), t, nodes[i]));
  if (there.some(([, t], i) => t.state !== was[i])) { await keep(env, db, now, old, P, news); Object.assign(old, sum(P, old)); }
  return old.state === 'working' ? BUSY : old.state === 'published' ? 'This post has just gone out.' : '';
}
/** What a network does not take. The panel checks shape and length of a video as well, before it asks. */
function refuse(c, type, text, media) {
  const net = NETS[c.service], films = media.filter(m => m.type === 'video').length, say = words => `${nameOf(c)}: ${words}`;
  if (c.problem) return say(c.problem);
  if (type === 'story') return !media.length ? say('A story needs a picture or a video.') : c.service === 'facebook' && media.length > 1 ? say('A story takes one picture or one video.') : media.length > 10 ? say('A story takes ten files at most.') : '';
  if (type === 'reel' && (media.length !== 1 || !films)) return say('A reel is one video, without pictures.');
  if (c.service === 'instagram' && media.some(m => m.type === 'video' && m.seconds > (type === 'story' ? 60.5 : 900.5))) return say(type === 'story' ? 'A video in a story takes 60 seconds at most.' : 'A video takes 15 minutes at most.');
  if (c.service === 'instagram' && type === 'post' && media.length > 1 && media.some(m => m.type === 'video' && m.ratio && (m.ratio < .795 || m.ratio > 1.785))) return say('A video beside other files has to be between 4:5 and 16:9, or it does not go out by itself.');
  if (net.need && !media.length) return say('Add a picture or a video. Posts with words only do not exist there.');
  if (!text && !media.length) return say('There is nothing to post yet.');
  if (net.one && films && media.length > 1) return say('Pictures or one video, not both in one post.');
  if (media.length > net.most) return say(`${net.most} files at most.`);
  if (net.count(text) > net.text) return say(`${net.text.toLocaleString('en')} characters at most. This has ${net.count(text).toLocaleString('en')}.`);
  if (c.service === 'instagram' && (text.match(/#[\p{L}\p{N}_]+/gu) || []).length > 30) return say('30 hashtags at most. Five good ones are enough.');
  if (c.service === 'instagram' && (text.match(/(^|\s)@[\w.]+/g) || []).length > 20) return say('20 @ names at most.');
  return '';
}
const number = (value, low, high, other) => Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : other;
/** Files as the panel sends them: the finished file, the whole picture it was cut from, and how it was cut. A video has the moment of its cover
    (`at`, in milliseconds). With an uploaded cover it also has `cover`: that picture, how it was cut, and `film`, the video that holds it on its first frame.
    `sx` and `sy` say where the owner put the square that the profile shows. Without `pic` the cover is the frame at `at`, moved for that square. */
async function filesOf(db, wanted) {
  const files = [], known = async id => uuid(id) ? db.prepare('SELECT id, type FROM social_media WHERE id = ?').bind(id).first() : null;
  for (const w of (Array.isArray(wanted) ? wanted : []).slice(0, 10)) {
    const f = await known(w?.id); if (!f || files.some(x => x.id === f.id)) return null;
    files.push({ ...f, ratio: number(w.ratio, 0.01, 100, 0), ...(f.type === 'video' ? { seconds: number(w.seconds, 0, 86400, 0), at: moment(w.at), ...(w.cover ? { cover: await coverOf(w.cover, known) } : {}) } : { src: (await known(w.src))?.id || f.id, x: number(w.x, 0, 1, .5), y: number(w.y, 0, 1, .5), z: number(w.z, 1, 4, 1), fit: w.fit === true, made: clean(w.made, 80) }) });
  }
  return files.some(f => f.cover === null) ? null : files;
}
const moment = value => Number.isFinite(value) && value >= 0 && value < DAY ? Math.round(value) : -1; // -1: none was chosen, and the network takes the first frame.
async function coverOf(w, known) {
  const pic = await known(w.pic), film = await known(w.film), sx = number(w.sx, 0, 1, .5), sy = number(w.sy, 0, 1, .5); if (w.pic !== '' && pic?.type !== 'image') return null;
  return { pic: pic?.id || '', x: number(w.x, 0, 1, .5), y: number(w.y, 0, 1, .5), z: number(w.z, 1, 4, 1), fit: w.fit === true, ...(sx === .5 && sy === .5 ? {} : { sx, sy }), ...(film?.type === 'video' && w.at === 0 ? { film: film.id, at: 0, made: clean(w.made, 160) } : {}) };
}
/* The cover of a video (the owner's wish, 30 December 2026). Buffer takes only a moment of the video, on Instagram and TikTok, and refuses a picture of
   its own. So the panel puts the cover on the first frame of the video (src/cover-film.mjs), and that video goes to every place: Facebook and LinkedIn
   choose their cover themselves, and there the first frame is the best chance. At the end of the video, where the cover stood until 31 December 2026,
   Instagram did not show it, so a video made that way (`at` over 0) is not taken any more. A story has no cover and gets the video as it is. */
const filmed = (t, media) => media.length === 1 && media[0].type === 'video' && t.type !== 'story';
const covered = (t, media) => filmed(t, media) && NETS[t.c.service].cover === true;
/** Which file goes to this place, and which moment of it is the cover. */
const sends = (t, m, media) => { const film = filmed(t, media) && m.cover?.film; return { id: film || m.id, type: m.type, at: !covered(t, media) ? -1 : film ? 0 : m.at }; };
async function save(env, db, now, data) {
  const old = uuid(data.id) ? await db.prepare('SELECT * FROM social_posts WHERE id = ?').bind(data.id).first() : null;
  if (data.id && !old) return { error: GONE };
  // Every new post brings its own number, so pressing twice never makes two.
  const own = !old && uuid(data.ref) ? data.ref : ''; if (own && await db.prepare('SELECT 1 FROM social_posts WHERE id = ?').bind(own).first()) return { error: 'This post is already saved. You find it under Your posts.' };
  const post = { hook: clean(data.hook, 300), body: clean(data.body, 4500), cta: clean(data.cta, 400), tags: clean(data.tags, 600), ai: data.ai === true ? 1 : 0, contact: data.contact === true ? 1 : 0, thumb: typeof data.thumb === 'string' && data.thumb.length < 40000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.thumb) ? data.thumb : '' };
  const go = data.as === 'now' || data.as === 'schedule', due = data.as === 'now' ? now : Number.isSafeInteger(data.due) && data.due > 0 && data.due < now + 366 * DAY ? data.due : 0, caption = captionOf(post), mine = await account(db);
  const media = await filesOf(db, data.media), P = old ? planOf(old, mine) : { shape: '', to: {} };
  if (!media) return { error: 'A file of this post is missing. Please add it again.' };
  const chosen = (Array.isArray(data.to) ? data.to : []).map(t => ({ c: mine?.channels.find(c => c.id === t?.channel), type: t?.type })).filter(t => t.c).map(t => ({ ...t, type: typeOf(t.c, t.type) })), done = id => P.to[id]?.state === 'published', targets = chosen.filter(t => !done(t.c.id));
  if (go) {
    if (!mine) return { error: 'Save your Buffer key first. You can keep this as a draft until then.' };
    if (!targets.length) return { error: 'Tick where this post should go.' };
    const no = targets.map(t => refuse(t.c, t.type, caption, media)).filter(Boolean); if (no.length) return { error: no.join(' ') };
    if (media[0]?.cover && !media[0].cover.film && targets.some(t => filmed(t, media))) return { error: 'Your cover is not in the video yet. Please press Save draft, reload this page and try again.' };
    if (data.as === 'schedule' && due < now + 60000) return { error: 'Choose a time that is still ahead.' };
  } else if (!captionOf({ ...post, contact: 0 }) && !media.length) return { error: 'There is nothing to save yet.' };
  const id = old?.id || own || crypto.randomUUID(), row = { ...post, media: JSON.stringify(media), due, updated: now, tries: 0, error: '' };
  const write = async fields => {
    if (old) { if (!(await set(db, id, fields, " AND state NOT IN ('working', 'published')")).meta?.changes) throw fault(BUSY); return; }
    const all = { id, created: now, ...fields }, keys = Object.keys(all); await db.prepare(`INSERT INTO social_posts (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`).bind(...keys.map(k => all[k])).run();
  };
  try {
    if (old) { const no = await free(env, db, now, mine, old, P); if (no) return { error: no }; }
    P.shape = clean(data.shape, 12);
    // A draft lives only here. What Buffer has of it is taken back there first.
    if (!go) {
      if (Object.values(P.to).some(t => t.state === 'published')) return { error: 'A part of this post is already out, so it cannot become a draft again. Untick the places you do not want and plan the rest.' };
      for (const t of Object.values(P.to)) { await takeBack(mine, t.id); t.id = ''; t.state = ''; if (old) await set(db, id, { container: JSON.stringify(P) }); }
      P.to = Object.fromEntries(chosen.map(t => [t.c.id, { type: t.type }])); await write({ ...row, parts: '', lease: 0, container: JSON.stringify(P), state: 'draft' }); return { ok: true, id };
    }
    // The files first: nothing is planned before Buffer has all of them. Files it already has with this post are not sent again.
    const had = Object.values(P.to).some(t => t.id && t.state === 'scheduled') ? new Map(list(old.parts)) : new Map(), need = new Map(targets.flatMap(t => media.map(m => sends(t, m, media))).map(f => [f.id, f])), parts = await Promise.all([...need.values()].map(async f => [f.id, had.get(f.id) || await asset(env, mine, f)])), there = new Map(parts);
    const film = media.length === 1 && media[0].type === 'video', when = data.as === 'now' ? { mode: 'shareNow' } : { mode: 'customScheduled', dueAt: new Date(due).toISOString() }, waits = data.as === 'now' ? 'working' : 'scheduled';
    const url = media.length ? '' : (caption.match(/https?:\/\/\S+/)?.[0] || '').replace(/[.,;:!?)\]'"]+$/, ''), card = { linkAttachment: url ? { url } : null }; // Words with a link show a card of that page.
    const files = t => media.map(m => { const f = sends(t, m, media); return { [f.type]: { id: there.get(f.id), ...(f.at >= 0 ? { metadata: { thumbnailOffset: f.at } } : {}) } }; });
    const input = ({ c, type }) => ({ text: textFor(post, type), schedulingType: 'automatic', saveToDraft: false, ...when, assets: files({ c, type }),
      ...(c.service === 'instagram' ? { metadata: { instagram: { type: type === 'post' && film ? 'reel' : type, shouldShareToFeed: type !== 'story', isAiGenerated: Boolean(post.ai) } } } : c.service === 'facebook' ? { metadata: { facebook: { type, ...card } } } : ['linkedin', 'threads', 'bluesky'].includes(c.service) ? { metadata: { [c.service]: card } } : c.service === 'tiktok' ? { metadata: { tiktok: { isAiGenerated: Boolean(post.ai) } } } : {}) });
    // Marked before Buffer hears of it. If an answer gets lost, socialDue looks for the post there instead of sending it twice.
    const since = Date.now(), before = JSON.parse(JSON.stringify(P.to)), bad = [], fail = (c, e) => { if (e.out) throw e; bad.push(`${nameOf(c)}: ${e.message}`); }; let good = 0, unsure = false;
    for (const t of targets) if (!(P.to[t.c.id]?.id && P.to[t.c.id].state === 'scheduled')) P.to[t.c.id] = { type: t.type, id: '', gone: P.to[t.c.id]?.id || '', state: 'working', since, due };
    await write({ ...row, parts: JSON.stringify(parts), container: JSON.stringify(P), state: 'working', lease: since + 150000 });
    /* Buffer can turn a post into a phone reminder or a draft without an error. So its answer is read, and set right once. */
    const check = async (own, t, node) => {
      if (held(node)) node = await automatic(mine, own.id, when);
      own.hold = held(node) ? 1 : 0; own.sure = 0; if (own.hold) { own.state = 'scheduled'; own.error = held(node); bad.push(`${nameOf(t.c)}: ${held(node)}`); }
    };
    const mark = () => set(db, id, { container: JSON.stringify(P) });
    /** Buffer names the moment it took for the cover. Another one than ours is said at once, because nobody would see it before the post is out. */
    const face = (t, node) => { const at = covered(t, media) ? sends(t, media[0], media).at : -1, took = node?.assets?.[0]?.video?.thumbnailOffset; if (at >= 0 && Number.isFinite(took) && Math.abs(took - at) > 1) bad.push(`${nameOf(t.c)}: Buffer took another moment for the cover than you chose. Press Change and plan it again.`); };
    try {
      for (const t of targets) {
        const own = P.to[t.c.id];
        try {
          if (own.id) { // Planned there already: the same post gets the new words, files and time.
            const { post: node } = await change(mine.key, `mutation ($input: EditPostInput!) { editPost(input: $input) ${result(covered(t, media))} }`, { input: { id: own.id, ...input(t) } });
            Object.assign(own, { type: t.type, id: String(node?.id || own.id), state: waits, due, error: '' }); face(t, node); await check(own, t, node);
          } else {
            if (own.gone) await takeBack(mine, own.gone).catch(() => {}); delete own.gone; // One that failed is replaced by a new one.
            const { post: node } = await change(mine.key, `mutation ($input: CreatePostInput!) { createPost(input: $input) ${result(covered(t, media))} }`, { input: { channelId: t.c.id, ...input(t) } });
            if (!node?.id) throw fault('Buffer did not answer.', { lost: true });
            Object.assign(own, { id: String(node.id), state: waits, error: '' }); face(t, node); await mark(); await check(own, t, node).catch(e => { if (e.out) throw e; Object.assign(own, { hold: 1, sure: 0, state: 'scheduled', error: `${held(node)} Press Repair.` }); bad.push(`${nameOf(t.c)}: ${held(node)}`); });
          }
          good++;
        } catch (e) {
          if (own.id) { own.error = `The change did not arrive, so the version before may still be planned. ${e.message}`; fail(t.c, e); }
          else if (e.lost) { unsure = true; good++; }
          else { Object.assign(own, { state: 'failed', error: e.message }); fail(t.c, e); }
        }
        await mark();
      }
      for (const [ch, t] of Object.entries(P.to)) { // Unticked: taken back.
        if (t.state === 'published' || targets.some(x => x.c.id === ch)) continue;
        try { await takeBack(mine, t.id); delete P.to[ch]; good++; } catch (e) { t.error = `Buffer did not take it back, so it is still planned there. ${e.message}`; fail(mine.channels.find(c => c.id === ch) || { service: 'Buffer' }, e); }
        await mark();
      }
    } catch (e) { // The key stopped working on the way.
      for (const t of Object.values(P.to)) if (t.state === 'working' && !t.id) Object.assign(t, { state: 'failed', error: e.message }); bad.push(e.message);
      if (!mine.broken) await keyEnded(env, db, now, mine);
    }
    for (const t of Object.values(P.to)) delete t.gone;
    await db.prepare("DELETE FROM analytics_meta WHERE key = 'social:look'").run();
    // Only what Buffer gives back when it is asked again counts as planned: the post is there, automatic, at this time.
    const back = data.as === 'schedule' ? targets.filter(t => P.to[t.c.id]?.id && P.to[t.c.id].state === 'scheduled' && !P.to[t.c.id].hold) : [];
    if (back.length) try {
      const nodes = await ask(mine, back.map(t => P.to[t.c.id].id));
      back.forEach((t, i) => {
        const own = P.to[t.c.id], warn = own.error; learn(now, { ...row, id }, t.c, own, nodes[i]); if (warn && nodes[i]) { own.error = warn; own.sure = 0; return; }
        if (!nodes[i]) { Object.assign(own, { state: 'failed', error: 'Buffer said yes, but the post is not there. Press Change and plan it again.' }); bad.push(`${nameOf(t.c)}: ${own.error}`); }
        else if (own.hold || own.state === 'failed') bad.push(`${nameOf(t.c)}: ${own.error}`);
        else if (Math.abs(own.due - due) > MINUTE) { own.sure = 0; own.error = 'Buffer planned it for another time than you chose. Press Change and plan it again.'; bad.push(`${nameOf(t.c)}: ${own.error}`); }
      });
    } catch { /* Not answered: the panel shows that it is still to be checked, and asks again. */ }
    if (!good) { // Nothing arrived: everything here stays as it was, and the words are still in the form.
      if (!old) await db.prepare('DELETE FROM social_posts WHERE id = ?').bind(id).run();
      else { for (const [ch, t] of Object.entries(P.to)) if (!t.id && t.state === 'failed') { if (before[ch]) P.to[ch] = { ...before[ch], id: '' }; else delete P.to[ch]; } const was = Object.fromEntries(Object.keys(row).map(k => [k, old[k]])); await set(db, id, { ...was, parts: old.parts, ...sum(P, old), lease: 0 }); }
      return { error: [...new Set(bad)].join(' ') };
    }
    await set(db, id, { ...sum(P, { due }), lease: unsure ? Date.now() + 40000 : 0 });
    return { ok: true, id, unsure, bad, sure: data.as === 'schedule' && targets.every(t => P.to[t.c.id]?.sure) };
  } catch (e) {
    if (e.out && mine && !mine.broken) await keyEnded(env, db, now, mine);
    return { error: e.lost ? 'Buffer did not answer, so nothing was changed. Please try again.' : e.message };
  }
}
/** Tells Buffer to send a post by itself. Words, files and time stay as they are. */
const automatic = async (mine, id, when) => (await change(mine.key, `mutation ($input: EditPostInput!) { editPost(input: $input) ${result()} }`, { input: { id, schedulingType: 'automatic', saveToDraft: false, ...when } })).post;
/** For a post that Buffer keeps as a draft or a reminder: makes it go out by itself, at the time that is planned here. Never before that time, never a second one. */
async function repair(env, db, now, id) {
  const old = uuid(id) ? await db.prepare('SELECT * FROM social_posts WHERE id = ?').bind(id).first() : null, mine = await account(db); if (!old) return { error: GONE };
  if (!mine) return { error: 'Save your Buffer key first.' };
  try {
    const P = planOf(old, mine), no = await free(env, db, now, mine, old, P); if (no) return { error: no };
    const bad = [], news = [];
    for (const [ch, t] of Object.entries(P.to).filter(([, t]) => t.id && t.hold)) {
      const c = mine.channels.find(c => c.id === ch) || { service: 'Buffer' };
      if (t.due < now + MINUTE) { bad.push(`${nameOf(c)}: its time has passed. Press Change and choose a new time.`); continue; }
      const node = await automatic(mine, t.id, { mode: 'customScheduled', dueAt: new Date(t.due).toISOString() }); news.push(learn(now, old, c, t, node)); if (t.hold) bad.push(`${nameOf(c)}: ${held(node)} Press Change, look at the picture and plan it again.`);
    }
    await set(db, id, { ...sum(P, old), lease: 0 }, ' AND updated = ?', [old.updated]);
    return bad.length ? { error: bad.join(' ') } : { ok: true };
  } catch (e) { return { error: e.lost ? 'Buffer did not answer. Please try again.' : e.message }; }
}
async function remove(env, db, now, id) {
  const old = uuid(id) ? await db.prepare('SELECT * FROM social_posts WHERE id = ?').bind(id).first() : null; if (!old) return { error: GONE };
  try {
    if (old.state !== 'published') {
      const mine = await account(db), P = planOf(old, mine), no = await free(env, db, now, mine, old, P); if (no) return { error: no };
      for (const t of Object.values(P.to)) if (t.id && t.state !== 'published') { await takeBack(mine, t.id); t.id = ''; t.state = ''; await set(db, id, sum(P, old)); }
    }
    await db.prepare('DELETE FROM social_posts WHERE id = ?').bind(id).run(); return { ok: true };
  } catch (e) { return { error: e.lost ? 'Buffer did not answer, so this post is still planned. Please try again.' : e.message }; }
}

async function body(request, most) {
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) throw new Error('Invalid request');
  const raw = await request.text(); if (raw.length > most) throw new Error('Invalid request');
  const data = JSON.parse(raw); if (!data || typeof data !== 'object') throw new Error('Invalid request');
  return data;
}
/** Called only for somebody who is signed in to the panel (see analytics.mjs). */
export async function handleSocial({ request, env, waitUntil, owner, member }, db, now, route) {
  if (route === '/api/admin/social/file') return request.method === 'POST' ? upload(request, env, db, now, new URL(request.url).searchParams) : { error: 'Invalid request' };
  if (request.method === 'GET') {
    const q = new URL(request.url).searchParams;
    if (q.has('wall')) return wall(db, now, q.get('wall') === 'new' ? 2 * MINUTE : 3 * HOUR);
    if (q.has('pic')) return await smallPicture((await wallPart(db, q, 'pic'))?.pic, 9e6) || { error: 'No picture.' };
    if (q.has('film')) return await wallFilm(request, (await wallPart(db, q, 'film'))?.src) || { error: 'No video.' };
    if (q.has('library')) return library(env, db, now, member, owner);
    if (q.has('thumb')) return await libraryThumb(request, db, q.get('thumb')) || { error: 'No picture.' };
    const data = await state(env, db, now, new URL(request.url).searchParams.has('fresh'));
    return owner ? data : { ...data, ai: false, left: 0 };
  }
  const data = await body(request, SHOTS * SHOT + SOUND + 60000);
  if (data.action === 'key') return connect(db, now, data.key);
  // Posts that are planned stay in Buffer and go out from there.
  if (data.action === 'disconnect') { await forget(db, 'social:account'); return { ok: true }; }
  if (!owner && ['watch', 'suggest'].includes(data.action)) return { error: 'Only Alvin can use AI tools.' };
  if (data.action === 'watch') return look(env, db, now, data);
  if (data.action === 'suggest') return suggest(env, db, now, data);
  if (data.action === 'remove') return remove(env, db, now, data.id);
  if (data.action === 'repair') return repair(env, db, now, data.id);
  if (data.action === 'save') return save(env, db, now, data);
  if (data.action === 'library-add') return libraryAdd(db, now, member, data);
  if (['library-trash', 'library-restore'].includes(data.action)) return libraryMove(db, now, member, owner, data.id, data.action === 'library-trash');
  if (data.action === 'library-forever') return libraryForever(env, db, member, owner, data);
  return { error: 'Unknown action.' };
}
