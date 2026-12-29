// Audience reports for the private admin panel. Every query here is read-only except the daily totals.
import { CATALOGUE } from './catalogue.mjs';
import { ensureCrawls } from './crawlers.mjs';
import { NO_PARTNERS } from './partners.mjs';

export const DAY = 86400000;
// A day runs midnight to midnight in the studio: Philippine time, UTC+8 all year.
const HOME = 8 * 3600000;
export const dayOf = ts => new Date(ts + HOME).toISOString().slice(0, 10);
export const dayStart = day => Date.parse(`${day}T00:00:00Z`) - HOME;

const SQL_DAY = `date((ts + ${HOME}) / 1000, 'unixepoch')`;
const SQL_HOUR = `CAST(strftime('%H', (ts + ${HOME}) / 1000, 'unixepoch') AS INTEGER)`;
// Robots, the owner's own devices and pages that nobody touched stay out: analytics_people only holds real visitors.
// One person for one day. Visits recorded before people were counted fall back to the browser session.
const WHO = `CASE WHEN visitor = '' THEN session ELSE visitor END`;
// English and Arabic versions of a page, with or without .html, count as one page.
const PAGE = `'/' || trim(replace(replace(CASE WHEN path = '/ar' OR path LIKE '/ar/%' THEN substr(path, 4) ELSE path END, 'index.html', ''), '.html', ''), '/')`;
// A visitor counts as "on the site now" while their page keeps checking in (every 45 seconds).
const PRESENT = 80000;

/* New and returning visitors by day, from the day of the visit before (prior, see analytics.mjs). A visitor who was already counted
   that day on another connection is in none of the groups. "earlier" had been here before the period began, so fresh + earlier are
   different people. Needs: from, until, first day of the period. */
const RETURNS = `SELECT day, SUM(last <> '') AS back, SUM(last = '' AND fresh) AS fresh, SUM(last = '' AND NOT fresh AND NOT same) AS unsure, SUM(last <> '' AND last < ?3) AS earlier
  FROM (SELECT ${SQL_DAY} AS day, MAX(CASE WHEN prior < 'a' THEN prior ELSE '' END) AS last, MAX(prior = 'new') AS fresh, MAX(prior = 'same') AS same
    FROM analytics_people WHERE event = 'page_view' AND ts >= ?1 AND ts < ?2 AND ts >= (SELECT CAST(value AS INTEGER) FROM analytics_meta WHERE key = 'returning_since') GROUP BY day, ${WHO}) GROUP BY day`;
const SPLIT_SINCE = "SELECT value FROM analytics_meta WHERE key = 'returning_since'";
const splitDay = rows => Number(rows[0]?.value) ? dayOf(Number(rows[0].value)) : null;
const split = row => ({ fresh: Number(row?.fresh || 0), back: Number(row?.back || 0), unsure: Number(row?.unsure || 0) });

const numbers = row => Object.fromEntries(Object.entries(row || {}).map(([k, v]) => [k, Number(v || 0)]));

const TOTALS = `COUNT(DISTINCT ${WHO}) AS audience, COUNT(DISTINCT session) AS visits, SUM(event = 'page_view') AS views,
  SUM(seconds) AS seconds, COUNT(DISTINCT CASE WHEN seconds > 0 THEN session END) AS timed,
  COUNT(DISTINCT CASE WHEN event IN ('lead_click', 'contact_click') OR (event = 'page_view' AND ${PAGE} = '/contact') THEN session END) AS interested,
  COUNT(DISTINCT CASE WHEN event = 'form_start' THEN session END) AS formStarts,
  COUNT(DISTINCT CASE WHEN event = 'form_submit' THEN session END) AS sent,
  SUM(event = 'form_submit') AS submissions, SUM(event = 'newsletter_submit') AS newsletter, SUM(event = 'form_error') AS formErrors,
  SUM(event = 'contact_click') AS contactClicks, SUM(event = 'lead_click') AS leadClicks,
  COUNT(DISTINCT CASE WHEN event = 'widget_open' AND target = 'assistant' THEN ${WHO} END) AS agentOpened,
  COUNT(DISTINCT CASE WHEN event = 'widget_open' AND target = 'whatsapp' THEN ${WHO} END) AS whatsappOpened,
  COUNT(DISTINCT CASE WHEN event = 'contact_click' AND target = 'whatsapp' THEN ${WHO} END) AS whatsappSent`;

const PAGES = `WITH e AS (
    SELECT ${PAGE} AS page, path, event, ${WHO} AS who, seconds, parts, ts, MAX(ts) OVER (PARTITION BY session) AS final
    FROM analytics_people WHERE ts >= ?1 AND ts < ?2)
  SELECT page, COUNT(*) AS views, COUNT(DISTINCT who) AS audience, SUM(seconds) AS seconds, SUM(seconds > 0) AS timed,
    SUM(parts) AS depth, SUM(parts > 0) AS read, SUM(ts = final) AS exits, SUM(path = '/ar' OR path LIKE '/ar/%') AS arabic
  FROM e WHERE event = 'page_view' GROUP BY page ORDER BY audience DESC, views DESC, page LIMIT 200`;

// A visit keeps the source it arrived from, however many pages it opens afterwards.
const GROUPS = `SELECT 'source' AS kind, source AS label, COUNT(*) AS count FROM
      (SELECT MAX(referrer) AS source FROM analytics_people WHERE ts >= ?1 AND ts < ?2 GROUP BY session) GROUP BY source
  UNION ALL SELECT 'country', country, COUNT(DISTINCT ${WHO}) FROM analytics_people WHERE ts >= ?1 AND ts < ?2 GROUP BY country
  UNION ALL SELECT 'device', device, COUNT(DISTINCT ${WHO}) FROM analytics_people WHERE ts >= ?1 AND ts < ?2 GROUP BY device`;
function groups(rows) {
  const pick = kind => rows.filter(r => r.kind === kind).map(r => ({ label: r.label, count: Number(r.count) })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  return { sources: pick('source').slice(0, 60), countries: pick('country'), devices: pick('device') };
}

// Audience by country: visits, how many of them went on to Contact, the pages opened most after Home, and the briefs in the inbox.
const INTEREST = `SELECT country, COUNT(DISTINCT session) AS visits,
  COUNT(DISTINCT CASE WHEN event IN ('lead_click', 'contact_click', 'form_start', 'form_submit') OR (event = 'page_view' AND ${PAGE} = '/contact') THEN session END) AS interested
  FROM analytics_people WHERE ts >= ? AND ts < ? GROUP BY country`;
const FAVOURITES = `SELECT country, page FROM (SELECT country, page, ROW_NUMBER() OVER (PARTITION BY country ORDER BY COUNT(DISTINCT who) DESC, COUNT(*) DESC, page) AS place
  FROM (SELECT country, ${PAGE} AS page, ${WHO} AS who FROM analytics_people WHERE ts >= ? AND ts < ? AND event = 'page_view') WHERE page NOT IN ('/', '/contact') GROUP BY country, page) WHERE place = 1`;
// Without Trash, spam and newsletter signups.
const LEADS = "SELECT country, COUNT(*) AS leads FROM enquiries WHERE kind = 'project-enquiry' AND trashed = 0 AND delivery <> 'held' AND created >= ? AND created < ? GROUP BY country";
const LEADS_SINCE = "SELECT value FROM analytics_meta WHERE key = 'lead_country_since'";
function placesOf(countries, interest, favourites, leads, since) {
  const rows = new Map(), row = named => { const code = named === 'XX' ? '' : named; if (!rows.has(code)) rows.set(code, { country: code, audience: 0, visits: 0, interested: 0, leads: 0, page: '' }); return rows.get(code); };
  for (const c of countries) row(c.label).audience += c.count;
  for (const r of interest) { const at = row(r.country); at.visits += Number(r.visits); at.interested += Number(r.interested); }
  for (const r of favourites) row(r.country).page = r.page;
  for (const r of leads) row(r.country).leads += Number(r.leads);
  return { since: splitDay(since), rows: [...rows.values()].sort((a, b) => !a.country - !b.country || b.audience - a.audience || b.leads - a.leads || a.country.localeCompare(b.country)) };
}

// Comparisons need the whole earlier period to have been measured.
const INSTALLED = "SELECT value FROM analytics_meta WHERE key = 'installed_at'";
const installedAt = (rows, now) => Date.parse(`${String(rows[0]?.value || '').replace(' ', 'T')}Z`) || now;

const FEED = `SELECT ts, event, ${PAGE} AS page, target, referrer, country, device, substr(session, 1, 4) AS tag FROM analytics_people`;
// SQLite takes the other columns from the row with the latest check-in: the page the person is on now.
const ONLINE = `SELECT ${PAGE} AS page, country, device, substr(session, 1, 4) AS tag, ts AS since, MAX(seen) AS seen
  FROM analytics_people WHERE ts > ?1 AND event = 'page_view' AND seen > ?2 GROUP BY ${WHO} ORDER BY since DESC LIMIT 60`;

/** Keeps the anonymous daily totals after the detailed events are deleted, so "all time" stays all time. */
const rolled = new WeakMap();
export async function rollup(db, now) {
  const today = dayOf(now);
  if (rolled.get(db) === today) return;
  await db.prepare(`INSERT OR IGNORE INTO analytics_daily (day, audience, visits, views, enquiries)
    SELECT ${SQL_DAY} AS day, COUNT(DISTINCT ${WHO}), COUNT(DISTINCT session), SUM(event = 'page_view'), SUM(event = 'form_submit')
    FROM analytics_people WHERE ts < ? AND ${SQL_DAY} NOT IN (SELECT day FROM analytics_daily) GROUP BY day`).bind(dayStart(today)).run();
  await db.prepare(`UPDATE analytics_daily SET fresh = r.fresh, back = r.back FROM (${RETURNS}) AS r WHERE analytics_daily.day = r.day AND analytics_daily.fresh IS NULL`).bind(0, dayStart(today), today).run();
  rolled.set(db, today);
}

export async function summary(db, now, requested) {
  const days = [7, 30, 90].includes(requested) ? requested : 30;
  const today = dayOf(now), midnight = dayStart(today);
  const from = midnight - (days - 1) * DAY, until = now + 1;
  const earlier = [from - days * DAY, until - days * DAY];
  const [totals, daily, dailyBefore, pages, pagesBefore, grouped, actions, feed, online, headline, all, installed, hours, skipped, returns, splitSince, interest, favourites, leads, leadsSince] = (await db.batch([
    db.prepare(`SELECT ts >= ?1 AS current, ${TOTALS} FROM analytics_people WHERE (ts >= ?1 AND ts < ?2) OR (ts >= ?3 AND ts < ?4) GROUP BY current`).bind(from, until, ...earlier),
    db.prepare(`SELECT ${SQL_DAY} AS day, COUNT(DISTINCT ${WHO}) AS audience, COUNT(DISTINCT session) AS visits, SUM(event = 'page_view') AS views, SUM(event = 'form_submit') AS enquiries FROM analytics_people WHERE ts >= ? AND ts < ? GROUP BY day ORDER BY day`).bind(from, until),
    db.prepare(`SELECT SUM(audience) AS audience FROM (SELECT COUNT(DISTINCT ${WHO}) AS audience FROM analytics_people WHERE ts >= ? AND ts < ? GROUP BY ${SQL_DAY})`).bind(...earlier),
    db.prepare(PAGES).bind(from, until),
    db.prepare(`SELECT ${PAGE} AS page, COUNT(DISTINCT ${WHO}) AS audience FROM analytics_people WHERE ts >= ? AND ts < ? AND event = 'page_view' GROUP BY page`).bind(...earlier),
    db.prepare(GROUPS).bind(from, until),
    db.prepare(`SELECT event, ${PAGE} AS page, target, COUNT(*) AS count FROM analytics_people WHERE ts >= ? AND ts < ? AND event <> 'page_view' GROUP BY event, page, target ORDER BY count DESC LIMIT 40`).bind(from, until),
    db.prepare(`${FEED} ORDER BY ts DESC LIMIT 40`),
    db.prepare(ONLINE).bind(now - DAY / 4, now - PRESENT),
    db.prepare(`SELECT ts >= ?1 AS current, ${TOTALS} FROM analytics_people WHERE ts >= ?1 OR (ts >= ?2 AND ts < ?3) GROUP BY current`).bind(midnight, midnight - DAY, now - DAY),
    db.prepare('SELECT SUM(audience) AS audience, SUM(visits) AS visits, SUM(views) AS views, SUM(enquiries) AS enquiries, SUM(fresh) AS fresh, MIN(day) AS since FROM analytics_daily'),
    db.prepare(INSTALLED),
    db.prepare(`SELECT CAST(strftime('%w', (ts + ${HOME}) / 1000, 'unixepoch') AS INTEGER) AS weekday, ${SQL_HOUR} AS hour, COUNT(DISTINCT session) AS visits FROM analytics_people WHERE ts >= ? AND ts < ? AND event = 'page_view' GROUP BY weekday, hour`).bind(from, until),
    db.prepare('SELECT COUNT(DISTINCT session) AS visits FROM analytics_events WHERE human = 0 AND ts >= ? AND ts < ?').bind(from, until),
    db.prepare(RETURNS).bind(from, until, dayOf(from)),
    db.prepare(SPLIT_SINCE),
    db.prepare(INTEREST).bind(from, until), db.prepare(FAVOURITES).bind(from, until), db.prepare(LEADS).bind(from, until), db.prepare(LEADS_SINCE)
  ])).map(r => r.results);
  const era = (rows, current) => numbers(rows.find(r => Number(r.current) === current));
  const now24 = era(headline, 1), before = era(headline, 0), past = all[0] || {}, start = installedAt(installed, now);
  const since = past.since && past.since < dayOf(start) ? past.since : dayOf(start);
  const comparable = start <= earlier[0] && earlier[0] >= now - 90 * DAY;
  const byDay = new Map(returns.map(r => [r.day, r])), now24split = split(byDay.get(today));
  const add = key => returns.reduce((total, r) => total + Number(r[key] || 0), 0);
  const sum = daily.reduce((total, d) => total + Number(d.audience), 0);
  const lists = groups(grouped);
  return {
    now, today, since, range: { days, from: dayOf(from), to: today },
    online,
    headline: {
      today: { ...now24, ...now24split }, yesterday: start <= midnight - DAY ? before : null,
      total: { audience: Number(past.audience || 0) + (now24.audience || 0), visits: Number(past.visits || 0) + (now24.visits || 0), views: Number(past.views || 0) + (now24.views || 0), fresh: Number(past.fresh || 0) + now24split.fresh }
    },
    // People are counted once a day, so a period is the sum of its days.
    totals: { ...era(totals, 1), audience: sum }, before: comparable ? { ...era(totals, 0), audience: Number(dailyBefore[0]?.audience || 0) } : null,
    people: { since: splitDay(splitSince), fresh: add('fresh'), back: add('back'), unsure: add('unsure'), different: add('fresh') + add('earlier') },
    daily: daily.map(d => ({ ...split(byDay.get(d.day)), ...numbers({ audience: d.audience, visits: d.visits, views: d.views, enquiries: d.enquiries }), day: d.day })),
    pages: pages.map(({ page, ...rest }) => ({ page, ...numbers(rest) })),
    pagesBefore: comparable ? pagesBefore.map(r => ({ page: r.page, audience: Number(r.audience) })) : null,
    ...lists, places: placesOf(lists.countries, interest, favourites, leads, leadsSince), actions, feed, hours: hours.map(numbers), skipped: Number(skipped[0]?.visits || 0)
  };
}

export async function dayReport(db, now, date) {
  const today = dayOf(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || Number.isNaN(Date.parse(date)) || date > today || dayStart(date) < now - 91 * DAY) return null;
  const from = dayStart(date), until = Math.min(from + DAY, now + 1), current = date === today;
  // While a day is still running, compare it with the same hours of the day before.
  const [totals, hours, pages, grouped, installed, returns, splitSince] = (await db.batch([
    db.prepare(`SELECT ts >= ?1 AS current, ${TOTALS} FROM analytics_people WHERE (ts >= ?1 AND ts < ?2) OR (ts >= ?3 AND ts < ?4) GROUP BY current`).bind(from, until, from - DAY, until - DAY),
    db.prepare(`SELECT ts >= ?1 AS current, ${SQL_HOUR} AS hour, COUNT(DISTINCT ${WHO}) AS audience FROM analytics_people WHERE ts >= ?2 AND ts < ?3 GROUP BY current, hour`).bind(from, from - DAY, until),
    db.prepare(`SELECT ${PAGE} AS page, COUNT(DISTINCT ${WHO}) AS audience, COUNT(*) AS views FROM analytics_people WHERE ts >= ? AND ts < ? AND event = 'page_view' GROUP BY page ORDER BY audience DESC, views DESC, page LIMIT 6`).bind(from, until),
    db.prepare(GROUPS).bind(from, until),
    db.prepare(INSTALLED),
    db.prepare(RETURNS).bind(from, until, date),
    db.prepare(SPLIT_SINCE)
  ])).map(r => r.results);
  const line = era => Array.from({ length: 24 }, (_, hour) => Number(hours.find(h => Number(h.current) === era && Number(h.hour) === hour)?.audience || 0));
  const { countries, sources } = groups(grouped);
  return {
    now, day: date, current, hour: current ? Math.floor((now - from) / 3600000) : 23,
    totals: { ...numbers(totals.find(r => Number(r.current) === 1) || {}), ...split(returns[0]) },
    people: { since: splitDay(splitSince) },
    before: installedAt(installed, now) <= from - DAY ? numbers(totals.find(r => Number(r.current) === 0) || {}) : null,
    hours: line(1), hoursBefore: line(0),
    pages: pages.map(r => ({ page: r.page, audience: Number(r.audience), views: Number(r.views) })), countries: countries.slice(0, 6), sources: sources.slice(0, 6)
  };
}

/* One day, visitor by visitor: from which country, which pages in which order and for how many seconds, where they left, and whether they
   opened the AI agent or the WhatsApp window. A line is one person of one day, the same as in every total, so the lines add up to the number
   above them. The code of the person stays here: the panel only gets the lines. */
const NEWEST = `SELECT ${WHO} AS who, MAX(MAX(ts, seen)) AS last FROM analytics_people WHERE ts >= ?1 AND ts < ?2 GROUP BY 1 ORDER BY last DESC, who LIMIT ?3`;
const STEPS = `SELECT newest.who AS who, newest.last AS last, e.session, e.ts, e.event, e.target, ${PAGE} AS page, e.referrer, e.country, e.device, e.seconds, e.seen, e.prior
  FROM (${NEWEST}) AS newest JOIN analytics_people AS e ON CASE WHEN e.visitor = '' THEN e.session ELSE e.visitor END = newest.who
  WHERE e.ts >= ?1 AND e.ts < ?2 AND e.event IN ('page_view', 'widget_open', 'contact_click', 'form_start', 'form_submit') ORDER BY newest.last DESC, newest.who, e.ts LIMIT 6000`;
const WIDGETS_SINCE = "SELECT value FROM analytics_meta WHERE key = 'widgets_since'";
export async function visitors(db, now, date, wanted) {
  const today = dayOf(now), day = date || today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day)) || day > today || dayStart(day) < now - 91 * DAY) return null;
  const from = dayStart(day), until = Math.min(from + DAY, now + 1), most = Math.max(1, Math.min(300, Math.floor(Number(wanted)) || 25));
  const [totals, steps, since, installed] = (await db.batch([
    db.prepare(`SELECT ${TOTALS} FROM analytics_people WHERE ts >= ?1 AND ts < ?2`).bind(from, until), db.prepare(STEPS).bind(from, until, most), db.prepare(WIDGETS_SINCE), db.prepare(INSTALLED)
  ])).map(r => r.results);
  const people = new Map();
  for (const s of steps) {
    if (!people.has(s.who)) people.set(s.who, { country: '', device: s.device, source: '', from: s.ts, visits: new Set(), seconds: 0, pages: [], here: false, back: false, agent: 0, whatsapp: 0, wrote: 0, contact: [], form: '' });
    const p = people.get(s.who); p.visits.add(s.session); p.country ||= s.country === 'XX' ? '' : s.country; p.source ||= s.referrer;
    if (s.event === 'page_view') {
      p.pages.push({ page: s.page, ts: s.ts, seconds: Number(s.seconds) }); p.seconds += Number(s.seconds);
      p.here ||= day === today && Number(s.seen) > now - PRESENT; p.back ||= /^\d/.test(s.prior);
    } else if (s.event === 'widget_open') { if (s.target === 'assistant') p.agent++; else if (s.target === 'whatsapp') p.whatsapp++; }
    else if (s.event === 'contact_click') { if (s.target === 'whatsapp') p.wrote++; else if (!p.contact.includes(s.target)) p.contact.push(s.target); }
    else p.form = s.event === 'form_submit' || p.form === 'sent' ? 'sent' : 'started';
  }
  const start = Number(since[0]?.value) || 0;
  return { now, day, today, measured: from + DAY > installedAt(installed, now), widgetsSince: start || null, totals: numbers(totals[0]), visitors: [...people.values()].map(p => ({ ...p, visits: p.visits.size })) };
}

/* The landing pages (kind "landing" in the catalogue). People, started forms and taps come from the counted visits. Requests come from the
   inbox, where the form of each page writes its name into "source" (src/pages/landing.mjs), so a request without a counted visit is there too. */
const LANDING = CATALOGUE.filter(p => p.kind === 'landing'), MARKS = LANDING.map((_, i) => `?${i + 3}`).join(', ');
const LANDED = `(SELECT ${PAGE} AS page, path LIKE '/ar/%' AS arabic, event, target, session, referrer, ${WHO} AS who FROM analytics_people WHERE ts >= ?1 AND ts < ?2)`;
const ARRIVED = `SELECT page, COUNT(DISTINCT CASE WHEN event = 'page_view' THEN who END) AS audience, COUNT(DISTINCT CASE WHEN event = 'page_view' AND arabic THEN who END) AS arabic,
  COUNT(DISTINCT CASE WHEN event = 'form_start' THEN session END) AS started, COUNT(DISTINCT CASE WHEN event = 'contact_click' THEN session END) AS taps
  FROM ${LANDED} WHERE page IN (${MARKS}) GROUP BY page`;
// Match actions with a view of this page in the same period, counting each session once.
const INTENT = `WITH visits AS (
    SELECT page, session, MAX(event = 'page_view') AS viewed,
      MAX(event = 'form_start') AS started, MAX(event = 'contact_click' AND target = 'whatsapp') AS whatsapp,
      MAX(event = 'contact_click' AND target IN ('phone', 'email')) AS other,
      MAX(event IN ('form_start', 'form_submit', 'contact_click')) AS interested
    FROM ${LANDED} WHERE page IN (${MARKS}) GROUP BY page, session)
  SELECT page, COUNT(*) AS visits, SUM(started) AS viewedStarts, SUM(whatsapp) AS whatsapp, SUM(other) AS other,
    SUM(interested) AS interested FROM visits WHERE viewed = 1 GROUP BY page`;
const CAMPAIGNS = `SELECT page, substr(target, 10) AS channel, COUNT(DISTINCT session) AS count FROM ${LANDED}
  WHERE event = 'page_view' AND target IN ('campaign:linkedin','campaign:instagram','campaign:facebook','campaign:tiktok') AND page IN (${MARKS}) GROUP BY page, channel ORDER BY count DESC, channel`;
const BROUGHT = `SELECT page, source, COUNT(*) AS visits FROM (SELECT page, MAX(referrer) AS source FROM ${LANDED} WHERE event = 'page_view' AND page IN (${MARKS}) GROUP BY page, session) GROUP BY page, source ORDER BY visits DESC, source`;
const ASKED = "SELECT json_extract(payload, '$.source') AS source, COUNT(*) AS requests FROM enquiries WHERE kind = 'project-enquiry' AND trashed = 0 AND delivery <> 'held' AND created >= ? AND created < ? GROUP BY source";
export async function landings(db, now, requested) {
  const days = [7, 30, 90].includes(requested) ? requested : 30, from = dayStart(dayOf(now)) - (days - 1) * DAY, until = now + 1, paths = LANDING.map(p => p.path);
  await ensureCrawls(db);
  const [arrived, brought, asked, crawls, intent, campaigns] = (await db.batch([
    db.prepare(ARRIVED).bind(from, until, ...paths), db.prepare(BROUGHT).bind(from, until, ...paths), db.prepare(ASKED).bind(from, until), db.prepare('SELECT path, last FROM crawls'), db.prepare(INTENT).bind(from, until, ...paths), db.prepare(CAMPAIGNS).bind(from, until, ...paths)
  ])).map(r => r.results);
  const google = path => Number(crawls.find(c => c.path === path)?.last || 0);
  return LANDING.map(({ path, name }) => {
    const { audience, arabic, started, taps } = arrived.find(r => r.page === path) || {};
    const { visits, viewedStarts, whatsapp, other, interested } = intent.find(r => r.page === path) || {};
    return { page: path, ...numbers({ audience, arabic, started, taps, visits, viewedStarts, whatsapp, other, interested, requests: asked.find(r => r.source === name)?.requests }), campaigns: campaigns.filter(r => r.page === path).map(r => ({ channel: r.channel, count: Number(r.count) })), sources: brought.filter(r => r.page === path).map(r => ({ label: r.source, count: Number(r.visits) })), google: google(path), googleArabic: google(`/ar${path}`) };
  });
}

/** The small update the open panel asks for every few seconds. It only touches today's rows. */
export async function live(db, now, after, all = true) {
  const midnight = dayStart(dayOf(now)), since = Math.max(Number(after) || 0, now - DAY);
  const [online, today, feed, inbox, returns] = (await db.batch([
    db.prepare(ONLINE).bind(now - DAY / 4, now - PRESENT),
    db.prepare(`SELECT COUNT(DISTINCT ${WHO}) AS audience, COUNT(DISTINCT session) AS visits, SUM(event = 'page_view') AS views FROM analytics_people WHERE ts >= ?`).bind(midnight),
    db.prepare(`${FEED} WHERE ts > ? ORDER BY ts DESC LIMIT 40`).bind(since),
    db.prepare(`SELECT COUNT(*) AS fresh FROM enquiries WHERE created > ? AND trashed = 0 AND delivery <> 'held'${all ? '' : ` AND ${NO_PARTNERS}`}`).bind(since),
    db.prepare(RETURNS).bind(midnight, now + 1, dayOf(now))
  ])).map(r => r.results);
  return { now, today: dayOf(now), online, totals: { ...numbers(today[0]), ...split(returns[0]) }, feed, enquiries: Number(inbox[0]?.fresh || 0) };
}
