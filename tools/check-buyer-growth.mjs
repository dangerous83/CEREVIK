#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {BUYER_GUIDES} from '../src/buyer-guide-data.mjs';
import {translate} from '../src/i18n.mjs';
const read = p=>readFileSync(p,'utf8');
const admin = read('admin.html'), js=read('assets/js/admin.js'), sitemap=read('sitemap.xml');
assert.equal((admin.match(/data-campaign-link>/g)||[]).length,13);
assert.equal((admin.match(/data-campaign-url readonly/g)||[]).length,13);
for(const guide of BUYER_GUIDES) {
 for(const lang of ['en','ar']) {
   const pre=lang==='ar'?'ar/':'', path=`${pre}guides/${guide.slug}`, html=read(path+'.html');
   const url='https://www.cerevik.com/'+path;
   assert(html.includes(`<link rel="canonical" href="${url}">`));
   assert(sitemap.includes(`<loc>${url}</loc>`));
   const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
   const a=graph.find(x=>x['@type']==='Article');
   assert.equal(a.inLanguage,lang);assert.equal(a.headline,lang==='ar'?translate(guide.headline):guide.headline);assert.equal(a.url,url);
   assert(graph.find(x=>x['@type']==='BreadcrumbList').itemListElement.some(x=>x.item.endsWith('/'+guide.parent[1].replace('.html',''))));
   assert(html.includes(`contact#interest=${guide.interest}`));
   if(lang==='ar') for(const s of guide.sections) {assert(html.includes(translate(s.title)));if(s.paragraph) assert(html.includes(translate(s.paragraph)));for(const [title,body] of s.items||[]) {assert(html.includes(translate(title)));assert(html.includes(translate(body)));}}
 }
}
for(const pre of ['','ar/']) {
 assert(read(pre+'partnerships.html').includes('id="company-profile"'));
 assert(read(pre+'platforms.html').includes('guides/platform-development-cost-uae'));
 assert(read(pre+'services/web-ui-ux-design.html').includes('guides/corporate-website-design-dubai'));
 assert(read(pre+'services/ai-video-dubai.html').includes('guides/ai-advertising-for-uae-businesses'));
}
const builder = js.slice(js.indexOf("  $$('[data-campaign-link]')"),js.indexOf('  function renderAccess()'));
const all = [...admin.matchAll(/data-landing="(\/[\w-]+)"/g)].map(m=>m[1]);
assert.equal(all.length,13);
for(const path of all) {
 const listeners = new Map(), control = v=>({value:v,addEventListener(type,fn){listeners.set(this,fn);},focus(){},select(){}}), channel=control('linkedin'), lang=control('en'), url=control(''), button=control(''), word={textContent:'Copy tracked link'}, status={textContent:''};
 const card={}, box={closest:()=>card}, base={dataset:{landingCopy:'https://www.cerevik.com'+path}}, writes=[];
 const ctx={URL,URLSearchParams,CAMPAIGN_CHANNELS:{linkedin:'LinkedIn',instagram:'Instagram',facebook:'Facebook',tiktok:'TikTok'},$$:()=>[box],$:(s)=>({'[data-landing-copy]':base,'[data-campaign-channel]':channel,'[data-campaign-language]':lang,'[data-campaign-url]':url,'[data-campaign-copy]':button,'span':word,'[data-landing-say]':status}[s]),navigator:{clipboard:{writeText:async v=>writes.push(v)}},clearTimeout(){},setTimeout(){}};
 runInNewContext(builder,ctx);
 for(const ch of ['linkedin','instagram','facebook','tiktok']){channel.value=ch;listeners.get(channel)();for(const l of ['en','ar']){lang.value=l;listeners.get(lang)();const u=new URL(url.value);assert.equal(u.pathname,(l==='ar'?'/ar':'')+path);assert.equal(u.searchParams.get('utm_source'),ch);assert.equal(u.searchParams.get('utm_medium'),'organic_social');assert.equal(u.searchParams.get('utm_campaign'),path.slice(1));assert.equal(u.searchParams.get('utm_content'),l);}}
 await listeners.get(button)();assert.equal(writes[0],url.value);
}
console.log('PASS: three reciprocal English/Arabic guides, Article schema, links, partnership profile, 104 social URLs and clipboard actions.');
