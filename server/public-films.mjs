import { byteRange } from './films.mjs';
import { postFile } from './social.mjs';
import { blogFile } from './blog-feed.mjs';

/* The films with a page of their own (/films/...). The files live in the film bucket under public/ and stream in parts,
   which iPhones and search engines need. The NEXO TV films are not here: they keep their notice and their own route. */
const NAME = /^[a-z0-9-]{3,60}\.mp4$/;
const no = (status, text) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

/** One part of a file that is still arriving. */
function part(body, { offset, length }) {
  let skip = offset, left = length; const out = new FixedLengthStream(length), pen = out.writable.getWriter(), from = body.getReader();
  (async () => {
    try {
      while (left > 0) { const { done, value } = await from.read(); if (done) break; if (skip >= value.byteLength) { skip -= value.byteLength; continue; } const piece = value.subarray(skip, skip + left); skip = 0; left -= piece.byteLength; await pen.write(piece); }
      await pen.close(); if (!left) from.cancel().catch(() => {});
    } catch (e) { pen.abort(e).catch(() => {}); from.cancel().catch(() => {}); }
  })();
  return out.readable;
}

/** Short silent clips belong to the site itself (assets/film-clips). The file server cannot send parts of a file, so this does. */
async function clip(request, env, name) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return no(405, 'Only reading here.');
  const file = await env.ASSETS.fetch(new URL(`/assets/film-clips/${name}`, request.url)); if (!file.ok) return no(404, 'Not found.');
  // Our own posts are long: they pass through as they arrive, the short clips are cut in memory.
  const told = Number(file.headers.get('Content-Length')), flows = told > 4e6 && typeof FixedLengthStream === 'function', body = flows ? null : await file.arrayBuffer(), size = flows ? told : body.byteLength, headers = new Headers({ 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff' }); if (!name.startsWith('social')) headers.set('X-Robots-Tag', 'noindex');
  let range; try { range = byteRange(request.headers.get('Range'), size); } catch { headers.set('Content-Range', `bytes */${size}`); return new Response(null, { status: 416, headers }); }
  headers.set('Content-Length', String(range ? range.length : size)); if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`);
  if (flows) return new Response(request.method === 'HEAD' ? null : part(file.body, range || { offset: 0, length: size }), { status: range ? 206 : 200, headers });
  return new Response(request.method === 'HEAD' ? null : range ? body.slice(range.offset, range.offset + range.length) : body, { status: range ? 206 : 200, headers });
}

/* A long film of our own, kept with the site in pieces of 8 MB (a site file may hold 25 MB at most): assets/film-pieces/<name>/00.bin, 01.bin ...
   Visitors get one film; a jump in the film only touches the pieces it needs. */
const PIECE = 8388608, IN_PIECES = { 'ceo-film-2.mp4': 115779948, 'nexosphere.mp4': 73314027,
  'videography-sheikha.mp4': 14649911, 'videography-gulf-bride.mp4': 14847031, 'videography-the-gulf-bride.mp4': 14799313, 'videography-nada-fayyad.mp4': 13902967, 'videography-dar-leliam.mp4': 14801574, 'videography-louzan.mp4': 14285157, 'videography-social-plan.mp4': 38572823,
  '2d-ants.mp4': 15435027, '2d-covid.mp4': 11503366, '2d-dominica.mp4': 26829347, '2d-dubai-awaits.mp4': 6220456, '2d-farm-sketch.mp4': 23325972, '2d-first-aid.mp4': 8569101, '2d-furniture.mp4': 15874632, '2d-pest-adventures.mp4': 44504016, '2d-pesticides.mp4': 12196527, '2d-pests-at-home.mp4': 24204569, '2d-recycling.mp4': 11187172, '2d-road-safety.mp4': 13592267, '2d-twice.mp4': 2667636, '2d-waste.mp4': 10121536, '2d-work-safety.mp4': 70645950,
  '3d-agency.mp4': 50031355, '3d-dubai.mp4': 13782869, '3d-environment.mp4': 97479973, '3d-event-hall.mp4': 55890107, '3d-media-office.mp4': 14798884, '3d-myth.mp4': 51268914, '3d-privo.mp4': 35076013, '3d-salam.mp4': 10634367, '3d-visitors.mp4': 56935710,
  'motion-ai-film.mp4': 14118478, 'motion-ideas.mp4': 11970101, 'motion-websites.mp4': 10480318,
  'vertical-ai-war.mp4': 36878839, 'vertical-blockchain.mp4': 7253504, 'vertical-dream-big.mp4': 8890683, 'vertical-idea-with-a-heart.mp4': 17415355, 'vertical-sharpened.mp4': 7679378, 'vertical-wall-noticed.mp4': 17120464,
  'ai-asin-band-rock-group.mp4': 104013155, 'ai-bishop-palanca.mp4': 273820565, 'ai-cinematic-light-trail-video.mp4': 9644171, 'ai-cinematic-storyboard-video.mp4': 4167683, 'ai-creative-video-reel.mp4': 15143451, 'ai-elleza-palanca.mp4': 207996753, 'ai-father-s-day-tribute.mp4': 501845576, 'ai-motion-visual-storytelling.mp4': 2696147, 'ai-neural-network-animation.mp4': 15085989, 'ai-storyboard-reel-production.mp4': 9876273,
  'brand-mac-millan-trust-1.mp4': 108885730, 'brand-mac-millan-trust-2.mp4': 92515398,
  'showreel-2026.mp4': 90144231 };
async function pieces(request, env, name, size) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return no(405, 'Only reading here.');
  const etag = `"${name}-${size}"`, headers = new Headers({ 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800', ETag: etag, 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' });
  if (request.headers.get('If-None-Match') === etag) return new Response(null, { status: 304, headers });
  const ifRange = request.headers.get('If-Range'); let range;
  try { range = byteRange(!ifRange || ifRange === etag ? request.headers.get('Range') : null, size); }
  catch { headers.set('Content-Range', `bytes */${size}`); return new Response(null, { status: 416, headers }); }
  const from = range ? range.offset : 0, length = range ? range.length : size, end = from + length;
  headers.set('Content-Length', String(length)); if (range) headers.set('Content-Range', `bytes ${from}-${end - 1}/${size}`);
  if (request.method === 'HEAD') return new Response(null, { status: range ? 206 : 200, headers });
  const get = async i => { const file = await env.ASSETS.fetch(new URL(`/assets/film-pieces/${name.slice(0, -4)}/${String(i).padStart(2, '0')}.bin`, request.url)); if (!file.ok) throw new Error(`Piece ${i} is missing`); return file; };
  const first = Math.floor(from / PIECE), last = Math.floor((end - 1) / PIECE);
  let opening; try { opening = await get(first); } catch { return no(503, 'This film is being prepared.'); }
  const out = new FixedLengthStream(length);
  (async () => {
    try {
      for (let i = first; i <= last; i++) {
        const file = i === first ? opening : await get(i), a = Math.max(0, from - i * PIECE), b = Math.min(PIECE, end - i * PIECE), whole = a === 0 && b === Math.min(PIECE, size - i * PIECE);
        if (whole) { await file.body.pipeTo(out.writable, { preventClose: true }); continue; }
        const pen = out.writable.getWriter(); await pen.write(new Uint8Array(await file.arrayBuffer(), a, b - a)); pen.releaseLock();
      }
      await out.writable.close();
    } catch (e) { out.writable.abort(e).catch(() => {}); }
  })();
  return new Response(out.readable, { status: range ? 206 : 200, headers });
}

/* Films that came to the storage with a post of ours (blog-feed.mjs) and stay on a page for good. The Blog clears its own copies when a post is no longer shown,
   so the first visit makes a copy under public/, and from then on the film doesn't need the post any more. */
const KEPT = { 'villa-not-built.mp4': 'blog/6b3671e55871fb99d5ebf2e4-1.mp4', 'real-or-ai.mp4': 'blog/6b33e5630b7a09ebb58530f9-1.mp4' }, copying = new Set();
async function keep(bucket, from, to) {
  if (copying.has(to)) return; copying.add(to);
  try { const film = await bucket.get(from); if (film) await bucket.put(to, film.body, { httpMetadata: { contentType: 'video/mp4' } }); } finally { copying.delete(to); }
}

export async function handlePublicFilm({ request, env, params, waitUntil }) {
  const name = [].concat(params.path || []).join('/');
  if (name.startsWith('blog/')) return blogFile(request, env, name);
  if (name.startsWith('post/')) return postFile(request, env, name);
  if (/^(people|moment|ride|social|wait|cut)[a-z0-9-]*\.mp4$/.test(name)) return clip(request, env, name);
  if (Object.hasOwn(IN_PIECES, name)) return pieces(request, env, name, IN_PIECES[name]);
  if (!env.FILM_BUCKET) return no(503, 'This film is being prepared.');
  if (request.method !== 'GET' && request.method !== 'HEAD') return no(405, 'Only reading here.');
  if (!NAME.test(name)) return no(404, 'Not found.');
  let key = `public/${name}`, meta = await env.FILM_BUCKET.head(key);
  if (!meta && Object.hasOwn(KEPT, name)) { const lasting = key; key = KEPT[name]; meta = await env.FILM_BUCKET.head(key); if (meta) waitUntil(keep(env.FILM_BUCKET, key, lasting).catch(e => console.error('film', e.message))); }
  if (!meta) return no(404, 'Not found.');
  const headers = new Headers({ 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800', ETag: meta.httpEtag, 'Last-Modified': meta.uploaded.toUTCString(), 'X-Content-Type-Options': 'nosniff' });
  if (request.headers.get('If-None-Match') === meta.httpEtag) return new Response(null, { status: 304, headers });
  const ifRange = request.headers.get('If-Range'); let range;
  try { range = byteRange(!ifRange || ifRange === meta.httpEtag ? request.headers.get('Range') : null, meta.size); }
  catch { headers.set('Content-Range', `bytes */${meta.size}`); return new Response(null, { status: 416, headers }); }
  headers.set('Content-Length', String(range ? range.length : meta.size));
  if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${meta.size}`);
  if (request.method === 'HEAD') return new Response(null, { status: range ? 206 : 200, headers });
  const object = await env.FILM_BUCKET.get(key, range ? { range } : undefined);
  return object ? new Response(object.body, { status: range ? 206 : 200, headers }) : no(404, 'Not found.');
}
