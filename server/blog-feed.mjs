/* The posts of our Instagram on the Blog page, by themselves. Buffer lists what is online at cerevik.art, also posts made in Instagram itself
   (those reach Buffer about once a day; posts sent through the planner or Buffer are there at once).
   · Only posts that are out and stay: no drafts, no planned ones, no reminders, no stories.
   · Pictures and videos are copied into the film bucket under blog/, because the addresses Instagram gives end after some days.
     So the page also stands when Buffer or Instagram do not answer.
   · The key stays on the server (server/social.mjs). The page only hears words, day, link and the names of our own copies. */
import { meta, setMeta } from './mail.mjs';
import { byteRange } from './films.mjs';
import { account, buffer } from './social.mjs';
import { mark, repeats } from './blog-twins.mjs';

const MINUTE = 60000, HOUR = 60 * MINUTE, MB = 1048576;
const SHOWN = 12, PARTS = 10, AT_ONCE = 8, TRIES = 3, LOOKS = 4; // Posts on the page, pictures of one post, copies in one go (a free Worker may ask 50 times), tries for each file, posts compared in one go.
const EVERY = 55 * MINUTE, SOON = 2 * MINUTE, LIMIT = { jpg: 8 * MB, mp4: 95 * MB }, SHELF = 700 * MB;
const KEY = 'blog:posts', LOOK = 'blog:look', FORM = 2; // A higher FORM has every post read again after a change here.

/** Posts that are gone: deleted in Instagram, or taken off by the owner. Off the Blog and out of the panel's "Your Instagram". By their number at Buffer and by the end of their Instagram address, so none comes back under a new number. */
const OFF = new Set([
  '6b2d91fc799bc4be8f3ff3cb', 'DhWw-HuC7Tu', // 25 December 2026, "How do you show what your brand feels like?": a double, off since 30 December 2026.
  // Deleted in Instagram, seen there on 1 January 2027: the older copies of three films that were posted twice.
  '6b363a2e2d966fc1e324fe90', 'DhnGqJOh5qO', // 31 December 2026, "This villa doesn't exist".
  '6b3571c32d966fc1e3d38975', 'DhllCq8NXlA', // 30 December 2026, "3 Countries. One AI Ad."
  '6b35714b897ea29066b684e1', 'DhlkyTQonOu'  // 30 December 2026, "Can customers find you on Google?"
]);
const inside = (list, id, link) => list.has(id) || list.has(String(link || '').match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]+)/)?.[1]);
export const isOff = (id, link) => inside(OFF, id, link);
/** The same video posted twice: the older copy is left off the Blog only, and the panel (server/social.mjs) goes on showing it while it is still on Instagram. New ones are found by themselves (blog-twins.mjs); this list is for what that can't see. */
const TWICE = new Set([]);
const offBlog = (id, link) => isOff(id, link) || inside(TWICE, id, link);

/** From where files may come: Buffer's storage and the picture servers of Instagram. */
const from = src => { try { const u = new URL(src); return u.protocol === 'https:' && (u.hostname === 'images.buffer.com' || /^buffer-[a-z0-9-]+\.s3\.amazonaws\.com$/.test(u.hostname) || /\.(?:cdninstagram\.com|fbcdn\.net)$/.test(u.hostname)) ? u : null; } catch { return null; } };
/** The contact lines and the hashtags belong to Instagram. The website has its own. */
export const words = text => String(text || '').replace(/\r\n?/g, '\n').split('\n').filter(l => !/[\w.]+@[\w-]+\.\w|\+\d[\d\s]{7,}|\bwww\./u.test(l) && !/^\s*(?:#[\p{L}\p{N}_]+\s*)+$/u.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 2200);

/** What Buffer says → the posts of the page. `old` keeps what is copied already. A post that repeats a newer one is kept as well, but takes no place on the page. */
export function sort(nodes, old = []) {
  const all = nodes.filter(p => !offBlog(p.id, p.externalLink) && p.status === 'sent' && p.metadata?.type && p.metadata.type !== 'story' && !(p.schedulingType === 'notification' && p.notificationStatus !== 'markedAsPublished') && /^[\w-]{6,60}$/.test(p.id) && p.assets?.length)
    .map(p => {
      const before = old.find(o => o.id === p.id), files = p.assets.slice(0, PARTS).flatMap(a => /^video/.test(a.mimeType || '') ? [['jpg', a.thumbnail], ['mp4', a.source]] : /^image/.test(a.mimeType || '') ? [['jpg', a.source || a.thumbnail]] : []);
      return { id: p.id, text: words(p.text), at: Date.parse(p.sentAt || p.dueAt) || 0, link: /^https:\/\/www\.instagram\.com\/[^\s"<>]+$/.test(p.externalLink || '') ? p.externalLink : '', files: files.map(([type, src], i) => { const had = before?.files[i]; return { type, src: String(src || ''), done: had?.type === type && had.done ? had.done : 0, tries: had?.src === src ? had?.tries || 0 : 0 }; }), marks: before?.marks, looked: before?.looked };
    }).filter(p => p.files.length).sort((a, b) => b.at - a.at), twice = repeats(all); let places = SHOWN;
  return all.filter(p => places > 0 && (twice.has(p.id) || places--));
}
const name = (p, i) => `blog/${p.id}-${i}.${p.files[i].type}`;
/** Our own copies for the panel (Social media, Your Instagram): number at Buffer → addresses, in the order of `files`. A video stands after its picture. */
export const copies = async db => { let kept = null; try { kept = JSON.parse(await meta(db, KEY) || 'null'); } catch { /* Read again soon. */ } return new Map((kept?.posts || []).map(p => [p.id, p.files.map((f, i) => f.done ? `/media/${name(p, i)}` : '')])); };

async function copy(env, p, i, room) {
  const f = p.files[i], src = from(f.src); f.tries++; if (!src) { f.tries = TRIES; return; }
  const r = await fetch(src, { signal: AbortSignal.timeout(60000) }).catch(() => null), size = Number(r?.headers.get('Content-Length')), type = (r?.headers.get('Content-Type') || '').split(';')[0];
  const fits = f.type === 'mp4' ? !/^(?:text|image)\//.test(type) : /^image\/(?:jpeg|png|webp)$/.test(type) || /^(?:binary|application)\/octet-stream$/.test(type);
  if (!r?.ok || !fits || size > Math.min(LIMIT[f.type], room)) { r?.body?.cancel().catch(() => {}); return; }
  let data = r.body; if (!size) { data = await r.arrayBuffer(); if (!data.byteLength || data.byteLength > Math.min(LIMIT[f.type], room)) return; }
  await env.FILM_BUCKET.put(name(p, i), data, { httpMetadata: { contentType: f.type === 'mp4' ? 'video/mp4' : type.startsWith('image/') ? type : 'image/jpeg' } });
  f.done = size || data.byteLength; delete p.marks; p.looked = 0;
}

/** Is this post still to be compared with the others? Only when its files are here, or will not come. */
const unseen = p => !p.marks && (p.looked || 0) < TRIES && p.files.every(f => f.done || f.tries >= TRIES);
/** Notes what each picture or video of a post is known by. The still picture of a video doesn't count: covers differ, and different films can share one. */
async function look(env, p) {
  p.looked = (p.looked || 0) + 1; const own = p.files.map((f, i) => ({ f, i })).filter(({ i }) => p.files[i + 1]?.type !== 'mp4');
  p.marks = own.every(({ f }) => f.done) ? await Promise.all(own.map(({ i }) => mark(env.FILM_BUCKET, name(p, i)))) : [];
}

/** Looks for new posts, once an hour, or soon after the planner has sent one. Started by the Blog page and by /api/pulse. */
export async function blogDue(env, db, now) {
  if (!env.FILM_BUCKET) return;
  const kept = JSON.parse(await meta(db, KEY) || 'null'), open = (kept?.posts || []).some(p => unseen(p) || p.files.some(f => !f.done && f.tries < TRIES));
  const sent = Number((await db.prepare('SELECT MAX(published) AS at FROM social_posts').first().catch(() => null))?.at || 0), fresh = kept?.form !== FORM, gap = open || fresh || sent > (kept?.seen || 0) ? SOON : EVERY;
  const mark = await db.prepare('INSERT INTO analytics_meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE CAST(value AS INTEGER) < ?3').bind(LOOK, String(now), now - gap).run(); if (!mark.meta?.changes) return;
  let state = kept || { seen: 0, posts: [] };
  if (!open || fresh || sent > state.seen || now - state.seen > EVERY) {
    const mine = await account(db), all = mine?.channels.filter(c => c.service === 'instagram') || [], channel = all.find(c => !c.problem) || all[0]; if (!channel || mine.broken) return;
    const found = await buffer(mine.key, 'query ($org: OrganizationId!, $channel: ChannelId!) { posts(first: 40, input: { organizationId: $org, filter: { channelIds: [$channel], status: [sent] }, sort: [{ field: dueAt, direction: desc }] }) { edges { node { id text status dueAt sentAt externalLink schedulingType notificationStatus assets { source thumbnail mimeType } metadata { ... on InstagramPostMetadata { type } } } } } }', { org: mine.organization, channel: channel.id });
    const posts = sort((found.posts?.edges || []).map(e => e.node), state.posts), gone = state.posts.filter(p => !posts.some(n => n.id === p.id)).flatMap(p => p.files.map((f, i) => f.done && name(p, i)).filter(Boolean));
    state = { form: FORM, seen: now, posts }; await setMeta(db, KEY, JSON.stringify(state));
    if (gone.length) await env.FILM_BUCKET.delete(gone);
  }
  // The pictures first, so a new post shows at once. The videos follow, the newest first.
  const jobs = state.posts.flatMap(p => p.files.map((f, i) => ({ p, i, f }))).filter(j => !j.f.done && j.f.tries < TRIES).sort((a, b) => (a.f.type === 'mp4') - (b.f.type === 'mp4')).slice(0, AT_ONCE);
  let used = state.posts.flatMap(p => p.files).reduce((n, f) => n + f.done, 0);
  for (const { p, i, f } of jobs) { await copy(env, p, i, SHELF - used).catch(() => {}); used += f.done; await setMeta(db, KEY, JSON.stringify(state)); }
  if (jobs.length > 2) return; const next = state.posts.filter(unseen).slice(0, LOOKS); if (!next.length) return;
  for (const p of next) await look(env, p).catch(() => {}); await setMeta(db, KEY, JSON.stringify(state));
}

/** /api/blog: what the page shows. A post stands there as soon as its picture is here. */
export async function handleBlog(context) {
  const { request, env } = context;
  const say = (data, age = 120) => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${age}`, 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
  const db = env.ANALYTICS_DB; if (!db) return say({ posts: [] });
  context.waitUntil(blogDue(env, db, Date.now()).catch(e => console.error('blog', e.message)));
  try {
    const state = JSON.parse(await meta(db, KEY) || 'null'), posts = (state?.posts || []).filter(p => !offBlog(p.id, p.link)), twice = repeats(posts);
    return say({ compared: posts.filter(p => p.marks?.some(Boolean)).length, repeats: twice.size, posts: posts.filter(p => !twice.has(p.id)).map(p => ({ text: p.text, at: p.at, link: p.link, files: p.files.map((f, i) => f.done ? `/media/${name(p, i)}` : '') })).filter(p => p.files[0]) }, state?.posts?.length ? 120 : 10);
  } catch { return say({ posts: [] }, 10); }
}

/** /media/blog/...: our copy, in parts when the browser asks for parts (iPhones do). */
export async function blogFile(request, env, path) {
  const no = (status, text) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  if (!/^blog\/[\w-]{6,60}-\d\.(?:jpg|mp4)$/.test(path) || !env.FILM_BUCKET) return no(404, 'Not found.');
  if (request.method !== 'GET' && request.method !== 'HEAD') return no(405, 'Only reading here.');
  const head = await env.FILM_BUCKET.head(path); if (!head) return no(404, 'Not found.');
  const headers = new Headers({ 'Content-Type': path.endsWith('mp4') ? 'video/mp4' : head.httpMetadata?.contentType || 'image/jpeg', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800', ETag: head.httpEtag, 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' });
  if (request.headers.get('If-None-Match') === head.httpEtag) return new Response(null, { status: 304, headers });
  let range; try { range = byteRange(request.headers.get('Range'), head.size); } catch { headers.set('Content-Range', `bytes */${head.size}`); return new Response(null, { status: 416, headers }); }
  headers.set('Content-Length', String(range ? range.length : head.size)); if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`);
  const status = range ? 206 : 200; if (request.method === 'HEAD') return new Response(null, { status, headers });
  const object = await env.FILM_BUCKET.get(path, range ? { range } : undefined); return object ? new Response(object.body, { status, headers }) : no(404, 'Not found.');
}
