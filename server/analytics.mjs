import { ENQUIRIES_SCHEMA, ensureEnquiries, deliverEnquiry } from './enquiries.mjs';
// All authentication and analytics reads run on Cloudflare, never in the browser.
// ADMIN_PASSWORD is an encrypted deployment secret. It must never be committed.
const EVENTS = new Set(['page_view', 'lead_click', 'form_start', 'form_step', 'form_submit', 'form_error', 'newsletter_submit', 'newsletter_error', 'design_select', 'contact_click']);
const COOKIE = '__Host-cerevik_admin';
const SCHEMA = [
  ENQUIRIES_SCHEMA,
  `CREATE TABLE IF NOT EXISTS analytics_events (id TEXT PRIMARY KEY, ts INTEGER NOT NULL, event TEXT NOT NULL, session TEXT NOT NULL, path TEXT NOT NULL, target TEXT NOT NULL DEFAULT '', referrer TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', device TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS analytics_events_ts ON analytics_events(ts)`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS analytics_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS analytics_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('installed_at', datetime('now'))`
];
const schemaReady = new WeakMap();
const encoder = new TextEncoder();
const hex = bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, '0')).join('');
const digest = text => crypto.subtle.digest('SHA-256', encoder.encode(text)).then(hex);
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store, private', 'Pragma': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', ...extra } });

async function initialise(db) {
  if (!schemaReady.has(db)) {
    const ready = db.batch(SCHEMA.map(sql => db.prepare(sql))).catch(error => { schemaReady.delete(db); throw error; });
    schemaReady.set(db, ready);
  }
  await schemaReady.get(db);
}

function cookieValue(request) {
  return (request.headers.get('Cookie') || '').split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || '';
}
async function authenticated(request, db, now) {
  const token = cookieValue(request);
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  const session = await db.prepare('SELECT expires FROM admin_sessions WHERE token = ? AND expires > ?').bind(await digest(token), now).first();
  return !!session;
}
async function limit(db, key, maximum, expires) {
  const row = await db.prepare('INSERT INTO analytics_limits (key, count, expires) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count').bind(key, expires).first();
  return row.count <= maximum;
}
async function bodyJSON(request) {
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) throw new Error('Invalid request');
  if (Number(request.headers.get('Content-Length')) > 4096) throw new Error('Invalid request');
  const raw = await request.text();
  if (raw.length > 4096) throw new Error('Invalid request');
  return JSON.parse(raw);
}
function validPath(path) {
  return typeof path === 'string' && path.length <= 180 && /^\/[a-z0-9_./-]*$/i.test(path) && !/\.{2}|^\/(admin|api|src|tools|server|functions|private)(\/|\.|$)/i.test(path);
}

async function collect(request, db, now) {
  // Staff visits and automated browser agents do not contribute to visitor totals.
  if (cookieValue(request) || /bot|crawler|spider|headless|lighthouse/i.test(request.headers.get('User-Agent') || '')) return json({ ok: true });
  const data = await bodyJSON(request);
  if (!EVENTS.has(data.event) || !validPath(data.path) || !/^[a-f0-9-]{36}$/.test(data.session || '') || !/^[a-f0-9-]{36}$/.test(data.id || '')) return json({ error: 'Invalid event' }, 400);
  const minute = Math.floor(now / 60000);
  const addressKey = await digest(`${request.headers.get('CF-Connecting-IP') || 'unknown'}:${minute}`);
  if (!await limit(db, `collect:${addressKey}`, 120, now + 120000)) return json({ error: 'Too many events' }, 429);
  const target = typeof data.target === 'string' && /^[a-z0-9_./:-]{0,100}$/i.test(data.target) ? data.target : '';
  const referrer = typeof data.referrer === 'string' && /^[a-z0-9.-]{0,150}$/i.test(data.referrer) ? data.referrer : '';
  const country = /^[A-Z]{2}$/.test(request.cf?.country || '') ? request.cf.country : '';
  const ua = request.headers.get('User-Agent') || '';
  const device = /ipad|tablet/i.test(ua) ? 'Tablet' : /mobile|android|iphone/i.test(ua) ? 'Mobile' : 'Desktop';
  await db.prepare('INSERT OR IGNORE INTO analytics_events (id, ts, event, session, path, target, referrer, country, device) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(data.id, now, data.event, data.session, data.path, target, referrer, country, device).run();
  return json({ ok: true });
}

async function login(request, env, db, now) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'Admin login is awaiting secure configuration.' }, 503);
  const data = await bodyJSON(request);
  if (typeof data.password !== 'string' || data.password.length > 256) return json({ error: 'Invalid login' }, 400);
  const bucket = Math.floor(now / 900000);
  const key = await digest(`${request.headers.get('CF-Connecting-IP') || 'unknown'}:${bucket}:${env.ADMIN_PASSWORD}`);
  if (!await limit(db, `login:${key}`, 5, now + 900000)) return json({ error: 'Too many attempts. Please wait 15 minutes.' }, 429, { 'Retry-After': '900' });
  const supplied = await digest(data.password), expected = await digest(env.ADMIN_PASSWORD);
  let different = 0;
  for (let i = 0; i < expected.length; i++) different |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
  if (different) return json({ error: 'Incorrect password.' }, 401);
  const token = random();
  await db.prepare('INSERT INTO admin_sessions (token, expires) VALUES (?, ?)').bind(await digest(token), now + 8 * 3600000).run();
  return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800` });
}

async function summary(request, db, now) {
  if (!await authenticated(request, db, now)) return json({ error: 'Please sign in.' }, 401);
  const requested = Number(new URL(request.url).searchParams.get('days'));
  const days = [7, 30, 90].includes(requested) ? requested : 30;
  const since = Math.floor(now / 86400000) * 86400000 - (days - 1) * 86400000;
  const queries = [
    ['totals', `SELECT COUNT(DISTINCT session) AS visits, SUM(event = 'page_view') AS views, SUM(event = 'lead_click') AS leadClicks, COUNT(DISTINCT CASE WHEN event = 'form_start' THEN session END) AS formStarts, SUM(event = 'form_submit') AS submissions, SUM(event = 'newsletter_submit') AS newsletter, SUM(event = 'form_error') AS formErrors, SUM(event = 'contact_click') AS contactClicks, SUM(event = 'design_select') AS designSelections FROM analytics_events WHERE ts >= ?`],
    ['daily', `SELECT date(ts / 1000, 'unixepoch') AS date, SUM(event = 'page_view') AS views, COUNT(DISTINCT session) AS visits, SUM(event = 'form_submit') AS submissions FROM analytics_events WHERE ts >= ? GROUP BY date ORDER BY date`],
    ['pages', `SELECT path AS label, COUNT(*) AS count FROM analytics_events WHERE ts >= ? AND event = 'page_view' GROUP BY path ORDER BY count DESC LIMIT 15`],
    ['sources', `SELECT CASE WHEN referrer = '' THEN 'Direct / unknown' ELSE referrer END AS label, COUNT(DISTINCT session) AS count FROM analytics_events WHERE ts >= ? AND event = 'page_view' GROUP BY referrer ORDER BY count DESC LIMIT 10`],
    ['countries', `SELECT CASE WHEN country = '' THEN 'Unknown' ELSE country END AS label, COUNT(DISTINCT session) AS count FROM analytics_events WHERE ts >= ? GROUP BY country ORDER BY count DESC LIMIT 10`],
    ['devices', `SELECT device AS label, COUNT(DISTINCT session) AS count FROM analytics_events WHERE ts >= ? GROUP BY device ORDER BY count DESC`],
    ['actions', `SELECT event, path, target, COUNT(*) AS count FROM analytics_events WHERE ts >= ? AND event <> 'page_view' GROUP BY event, path, target ORDER BY count DESC LIMIT 25`]
  ];
  const rows = await db.batch(queries.map(([,sql]) => db.prepare(sql).bind(since)));
  const out = Object.fromEntries(queries.map(([key], i) => [key, key === 'totals' ? rows[i].results[0] : rows[i].results]));
  for (const key of Object.keys(out.totals)) out.totals[key] = Number(out.totals[key] || 0);
  const installed = await db.prepare("SELECT value FROM analytics_meta WHERE key = 'installed_at'").first();
  return json({ ...out, days, since, installedAt: installed?.value || null, updatedAt: new Date(now).toISOString() });
}

export async function handleAnalytics(context) {
  const { request, env } = context;
  const url = new URL(request.url), route = url.pathname;
  if (!['/api/collect', '/api/admin/login', '/api/admin/logout', '/api/admin/session', '/api/admin/summary', '/api/admin/enquiries', '/api/admin/enquiry'].includes(route)) return json({ error: 'Not found' }, 404);
  if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (request.method === 'POST' && request.headers.get('Origin') !== url.origin) return json({ error: 'Invalid origin' }, 403);
  if (!env.ANALYTICS_DB) return json({ error: 'Analytics storage is not configured.' }, 503);
  const db = env.ANALYTICS_DB, now = Date.now();
  try {
    await ensureEnquiries(db);
    await initialise(db);
    // Daily cleanup is batched and only runs once for each isolate/day.
    const cleanupKey = `cleanup:${Math.floor(now / 86400000)}`;
    if (!schemaReady.get(db).cleanupDay || schemaReady.get(db).cleanupDay !== cleanupKey) {
      schemaReady.get(db).cleanupDay = cleanupKey;
      context.waitUntil(db.batch([
        db.prepare('DELETE FROM analytics_events WHERE ts < ?').bind(now - 90 * 86400000),
        db.prepare('DELETE FROM enquiries WHERE created < ? OR (trashed > 0 AND trashed < ?)').bind(now - 90 * 86400000, now - 30 * 86400000),
        db.prepare('DELETE FROM admin_sessions WHERE expires <= ?').bind(now),
        db.prepare('DELETE FROM analytics_limits WHERE expires <= ?').bind(now)
      ]));
    }
    if (route === '/api/collect' && request.method === 'POST') return await collect(request, db, now);
    if (route === '/api/admin/login' && request.method === 'POST') return await login(request, env, db, now);
    if (route === '/api/admin/session' && request.method === 'GET') return json({ authenticated: await authenticated(request, db, now) });
    if (route === '/api/admin/enquiries' && request.method === 'GET') {
      if (!await authenticated(request, db, now)) return json({error:'Please sign in.'},401);
      const trash=url.searchParams.get('view')==='trash';
      const rows=await db.prepare(`SELECT id,created,kind,payload,delivery,delivery_detail,attempts,last_attempt,trashed FROM enquiries WHERE trashed ${trash?'>':'='} 0 ORDER BY created DESC LIMIT 100`).all();
      return json({enquiries:rows.results.map(row=>({...row,payload:JSON.parse(row.payload)}))});
    }
    if (route === '/api/admin/enquiry' && request.method === 'POST') {
      if (!await authenticated(request, db, now)) return json({error:'Please sign in.'},401);
      const data=await bodyJSON(request);
      if(!/^[a-f0-9-]{36}$/.test(data.id||'')||!['trash','restore','retry'].includes(data.action))return json({error:'Invalid action.'},400);
      const exists=await db.prepare('SELECT id,trashed,delivery FROM enquiries WHERE id=?').bind(data.id).first();
      if(!exists)return json({error:'Enquiry not found.'},404);
      if(data.action==='retry'){
        if(exists.trashed)return json({error:'Restore this enquiry before retrying email.'},400);
        if(!await limit(db,'email-retry:'+await digest(cookieValue(request))+':'+Math.floor(now/600000),10,now+600000))return json({error:'Please wait before retrying more emails.'},429);
        context.waitUntil(deliverEnquiry(env,data.id));
      }else await db.prepare('UPDATE enquiries SET trashed=? WHERE id=?').bind(data.action==='trash'?now:0,data.id).run();
      return json({ok:true});
    }
    if (route === '/api/admin/summary' && request.method === 'GET') return await summary(request, db, now);
    if (route === '/api/admin/logout' && request.method === 'POST') {
      const token = cookieValue(request);
      if (token) await db.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(await digest(token)).run();
      return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    }
    return json({ error: 'Method not allowed' }, 405);
  } catch (error) {
    if (error instanceof SyntaxError || error.message === 'Invalid request') return json({ error: 'Invalid request' }, 400);
    return json({ error: 'Analytics is temporarily unavailable. Please try again.' }, 503);
  }
}
