import { byteRange } from './films.mjs';

/* The films with a page of their own (/films/...). The files live in the film bucket under public/ and stream in parts,
   which iPhones and search engines need. The NEXO TV films are not here: they keep their notice and their own route. */
const NAME = /^[a-z0-9-]{3,60}\.mp4$/;
const no = (status, text) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

/** Short silent clips belong to the site itself (assets/film-clips). The file server cannot send parts of a file, so this does. */
async function clip(request, env, name) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return no(405, 'Only reading here.');
  const file = await env.ASSETS.fetch(new URL(`/assets/film-clips/${name}`, request.url)); if (!file.ok) return no(404, 'Not found.');
  const body = await file.arrayBuffer(), size = body.byteLength, headers = new Headers({ 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' });
  let range; try { range = byteRange(request.headers.get('Range'), size); } catch { headers.set('Content-Range', `bytes */${size}`); return new Response(null, { status: 416, headers }); }
  headers.set('Content-Length', String(range ? range.length : size)); if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`);
  return new Response(request.method === 'HEAD' ? null : range ? body.slice(range.offset, range.offset + range.length) : body, { status: range ? 206 : 200, headers });
}

export async function handlePublicFilm({ request, env, params }) {
  const name = [].concat(params.path || []).join('/');
  if (/^(people|moment|ride)[a-z0-9-]*\.mp4$/.test(name)) return clip(request, env, name);
  if (!env.FILM_BUCKET) return no(503, 'This film is being prepared.');
  if (name === 'import' && request.method === 'POST') { // one time only: the brand film moves from a temporary branch into the bucket
    const given = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(request.headers.get('X-Import-Key') || '')))].map(x => x.toString(16).padStart(2, '0')).join('');
    if (given !== '255334d17c88ec3b6358b9528aa6f750f8dd66df8c2b8483ea90596f994af8ba') return no(404, 'Not found.');
    const { file } = await request.json(); if (!/^cerevik-brand-film(-light|-small)?\.mp4$/.test(file || '')) return no(400, 'Name?');
    const source = await fetch(`https://raw.githubusercontent.com/dangerous83/CEREVIK/film-import/${file}`); if (!source.ok || !source.body) return no(502, `Source ${source.status}`);
    const put = await env.FILM_BUCKET.put(`public/${file}`, source.body, { httpMetadata: { contentType: 'video/mp4' } });
    return Response.json({ file, size: put.size, etag: put.httpEtag });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') return no(405, 'Only reading here.');
  if (!NAME.test(name)) return no(404, 'Not found.');
  const key = `public/${name}`, meta = await env.FILM_BUCKET.head(key);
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
