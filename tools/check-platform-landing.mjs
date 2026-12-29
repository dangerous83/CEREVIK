#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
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
// The one way to the landing pages is the row on the service pages, in the same language. Each of the thirteen is there, the menu, the foot and all other pages name none.
const names=landings.map(p=>p.path.replace('.html','')), service=p=>/^(ar\/)?services\/[^/]+\.html$/.test(p), all=(dir='')=>readdirSync(dir||'.',{withFileTypes:true}).flatMap(e=>e.isDirectory()?['.git','assets','src','tools','server','functions','private','node_modules','docs'].includes(e.name)?[]:all(dir+e.name+'/'):e.name.endsWith('.html')?[dir+e.name]:[]);
const reached={'':new Set(),'ar/':new Set()};
for(const file of all()) { if(/^(admin|trends|sales)\.html$/.test(file)||names.includes(file.replace(/^ar\//,'').replace('.html',''))) continue;
 const prefix=file.startsWith('ar/')?'ar/':'', html=read(file), row=html.match(/Need something specific\?|هل تبحث عن شيء محدد؟/)?html.match(/<p class="fp-links">[\s\S]*?<\/p>/g).find(x=>names.some(n=>x.includes(n+'"')))||'':'', links=t=>[...t.matchAll(/<a\b[^>]*?href="([^"]+)"/g)].map(m=>new URL(m[1],`https://www.cerevik.com/${file}`)).filter(u=>u.host==='www.cerevik.com').map(u=>u.pathname.slice(1).replace(/\.html$/,'')).filter(p=>names.includes(p.replace(/^ar\//,'')));
 const every=links(html), inRow=links(row); assert.deepEqual(every,inRow,`${file}: a landing page is named outside the row`);
 if(inRow.length) assert(service(file)&&inRow.length<=4,`${file}: the row belongs on a service page and stays small`);
 for(const p of inRow) { assert(p.startsWith(prefix)&&(prefix||!p.startsWith('ar/')),`${file}: ${p} is in the other language`); reached[prefix].add(p.replace(/^ar\//,'')); }
}
for(const prefix of ['','ar/']) assert.deepEqual([...reached[prefix]].sort(),[...names].sort(),`${prefix}: every landing page has a link`);
assert(read('admin.html').includes('data-landing="/'+slug+'"'));
assert(existsSync('assets/img/landing/shot-platform.webp'));assert(existsSync('assets/img/landing/shot-platform-phone.webp'));assert(existsSync('assets/img/og/platform-development.jpg'));
console.log('PASS: thirteen landing pages, bilingual custom-quote platform, admin catalogue, SEO, enquiry fields, and public navigation/search isolation, one row on the service pages.');
