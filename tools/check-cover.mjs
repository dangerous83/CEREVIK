// node tools/check-cover.mjs • Node 22+ • an in-memory database, no live credentials and no HTTP calls.
// The cover of a video post: which file and which moment Buffer gets for each place, and that nothing is sent twice.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture } from './check-ceo-agent.mjs';
import { setMeta } from '../server/mail.mjs';
import { socialCare } from '../server/social.mjs';

const { db, sql, env, call } = await fixture(), now = Date.now(), DAY = 86400000, id = n => `${String(n).repeat(8)}-aaaa-4aaa-8aaa-${String(n).repeat(12)}`;
const [FILM, PIC, MADE, OLD, SHOT] = [1, 2, 3, 4, 5].map(id), told = [], sent = []; let took = null, waiting = new Map(), gone = [];
for (const [file, type] of [[FILM, 'video'], [PIC, 'image'], [MADE, 'video'], [OLD, 'video'], [SHOT, 'image']]) sql.prepare('INSERT INTO social_media (id, created, type, size) VALUES (?, ?, ?, ?)').run(file, now, type, 5);
env.FILM_BUCKET = { get: async key => ({ body: key, size: 5 }), delete: async key => { gone.push(key); } };
globalThis.fetch = async (to, options = {}) => {
  const url = new URL(to); if (url.hostname === 'uploads.buffer.com') { sent.push(options.body); return Response.json({ id: `asset of ${options.body.slice(7, 8)}` }); }
  assert.equal(url.hostname, 'api.buffer.com'); const { query, variables: v } = JSON.parse(options.body);
  if (/createPost|editPost/.test(query)) { told.push({ query, ...v.input }); const name = v.input.id || `post${told.length}`, at = v.input.assets[0]?.video?.metadata?.thumbnailOffset; const node = { id: name, status: 'scheduled', dueAt: v.input.dueAt, schedulingType: 'automatic', assets: [{ video: { thumbnailOffset: took ?? at ?? null } }] }; waiting.set(name, node); return Response.json({ data: { x: { __typename: 'PostActionSuccess', post: node } } }); }
  return Response.json({ data: Object.fromEntries(Object.entries(v).map(([k, name]) => [k === 'id' ? 'post' : k, waiting.get(name)])) });
};
await setMeta(db, 'social:account', JSON.stringify({ key: 'k'.repeat(30), organization: 'o', owner: 'x', channels: ['instagram', 'facebook', 'tiktok'].map(service => ({ id: service, service, name: service, problem: '' })), seen: now, broken: '' }));
const film = more => ({ id: FILM, ratio: .5625, seconds: 8, ...more }), save = async (media, to, more = {}) => (await call('Alvin', 'social', { action: 'save', as: 'schedule', due: now + DAY, hook: 'A film', to: to.map(t => ({ channel: t.split(':')[0], type: t.split(':')[1] || 'post' })), media: [media].flat(), ...more })).json();
const last = n => told.slice(-n).map(t => t.assets), saved = post => JSON.parse(sql.prepare('SELECT media FROM social_posts WHERE id = ?').get(post).media);

// A frame: the moment goes to Instagram and TikTok. Facebook cannot take one and gets the plain video.
let r = await save(film({ at: 4200.4 }), ['instagram', 'facebook', 'tiktok']); assert(r.ok && r.sure, JSON.stringify(r)); assert.deepEqual(r.bad, []);
const plain = { video: { id: 'asset of 1' } }, made = { video: { id: 'asset of 3' } }, at = (n, ms) => ({ video: { id: `asset of ${n}`, metadata: { thumbnailOffset: ms } } });
assert.deepEqual(last(3), [[at(1, 4200)], [plain], [at(1, 4200)]]); assert.equal(sent.length, 1, 'one file is sent once');
assert.deepEqual(told.map(t => /thumbnailOffset/.test(t.query)), [true, false, true], 'Buffer is asked for the moment only where there is one'); assert(told.every(t => t.schedulingType === 'automatic'));
// The very first frame is a choice too, and no choice says nothing.
await save(film({ at: 0 }), ['instagram:reel']); assert.deepEqual(last(1), [[at(1, 0)]]); await save(film(), ['instagram']); assert.deepEqual(last(1), [[plain]]);
for (const wrong of [-5, 'x', 1e12, null]) { await save(film({ at: wrong }), ['instagram']); assert.deepEqual(last(1), [[plain]], `${wrong} is no moment`); }
// A story and a post with several files have no cover here.
await save(film({ at: 3000 }), ['instagram:story']); assert.deepEqual(last(1), [[plain]]); await save([film({ at: 3000, ratio: .8 }), { id: SHOT, ratio: .8 }], ['instagram']); assert.deepEqual(last(1), [[plain, { image: { id: 'asset of 5' } }]]);

// An own picture: every place gets the video that holds it on its first frame. Instagram and TikTok are told to take that frame.
const own = { pic: PIC, x: .2, y: .7, z: 1.5, fit: false, film: MADE, at: 0, made: 'recipe' }; sent.length = 0;
r = await save(film({ at: 1000, cover: own }), ['instagram', 'facebook', 'tiktok']); assert(r.ok); assert.deepEqual(last(3), [[at(3, 0)], [made], [at(3, 0)]]); assert.deepEqual(sent, [`social/${MADE}.mp4`]); assert.deepEqual(saved(r.id)[0].cover, own); assert.equal(saved(r.id)[0].at, 1000);
// A story shows no cover, so it gets the video as it is. A change sends nothing again, and leads the same post in Buffer to the new cover.
r = await save(film({ cover: own }), ['instagram:story', 'facebook']); assert.deepEqual(last(2), [[plain], [made]]); r = await save(film({ cover: own }), ['instagram']);
const post = told.length, name = [...waiting.keys()].at(-1); sent.length = 0; r = await save(film({ cover: own }), ['instagram'], { id: r.id, hook: 'Other words' }); assert(r.ok); assert.deepEqual(sent, []); assert.equal(told.at(-1).id, name); assert.equal(told.length, post + 1);
r = await save(film({ at: 2500 }), ['instagram'], { id: r.id }); assert.deepEqual(last(1), [[at(1, 2500)]]); assert.deepEqual(sent, [`social/${FILM}.mp4`]); assert.equal(saved(r.id)[0].cover, undefined);
// A draft may wait for its video. Planning may not, unless it is only for a story. A video of the old kind, with the cover at its end, counts as none.
const bare = { pic: PIC, x: .5, y: .5, z: 1, fit: true }, before = told.length; r = await save(film({ cover: bare }), ['instagram'], { as: 'draft' }); assert(r.ok); assert.deepEqual(saved(r.id)[0].cover, bare);
r = await save(film({ cover: bare }), ['instagram']); assert.match(r.error, /not in the video yet/); assert.equal(told.length, before); assert.match((await save(film({ cover: bare }), ['facebook'])).error, /not in the video yet/); assert.match((await save(film({ cover: { ...own, at: 8100 } }), ['instagram'])).error, /not in the video yet/); r = await save(film({ cover: bare }), ['facebook:story']); assert(r.ok); assert.deepEqual(last(1), [[plain]]);
// The square was dragged. The place is kept, and a frame that was moved goes into the video like a picture, without one of its own.
r = await save(film({ cover: { ...own, sx: .5, sy: 1 } }), ['instagram']); assert(r.ok); assert.deepEqual(saved(r.id)[0].cover, { ...own, sx: .5, sy: 1 });
const slid = { pic: '', sx: .5, sy: .2, film: MADE, at: 0, made: 'frame' }; r = await save(film({ at: 4200, cover: slid }), ['instagram', 'facebook']); assert(r.ok, r.error); assert.deepEqual(last(2), [[at(3, 0)], [made]]); assert.deepEqual(saved(r.id)[0].cover, { ...slid, x: .5, y: .5, z: 1, fit: false }); assert.equal(saved(r.id)[0].at, 4200);
assert.match((await save(film({ at: 4200, cover: { pic: '', sx: .5, sy: .2 } }), ['instagram'])).error, /not in the video yet/); r = await save(film({ at: 4200, cover: { pic: '', sx: -4, sy: 'x' } }), ['instagram'], { as: 'draft' }); assert.equal(saved(r.id)[0].cover.sx, 0); assert.equal(saved(r.id)[0].cover.sy, .5);
// Foreign or mixed-up files are refused, and a video that is a picture is no video.
for (const cover of [{ ...own, pic: 'x' }, { ...own, pic: undefined }, { ...own, pic: FILM }, { ...own, pic: id(9) }, 'x']) assert.match((await save(film({ cover }), ['instagram'])).error, /missing/); assert.match((await save(film({ cover: { ...own, film: SHOT } }), ['instagram'])).error, /not in the video yet/);
// When Buffer takes another moment, it is said. The post stays planned.
took = 77; r = await save(film({ at: 4200 }), ['instagram']); assert(r.ok); assert.match(r.bad.join(), /another moment/); took = null;

// The files of a cover stay as long as the post waits. What nobody needs goes.
gone = []; sql.exec(`UPDATE social_media SET created = ${now - 3 * DAY}`); await socialCare(env, db, now); assert.deepEqual(gone, [`social/${OLD}.mp4`]);
// The page offers it, and its writer lies on this website, with the licence it asks for.
const page = readFileSync(new URL('../admin.html', import.meta.url), 'utf8'), writer = /data-cover-film="(assets\/js\/cover-film\.min\.js)\?v=[a-f0-9]+"/.exec(page); assert(writer); assert.match(readFileSync(new URL(`../${writer[1]}`, import.meta.url), 'utf8').slice(0, 400), /Mediabunny [\d.]+.*Mozilla Public License 2\.0/);
console.log('PASS: a chosen frame or an own picture stands on the first frame of the video in every place, a story gets the plain video, and nothing is sent twice.');
