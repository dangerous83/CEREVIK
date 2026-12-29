#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
for(const prefix of ['','ar/']) {
 const ar=!!prefix, p=read(`${prefix}partnerships.html`), title=p.match(/<title>([^<]+)<\/title>/)[1];
 assert(p.includes(`<link rel="canonical" href="https://www.cerevik.com/${prefix}partnerships">`));
 assert(p.includes('mailto:info@cerevik.com?subject='));
 assert(p.includes('https://wa.me/971561643886'));
 assert(p.includes('SecureVisa Group') && p.includes('ITSEC') && p.includes('Malath Connect'));
 assert(ar ? /[\u0600-\u06ff]/.test(title) : /Dubai &amp; GCC/.test(title));
 const about=read(`${prefix}about.html`), markets=read(`${prefix}where-we-work.html`), cases=read(`${prefix}case-studies.html`);
 for(const x of [about,markets,cases]) assert(/href="(?:\.\.\/ar\/)?partnerships"/.test(x));
 assert(!read(`${prefix}index.html`).includes('studio__first'),'Preserve the original cinematic opening');
 // Campaign pages remain separate: only the service pages lead to them (src/landing-links.mjs), never these pages.
 for(const path of ['ai-video-film','website-design','logo-design','motion-design-video','interactive-screen-design','platform-development']) {
   assert(![p,about,markets,cases].some(x=>new RegExp('href="(?:\\.\\.\\/ar\\/)?'+path+'"').test(x)),`Campaign link ${path}`);
 }
}
console.log('PASS: bilingual partnership entry points, direct contact, preserved cinematic opening and campaign-page separation.');
