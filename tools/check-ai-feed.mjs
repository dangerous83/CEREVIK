// node tools/check-ai-feed.mjs • Node 22+ • an in-memory database, no live credentials and no HTTP calls.
// The AI videos and the AI news beside the Team pages (/api/admin/feed).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture } from './check-ceo-agent.mjs';
import { handleAnalytics } from '../server/analytics.mjs';
import { SOURCES, feedCount, feedDue, modelsOf, readNews, readVideos, safe } from '../server/ai-feed.mjs';

const { db, env } = await fixture(), now = Date.now(), HOUR = 3600000, DAY = 24 * HOUR, iso = ago => new Date(now - ago).toISOString();
const film = (id, title, ago, views, path = 'watch?v=') => `<entry><id>yt:video:${id}</id><yt:videoId>${id}</yt:videoId><title>${title}</title><link rel="alternate" href="https://www.youtube.com/${path}${id}"/><published>${iso(ago)}</published><media:group><media:title>${title}</media:title><media:community><media:statistics views="${views}"/></media:community></media:group></entry>`;
const atom = (...kids) => `<?xml version="1.0"?><feed xmlns:yt="y"><title>Channel</title>${kids.join('')}</feed>`;
const article = (title, link, ago, more = '') => `<item><title><![CDATA[${title}]]></title><link>${link}</link><pubDate>${new Date(now - ago).toUTCString()}</pubDate>${more}</item>`;

// ── Reading ──
const videos = readVideos(atom(film('aaaaaaaaaaa', 'Seedance &amp; Kling &#8211; a test', DAY, 1200), film('bbbbbbbbbbb', 'Upright', DAY, 5, 'shorts/'), film('bad', 'No number', DAY, 5)), {});
assert.deepEqual(videos.map(v => [v.id, v.title, v.views, v.short, v.team]), [['aaaaaaaaaaa', 'Seedance & Kling – a test', 1200, false, true], ['bbbbbbbbbbb', 'Upright', 5, true, false]], 'Broken entries are left out, upright films are for Trends only');
assert.deepEqual(readVideos(atom(film('aaaaaaaaaaa', 'My AI film', DAY, 1)), { maker: true }).map(v => v.team), [false], 'The makers stand in Trends only');
assert.deepEqual(readVideos(atom(film('bbbbbbbbbbb', 'Kling film', DAY, 5, 'shorts/'), film('ccccccccccc', 'Sale', DAY, 5, 'shorts/')), { short: true }).filter(v => v.team).map(v => v.id), ['bbbbbbbbbbb']);
assert.deepEqual(readVideos(atom(film('aaaaaaaaaaa', 'My new desk', DAY, 1), film('ccccccccccc', 'Best AI video generators', DAY, 1)), { only: true }).map(v => v.id), ['ccccccccccc']);
const told = about => readVideos(atom(film('aaaaaaaaaaa', 'A film', DAY, 1).replace('</entry>', `<media:description>${about}</media:description></entry>`)), {})[0].models;
assert.deepEqual(['Every shot was generated using Kling 4.5.', 'Video: Seedance 2.6\nMusic: Suno', 'Subscribe! https://higgsfield.ai/?ref=me', 'My other film was about Sora, a girl.', 'AI animation'].map(told), ['kling', 'seedance', '', '', ''], 'Only what the maker says it was made with');
assert.deepEqual(modelsOf('Seedance vs Veo: an anime test', 'higgsfield'), ['higgsfield', 'seedance', 'veo', 'animation']); assert.deepEqual(modelsOf('A cup of tea'), []);
const news = readNews(`<rss>${article('Runway shows a <b>new</b> video model', 'https://a.example/1', HOUR, '<description>&lt;img src="https://a.example/p.jpg"&gt; Good &amp;amp; new</description>')}${article('A new phone', 'https://a.example/2', HOUR)}${article('AI bad link', 'javascript:alert(1)', HOUR)}${article('OpenAI hires', 'https://a.example/3', HOUR)}</rss>`, {});
assert.deepEqual(news.map(n => [n.title, n.link, n.picture, n.making]), [['Runway shows a new video model', 'https://a.example/1', 'https://a.example/p.jpg', true], ['OpenAI hires', 'https://a.example/3', '', false]]);
for (const bad of ['http://a.example/', 'https://127.0.0.1/', 'https://localhost/', 'https://u:p@a.example/', 'https://a.example:8443/', 'data:text/html,x', '']) assert.equal(safe(bad), '', bad);

// ── The lists ──
assert(SOURCES.length); assert.equal(new Set(SOURCES.map(s => s.id)).size, SOURCES.length); for (const s of SOURCES) assert(s.name && (/^UC[\w-]{22}$/.test(s.channel || '') !== Boolean(safe(s.url))), `${s.id} needs a channel or an address`);

// ── Collecting ──
let down = false, asked = [];
globalThis.fetch = async url => {
  url = String(url); asked.push(url); if (down) return new Response('', { status: 404 });
  if (url === 'https://a.example/p.jpg') return new Response('GIF89a picture', { headers: { 'Content-Type': 'application/octet-stream' } }); if (url === 'https://a.example/page') return new Response('<script>', { headers: { 'Content-Type': 'image/jpeg' } });
  const i = SOURCES.findIndex(s => s.channel ? url === `https://www.youtube.com/feeds/videos.xml?channel_id=${s.channel}` : url === s.url); assert(i >= 0, `Only the lists are asked: ${url}`);
  return new Response(SOURCES[i].channel ? atom(film(`video${String(i).padStart(6, '0')}`, `Seedance AI film ${i}`, DAY * (i + 1), 1000 * i), film(`older${String(i).padStart(6, '0')}`, 'Old AI film', 90 * DAY, 9e6), film(`short${String(i).padStart(6, '0')}`, 'Sale', DAY, 9e6, 'shorts/'))
    : `<rss>${article(`AI video news ${i}`, `https://a.example/n${i}`, 2 * DAY, `<enclosure type="image/jpeg" url="https://a.example/${i % 2 ? 'page' : 'p.jpg'}"/>`)}${article('OpenAI hires', `https://a.example/o${i}`, HOUR)}</rss>`);
};
const get = async (path = '', signed = true) => { const waiting = [], r = await handleAnalytics({ env, waitUntil(p) { waiting.push(p.catch(() => {})); }, request: new Request(`https://www.cerevik.com/api/admin/feed${path}`, { headers: signed ? { Cookie: `__Host-cerevik_admin=${'1'.repeat(64)}` } : {} }) }); await Promise.all(waiting); return r; };
assert.equal((await get('', false)).status, 401, 'Only members see it'); assert.equal((await get('?picture=x', false)).status, 401);
asked = []; const first = await (await get()).json(); assert.equal(first.more, true); assert.deepEqual(first.videos, []); assert(asked.length <= 6, 'A few lists at a time');
for (let i = 0; i < 12; i++) await feedDue(db, now); assert.equal(asked.length, SOURCES.length, 'Every list once');
const all = await (await get()).json(), films = SOURCES.filter(s => s.channel && !s.maker).length, stored = SOURCES.filter(s => s.channel).length + SOURCES.filter(s => s.channel && !s.only).length; assert.equal(all.more, false); assert.equal(all.videos.length, films, 'Nothing older than 60 days'); assert(all.videos[0].models.includes('seedance')); assert.equal(asked.length, SOURCES.length, 'Not asked again at once');
const mixed = all.news.slice(0, 4).map(n => /^AI video/.test(n.title) || SOURCES.find(x => x.name === n.source).making === true); assert.deepEqual(mixed, [true, false, true, false], 'Films and pictures with AI by turns with other AI news'); assert(!JSON.stringify(all).includes('p.jpg'), 'The browser never gets the address of a picture');
assert.deepEqual(await feedCount(db), { videos: stored, news: 2 * SOURCES.filter(s => s.url).length }); assert(!all.videos.some(v => v.id.startsWith('short')), 'No upright films beside the Team pages');
const good = all.news.find(n => /news/.test(n.title) && Number(n.id.match(/\d+$/)[0]) % 2 === 0), page = all.news.find(n => /news/.test(n.title) && Number(n.id.match(/\d+$/)[0]) % 2 === 1);
if (good) { const r = await get(`?picture=${encodeURIComponent(good.id)}`); assert.equal(r.headers.get('Content-Type'), 'image/gif'); assert.equal(await r.text(), 'GIF89a picture'); }
if (page) assert.equal((await get(`?picture=${encodeURIComponent(page.id)}`)).status, 404, 'Only pictures pass'); assert.equal((await get('?picture=https%3A%2F%2Fa.example%2Fp.jpg')).status, 404, 'Only pictures of saved articles');
down = true; asked = []; for (let i = 0; i < 12; i++) await feedDue(db, now + 3 * HOUR); assert.equal(asked.length, SOURCES.length); assert.equal((await feedCount(db)).videos, stored, 'A list that fails keeps what came before');
asked = []; await feedDue(db, now + 3 * HOUR + 60000); assert.equal(asked.length, 0); await feedDue(db, now + 3 * HOUR + 21 * 60000); assert(asked.length > 0, 'It is asked again after 20 minutes');

// ── The same safety line in three places ──
const lines = [readFileSync('_headers', 'utf8').split('/admin*')[1], readFileSync('admin.html', 'utf8')]; for (const text of lines) assert.match(text, /img-src 'self' https:\/\/i\.ytimg\.com /); assert.match(readFileSync('functions/_middleware.js', 'utf8'), /img-src 'self' https:\/\/i\.ytimg\.com /);
for (const text of [readFileSync('_headers', 'utf8').split('/trends*')[1].split('/sales*')[0], readFileSync('trends.html', 'utf8')]) assert.match(text, /img-src 'self' https:\/\/i\.ytimg\.com /, 'The page of the team shows the pictures too');
assert(!readFileSync('index.html', 'utf8').includes('i.ytimg.com'), 'Only in the panel');
console.log('PASS: lists of channels and magazines, sign-in, pictures, no short films, nothing lost when YouTube fails.');
