#!/usr/bin/env node
// Run after the static build. These checks need no package installation or network.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const files=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(resolve(dir,e.name)):e.name.endsWith('.html')?[resolve(dir,e.name)]:[]);
const arabic=files(resolve(root,'ar'));assert.equal(arabic.length,29);
for(const file of arabic){
 const html=readFileSync(file,'utf8');const path=file.slice(root.length+1);const source=path.slice(3);const en=readFileSync(resolve(root,source),'utf8');
 assert(html.includes('<html lang="ar" dir="rtl"'),path);
 assert(/[\u0600-\u06ff]/.test(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]||''),`Arabic heading: ${path}`);
 for(const page of [html,en]){
  const links=[...page.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];assert.equal(links.length,3,path);assert.deepEqual(links.map(m=>m[1]),['en','ar','x-default']);
  assert(page.includes('https://www.cerevik.com/ar/'),path);assert(!page.includes('https://dangerous83.github.io/CEREVIK'),path);
  const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const org=graph.find(x=>x['@type']==='Organization');assert.equal(org.email,'info@cerevik.com');assert.equal(org.address.addressCountry,'PH');assert.deepEqual(org.contactPoint.map(x=>x.telephone),['+639678798809','+971561643886']);
  assert.equal(graph.find(x=>String(x['@id']).endsWith('#webpage')).inLanguage,page===html?'ar':'en');
 }
 for(const [,href]of html.matchAll(/href="([^"#]*)"/g)){
  if(!href || /^(https?:|mailto:|tel:|#|\/\/)/.test(href))continue;
  const target=decodeURIComponent(href.split(/[?#]/)[0]);if(!target)continue;
  assert(existsSync(resolve(dirname(file),target)),`${path}: missing ${target}`);
 }
 if(source==='services/ai-video.html')assert.equal((html.match(/data-private-film=/g)||[]).length,10);
 if(source==='services/photography.html')assert.equal((html.match(/data-photo-preview /g)||[]).length,101);
}
const sitemap=readFileSync(resolve(root,'sitemap.xml'),'utf8');assert.equal((sitemap.match(/<url>/g)||[]).length,58);assert(!/admin|realistic-ai|github.io/.test(sitemap));assert(sitemap.includes('xmlns:xhtml='));
assert(readFileSync(resolve(root,'robots.txt'),'utf8').includes('Sitemap: https://www.cerevik.com/sitemap.xml'));
console.log(`PASS: ${arabic.length} language pairs, canonical/hreflang reciprocity, contact schema, local links, media counts and sitemap.`);
