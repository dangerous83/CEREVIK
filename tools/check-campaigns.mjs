// node tools/check-campaigns.mjs • Node 22+ • after the static build. An in-memory database, no live credentials, no HTTP calls, no email.
// The seven campaign pages (src/pages/campaigns): both languages, search data, forms, inbox, email rows, and the applications of partners that only the CEO sees.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fixture } from './check-ceo-agent.mjs';
import { onRequestPost } from '../functions/api/forms.js';
import { BRIEF, briefOf } from '../server/brief.mjs';
import { CATALOGUE } from '../server/catalogue.mjs';
import { TALK_FILMS } from '../src/talk-film.mjs';
import { PARTNER_SOURCE } from '../server/partners.mjs';
import { relayFor } from '../server/enquiries.mjs';
import { panelNow } from '../server/agent-knowledge.mjs';

const at = f => new URL(`../${f}`, import.meta.url), read = f => readFileSync(at(f), 'utf8'), HOME = 'https://www.cerevik.com';
const PAGES = { 'ai-real-estate-video': 'AI Real Estate Video', 'luxury-ai-commercials': 'Luxury AI Commercials', 'food-photography': 'Food Photography', 'corporate-ai-films': 'Corporate AI Films', 'white-label-creative-services': 'White Label Creative Services', 'ai-product-advertising': 'AI Product Advertising', 'business-partnership': 'Business Partnerships' };
const OLD = ['ai-video-film', 'website-design', 'logo-design', 'motion-design-video', 'interactive-screen-design', 'platform-development'];
const SHOTS = { 'ai-real-estate-video': 'estate', 'luxury-ai-commercials': 'luxury', 'food-photography': 'food', 'corporate-ai-films': 'corporate', 'white-label-creative-services': 'whitelabel', 'ai-product-advertising': 'product', 'business-partnership': 'partner' };
const get = (html, re) => (html.match(re) || [])[1] || '', all = (html, re) => [...html.matchAll(re)].map(m => m[1]);
const plain = html => html.replace(/<(script|style|svg|noscript)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const size = file => { const b = readFileSync(at(file)); if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)]; if (b.toString('latin1', 0, 4) === 'RIFF') { const kind = b.toString('latin1', 12, 16); return kind === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : kind === 'VP8L' ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + (b.readUInt32LE(21) >> 14 & 0x3fff)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; } for (let i = 2; i < b.length;) { if (b[i + 1] >= 0xC0 && b[i + 1] <= 0xC3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } return [0, 0]; };

// ── The pages ──
const wordsOf = f => { const w = {}; new Function('window', read(f))(w); return w.CEREVIK_AR; }, AR = wordsOf('assets/js/arabic-campaign.js'); assert(!wordsOf('assets/js/arabic-copy.js')['Name of your restaurant'] && AR['Name of your restaurant'] === undefined, 'What is only read, not said by a script, travels in no word file');
for (const m of read('functions/api/forms.js').matchAll(/error:'([^']+)'/g)) if (!/Invalid/.test(m[1])) assert(AR[m[1]], `The answer "${m[1]}" has its Arabic`);
for (const file of readdirSync(at('assets/js')).filter(f => /^campaign[^.]*\.js$/.test(f))) for (const m of read(`assets/js/${file}`).matchAll(/(?:say|refuse)\((['"])((?:(?!\1).)+)\1/g)) assert(AR[m[2].replace(/\\/g, '')], `${file}: "${m[2]}" has its Arabic`);
const sitemap = read('sitemap.xml'), shown = readdirSync(at('films')).filter(f => f.endsWith('.html')).map(f => read(`films/${f}`)).join('') + Object.values(TALK_FILMS).map(f => `${f.file}.mp4 `).join(''), titles = new Map(), texts = new Map(), forms = [];
for (const slug of [...OLD, ...Object.keys(PAGES)]) {
  assert(existsSync(at(`${slug}.html`)) && existsSync(at(`ar/${slug}.html`)), `${slug}: both languages are there`);
  assert(sitemap.includes(`<loc>${HOME}/${slug}</loc>`) && sitemap.includes(`<loc>${HOME}/ar/${slug}</loc>`), `${slug}: both languages are in the sitemap`);
  assert(CATALOGUE.some(p => p.kind === 'landing' && p.path === `/${slug}`), `${slug}: the panel and the website editor know the page`);
}
assert.equal(CATALOGUE.filter(p => p.kind === 'landing').length, 13);
for (const [slug, name] of Object.entries(PAGES)) for (const lang of ['en', 'ar']) {
  const file = `${lang === 'ar' ? 'ar/' : ''}${slug}.html`, html = read(file), url = `${HOME}/${lang === 'ar' ? 'ar/' : ''}${slug}`, other = `${HOME}/${lang === 'ar' ? '' : 'ar/'}${slug}`, words = plain(html.slice(html.indexOf('<body')));
  assert.equal(get(html, /<html[^>]*lang="(\w+)/), lang, file); if (lang === 'ar') assert.match(html, /<html[^>]*dir="rtl"/, file);
  const title = get(html, /<title>([^<]+)</), text = get(html, /<meta name="description" content="([^"]+)"/);
  assert(title && !titles.has(title), `${file}: a title of its own`); titles.set(title, file); assert(text.length > 90 && text.length < 175 && !texts.has(text), `${file}: a description of its own, not too long (${text.length})`); texts.set(text, file);
  assert.equal(all(html, /<h1[\s>]([\s\S]*?)<\/h1>/g).length, 1, `${file}: one main title`);
  const levels = all(html.replace(/<template[\s\S]*?<\/template>/g, ''), /<h([1-6])[\s>]/g).map(Number); levels.forEach((n, i) => assert(!i || n <= levels[i - 1] + 1, `${file}: no title level is left out (${levels.join('')})`));
  assert.equal(get(html, /<link rel="canonical" href="([^"]+)"/), url, file); for (const [l, u] of [['en', lang === 'en' ? url : other], ['ar', lang === 'ar' ? url : other], ['x-default', lang === 'en' ? url : other]]) assert(html.includes(`hreflang="${l}" href="${u}"`), `${file}: hreflang ${l}`);
  assert(!/noindex/.test(get(html, /<meta name="robots" content="([^"]+)"/)), file);
  // The picture people see when the link is shared.
  const og = get(html, /<meta property="og:image" content="https:\/\/www\.cerevik\.com\/([^"?]+)/); assert.equal(og, `assets/img/og/${slug}.jpg`, `${file}: its own share picture`); assert.deepEqual(size(og), [1200, 630], og); assert(html.includes('name="twitter:card" content="summary_large_image"'), file);
  // Every link, picture and script of the page is on our website, and every file is there.
  for (const src of all(html, /(?:src|href|data-src|poster|data-ld-film|data-large)="(\/(?!\/)[^"#?]+|(?:\.\.\/)*assets\/[^"#?]+)/g)) { const path = src.replace(/^(\.\.\/|\/)+/, ''); if (path.startsWith('media/')) assert(shown.includes(path.slice(6)), `${file}: ${src} is one of the films everybody may see`); else if (path) assert(existsSync(at(path)) || existsSync(at(`${path}.html`)) || existsSync(at(`${path}/index.html`)) || path === 'ar', `${file}: ${src} is there`); }
  for (const set of all(html, /srcset="([^"]+)"/g)) for (const part of set.split(',')) assert(existsSync(at(part.trim().split(/\s/)[0].replace(/^(\.\.\/|\/)+/, '').split('?')[0])), `${file}: ${part}`);
  for (const host of all(html, /<(?:script|iframe|img|source|video|link rel="(?:stylesheet|preload)")[^>]*?(?:src|href)="https?:\/\/([^/"]+)/g)) assert.equal(host, 'www.cerevik.com', `${file}: nothing is loaded from another company`);
  for (const img of all(html, /(<img [^>]*\ssrc=[^>]+>)/g)) { assert(/ alt="/.test(img), `${file}: ${img.slice(0, 120)} has a text`); assert(/ width="\d+"/.test(img) && / height="\d+"/.test(img), `${file}: ${img.slice(0, 120)} has a size`); }
  assert(!/data-private-film|api\/film|realistic-ai|assets\/private/.test(html), `${file}: no film from behind the password`);
  assert(!/AggregateRating|"Review"|streetAddress/.test(html), `${file}: no invented reviews or offices`); assert(!/\b(AED|USD|\$)\s?\d|\d\s?(AED|USD|درهم)/.test(words), `${file}: no invented price`); assert(!/"price"/.test(html), file);
  assert(!/lorem|TODO|undefined|\[object|NaN/.test(words), file); if (lang === 'en') assert(!/—/.test(words.replace(/— Dar Albahja Arabic menu/g, '')), `${file}: no long dashes`);
  if (lang === 'ar') assert(words.match(/[\u0600-\u06ff]/g).length > 2500, file);
  // WhatsApp, phones, email, and the form with its source.
  assert(html.includes('wa.me/971561643886') && html.includes('tel:+639678798809') && html.includes('mailto:info@cerevik.com'), `${file}: the ways to write to us`);
  assert(all(html, /href="(https:\/\/wa\.me\/[^"]+)"/g).every(u => /^https:\/\/wa\.me\/(971561643886|639678798809)$/.test(u)), `${file}: the words for WhatsApp join at the click, so no statistics read them`);
  const form = get(html, /(<form[^>]*data-ld-form[\s\S]*?<\/form>)/) || get(html, /(<form[\s\S]*?<\/form>)/); assert.equal(get(form, /data-source="([^"]+)"/), `Landing page: ${name}`, file); assert(get(form, /data-source="([^"]+)"/).length <= 60);
  assert(/name="email"[^>]*required|required[^>]*name="email"/.test(form) && /name="consent"/.test(form) && /name="website"/.test(form), `${file}: email, consent and the trap for robots`);
  const labels = all(form, /data-brief(?:-set)?="([^"]+)"/g); assert(labels.length >= 4, file); for (const l of labels) assert(BRIEF.has(l), `${file}: the server saves "${l}"`);
  for (const v of all(form, /<option value="([^"]*)"/g)) assert(!/[\u0600-\u06ff]/.test(v), `${file}: the studio reads the answers in English`);
  for (const id of all(form, /<label for="([^"]+)"/g)) assert(form.includes(`id="${id}"`), `${file}: the label ${id} has its field`);
  for (const m of html.matchAll(/data-(?:ask|end|done|en|line)="([^"]+)"/g)) { const t = m[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&'); assert(/[\u0600-\u06ff]/.test(t) || AR[t] || !/[a-z]{3}/.test(t), `${file}: "${t}" has its Arabic`); }
  if (lang === 'en') forms.push({ slug, source: `Landing page: ${name}`, what: get(form, /data-what="([^"]+)"/), labels });
  const graph = JSON.parse(get(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/))['@graph'], kinds = graph.map(x => [x['@type']].flat()[0]);
  for (const k of ['Organization', 'WebSite', 'WebPage', 'Service', 'BreadcrumbList', 'FAQPage']) assert(kinds.includes(k), `${file}: ${k}`);
  for (const q of graph.find(x => x['@type'] === 'FAQPage').mainEntity) assert(words.includes(q.name.replace(/\s+/g, ' ')), `${file}: the question "${q.name}" can be read on the page`);
}
for (const [slug, id] of Object.entries(SHOTS)) for (const [end, w, h] of [['', 960, 600], ['-phone', 260, 563]]) assert.deepEqual(size(`assets/img/landing/shot-${id}${end}.webp`), [w, h], `${slug}: the picture of the panel`);
// Not in the menu, on the home page or in the search of the website.
const home = read('index.html'), helper = readdirSync(at('assets/js')).filter(f => /search|assistant/.test(f)).map(f => read(`assets/js/${f}`)).join('');
for (const slug of Object.keys(PAGES)) { assert(!home.includes(`"/${slug}"`) && !home.includes(`"${slug}"`), slug); assert(!helper.includes(slug), `${slug}: not in the public search or assistant`); }
assert(read('admin.html').includes('CEREVIK') && !read('partnerships.html').includes(PARTNER_SOURCE), 'The page with our own partners stays as it was');
for (const f of readdirSync(at('assets/js')).filter(f => /^campaign/.test(f)).map(f => `assets/js/${f}`)) assert(!/(sk-|ghp_|re_|AKIA)[A-Za-z0-9]{16}|PRIVATE KEY/.test(read(f)), `${f}: no key`);

// ── A form on its way: the inbox, the email, and what is refused ──
const { db, env, call, sql } = await fixture(); const late = [];
const send = async (data, { ip = '203.0.113.9', origin = HOME, type = 'application/json' } = {}) => { const r = await onRequestPost({ env, waitUntil: p => late.push(p.catch(() => {})), request: Object.assign(new Request(`${HOME}/api/forms`, { method: 'POST', headers: { Origin: origin, 'Content-Type': type, 'CF-Connecting-IP': ip }, body: JSON.stringify(data) }), { cf: { country: 'AE' } }) }); return { status: r.status, ...await r.json() }; };
const real = globalThis.fetch; globalThis.fetch = async () => { throw new Error('No test may reach the network'); };
const ids = {};
for (const [i, f] of forms.entries()) {
  const brief = Object.fromEntries(f.labels.map(l => [l, `Test ${l}`])), id = randomUUID(); ids[f.slug] = id;
  const data = { type: 'project-enquiry', consent: true, requestId: id, name: 'Test Person', email: `test${i}@example.com`, phone: '+971 50 000 0000', company: 'Test Company', services: `${f.what}: Test plan`, message: 'A test that never leaves this computer.', source: f.source, ref: `CRV-261229-00000${i}`, page: `/${f.slug}`, brief: { ...brief, 'My own field': 'must not be saved', name: 'must not win' } };
  const answer = await send(data, { ip: `203.0.113.${20 + i}` }); assert.deepEqual([answer.status, answer.success, answer.reference, answer.delivery], [200, true, id, 'queued'], f.slug);
  const row = sql.prepare('SELECT * FROM enquiries WHERE id = ?').get(id), saved = JSON.parse(row.payload); assert.equal(saved.source, f.source); assert.deepEqual(saved.brief, brief, `${f.slug}: every answer is saved, nothing else`); assert.equal(row.country, 'AE'); assert.equal(row.delivery, 'queued', 'Saved is one thing, emailed another');
  // The same answers in the email, each with its own row. The name of the client cannot be overwritten.
  const mail = JSON.stringify((await relayFor(env, row))?.body || ''); for (const l of f.labels) assert(mail.includes(l) && mail.includes(`Test ${l}`), `${f.slug}: ${l} is in the email`); assert(mail.includes('Test Person') && !mail.includes('must not'), f.slug);
  // Pressing Send twice keeps one message.
  assert.equal((await send({ ...data, message: 'The same test, written once more.' }, { ip: `203.0.113.${20 + i}` })).success, true); assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM enquiries WHERE id = ?').get(id).n, 1); assert.match(JSON.parse(sql.prepare('SELECT payload FROM enquiries WHERE id = ?').get(id).payload).message, /once more/);
}
await Promise.all(late);
const good = { type: 'project-enquiry', consent: true, name: 'Test', email: 'a@example.com', services: 'Test', message: '' }, count = () => sql.prepare('SELECT COUNT(*) AS n FROM enquiries').get().n, before = count();
assert.equal((await send(good, { origin: 'https://example.com' })).status, 403); assert.equal((await send(good, { type: 'text/plain' })).status, 415);
for (const wrong of [{ email: 'nobody' }, { name: '' }, { consent: false }, { services: '' }, { requestId: 'x' }]) assert.equal((await send({ ...good, ...wrong }, { ip: '203.0.113.80' })).status, 400, JSON.stringify(wrong)); assert.equal(count(), before, 'What is refused is not saved');
const trap = randomUUID(); assert.equal((await send({ ...good, requestId: trap, website: 'https://spam.example' }, { ip: '203.0.113.81' })).success, true); assert.equal(sql.prepare('SELECT delivery FROM enquiries WHERE id = ?').get(trap).delivery, 'held', 'A robot is kept apart, without email');
let last; for (let i = 0; i < 6; i++) last = await send({ ...good, requestId: randomUUID() }, { ip: '203.0.113.82' }); assert.equal(last.status, 429, 'The sixth message in ten minutes has to wait');
for (const bad of [null, 'text', [], 7, {}, { Unknown: 'x' }, { City: '   ' }, { City: { a: 1 } }]) assert.equal(briefOf(bad), null); assert.equal(briefOf({ City: `a\u0000b${'x'.repeat(400)}` }).City.length, 300);

// ── The applications of partners: only the CEO ──
const inbox = async who => (await (await call(who, 'enquiries')).json()).enquiries.map(e => e.id), partner = ids['business-partnership'];
assert((await inbox('Alvin')).includes(partner)); const theirs = await inbox('Team'); assert(!theirs.includes(partner) && theirs.includes(ids['food-photography']), 'The team sees the six others, not the applications');
const list = await (await call('Alvin', 'partnerships')).json(); assert.deepEqual(list.applications.map(a => [a.id, a.state, a.brief['Partnership type']]), [[partner, 'new', 'Test Partnership type']]);
for (const [who, status] of [['Team', 403], ['Nobody', 401], ['Expired', 401]]) { assert.equal((await call(who, 'partnerships')).status, status, who); assert.equal((await call(who, 'partnerships', { id: partner, state: 'partner' })).status, status, who); }
assert.equal((await call('Alvin', 'partnerships', { id: partner, state: 'talking' }, 'https://example.com')).status, 403, 'Only from our own panel');
assert.equal((await call('Alvin', 'partnerships', { id: partner, state: 'talking' })).status, 200); assert.equal((await (await call('Alvin', 'partnerships')).json()).applications[0].state, 'talking');
assert.equal((await call('Alvin', 'partnerships', { id: partner, state: 'rich' })).status, 400); assert.equal((await call('Alvin', 'partnerships', { id: ids['food-photography'], state: 'talking' })).status, 404);
for (const action of ['trash', 'restore', 'retry', 'delete']) assert.notEqual((await call('Team', 'enquiry', { id: partner, action })).status, 200, `The team cannot ${action} an application`);
const copy = async who => await (await call(who, 'backup')).text(); assert((await copy('Alvin')).includes('Partnership type: Test')); assert(!(await copy('Team')).includes('Partnership type: Test')); assert((await copy('Team')).includes('Number of dishes: Test'), 'The copy as a file has the extra answers');
assert.equal((await call('Alvin', 'enquiry', { id: partner, action: 'trash' })).status, 200); assert.equal((await (await call('Alvin', 'partnerships')).json()).applications.length, 0);
assert(!JSON.stringify(await (await call('Team', 'enquiries?view=trash')).json()).includes(partner)); assert.equal((await call('Alvin', 'enquiry', { id: partner, action: 'restore' })).status, 200); assert.equal((await (await call('Alvin', 'partnerships')).json()).applications[0].state, 'talking', 'Back from Trash, as it was');
globalThis.fetch = real;
console.log(`PASS: ${Object.keys(PAGES).length} campaign pages in English and Arabic (${titles.size} titles), ${forms.length} forms into the inbox and the email, spam and limits, and partner applications for the CEO only.`);
