#!/usr/bin/env node
// Run after the static build. These checks need no package installation or network.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const files=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(resolve(dir,e.name)):e.name.endsWith('.html')?[resolve(dir,e.name)]:[]);
const arabic=files(resolve(root,'ar'));// 61 pages in both languages. Every article of the Blog is one more page in English, and one more pair when it has an Arabic file.
const ARTICLES=readdirSync(resolve(root,'src/blog')),PAIRS=61+ARTICLES.filter(f=>f.endsWith('.ar.md')).length,ALL=122+ARTICLES.filter(f=>f.endsWith('.md')).length;assert.equal(arabic.length,PAIRS);
// Our links have no .html. This finds the file that answers for such an address.
const page=target=>[target,`${target}.html`,resolve(target,'index.html')].some(f=>existsSync(f)&&!readable(f));
const readable=f=>{try{readdirSync(f);return true;}catch{return false;}};
for(const file of arabic){
 const html=readFileSync(file,'utf8');const path=file.slice(root.length+1);const source=path.slice(3);const en=readFileSync(resolve(root,source),'utf8');
 assert(html.includes('<html lang="ar" dir="rtl"'),path);
 assert(/[\u0600-\u06ff]/.test(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]||''),`Arabic heading: ${path}`);
 for(const text of [html,en]){
  const links=[...text.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];assert.equal(links.length,3,path);assert.deepEqual(links.map(m=>m[1]),['en','ar','x-default']);
  assert(text.includes('https://www.cerevik.com/ar/'),path);assert(!text.includes('https://dangerous83.github.io/CEREVIK'),path);
  const graph=JSON.parse(text.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const org=graph.find(x=>x['@type']==='Organization');assert.equal(org.email,'info@cerevik.com');assert.equal(org.address.addressCountry,'PH');assert.deepEqual(org.contactPoint.map(x=>x.telephone),['+639678798809','+971561643886']);
  assert.equal(graph.find(x=>String(x['@id']).endsWith('#webpage')).inLanguage,text===html?'ar':'en');
 }
 for(const [,href]of html.matchAll(/href="([^"#]*)"/g)){
  if(!href || /^(https?:|mailto:|tel:|#|\/\/|\/media\/)/.test(href))continue;
  const target=decodeURIComponent(href.split(/[?#]/)[0]);if(!target)continue;
  assert(page(resolve(dirname(file),target)),`${path}: missing ${target}`);
 }
 if(source==='services/ai-video.html')assert.equal((html.match(/data-private-film=/g)||[]).length,16);
 if(source==='services/photography.html')assert.equal((html.match(/data-photo-preview /g)||[]).length,101);
}
// The longer texts of src/page-texts.mjs: every sentence has its Arabic, and each of these pages has enough to read in both languages.
for(const path of ['interactive-screens','platforms/brand-hub','platforms/insights','films'])for(const lang of ['','ar/']){
 const main=readFileSync(resolve(root,`${lang}${path}.html`),'utf8').match(/<main[\s\S]*<\/main>/)[0].replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g,' ');
 assert(main.replace(/<[^>]+>/g,' ').split(/\s+/).length>400,`${lang}${path}: fewer than 400 words`);
 const parts=[...main.matchAll(/<section class="section (?:is-dark )?(?:pt|faq-section is-tinted)">[\s\S]*?<\/section>/g)].map(m=>m[0]);assert(parts.length>=2,`${lang}${path}: the longer texts`);
 if(lang)for(const [,text] of parts.join('').matchAll(/>([^<>]*[A-Za-z][^<>]*)</g))assert(/[\u0600-\u06ff]/.test(text)||/^(FAQ|[\d\s]+)$/.test(text.trim()),`${path}: no Arabic for "${text.trim()}"`);
}
const sitemap=readFileSync(resolve(root,'sitemap.xml'),'utf8');assert.equal((sitemap.match(/<url>/g)||[]).length,ALL);assert(!/admin|realistic-ai|github.io/.test(sitemap));assert(sitemap.includes('xmlns:xhtml='));
assert(readFileSync(resolve(root,'robots.txt'),'utf8').includes('Sitemap: https://www.cerevik.com/sitemap.xml'));
// Every page in the sitemap: own address, one main title, no link with .html, no page address with a question mark, and no kind of data Google rejects.
const everyone=files(root).filter(f=>!/\/(\.git|assets|src|tools|server|functions|private|node_modules)\//.test(f)&&!/\/(404|admin|trends|sales)\.html$/.test(f));const titles=new Set(),texts=new Set();let films=0;
for(const file of everyone){
 const path=file.slice(root.length+1),html=readFileSync(file,'utf8'),address=`https://www.cerevik.com/${path.replace(/(^|\/)index\.html$/,'$1').replace(/\.html$/,'')}`;
 assert(html.includes(`<link rel="canonical" href="${address}">`),path);assert(sitemap.includes(`<loc>${address}</loc>`),path);assert.equal((html.match(/<h1\b/g)||[]).length,1,path);
 const title=html.match(/<title>([^<]*)/)[1],text=html.match(/<meta name="description" content="([^"]*)/)[1];assert(!titles.has(title)&&!texts.has(text),`double title or description: ${path}`);titles.add(title);texts.add(text);
 for(const [,href]of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g))if(!/^(https?:|mailto:|tel:)/.test(href)){if(/(^|\/)assets\//.test(href))continue;assert(!/\.html|\?/.test(href),`${path}: ${href}`);if(!href.startsWith('#')&&!href.startsWith('/media/'))assert(page(resolve(dirname(file),decodeURIComponent(href.split('#')[0]))),`${path}: ${href}`);}
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];assert(!JSON.stringify(graph).includes('SoftwareApplication'),path);
 for(const v of graph.filter(x=>x['@type']==='VideoObject')){films++;for(const k of ['name','description','thumbnailUrl','uploadDate','duration','contentUrl'])assert(v[k],`${path}: video ${k}`);assert(existsSync(resolve(root,v.thumbnailUrl.replace('https://www.cerevik.com/',''))),v.thumbnailUrl);assert(html.includes(`src="${v.contentUrl.replace('https://www.cerevik.com','')}"`),`${path}: the video is not on the page`);assert(path.startsWith('ar/')||sitemap.includes(`<video:content_loc>${v.contentUrl}</video:content_loc>`),v.contentUrl);}
 if(/^(ar\/)?guides\/(ai-video-production-cost|ai-film-brief)\.html$/.test(path)){assert(html.includes('hreflang="ar"'),path);
  if(path.startsWith('ar/'))for(const [,text]of html.match(/<article class="guide">[\s\S]*?<\/article>/)[0].replace(/<svg\b[\s\S]*?<\/svg>/g,'').matchAll(/>([^<>]*[A-Za-z]{2}[^<>]*)</g))assert(/[\u0600-\u06ff]/.test(text),`${path}: no Arabic for "${text.trim()}"`);}
}
assert.equal(everyone.length,ALL);assert.equal(films,32);
console.log(`PASS: ${arabic.length} language pairs, canonical/hreflang reciprocity, contact schema, local links, media counts and sitemap.`);
