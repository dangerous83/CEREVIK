#!/usr/bin/env node
// Checks the sales handbook after the build: both languages, all links and samples, the prices, the PDFs, and that nothing of it is public.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { handbook, manifest } from '../src/handbook.mjs';
import { LABELS } from '../src/handbook/labels.mjs';
import { SITE, HANDBOOK_TEAM as TEAM, PRICES, LANDING_PRICES, money } from '../src/site.mjs';
import { plan } from './handbook-pdf.mjs';
import { ROOT } from './local-site.mjs';

const read = path => readFileSync(join(ROOT, path), 'utf8'), books = handbook(), en = books.en, tl = books.tl;
// The same words exist in both languages, and the numbers written as words are right.
const keys = (o, at = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? keys(v, `${at}${k}.`) : `${at}${k}`);
assert.deepEqual(keys(LABELS.tl).sort(), keys(LABELS.en).sort(), 'labels.mjs: both languages need the same words');
assert.equal(en.guide.length, 16, 'The labels say "Sixteen chapters"'); assert.equal(en.messages.length, 19, 'The labels say "Nineteen messages"');
for (const [k, v] of keys(LABELS.en).map(k => [k, k.split('.').reduce((o, x) => o[x], LABELS.en)])) { const other = k.split('.').reduce((o, x) => o[x], LABELS.tl), gaps = s => (s.match(/\{\w+\}/g) || []).sort(); assert.deepEqual(gaps(other), gaps(v), `labels.mjs, ${k}: the same {gaps} in both languages`); }

// Every address leads to a page of the website, and every # to a place on it.
let links = 0; const place = url => { links++; assert(url.startsWith(`${SITE.url}/`), url); const [path, id] = url.slice(SITE.url.length + 1).split('#'), file = [`${path}.html`, `${path}/index.html`].find(f => existsSync(join(ROOT, f))); assert(file, `There is no page ${url}`); if (id) assert(read(file).includes(`id="${id}"`), `There is no place #${id} on ${file}`); };
for (const x of [...en.services, ...en.guide]) for (const s of x.show) { place(s.url); assert(existsSync(join(ROOT, s.picture)), `No picture of ${s.url}: node tools/handbook-samples.mjs`); }
for (const s of en.services) { place(s.share); assert(existsSync(join(ROOT, s.picture)), s.picture); }

// Prices come from src/site.mjs only. A number written by hand would stay when the price changes.
const texts = ['services', 'guide'].flatMap(f => readdirSync(join(ROOT, 'src/handbook', f)).map(n => `src/handbook/${f}/${n}`)).concat('src/handbook/messages.txt', 'src/handbook/hints.txt');
for (const f of texts) { const t = read(f); assert(!/AED\s*\d/.test(t), `${f}: write $websites1 and not the number of a price`); assert(!/—/.test(t), `${f}: a long dash`); }
const real = new Set([...PRICES, ...LANDING_PRICES].flatMap(g => g.plans.flatMap(p => [p.aed, p.was?.[0]])).filter(Boolean).map(n => `AED ${money(n)}`));
for (const b of [en, tl]) for (const [m] of JSON.stringify([b.services, b.guide]).matchAll(/AED [\d,]*\d/g)) assert(real.has(m), `${b.lang}: ${m} is not a price of the website`);

// The people in chapter 2 are the people on the About page.
for (const b of [en, tl]) assert.deepEqual(b.guide.find(c => c.id === 'company').blocks.find(x => x.type === 'steps').items.map(x => x[0]), TEAM.map(p => p.name), 'Chapter 2: the team');

// What the panel gets is the text of today, and the PDFs say the same.
for (const b of [en, tl]) { const built = JSON.parse(read(`server/handbook/${b.lang}.json`)), bare = o => JSON.stringify(o).replace(/\?v=[0-9a-f]+/g, ''); assert.equal(bare(built), bare(b), `server/handbook/${b.lang}.json is old: node tools/build.mjs`); }
const list = manifest().list || {}, files = plan(); assert.equal(files.length, 38); const old = files.filter(f => list[f.file]?.hash !== f.hash || !existsSync(join(ROOT, 'server/handbook/pdf', f.file))).map(f => f.file);
assert.equal(old.length, 0, `These PDFs are old: ${old.join(', ')}\nnode tools/handbook-pdf.mjs && node tools/build.mjs`);

// Nothing of it may stand in a public file. The folder itself is closed in functions/_middleware.js.
const secret = [en.services[0].say, en.guide[8].text[0], en.messages[5].texts.en.text.slice(0, 60), tl.guide[2].text[0]];
for (const f of ['admin.html', 'sales.html', 'assets/js/sales.js', 'assets/js/sales.min.js', 'assets/js/admin-desk.js', 'assets/js/admin-handbook.js', 'assets/js/admin-handbook.min.js', 'assets/js/admin-pages.js', ...readdirSync(join(ROOT, 'search')).map(n => `search/${n}`)]) { const t = read(f); for (const s of secret) assert(!t.includes(s), `${f} shows a text of the handbook`); }
assert(/server/.test(read('functions/_middleware.js').match(/WORKSHOP\s*=\s*(.+)/)[1]), 'functions/_middleware.js must close /server');
assert(read('admin.html').includes('data-hb-lang') && read('server/analytics.mjs').includes('/api/admin/handbook'));
// The page of the sales team asks for its sign-in before it hands anything out.
{ const page = read('server/sales.mjs'); assert(/noindex/.test(read('sales.html')) && page.indexOf('if (!owner && !team)') > 0 && page.indexOf('if (!owner && !team)') < page.indexOf('return handbookFile')); }
console.log(`Handbook: ${en.services.length} services, ${en.guide.length} chapters, ${en.messages.length} messages in English and Tagalog, ${links} links, ${files.length} PDFs. All fine.`);
