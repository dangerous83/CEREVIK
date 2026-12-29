#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {CATALOGUE} from '../server/catalogue.mjs';
import {landings} from '../src/pages/landing.mjs';
const read=p=>readFileSync(p,'utf8'), slug='platform-development';
assert.equal(landings.length,13);
assert.equal(CATALOGUE.filter(p=>p.kind==='landing').length,13);
assert(CATALOGUE.find(p=>p.path==='/'+slug)?.kind==='landing');
const d=landings.find(p=>p.path===slug+'.html');assert(d.landing.quote);assert(d.landing.plans.every(p=>!('aed' in p)));
for (const prefix of ['','ar/']) {
 const p=read(prefix+slug+'.html'); const graph=JSON.parse(p.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 assert(p.includes('data-ld-form="platform"')); assert(p.includes('data-source="Landing page: Digital platforms"'));
 assert.equal((p.match(/data-ld-pick data-en=/g)||[]).length,3); assert.equal((p.match(/data-ld-scene/g)||[]).length,3);
 assert(p.includes('name="message"'));assert(p.includes('name="consent"'));
 assert(!p.includes('data-ld-aed'));assert(!p.includes('data-ld-bar-price'));
 assert(graph.find(n=>n['@type']==='Service').hasOfferCatalog.itemListElement.every(o=>!('price' in o)));
 assert(read('sitemap.xml').includes('<loc>https://www.cerevik.com/'+prefix+slug+'</loc>'));
 for(const main of ['index.html','platforms.html']) for(const [,href] of read(prefix+main).matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
  const path = new URL(href,`https://www.cerevik.com/${prefix}${main}`).pathname.replace(/\.html$/,'');
  assert(!['/'+slug,'/ar/'+slug].includes(path),`Campaign link on ${prefix+main}`);
 }
}
for(const lang of ['en','ar']) for(const row of JSON.parse(read(`search/${lang}.json`)).rows) {
 const path = new URL(row[4], 'https://www.cerevik.com/').pathname.replace(/\.html$/,'');
 assert(!['/'+slug,'/ar/'+slug].includes(path),`Campaign result in ${lang} search`);
}
assert(read('admin.html').includes('data-landing="/'+slug+'"'));
assert(existsSync('assets/img/landing/shot-platform.webp'));assert(existsSync('assets/img/landing/shot-platform-phone.webp'));assert(existsSync('assets/img/og/platform-development.jpg'));
console.log('PASS: thirteen landing pages, bilingual custom-quote platform, admin catalogue, SEO, enquiry fields, and public navigation/search isolation.');
