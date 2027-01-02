// node tools/check-visitors.mjs • Node 22+ • an in-memory database, no live credentials and no HTTP calls.
// The visitors of one day (/api/admin/visitors), and the trending AI videos without news (/api/trends).
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { fixture } from './check-ceo-agent.mjs';
import { handleAnalytics } from '../server/analytics.mjs';
import { dayOf, dayStart, visitors } from '../server/audience.mjs';
import { panelNow } from '../server/agent-knowledge.mjs';
import { SOURCES } from '../server/ai-feed.mjs';
import { KINDS, judge, readAnswer, trendsDue } from '../server/trends.mjs';

// Keep all outbound server work in memory, including background notifications.
// No test may restore the real network fetch, even after a fixture has finished.
const offlineFetch = async () => { throw new Error('Offline test: outbound HTTP disabled'); };
globalThis.fetch = offlineFetch;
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

// ── What people make with AI, and what is news or talk ──
for (const title of ['AI News: everything that happened', 'The weekly AI roundup', 'OpenAI lawsuit gets worse', 'Podcast: the future of video', 'This week in AI', 'Kling pricing changes', 'The end of Hollywood?', 'Sora is shutting down', 'Claude Opus vs GPT: 3D Bike Race', 'BLACK FRIDAY SALE IS LIVE', 'Meet Seed TTS 3.0']) assert.equal(judge(title), 'no', title);
assert.deepEqual(['The Last Signal | AI Short Film', 'I made a Nike commercial with Seedance', 'Anime fight scene, Kling 3.0', 'Neon Rain (Official Music Video)', 'Insane VFX transitions', 'How I made this AI film', 'Seedance tutorial for beginners', 'Introducing Kling 3.0', 'Cat street interview', 'I asked Claude and it made this film'].map(t => judge(t)), ['film', 'ad', 'animation', 'music', 'effect', 'how', 'how', '', '', 'film']); assert.equal(judge('A new anime model', { kind: 'how' }), 'how'); assert.equal(judge('Space Data', { kind: 'film' }), 'film'); assert.equal(judge('How I made it', { kind: 'film' }), 'how');
assert.deepEqual(readAnswer('<think>1 no</think>1 film\n2. no\n3: ad\n4 whatever\n9 no', 5), ['film', 'no', 'ad', 'other', 'other'], 'Only a clear no takes a video away');
for (const id of Object.keys(KINDS)) assert.deepEqual(readAnswer(`1 ${id}`, 1), [id]);

// ── From the lists of the channels to the page. A database from before the upright films gets its new columns ──
sql.exec("CREATE TABLE feed_items (id TEXT PRIMARY KEY, kind TEXT NOT NULL, source TEXT NOT NULL, title TEXT NOT NULL, link TEXT NOT NULL, picture TEXT NOT NULL DEFAULT '', about TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, views INTEGER NOT NULL DEFAULT 0, making INTEGER NOT NULL DEFAULT 0, seen INTEGER NOT NULL)");
sql.prepare("INSERT INTO feed_items (id, kind, source, title, link, created, views, seen) VALUES ('beforehand1', 'video', 'kling', 'Kling film from before', 'https://www.youtube.com/watch?v=beforehand1', ?, 100, ?)").run(now - 10 * DAY, now);
const film = (id, title, days, views, path = 'watch?v=') => `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><link rel="alternate" href="https://www.youtube.com/${path}${id}"/><published>${new Date(now - days * DAY).toISOString()}</published><media:statistics views="${views}"/></entry>`;
const lists = { higgsfield: [film('slowslow001', 'A quiet AI film', 20, 40000), film('fastfast001', 'Dragon over Dubai', 2, 30000), film('upright0001', 'AI ad for a perfume', 1, 900, 'shorts/'), film('newsnews001', 'AI news of the week', 1, 9e6), film('lawsuit0001', 'What they decided', 1, 8e6), film('oldoldold01', 'An old AI film', 40, 9e6)], kling: [film('klingfilm01', 'Kling AI tutorial', 4, 4000)] };
let asks = 0, reply = 'Sorry.', down = false;
globalThis.fetch = async url => { const from = SOURCES.find(s => s.channel ? String(url).endsWith(`=${s.channel}`) : s.url === String(url)); assert(from, `Only the lists are asked: ${url}`); return down || !lists[from.id] ? new Response('', { status: 503 }) : new Response(`<feed>${lists[from.id].join('')}</feed>`); };
env.AI.run = async (model, { messages }) => { asks++; const text = messages[1].content; assert(text.includes('Dragon over Dubai') && text.includes('What they decided') && !text.includes('news') && !text.includes('tutorial'), text); return { choices: [{ message: { content: reply && text.split('\n').map(l => `${l.match(/^\d+/)[0]} ${/decided/.test(l) ? 'no' : 'effect'}`).join('\n') } }] }; };
const team = async (signed = true) => { const waiting = [], r = await handleAnalytics({ env, waitUntil(p) { waiting.push(p.catch(() => {})); }, request: new Request('https://www.cerevik.com/api/trends?as=owner', { headers: signed ? { Cookie: `__Host-cerevik_admin=${'1'.repeat(64)}` } : {} }) }); await Promise.all(waiting); return signed ? r.json() : r.status; };
reply = ''; await trendsDue(env, db, now); assert.equal(asks, 1); assert.equal(await team(false), 401);
let seen = await team(); assert.deepEqual(seen.videos.map(v => v.id), ['lawsuit0001', 'fastfast001', 'slowslow001', 'klingfilm01', 'upright0001', 'beforehand1'], 'The most views a day first, no news, nothing older than 30 days');
asks = 0; reply = 'yes'; await trendsDue(env, db, now + 1); assert.equal(asks, 1); seen = await team();
assert.deepEqual(seen.videos.map(v => [v.id, v.kind, v.short, v.daily]), [['fastfast001', 'effect', false, 15000], ['slowslow001', 'film', false, 2000], ['klingfilm01', 'how', false, 1000], ['upright0001', 'ad', true, 900], ['beforehand1', 'film', false, 10]], 'What the AI calls news leaves too');
assert.deepEqual(seen.videos.find(v => v.id === 'klingfilm01').models, ['kling']); assert(seen.models.length && !seen.models.some(m => m.id === 'animation')); assert(!('trends' in seen) && !('news' in seen));
await trendsDue(env, db, now + 2); assert.equal(asks, 1, 'A title is judged only once');
down = true; await trendsDue(env, db, now + 3 * 3600000); assert.equal((await team()).videos.length, 5, 'When YouTube does not answer, what came before stays');
const beside = await (await call('Alvin', 'feed')).json(); assert(beside.videos.some(v => v.id === 'fastfast001'));
globalThis.fetch = offlineFetch;
const said = await panelNow(env, db, now, ['agent', 'social', 'ads', 'settings']);
assert(said.includes('Opened the AI agent of the website today: 0')); assert(said.includes('Dragon over Dubai')); assert(!said.includes('AI news of the week')); assert(!/Bluesky|Mastodon/.test(said));

console.log('PASS: one line for each visitor with country, time, pages in order and chat windows; sums, days, sign-in; trending AI videos only, the most views a day first, no news, an older database gets its new columns.');
