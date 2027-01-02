import { ENQUIRIES_SCHEMA, ensureEnquiries, deliverEnquiry, relayFor } from './enquiries.mjs';
import { filesFor, openFile, sweepFiles } from './files.mjs';
import { ALERTS_SCHEMA, alertsAction, alertsState, codeAlert, guessingAlert, newPlaceAlert, noticed, runDue } from './alerts.mjs';
import { careForEnquiries, everyMessage, removeForever } from './care.mjs';
import { count, limit, network, networkOf } from './guard.mjs';
import { PUSH_SCHEMA } from './push.mjs';
import { DAY, dayOf, dayReport, dayStart, landings, live, rollup, summary, visitors } from './audience.mjs';
import { CEO, adminLock, doorLock, lockStatus, memberNames, renew } from './lock.mjs';
import { AT_LIST, AT_SIGN_IN, begin, checkCode, connected, finish, giveTicket, setupFits, ticketFits } from './phone-code.mjs';
import { TEAM_COOKIE, handleTrends, trendsDue } from './trends.mjs';
import { SALES_COOKIE, handleSales } from './sales.mjs';
import { blogDue } from './blog-feed.mjs';
import { libraryCare } from './library.mjs';
import { SOCIAL_SCHEMA, handleSocial, socialCare, socialDue } from './social.mjs';
import { SOCIAL2_SCHEMA, handleSocial2, social2Care, social2Due } from './social2.mjs';
import { handleCampaigns } from './campaigns.mjs';
import { handleWhatsAppPanel, whatsappCare, whatsappDue } from './whatsapp.mjs';
import { handleCRMPanel, forgetCRM } from './crm.mjs';
import { AD_SOURCE, CATALOGUE } from './catalogue.mjs';
import { handbookFile, handbookText } from './handbook.mjs';
import { handleDesk } from './desk.mjs';
import { handleCyber } from './cyber/index.mjs';
import { handleSEO } from './seo.mjs';
import { SiteError } from './agent-repository.mjs';
import { handleAgent } from './agent.mjs';
import { clockIn, clockOut, handleHours, hoursCare } from './hours.mjs';
import { NO_PARTNERS, isPartner, partners, setState } from './partners.mjs';
import { handlePeople } from './people.mjs';
import { feedCount, handleFeed } from './ai-feed.mjs';
import { GIVEN, forgetTick, mayOpen, tick, ticks } from './rights.mjs';
import { handleTeamChat } from './team-chat.mjs';
import { handleTeamFiles } from './team-files.mjs';
// All authentication and analytics reads run on Cloudflare, never in the browser. The password lives in lock.mjs.
const EVENTS = new Set(['page_view', 'lead_click', 'form_start', 'form_step', 'form_submit', 'form_error', 'newsletter_submit', 'newsletter_error', 'design_select', 'contact_click', 'widget_open', ...(AD_SOURCE ? ['ad_visit'] : [])]);
// These update the open page view (time and depth) instead of adding a new row.
const CHECK_INS = new Set(['page_ping', 'page_leave']);
const COOKIE = '__Host-cerevik_admin', OWN = '__Host-cerevik_own', PASS = '__Host-cerevik_pass'; // OWN stays on a device that has opened the panel: its visits never count.
/* New or returning: this cookie holds the day of the last visit and nothing else. No number, no name, so nobody can be followed with it.
   It leaves 90 days after the last visit. It is set only after a yes to the cookie question (assets/js/cookies.js, "agreed" in each
   message); everybody else is "cannot tell", and a cookie from before is taken away. */
const SEEN = '__Host-cerevik_seen', SEEN_DAYS = 90;
const SCHEMA_VERSION = '12';
const SCHEMA = [
  ENQUIRIES_SCHEMA,
  `CREATE TABLE IF NOT EXISTS analytics_events (id TEXT PRIMARY KEY, ts INTEGER NOT NULL, event TEXT NOT NULL, session TEXT NOT NULL, path TEXT NOT NULL, target TEXT NOT NULL DEFAULT '', referrer TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', device TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS analytics_events_ts ON analytics_events(ts)`,
  `CREATE TABLE IF NOT EXISTS analytics_daily (day TEXT PRIMARY KEY, audience INTEGER NOT NULL, visits INTEGER NOT NULL, views INTEGER NOT NULL, enquiries INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS admin_access (id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, result TEXT NOT NULL, country TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS admin_access_archive (viewer TEXT NOT NULL, access_id INTEGER NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (viewer, access_id, ts))`,
  `CREATE TABLE IF NOT EXISTS analytics_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS analytics_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  PUSH_SCHEMA, ALERTS_SCHEMA, ...SOCIAL_SCHEMA, ...SOCIAL2_SCHEMA,
  `INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('installed_at', datetime('now'))`
];
// Added after the first release: who (a daily code), time on the page, how far down, the last check-in, whether a person
// touched the page, and how many of its parts were reached.
const COLUMNS = { visitor: "TEXT NOT NULL DEFAULT ''", seconds: 'INTEGER NOT NULL DEFAULT 0', depth: 'INTEGER NOT NULL DEFAULT 0', seen: 'INTEGER NOT NULL DEFAULT 0', human: 'INTEGER NOT NULL DEFAULT 1', parts: 'INTEGER NOT NULL DEFAULT 0', prior: "TEXT NOT NULL DEFAULT ''" };
// prior, on a page view: '' cannot tell, 'new' first visit, a date = the day of the visit before, 'same' = already counted today.
const DAILY_COLUMNS = { fresh: 'INTEGER', back: 'INTEGER' };
const PEOPLE = 'CREATE VIEW IF NOT EXISTS analytics_people AS SELECT * FROM analytics_events WHERE human = 1';
/* The first two days also held robots (one page from a data centre), the owner's own computer and the tests of the form.
   Nothing is deleted; those visits are only marked, and the daily totals are counted again. */
const FIRST_DAYS = [`UPDATE analytics_events SET human = 0 WHERE session IN (SELECT session FROM analytics_events GROUP BY session HAVING
    (COUNT(*) = 1 AND MAX(country) IN ('US', 'IE')) OR (MAX(country) = 'PH' AND MAX(device) = 'Desktop') OR SUM(event IN ('form_start', 'form_step', 'form_submit', 'form_error')) > 0)`, 'DELETE FROM analytics_daily'];
const schemaReady = new WeakMap();
const encoder = new TextEncoder();
const hex = bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, '0')).join('');
const digest = text => crypto.subtle.digest('SHA-256', encoder.encode(text)).then(hex);
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store, private', 'Pragma': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', ...extra } });

async function prepare(db) {
  let version = '';
  try { version = (await db.prepare("SELECT value FROM analytics_meta WHERE key = 'schema'").first())?.value || ''; } catch { /* First run: the tables do not exist yet. */ }
  if (version === SCHEMA_VERSION) return;
  await db.batch(SCHEMA.map(sql => db.prepare(sql)));
  const extend = async (table, columns) => {
    const existing = (await db.prepare(`PRAGMA table_info(${table})`).all()).results.map(c => c.name);
    for (const [name, definition] of Object.entries(columns)) {
      if (existing.includes(name)) continue;
      try { await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`).run(); }
      catch (error) { if (!/duplicate column/i.test(error.message)) throw error; }
    }
    return existing;
  };
  const existing = await extend('analytics_events', COLUMNS), cleaning = existing.includes('visitor') && !existing.includes('human');
  await extend('analytics_daily', DAILY_COLUMNS);
  for (const table of ['admin_sessions', 'admin_access']) await extend(table, { member: "TEXT NOT NULL DEFAULT ''" }); // Who signed in, by first name.
  await extend('social_posts', { contact: 'INTEGER NOT NULL DEFAULT 0' });
  // New and returning visitors can only be told apart from this moment on.
  await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('returning_since', ?)").bind(String(Date.now())).run();
  // Every brief keeps the country it was sent from (enquiries.country) from this moment on.
  await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('lead_country_since', ?)").bind(String(Date.now())).run();
  // Who opens the AI agent or the WhatsApp window is counted from this moment on. The days before cannot say "nobody".
  await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('widgets_since', ?)").bind(String(Date.now())).run();
  await db.batch([PEOPLE, ...(cleaning ? FIRST_DAYS : [])].map(sql => db.prepare(sql)));
  await db.prepare("INSERT INTO analytics_meta (key, value) VALUES ('schema', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(SCHEMA_VERSION).run();
}
export async function initialise(db) {
  if (!schemaReady.has(db)) {
    const ready = prepare(db).then(() => renew(db)).catch(error => { schemaReady.delete(db); throw error; });
    schemaReady.set(db, ready);
  }
  await schemaReady.get(db);
}

function cookieValue(request, name = COOKIE) {
  return (request.headers.get('Cookie') || '').split(';').map(s => s.trim()).find(s => s.startsWith(name + '='))?.slice(name.length + 1) || '';
}
const ownDevice = `${OWN}=1; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=34560000`;
/** What this device looked at today, before it signed in, is no audience either. */
const forgetOwn = async (request, db, now) => db.prepare('UPDATE analytics_events SET human = 0 WHERE visitor = ? AND ts >= ? AND human = 1').bind(await visitorCode(request, db, now), dayStart(dayOf(now))).run();
/** The time the sign-in ends, or 0 when nobody is signed in. */
async function authenticated(request, db, now) {
  const token = cookieValue(request);
  if (!/^[a-f0-9]{64}$/.test(token)) return 0;
  const session = await db.prepare('SELECT expires FROM admin_sessions WHERE token = ? AND expires > ?').bind(await digest(token), now).first();
  return Number(session?.expires || 0);
}
/** The first name of whoever is signed in, or ''. */
const memberOf = async (request, db, now) => (await db.prepare('SELECT member FROM admin_sessions WHERE token = ? AND expires > ?').bind(await digest(cookieValue(request)), now).first())?.member || '';
export const countryOf = request => /^[A-Z]{2}$/.test(request.cf?.country || '') ? request.cf.country : '';
function deviceOf(request) {
  const ua = request.headers.get('User-Agent') || '';
  return /ipad|tablet/i.test(ua) ? 'Tablet' : /mobile|android|iphone/i.test(ua) ? 'Mobile' : 'Desktop';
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

/* People are counted without cookies: a code made from the network, the browser and a random key.
   The key changes every midnight and the old one is deleted, so a code cannot be traced back or followed to another day. */
async function visitorCode(request, db, now) {
  return (await digest(`${await dayKey(db, now)}:${network(request.headers.get('CF-Connecting-IP') || 'unknown')}:${request.headers.get('User-Agent') || ''}`)).slice(0, 16);
}
async function dayKey(db, now) {
  const state = schemaReady.get(db), day = dayOf(now);
  if (state.keyDay !== day) {
    await db.prepare('INSERT OR IGNORE INTO analytics_meta (key, value) VALUES (?, ?)').bind(`visitor:${day}`, random()).run();
    state.key = (await db.prepare('SELECT value FROM analytics_meta WHERE key = ?').bind(`visitor:${day}`).first()).value;
    state.keyDay = day;
  }
  return state.key;
}
/** For the assistant: a few questions in ten minutes, some more in a day, and one ceiling for the whole website. */
export async function chatAllowed(request, db, now, { burst, daily, everyone }) {
  await initialise(db);
  const who = (await digest(`chat:${await dayKey(db, now)}:${network(request.headers.get('CF-Connecting-IP') || 'unknown')}`)).slice(0, 24);
  const slot = Math.floor(now / 600000), today = new Date(now).toISOString().slice(0, 10); // Cloudflare's free amount starts again at 00:00 UTC.
  return await limit(db, `chat:${who}:${slot}`, burst, now + 600000) && await limit(db, `chat:${who}:${today}`, daily, now + DAY) && await limit(db, `chat:everyone:${today}`, everyone, now + DAY);
}
/** For the films of the AI Creative Lab: its own small numbers first, and then one of the assistant's answers of the day, because both share the free amount. */
export async function labAllowed(request, db, now, { burst, daily, total, everyone }) {
  await initialise(db);
  const who = (await digest(`lab:${await dayKey(db, now)}:${network(request.headers.get('CF-Connecting-IP') || 'unknown')}`)).slice(0, 24);
  const slot = Math.floor(now / 600000), today = new Date(now).toISOString().slice(0, 10);
  return await limit(db, `lab:${who}:${slot}`, burst, now + 600000) && await limit(db, `lab:${who}:${today}`, daily, now + DAY) && await limit(db, `lab:everyone:${today}`, total, now + DAY) && await limit(db, `chat:everyone:${today}`, everyone, now + DAY);
}

const seenCookie = (value, days) => ({ 'Set-Cookie': `${SEEN}=${value}; Path=/; Secure; SameSite=Lax; Max-Age=${days * 86400}` });
/** What the cookie says about this visitor, and the header that keeps it up to date once a person has touched the page. */
function lastVisit(request, now, agreed) {
  const kept = cookieValue(request, SEEN), today = dayOf(now);
  if (!agreed) return { prior: '', header: () => kept ? seenCookie('', 0) : {} };
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(kept) && kept >= dayOf(now - (SEEN_DAYS + 1) * DAY);
  return { prior: !valid ? 'new' : kept < today ? kept : 'same', header: () => kept === today ? {} : seenCookie(today, SEEN_DAYS) };
}

const uuid = value => /^[a-f0-9-]{36}$/.test(value || '');
/** Before the cookie question is answered the browser keeps no number of the visit, so the pages of the last half hour are joined by the code of the day. */
const visitOf = async (db, code, now) => (await db.prepare('SELECT session FROM analytics_events WHERE visitor = ? AND ts > ? AND MAX(ts, seen) > ? ORDER BY ts DESC LIMIT 1').bind(code, now - 7200000, now - 1800000).first())?.session;
const whole = (value, maximum) => Math.max(0, Math.min(maximum, Math.round(Number(value) || 0)));

async function collect({ request, env, waitUntil }, db, now) {
  // Staff visits and automated browser agents do not contribute to visitor totals.
  if (cookieValue(request) || cookieValue(request, OWN) || cookieValue(request, TEAM_COOKIE) || cookieValue(request, SALES_COOKIE) || /bot|crawler|spider|headless|lighthouse/i.test(request.headers.get('User-Agent') || '')) return json({ ok: true });
  const data = await bodyJSON(request), checkIn = CHECK_INS.has(data.event);
  if (!checkIn && !EVENTS.has(data.event) || !validPath(data.path) || !uuid(data.session) || !uuid(data.id)) return json({ error: 'Invalid event' }, 400);
  const agreed = data.agreed === 1, last = lastVisit(request, now, agreed);
  // One place can never use up the free writes of a day, which the forms need too.
  if (!await limit(db, `collect:${await digest(`${networkOf(request)}:${dayOf(now)}`)}`, 3000, now + DAY)) return json({ error: 'Too many events' }, 429);
  if (checkIn) {
    if (!agreed) data.session = (await db.prepare("SELECT session FROM analytics_events WHERE id = ? AND event = 'page_view'").bind(data.id).first())?.session || data.session;
    // The time can never be longer than the page has really been open.
    await db.prepare(`UPDATE analytics_events SET seconds = MAX(seconds, MIN(?1, CAST((?2 - ts) / 1000 AS INTEGER) + 3)), depth = MAX(depth, ?3), seen = ?4, parts = MAX(parts, ?8)
      WHERE id = ?5 AND session = ?6 AND event = 'page_view' AND ts > ?7`).bind(whole(data.seconds, 3600), now, whole(data.depth, 100), data.event === 'page_ping' ? now : 0, data.id, data.session, now - DAY, whole(data.parts, 100)).run();
    const awake = data.human === 1 && await wake(db, data.session, now);
    // A yes on this page: from here on the visit is a new or a returning one.
    if (agreed && data.human === 1 && last.prior && last.prior !== 'same') await db.prepare("UPDATE analytics_events SET prior = ? WHERE id = ? AND session = ? AND event = 'page_view' AND prior = ''").bind(last.prior, data.id, data.session).run();
    if (data.human === 1) waitUntil(noticed(env, db, now, { event: data.event, session: data.session, country: countryOf(request), path: data.path, awake }).catch(() => {}));
    return json({ ok: true }, 200, data.human === 1 ? last.header() : {});
  }
  const validTarget = typeof data.target === 'string' && /^[a-z0-9_./:-]{0,100}$/i.test(data.target) ? data.target : '';
  const landing = data.path.replace(/^\/ar\//,'/').replace(/\.html$|\/$/g,'');
  const target = data.event === 'page_view' ? (CATALOGUE.some(p => p.kind === 'landing' && p.path === landing) && /^campaign:(linkedin|instagram|facebook|tiktok)$/.test(validTarget) ? validTarget : '') : validTarget;
  const referrer = typeof data.referrer === 'string' && /^[a-z0-9.-]{0,150}$/i.test(data.referrer) ? data.referrer.toLowerCase() : '';
  // A page counts once somebody touches it: moves, scrolls, taps or types. Anything else a visitor does is a touch in itself.
  const code = await visitorCode(request, db, now);
  if (!agreed) data.session = await visitOf(db, code, now) || data.session;
  const view = data.event === 'page_view', known = view && await db.prepare('SELECT 1 AS yes FROM analytics_events WHERE session = ? AND human = 1 AND ts > ? LIMIT 1').bind(data.session, now - DAY).first();
  await db.prepare('INSERT OR IGNORE INTO analytics_events (id, ts, event, session, path, target, referrer, country, device, visitor, seen, human, prior) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(data.id, now, data.event, data.session, data.path, target, referrer, countryOf(request), deviceOf(request), code, view ? now : 0, view && !known ? 0 : 1,
      // A visit that is still going on after midnight is no return.
      !view ? '' : known && /^\d/.test(last.prior) ? 'same' : last.prior).run();
  if (!view) { await wake(db, data.session, now); waitUntil(noticed(env, db, now, { event: data.event, session: data.session, country: countryOf(request), path: data.path, target }).catch(() => {})); }
  return json(agreed ? { ok: true } : { ok: true, session: data.session }, 200, view && !known ? {} : last.header());
}

/** The first touch turns the whole visit into a person. True when it was the first one. */
const wake = async (db, session, now) => Number((await db.prepare('UPDATE analytics_events SET human = 1 WHERE session = ? AND human = 0 AND ts > ?').bind(session, now - DAY).run()).meta?.changes || 0) > 0;

/** One try with a password. Tries are counted for each place and each user, so colleagues in one office do not lock each other out.
    `check` gives what the password opens, or nothing. Answers with { found } or with { refused: the answer to send }. */
async function tryPassword(request, env, db, now, later, lock, { user, who, check, says = user ? 'The user or the password is not right.' : 'Incorrect password.' }) {
  const address = networkOf(request), bucket = Math.floor(now / 900000);
  const key = await digest(`${address}:${bucket}:${lock.salt}:${user}`), dayKey = `login-day:${await digest(`${address}:${dayOf(now)}:${lock.salt}`)}`;
  const log = (result, name = who) => db.prepare('INSERT INTO admin_access (ts, result, country, device, member) VALUES (?, ?, ?, ?, ?)').bind(now, result, countryOf(request), deviceOf(request), name).run();
  const tries = await count(db, `login:${key}`, now + 900000);
  if (tries > 5) { if (tries === 6) await log('locked'); return { refused: json({ error: 'Too many attempts. Please wait 15 minutes.' }, 429, { 'Retry-After': '900' }) }; }
  // Forty wrong passwords in one day close the door for that address until the next day.
  const wrong = await db.prepare('SELECT count FROM analytics_limits WHERE key = ?').bind(dayKey).first();
  if (Number(wrong?.count || 0) >= 40) return { refused: json({ error: 'Too many wrong passwords today. Please try again tomorrow.' }, 429, { 'Retry-After': '86400' }) };
  const found = await check();
  if (found) { await db.prepare('DELETE FROM analytics_limits WHERE key = ?').bind(`login:${key}`).run(); return { found, log }; }
  const mine = await count(db, dayKey, now + DAY), all = await count(db, `login-all:${dayOf(now)}`, now + DAY); await log('refused');
  later(guessingAlert(env, db, now, { mine, all, place: dayKey.slice(-12), country: countryOf(request), device: deviceOf(request) }));
  return { refused: json({ error: says }, 401) };
}
/** The second step, after the right password of the CEO. Gives nothing when the code is right, else the answer to send. */
async function secondStep(request, env, db, now, later, code, log) {
  if (code === undefined) return json({ need: 'code' });
  if (!typed(code)) return json({ error: 'Invalid login' }, 400);
  // Six digits can be guessed, so wrong codes are counted for one place and for everywhere together. Only who knows the password gets this far.
  const here = `code:${await digest(`${networkOf(request)}:${Math.floor(now / 900000)}`)}`, everywhere = `code-all:${dayOf(now)}`;
  const past = async key => Number((await db.prepare('SELECT count FROM analytics_limits WHERE key = ?').bind(key).first())?.count || 0);
  if (await past(everywhere) >= 40 || await count(db, here, now + 900000) > 6) return json({ error: 'Too many wrong codes. Please wait 15 minutes, or until tomorrow.' }, 429, { 'Retry-After': '900' });
  if (await setupFits(db, code, now)) return json({ need: 'app', setup: true });
  const found = await checkCode(db, code, now);
  if (found === 'right') { await db.prepare('DELETE FROM analytics_limits WHERE key = ?').bind(here).run(); return null; }
  if (found === 'used') return json({ error: 'This code was used already. Please wait for the next one.' }, 401);
  const all = await count(db, everywhere, now + DAY); await log('code');
  if (all === 3 || all === 10) later(codeAlert(env, db, now, { all, country: countryOf(request), device: deviceOf(request) }));
  return json({ error: 'This code is not right.' }, 401);
}
/** Connects the phone of the CEO: the password gives the key for the app, and a first code from the app finishes it. While a phone is
    connected, another one needs a setup code too. */
async function connectPhone(request, env, db, now, later) {
  const lock = await adminLock(env, db), data = await bodyJSON(request);
  if (!lock) return json({ error: 'Admin login is awaiting secure configuration.' }, 503);
  if (!typed(data.password) || data.setup !== undefined && !typed(data.setup) || data.code !== undefined && !typed(data.code)) return json({ error: 'Invalid login' }, 400);
  const { refused, log } = await tryPassword(request, env, db, now, later, lock, { user: '', who: CEO, check: () => lock.member('', data.password.trim()) });
  if (refused) return refused;
  if (await count(db, `setup:${await digest(`${networkOf(request)}:${Math.floor(now / 900000)}`)}`, now + 900000) > 12) return json({ error: 'Too many attempts. Please wait 15 minutes.' }, 429, { 'Retry-After': '900' });
  if (await connected(db) && !await setupFits(db, data.setup || '', now)) { await log('code'); return json({ error: 'A phone is connected already.' }, 401); }
  if (data.code === undefined) return json(await begin(db, now));
  const backup = await finish(db, data.code, now); if (!backup) return json({ error: 'This code is not right. Type the newest one from the app.' }, 401);
  await log('phone'); return json({ backup });
}
const typed = value => typeof value === 'string' && value.length <= 256;

/** The first box: one password for the whole team, before anybody signs in. Gives nothing when it is right, else the answer to send. */
async function firstDoor(request, env, db, now, later, lock, password) {
  const door = await doorLock(db); if (!door) return json({ error: 'Admin login is awaiting secure configuration.' }, 503);
  if (!typed(password)) return json({ error: 'Invalid login' }, 400);
  return (await tryPassword(request, env, db, now, later, lock, { user: 'first door', who: '', says: 'This is not the team password. Your own password comes in the next step.', check: () => door.fits(password.trim()) })).refused || null;
}
/** The right password of the team gives this browser a pass for 8 hours, so the box comes once and not on every picture. */
async function givePass(db, now) {
  const token = random(), hours = 8; await count(db, `pass:${await digest(token)}`, now + hours * 3600000);
  return json({ ok: true }, 200, { 'Set-Cookie': `${PASS}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${hours * 3600}` });
}
async function hasPass(request, db, now) {
  const token = cookieValue(request, PASS);
  return !!token && !!await db.prepare('SELECT 1 AS yes FROM analytics_limits WHERE key = ? AND expires > ?').bind(`pass:${await digest(token)}`, now).first();
}
/** Everybody signs in with a user and a password of their own. Without a user it is the CEO. */
async function login(request, env, db, now, later) {
  const lock = await adminLock(env, db);
  if (!lock) return json({ error: 'Admin login is awaiting secure configuration.' }, 503);
  const data = await bodyJSON(request), user = data.user === undefined ? '' : typed(data.user) ? data.user.trim().toLowerCase() : null;
  if (!typed(data.password) || user === null || data.user !== undefined && !user) return json({ error: 'Invalid login' }, 400);
  if (!await hasPass(request, db, now)) return json({ error: 'Please type the team password first.' }, 403);
  const { found: member, log, refused } = await tryPassword(request, env, db, now, later, lock, { user, who: user ? '' : CEO, check: () => lock.member(user, data.password.trim()) });
  if (refused) return refused;
  if (member === CEO && AT_SIGN_IN && await connected(db)) { const stop = await secondStep(request, env, db, now, later, data.code, log); if (stop) return stop; }
  const token = random(), session = await digest(token), expires = now + 8 * 3600000;
  await db.prepare('INSERT INTO admin_sessions (token, expires, member) VALUES (?, ?, ?)').bind(session, expires, member).run();
  // The sealed owner's login is the only account with no username. Bind that fact to this session.
  // Old sessions and failed writes require a fresh sign-in for Cyber Intelligence only.
  if (!user && member === CEO) await count(db, 'cyber:owner:' + session, expires).catch(() => {});
  await clockIn(request, db, now, { session, member, expires }).catch(() => {}); // The clock never keeps anybody out; the first beat of the page starts it as well.
  later(newPlaceAlert(env, db, now, { country: countryOf(request), device: deviceOf(request) }));
  await log('opened', member); await forgetOwn(request, db, now);
  const answer = json({ ok: true, expires: now + 8 * 3600000, member }, 200, { 'Set-Cookie': `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800` });
  answer.headers.append('Set-Cookie', ownDevice);
  return answer;
}
/** The page with every user and password. The password of the CEO opens it, every time again; being signed in is not enough. With AT_LIST
    it also asks for a code from his phone, and stays closed until a phone is connected. */
async function credentials(request, env, db, now, later) {
  const lock = await adminLock(env, db), data = await bodyJSON(request);
  if (!lock) return json({ error: 'Admin login is awaiting secure configuration.' }, 503);
  if (!typed(data.password)) return json({ error: 'Invalid login' }, 400);
  const { found, log, refused } = await tryPassword(request, env, db, now, later, lock, { user: '', who: CEO, check: () => lock.list(data.password.trim()) });
  if (refused) return refused;
  if (AT_LIST && !await connected(db)) return json({ need: 'app' });
  return AT_LIST && await secondStep(request, env, db, now, later, data.code, log) || json({ team: found, ticket: await giveTicket(db, now) });
}
/** Deletes a member: the login, the password and every open session. Only out of the open list, and only with the password of the CEO. */
async function removeMember(request, env, db, now, later) {
  const lock = await adminLock(env, db), data = await bodyJSON(request);
  if (!lock?.remove) return json({ error: 'Admin login is awaiting secure configuration.' }, 503);
  if (!typed(data.password) || !typed(data.user) || !data.user || !typed(data.ticket)) return json({ error: 'Invalid request' }, 400);
  if (!await ticketFits(db, data.ticket, now)) return json({ error: 'This page was open too long. Close it and open it again.' }, 403);
  const { refused } = await tryPassword(request, env, db, now, later, lock, { user: '', who: CEO, check: () => lock.member('', data.password.trim()) });
  if (refused) return refused;
  const done = await lock.remove(data.user, data.password.trim()); if (!done) return json({ error: 'This member is not in the list any more.' }, 404);
  await forgetTick(db, done.name);
  await forgetCRM(db, done.name);
  await db.prepare('INSERT INTO admin_access (ts, result, country, device, member) VALUES (?, ?, ?, ?, ?)').bind(now, 'removed', countryOf(request), deviceOf(request), done.name).run();
  return json({ team: done.team });
}

async function access(request, db, now, expires, member) {
  const may = await mayOpen(db, member, await digest(cookieValue(request)));
  // Who signed in, and from where, stands under Settings. It does not leave the server for anybody else.
  if (!may.includes('settings')) return { log: [], archived: [], sessions: 0, refused: 0, expires, member, may };
  const [recent, archive, counts] = await db.batch([
    db.prepare(`SELECT a.id, a.ts, a.result, a.country, a.device, a.member,
      EXISTS(SELECT 1 FROM admin_access_archive h WHERE h.viewer = ? AND h.access_id = a.id AND h.ts = a.ts) AS archived
      FROM admin_access a ORDER BY a.ts DESC, a.id DESC LIMIT 12`).bind(member),
    db.prepare(`SELECT a.id, a.ts, a.result, a.country, a.device, a.member
      FROM admin_access a JOIN admin_access_archive h ON h.access_id = a.id AND h.ts = a.ts
      WHERE h.viewer = ? ORDER BY a.ts DESC, a.id DESC LIMIT 12`).bind(member),
    db.prepare("SELECT (SELECT COUNT(*) FROM admin_sessions WHERE expires > ?1) AS sessions, (SELECT COUNT(*) FROM admin_access WHERE result NOT IN ('opened', 'phone', 'removed') AND ts > ?2) AS refused").bind(now, now - DAY)
  ]);
  return { log: recent.results.filter(e => !e.archived), archived: archive.results, sessions: Number(counts.results[0].sessions), refused: Number(counts.results[0].refused), expires, member, may };
}

export async function handleAnalytics(context) {
  const { request, env } = context;
  const url = new URL(request.url), route = url.pathname;
  if (route === '/api/admin/cyber') {
    const db = env.ANALYTICS_DB;
    if (!db) return json({error:'STORAGE'},503);
    try {
      const session = await digest(cookieValue(request));
      const owner = async () => {
        if (!await authenticated(request, db, Date.now())) return 401;
        const proof = await db.prepare('SELECT 1 AS ok FROM analytics_limits WHERE key = ? AND expires > ?').bind('cyber:owner:' + session, Date.now()).first();
        return proof && await memberOf(request, db, Date.now()) === CEO ? 0 : 403;
      };
      return await handleCyber({request, env, db, owner, session, json});
    } catch { return json({error:'STORAGE'},503); }
  }
  if (!['/api/collect', '/api/admin/login', '/api/admin/door', '/api/admin/credentials', '/api/admin/phone', '/api/admin/member', '/api/admin/logout', '/api/admin/session', '/api/admin/lock', '/api/admin/alerts', '/api/admin/access-view', '/api/pulse', '/api/admin/partnerships', '/api/admin/summary', '/api/admin/day', '/api/admin/visitors', '/api/admin/live', '/api/admin/enquiries', '/api/admin/enquiry', '/api/admin/backup', '/api/admin/file', '/api/admin/handbook', '/api/admin/handbook/file', '/api/admin/hours', '/api/admin/chat', '/api/admin/files', '/api/admin/people', '/api/admin/feed', '/api/admin/rights', '/api/admin/tasks', '/api/admin/report', '/api/admin/report/file', '/api/admin/social', '/api/admin/social/file', '/api/admin/social2', '/api/admin/social2/file', '/api/admin/social2/media', '/api/admin/campaigns', '/api/admin/whatsapp', '/api/admin/crm', '/api/admin/agent', '/api/admin/agent/ask', '/api/admin/agent/site', '/api/admin/agent/github', '/api/admin/seo', '/api/trends', '/api/trends/login', '/api/trends/logout', '/api/sales', '/api/sales/login', '/api/sales/logout', '/api/sales/handbook', '/api/sales/handbook/file'].includes(route)) return json({ error: 'Not found' }, 404);
  if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (request.method === 'POST' && request.headers.get('Origin') !== url.origin) return json({ error: 'Invalid origin' }, 403);
  if (!env.ANALYTICS_DB) return json({ error: 'Analytics storage is not configured.' }, 503);
  const db = env.ANALYTICS_DB, now = Date.now();
  /** Nothing when whoever asks may open this page of the panel (rights.mjs), else the answer to send. */
  const shut = async page => !await authenticated(request, db, now) ? json({ error: 'Please sign in.' }, 401) : (await mayOpen(db, await memberOf(request, db, now))).includes(page) ? null : json({ error: GIVEN.includes(page) ? `Only ${CEO} and the members he has chosen can open this.` : `Only ${CEO} can open this.` }, 403);
  /** Partnership applications are for the CEO. Everybody else gets every list without them. */
  const seesPartners = async () => (await mayOpen(db, await memberOf(request, db, now))).includes('partnerships');
  try {
    await ensureEnquiries(db);
    await initialise(db);
    // Daily cleanup is batched and only runs once for each isolate/day.
    const cleanupKey = `cleanup:${dayOf(now)}`;
    if (!schemaReady.get(db).cleanupDay || schemaReady.get(db).cleanupDay !== cleanupKey) {
      schemaReady.get(db).cleanupDay = cleanupKey;
      context.waitUntil(rollup(db, now).then(() => db.batch([
        db.prepare('DELETE FROM analytics_events WHERE ts < ?').bind(now - 90 * DAY),
        db.prepare("DELETE FROM analytics_meta WHERE key LIKE 'visitor:%' AND key < ?").bind(`visitor:${dayOf(now)}`),
        db.prepare('DELETE FROM admin_access WHERE ts < ?').bind(now - 90 * DAY),
        db.prepare('DELETE FROM admin_access_archive WHERE ts < ?').bind(now - 90 * DAY),
        db.prepare('DELETE FROM admin_sessions WHERE expires <= ?').bind(now),
        db.prepare('DELETE FROM analytics_limits WHERE expires <= ?').bind(now)
      ])).then(() => Promise.allSettled([sweepFiles(env, now), socialCare(env, db, now), social2Care(env, db, now), libraryCare(env, db, now), whatsappCare(db, now), hoursCare(db, now)])).catch(() => {}));
    }
    if (schemaReady.get(db).careHour !== Math.floor(now / 3600000)) { schemaReady.get(db).careHour = Math.floor(now / 3600000); context.waitUntil(careForEnquiries(env, db, now).catch(() => {})); }
    // A visitor, the open panel or a clock outside: each of them starts what is waiting (the report, emails to try again).
    context.waitUntil(runDue(env, db, now).catch(() => {}));
    context.waitUntil(whatsappDue(env, db, now).catch(() => {}));
    if (route === '/api/pulse' && request.method === 'GET') {
      await Promise.allSettled([socialDue(env, db, now), social2Due(env, db, now)]);
      context.waitUntil(trendsDue(env, db, now).catch(() => {})); // Collects the AI videos and the AI news too.
      context.waitUntil(blogDue(env, db, now).catch(() => {}));
      return json({ ok: true, feed: await feedCount(db).catch(() => null) });
    }
    context.waitUntil(socialDue(env, db, now).catch(() => {}));
    context.waitUntil(social2Due(env, db, now).catch(() => {}));
    if (route === '/api/collect' && request.method === 'POST') return await collect({ request, env, waitUntil: promise => context.waitUntil(promise) }, db, now);
    if (route === '/api/admin/login' && request.method === 'POST') return await login(request, env, db, now, promise => context.waitUntil(promise.catch(() => {})));
    if (route === '/api/admin/credentials' && request.method === 'POST') return await credentials(request, env, db, now, promise => context.waitUntil(promise.catch(() => {})));
    if (route === '/api/admin/phone' && request.method === 'POST') return await connectPhone(request, env, db, now, promise => context.waitUntil(promise.catch(() => {})));
    if (route === '/api/admin/member' && request.method === 'POST') return await removeMember(request, env, db, now, promise => context.waitUntil(promise.catch(() => {})));
    if (route === '/api/admin/door' && request.method === 'POST') {
      const lock = await adminLock(env, db); if (!lock) return json({ error: 'Admin login is awaiting secure configuration.' }, 503);
      return await firstDoor(request, env, db, now, promise => context.waitUntil(promise.catch(() => {})), lock, (await bodyJSON(request)).password) || await givePass(db, now);
    }
    if (route === '/api/admin/lock' && request.method === 'GET') return json(await lockStatus(env, db));
    if (route === '/api/admin/session' && request.method === 'GET') { const expires = await authenticated(request, db, now); return json({ authenticated: expires > 0, expires, members: await memberNames(db), door: await hasPass(request, db, now) }); }
    // Who may use Social media. Only the CEO sees the list and changes it.
    if (route === '/api/admin/rights') {
      if (!await authenticated(request, db, now)) return json({ error: 'Please sign in.' }, 401);
      if (await memberOf(request, db, now) !== CEO) return json({ error: `Only ${CEO} can open this.` }, 403);
      const done = request.method === 'GET' ? await ticks(db) : await tick(db, await bodyJSON(request));
      return json(done, done.error ? 400 : 200);
    }
    // This only changes the signed-in owner's view. The audit log, refusal counts, alerts and session records are untouched.
    if (route === '/api/admin/access-view') {
      const no = await shut('settings'); if (no) return no;
      const member = await memberOf(request, db, now), expires = await authenticated(request, db, now);
      if (request.method === 'GET') return json(await access(request, db, now, expires, member));
      const body = await bodyJSON(request), action = body.action;
      if (!['archive', 'restore'].includes(action) || !Array.isArray(body.ids) || !body.ids.length || body.ids.length > 12 ||
          body.ids.some(e => !e || !Number.isSafeInteger(e.id) || !Number.isSafeInteger(e.ts) || e.id <= 0 || e.ts <= 0)) return json({ error: 'Choose up to 12 login entries.' }, 400);
      const current = await access(request, db, now, expires, member), available = action === 'archive' ? current.log : current.archived;
      const entries = body.ids.filter((e, i, all) => all.findIndex(v => v.id === e.id && v.ts === e.ts) === i && available.some(v => v.id === e.id && v.ts === e.ts));
      if (entries.length) await db.batch(entries.map(e => action === 'archive'
        ? db.prepare('INSERT OR IGNORE INTO admin_access_archive (viewer, access_id, ts) VALUES (?, ?, ?)').bind(member, e.id, e.ts)
        : db.prepare('DELETE FROM admin_access_archive WHERE viewer = ? AND access_id = ? AND ts = ?').bind(member, e.id, e.ts)));
      return json(await access(request, db, now, expires, member));
    }
    if (route === '/api/admin/alerts') {
      const no = await shut('settings'); if (no) return no;
      if (request.method === 'GET') return json(await alertsState(env, db));
      const done = await alertsAction(env, db, now, await bodyJSON(request));
      return json(done, done.error ? 400 : 200);
    }
    // The two pages for the team, each with a password of its own (team-door.mjs).
    if (route.startsWith('/api/trends') || route.startsWith('/api/sales')) {
      const sales = route.startsWith('/api/sales'), tools = { json, cookieValue, digest, random, bodyJSON, limit: (key, maximum, expires) => limit(db, key, maximum, expires), count: (key, expires) => count(db, key, expires),
        guessed: found => context.waitUntil(guessingAlert(env, db, now, { ...found, door: sales ? 'sales' : 'team', country: countryOf(request), device: deviceOf(request) }).catch(() => {})), address: networkOf(request), owner: await authenticated(request, db, now) > 0 };
      return sales ? await handleSales({ request, env, url }, db, now, route, tools) : await handleTrends({ request, env, waitUntil: promise => context.waitUntil(promise) }, db, now, route, tools);
    }
    if (['/api/admin/social2', '/api/admin/social2/file', '/api/admin/social2/media'].includes(route)) {
      if (!await authenticated(request, db, now)) return json({ error: 'Please sign in.' }, 401);
      if (await memberOf(request, db, now) !== CEO) return json({ error: 'Only Alvin can open Buffer Account 2.' }, 403);
      const done = await handleSocial2({ request, env, owner: true }, db, now, route);
      return done instanceof Response ? done : json(done, done.error ? 400 : 200);
    }
    if (route === '/api/admin/social' || route === '/api/admin/social/file') {
      const no = await shut('social'); if (no) return no;
      const member = await memberOf(request, db, now), done = await handleSocial({ request, env, member, owner: member === CEO, waitUntil: promise => context.waitUntil(promise) }, db, now, route); if (done instanceof Response) return done;
      return json(done, done.error ? 400 : 200);
    }
    if (route === '/api/admin/campaigns') {
      const no = await shut('ads'); if (no) return no;
      const done = await handleCampaigns({ request, env }, db, now); if (done instanceof Response) return done;
      return json(done, done.error ? 400 : 200);
    }
    if (route === '/api/admin/seo') {
      const no = await shut('seo'); if (no) return no;
      if (request.method !== 'POST') return json({error:'Use the SEO panel.'},405);
      try {
        const data = await bodyJSON(request);
        return json(await handleSEO({request, env, session:await digest(cookieValue(request)), owner:await memberOf(request,db,now) === CEO,
          stillOwner:async () => await memberOf(request,db,Date.now()) === CEO},db,data));
      } catch(e) {
        if(e instanceof SiteError) return json({error:e.message},e.status);
        return json({error:'Could not complete this check. Verify the public page or connection and try again.'},502);
      }
    }
    // Everybody in the team may ask the agent. Its page, with the website editor, is for whoever may open it (agent.mjs).
    if (route === '/api/admin/agent' || route.startsWith('/api/admin/agent/')) {
      const member = await authenticated(request, db, now) ? await memberOf(request, db, now) : '';
      if (!member) return json({ error: 'Please sign in.' }, 401);
      if (route !== '/api/admin/agent/ask') { const no = await shut('agent'); if (no) return no; }
      const done = await handleAgent({ request, env, waitUntil: promise => context.waitUntil(promise),
        session: await digest(cookieValue(request)), member, owner: member === CEO, may: await mayOpen(db, member, await digest(cookieValue(request))),
        stillOwner: async () => await memberOf(request, db, Date.now()) === CEO }, db, now, route); if (done instanceof Response) return done;
      const { status = 200, ...said } = done; return json(said, status);
    }
    // The chat of the team and the files members send each other (team-chat.mjs, team-files.mjs). Both need to know who it is.
    if (route === '/api/admin/chat' || route === '/api/admin/files') {
      const member = await authenticated(request, db, now) ? await memberOf(request, db, now) : '';
      if (!member) return json({ error: 'Please sign in.' }, 401);
      const done = route.endsWith('/files') ? await handleTeamFiles({ request, env, url }, db, now, { member, bodyJSON }) : await handleTeamChat({ request, env, url }, db, now, { member, session: await digest(cookieValue(request)), members: await memberNames(db) });
      if (done instanceof Response) return done;
      const { status = 200, ...said } = done; return json(said, status);
    }
    if (route === '/api/admin/crm') {
      const member = await authenticated(request, db, now) ? await memberOf(request, db, now) : '';
      return await handleCRMPanel({request,env,db,member,now,bodyJSON});
    }
    if (route === '/api/admin/whatsapp') {
      if (!await authenticated(request, db, now)) return json({ error: 'Please sign in.' }, 401);
      // Messages shows the chat behind a message, and everybody may answer there. The agent itself stands under Settings.
      const chat = request.method === 'GET' ? Boolean(url.searchParams.get('chat')) : ['quiet', 'private'].includes((await request.clone().json().catch(() => null))?.action);
      if (!chat) { const no = await shut('settings'); if (no) return no; }
      const done = await handleWhatsAppPanel({ request, env, member: await memberOf(request, db, now) }, db, now);
      return json(done, done.error ? 400 : 200);
    }
    if (route === '/api/admin/enquiries' && request.method === 'GET') {
      if (!await authenticated(request, db, now)) return json({error:'Please sign in.'},401);
      const trash=url.searchParams.get('view')==='trash',mine=await seesPartners()?'':` AND ${NO_PARTNERS}`;
      const rows=await db.prepare(`SELECT id,created,kind,payload,delivery,delivery_detail,attempts,last_attempt,trashed FROM enquiries WHERE trashed ${trash?'>':'='} 0${mine} ORDER BY delivery='held',created DESC LIMIT 200`).all();
      const files=await filesFor(db,trash);
      const saved=await db.prepare("SELECT value FROM analytics_meta WHERE key='copy:saved'").first();
      const total=trash?Number((await db.prepare(`SELECT COUNT(*) AS n FROM enquiries WHERE trashed > 0${mine}`).first())?.n||0):0;
      return json({now,total,saved:Number(saved?.value||0),enquiries:rows.results.map(row=>({...row,payload:JSON.parse(row.payload),files:files[row.id]||[]}))});
    }
    if (route === '/api/admin/backup' && request.method === 'GET') {
      if (!await authenticated(request, db, now)) return json({error:'Please sign in.'},401);
      return new Response(await everyMessage(db, now, await seesPartners()), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="cerevik-messages-${dayOf(now)}.csv"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow' } });
    }
    // The applications of partners (partners.mjs).
    if (route === '/api/admin/partnerships') {
      const no = await shut('partnerships'); if (no) return no;
      if (request.method === 'GET') return json(await partners(db, now));
      const done = await setState(db, now, await bodyJSON(request)), { status = done.error ? 400 : 200, ...said } = done; return json(said, status);
    }
    // The sales handbook is for the team. Its texts and PDFs leave the server only for somebody who is signed in.
    if (route.startsWith('/api/admin/handbook') && request.method === 'GET') return !await authenticated(request, db, now) ? json({error:'Please sign in.'},401) : route.endsWith('/file') ? handbookFile(env, url) : handbookText(env, url);
    // The working hours of the team (hours.mjs).
    if (route === '/api/admin/hours') {
      const expires = await authenticated(request, db, now); if (!expires) return json({ error: 'Please sign in.' }, 401);
      const done = await handleHours({ request, url }, db, now, { session: await digest(cookieValue(request)), member: await memberOf(request, db, now), expires }, { bodyJSON }); if (done instanceof Response) return done;
      return json(done, done.error ? 400 : 200);
    }
    // The tasks of the sales team and what the team reports (desk.mjs).
    if (route === '/api/admin/tasks' || route.startsWith('/api/admin/report')) {
      if (!await authenticated(request, db, now)) return json({ error: 'Please sign in.' }, 401);
      const done = await handleDesk({ request, env, url }, db, now, route, { bodyJSON, digest }); if (done instanceof Response) return done;
      return json(done, done.status || (done.error ? 400 : 200));
    }
    // The page of each member, with pictures and posts (people.mjs).
    if (route === '/api/admin/people') {
      if (!await authenticated(request, db, now)) return json({ error: 'Please sign in.' }, 401);
      const done = await handlePeople({ request, env, url }, db, now, await memberOf(request, db, now)), { status = 200, ...said } = done;
      return json(said, status);
    }
    // AI videos and AI news beside the Team pages (ai-feed.mjs).
    if (route === '/api/admin/feed') {
      if (!await authenticated(request, db, now)) return json({ error: 'Please sign in.' }, 401);
      const done = await handleFeed({ request, url, waitUntil: promise => context.waitUntil(promise) }, db, now); if (done instanceof Response) return done;
      const { status = 200, ...said } = done; return json(said, status);
    }
    if (route === '/api/admin/file' && request.method === 'GET') return await authenticated(request, db, now) ? await openFile(env, url.searchParams.get('id')) : json({error:'Please sign in.'},401);
    if (route === '/api/admin/enquiry' && request.method === 'POST') {
      if (!await authenticated(request, db, now)) return json({error:'Please sign in.'},401);
      const data=await bodyJSON(request);
      // For good, and only out of Trash. "empty" takes what lay there when the owner looked, never what came later.
      if(data.action==='forever'||data.action==='empty'){
        const ids=data.action==='forever'?data.ids:null,before=Number(data.before);
        if(ids?!Array.isArray(ids)||!ids.length||ids.length>80||!ids.every(id=>/^[a-f0-9-]{36}$/.test(id)):!(before>0&&before<=now)||data.action==='forever')return json({error:'Invalid action.'},400);
        return json({ok:true,removed:await removeForever(env,db,{ids,before,all:await seesPartners()})});
      }
      if(!/^[a-f0-9-]{36}$/.test(data.id||'')||!['trash','restore','retry'].includes(data.action))return json({error:'Invalid action.'},400);
      const exists=await db.prepare('SELECT id,trashed,kind,payload,created FROM enquiries WHERE id=?').bind(data.id).first();
      if(!exists||!await seesPartners()&&await isPartner(db,data.id))return json({error:'Enquiry not found.'},404);
      if(data.action==='retry'){
        if(exists.trashed)return json({error:'Restore this enquiry before retrying email.'},400);
        if(!await limit(db,'email-retry:'+await digest(cookieValue(request))+':'+Math.floor(now/600000),10,now+600000))return json({error:'Please wait before retrying more emails.'},429);
        const relay=await relayFor(env,exists);
        if(relay)return json({ok:true,...relay});
        context.waitUntil(deliverEnquiry(env,data.id));
      }else await db.prepare('UPDATE enquiries SET trashed=? WHERE id=?').bind(data.action==='trash'?now:0,data.id).run();
      return json({ok:true});
    }
    if (['/api/admin/partnerships', '/api/admin/summary', '/api/admin/day', '/api/admin/visitors', '/api/admin/live'].includes(route) && request.method === 'GET') {
      const expires = await authenticated(request, db, now);
      if (!expires) return json({ error: 'Please sign in.' }, 401);
      if (route.endsWith('/live')) { const may = await mayOpen(db, await memberOf(request, db, now), await digest(cookieValue(request))); return json({ ...await live(db, now, url.searchParams.get('after'), may.includes('partnerships')), may }); }
      if (route.endsWith('/day')) { const report = await dayReport(db, now, url.searchParams.get('date')); return report ? json(report) : json({ error: 'That day is not available.' }, 400); }
      if (route.endsWith('/visitors')) { const list = await visitors(db, now, url.searchParams.get('date'), url.searchParams.get('most')); return list ? json(list) : json({ error: 'That day is not available.' }, 400); }
      if (!cookieValue(request, OWN)) await forgetOwn(request, db, now);
      await rollup(db, now);
      const days = Number(url.searchParams.get('days'));
      const answer = json({ ...await summary(db, now, days), landing: await landings(db, now, days).catch(() => null), access: await access(request, db, now, expires, await memberOf(request, db, now)) });
      if (!cookieValue(request, OWN)) answer.headers.append('Set-Cookie', ownDevice);
      return answer;
    }
    if (route === '/api/admin/logout' && request.method === 'POST') {
      const token = cookieValue(request), expires = await authenticated(request, db, now), everywhere = (await bodyJSON(request)).everywhere === true && expires > 0;
      // The CEO signs everybody out, a colleague only their own devices.
      const member = expires ? await memberOf(request, db, now) : '';
      if (expires) await clockOut(request, db, now, { session: await digest(token), member, expires }, { everywhere }).catch(() => {});
      if (everywhere && member === CEO) await db.prepare('DELETE FROM admin_sessions').run();
      else if (everywhere && member) await db.prepare('DELETE FROM admin_sessions WHERE member = ?').bind(member).run();
      else if (token) await db.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(await digest(token)).run();
      return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    }
    return json({ error: 'Method not allowed' }, 405);
  } catch (error) {
    if (error instanceof SyntaxError || error.message === 'Invalid request') return json({ error: 'Invalid request' }, 400);
    return json({ error: 'Analytics is temporarily unavailable. Please try again.' }, 503);
  }
}
