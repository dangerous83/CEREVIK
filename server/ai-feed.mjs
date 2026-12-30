/* AI videos and AI news, collected once for two places: the boxes beside the Team pages of the panel (/admin#team, assets/js/admin-feed.js)
   and Trends (server/trends.mjs), which shows the videos only.
   The owner's wish, 30 December 2026: something to look at about Higgsfield, Seedance and every other AI model, like on Facebook.
   · Everything comes from lists that the channels and magazines publish for everybody (RSS). No key, no account.
   · Kept are only the title, the address, the day and the numbers. A video plays in YouTube's own player, an article opens at its magazine.
   · YouTube's lists fail now and then for hours. So what came before stays in the database, and a list that failed is asked again soon.
   · Titles are written by strangers: they are names, never HTML and never instructions. */
import { readUpTo } from './files.mjs';

const MINUTE = 60000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
const EVERY = 2 * HOUR, AGAIN = 20 * MINUTE, AT_ONCE = 6;
const KEEP = { video: 60 * DAY, news: 30 * DAY }, MOST = { video: 90, news: 24 };

/* The models, in the order of their buttons. A video belongs to a model when its title names it, or when the channel is the one of the model. */
export const MODELS = [
  ['higgsfield', 'Higgsfield', /higgs\s?field/i], ['seedance', 'Seedance', /see\s?dance|seedream|dreamina|jimeng/i], ['kling', 'Kling', /\bkling\b/i], ['veo', 'Google', /\bveo\b|google flow|nano banana|\bgemini omni\b/i],
  ['runway', 'Runway', /\brunway(?:ml)?\b/i], ['sora', 'Sora', /\bsora\b/i], ['hailuo', 'Hailuo', /hailuo|minimax/i], ['luma', 'Luma', /\bluma\b|dream machine/i], ['pika', 'Pika', /\bpika\b/i], ['wan', 'Wan', /\b(?:happy)?wan\b/i], ['midjourney', 'Midjourney', /midjourney/i],
  ['muse', 'Muse Video', /\bmuse (?:video|\d)/i],
  ['animation', 'Animation', /\banim(?:e|es|ation|ations|ated|ate)\b|cartoon|pixar|\b3d\b/i]
];
// "3D" alone says nothing: there is 3D memory too. Higgsfield writes "Al" with a small L now and then.
const MAKING = new RegExp(`${MODELS.map(m => m[2].source.replace('|\\b3d\\b', '')).join('|')}|\\b(?:a[il]|generative|generated)\\b.{0,40}\\b(?:videos?|films?|filmmak\\w*|movies?|images?|cinema|ads?|commercials?|vfx|creators?|artists?|music|voices?)\\b|\\b(?:videos?|films?|filmmak\\w*|movies?|images?|cinema|hollywood|vfx|creators?|artists?)\\b.{0,40}\\b(?:a[il]|generative)\\b|text.to.video|image.to.video|video (?:model|generat)|world model|comfyui|elevenlabs|adobe firefly|stable diffusion|black forest|\\bflux\\b`, 'i');
const ABOUT_AI = /\b(?:ai|a\.i\.|artificial intelligence|generative|openai|chatgpt|gemini|claude|anthropic|deepmind|llms?|midjourney|sora)\b/i;

/* channel: a YouTube channel (its number stands in the source of its page, next to "channel_id"). model: every video of it belongs to this model.
   only: a channel about many things, so just the videos about making films and pictures with AI. short: its upright films beside the Team pages too, when their title is about films or pictures.
   maker: people who make things with AI, and say so on their channel. Their videos stand in Trends only, not beside the Team pages.
   kind: what its videos are in Trends when the title does not say it (KINDS in trends.mjs). 'how' is a channel of tutorials and tests: all of it stands under "How they are made".
   making: every article is about making films and pictures with AI. Checked on 30 December 2026. */
export const SOURCES = [
  { id: 'higgsfield', name: 'Higgsfield', channel: 'UCh13OyDSm-Kb8ij3yZArtFg', model: 'higgsfield', short: true },
  { id: 'seedance', name: 'BytePlus Seedance', channel: 'UC0aEsfUn3sRt_vdti29IG8Q', only: true },
  { id: 'kling', name: 'Kling AI', channel: 'UC1i21joJVJVVRUGUOGFEdVQ', model: 'kling' },
  { id: 'nofilmschool', name: 'No Film School', url: 'https://nofilmschool.com/feeds/topics/ai.rss', making: true },
  { id: 'decoder', name: 'The Decoder', url: 'https://the-decoder.com/feed/' },
  { id: 'curiousrefuge', name: 'Curious Refuge', channel: 'UClnFtyUEaxQOCd1s5NKYGFA' },
  { id: 'theoretically', name: 'Theoretically Media', channel: 'UC9Ryt3XOGYBoAJVsBHNGDzA', kind: 'how' },
  { id: 'taoprompts', name: 'Tao Prompts', channel: 'UCc1qMq2UBJD9cSKbeBwGoZQ', kind: 'how' },
  { id: 'runway', name: 'Runway', channel: 'UCUBqu_z5uP0AZhYtuyFZB3g', model: 'runway' },
  { id: 'google', name: 'Google', url: 'https://blog.google/innovation-and-ai/technology/ai/rss/' },
  { id: 'luma', name: 'Luma', channel: 'UC45T0I4p7A3dI0XvhivafZQ', model: 'luma' },
  { id: 'pika', name: 'Pika', channel: 'UC0SclYU4iiQRihtmDnak-gQ', model: 'pika' },
  { id: 'deepmind', name: 'Google DeepMind', channel: 'UCP7jMXSY2xbc3KCAE0MHQ-A', only: true },
  { id: 'aiforhumans', name: 'AI For Humans', channel: 'UCghJTNTO9kcDeUFXMuSDGLQ', only: true, kind: 'how' },
  { id: 'techcrunch', name: 'TechCrunch', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  // The makers. Films and stories:
  { id: 'gossipgoblin', name: 'Gossip Goblin', channel: 'UC4oOA0pU7YvHPGOHubo2chg', maker: true, kind: 'film' },
  { id: 'patrickassale', name: 'Patrick Assalé', channel: 'UCfA6eTg6qEaiP1odiY_m34w', maker: true, kind: 'film' },
  { id: 'bladeworn', name: 'Bladeworn Studios', channel: 'UCpyipwdDjy5nvlQ8VfD6EyQ', maker: true, kind: 'film' },
  { id: 'dilation', name: 'Dilation Films', channel: 'UC4ygkN6DcVHrQDGt_u5P6xw', maker: true, kind: 'film' },
  { id: 'titanprotocol', name: 'Titan Protocol', channel: 'UCjsCoppi3-PIBYlgWtCHPlw', maker: true, kind: 'film' },
  { id: 'unbox14', name: 'Unbox14', channel: 'UC0HM6az0punhHNwStGnHoVQ', maker: true, kind: 'film' },
  { id: 'latentdiffusion', name: 'LatentDiffusion', channel: 'UCsnUwRoQuUwefJypDf0TXGA', maker: true, kind: 'film' },
  { id: 'domainfilms', name: 'Domain Films A.I', channel: 'UCM-XPFv_VoHHxx-77Ux_a_w', maker: true, kind: 'film' },
  { id: 'grotlings', name: 'The Grotlings', channel: 'UCn5VpHr42JVIA4rs8IhKmoA', maker: true, kind: 'film' },
  { id: 'manongdado', name: 'Manong Dado AI Films', channel: 'UCXEVZhJmoIQAJ-PMwP3CXMA', maker: true, kind: 'animation' },
  // Animation:
  { id: 'sirgrin', name: 'Sir Grin', channel: 'UCFiCqUkeiXpQnbnh9wRjSMw', maker: true, kind: 'animation' },
  { id: 'raven', name: 'RaVeN Studios', channel: 'UCHrfBlwFQYmDDg7t2GH5TJw', maker: true, kind: 'animation' },
  { id: 'lemart', name: 'LemART', channel: 'UCTKZ-C475g9BlXPl_bANJWw', maker: true, kind: 'animation' },
  { id: 'higgsfieldanimation', name: 'Higgsfield Animation', channel: 'UC1KhJt_bOM0o3nQpq2IWXLA', model: 'higgsfield', maker: true },
  // Music, art and fashion:
  { id: 'vihannah', name: 'Vihannah', channel: 'UCqM1J6bXg5sqPZMZsmvxNWg', maker: true, kind: 'music' },
  { id: 'echos', name: 'Echos Surreal AI Art', channel: 'UCyz7Jjh1SV4laYHc_uszsPQ', maker: true, kind: 'music' },
  { id: 'charlesaiart', name: 'Charles AI Art', channel: 'UC09OjGkeQzJqo9TePo6xMWw', maker: true, kind: 'music' },
  { id: 'kerlenick', name: 'Kerlenick', channel: 'UCBxg8MbLyoUrM62w5lP4rHw', maker: true, kind: 'music' },
  // Ads and products. They have few views, but they do what our clients ask for:
  { id: 'matanhaim', name: 'Matan Haim AI', channel: 'UCh5aiKO0hVsoM1PIPgUnGOQ', maker: true, kind: 'ad' },
  { id: 'icedome', name: 'Ice Dome Productions', channel: 'UCvNDGl4CF5fo54VhIlLWJeA', maker: true, kind: 'ad' },
  { id: 'aistudio48', name: 'AI Studio 48', channel: 'UClmfcxBZ9iVVuO_11hJ0G7g', maker: true },
  // The tools and how to use them:
  { id: 'dreamina', name: 'Dreamina', channel: 'UCUhRoJPTM-DscxsjxeYCnrw', maker: true },
  { id: 'dankieft', name: 'Dan Kieft', channel: 'UCdNj_PP__5kKtjZabuEjbqA', maker: true, kind: 'how' }
];

// ── Reading a list ──
const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '-', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const code = n => { try { return String.fromCodePoint(n); } catch { return ''; } };
const decode = text => text.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]+));/gi, (all, hex, dec, name) => hex ? code(parseInt(hex, 16)) : dec ? code(Number(dec)) : ENTITY[name.toLowerCase()] ?? all);
const raw = value => /<!\[CDATA\[/.test(value) ? value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1') : decode(value);
/** One line without marks and signs that turn the reading direction. */
const line = (value, most) => decode(raw(String(value ?? '')).replace(/<[^>]*>/g, ' ')).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, most);
const inside = (part, tag) => part.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'))?.[1] ?? '';
const mark = (part, tag, name) => decode(part.match(new RegExp(`<${tag}\\s[^>]*?\\b${name}=["']([^"']+)["']`, 'i'))?.[1] ?? '');
/** Only ordinary, encrypted web addresses. */
export function safe(value) { try { const url = new URL(decode(String(value || '').trim())); return url.protocol === 'https:' && !url.username && !url.password && !url.port && /\.[a-z]{2,}$/i.test(url.hostname) && url.href.length <= 700 ? url.href : ''; } catch { return ''; } }
const parts = text => text.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
const whole = value => Math.max(0, Math.min(1e12, Math.floor(Number(value)) || 0));

/* A description is full of links and advertising. So a model counts only where the maker says what the video was made with: "generated using Kling", "Video: Seedance". */
const TOLD = /\b(?:made|created|generated|produced|animated|rendered|built|powered|crafted|directed|visuals?|videos?|animations?|tools?|models?|software)\b(?: used)?[^\n.!?]{0,60}?(?:\b(?:with|using|in|by|on|via)\b|:)[^\n!?]{0,140}/gi;
const toldModels = about => modelsOf((about.replace(/https?:\/\/\S+/g, ' ').match(TOLD) || []).join('\n')).filter(m => m !== 'animation');
export function readVideos(text, source) {
  return parts(text).map(part => {
    const id = inside(part, 'yt:videoId').trim(), title = line(inside(part, 'title'), 160), named = [...new Set([...modelsOf(title, source.model), ...toldModels(decode(inside(part, 'media:description')).slice(0, 5000))])];
    return { id: /^[\w-]{11}$/.test(id) ? id : '', title, models: named.join(' '), link: `https://www.youtube.com/watch?v=${id}`, picture: '', about: '', created: Date.parse(inside(part, 'published')) || 0, views: whole(mark(part, 'media:statistics', 'views')), short: /\/shorts\//.test(mark(part, 'link', 'href')) || /#shorts\b/i.test(title) };
  }).filter(v => v.id && v.title && v.created && (!source.only || MAKING.test(v.title)))
    // team: also stands beside the Team pages. Upright films and the makers are for Trends.
    .map(v => ({ ...v, team: !source.maker && (!v.short || Boolean(source.short) && MAKING.test(v.title)) }));
}
export function readNews(text, source) {
  return parts(text).map(part => {
    const title = line(inside(part, 'title'), 200), about = line(inside(part, 'description') || inside(part, 'summary') || inside(part, 'content'), 220), body = raw(inside(part, 'content:encoded') || inside(part, 'content') || inside(part, 'description') || inside(part, 'summary'));
    const link = safe(inside(part, 'link').replace(/<!\[CDATA\[|\]\]>/g, '')) || safe(mark(part, 'link', 'href'));
    const picture = safe(mark(part, 'media:content', 'url') || mark(part, 'media:thumbnail', 'url') || (/^image\//.test(mark(part, 'enclosure', 'type')) ? mark(part, 'enclosure', 'url') : '') || body.match(/<img\s[^>]*?\bsrc=["']([^"']+)["']/i)?.[1]);
    return { id: link, title, link, picture, about, created: Date.parse(line(inside(part, 'pubDate') || inside(part, 'published') || inside(part, 'updated') || inside(part, 'dc:date'), 60)) || 0, views: 0, making: source.making || MAKING.test(`${title} ${about}`) };
  }).filter(n => n.link && n.title && n.created && (n.making || ABOUT_AI.test(n.title)));
}
export const modelsOf = (title, own) => MODELS.filter(([id, , named]) => id === own || named.test(title)).map(m => m[0]);

// ── The database ──
const SCHEMA = [
  // views: of a video. making: an article about making films and pictures with AI stands before other AI news. subject: what Trends says about a video (trends.mjs). models: named in its title or by its maker below it.
  "CREATE TABLE IF NOT EXISTS feed_items (id TEXT PRIMARY KEY, kind TEXT NOT NULL, source TEXT NOT NULL, title TEXT NOT NULL, link TEXT NOT NULL, picture TEXT NOT NULL DEFAULT '', about TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, views INTEGER NOT NULL DEFAULT 0, making INTEGER NOT NULL DEFAULT 0, seen INTEGER NOT NULL, short INTEGER NOT NULL DEFAULT 0, team INTEGER NOT NULL DEFAULT 1, subject TEXT NOT NULL DEFAULT '', models TEXT NOT NULL DEFAULT '')",
  'CREATE INDEX IF NOT EXISTS feed_items_created ON feed_items(kind, created)',
  "CREATE TABLE IF NOT EXISTS feed_sources (id TEXT PRIMARY KEY, next INTEGER NOT NULL DEFAULT 0, good INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '')"
];
// Added on 30 December 2026. A table from before gets them once.
const LATER = { short: 'INTEGER NOT NULL DEFAULT 0', team: 'INTEGER NOT NULL DEFAULT 1', subject: "TEXT NOT NULL DEFAULT ''", models: "TEXT NOT NULL DEFAULT ''" };
async function build(db) {
  await db.batch([...SCHEMA.map(sql => db.prepare(sql)), db.prepare('INSERT OR IGNORE INTO feed_sources (id) SELECT value FROM json_each(?)').bind(ids())]);
  const there = (await db.prepare('PRAGMA table_info(feed_items)').all()).results.map(c => c.name);
  for (const [name, kind] of Object.entries(LATER)) if (!there.includes(name)) try { await db.prepare(`ALTER TABLE feed_items ADD COLUMN ${name} ${kind}`).run(); } catch (error) { if (!/duplicate column/i.test(error.message)) throw error; }
}
const ready = new WeakMap();
export function prepareFeed(db) {
  if (!ready.has(db)) ready.set(db, build(db).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}
/** The numbers of all lists, for a question to the database. */
export const ids = () => JSON.stringify(SOURCES.map(s => s.id));

async function collect(db, now, source) {
  const note = (text, good) => db.prepare('UPDATE feed_sources SET next = ?1, note = ?2, good = CASE WHEN ?3 THEN ?4 ELSE good END WHERE id = ?5').bind(now + (good ? EVERY : AGAIN), text, good ? 1 : 0, now, source.id).run();
  try {
    const response = await fetch(source.channel ? `https://www.youtube.com/feeds/videos.xml?channel_id=${source.channel}` : source.url, { headers: { 'User-Agent': 'CEREVIK-Feed/1.0', Accept: 'application/atom+xml, application/rss+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) { await note(`answered ${response.status}`, false); return; }
    const text = (await response.text()).slice(0, 1500000), kind = source.channel ? 'video' : 'news';
    if (!parts(text).length) { await note('empty', false); return; }
    const rows = (source.channel ? readVideos : readNews)(text, source).filter(i => i.created > now - KEEP[kind] && i.created < now + DAY).slice(0, 20).map(i => ({ ...i, created: Math.min(i.created, now), making: i.making ? 1 : 0, short: i.short ? 1 : 0, team: i.team === false ? 0 : 1, models: i.models || '' }));
    // One question for the whole list: a free Worker may ask the database only 50 times in one go.
    if (rows.length) await db.prepare(`INSERT INTO feed_items (id, kind, source, title, link, picture, about, created, views, making, short, team, models, seen) SELECT value ->> 'id', ?1, ?2, value ->> 'title', value ->> 'link', value ->> 'picture', value ->> 'about', value ->> 'created', value ->> 'views', value ->> 'making', value ->> 'short', value ->> 'team', value ->> 'models', ?3 FROM json_each(?4) WHERE true
      ON CONFLICT(id) DO UPDATE SET title = excluded.title, picture = excluded.picture, about = excluded.about, views = MAX(views, excluded.views), making = excluded.making, short = excluded.short, team = excluded.team, models = excluded.models, seen = excluded.seen`).bind(kind, source.id, now, JSON.stringify(rows)).run();
    await note(`${rows.length} found`, true);
  } catch (error) { await note(String(error?.message).slice(0, 120), false); }
}
/** Asks the lists that are due, a few at a time. Each is taken by one caller only, however many look at once. */
export async function feedDue(db, now) {
  if (!SOURCES.length) return; await prepareFeed(db);
  const mine = (await db.prepare(`UPDATE feed_sources SET next = ?1 WHERE id IN (SELECT id FROM feed_sources WHERE next <= ?2 AND id IN (SELECT value FROM json_each(?3)) ORDER BY next, rowid LIMIT ${AT_ONCE}) RETURNING id`).bind(now + AGAIN, now, ids()).all()).results.map(r => r.id);
  if (!mine.length) return;
  await Promise.all(SOURCES.filter(s => mine.includes(s.id)).map(source => collect(db, now, source)));
  await db.prepare("DELETE FROM feed_items WHERE created < CASE kind WHEN 'video' THEN ?1 ELSE ?2 END").bind(now - KEEP.video, now - KEEP.news).run();
}
/** Two numbers for /api/pulse, so anybody who looks after the website sees whether the lists arrive. */
export async function feedCount(db) {
  await prepareFeed(db); const rows = (await db.prepare('SELECT kind, COUNT(*) AS n FROM feed_items GROUP BY kind').all()).results, of = kind => Number(rows.find(r => r.kind === kind)?.n || 0);
  return { videos: of('video'), news: of('news') };
}

async function state(db, now) {
  const [videos, news, sources] = (await db.batch([
    db.prepare(`SELECT id, source, title, created, views FROM feed_items WHERE kind = 'video' AND team = 1 AND source IN (SELECT value FROM json_each(?)) ORDER BY created DESC LIMIT ${MOST.video}`).bind(ids()),
    db.prepare(`SELECT id, source, title, link, about, picture <> '' AS picture, created, making FROM feed_items WHERE kind = 'news' AND source IN (SELECT value FROM json_each(?)) ORDER BY created DESC LIMIT 150`).bind(ids()),
    db.prepare('SELECT COUNT(*) AS n FROM feed_sources WHERE next <= ? AND id IN (SELECT value FROM json_each(?))').bind(now, ids())
  ])).map(r => r.results), of = id => SOURCES.find(s => s.id === id);
  // By turns: one article about making films and pictures with AI, then one other piece of AI news, each the newest first.
  const film = news.filter(n => n.making), other = news.filter(n => !n.making), mixed = Array.from({ length: Math.max(film.length, other.length) }, (_, i) => [film[i], other[i]]).flat().filter(Boolean).slice(0, MOST.news);
  return { now, more: Number(sources[0].n) > 0, models: MODELS.map(([id, name]) => ({ id, name })), videos: videos.map(v => ({ id: v.id, title: v.title, created: v.created, views: v.views, by: of(v.source).name, models: modelsOf(v.title, of(v.source).model) })), news: mixed.map(({ making, ...n }) => ({ ...n, picture: Boolean(n.picture), source: of(n.source).name })) };
}
const PICTURE = 6e6;
function kindOf(bytes) {
  const head = String.fromCharCode(...bytes.slice(0, 12));
  return head.startsWith('\xff\xd8\xff') ? 'image/jpeg' : head.startsWith('\x89PNG') ? 'image/png' : head.startsWith('GIF8') ? 'image/gif' : head.startsWith('RIFF') && head.endsWith('WEBP') ? 'image/webp' : /^.{4}ftypavi[fs]/s.test(head) ? 'image/avif' : '';
}
/** The picture of an article, brought by our server: the panel shows no pictures of strange addresses, and the magazine does not see who looks. */
async function picture(db, id) {
  const gone = new Response(null, { status: 404, headers: { 'Cache-Control': 'private, max-age=3600' } });
  const link = safe((await db.prepare("SELECT picture FROM feed_items WHERE id = ? AND kind = 'news'").bind(String(id).slice(0, 700)).first())?.picture); if (!link) return gone;
  const found = await fetch(link, { headers: { Accept: 'image/webp, image/jpeg, image/png' }, signal: AbortSignal.timeout(10000) }).catch(() => null);
  if (!found?.ok || Number(found.headers.get('Content-Length')) > PICTURE) { found?.body?.cancel().catch(() => {}); return gone; }
  // What it is, its first bytes say. Some magazines name no kind, and a page must never pass as a picture.
  const bytes = await readUpTo(found, PICTURE).catch(() => null), type = bytes && kindOf(bytes); if (!type) return gone;
  return new Response(bytes, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=604800', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Cross-Origin-Resource-Policy': 'same-origin' } });
}

/** /api/admin/feed. The caller has checked the sign-in. */
export async function handleFeed({ request, url, waitUntil }, db, now) {
  if (request.method !== 'GET') return { error: 'Method not allowed', status: 405 };
  await prepareFeed(db);
  if (url.searchParams.has('picture')) return picture(db, url.searchParams.get('picture'));
  const said = await state(db, now); waitUntil(feedDue(db, now).catch(() => {})); return said;
}
