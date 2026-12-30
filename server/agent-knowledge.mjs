/* What the AI agent of the panel knows (server/agent.mjs speaks with it). Three things:
   1. ALWAYS: the company, its prices and its services (server/facts.mjs), and what every page of the panel is for. It never changes, so it
      stands first: the AI service reads words it has just read again for a fraction of the price.
   2. panelNow(): what is saved in the panel at this moment, from every page of it, in short lines. Counts and sums are made here, not by the AI.
   3. found(), about() and look(): the passages of the website and of the sales handbook that fit a question, what is saved about the names in
      it, and a longer search when the agent asks for one.
   No password, key or session is ever read here. Of a connected service the agent hears only whether it is connected. */
import { CATALOGUE, TARGETS } from './catalogue.mjs';
import { DAY, dayOf, dayReport, landings, summary } from './audience.mjs';
import { fold, terms } from './chat.mjs';
import { GUIDE } from './agent-pages.mjs';
import { PASSAGES } from './facts.mjs';
import { known } from './known.mjs';
import { FORMATS } from './campaigns-data.mjs';
import { meta } from './mail.mjs';
import { NO_PARTNERS } from './partners.mjs';
import { KINDS, trending } from './trends.mjs';
import '../assets/js/admin-signals.js';

/** The part that stays the same for every question. */
export const ALWAYS = `THE COMPANY
${known}

THE PANEL
${GUIDE}`;

// ── Small helpers ──
const TEAM = known.split('\nTEAM\n')[1].split('\n\n')[0].split('\n').map(line => { const [name, role] = line.split(': '); return { name, role }; });
export const PEOPLE = TEAM.map(p => p.name);
const names = new Map(CATALOGUE.map(p => [p.path, p.name])), regions = new Intl.DisplayNames(['en'], { type: 'region' });
const pageName = path => names.get(path) || path, land = code => { if (!/^[A-Z]{2}$/.test(code || '') || code === 'XX') return 'an unknown country'; try { return regions.of(code); } catch { return code; } };
const zoned = options => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', ...options }); return ts => f.format(ts); };
const moment = zoned({ weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), dayOnly = zoned({ weekday: 'short', day: 'numeric', month: 'short' });
const date = day => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.parse(day)), gap = (day, today) => Math.round((Date.parse(day) - Date.parse(today)) / DAY);
const until = (day, today) => { if (!day) return ''; const n = gap(day, today); return n < 0 ? `${date(day)}, ${n === -1 ? '1 day' : `${-n} days`} late` : n === 0 ? 'today' : n === 1 ? 'tomorrow' : `${date(day)}, in ${n} days`; };
const many = (n, one, more = `${one}s`) => `${Number(n || 0).toLocaleString('en')} ${Number(n) === 1 ? one : more}`;
/** One line without breaks. What people typed may be long, and it may try to look like a heading of ours. */
const short = (text, most = 160) => { const line = String(text ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, ' ').replace(/\s+/g, ' ').trim(); return line.length > most ? `${line.slice(0, most).replace(/\s+\S*$/, '')} …` : line; };
const said = (text, most) => { const line = short(text, most).replace(/"/g, "'"); return line ? `"${line}"` : ''; };
const line = (...parts) => `- ${parts.filter(Boolean).join('. ').replace(/([.!?…]"?)\. /g, '$1 ')}`;
const list = (title, rows, most = rows.length) => rows.length ? [title, ...rows.slice(0, most), ...(rows.length > most ? [`- and ${rows.length - most} more`] : [])] : [];
const money = r => r.amount === null || r.amount === undefined ? '' : `${r.currency} ${Number(r.amount).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const sums = rows => { const by = {}; for (const r of rows) if (r.amount) by[r.currency] = (by[r.currency] || 0) + r.amount; return Object.entries(by).sort((a, b) => b[1] - a[1]).map(([currency, amount]) => money({ currency, amount })).join(' and '); };
const json = (text, fallback) => { try { return JSON.parse(text) ?? fallback; } catch { return fallback; } };
/** A table that no page of the panel has used yet does not exist. For the agent that is the same as an empty one. */
const rows = (db, sql, ...args) => db.prepare(sql).bind(...args).all().then(r => r.results, () => []);

// ── One short text for each page of the panel ──
async function desk(db, today) {
  const [open, done, trash, reports, notes, files] = await Promise.all([
    rows(db, 'SELECT id, person, title, client, note, start, due, created FROM desk_tasks WHERE done = 0 AND trashed = 0 ORDER BY CASE due WHEN \'\' THEN 1 ELSE 0 END, due, start LIMIT 300'),
    rows(db, 'SELECT id, person, title, client, note, done FROM desk_tasks WHERE done > 0 AND trashed = 0 ORDER BY done DESC LIMIT 100'),
    rows(db, 'SELECT COUNT(*) AS n FROM desk_tasks WHERE trashed > 0'),
    rows(db, 'SELECT * FROM desk_reports ORDER BY closed > 0, closed DESC, created DESC LIMIT 400'),
    rows(db, "SELECT report, ts, person, kind, text FROM desk_notes WHERE kind <> 'changed' AND text <> '' ORDER BY ts DESC LIMIT 400"),
    rows(db, 'SELECT report, name, label, person, created FROM desk_files WHERE stored = 1 ORDER BY created DESC LIMIT 400')
  ]);
  const now = open.filter(t => t.start <= today), later = open.filter(t => t.start > today), late = open.filter(t => t.due && t.due < today), papers = id => { const n = files.filter(f => f.report === id).length; return n ? many(n, 'file') : ''; };
  const each = [...new Set([...open, ...done].map(t => t.person))].map(p => { const mine = now.filter(t => t.person === p), over = late.filter(t => t.person === p).length, next = later.filter(t => t.person === p).length, over2 = done.filter(t => t.person === p).length; return `${p} ${mine.length} to do${over ? ` (${over} late)` : ''}${next ? `, ${next} coming` : ''}${over2 ? `, ${over2} finished` : ''}`; });
  const free = PEOPLE.filter(p => !open.some(t => t.person === p)), task = t => line(`${t.person}: ${said(t.title)}${t.client ? ` for ${short(t.client, 80)}` : ''}`, t.start > today ? `Starts ${until(t.start, today)}` : `Since ${date(t.start)}`, t.due && `Last day ${until(t.due, today)}`, t.note && `Note: ${said(t.note, 220)}`, papers(t.id));
  const tasks = [`SALES TASKS: ${now.length} to do now${late.length ? `, ${late.length} of them late` : ', none late'}; ${later.length} coming later; ${done.length} finished and waiting for the CEO to check; ${Number(trash[0]?.n || 0)} in Trash.`,
    each.length && `For each person: ${each.join('; ')}.`, open.length + done.length > 0 && free.length > 0 && `Without an open task: ${free.join(', ')}.`,
    ...list('To do now:', now.map(task), 40), ...list('Coming later:', later.map(task), 15), ...list('Finished, newest first:', done.map(t => line(`${t.person}: ${said(t.title)}${t.client ? ` for ${short(t.client, 80)}` : ''}`, `Finished ${moment(t.done)}`, papers(t.id))), 15)];

  const live = reports.filter(r => !r.closed), of = kind => live.filter(r => r.kind === kind).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')), unpaid = of('unpaid'), discount = of('discount'), work = of('work'), closed = reports.filter(r => r.closed && r.kind !== 'papers');
  const last = r => { const n = notes.find(n => n.report === r.id); return n ? `Latest note, ${n.person}, ${dayOnly(n.ts)}: ${said(n.text, 200)}` : ''; }, by = r => `Written by ${r.person} on ${dayOnly(r.created)}`, docs = r => { const mine = files.filter(f => f.report === r.id); return mine.length ? `Documents: ${mine.map(f => `${short(f.name, 60)}${f.label === 'other' ? '' : ` (${f.label})`}`).slice(0, 4).join(', ')}` : ''; };
  const papersOf = reports.filter(r => r.kind === 'papers' || files.some(f => f.report === r.id && f.label !== 'other'));
  const report = [`SALES REPORT, what is open: ${many(unpaid.length, 'client who has not paid', 'cases of not paid')}, ${many(discount.length, 'discount request')}, ${many(work.length, 'piece of unfinished work', 'pieces of unfinished work')}.`,
    ...list(`Not paid, together ${sums(unpaid) || 'no amount'}:`, unpaid.map(r => line(`${short(r.client, 80)} owes ${money(r)}${r.about ? ` for ${said(r.about, 120)}` : ''}`, r.due && `Should have paid by ${until(r.due, today)}`, r.note && said(r.note, 220), last(r), docs(r), by(r))), 30),
    ...list('Discount requests:', discount.map(r => line(`${short(r.client, 80)} asks for ${said(r.wish, 80)}${r.about ? ` on ${said(r.about, 120)}` : ''}${money(r) ? `, price now ${money(r)}` : ''}`, r.note && said(r.note, 220), last(r), docs(r), by(r))), 20),
    ...list('Unfinished work:', work.map(r => line(`${said(r.about)}${r.client ? ` for ${short(r.client, 80)}` : ''}`, r.due && `Finished by ${until(r.due, today)}`, r.note && said(r.note, 220), last(r), docs(r), by(r))), 20),
    ...list('Invoices and quotations that are saved, newest first:', papersOf.map(r => line(`${short(r.client, 80) || 'Without a client'}${money(r) ? `, ${money(r)}` : ''}${r.about ? `, ${said(r.about, 100)}` : ''}`, docs(r), by(r))), 15),
    ...list('Settled lately:', closed.map(r => line(`${{ unpaid: 'Paid', discount: 'Discount answered', work: 'Work finished' }[r.kind]}: ${short(r.client || r.about, 80)}${money(r) ? `, ${money(r)}` : ''}`, `Settled ${dayOnly(r.closed)}`, last(r))), 8)];
  if (!reports.length) report.splice(1, report.length, 'Nobody has written a report yet.');
  return [tasks, report];
}

const WANTS = { name: '', email: 'Email', phone: 'Phone', services: 'Wants', timeline: 'When', budget: 'Budget', links: 'Links', files: 'Files', source: 'Came through' };
const letter = (r, most) => { const p = json(r.payload, {}); return line(`${moment(r.created)}, ${short(p.name || p.email || 'Somebody without a name', 80)}${p.company ? ` of ${short(p.company, 80)}` : ''}${r.country ? `, from ${land(r.country)}` : ''}${r.trashed ? ', now in Trash' : r.delivery === 'held' ? ', looks like spam' : ''}`, ...Object.entries(WANTS).filter(([k, name]) => name && p[k]).map(([k, name]) => `${name}: ${short(p[k], 140)}`), ...Object.entries(p.brief || {}).map(([name, value]) => `${name}: ${short(value, 120)}`), p.message && `Wrote: ${said(p.message, most)}`); };
/** Messages, for a member without the applications of partners, as on the page itself. */
async function mail(db, now, may) {
  const mine = may.includes('partnerships') ? '' : ` AND ${NO_PARTNERS}`;
  const [counts, letters] = await Promise.all([
    rows(db, `SELECT SUM(trashed = 0 AND delivery <> 'held' AND kind = 'project-enquiry') AS inbox, SUM(trashed = 0 AND delivery <> 'held' AND kind = 'project-enquiry' AND created > ?1) AS day, SUM(trashed = 0 AND delivery <> 'held' AND kind = 'project-enquiry' AND created > ?2) AS week, SUM(trashed = 0 AND delivery = 'held') AS held, SUM(trashed > 0) AS trash, SUM(trashed = 0 AND kind = 'newsletter') AS news FROM enquiries${mine.replace(' AND', ' WHERE')}`, now - DAY, now - 7 * DAY),
    rows(db, `SELECT created, payload, delivery, country, trashed FROM enquiries WHERE trashed = 0 AND delivery <> 'held' AND kind = 'project-enquiry'${mine} ORDER BY created DESC LIMIT 14`)
  ]), c = counts[0] || {};
  return [`MESSAGES through the website: ${many(c.inbox, 'request')} in the inbox (${Number(c.day || 0)} in the last 24 hours, ${Number(c.week || 0)} in the last 7 days). ${many(c.news, 'newsletter signup')}, ${Number(c.held || 0)} marked as spam, ${Number(c.trash || 0)} in Trash. Whether somebody has answered a message is not saved here.`, ...list('Newest first:', letters.map(r => letter(r, 260)))];
}

const lately = new WeakMap();
/** The numbers about visitors are heavy to count, and a minute old is new enough for a talk. */
async function audience(db, now) {
  const kept = lately.get(db); if (kept && now - kept.at < 60000) return kept.text;
  const [s, places] = await Promise.all([summary(db, now, 30).catch(() => null), landings(db, now, 30).catch(() => [])]); if (!s) return ['VISITORS: no numbers right now.'];
  const { assess, signals } = globalThis.CEREVIK.signals, t = s.totals, h = s.headline, top = (rows, name, most, key = 'audience') => rows.slice(0, most).map(r => `${name(r)} ${r[key] ?? r.count}`).join(', ');
  const byDay = new Map(s.daily.map(d => [d.day, d])), days = Array.from({ length: 30 }, (_, i) => dayOf(now - i * DAY)), week = (from, to) => days.slice(from, to).reduce((sum, d) => { const x = byDay.get(d) || {}; return { people: sum.people + (x.audience || 0), requests: sum.requests + (x.enquiries || 0) }; }, { people: 0, requests: 0 }), a = week(0, 7), b = week(7, 14);
  const notes = signals(assess({ pages: s.pages, before: s.pagesBefore, catalogue: CATALOGUE, audience: t.audience }), { days: 30, total: t, before: s.before, countries: s.countries, markets: TARGETS, formErrors: t.formErrors || 0 }), tell = (rows, most) => rows.filter(n => n.tone !== 'wait').slice(0, most).map(n => `${n.title}. ${n.text}${n.tip ? ` ${n.tip}` : ''}`);
  const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], busy = [...s.hours].sort((x, y) => y.visits - x.visits).slice(0, 4).map(x => `${WEEKDAY[x.weekday]} ${x.hour}:00 (${x.visits})`);
  const text = [`VISITORS of www.cerevik.com. A person counts once a day. Robots and our own devices are not in these numbers. Counted since ${date(s.since)}.`,
    `Today so far: ${many(h.today.audience, 'person', 'people')}, ${many(h.today.visits, 'visit')}, ${many(h.today.views, 'page')} opened${h.yesterday ? `; yesterday by this hour ${Number(h.yesterday.audience || 0)}` : ''}. Requests sent today: ${Number(h.today.submissions || 0)}. Opened the AI agent of the website today: ${Number(h.today.agentOpened || 0)}. Opened the WhatsApp window today: ${Number(h.today.whatsappOpened || 0)}, and went on to WhatsApp: ${Number(h.today.whatsappSent || 0)}.`,
    `Last 7 days: ${many(a.people, 'person', 'people')}, ${many(a.requests, 'request')}. The 7 days before: ${b.people} and ${b.requests}.`,
    `Last 30 days: ${many(t.audience, 'person', 'people')}, ${many(t.visits, 'visit')}, ${many(t.views, 'page')} opened. ${many(t.interested, 'visit')} went on to Contact, ${Number(t.formStarts || 0)} started the form, ${Number(t.sent || 0)} sent it, ${Number(t.contactClicks || 0)} taps on WhatsApp, phone or email.${s.before ? ` The 30 days before: ${many(s.before.audience, 'person', 'people')}.` : ''}`,
    `${h.total.audience >= t.audience ? `Since the start: ${many(h.total.audience, 'person', 'people')}.` : ''}${s.people.since && (s.people.fresh || s.people.back) ? ` In the last 30 days ${s.people.fresh} came for the first time and ${s.people.back} came back.` : ''}`,
    `People day by day, newest first (requests in brackets): ${days.filter(d => d >= s.since).map(d => { const x = byDay.get(d) || {}; return `${date(d)} ${x.audience || 0}${x.enquiries ? ` (${x.enquiries})` : ''}`; }).join(', ')}.`,
    s.countries.length > 0 && `Countries: ${top(s.countries, r => land(r.label), 12)}.`, s.sources.length > 0 && `They came from: ${top(s.sources, r => r.label || 'directly or unknown', 10)}.`, s.devices.length > 0 && `Devices: ${top(s.devices, r => r.label, 3)}.`,
    s.pages.length > 0 && `Most opened pages: ${top(s.pages, r => pageName(r.page), 14)}.`, busy.length > 0 && `Busiest hours, Philippine time: ${busy.join(', ')}.`,
    ...list('What works well:', tell(notes.strong, 3).map(n => `- ${n}`)), ...list('What needs work:', tell(notes.weak, 3).map(n => `- ${n}`)), ...list('Good to know:', tell(notes.news, 3).map(n => `- ${n}`)),
    ...list('LANDING PAGES in the last 30 days:', places.map(p => line(`${pageName(p.page)}: ${many(p.audience, 'person', 'people')}, ${p.started} started the form, ${many(p.requests, 'request')}`, p.google ? `Google was there on ${dayOnly(p.google)}` : 'Google was not there yet')))];
  lately.set(db, { at: now, text }); return text;
}

const STATE = { draft: 'Draft', scheduled: 'Planned', working: 'On its way', published: 'Out', failed: 'Did not go out' };
/** `may` holds the closed pages this member may open (rights.mjs). What stands on the others is left out, so nobody hears it by asking. */
async function outside(db, env, now, may) {
  const [posts, buffer, ads, people, moving, team, alerts, access, devices, mailKey, settings, whatsapp] = await Promise.all([
    rows(db, "SELECT hook, body, state, due, published, error, container FROM social_posts ORDER BY CASE WHEN state = 'published' THEN published WHEN due > 0 THEN due ELSE created END DESC LIMIT 60"), meta(db, 'social:account').then(v => json(v, null), () => null),
    rows(db, 'SELECT state, data FROM campaigns ORDER BY updated DESC LIMIT 30'), rows(db, "SELECT COUNT(*) AS n FROM campaign_people WHERE state = 'in'"),
    trending(db, now).catch(() => []), rows(db, 'SELECT created, name, title, note, state FROM trend_reports ORDER BY created DESC LIMIT 6'),
    rows(db, "SELECT created, title, body FROM alerts WHERE kind <> 'report' ORDER BY created DESC LIMIT 6"), rows(db, 'SELECT ts, result, country, device, member FROM admin_access WHERE ts > ? ORDER BY ts DESC LIMIT 200', now - 7 * DAY), rows(db, 'SELECT COUNT(*) AS n FROM push_devices'),
    meta(db, 'mail:key').then(Boolean, () => false), meta(db, 'alerts:settings').then(v => json(v, {}), () => ({})), meta(db, 'whatsapp:account').then(v => json(v, null), () => null)
  ]);
  const channel = new Map((buffer?.channels || []).map(c => [c.id, c])), where = p => { const to = Object.keys(json(p.container, {})?.to || {}).map(id => channel.get(id)?.service).filter(Boolean); return to.length ? ` on ${[...new Set(to)].join(', ')}` : ''; };
  const post = p => line(`${STATE[p.state] || p.state}${p.state === 'published' ? ` since ${moment(p.published)}` : p.due ? ` for ${moment(p.due)}` : ''}${where(p)}: ${said(p.hook || p.body, 110) || 'without words'}`, p.error && p.state === 'failed' && `Reason: ${short(p.error, 140)}`), some = state => posts.filter(p => p.state === state);
  const planned = [...some('scheduled'), ...some('working')].reverse(), refused = access.filter(a => !['opened', 'phone', 'removed'].includes(a.result)).length, opened = access.filter(a => a.result === 'opened');
  const social = [
    `SOCIAL MEDIA: ${many(planned.length, 'post')} planned, ${many(some('draft').length, 'draft')}, ${some('failed').length} did not go out, ${some('published').length} out lately. ${buffer?.organization ? `Buffer is connected with ${(buffer.channels || []).map(c => `${c.service} (${short(c.name, 40)})${c.problem ? `, which has a problem: ${short(c.problem, 90)}` : ''}`).join(', ')}.` : 'Buffer is not connected yet, so posts can be written but do not go out.'}`,
    ...[...some('failed'), ...planned].slice(0, 12).map(post), ...some('draft').slice(0, 5).map(post), ...some('published').slice(0, 5).map(post), ''
  ], paid = [
    `PAID ADS: ${ads.length ? `${many(ads.length, 'ad')} prepared here. Nothing is sent to a platform from the panel, and what an ad really cost or brought stands in the account at the platform.` : 'none yet.'} ${many(people[0]?.n, 'person', 'people')} on the list for marketing emails.`,
    ...ads.slice(0, 12).map(a => { const d = json(a.data, {}); return line(`${said(d.name, 80)}: ${a.state}, for ${FORMATS[d.format]?.name || d.format}`, `Countries: ${(d.countries || []).map(land).join(', ') || 'none chosen'}`, d.budget ? `Planned budget ${d.currency} ${d.budget}` : 'No budget yet', d.start && `From ${date(d.start)}${d.end ? ` to ${date(d.end)}` : ''}`); }), ''
  ], trends = [
    moving.length ? 'TRENDS, the AI videos on YouTube that get the most views a day now. News is left out:' : 'TRENDS: none saved right now.', ...moving.slice(0, 14).map(v => line(`${said(v.title, 100)} by ${short(v.by, 40)}${KINDS[v.kind] ? ` (${KINDS[v.kind]})` : ''}`, `${many(v.views, 'view')}, about ${many(v.daily, 'view')} a day`, v.short && 'Short and upright')),
    ...list('Sent by the team:', team.map(r => line(`${short(r.name, 60)}, ${dayOnly(r.created)}: ${said(r.title, 120)}`, r.note && said(r.note, 140), r.state === 'good' ? 'Marked as good' : r.state === 'new' ? 'Not looked at yet' : ''))), ''
  ], inside = [
    ...list('LAST ALERTS:', alerts.map(a => line(`${moment(a.created)}: ${short(a.title, 120)}`, short(a.body, 140)))),
    `SIGN-INS to the panel in the last 7 days: ${opened.length}, and ${many(refused, 'refused try', 'refused tries')}.${opened.length ? ` Latest: ${opened.slice(0, 4).map(a => `${a.member ? `${a.member}, ` : ''}${moment(a.ts)} from ${land(a.country)} (${a.device.toLowerCase() || 'unknown device'})`).join('; ')}.` : ''} Everybody signs in with a user and a password of their own. You do not know any password; only Alvin can open the list of them, below the pictures on the sign-in page.`,
    `SETTINGS: the report about visitors comes ${settings.report === 'off' ? 'never, it is switched off' : settings.report === 'weekly' ? 'every Monday' : 'every morning'}; alerts are on for ${many(devices[0]?.n, 'device')}; email goes through ${mailKey || env.RESEND_API_KEY ? 'Resend' : 'FormSubmit, Resend is not connected'}; the WhatsApp agent is ${whatsapp ? whatsapp.on ? 'connected and answering' : 'connected but switched off' : 'not connected'}.`
  ];
  return [...(may.includes('social') ? social : []), ...(may.includes('ads') ? paid : []), ...trends, ...(may.includes('settings') ? inside : [])];
}

/** Everything that is saved now, as far as this member may see it. */
export async function panelNow(env, db, now, may) {
  const [d, ...rest] = await Promise.all([desk(db, dayOf(now)), mail(db, now, may), audience(db, now), outside(db, env, now, may)]);
  return [...d, ...rest].map(part => part.filter(x => typeof x === 'string').join('\n')).join('\n\n');
}
/** The clients of the team, the newest first. They help the ear to understand a spoken name. */
export const clientNames = async db => [...new Set((await rows(db, "SELECT client FROM (SELECT client, created FROM desk_tasks WHERE trashed = 0 UNION ALL SELECT client, created FROM desk_reports) WHERE client <> '' ORDER BY created DESC LIMIT 60")).map(r => short(r.client, 40)))].slice(0, 25);
/** The day and the hour, and who is on the website at this moment. It changes all the time, so it stands beside the question. */
export async function rightNow(db, now) {
  const long = (zone, options) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, ...options }).format(now), online = await rows(db, "SELECT path, country, MAX(seen) AS seen FROM analytics_people WHERE ts > ? AND event = 'page_view' AND seen > ? GROUP BY CASE WHEN visitor = '' THEN session ELSE visitor END LIMIT 20", now - DAY / 4, now - 80000);
  const page = path => pageName(`/${path.replace(/^\/ar(?=\/|$)/, '').replace(/index\.html$|\.html$/, '').replace(/^\/+|\/+$/g, '')}`);
  return `It is ${long('Asia/Manila', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${long('Asia/Manila', { hour: '2-digit', minute: '2-digit' })} in the Philippines and ${long('Asia/Dubai', { hour: '2-digit', minute: '2-digit' })} in Dubai. ${online.length ? `On the website right now: ${many(online.length, 'person', 'people')} (${online.slice(0, 5).map(o => `${page(o.path)} from ${land(o.country)}`).join('; ')}).` : 'Nobody is on the website right now.'}`;
}

// ── One search for the website and the handbook ──
/* The texts are not cut into words before they are searched. That took 70 milliseconds of computing for the first question, and Cloudflare
   allows little of it. Looking for a word in 400,000 letters takes one. */
const LETTER = /[\p{L}\p{N}]/u, ENDING = /^(?:e?[sd]?|ing|er)(?![\p{L}\p{N}])/u, PLURAL = /^e?s?(?![\p{L}\p{N}])/u, ARABIC = /[\u0600-\u06ff]/;
/** Whether a text has a word that begins like this. A short word has to be the whole word: "ad" is not "address". Arabic writes small words in front of others without a space. */
function has(text, word, whole = false) {
  if (ARABIC.test(word)) return text.includes(word);
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1)) if ((!i || !LETTER.test(text[i - 1])) && (word.length > 3 && !whole || (word.length > 3 ? ENDING : PLURAL).test(text.slice(i + word.length, i + word.length + 5)))) return true;
  return false;
}
/** The pieces with the rarest words of the question. A word in the title counts double. */
function best(pieces, question, most, least) {
  const words = terms(question).map(w => ({ w, in: pieces.map(p => has(p.plain, w)) })).map(x => ({ ...x, n: x.in.filter(Boolean).length })).filter(x => x.n).map(x => ({ ...x, worth: Math.log(pieces.length / x.n) }));
  return pieces.map((p, i) => ({ p, score: words.reduce((sum, x) => sum + (x.in[i] ? x.worth : 0) + (x.in[i] && p.head && has(p.head, x.w) ? x.worth : 0), 0) })).filter(x => x.score > least).sort((a, b) => b.score - a.score).slice(0, most).map(x => x.p);
}
const shelves = {};
/** The passages of the website, in the language of the question. */
const website = arabic => shelves[`web${arabic}`] ??= PASSAGES.filter(p => p[1] === arabic).map(([page, , text]) => ({ text, plain: fold(`${page.replace(/\W/g, ' ')} ${text}`), head: '' }));
// The sales handbook, cut into small pieces.
const flat = value => Array.isArray(value) ? value.map(flat).filter(Boolean).join(' ') : value && typeof value === 'object' ? Object.entries(value).filter(([k]) => !['picture', 'url', 'right', 'type'].includes(k)).map(([, v]) => flat(v)).filter(Boolean).join(' ') : value === null || value === undefined ? '' : String(value);
const SIDES = { what: 'what it is', plans: 'packages and prices', money: 'about the price', say: 'how to say it to a client', care: 'what to be careful with', who: 'who needs it', gets: 'what the client gets', steps: 'how to sell it, step by step', ask: 'what to ask the client', if: 'what to answer when a client says no', words: 'its words explained' };
async function handbook(env, url) {
  if (shelves.book) return shelves.book;
  const page = await env.ASSETS.fetch(new URL('/server/handbook/en.json', url)); if (!page.ok) return [];
  const book = await page.json(), pieces = [], add = (title, value) => { const text = flat(value).replace(/\s+/g, ' ').trim(); for (let i = 0; i < text.length;) { let end = Math.min(text.length, i + 900); if (end < text.length) { const stop = text.lastIndexOf('. ', end); if (stop > i + 400) end = stop + 1; } pieces.push({ title, text: text.slice(i, end).trim() }); i = end; } };
  for (const s of book.services) { for (const [k, side] of Object.entries(SIDES)) if (s[k]) add(`${s.title}, ${side}`, s[k]); add(`${s.title}, a ready message`, s.message?.en); }
  for (const g of book.guide) { add(`Chapter "${g.title}"`, [g.line, g.text, g.hint, g.today]); for (const b of g.blocks || []) add(`Chapter "${g.title}", ${b.title}`, b.items); }
  for (const m of book.messages) add(`Ready message "${m.title}"`, [m.when, m.texts?.en?.text]);
  return shelves.book = pieces.map(p => ({ ...p, plain: fold(`${p.title} ${p.text}`), head: fold(p.title) }));
}
/** What the website and the handbook say about a question. */
export async function found(env, url, question, more = 1) {
  const web = best(website(ARABIC.test(question) ? 1 : 0), question, 2 * more, 2), book = best(await handbook(env, url).catch(() => []), question, 3 * more, 3);
  return [...list('From the website:', web.map(p => `- ${short(p.text, 700)}`)), ...list('From the sales handbook:', book.map(p => `- ${p.title}: ${p.text}`))].join('\n');
}

/** Everything that is saved with one of these words, also what is finished, settled or in Trash. The applications of partners are found
    only for whoever may open them (`may`, rights.mjs). */
async function search(db, now, words, much, may) {
  const today = dayOf(now), like = words.slice(0, 6).map(w => `%${w.replace(/[\\%_]/g, '\\$&')}%`), any = columns => like.map((_, i) => `(${columns.map(c => `${c} LIKE ?${i + 1} ESCAPE '\\'`).join(' OR ')})`), hits = columns => any(columns).join(' + '); if (!like.length) return [];
  const [letters, tasks, reports, notes] = await Promise.all([
    rows(db, `SELECT created, payload, delivery, country, trashed, ${hits(['payload'])} AS hits FROM enquiries WHERE (${any(['payload']).join(' OR ')})${may.includes('partnerships') ? '' : ` AND ${NO_PARTNERS}`} ORDER BY hits DESC, created DESC LIMIT ${much ? 5 : 3}`, ...like),
    rows(db, `SELECT *, ${hits(['person', 'title', 'client', 'note'])} AS hits FROM desk_tasks WHERE ${any(['person', 'title', 'client', 'note']).join(' OR ')} ORDER BY hits DESC, created DESC LIMIT ${much ? 10 : 8}`, ...like),
    rows(db, `SELECT *, ${hits(['person', 'client', 'about', 'note', 'wish'])} AS hits FROM desk_reports WHERE ${any(['person', 'client', 'about', 'note', 'wish']).join(' OR ')} ORDER BY hits DESC, created DESC LIMIT ${much ? 10 : 8}`, ...like),
    rows(db, 'SELECT report, ts, person, kind, text FROM desk_notes WHERE text <> \'\' ORDER BY ts DESC LIMIT 400')
  ]), long = much ? 700 : 300;
  return [...list('Messages:', letters.map(r => letter(r, much ? 1500 : 700))), ...list('Tasks:', tasks.map(t => line(`${t.person}: ${said(t.title)}${t.client ? ` for ${short(t.client, 80)}` : ''}`, t.trashed ? 'In Trash' : t.done ? `Finished ${moment(t.done)}` : `To do, last day ${until(t.due, today) || 'not set'}`, t.note && said(t.note, long)))),
    ...list('Reports:', reports.map(r => line(`${{ unpaid: 'Not paid', discount: 'Discount request', work: 'Unfinished work', papers: 'Document' }[r.kind]}: ${short(r.client || r.about, 90)}${money(r) ? `, ${money(r)}` : ''}${r.wish ? `, asks for ${said(r.wish, 80)}` : ''}${r.closed ? `, settled ${dayOnly(r.closed)}` : ', open'}`, r.about && said(r.about, 160), r.note && said(r.note, long), ...notes.filter(n => n.report === r.id).slice(0, much ? 5 : 3).map(n => `${n.person}, ${dayOnly(n.ts)}: ${said(n.text, 300)}`), `Written by ${r.person} on ${dayOnly(r.created)}`)))];
}

const OURS = /^(?:cerevik|ai|seo|ceo|uae|usa|vat|pdf|google|instagram|facebook|linkedin|tiktok|youtube|whatsapp|elevenlabs|cloudflare|buffer|dubai|sharjah|philippines|manila|emirates|singapore|australia|canada|english|arabic|tagalog|filipino|(?:mon|tues|wednes|thurs|fri|satur|sun)day|january|february|march|april|may|june|july|august|september|october|november|december|christmas|ramadan|eid|okay|hello|hey)$/i;
/** The names and numbers in a question: words that stand in none of our own texts, or that begin with a capital letter. They are searched
    before the agent answers, so it knows the whole story of a client, and knows for sure when nothing is saved. */
export async function about(env, db, now, url, question, may) {
  const book = await handbook(env, url).catch(() => []), ours = shelves.ours ??= fold(`${known} ${GUIDE}`), usual = w => has(ours, w, true) || book.some(p => has(p.plain, w, true));
  const sentences = question.split(/[.!?؟\n]+/).map(s => s.match(/[\p{L}\p{N}][\p{L}\p{N}@.&+-]*/gu) || []), all = sentences.flat(), clear = new Set(sentences.flatMap(s => s.slice(1).filter(w => /^\p{Lu}/u.test(w) || /\d{2}/.test(w))));
  const strange = all.filter(w => w.length > 3 && terms(w).length && !usual(terms(w)[0])), words = [...new Set([...clear, ...(strange.length * 2 > all.length ? [] : strange)].filter(w => w.length > 1 && !OURS.test(w)).map(w => w.replace(/s$/, '').toLowerCase()))].slice(0, 6);
  if (!words.length) return ''; const hits = await search(db, now, words, false, may);
  // One ordinary word that our texts happen to lack is no name, so nobody is told that it was not found.
  if (!hits.length && !clear.size && (words.length < 2 || /[\u0600-\u06ff]/.test(question))) return '';
  return hits.length ? ['Everything that is saved about this, also what is finished:', ...hits].join('\n') : `A search through all messages, tasks and reports, also the finished ones, found nothing for: ${words.join(', ')}.`;
}

/** A longer search with the words of the agent itself, or a look at one day. It asks for this when what it has is not enough. */
export async function look(env, db, now, url, question, may) {
  const day = /\b20\d{2}-\d{2}-\d{2}\b/.exec(question)?.[0], words = [...new Set((question.toLowerCase().match(/[\p{L}\p{N}@.+-]{3,}/gu) || []))].filter(w => !/^(?:the|and|for|from|about|message|messages|task|tasks|report|client|day|look|search|all|website|handbook)$/.test(w)), out = await search(db, now, words, true, may);
  if (day) { const r = await dayReport(db, now, day).catch(() => null); if (r) { const top = (rows, name) => rows.map(x => `${name(x)} ${x.audience ?? x.count}`).join(', ') || 'none', high = Math.max(...r.hours); out.push(`Visitors on ${date(day)}: ${many(r.totals.audience, 'person', 'people')}, ${many(r.totals.visits, 'visit')}, ${many(r.totals.submissions, 'request')}. Countries: ${top(r.countries, c => land(c.label))}. Pages: ${top(r.pages, p => pageName(p.page))}. Came from: ${top(r.sources, s => s.label || 'directly or unknown')}.${high ? ` Most people at ${r.hours.indexOf(high)}:00, Philippine time.` : ''}`); } }
  const texts = await found(env, url, question, 2); if (texts) out.push(texts);
  return out.join('\n') || 'Nothing was found with these words.';
}
