#!/usr/bin/env node
// Makes the PDFs of the sales handbook, in English and Tagalog: the whole handbook, the guide, the messages and one file for every service.
//   node tools/build.mjs && node tools/handbook-pdf.mjs && node tools/build.mjs      only the files whose texts, prices or pictures changed
//   node tools/handbook-pdf.mjs --all                                                all of them
//   node tools/handbook-pdf.mjs guide service-seo                                    these
// They go to server/handbook/pdf. No visitor reaches that folder: server/handbook.mjs hands the files out after the login.
// Needs Playwright (tools/local-site.mjs) and pdfinfo from poppler-utils for the page numbers of the contents.
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { handbook, manifest, hashOf } from '../src/handbook.mjs';
import { print, FILES } from '../src/handbook/print.mjs';
import { ROOT, serve, browser } from './local-site.mjs';

const OUT = join(ROOT, 'server/handbook/pdf'), COVERS = join(ROOT, 'assets/img/handbook/covers'), PIC = /\/__pic\/(\d+)x(\d+)\/([^"]+)/g;
/** What a file is made of: its words and its pictures. The date and the page numbers are left out. */
export const stateOf = html => hashOf(html.replace(PIC, (m, w, h, path) => `${w}x${h}:${hashOf(readFileSync(join(ROOT, path), 'base64'))}`));
/** Every PDF as { name, lang, hash, make }. */
export function plan() { const books = handbook(); return Object.values(books).flatMap(book => FILES(book).map(([name, kind, id]) => ({ name, lang: book.lang, kind, file: `cerevik-${name}-${book.lang}.pdf`, hash: stateOf(print({ book, kind, id })), make: more => print({ book, kind, id, ...more }), book, id }))); }

async function run() {
  const args = process.argv.slice(2), all = args.includes('--all'), list = manifest().list || {}, jobs = plan(), names = new Set(jobs.map(j => j.file));
  mkdirSync(OUT, { recursive: true }); mkdirSync(COVERS, { recursive: true });
  for (const f of readdirSync(OUT)) if (f.endsWith('.pdf') && !names.has(f)) { unlinkSync(join(OUT, f)); delete list[f]; }
  const todo = jobs.filter(j => all || args.includes(j.name) || !args.length && (list[j.file]?.hash !== j.hash || !existsSync(join(OUT, j.file)))); if (!todo.length) return console.log(`All ${jobs.length} PDFs are up to date.`);

  const extra = {}, local = await serve(extra), chrome = await browser(), date = lang => new Intl.DateTimeFormat(lang === 'tl' ? 'fil' : 'en-GB', { dateStyle: 'long', timeZone: 'Asia/Manila' }).format(new Date());
  // Every picture is cut to its size once and becomes a JPEG, which a PDF keeps as it is.
  const wanted = [...new Set(todo.flatMap(j => [...j.make({}).matchAll(PIC)].map(m => m[0])))], cutter = await chrome.newPage(); await cutter.goto(`${local.url}/robots.txt`);
  const convert = (src, w, h, type, quality) => cutter.evaluate(async ([src, w, h, type, quality]) => { const img = new Image(); img.src = src; await img.decode(); const a = document.createElement('canvas'); a.width = w; a.height = h; const x = a.getContext('2d'), z = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * z, ih = img.naturalHeight * z; x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, (w - iw) / 2, (h - ih) * (src.includes('/samples/') ? 0 : .42), iw, ih); return a.toDataURL(type, quality).split(',')[1]; }, [src, w, h, type, quality]);
  for (const address of wanted) { const [, w, h, path] = address.match(/\/__pic\/(\d+)x(\d+)\/(.+)/); extra[address] = { type: 'image/jpeg', body: Buffer.from(await convert(`/${path}`, Number(w), Number(h), 'image/jpeg', Number(w) > 500 ? .78 : .74), 'base64') }; }

  const PAPER = { preferCSSPageSize: true, printBackground: true, tagged: true, outline: true }, sheets = () => Promise.all([1, 2, 3, 4].map(() => chrome.newPage({ viewport: { width: 794, height: 1123 } })));
  const show = async (p, address, html) => { extra[address] = html; await p.goto(local.url + address, { waitUntil: 'load' }); await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); }); };
  // A last page with only a few lines looks lost. Such a service or chapter is printed a little smaller and ends one page earlier.
  const sizes = {}, measure = [...new Set(todo.flatMap(j => j.kind === 'service' ? [`${j.lang}|service|${j.id}`] : j.kind === 'messages' ? [] : [...(j.kind === 'handbook' ? j.book.services.map(s => `${j.lang}|alone|s-${s.id}`) : []), ...j.book.guide.map(c => `${j.lang}|alone|c-${c.id}`)]))], books = Object.fromEntries(todo.map(j => [j.lang, j.book])), papers = await sheets();
  await Promise.all(papers.map(async (p, n) => { for (let key; (key = measure.shift());) {
    const [lang, kind, id] = key.split('|'), mine = kind === 'service' ? `s-${id}` : id, count = async z => { await show(p, `/__fit/${n}`, print({ book: books[lang], kind, id, zoom: { [mine]: z } })); return ((await p.pdf(PAPER)).toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; };
    const now = await count(1); sizes[key] = 1; if (now > 1) for (const z of [.97, .94, .91, .88, .85]) if (await count(z) < now) { sizes[key] = z; break; }
  } }));
  const zoomOf = j => j.kind === 'service' ? { [`s-${j.id}`]: sizes[`${j.lang}|service|${j.id}`] } : Object.fromEntries(Object.entries(sizes).filter(([k]) => k.startsWith(`${j.lang}|alone|`)).map(([k, z]) => [k.split('|')[2], z]));

  const worker = async p => {
    for (let j; (j = todo.shift());) {
      const path = join(OUT, j.file), address = `/__print/${j.file}`, zoom = zoomOf(j); let pages = {};
      for (let round = 0; round < (j.kind === 'service' ? 1 : 2); round++) {
        await show(p, address, j.make({ date: date(j.lang), pages, zoom })); await p.pdf({ path, ...PAPER });
        if (!round) { try { pages = Object.fromEntries([...execFileSync('pdfinfo', ['-dests', path], { encoding: 'utf8' }).matchAll(/^\s*(\d+) \[.*\] "([^"]+)"/gm)].map(m => [m[2], m[1]])); } catch { console.log('pdfinfo is missing (poppler-utils): the contents have no page numbers.'); break; } }
      }
      if (j.kind !== 'service') { const shot = await p.locator('.cover').screenshot(); writeFileSync(join(COVERS, `${j.name}-${j.lang}.webp`), Buffer.from(await convert(`data:image/png;base64,${shot.toString('base64')}`, 420, 594, 'image/webp', .82), 'base64')); }
      const info = execFileSync('pdfinfo', [path], { encoding: 'utf8' }); list[j.file] = { pages: Number(info.match(/Pages:\s+(\d+)/)[1]), kb: Math.round(readFileSync(path).length / 1024), hash: j.hash };
      delete extra[address]; console.log(`${j.file}  ${list[j.file].pages} pages, ${list[j.file].kb} KB`);
    }
  };
  await Promise.all(papers.map(worker)); await chrome.close(); local.close();
  writeFileSync(join(OUT, 'manifest.json'), `${JSON.stringify({ list: Object.fromEntries(Object.entries(list).sort(([a], [b]) => a < b ? -1 : 1)) }, null, 1)}\n`);
  console.log(`Now run "node tools/build.mjs" once more, so the panel knows the new files.`);
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await run();
