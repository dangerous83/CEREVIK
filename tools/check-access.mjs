// node tools/check-access.mjs • Node 24 • who can open what: the pages Alvin gives to a member, and the agent for the whole team. In memory, nothing is sent.
import assert from 'node:assert/strict';
import { fixture, packets } from './check-ceo-agent.mjs';
import { forgetTick, mayOpen } from '../server/rights.mjs';
import { QUESTIONS } from '../server/agent.mjs';
import { PARTNER_SOURCE } from '../server/partners.mjs';
import { setMeta } from '../server/mail.mjs';
import { dayOf } from '../server/audience.mjs';

const { db, sql, env, call } = await fixture(), now = Date.now();
globalThis.fetch = async url => { throw new Error(`Nothing may leave: ${url}`); };
await setMeta(db, 'lock:members', JSON.stringify({ salt: 's', members: ['Alvin', 'Team', 'Connie'].map(name => ({ name, user: name.toLowerCase(), mark: 'x' })) }));
sql.exec("DELETE FROM analytics_meta WHERE key LIKE 'may:%'");
const status = async (...args) => (await call(...args)).status, may = async as => (await (await call(as, 'live')).json()).may;

// Nobody has one of the four pages at the start, and only Alvin gives them.
const DOORS = { social: ['social'], ads: ['campaigns'], seo: ['seo', { action: 'init' }], agent: ['agent'] };
assert.deepEqual(await may('Team'), []); assert.deepEqual((await may('Alvin')).sort(), ['ads', 'agent', 'partnerships', 'seo', 'settings', 'social', 'social2']);
for (const [page, door] of Object.entries(DOORS)) { assert.equal(await status('Team', ...door), 403, page); assert.equal(await status('Alvin', ...door), 200, page); assert.equal(await status('Anonymous', ...door), 401, page); }
for (const body of [undefined, { member: 'Team', page: 'ads', on: true }]) { assert.equal(await status('Team', 'rights', body), 403); assert.equal(await status('Anonymous', 'rights', body), 401); }
assert.deepEqual((await (await call('Alvin', 'rights')).json()).members, [{ name: 'Team', may: [] }, { name: 'Connie', may: [] }]);
for (const [page, door] of Object.entries(DOORS)) {
  const said = await (await call('Alvin', 'rights', { member: 'Team', page, on: true })).json(); assert.deepEqual(said.members, [{ name: 'Team', may: [page] }, { name: 'Connie', may: [] }]);
  assert.deepEqual(await may('Team'), [page]); assert.equal(await status('Team', ...door), 200, page);
  for (const other of Object.keys(DOORS)) if (other !== page) assert.equal(await status('Team', ...DOORS[other]), 403, `${page} opens only itself, not ${other}`);
  assert.equal(await status('Alvin', 'rights', { member: 'Team', page, on: false }), 200); assert.equal(await status('Team', ...door), 403, `${page} is closed again at once`);
}
// Settings and Partnerships cannot be given, and nobody gets a page who is not in the team.
for (const body of [{ member: 'Team', page: 'settings', on: true }, { member: 'Team', page: 'partnerships', on: true }, { member: 'Nobody', page: 'ads', on: true }, { member: 'Alvin', page: 'ads', on: false }, { member: 'Team', page: 'ads' }, { member: 'Team', social: true }]) assert.equal(await status('Alvin', 'rights', body), 400, JSON.stringify(body));
await setMeta(db, 'may:settings:Team', '1'); assert.deepEqual(await mayOpen(db, 'Team'), []); sql.exec("DELETE FROM analytics_meta WHERE key = 'may:settings:Team'");
for (const route of ['alerts', 'whatsapp', 'partnerships']) assert.equal(await status('Team', route), 403, route);

// What stays with Alvin, also when a member has the page.
for (const page of ['seo', 'agent']) await call('Alvin', 'rights', { member: 'Team', page, on: true });
for (const action of ['files', 'preview', 'approve', 'discard']) { const r = await call('Team', 'seo', { action, name: 'dangerous83/CEREVIK' }); assert.equal(r.status, 403, action); assert.match((await r.json()).error, /GitHub is for Alvin/); }
await setMeta(db, 'agent:voice', JSON.stringify({ key: `sk_${'a'.repeat(40)}`, voice: 'v'.repeat(20), name: 'Lily', since: now, problem: { code: 'empty', text: 'The credits of your ElevenLabs account are used up.' } }));
const state = await (await call('Team', 'agent?voices=1')).text(); assert(!/Lily|sk_|credits|used up/.test(state), state); assert.deepEqual(JSON.parse(state).voice, { connected: true });
for (const body of [{ action: 'connect', key: `sk_${'b'.repeat(40)}` }, { action: 'voice', id: 'w'.repeat(20) }, { action: 'remove' }]) assert.equal(await status('Team', 'agent', body), 403, body.action);
for (const body of [{ action: 'publish', approve: true, id: 'x' }, { action: 'connect' }, { action: 'model', key: '' }, { action: 'undo', sha: 'x' }]) { const r = await call('Team', 'agent/site', body); assert.equal(r.status, 403, body.action); assert.match((await r.json()).error, /Only Alvin/); }
assert.equal(await status('Team', 'agent/github', {}), 403); assert.equal(await status('Team', 'agent/site'), 200);
// A draft of a member never takes the place of the one of Alvin.
const edit = async as => (await packets(await call(as, 'agent/ask', { site: { path: '/services/ai-video-dubai', lang: 'both' }, question: 'Better titles please' }))).find(e => e.t === 'draft')?.draft;
sql.exec("DELETE FROM analytics_meta WHERE key = 'agent:voice'"); globalThis.fetch = async () => new Response(null, { status: 403 });
const his = await edit('Alvin'), theirs = await edit('Team'); assert(his && theirs && his.id !== theirs.id);
const held = async as => (await (await call(as, 'agent/site')).json()).draft?.id; assert.equal(await held('Alvin'), his.id); assert.equal(await held('Team'), theirs.id);
assert.equal(await status('Team', 'agent/site', { action: 'discard', id: his.id }), 409); assert.equal(await status('Team', 'agent/site', { action: 'discard', id: theirs.id }), 200); assert.equal(await held('Alvin'), his.id);
for (const page of ['seo', 'agent']) await call('Alvin', 'rights', { member: 'Team', page, on: false });

// Everybody may ask the agent, and hears nothing of what is closed for them.
sql.prepare("INSERT INTO campaigns (code, state, data, created, updated) VALUES ('c1', 'draft', ?, 1, 1)").run(JSON.stringify({ name: 'Secret winter ad', format: 'google', countries: ['AE'], budget: 900, currency: 'AED' }));
const letter = sql.prepare("INSERT INTO enquiries (id, created, kind, payload, delivery, country) VALUES (?, ?, 'project-enquiry', ?, 'sent', 'AE')");
letter.run('p1', now - 1000, JSON.stringify({ name: 'Zubair Partnerman', message: 'Falconhouse wants to be your partner', source: PARTNER_SOURCE })); letter.run('m1', now - 2000, JSON.stringify({ name: 'Zubair Clientman', message: 'Falconhouse needs a film' }));
const heard = []; env.AI.run = async (model, { messages }) => { heard.push(messages.map(m => m.content).join('\n')); return { response: heard.length % 2 ? 'LOOK: Zubair Falconhouse' : 'Everything is on its way, and nothing is late today.\nPAGE: ads' }; };
const ask = async (as, question = 'What do we know about Zubair of Falconhouse?') => { heard.length = 0; const said = await packets(await call(as, 'agent/ask', { question, me: 'Alvin', page: 'home' })); return { said, end: said.find(e => e.t === 'end'), text: heard.join('\n') }; };
assert.equal(await status('Anonymous', 'agent/ask', { question: 'Hi' }), 401); assert.equal(await status('Expired', 'agent/ask', { question: 'Hi' }), 401);
const boss = await ask('Alvin'); assert(boss.end); assert.equal(boss.end.page, 'ads'); for (const word of ['Secret winter ad', 'Zubair Partnerman', 'Zubair Clientman', 'SIGN-INS', 'Alvin Jampazar, the owner, is signed in']) assert(boss.text.includes(word), word);
const mate = await ask('Team'); assert(mate.end, JSON.stringify(mate.said)); assert.equal(mate.end.page, undefined, 'It does not lead to a closed page');
assert(mate.text.includes('Zubair Clientman')); assert(mate.text.includes('Team, a member of the team, is signed in')); assert(mate.text.includes('cannot open Buffer Account 1, Paid ads, SEO Intelligence, AI agent, Settings, Partnerships, Cyber Intelligence, Buffer Account 2'));
for (const word of ['Secret winter ad', 'Partnerman', 'SIGN-INS', 'SOCIAL MEDIA:', 'PAID ADS:', 'SETTINGS:']) assert(!mate.text.includes(word), `A member must not hear: ${word}`);
assert.deepEqual(mate.said.filter(e => e.t === 'note'), [{ t: 'note', code: 'member', text: 'I speak with the voice of this device for now.' }]);
await call('Alvin', 'rights', { member: 'Team', page: 'ads', on: true }); const given = await ask('Team'); assert(given.text.includes('Secret winter ad')); assert.equal(given.end.page, 'ads'); await call('Alvin', 'rights', { member: 'Team', page: 'ads', on: false });
assert.equal(await status('Team', 'agent/ask', { question: 'Change the title', site: { path: '/', lang: 'en' } }), 403, 'Editing the website needs the page');

// The questions of the day: each member has a share, and some always stay for Alvin.
const used = key => Number(sql.prepare('SELECT count FROM analytics_limits WHERE key = ?').get(key)?.count || 0), day = `agent:${dayOf(now)}`, put = (key, count) => sql.prepare('INSERT INTO analytics_limits (key, count, expires) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET count = excluded.count').run(key, count, now + 1e8);
assert(used(`${day}:Team`) > 0 && used(`${day}:team`) === used(`${day}:Team`) && used(day) > used(`${day}:team`));
put(`${day}:Team`, QUESTIONS.each); let no = await call('Team', 'agent/ask', { question: 'One more' }); assert.equal(no.status, 429); assert.match((await no.json()).error, new RegExp(`asked me ${QUESTIONS.each} questions`));
put(`${day}:Team`, 1); put(`${day}:team`, QUESTIONS.team); put(day, QUESTIONS.team); no = await call('Team', 'agent/ask', { question: 'One more' }); assert.equal(no.status, 429); assert.match((await no.json()).error, /The team has asked/);
assert((await ask('Alvin')).end, 'The CEO still has questions when the team has none'); assert.equal((await (await call('Alvin', 'agent')).json()).left, QUESTIONS.all - QUESTIONS.team - 1);

// Whoever is over the share of recordings takes nothing from the others, and can still type.
const ear = `agent-ear:${dayOf(now)}`, noise = { sound: `UklGR${'A'.repeat(400)}` }; put(`${day}:team`, 1); put(day, 1); put(`${ear}:Team`, 40); put(ear, 7);
no = await call('Team', 'agent/ask', noise); assert.equal(no.status, 429); assert.match((await no.json()).error, /type your question/); assert.equal(used(ear), 7); assert((await ask('Team')).end);

// A deleted member leaves no page behind.
for (const page of Object.keys(DOORS)) await call('Alvin', 'rights', { member: 'Team', page, on: true }); assert.equal((await mayOpen(db, 'Team')).length, 4); await forgetTick(db, 'Team'); assert.deepEqual(await mayOpen(db, 'Team'), []);
console.log('PASS: the four pages open only for Alvin and whoever he gives them to, GitHub, keys, publishing and voice stay with him, the whole team may ask the agent and hears nothing closed, and each has a share of the day.');
