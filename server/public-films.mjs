import { byteRange } from './films.mjs';

/* The films with a page of their own (/films/...). The files live in the film bucket under public/ and stream in parts,
   which iPhones and search engines need. The NEXO TV films are not here: they keep their notice and their own route. */
const NAME = /^[a-z0-9-]{3,60}\.mp4$/;
const IMPORT = 'c1d2daf8060f2e1431ae1f672bd695413eb617c1a67f2ce3f3e7ce3ebf281382'; // The one-time key for filling the bucket. Only its fingerprint is written here.
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const no = (status, text) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

export async function handlePublicFilm({ request, env, params }) {
  const name = [].concat(params.path || []).join('/');
  if (!env.FILM_BUCKET) return no(503, 'This film is being prepared.');
  if (name === 'import' && request.method === 'POST') {
    if (hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(request.headers.get('X-Import-Key') || ''))) !== IMPORT) return no(404, 'Not found.');
    const { file, from } = await request.json();
    if (!NAME.test(file || '')) return no(400, 'Name?');
    const source = await fetch(from); if (!source.ok || !source.body) return no(502, `Source ${source.status}`);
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
