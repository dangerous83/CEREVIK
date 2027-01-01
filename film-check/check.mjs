// Plays every video of the live site in Chrome: the files one by one, then every button on every page. Visitor counting is switched off.
import { chromium } from 'playwright-core'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const plan = JSON.parse(readFileSync('film-check/plan.json')), only = process.env.ONLY ? new RegExp(process.env.ONLY) : null, B = 'https://www.cerevik.com/';
mkdirSync('out', { recursive: true });
const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route(/\/api\/collect|googletagmanager|google-analytics|cloudflareinsights/, r => r.abort());
const out = { files: [], pages: [] }, pool = async (list, n, f) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const x = q.shift(); try { await f(x); } catch (e) { out.pages.push({ page: String(x), crash: String(e).slice(0, 200) }); } } })); };
const playFile = async url => {
  const p = await ctx.newPage(); await p.goto(B + (url.includes('alvinjampazar') ? 'services/ai-video' : 'privacy'), { waitUntil: 'domcontentloaded' });
  const r = await p.evaluate(async url => {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; document.body.replaceChildren(v); v.src = url; const t0 = performance.now(), wait = ms => new Promise(r => setTimeout(r, ms));
    const moves = async () => { const a = v.currentTime; for (let i = 0; i < 100; i++) { await wait(200); if (v.error) return false; if (v.ended || v.currentTime > a + .5) return true; } return false; };
    v.play().catch(() => {}); const start = await moves(), first = Math.round(performance.now() - t0); let endMs = 0, state = null, mid = null, end = null, light = null;
    if (start && v.duration > 4) {
      v.currentTime = v.duration / 2; v.play().catch(() => {}); mid = await moves();
      try { const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d'); g.drawImage(v, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; lo = Math.min(lo, l); hi = Math.max(hi, l); } light = Math.round(hi - lo); } catch { light = 'n/a'; }
      v.currentTime = Math.max(0, v.duration - 2); v.play().catch(() => {}); const te = performance.now(); end = await moves(); endMs = Math.round(performance.now() - te); state = [v.readyState, v.networkState, v.currentTime, v.seeking, v.buffered.length && v.buffered.end(v.buffered.length - 1)];
    }
    return { start, first, mid, end, endMs, state: end ? undefined : state, light, w: v.videoWidth, h: v.videoHeight, dur: Math.round(v.duration), sound: v.webkitAudioDecodedByteCount > 0, err: v.error && v.error.code + ' ' + v.error.message };
  }, url);
  out.files.push({ url: url.replace(B, ''), ...r }); await p.close();
};
const seen = {};
const page = async path => {
  const p = await ctx.newPage(), bad = new Set(), rec = { page: '/' + path, presses: [], inline: [], bad: [] };
  p.on('response', r => { if (r.status() >= 400 && /\.mp4|\/media\/|films\/watch/.test(r.url())) bad.add(r.status() + ' ' + r.url()); });
  await p.goto(B + path, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < Math.min(H, 40000); y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } });
  rec.inline = await p.evaluate(async () => {
    const list = [...document.querySelectorAll('video')].filter(v => !v.closest('dialog')), res = [];
    for (const v of list) { v.scrollIntoView({ block: 'center', behavior: 'instant' }); v.muted = true; const own = !v.paused, a = v.currentTime; if (!own) v.play().catch(() => {}); let ok = false; for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 200)); if (v.error) break; if (Math.abs(v.currentTime - a) > .3) { ok = true; break; } } res.push({ src: (v.currentSrc || v.src || v.dataset.film || v.dataset.src || v.className).replace(location.origin, ''), ok, own, err: v.error?.message }); v.pause(); }
    return res; });
  const S = '[data-ai-project],button[data-film],button[data-private-film]:not([data-slide-notice]),[data-reel-open],[data-insta-list] button', n = await p.locator(S).count(); let reel = false;
  seen[path] = (seen[path] || 0) + 1; const back = only && seen[path] === 2;
  for (let j = 0; j < n; j++) { const i = back ? n - 1 - j : j;
    const r = await p.evaluate(async ([S, i, reel, quiet]) => {
      const t = document.querySelectorAll(S)[i], wait = ms => new Promise(r => setTimeout(r, ms)); if (!t) return null; const isReel = t.matches('[data-reel-open]'); if (isReel && reel) return null;
      if (t.closest('[data-insta-list]') && t.querySelector('.insta-card__play')?.hidden) return null;
      const name = t.dataset.title || t.dataset.filmTitle || (isReel ? 'Showreel' : t.textContent.trim().slice(0, 50)); t.click(); await wait(300); const shut = d => new Promise(r => { d.addEventListener('close', () => setTimeout(r, 400), { once: true }); d.close(); setTimeout(r, 3000); });
      if (t.matches('[data-private-film]')) { document.querySelector('[data-screening-play]').click(); await wait(200); }
      const d = [...document.querySelectorAll('dialog[open]')].pop(); if (!d) return { name, ok: false, why: 'no window', isReel };
      const f = d.querySelector('iframe'); if (f && !d.querySelector('video')) { await shut(d); return { name, google: f.src, isReel }; }
      const v = d.querySelector('video'); if (!v) { await shut(d); return { name, ok: false, why: 'no video', isReel }; } if (!quiet) v.muted = true; const t0 = performance.now();
      let ok = false; for (let k = 0; k < 75; k++) { await wait(200); if (v.error) break; if (v.currentTime > .5) { ok = true; break; } }
      const box = v.getBoundingClientRect(), res = { name, ok, src: v.currentSrc.replace(location.origin, ''), size: `${v.videoWidth}x${v.videoHeight}`, box: `${Math.round(box.width)}x${Math.round(box.height)}`, err: v.error?.message, isReel, ms: Math.round(performance.now() - t0), paused: v.paused, t: v.currentTime, state: ok ? undefined : [v.readyState, v.networkState, [...Array(v.buffered.length)].map((_, i) => [v.buffered.start(i), v.buffered.end(i)]), v.getVideoPlaybackQuality()?.totalVideoFrames, v.getVideoPlaybackQuality()?.droppedVideoFrames, document.visibilityState] }; await shut(d); return res;
    }, [S, i, reel, !!only]);
    if (r) { if (r.isReel) reel = true; rec.presses.push(r); }
  }
  rec.bad = [...bad]; out.pages.push(rec); await p.close();
};
const t = Date.now(); await pool([...plan.files.filter(f => !only || only.test(f)), ...(process.env.ONLY?.includes('father') ? Array(5).fill(B + 'media/ai-father-s-day-tribute.mp4') : [])], 5, playFile); console.log('files', (Date.now() - t) / 1000 | 0, 's');
await pool(plan.pages.filter(f => !only || only.test('/' + f)).flatMap(f => only ? [f, f] : [f]), only ? 1 : 5, page); console.log('all', (Date.now() - t) / 1000 | 0, 's');
if (only) for (const at of ['ar/', '', 'ar/']) { const c2 = await b.newContext({ viewport: { width: 1440, height: 900 } }); await c2.route(/\/api\/collect/, r => r.abort()); const p = await c2.newPage(); await p.goto(B + at, { waitUntil: 'load' }); await p.waitForTimeout(9000); await p.screenshot({ path: `out/open-${at.replace('/', '') || 'en'}.jpg`, type: 'jpeg', quality: 60 }); out.pages.push({ page: '/' + at + ' opening', presses: [], bad: [], inline: await p.evaluate(async () => { const v = document.querySelector('[data-wait]'), a = v.currentTime; await new Promise(r => setTimeout(r, 2500)); return [{ src: v.currentSrc, ok: v.currentTime !== a, own: !v.paused, t: [a, v.currentTime, v.readyState, navigator.connection?.effectiveType, document.querySelector('.studio-ready') ? 'live scene ready' : document.documentElement.className.slice(0, 200), document.activeElement?.outerHTML.slice(0, 120)] }]; }) }); await p.close(); }
// Two pictures of windows that are new, for the eye.
for (const [path, sel, name] of [['logo-branding', 'button[data-film]', 'brand'], ['', '[data-reel-open]', 'reel'], ['services/social-media', '[data-ai-project]', 'tall']]) { try { const p = await ctx.newPage(); await p.goto(B + path, { waitUntil: 'load' }); await p.waitForTimeout(3000); await p.evaluate(s => document.querySelector(s).click(), sel); await p.waitForTimeout(6000); await p.screenshot({ path: `out/${name}.jpg`, type: 'jpeg', quality: 70 }); await p.close(); } catch (e) { console.log(name, String(e).slice(0, 200)); } }
writeFileSync('out/result.json', JSON.stringify(out, null, 0)); await b.close();
