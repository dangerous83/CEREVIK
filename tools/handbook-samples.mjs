#!/usr/bin/env node
// Takes a small picture of every sample the sales handbook names, so the team sees what will open before they send a link.
//   node tools/build.mjs && node tools/handbook-samples.mjs            only the pictures that are missing
//   node tools/handbook-samples.mjs --all                              all of them again
//   node tools/handbook-samples.mjs films pricing-social               these, again
import { existsSync, mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { handbook, sampleName } from '../src/handbook.mjs';
import { ROOT, serve, browser } from './local-site.mjs';

const OUT = join(ROOT, 'assets/img/handbook/samples'), args = process.argv.slice(2), all = args.includes('--all');
/** Where the best part of a page is not at the top: how far to scroll on from there. */
const FURTHER = {
  films: 230, 'client-websites': 655, 'about-team': 390, 'platforms-live': 230, 'logo-branding-logo-presentations': 200, 'services-brand-identity-brand-books': 330, 'services-2d-animation-handmade': 650, 'services-2d-animation-more-films': 200, 'services-3d-animation-handmade': 650, 'services-3d-animation-more-films': 60, 'services-videography-films': 650,
  'services-motion-design-stories': 400, 'services-motion-design-brand-films': 190, 'services-photography-photos-food': 480, 'services-photography-photos-products': 300, 'services-photography-photos-weddings': 300, 'services-photography-photos-family': 240, 'services-social-media-story-designs': 360, 'services-social-media-post-designs': 280, 'services-social-media-our-posts': 130, 'services-white-label-white-label-designs': 740, 'services-web-ui-ux-design-playground': 330
};
mkdirSync(OUT, { recursive: true });
const book = handbook().en, site = book.site, urls = [...new Set([...book.services, ...book.guide].flatMap(x => x.show.map(s => s.url)))];
const names = new Set(urls.map(u => `${sampleName(u.slice(site.length))}.webp`)); for (const f of readdirSync(OUT)) if (!names.has(f)) unlinkSync(join(OUT, f));
const jobs = urls.map(u => u.slice(site.length)).filter(p => all || args.includes(sampleName(p)) || !args.length && !existsSync(join(OUT, `${sampleName(p)}.webp`)));

const local = await serve(), chrome = await browser(); let done = 0;
const worker = async () => {
  while (jobs.length) {
    const path = jobs.shift(), name = sampleName(path), c = await chrome.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }), p = await c.newPage();
    await c.route(u => new URL(u).hostname !== '127.0.0.1', r => r.abort());
    await c.addInitScript(() => { try { localStorage.setItem('cerevik-cookies', `no ${new Date().toISOString().slice(0, 10)}`); } catch { /* fine */ } });
    await p.goto(local.url + path, { waitUntil: 'load' }); await p.addStyleTag({ content: '.assistant, .wa, .ck, .song, .to-top, [class*="totop"] { display: none !important; }' });
    const go = async () => { await p.evaluate(([hash, more]) => { document.documentElement.style.scrollBehavior = 'auto'; const el = hash && document.getElementById(hash); if (el) el.scrollIntoView({ block: 'start' }); if (more) scrollBy(0, more); }, [path.split('#')[1] || '', FURTHER[name] || 0]); await p.waitForTimeout(700); };
    await p.waitForTimeout(500); await go(); await p.evaluate(() => Promise.race([Promise.all([...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).map(i => i.decode?.().catch(() => {}))), new Promise(r => setTimeout(r, 4000))])); await go();
    const shot = await p.screenshot({ type: 'png' }), page = await c.newPage(); await page.goto(`${local.url}/robots.txt`);
    const small = await page.evaluate(async b64 => { const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode(); const a = document.createElement('canvas'); a.width = 600; a.height = 375; const x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, 600, 375); return a.toDataURL('image/webp', .8).split(',')[1]; }, shot.toString('base64'));
    writeFileSync(join(OUT, `${name}.webp`), Buffer.from(small, 'base64')); done++; await c.close();
  }
};
await Promise.all([1, 2, 3, 4, 5].map(worker)); await chrome.close(); local.close();
console.log(`${done} pictures of samples made, ${urls.length} in the handbook.`);
