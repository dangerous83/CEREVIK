// node tools/check-visitors.mjs • Node 22+ • an in-memory database, no live credentials and no HTTP calls.
// The visitors of one day (/api/admin/visitors), and the trends of social networks without news and events (/api/trends).
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { fixture } from './check-ceo-agent.mjs';
import { handleAnalytics } from '../server/analytics.mjs';
import { dayOf, dayStart, visitors } from '../server/audience.mjs';
import { panelNow } from '../server/agent-knowledge.mjs';
import { KINDS, SOURCES, judge, readAnswer, readBluesky, readMastodon, trendsDue } from '../server/trends.mjs';

const { db, env, call, sql } = await fixture(), now = Date.now(), DAY = 86400000, today = dayOf(now), start = dayStart(today);

// ── What the website sends ──
const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Safari/604.1';
const send = async (data, ip = '203.0.113.7') => { const r = await handleAnalytics({ env, waitUntil(p) { p.catch(() => {}); }, request: Object.assign(new Request('https://www.cerevik.com/api/collect', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://www.cerevik.com', 'User-Agent': PHONE, 'CF-Connecting-IP': ip }, body: JSON.stringify(data) }), { cf: { country: 'AE' } }) }); return { status: r.status, ...await r.json() }; };
const session = randomUUID(), view = randomUUID(), base = { session, path: '/', agreed: 1 };
assert.equal((await send({ ...base, id: view, event: 'page_view', referrer: 'www.instagram.com' })).ok, true);
assert.equal((await visitors(db, now + 1000)).visitors.length, 0, 'A page that nobody touched is no visitor');
for (const target of ['assistant', 'whatsapp', 'assistant']) assert.equal((await send({ ...base, id: randomUUID(), event: 'widget_open', target })).ok, true);
const own = (await visitors(db, Date.now() + 1000)).visitors;
assert.equal(own.length, 1); assert.deepEqual([own[0].country, own[0].source, own[0].agent, own[0].whatsapp, own[0].wrote, own[0].here], ['AE', 'www.instagram.com', 2, 1, 0, true]);
assert.equal(JSON.stringify(own).includes(session), false, 'No code of a person or a visit leaves the server');

// ── A day with several people ──
sql.exec('DELETE FROM analytics_events');
const put = sql.prepare('INSERT INTO analytics_events (id, ts, event, session, path, target, referrer, country, device, visitor, seen, human, prior, seconds) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
const add = (ts, who, event, path, { target = '', country = 'PH', human = 1, seconds = 0, visit = who, prior = '', seen = 0, visitor = who } = {}) => put.run(randomUUID(), ts, event, visit, path, target, '', country, 'Desktop', visitor, seen, human, prior, seconds);
const y = start - DAY; // The whole day before is over, so it can be counted exactly.
add(y + 3600000, 'anna', 'page_view', '/', { seconds: 12, country: 'SG', prior: '2026-12-01' }); add(y + 3620000, 'anna', 'page_view', '/services', { seconds: 40, country: 'SG' }); add(y + 3630000, 'anna', 'widget_open', '/services', { target: 'whatsapp', country: 'SG' }); add(y + 3640000, 'anna', 'contact_click', '/services', { target: 'whatsapp', country: 'SG' });
add(y + 9000000, 'anna', 'page_view', '/contact', { seconds: 30, country: 'SG', visit: 'anna-2' }); add(y + 9010000, 'anna', 'form_start', '/contact', { country: 'SG', visit: 'anna-2' }); add(y + 9020000, 'anna', 'form_submit', '/contact', { country: 'SG', visit: 'anna-2' });
add(y + 7200000, 'ben', 'page_view', '/pricing', { seconds: 3, country: 'XX' }); add(y + 7210000, 'ben', 'widget_open', '/pricing', { target: 'assistant', country: 'XX' });
add(y + 8000000, 'robot', 'page_view', '/', { human: 0 }); add(y - 1000, 'before', 'page_view', '/'); add(start + 1, 'after', 'page_view', '/', { seconds: 5 });
add(y + 100, 'old-visit', 'page_view', '/about', { visitor: '', seconds: 9 }); // Rows from before people had a code count by their visit.
const day = await visitors(db, now, dayOf(y));
assert.equal(day.totals.audience, 3); assert.equal(day.visitors.length, day.totals.audience, 'The lines add up to the number above them');
const [anna, ben, old] = day.visitors;
assert.deepEqual(anna.pages.map(p => [p.page, p.seconds]), [['/', 12], ['/services', 40], ['/contact', 30]]); assert.deepEqual([anna.country, anna.seconds, anna.visits, anna.back, anna.whatsapp, anna.wrote, anna.agent, anna.form, anna.here], ['SG', 82, 2, true, 1, 1, 0, 'sent', false]);
assert.deepEqual([ben.country, ben.agent, ben.whatsapp, ben.form], ['', 1, 0, '']); assert.equal(old.pages[0].page, '/about');
assert.deepEqual([day.totals.agentOpened, day.totals.whatsappOpened, day.totals.whatsappSent], [1, 1, 1]);
assert.equal((await visitors(db, now, dayOf(y), 2)).visitors.length, 2); assert.equal((await visitors(db, now, today)).visitors.length, now > start ? 1 : 0);
for (const wrong of ['2026-13-40', 'yesterday', dayOf(now + DAY), dayOf(now - 200 * DAY), "2026-01-01' OR 1=1"]) assert.equal(await visitors(db, now, wrong), null, wrong);
const answer = await call('Alvin', `visitors?date=${dayOf(y)}&most=1`); assert.equal(answer.status, 200); assert.equal((await answer.json()).visitors.length, 1);
assert.equal((await call('Nobody', 'visitors')).status, 401); assert.equal((await call('Alvin', 'visitors?date=nonsense')).status, 400);
const summary = await (await call('Alvin', 'summary?days=7')).json(); assert.equal(summary.totals.whatsappOpened, 1); assert.equal(summary.totals.agentOpened, 1);

// ── What is a trend, and what is news or an event ──
const kind = (title, sort) => judge({ title, sort });
for (const title of ['#UkraineWar', '#Trump', 'Senate vote', '#breakingnews', 'NFL Playoffs', '#ChristmasMarket', 'Typhoon Uwan', 'Golden Globes', '#Iran', 'Gaza ceasefire', '#NewYearsEve', '#BlackFriday', '#uselection', '#newyear2027', '#Cuba', '#kuba', 'New Zealand', 'Pacific storm hits the West']) assert.equal(kind(title), 'no', title);
for (const sort of ['politics', 'sports', 'news', 'world-news', 'business', 'science-tech']) assert.equal(kind('Anything at all', sort), 'no', sort);
assert.deepEqual(['#Caturday', '#SilentSunday', '#DrawThisInYourStyle', '#IceBucketChallenge', '#UnsatisfiablePeopleASong', '#FirstSnowDayAMovieOrPlay', '#artsummary2026'].map(t => kind(t)), ['play', 'art', 'art', 'play', 'play', 'play', 'art']); assert.equal(kind('Hollow Knight', 'video-games'), 'games');
for (const title of ['Star Wars', 'Miranda Lambert', '#pixelart', 'New Pokémon', 'Ukulele covers', '#Newsletter', '#selection', '#JapaneseFood', 'Age yourself with a movie']) assert.equal(kind(title), '', `${title} is a question for the AI`);
assert.deepEqual(readAnswer('<think>1 play</think>1 art\n2. no\n3: tech\n4 whatever\n9 play', 5), ['art', 'no', 'tech', 'no', 'no'], 'What is missing or unknown is never shown');
for (const id of Object.keys(KINDS)) assert.deepEqual(readAnswer(`1 ${id}`, 1), [id]);

// ── The answers of the networks ──
const sky = [{ topic: 'x', displayName: 'Cozy Crochet', description: 'People show blankets\nthey made.', link: '/profile/trending.bsky.app/feed/1', startedAt: new Date(now - 7200000).toISOString(), postCount: 900, status: 'hot', category: 'other', actors: [{ handle: 'someone.private' }] }, { topic: 'Budget vote', displayName: 'Budget vote', link: '/profile/trending.bsky.app/feed/2', startedAt: 'nonsense', postCount: 5000, category: 'politics', actors: [] }, { displayName: 'Evil', link: 'javascript:alert(1)', postCount: 1 }, { displayName: 'Elsewhere', link: 'https://example.com/a', postCount: 1 }, null];
const tags = [{ name: 'SilentSunday', url: 'https://mastodon.social/tags/x', history: [5, 60, 30, 20, 10, 9, 8].map((n, i) => ({ day: String(i), uses: String(n * 2), accounts: String(n) })) }, { name: 'pixelart', history: [{ day: '1', uses: '40', accounts: '22' }, { day: '0', uses: '10', accounts: '7' }] }, { name: 'bad name"', history: [{ uses: '9', accounts: '9' }] }, { name: 'Empty', history: [] }];
assert.deepEqual(readBluesky(JSON.stringify({ trends: sky })).map(t => [t.title, t.link, t.posts, t.hot, t.sort]), [['Cozy Crochet', 'https://bsky.app/profile/trending.bsky.app/feed/1', 900, true, 'other'], ['Budget vote', 'https://bsky.app/profile/trending.bsky.app/feed/2', 5000, false, 'politics']]);
assert.deepEqual(readMastodon(JSON.stringify(tags)).map(t => [t.title, t.posts, t.people, t.week]), [['#SilentSunday', 130, 65, [8, 9, 10, 20, 30, 60, 5]], ['#pixelart', 50, 29, [7, 22]]]);
assert.deepEqual(readBluesky('{}'), []); assert.deepEqual(readMastodon('{}'), []);

let asks = 0, reply = '1 art\n2 life', down = false; const real = globalThis.fetch;
globalThis.fetch = async url => { assert(SOURCES.some(s => s.url === String(url)), `Only the two networks are asked: ${url}`); if (down) return new Response('', { status: 503 }); return Response.json(String(url).includes('bsky') ? { trends: sky } : tags); };
env.AI.run = async (model, { messages }) => { asks++; assert(!messages[1].content.includes('Budget')); assert(messages[1].content.includes('Cozy Crochet: People show blankets they made.')); return { choices: [{ message: { content: reply } }] }; };
reply = 'Sorry.'; await trendsDue(env, db, now);
const team = async () => { const r = await handleAnalytics({ env, waitUntil(p) { p.catch(() => {}); }, request: new Request('https://www.cerevik.com/api/trends?as=owner', { headers: { Cookie: `__Host-cerevik_admin=${'1'.repeat(64)}` } }) }); assert.equal(r.status, 200); return r.json(); };
let seen = await team(); assert.deepEqual(seen.trends.map(t => t.title), ['#SilentSunday'], 'Nothing is shown before it is judged'); assert.deepEqual(seen.left, { news: 1, waiting: 2 });
reply = '1 life\n2 art'; await trendsDue(env, db, now + 3700000); seen = await team();
const order = sql.prepare("SELECT title, kind FROM trend_social ORDER BY title").all().map(t => ({ ...t }));
assert.deepEqual(order.map(t => t.title), ['#SilentSunday', '#pixelart', 'Budget vote', 'Cozy Crochet']); assert.equal(order.find(t => t.title === 'Budget vote').kind, 'no'); assert(order.every(t => t.kind));
assert.equal(asks, 2); assert.equal(seen.trends.length, 3); assert.equal(seen.trends.find(t => t.title === 'Cozy Crochet').about, 'People show blankets they made.'); assert(!JSON.stringify(seen).includes('Budget vote')); assert(!JSON.stringify(seen).includes('someone.private')); assert(!('news' in seen) && !('searches' in seen));
await trendsDue(env, db, now + 3700000 * 2 + 10); assert.equal(asks, 2, 'A name is judged only once');
down = true; await trendsDue(env, db, now + 3700000 * 3 + 20); assert.equal((await team()).trends.length, 3, 'A network that does not answer keeps its last list for a day');
globalThis.fetch = real;
const said = await panelNow(env, db, now, ['agent', 'social', 'ads', 'settings']);
assert(said.includes('Opened the AI agent of the website today: 0')); assert(said.includes('"Cozy Crochet"') || said.includes('Cozy Crochet')); assert(!said.includes('Budget vote'));

console.log('PASS: one line for each visitor with country, time, pages in order and chat windows; sums, days, sign-in; trends of social networks only, no news or events, nothing shown before it is judged.');
