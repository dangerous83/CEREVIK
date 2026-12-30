// node tools/check-instagram-wall.mjs • Node 22+ • an in-memory database, no live credentials and no HTTP calls.
// "Your Instagram" in Social media: what the profile shows, from where each file comes, and that nothing else can be fetched through it.
import assert from 'node:assert/strict';
import { fixture } from './check-ceo-agent.mjs';
import { setMeta } from '../server/mail.mjs';

const { db, sql, call } = await fixture(), now = Date.now(), HOUR = 3600000, CDN = 'https://scontent.cdninstagram.com/', key = 'k'.repeat(30);
const film = (id, more = {}) => ({ id, text: `Words of ${id}\nsecond line`, status: 'sent', sentAt: new Date(now - HOUR).toISOString(), externalLink: `https://www.instagram.com/reel/${id}/`, schedulingType: 'automatic', assets: [{ source: `${CDN}${id}.mp4`, thumbnail: `${CDN}${id}.jpg`, mimeType: 'video/mp4' }], metadata: { type: 'reel' }, ...more });
const picture = (name, host = CDN) => ({ source: `${host}${name}.jpg`, thumbnail: `${host}${name}-small.jpg`, mimeType: 'image/jpeg' });
let nodes = [film('copied'), film('buffer'), film('nofile', { assets: [{ source: null, thumbnail: `${CDN}nofile.jpg`, mimeType: 'video/mp4' }] }), film('evil', { assets: [{ source: 'https://example.com/x.mp4', thumbnail: 'https://example.com/x.jpg', mimeType: 'video/mp4' }] }),
  film('aset', { assets: [picture('one'), picture('two')], metadata: { type: 'post' } }), film('astory', { metadata: { type: 'story' } }), film('remind', { schedulingType: 'notification', notificationStatus: 'sent' }), film('byhand', { schedulingType: 'notification', notificationStatus: 'markedAsPublished' }),
  film('6b2d91fc799bc4be8f3ff3cb'), film('waits', { status: 'scheduled', dueAt: new Date(now + HOUR).toISOString(), sentAt: null })], asked = 0, down = false; const got = [];
globalThis.fetch = async (to, options = {}) => {
  const url = new URL(to);
  if (url.hostname === 'api.buffer.com') { asked++; if (down) throw new Error('down'); return Response.json({ data: { posts: { edges: nodes.map(node => ({ node })) } } }); }
  got.push([url.href, options.headers?.Range || '']); assert.equal(url.hostname, 'scontent.cdninstagram.com', 'only the servers of Buffer and Instagram');
  if (url.pathname.endsWith('.jpg')) return new Response('picture', { headers: { 'Content-Type': 'image/jpeg' } });
  if (url.pathname === '/byhand.mp4') return new Response('<html>', { headers: { 'Content-Type': 'text/html' } });
  return new Response('01234', { status: 206, headers: { 'Content-Type': 'video/mp4', 'Content-Range': 'bytes 0-4/50', 'Content-Length': '5', 'Set-Cookie': 'x=1' } });
};
await setMeta(db, 'social:account', JSON.stringify({ key, organization: 'o', owner: 'x', channels: [{ id: 'ig', service: 'instagram', name: 'cerevik.art', problem: '' }], seen: now, broken: '' }));
await setMeta(db, 'blog:posts', JSON.stringify({ form: 2, seen: now, posts: [{ id: 'copied', text: '', at: 1, link: '', files: [{ type: 'jpg', src: '', done: 5, tries: 1 }, { type: 'mp4', src: '', done: 5, tries: 1 }] }, { id: 'nofile', text: '', at: 1, link: '', files: [{ type: 'jpg', src: '', done: 5, tries: 1 }, { type: 'mp4', src: '', done: 0, tries: 3 }] }] }));
const wall = async (way = '1') => (await call('Alvin', `social?wall=${way}`)).json(), get = path => call('Alvin', path.replace('/api/admin/', ''));

// What the profile does not show stays away: stories, reminders nobody posted, posts taken off.
let said = await wall(); const of = id => said.posts.find(p => p.id === id);
assert.deepEqual(said.posts.map(p => p.id), ['copied', 'buffer', 'nofile', 'evil', 'aset', 'byhand', 'waits']);
assert.deepEqual([...said.gone].sort(), ['6b2d91fc799bc4be8f3ff3cb', 'astory', 'remind']);
// Our own copy first, then through this website. A video without a file says so, and the panel shows Instagram's player.
assert.deepEqual(of('copied').files, [{ video: true, pic: '/media/blog/copied-0.jpg', src: '/media/blog/copied-1.mp4' }]);
assert.deepEqual(of('buffer').files, [{ video: true, pic: '/api/admin/social?pic=buffer&n=0', src: '/api/admin/social?film=buffer&n=0' }]);
assert.deepEqual(of('nofile').files, [{ video: true, pic: '/media/blog/nofile-0.jpg', src: '' }]);
assert.equal(of('aset').many, true); assert.equal(of('aset').files[1].src, '/api/admin/social?pic=aset&n=1'); assert.equal(of('copied').text, 'Words of copied\nsecond line'); assert.equal(of('waits').out, false);
assert(!JSON.stringify(said).includes('cdninstagram') && !JSON.stringify(said).includes(key), 'no foreign address and no key reaches the browser');
// The files: parts are handed on, foreign headers are not, and nothing but the servers of Buffer and Instagram is asked.
const part = await get(of('buffer').files[0].src); assert.equal(part.status, 206); assert.equal(part.headers.get('Content-Type'), 'video/mp4'); assert.equal(part.headers.get('Content-Range'), 'bytes 0-4/50'); assert.equal(part.headers.get('Set-Cookie'), null);
assert.equal((await get('/api/admin/social?pic=aset&n=1')).status, 200); assert.equal(got.at(-1)[0], `${CDN}two.jpg`);
const before = got.length; for (const path of ['film=evil&n=0', 'pic=evil&n=0', 'film=nofile&n=0', 'film=aset&n=0', 'film=nobody&n=0', 'film=buffer&n=7', 'film=buffer&n=x']) { const r = await get(`/api/admin/social?${path}`); if (path !== 'film=buffer&n=x') assert.equal(r.status, 400, path); }
assert.equal(got.length, before + 1); assert.equal((await get('/api/admin/social?film=byhand&n=0')).status, 400, 'a page is not a video');
assert.equal((await call('Nobody', 'social?wall=1')).status, 401); assert.equal((await call('Nobody', 'social?film=buffer&n=0')).status, 401);
// Buffer is asked once, again when a post has just gone out, and when it does not answer the last list stays.
await wall(); await wall('new'); assert.equal(asked, 1);
const aged = JSON.parse(sql.prepare("SELECT value FROM analytics_meta WHERE key = 'social:wall'").get().value); await setMeta(db, 'social:wall', JSON.stringify({ ...aged, seen: now - 10 * 60000 })); await wall(); assert.equal(asked, 1);
sql.prepare("INSERT INTO social_posts (id, created, updated, state, published) VALUES ('p', 1, 1, 'published', ?)").run(now - 5 * 60000); nodes = [film('newest'), ...nodes]; said = await wall(); assert.equal(asked, 2); assert.equal(said.posts[0].id, 'newest');
down = true; await setMeta(db, 'social:wall', JSON.stringify({ ...aged, seen: now - 5 * HOUR })); said = await wall(); assert.match(said.problem, /did not answer/); assert.equal(said.posts.length, 7);
// A list kept from before this form is read again.
down = false; await setMeta(db, 'social:wall', JSON.stringify({ channel: 'ig', seen: now, posts: [{ id: 'copied', text: 'old', out: true, at: 1, link: '', pic: 'x' }] })); said = await wall(); assert.equal(said.posts.length, 8);
console.log('Passed: what the wall shows, its files, the limits on what is fetched, and when Buffer is asked.');
