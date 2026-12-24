/* Trends: fresh headlines about social media, design and AI creative work, and the trends the team reports to the owner.
   The team opens /trends with a password of its own. Its sign-in lives in another cookie and another table than the one of the
   panel, so nothing under /api/admin ever accepts it: the team cannot reach enquiries, numbers or settings.
   What people search for comes with its search volume from Google Trends, one public feed for each market.
   Only headline, name of the source, link, the address of the preview picture and, where the source allows it, the one-sentence
   summary of its feed are kept. No article and no picture is stored:
   the picture is fetched for a signed-in viewer when it is shown (see `picture`), so no other website sees who looks. */
import { meta, setMeta } from './mail.mjs';
import { raise } from './alerts.mjs';
import { adminLock, pack, unpack } from './lock.mjs';

const HOUR = 3600000, DAY = 24 * HOUR, MINUTE = 60000;
const FRESH = 2 * HOUR, AGAIN = 15 * MINUTE, SOON = 30000, KEEP = 60 * DAY, STAY = 30 * DAY; // STAY: how long a team member stays signed in.
const ROUNDS = 25000, SHORTEST = 10, REPORTS_A_DAY = 60;
export const TEAM_COOKIE = '__Host-cerevik_team';
const LOCK = 'trends:lock';

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS trend_news (url TEXT PRIMARY KEY, mark TEXT NOT NULL UNIQUE, title TEXT NOT NULL, source TEXT NOT NULL, topic TEXT NOT NULL, published INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS trend_news_topic ON trend_news(topic, published)',
  "CREATE TABLE IF NOT EXISTS trend_sources (id TEXT PRIMARY KEY, next INTEGER NOT NULL DEFAULT 0, good INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '')",
  "CREATE TABLE IF NOT EXISTS trend_reports (id TEXT PRIMARY KEY, created INTEGER NOT NULL, name TEXT NOT NULL, title TEXT NOT NULL, link TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT 'new')",
  "CREATE TABLE IF NOT EXISTS trend_pictures (url TEXT PRIMARY KEY, picture TEXT NOT NULL DEFAULT '', asked INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS trend_searches (id TEXT PRIMARY KEY, geo TEXT NOT NULL, title TEXT NOT NULL, volume INTEGER NOT NULL, started INTEGER NOT NULL, seen INTEGER NOT NULL, headline TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT '', link TEXT NOT NULL DEFAULT '', picture TEXT NOT NULL DEFAULT '')",
  'CREATE TABLE IF NOT EXISTS trend_summaries (url TEXT PRIMARY KEY, summary TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS trend_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)'
];
const ready = new WeakMap();
function prepare(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}

// ── Where the headlines come from ──
/* Every source allows this use. TechCrunch (techcrunch.com/rss-terms-of-use) and Digital Information World (its page "RSS feed
   terms of use") allow showing their feeds with their name and a link, unchanged and without advertising. The GDELT Project is
   open for any use when it is named and linked. Ask for the terms before adding another one.
   Summaries (`summary: true`) come from TechCrunch only: its terms allow showing "the content that is provided in the feed", which is
   one sentence. The feed of Digital Information World holds whole articles and must not be changed, so not even a part of it is
   shown. The GDELT index has headlines only. */
const AI = /\b(ai|a\.i\.|artificial intelligence|generative|midjourney|sora|runway|veo|openai|chatgpt|gemini|claude|muse)\b/i;
const CRAFT = /\b(image|photo|video|film|movie|design|designer|creative|creator|art|artist|music|animation|3d|advert\w*|ads?|brand\w*|marketing|canva|figma|adobe|photoshop|midjourney|sora|runway|veo|edits)s?\b/i;
const SOCIAL = /\b(social media|instagram|tiktok|youtube|facebook|threads|linkedin|pinterest|snapchat|reddit|whatsapp|x\.com|twitter|influencers?|creators?|reels|shorts|hashtags?|viral|meta)\b/i;
// The index searches whole articles, so its headlines have to be about the subject themselves.
const MOVES = /\b(trends?|trending|viral|algorithms?|creators?|influencers?|reels|shorts|marketing|brands?|campaigns?|hashtags?|features?|audience|engagement|content)\b/i;
const gdelt = query => `https://api.gdeltproject.org/api/v2/doc/doc?${new URLSearchParams({ query: `${query} sourcelang:english`, mode: 'artlist', format: 'json', maxrecords: '50', timespan: '7d', sort: 'datedesc' })}`;
const DESIGN_PRESS = ['creativeboom.com', 'itsnicethat.com', 'creativebloq.com', 'dezeen.com', 'designboom.com', 'thedieline.com', 'printmag.com', 'designweek.co.uk', 'abduzeedo.com', 'underconsideration.com'];
const techcrunch = (id, path, topic) => ({ id: `techcrunch-${id}`, name: 'TechCrunch', host: 'techcrunch.com', url: `https://techcrunch.com/${path}/feed/`, topic, summary: true });
const diw = (id, label, topic) => ({ id: `diw-${id}`, name: 'Digital Information World', host: 'digitalinformationworld.com', url: `https://www.digitalinformationworld.com/feeds/posts/default/-/${label}?alt=rss&max-results=15`, topic });
/** The markets of CEREVIK. The feed is the one behind "Export, RSS feed" on trends.google.com/trending; Google Trends is named under the list. */
export const MARKETS = ['PH', 'AE', 'SG', 'AU', 'NZ', 'CA', 'US'];
export const SOURCES = [
  ...MARKETS.map(geo => ({ id: `searches-${geo}`, geo, url: `https://trends.google.com/trending/rss?geo=${geo}` })),
  techcrunch('social', 'category/social', () => 'social'),
  techcrunch('design', 'tag/design', () => 'design'),
  techcrunch('ai', 'category/artificial-intelligence', text => CRAFT.test(text) ? 'ai' : ''),
  techcrunch('generative', 'tag/generative-ai', text => CRAFT.test(text) ? 'ai' : ''), techcrunch('runway', 'tag/runway', () => 'ai'), techcrunch('midjourney', 'tag/midjourney', () => 'ai'),
  techcrunch('adobe', 'tag/adobe', () => 'design'), techcrunch('canva', 'tag/canva', () => 'design'), techcrunch('figma', 'tag/figma', () => 'design'),
  diw('social', 'Social-Media', () => 'social'),
  diw('ai', 'artificial-intelligence', text => CRAFT.test(text) ? 'ai' : ''),
  { id: 'gdelt-design', gdelt: true, url: gdelt(`(${DESIGN_PRESS.map(d => `domainis:${d}`).join(' OR ')})`), topic: () => 'design' },
  { id: 'gdelt-social', gdelt: true, url: gdelt('(instagram OR tiktok OR youtube OR "social media") (trend OR trends OR algorithm OR creators OR reels)'), topic: text => SOCIAL.test(text) && MOVES.test(text) ? 'social' : '' },
  { id: 'gdelt-ai', gdelt: true, url: gdelt('("AI video" OR "AI film" OR "AI design" OR "AI advertising" OR "AI images" OR "AI generated")'), topic: text => AI.test(text) && CRAFT.test(text) ? 'ai' : '' }
];

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const letter = n => n > 31 && n < 0x110000 && !(n >= 0xD800 && n < 0xE000) ? String.fromCodePoint(n) : ' ';
const entities = text => text.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]{2,6}));/gi, (all, h, d, name) => h ? letter(parseInt(h, 16)) : d ? letter(Number(d)) : NAMED[name.toLowerCase()] ?? all);
const line = (value, most) => String(value ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, most);
/** Only ordinary web addresses. Anything else (javascript:, data:, names with a password) is refused. */
export function webAddress(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !/\.[a-z0-9-]{2,}$/i.test(url.hostname)) return '';
    return url.href.length <= 600 ? url.href : '';
  } catch { return ''; }
}
const belongs = (url, host) => { const h = new URL(url).hostname; return h === host || h.endsWith(`.${host}`); };

/** An RSS feed as a list of { title, link, at, about, summary }. Everything in it is a stranger's text and is only ever shown as text. */
export function readFeed(xml) {
  const items = [];
  for (const [, item] of String(xml).slice(0, 1500000).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)) {
    const all = tag => [...item.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map(m => { const c = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(m[1]); return c ? c[1] : entities(m[1]); });
    const title = line(entities((all('title')[0] || '').replace(/<\/?[a-z][^>]*>/gi, '')), 220), link = webAddress(all('link')[0]), at = Date.parse(all('pubDate')[0] || '');
    // Blogger names a tiny square. The same address with another size gives a picture that fills a card.
    const small = webAddress(entities((/<media:(?:thumbnail|content)\b[^>]*\burl=["']([^"']+)["']/i.exec(item) || [])[1] || '')).replace(/([/=])s72(?:-[a-z0-9-]+)?(?=\/|$)/, '$1s640');
    // A summary is shown whole or not at all: a longer text is an article, and cutting it would change it.
    const said = line(entities((all('description')[0] || '').replace(/<\/?[a-z][^>]*>/gi, ' ')), 601), summary = said.length <= 600 ? said : '';
    if (title && link && at) items.push({ title, link, at, picture: small, summary, about: `${title} ${all('category').join(' ')}` });
    if (items.length >= 40) break;
  }
  return items;
}
/** What people search for in one country: { title, volume, at, headline, source, link, picture }. */
export function readSearches(xml) {
  const items = [];
  for (const [, item] of String(xml).slice(0, 1500000).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)) {
    const one = (tag, from = item) => { const m = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`).exec(from), c = m && /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(m[1]); return c ? c[1] : m ? entities(m[1]) : ''; };
    const news = one('ht:news_item') ? /<ht:news_item\b[^>]*>([\s\S]*?)<\/ht:news_item>/.exec(item)[1] : '';
    const title = line(one('title'), 120), at = Date.parse(one('pubDate')), volume = Number(one('ht:approx_traffic').replace(/[^\d]/g, '')) || 0;
    if (title && at) items.push({ title, at, volume, headline: line(entities(one('ht:news_item_title', news)), 220), source: line(one('ht:news_item_source', news), 60), link: webAddress(one('ht:news_item_url', news)), picture: webAddress(one('ht:picture') || one('ht:news_item_picture', news)) });
    if (items.length >= 25) break;
  }
  return items;
}
/** A headline without the name of its website: "… | The Daily Advertiser". That name must not decide the subject either. */
export function bare(title, source = '') {
  const plain = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''), site = plain(source.split('.')[0]);
  let text = title.replace(/(\d) - (year|month|week|day)s? - (old|long)\b/gi, '$1-$2-$3').replace(/\s+\|\s+[^|]{2,45}$/, '');
  const end = /^(.{12,})\s+[-–—]\s+([^–—]{2,45})$/.exec(text);
  if (end && site.length > 2) { const name = plain(end[2]); if (name.length > 2 && (site.includes(name) || name.includes(site))) text = end[1]; }
  return text.length > 12 ? text : title;
}
export function readGdelt(text) {
  const found = JSON.parse(text).articles;
  return (Array.isArray(found) ? found : []).map(a => {
    const link = webAddress(a.url), t = /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/.exec(a.seendate || '');
    // The index writes spaces around every mark: "Logo : the return of colour - Site" .
    const source = link ? new URL(link).hostname.replace(/^www\./, '') : '';
    const title = bare(line(entities(String(a.title || '')).replace(/\s+([,.:;!?%)’”])/g, '$1').replace(/([(“‘$£€])\s+/g, '$1').replace(/(\w) ([’']) ?(s|t|re|ve|ll|d|m)\b/gi, '$1$2$3'), 220), source);
    return link && t && title.length > 12 ? { title, link, at: Date.UTC(t[1], t[2] - 1, t[3], t[4], t[5], t[6]), about: title, source, picture: webAddress(a.socialimage) } : null;
  }).filter(Boolean);
}
const markOf = title => title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 70);

async function collect(db, now, source) {
  // The index often answers 429: many websites share Cloudflare's addresses, and all of them together may ask once in five seconds.
  // What people search for changes faster than the news.
  const note = (text, good) => db.prepare('UPDATE trend_sources SET next = ?, note = ?, good = CASE WHEN ? THEN ? ELSE good END WHERE id = ?').bind(now + (good ? (source.geo ? HOUR : FRESH) : source.gdelt ? SOON : AGAIN), text, good ? 1 : 0, now, source.id).run();
  try {
    const response = await fetch(source.url, { headers: { 'User-Agent': 'CEREVIK-Trends/1.0', Accept: source.gdelt ? 'application/json' : 'application/rss+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(source.gdelt ? 22000 : 12000) });
    if (!response.ok) { await note(`answered ${response.status}`, false); return; }
    if (source.geo) {
      const found = readSearches(await response.text()).filter(i => i.at > now - 3 * DAY).map(i => ({ ...i, id: `${source.geo}:${markOf(i.title) || i.title}`, at: Math.min(i.at, now) }));
      if (!found.length) { await note('empty', false); return; }
      await db.batch([
        db.prepare("INSERT INTO trend_searches (id, geo, title, volume, started, seen, headline, source, link, picture) SELECT value ->> 'id', ?1, value ->> 'title', value ->> 'volume', value ->> 'at', ?2, value ->> 'headline', value ->> 'source', value ->> 'link', value ->> 'picture' FROM json_each(?3) WHERE true ON CONFLICT(id) DO UPDATE SET title = excluded.title, volume = excluded.volume, started = excluded.started, seen = excluded.seen, headline = excluded.headline, source = excluded.source, link = excluded.link, picture = excluded.picture").bind(source.geo, now, JSON.stringify(found)),
        db.prepare('DELETE FROM trend_searches WHERE geo = ? AND seen < ?').bind(source.geo, now) // Only what the feed names now.
      ]);
      await note(`${found.length} searches`, true); return;
    }
    const text = await response.text(), items = source.gdelt ? readGdelt(text) : readFeed(text);
    const rows = items.filter(i => i.at > now - KEEP && i.at < now + DAY && (source.gdelt || belongs(i.link, source.host))).map(i => ({ url: i.link, mark: markOf(i.title), title: i.title, source: i.source || source.name, topic: source.topic(i.about), at: Math.min(i.at, now), picture: i.picture, summary: source.summary ? i.summary : '' })).filter(r => r.topic && r.mark);
    // One question for the whole list: a free Worker may ask the database only 50 times in one go.
    if (rows.length) await db.prepare("INSERT OR IGNORE INTO trend_news (url, mark, title, source, topic, published) SELECT value ->> 'url', value ->> 'mark', value ->> 'title', value ->> 'source', value ->> 'topic', value ->> 'at' FROM json_each(?)").bind(JSON.stringify(rows)).run();
    const seen = rows.filter(r => r.picture);
    if (seen.length) await db.prepare("INSERT INTO trend_pictures (url, picture, asked) SELECT value ->> 'url', value ->> 'picture', ?1 FROM json_each(?2) WHERE true ON CONFLICT(url) DO UPDATE SET picture = excluded.picture WHERE trend_pictures.picture = ''").bind(now, JSON.stringify(seen)).run();
    const told = rows.filter(r => r.summary);
    if (told.length) await db.prepare("INSERT INTO trend_summaries (url, summary) SELECT value ->> 'url', value ->> 'summary' FROM json_each(?) WHERE true ON CONFLICT(url) DO UPDATE SET summary = excluded.summary").bind(JSON.stringify(told.map(({ url, summary }) => ({ url, summary })))).run();
    await note(`${rows.length} of ${items.length}`, true);
  } catch (error) { await note(String(error.message).slice(0, 120), false); }
}
/** The preview picture an article names for links to it (og:image). */
export function previewOf(html, base) {
  for (const [tag] of String(html).matchAll(/<meta\b[^>]*>/gi)) {
    if (!/\b(?:property|name)=["']?(?:og:image(?::secure_url)?|twitter:image(?::src)?)["'\s/>]/i.test(tag)) continue;
    const value = /\bcontent=(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    try { const found = value && webAddress(new URL(entities(value[1] ?? value[2]).trim(), base).href); if (found) return found; } catch { /* Not an address. Look at the next one. */ }
  }
  return '';
}
/** The first part of an answer is enough: the head of a page, or a picture up to `most` bytes. `whole` gives nothing when there is more. */
async function part(response, most, whole = false) {
  const reader = response.body?.getReader(), chunks = []; let size = 0;
  while (reader) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); size += value.length; if (size > most) { await reader.cancel().catch(() => {}); if (whole) return null; break; } }
  const all = new Uint8Array(size); let at = 0; for (const c of chunks) { all.set(c, at); at += c.length; } return all;
}
/** Headlines whose feed has no picture: three articles in one go, each asked again after a day at the earliest. */
async function illustrate(db, now) {
  const wanted = (await db.prepare(`INSERT INTO trend_pictures (url, asked) SELECT n.url, ?1 FROM trend_news n LEFT JOIN trend_pictures p ON p.url = n.url
    WHERE n.published > ?2 AND (p.url IS NULL OR (p.picture = '' AND p.asked < ?3)) ORDER BY n.published DESC LIMIT 3
    ON CONFLICT(url) DO UPDATE SET asked = excluded.asked RETURNING url`).bind(now, now - 21 * DAY, now - DAY).all()).results;
  if (!wanted.length) return;
  const found = (await Promise.all(wanted.map(async ({ url }) => {
    try {
      const page = await fetch(url, { headers: { 'User-Agent': 'CEREVIK-Trends/1.0', Accept: 'text/html' }, signal: AbortSignal.timeout(9000) });
      return page.ok ? { url, picture: previewOf(new TextDecoder().decode(await part(page, 250000)), page.url || url) } : null;
    } catch { return null; }
  }))).filter(f => f?.picture);
  if (found.length) await db.prepare("UPDATE trend_pictures SET picture = (SELECT value ->> 'picture' FROM json_each(?1) WHERE value ->> 'url' = trend_pictures.url) WHERE url IN (SELECT value ->> 'url' FROM json_each(?1))").bind(JSON.stringify(found)).run();
}
/** Shows one picture that the lists name, and nothing else: the address comes from the database, never from the question. */
async function picture(db, query, json) {
  const search = query.get('search'), row = search ? await db.prepare('SELECT picture FROM trend_searches WHERE id = ?').bind(search).first() : await db.prepare('SELECT picture FROM trend_pictures WHERE url = ?').bind(query.get('news') || '').first();
  const nothing = () => json({ error: 'No picture' }, 404);
  if (!row?.picture) return nothing();
  try {
    const answer = await fetch(row.picture, { headers: { 'User-Agent': 'CEREVIK-Trends/1.0', Accept: 'image/webp,image/jpeg,image/png,image/gif' }, signal: AbortSignal.timeout(9000) });
    const type = (answer.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    if (!answer.ok || !/^image\/(jpeg|jpg|png|webp|gif|avif)$/.test(type)) return nothing();
    const bytes = await part(answer, 6000000, true); if (!bytes?.length) return nothing();
    return new Response(bytes, { headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow' } });
  } catch { return nothing(); }
}
/** Asks the sources that are due, three at a time. Each is taken by one caller only, however many look at once. */
export async function trendsDue(db, now) {
  await prepare(db);
  await db.prepare(`INSERT OR IGNORE INTO trend_sources (id) VALUES ${SOURCES.map(() => '(?)').join(', ')}`).bind(...SOURCES.map(s => s.id)).run();
  const due = (await db.prepare('SELECT id FROM trend_sources WHERE next <= ?').bind(now).all()).results.map(r => r.id);
  const waiting = SOURCES.filter(s => due.includes(s.id)); if (!waiting.length) return illustrate(db, now);
  const picked = waiting.filter(s => !s.gdelt).slice(0, 2);
  // The open index answers one question every five seconds.
  const index = waiting.find(s => s.gdelt);
  if (index && await db.prepare("INSERT INTO analytics_limits (key, count, expires) VALUES ('trends:gdelt', 1, ?1) ON CONFLICT(key) DO UPDATE SET expires = ?1 WHERE expires <= ?2 RETURNING key").bind(now + 7000, now).first()) picked.push(index);
  await Promise.all(picked.map(async source => {
    if (await db.prepare('UPDATE trend_sources SET next = ? WHERE id = ? AND next <= ? RETURNING id').bind(now + AGAIN, source.id, now).first()) await collect(db, now, source);
  }));
  await db.batch([db.prepare('DELETE FROM trend_news WHERE published < ?').bind(now - KEEP), db.prepare('DELETE FROM trend_pictures WHERE asked < ? AND url NOT IN (SELECT url FROM trend_news)').bind(now - DAY), db.prepare('DELETE FROM trend_summaries WHERE url NOT IN (SELECT url FROM trend_news)')]);
  await illustrate(db, now);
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
  const [reports, sources, sessions, searches, ...news] = (await db.batch([
    db.prepare('SELECT id, created, name, title, link, note, state FROM trend_reports ORDER BY created DESC LIMIT 100'),
    db.prepare('SELECT id, next, good, note FROM trend_sources'),
    db.prepare('SELECT COUNT(*) AS n FROM trend_sessions WHERE expires > ?').bind(now),
    db.prepare("SELECT id, geo, title, volume, started, headline, source, link, picture <> '' AS picture FROM trend_searches WHERE seen > ? ORDER BY volume DESC, started DESC").bind(now - DAY),
    ...['social', 'design', 'ai'].map(topic => db.prepare("SELECT n.url, n.title, n.source, n.topic, n.published, COALESCE(p.picture, '') <> '' AS picture, COALESCE(s.summary, '') AS summary FROM trend_news n LEFT JOIN trend_pictures p ON p.url = n.url LEFT JOIN trend_summaries s ON s.url = n.url WHERE n.topic = ? ORDER BY n.published DESC LIMIT 40").bind(topic))
  ])).map(r => r.results);
  const lock = owner ? await lockOf(db) : null;
  return { who: owner ? 'owner' : 'team', now, checked: Math.max(0, ...sources.map(s => s.good)), more: SOURCES.some(({ id }) => { const s = sources.find(x => x.id === id); return !s || s.next <= now; }), searches,
    // Headlines kept before the name of the website was cut off are judged again.
    news: news.flat().map(n => ({ ...n, title: bare(n.title, n.source) })).filter(n => n.topic !== 'ai' || !n.source.includes('.') || AI.test(n.title) && CRAFT.test(n.title)), reports,
    ...(owner ? { lock: lock ? { since: lock.since, devices: Number(sessions[0].n) } : null, sources } : {}) };
}

/** Everything under /api/trends. `tools` are the sign-in helpers of analytics.mjs; `owner` says that the panel's own session is open. */
export async function handleTrends({ request, env, waitUntil }, db, now, route, tools) {
  const { json, cookieValue, digest, random, limit, count, guessed, bodyJSON, address, owner } = tools;
  await prepare(db);
  const token = cookieValue(request, TEAM_COOKIE), known = /^[a-f0-9]{64}$/.test(token) ? await digest(token) : '';
  const team = Boolean(known && await db.prepare('SELECT 1 AS yes FROM trend_sessions WHERE token = ? AND expires > ?').bind(known, now).first());
  if (request.method === 'GET') {
    if (!['/api/trends', '/api/trends/picture'].includes(route)) return json({ error: 'Method not allowed' }, 405);
    if (!owner && !team) return json({ error: 'Please sign in.', open: Boolean(await lockOf(db)) }, 401);
    if (route === '/api/trends/picture') return picture(db, new URL(request.url).searchParams, json);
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
    if (!await fits(lock, data.password.trim())) { guessed({ mine: await count(`team-wrong:${place}:${Math.floor(now / DAY)}`, now + DAY), all: await count(`team-wrong:${Math.floor(now / DAY)}`, now + DAY), place: place.slice(-12) }); return json({ error: 'Incorrect password.' }, 401); }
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
  if (data.action === 'close') { await db.batch([db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(LOCK), db.prepare('DELETE FROM trend_sessions')]); return answer({ ok: true }); }
  if (data.action === 'mark' && uuid(data.id) && ['new', 'seen', 'good'].includes(data.state)) { await db.prepare('UPDATE trend_reports SET state = ? WHERE id = ?').bind(data.state, data.id).run(); return answer({ ok: true }); }
  if (data.action === 'remove' && uuid(data.id)) { await db.prepare('DELETE FROM trend_reports WHERE id = ?').bind(data.id).run(); return answer({ ok: true }); }
  return answer({ error: 'Unknown action.' });
}
