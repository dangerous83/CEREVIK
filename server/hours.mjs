/* The working hours of the team (/admin#hours): when each member signed in and out, on what device, and how long they worked.
   A visit is one sign-in. While the panel is open, the browser sends a beat every minute (assets/js/admin-hours.js), also from behind another
   window. The beats draw a line of time, a span. Without a beat for GAP the line stops at the last one, because the page was closed or the
   device slept; the next beat begins a new span, which remembers where the one before stopped (`before`). The member is then asked whether
   they worked in between. A yes counts that time too, and the report marks it as added by the member.
   Time on two devices at once counts once. A visit belongs to the day of its sign-in, so a night shift stays in one piece.
   The CEO sees everybody and has no clock. Everybody else sees only themselves, and the server decides that. */
import { DAY, dayOf, dayStart } from './audience.mjs';
import { CEO, memberNames } from './lock.mjs';

const MINUTE = 60000, GAP = 5 * MINUTE, QUIET = 3 * MINUTE, KEPT = 400 * DAY, LONGEST = 366;
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS work_visits (id INTEGER PRIMARY KEY, session TEXT NOT NULL UNIQUE, member TEXT NOT NULL, login INTEGER NOT NULL, expires INTEGER NOT NULL, device TEXT NOT NULL, system TEXT NOT NULL, ended INTEGER NOT NULL DEFAULT 0, how TEXT NOT NULL DEFAULT '')",
  'CREATE INDEX IF NOT EXISTS work_visits_login ON work_visits(login)',
  // answer: '' not asked or not answered yet, 'work' or 'break'.
  "CREATE TABLE IF NOT EXISTS work_spans (id INTEGER PRIMARY KEY, visit INTEGER NOT NULL, start INTEGER NOT NULL, until INTEGER NOT NULL, before INTEGER NOT NULL DEFAULT 0, answer TEXT NOT NULL DEFAULT '')",
  'CREATE INDEX IF NOT EXISTS work_spans_visit ON work_spans(visit)'
];
const ready = new WeakMap();
function prepare(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}

/** A browser does not tell a laptop from a desktop, so both are a computer. A tablet often says that it is a computer; its touch screen gives it away. */
export function deviceFrom(agent, touch = 0) {
  const ua = agent || '', has = pattern => pattern.test(ua);
  if (has(/iphone|ipod/i)) return ['Mobile', 'iPhone'];
  if (has(/ipad/i) || has(/macintosh/i) && touch > 1) return ['Tablet', 'iPad'];
  if (has(/android/i)) return [has(/mobile/i) ? 'Mobile' : 'Tablet', 'Android'];
  return ['Computer', has(/windows/i) ? 'Windows' : has(/macintosh/i) ? 'Mac' : has(/cros/i) ? 'Chromebook' : has(/linux/i) ? 'Linux' : ''];
}

/** One sign of life. `who` is { session, member, expires }: the session is its digest, never the cookie itself. */
async function beat(request, db, now, who, touch) {
  const [device, system] = deviceFrom(request.headers.get('User-Agent'), touch), find = () => db.prepare('SELECT id, device, system FROM work_visits WHERE session = ?').bind(who.session).first();
  let visit = await find();
  if (!visit) {
    // Every sign-in lasts 8 hours, so its end gives its beginning. That also fits whoever was signed in before the clock existed.
    await db.prepare('INSERT OR IGNORE INTO work_visits (session, member, login, expires, device, system) VALUES (?, ?, ?, ?, ?, ?)').bind(who.session, who.member, who.expires - 8 * 3600000, who.expires, device, system).run();
    visit = await find();
  } else if (touch !== undefined && (visit.device !== device || visit.system !== system)) await db.prepare('UPDATE work_visits SET device = ?, system = ? WHERE id = ?').bind(device, system, visit.id).run();
  const longer = await db.prepare('UPDATE work_spans SET until = MAX(until, ?1) WHERE id = (SELECT id FROM work_spans WHERE visit = ?2 ORDER BY until DESC LIMIT 1) AND until >= ?3').bind(now, visit.id, now - GAP).run();
  if (!longer.meta?.changes) {
    // Where the time stopped: in this sign-in, or in the one before when it ran out after its 8 hours while the page was open.
    const last = await db.prepare(`SELECT s.until, v.id AS visit, v.expires, v.ended FROM work_spans s JOIN work_visits v ON v.id = s.visit WHERE v.member = ? AND v.login > ? ORDER BY s.until DESC LIMIT 1`).bind(who.member, now - DAY).first();
    const before = last && now - last.until > MINUTE && (last.visit === visit.id || !last.ended && last.expires - last.until < QUIET) ? last.until : 0;
    // One statement, so two pages that wake up together do not begin two lines.
    await db.prepare('INSERT INTO work_spans (visit, start, until, before) SELECT ?1, ?2, ?2, ?3 WHERE NOT EXISTS (SELECT 1 FROM work_spans WHERE visit = ?1 AND until >= ?4)').bind(visit.id, now, before, now - GAP).run();
  }
  return visit.id;
}

/** After a sign-in. */
export async function clockIn(request, db, now, who) { if (who.member === CEO) return; await prepare(db); await beat(request, db, now, who); }
/** Before a sign-out: `session` of one device, `member` with all devices, or nobody named, which is everybody. */
export async function clockOut(request, db, now, { session, member, expires }, { everywhere = false } = {}) {
  await prepare(db);
  if (expires && member && member !== CEO) await beat(request, db, now, { session, member, expires });
  const end = (where, how, ...values) => db.prepare(`UPDATE work_visits SET ended = ?, how = ? WHERE ended = 0 AND expires > ? AND ${where}`).bind(now, how, now, ...values);
  await db.batch([end('session = ?', 'out', session), ...(everywhere ? [member === CEO ? end('1 = 1', 'everywhere') : end('member = ?', 'everywhere', member)] : [])]);
}
/** Once a day: what is older than about 13 months leaves. */
export async function hoursCare(db, now) {
  await prepare(db);
  await db.batch([db.prepare('DELETE FROM work_spans WHERE visit IN (SELECT id FROM work_visits WHERE login < ?)').bind(now - KEPT), db.prepare('DELETE FROM work_visits WHERE login < ?').bind(now - KEPT)]);
}

/** All visits of a time, the oldest first, with the time that counts. `member` empty: everybody. */
async function visits(db, now, from, until, member = '') {
  // One day earlier too: a visit from the evening before can overlap with the first of the period.
  const bind = sql => db.prepare(sql).bind(from - DAY, until, member);
  const [rows, spans] = await db.batch([
    bind("SELECT id, member, login, expires, device, system, ended, how FROM work_visits WHERE login >= ?1 AND login < ?2 AND (?3 = '' OR member = ?3) ORDER BY login, id"),
    bind("SELECT s.visit, s.start, s.until, s.before, s.answer FROM work_spans s JOIN work_visits v ON v.id = s.visit WHERE v.login >= ?1 AND v.login < ?2 AND (?3 = '' OR v.member = ?3) ORDER BY s.start, s.id")
  ]);
  const byId = new Map(rows.results.map(v => [v.id, { ...v, last: v.login, worked: 0, added: 0, away: 0, double: 0 }])), pieces = [];
  for (const s of spans.results) {
    const v = byId.get(s.visit); v.last = Math.max(v.last, s.until);
    if (s.before) { if (s.answer === 'work') pieces.push({ v, start: s.before, until: s.start, added: true }); else v.away += s.start - s.before; }
    pieces.push({ v, start: s.start, until: s.until, of: s });
  }
  for (const v of byId.values()) v.live = !v.ended && v.expires > now && v.last >= now - QUIET;
  for (const p of pieces) if (p.v.live && p.until === p.v.last) p.until = now; // Up to this moment, not only up to the last beat.
  const covered = new Map(); // Up to where the time of each member has been counted already.
  for (const { v, start, until: end, added } of pieces.sort((a, b) => a.start - b.start)) {
    const fresh = Math.max(0, end - Math.max(start, covered.get(v.member) || 0)); covered.set(v.member, Math.max(end, covered.get(v.member) || 0));
    v.worked += fresh; v.double += end - start - fresh; if (added) v.added += fresh;
  }
  return [...byId.values()].filter(v => v.login >= from).map(v => ({
    id: v.id, member: v.member, day: dayOf(v.login), login: v.login, device: v.device, system: v.system, live: v.live, worked: v.worked, added: v.added, away: v.away, double: v.double,
    out: v.live ? 0 : v.how === 'out' ? v.ended : v.last,
    how: v.live ? 'live' : v.how || (v.expires - v.last < QUIET ? 'expired' : 'closed')
  }));
}

/** What the clock of a member shows: the time of the day on which this sign-in began, and an open question about a gap. */
async function clock(db, now, who, id) {
  const day = dayOf(who.expires - 8 * 3600000), all = await visits(db, now, dayStart(day), dayStart(day) + DAY, who.member);
  const gap = await db.prepare("SELECT id, before AS 'from', start AS until FROM work_spans WHERE visit = ? AND before > 0 AND answer = '' ORDER BY id LIMIT 1").bind(id).first();
  return { now, clock: true, login: who.expires - 8 * 3600000, worked: all.reduce((sum, v) => sum + v.worked, 0), gap: gap || null };
}

const ENDS = { live: 'Working now', out: 'Logged out', everywhere: 'Signed out on every device', expired: 'Signed out after 8 hours', closed: 'Page closed' };
const DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', dateStyle: 'short' }), TIME = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit' });
const span = ms => { const minutes = Math.round(ms / MINUTE); return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`; };
function table(rows) {
  const cell = value => `"${String(value).replace(/"/g, '""')}"`;
  const lines = [['Name', 'Day', 'Log in (Philippine time)', 'Log out', 'Day of log out', 'How it ended', 'Device', 'System', 'Worked (hours:minutes)', 'Worked (hours)', 'Of this added by the member', 'Away', 'Counted on another device'],
    ...rows.map(v => [v.member, v.day, TIME.format(v.login), v.out ? TIME.format(v.out) : '', v.out ? DATE.format(v.out) : '', ENDS[v.how], v.device, v.system, span(v.worked), (v.worked / 3600000).toFixed(2), v.added ? span(v.added) : '', v.away ? span(v.away) : '', v.double >= MINUTE ? span(v.double) : ''])];
  return `\ufeff${lines.map(line => line.map(cell).join(',')).join('\r\n')}\r\n`;
}

const isDay = value => /^20\d{2}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
export async function handleHours({ request, url }, db, now, who, { bodyJSON }) {
  await prepare(db); const ceo = who.member === CEO;
  if (request.method === 'POST') {
    const data = await bodyJSON(request); if (ceo) return { now, clock: false, ceo };
    const id = await beat(request, db, now, who, Number.isInteger(data?.touch) ? data.touch : undefined);
    if (data?.action === 'work' || data?.action === 'break') {
      if (!Number.isInteger(data.gap)) return { error: 'Invalid request' };
      await db.prepare("UPDATE work_spans SET answer = ? WHERE id = ? AND visit = ? AND before > 0 AND answer = ''").bind(data.action, data.gap, id).run();
    } else if (data?.action !== 'beat') return { error: 'Invalid request' };
    return clock(db, now, who, id);
  }
  const today = dayOf(now), from = url.searchParams.get('from') || today, to = url.searchParams.get('to') || today;
  if (!isDay(from) || !isDay(to) || from > to || dayStart(to) - dayStart(from) >= LONGEST * DAY) return { error: 'Please choose the days again. One year at most.' };
  const mine = ceo ? '' : who.member, rows = (await visits(db, now, dayStart(from), dayStart(to) + DAY, mine)).reverse();
  if (url.searchParams.get('file')) return new Response(table(rows), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="cerevik-hours-${from}-to-${to}.csv"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow' } });
  // The cards at the top show this moment, whatever period is chosen below. A night shift may have begun yesterday.
  const recent = await visits(db, now, dayStart(today) - DAY, now + 1, mine), last = (await db.prepare("SELECT member, MAX(login) AS login FROM work_visits WHERE ?1 = '' OR member = ?1 GROUP BY member").bind(mine).all()).results;
  const names = ceo ? (await memberNames(db) || last.map(l => l.member)).filter(name => name !== CEO) : [who.member];
  const people = names.map(member => {
    const own = recent.filter(v => v.member === member), live = own.filter(v => v.live), day = live[0]?.day || today;
    return { member, login: last.find(l => l.member === member)?.login || 0, live: live.map(({ login, device, system }) => ({ login, device, system })), worked: own.filter(v => v.day === day).reduce((sum, v) => sum + v.worked, 0) };
  });
  return { now, today, from, to, ceo, people, visits: rows };
}
