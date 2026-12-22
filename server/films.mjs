import { PRIVATE_FILMS as films } from '../src/private-film-data.mjs';

/* The films are open to every visitor since 22 December 2026. The page shows an ownership notice before each one.
   To bring the screening password back, set OPEN to false and restore the password form from the history of
   src/private-films.mjs. The password itself never left the FILM_PASSWORD secret. */
const OPEN = true;

const COOKIE = '__Host-cerevik_screening';
const TTL = 2 * 60 * 60 * 1000;
const encoder = new TextEncoder();
const ready = new WeakMap();
const common = { 'Cache-Control': 'private, no-store', 'Pragma': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'Cross-Origin-Resource-Policy': 'same-origin' };
const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
const digest = value => crypto.subtle.digest('SHA-256', encoder.encode(value)).then(hex);
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { ...common, 'Content-Type': 'application/json; charset=utf-8', ...headers } });
const configured = env => Boolean(env.FILM_BUCKET && (OPEN || env.ANALYTICS_DB && env.FILM_PASSWORD));
const tokenFrom = request => (request.headers.get('Cookie') || '').split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || '';

async function initialise(context, now) {
  const db = context.env.ANALYTICS_DB;
  if (!ready.has(db)) {
    const state = { cleanup: 0 };
    state.promise = db.batch([
      db.prepare('CREATE TABLE IF NOT EXISTS film_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)'),
      db.prepare('CREATE TABLE IF NOT EXISTS film_login_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)')
    ]).catch(error => { ready.delete(db); throw error; });
    ready.set(db, state);
  }
  const state = ready.get(db);
  await state.promise;
  if (now - state.cleanup > 3600000) {
    state.cleanup = now;
    context.waitUntil(db.batch([
      db.prepare('DELETE FROM film_sessions WHERE expires <= ?').bind(now),
      db.prepare('DELETE FROM film_login_limits WHERE expires <= ?').bind(now)
    ]));
  }
}

async function authenticated(request, db, now) {
  const token = tokenFrom(request);
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  return Boolean(await db.prepare('SELECT expires FROM film_sessions WHERE token = ? AND expires > ?').bind(await digest(token), now).first());
}

async function readBody(request) {
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json') || !request.body) throw new Error('Invalid request');
  const reader = request.body.getReader(), chunks = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > 4096) { await reader.cancel(); throw new Error('Invalid request'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function login(request, env, now) {
  const bucket = Math.floor(now / 900000);
  const key = await digest(`${request.headers.get('CF-Connecting-IP') || 'unknown'}:${bucket}:${env.FILM_PASSWORD}`);
  const row = await env.ANALYTICS_DB.prepare('INSERT INTO film_login_limits (key, count, expires) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count').bind(key, now + 900000).first();
  if (row.count > 5) return json({ error: 'Too many attempts. Please wait 15 minutes.' }, 429, { 'Retry-After': '900' });
  let data;
  try { data = await readBody(request); } catch { return json({ error: 'Please enter the screening password.' }, 400); }
  if (typeof data.password !== 'string' || !data.password || data.password.length > 256) return json({ error: 'Please enter the screening password.' }, 400);
  const supplied = await digest(data.password), expected = await digest(env.FILM_PASSWORD);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
  if (difference) return json({ error: 'Incorrect screening password.' }, 401);
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.ANALYTICS_DB.prepare('INSERT INTO film_sessions (token, expires) VALUES (?, ?)').bind(await digest(token), now + TTL).run();
  return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${TTL / 1000}` });
}

// A single byte range is enough for native MP4 seeking. The object remains private.
export function byteRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) throw new Error('Invalid range');
  let start, end;
  if (!match[1]) {
    const length = Number(match[2]);
    if (!Number.isSafeInteger(length) || length < 1) throw new Error('Invalid range');
    start = Math.max(0, size - length); end = size - 1;
  } else {
    start = Number(match[1]); end = match[2] ? Number(match[2]) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) throw new Error('Invalid range');
    end = Math.min(end, size - 1);
  }
  return { offset: start, length: end - start + 1 };
}

async function streamFilm(request, env, film) {
  const meta = await env.FILM_BUCKET.head(film.objectKey);
  if (!meta) return json({ error: 'This screening is being prepared. Please contact CEREVIK.' }, 404);
  let range;
  const ifRange = request.headers.get('If-Range');
  const rangeHeader = !ifRange || ifRange === meta.httpEtag ? request.headers.get('Range') : null;
  try { range = byteRange(rangeHeader, meta.size); }
  catch { return new Response(null, { status: 416, headers: { ...common, 'Content-Range': `bytes */${meta.size}` } }); }
  const headers = new Headers({ ...common, ...(OPEN ? { 'Cache-Control': 'private, max-age=3600' } : {}), 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': String(range ? range.length : meta.size), 'Content-Disposition': `inline; filename="${film.id}.mp4"`, 'ETag': meta.httpEtag });
  if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${meta.size}`);
  if (request.method === 'HEAD') return new Response(null, { status: range ? 206 : 200, headers });
  const object = await env.FILM_BUCKET.get(film.objectKey, range ? { range } : undefined);
  if (!object) return json({ error: 'This screening is temporarily unavailable.' }, 404);
  return new Response(object.body, { status: range ? 206 : 200, headers });
}

export async function handleFilms(context) {
  const { request, env } = context;
  const url = new URL(request.url), route = url.pathname;
  const film = route.startsWith('/api/films/watch/') && films.find(f => route === `/api/films/watch/${f.id}`);
  const method = film ? ['GET', 'HEAD'] : route === '/api/films/session' ? ['GET'] : ['/api/films/login', '/api/films/logout'].includes(route) ? ['POST'] : [];
  if (!method.length) return json({ error: 'Not found.' }, 404);
  if (!method.includes(request.method)) return json({ error: 'Method not allowed.' }, 405, { Allow: method.join(', ') });
  if ((request.method === 'POST' && request.headers.get('Origin') !== url.origin) || (request.headers.get('Origin') && request.headers.get('Origin') !== url.origin) || request.headers.get('Sec-Fetch-Site') === 'cross-site') return json({ error: 'Invalid origin.' }, 403);
  if (!configured(env)) return json({ error: 'Private screenings are being prepared. Please contact CEREVIK for access.', configured: false }, 503);
  // A film never opens on its own address, because the notice belongs in front of it.
  if (OPEN && film && request.headers.get('Sec-Fetch-Dest') === 'document') return Response.redirect(`${url.origin}/services/ai-video#private-ai-films`, 302);
  try {
    if (OPEN) return film ? await streamFilm(request, env, film) : json({ authenticated: true, open: true });
    const now = Date.now();
    await initialise(context, now);
    if (route === '/api/films/login') return await login(request, env, now);
    if (route === '/api/films/logout') {
      const token = tokenFrom(request);
      if (/^[a-f0-9]{64}$/.test(token)) await env.ANALYTICS_DB.prepare('DELETE FROM film_sessions WHERE token = ?').bind(await digest(token)).run();
      return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    }
    const authorised = await authenticated(request, env.ANALYTICS_DB, now);
    if (route === '/api/films/session') return json({ authenticated: authorised });
    if (!authorised) return json({ error: 'Please unlock this private screening.' }, 401);
    return await streamFilm(request, env, film);
  } catch { return json({ error: 'The private screening is temporarily unavailable. Please try again.' }, 503); }
}
