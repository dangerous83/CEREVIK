#!/usr/bin/env node
// Run after the static build. Checks the structured data (schema.org) of every page. Needs no package and no network.
//   node tools/check-schema.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), HOME = 'https://www.cerevik.com';
const SKIP = new Set(['.git', 'assets', 'src', 'tools', 'server', 'functions', 'private', 'node_modules', 'docs']);
const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? SKIP.has(e.name) ? [] : files(resolve(dir, e.name)) : e.name.endsWith('.html') ? [resolve(dir, e.name)] : []);
const HIDDEN = /^(404|admin|trends|sales)\.html$/;
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
const plain = html => html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&(#39|\w+);/g, (m, k) => NAMED[k] ?? m).replace(/\s+/g, ' ').trim();
const squash = t => plain(String(t)).replace(/\s/g, '');

// What Google asks for, by kind.
const NEEDS = {
  Organization: ['name'], WebSite: ['name', 'url'], WebPage: ['name', 'url'], BreadcrumbList: ['itemListElement'], ItemList: ['itemListElement', 'name'], Service: ['name', 'provider', 'description', 'areaServed'],
  FAQPage: ['mainEntity'], Article: ['headline', 'image', 'author', 'publisher'], VideoObject: ['name', 'description', 'thumbnailUrl', 'uploadDate', 'duration', 'contentUrl'], Person: ['name', 'jobTitle', 'worksFor', 'image']
};
const pages = files(root).map(file => {
  const path = relative(root, file), html = readFileSync(file, 'utf8'), blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 1, `${path}: one block of schema`);
  const data = JSON.parse(blocks[0][1]);
  assert.equal(data['@context'], 'https://schema.org', path);
  return { path, html, graph: data['@graph'] };
});
const known = new Set(pages.flatMap(p => p.graph.map(n => n['@id'])).filter(Boolean)), count = {};
const walk = (node, see) => { if (Array.isArray(node)) node.forEach(n => walk(n, see)); else if (node && typeof node === 'object') { see(node); Object.values(node).forEach(n => walk(n, see)); } };

for (const { path, html, graph } of pages) {
  const body = squash(html.match(/<body[\s\S]*<\/body>/)[0]), raw = JSON.stringify(graph), one = type => graph.filter(n => n['@type'] === type);
  assert(!/undefined|\[object|LAST-CHANGE|github/i.test(raw), `${path}: broken text or a workshop address in the schema`);
  const own = new Set(); for (const n of graph) if (n['@id']) { assert(!own.has(n['@id']), `${path}: ${n['@id']} twice`); own.add(n['@id']); }
  walk(graph, n => {
    // A bare reference must lead to something that is described.
    if (n['@id'] && Object.keys(n).length === 1) assert(known.has(n['@id']), `${path}: nothing behind ${n['@id']}`);
    for (const [k, v] of Object.entries(n)) assert(v !== '' && v !== null && !(Array.isArray(v) && !v.length), `${path}: empty ${k} in ${n['@type']}`);
    if (n['@type'] === 'Offer' && 'price' in n) assert(n.price > 0 && n.priceCurrency, `${path}: price of ${n.name}`);
    for (const k of ['image', 'thumbnailUrl', 'logo']) if (typeof n[k] === 'string' && n[k].startsWith(HOME)) assert(existsSync(resolve(root, n[k].slice(HOME.length + 1).split('?')[0])), `${path}: no picture ${n[k]}`);
  });
  for (const n of graph) {
    count[n['@type']] = (count[n['@type']] || 0) + 1;
    for (const k of NEEDS[n['@type']] || []) assert(n[k], `${path}: ${n['@type']} without ${k}`);
  }
  assert.equal(one('Organization').length, 1, path); assert.equal(one('WebSite').length, 1, path);
  if (HIDDEN.test(path)) continue;
  const page = graph.find(n => String(n['@id']).endsWith('#webpage')), canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  assert.equal(page.url, canonical, path); assert.match(page.dateModified, /^\d{4}-\d\d-\d\d$/, path);
  // Questions, prices and people are only allowed in the schema when a visitor can read them on the page.
  for (const f of one('FAQPage')) for (const q of f.mainEntity) { assert(body.includes(squash(q.name)), `${path}: question not on the page: ${q.name}`); assert(body.includes(squash(q.acceptedAnswer.text)), `${path}: answer not on the page: ${q.name}`); }
  for (const p of one('Person')) assert(body.includes(squash(p.name)), `${path}: ${p.name}`);
  if (/(^|\/)pricing\.html$/.test(path)) for (const s of one('Service')) for (const o of s.offers) assert(body.includes(o.price.toLocaleString('en-US')), `${path}: ${o.price}`);
  // The trail says the same as the one at the top of the page.
  const trail = one('BreadcrumbList')[0].itemListElement, seen = html.match(/<nav class="crumbs"[\s\S]*?<\/nav>/);
  if (seen) assert.deepEqual(trail.map(x => x.name), [...seen[0].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => plain(m[1])), path);
  trail.forEach((x, i) => { assert.equal(x.position, i + 1, path); assert(pages.some(p => p.html.includes(`rel="canonical" href="${x.item}"`)), `${path}: ${x.item}`); });
  if (path.startsWith('ar/') && !seen) assert(trail.every(x => /[؀-ۿ]/.test(x.name)), `${path}: English in the Arabic trail: ${trail.map(x => x.name)}`);
}
// No page of the website leads to the workshop on GitHub.
for (const { path, html } of pages) assert(!/github/i.test(html), `${path}: a GitHub address`);
const demos = new Set(pages.flatMap(p => [...p.html.matchAll(/href="https:\/\/www\.cerevik\.com(\/go\/[^"]+)"/g)].map(m => m[1]))), ways = readFileSync(resolve(root, '_redirects'), 'utf8');
for (const d of demos) assert(ways.includes(`\n${d} https://`), `_redirects has no line for ${d}`);
assert(readFileSync(resolve(root, 'robots.txt'), 'utf8').includes('Disallow: /go/'));
console.log(`PASS: schema of ${pages.length} pages. ${Object.entries(count).map(([k, n]) => `${n} ${k}`).join(', ')}. No GitHub address on any page.`);
