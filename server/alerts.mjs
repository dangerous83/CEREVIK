/* What the owner hears about without opening the panel: new enquiries, problems, interested visitors, and a report every
   morning. Pop-ups go to the devices he switched on in the panel, the report also goes to the studio's email. */
import '../assets/js/admin-signals.js';
import { CATALOGUE, TARGETS } from './catalogue.mjs';
import { DAY, dayOf, dayReport, dayStart, summary } from './audience.mjs';
import { retryEnquiries } from './enquiries.mjs';
import { STUDIO, esc, mailKey, meta, sendMail, setMeta } from './mail.mjs';
import { PARTNER_SOURCE } from './partners.mjs';
import { addDevice, devices, pushAll, pushKey, removeDevice } from './push.mjs';

export const ALERTS_SCHEMA = "CREATE TABLE IF NOT EXISTS alerts (id TEXT PRIMARY KEY, created INTEGER NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', devices INTEGER NOT NULL DEFAULT 0, mail TEXT NOT NULL DEFAULT '', tries INTEGER NOT NULL DEFAULT 0, last INTEGER NOT NULL DEFAULT 0)";
const { assess, signals } = globalThis.CEREVIK.signals;
const HOUR = 3600000, REPORT_HOUR = 8, PANEL = 'https://www.cerevik.com/admin';
const names = new Map(CATALOGUE.map(p => [p.path, p.name])), regions = new Intl.DisplayNames(['en'], { type: 'region' }), SHORT = { US: 'USA', AE: 'UAE', GB: 'UK' };
const pageName = path => { const clean = '/' + path.replace(/^\/ar(?=\/|$)/, '').replace(/index\.html$|\.html$/, '').replace(/^\/+|\/+$/g, ''); return names.get(clean) || clean; };
const land = code => { if (SHORT[code]) return SHORT[code]; try { return regions.of(code); } catch { return code; } };
const from = code => code ? ` from ${['AE', 'US', 'PH', 'GB', 'NL'].includes(code) ? 'the ' : ''}${land(code)}` : '';
const many = (n, one, more = `${one}s`) => `${Number(n || 0).toLocaleString('en')} ${Number(n) === 1 ? one : more}`, people = n => many(n, 'person', 'people');
const localHour = now => new Date(now + 8 * HOUR).getUTCHours(), weekday = now => new Date(now + 8 * HOUR).getUTCDay();

const settingsOf = async db => { try { return { report: 'daily', ...JSON.parse(await meta(db, 'alerts:settings') || '{}') }; } catch { return { report: 'daily' }; } };

/** One alert. The id makes sure that nobody is told the same thing twice. */
export async function raise(env, db, now, { id, kind, title, body = '', url = '/admin', urgent = false, mail = null }) {
  const fresh = await db.prepare('INSERT OR IGNORE INTO alerts (id, created, kind, title, body, last) VALUES (?, ?, ?, ?, ?, ?) RETURNING id').bind(id, now, kind, title.slice(0, 140), body.slice(0, 600), now).first();
  if (!fresh) return false;
  const reached = await pushAll(db, { title, body, url, tag: id }, now, { urgent });
  await db.prepare('UPDATE alerts SET devices = ?, last = ? WHERE id = ?').bind(reached, now, id).run();
  if (mail) await post(env, db, now, id, mail);
  return true;
}
async function post(env, db, now, id, mail) {
  const sent = await sendMail(env, db, { id: `${id}/${dayOf(now)}`, ...mail });
  await db.prepare('UPDATE alerts SET mail = ?, tries = tries + 1, last = ? WHERE id = ?').bind(sent.status, now, id).run();
  return sent;
}

/** For an application the kind of partnership and the country say more than anything else. */
const about = data => data.source === PARTNER_SOURCE ? { title: `Partnership application: ${data.company || data.name}`, first: [data.brief?.['Partnership type'], data.brief?.Country], url: '/admin#partnerships' } : { title: `New enquiry: ${data.name}`, first: [data.services, data.budget, data.company], url: '/admin#inbox' };
export const enquiryAlert = (env, now, id, kind, data) => raise(env, env.ANALYTICS_DB, now, kind === 'newsletter'
  ? { id: `enquiry:${id}`, kind: 'enquiry', title: 'New newsletter signup', body: data.email, url: '/admin#inbox' }
  : { id: `enquiry:${id}`, kind: 'enquiry', title: about(data).title, body: `${[...about(data).first, /^\d+ files?/.exec(data.files || '')?.[0]].filter(Boolean).join(' · ')}\n${String(data.message || '').slice(0, 180)}`.trim(), url: about(data).url, urgent: true });

/** Messages that look like spam: one quiet note a day, so a robot cannot make the phone ring. */
export const heldAlert = (env, now, flood) => raise(env, env.ANALYTICS_DB, now, flood
  ? { id: `flood:${dayOf(now)}`, kind: 'problem', title: 'Unusually many messages today', body: 'More than 100 messages came through your forms. They are all in your inbox, marked "Looks like spam".', url: '/admin#inbox', urgent: true }
  : { id: `held:${dayOf(now)}`, kind: 'visitor', title: 'A message looks like spam', body: 'It is in your inbox, marked "Looks like spam". Have a look in case it is a real client.', url: '/admin#inbox' });

const DOORS = { panel: ['your admin panel', '/admin#access'], team: ['your Trends page', '/admin#access'], sales: ['the sales handbook of your team', '/admin#handbook'] };
/** Somebody keeps failing a password. `mine` counts today's wrong ones from one place, `all` those from everywhere. */
export async function guessingAlert(env, db, now, { mine, all, place, country, device, door = 'panel' }) {
  const spread = [15, 60, 250].includes(all); if (mine !== 5 && !spread) return false;
  const today = await db.prepare("SELECT COUNT(*) AS n FROM alerts WHERE kind = 'security' AND created >= ?").bind(dayStart(dayOf(now))).first(); if (Number(today.n) >= 6) return false;
  const [name, url] = DOORS[door], title = `Someone keeps trying to open ${name}`;
  const body = `${spread ? `${all} wrong passwords today, from everywhere together` : `5 wrong passwords${from(country)}, on a ${device === 'Mobile' ? 'phone' : device === 'Tablet' ? 'tablet' : 'computer'}`}. Nobody got in with them. If this was you or your team, all is well.`;
  return raise(env, db, now, { id: `guess:${door}:${dayOf(now)}:${spread ? all : place}`, kind: 'security', title, body, url, urgent: true, mail: await mailKey(env, db) ? { subject: title, fields: { What: body, 'What to do': 'If it was not you, choose a new, longer password. Your messages and settings are untouched.' } } : null });
}
/** Somebody typed the right password of the CEO, but not the code of the phone. */
export const codeAlert = (env, db, now, { all, country, device }) => raise(env, db, now, { id: `code:${dayOf(now)}:${all > 3 ? 'many' : 'some'}`, kind: 'security', title: 'Someone knows your password', body: `Your password was typed${from(country)}, on a ${device === 'Mobile' ? 'phone' : device === 'Tablet' ? 'tablet' : 'computer'}, but the code from your phone was wrong ${all} times. Nobody got in. If this was not you, change your password.`, url: '/admin#access', urgent: true });
/** The first sign-in from a country the panel was never opened from in the last 90 days. */
export async function newPlaceAlert(env, db, now, { country, device }) {
  if (!country) return false;
  const seen = await db.prepare("SELECT COUNT(*) AS n, SUM(country = ?) AS here FROM admin_access WHERE result = 'opened' AND ts < ?").bind(country, now).first();
  if (!Number(seen.n) || Number(seen.here)) return false;
  return raise(env, db, now, { id: `place:${country}:${dayOf(now)}`, kind: 'security', title: `Your panel was opened${from(country)}`, body: `On a ${device === 'Mobile' ? 'phone' : device === 'Tablet' ? 'tablet' : 'computer'}, for the first time from there. If this was not you, press "Sign out on every device" and change the password.`, url: '/admin#access', urgent: true });
}

/** Called for everything a visitor does. Only the few things worth a pop-up get through. */
export async function noticed(env, db, now, { event, session, country, path, target = '', awake = false }) {
  const place = from(country).trim(), where = `${place ? `F${place.slice(1)}, on` : 'On'} ${pageName(path)}.`;
  if (event === 'form_error') return raise(env, db, now, { id: `form:${Math.floor(now / HOUR)}`, kind: 'problem', title: 'Your contact form had a problem', body: `A visitor${from(country)} could not send it${target.includes(':') ? ` (${target.split(':')[1]})` : ''}. The page offered WhatsApp and email instead.`, url: '/admin#activity', urgent: true });
  if (event === 'contact_click') return raise(env, db, now, { id: `tap:${session}`, kind: 'visitor', title: { whatsapp: 'Someone opened WhatsApp to write to you', phone: 'Someone tapped your phone number', email: 'Someone tapped your email address' }[target] || 'Someone tapped a contact link', body: where, url: '/admin#activity', urgent: true });
  if (event === 'form_start') return raise(env, db, now, { id: `start:${session}`, kind: 'visitor', title: 'Someone is filling in your contact form', body: where, url: '/admin#activity' });
  if (awake && TARGETS.some(t => t.code === country) && !await db.prepare('SELECT 1 AS yes FROM analytics_people WHERE country = ? AND session <> ? LIMIT 1').bind(country, session).first()) return raise(env, db, now, { id: `first:${country}`, kind: 'visitor', title: `Your first visitor from ${land(country)}`, body: `Now on ${pageName(path)}.`, url: '/admin#overview' });
  if (event === 'page_ping' || event === 'page_leave') {
    const visit = await db.prepare("SELECT SUM(seconds) AS seconds, COUNT(*) AS pages FROM analytics_people WHERE session = ? AND event = 'page_view'").bind(session).first();
    if (Number(visit?.seconds) >= 240 && Number(visit?.pages) >= 3) {
      const today = await db.prepare("SELECT COUNT(*) AS n FROM alerts WHERE kind = 'fan' AND created >= ?").bind(dayStart(dayOf(now))).first();
      if (Number(today.n) < 4) return raise(env, db, now, { id: `fan:${session}`, kind: 'fan', title: 'A visitor is really interested', body: `${many(Math.round(visit.seconds / 60), 'minute')} on your site, ${many(visit.pages, 'page')} opened. ${where}`, url: '/admin#activity' });
    }
  }
  return false;
}

// ── The report ──
const listed = (rows, name, most = 4) => rows.slice(0, most).map(r => `${name(r)} ${r.audience ?? r.count}`).join(', ');
export async function buildReport(db, now, day, weekly = false) {
  const month = await summary(db, now, 30), week = weekly ? await summary(db, now, 7) : null, one = weekly ? null : await dayReport(db, now, day);
  const totals = weekly ? week.totals : one.totals, before = weekly ? week.before : one.before, countries = (weekly ? week.countries : one.countries).filter(c => c.label), pages = weekly ? week.pages : one.pages;
  const notes = signals(assess({ pages: month.pages, before: month.pagesBefore, catalogue: CATALOGUE, audience: month.totals.audience }), { days: 30, total: month.totals, before: month.before, countries: month.countries, markets: TARGETS, formErrors: totals.formErrors || 0 });
  const n = totals.audience || 0, when = weekly ? 'Last 7 days' : 'Yesterday', change = before ? n - (before.audience || 0) : null;
  const facts = {
    People: `${n}${change === null ? '' : change ? ` (${change > 0 ? '+' : '−'}${Math.abs(change)} against ${weekly ? 'the week' : 'the day'} before)` : ` (same as ${weekly ? 'the week' : 'the day'} before)`}`,
    From: listed(countries, r => land(r.label)), 'Most opened': listed(pages, r => pageName(r.page)),
    Enquiries: String(totals.submissions || 0), 'Tapped WhatsApp, phone or email': String(totals.contactClicks || 0), 'Opened Contact': String(totals.interested || 0),
    'Form problems': totals.formErrors ? String(totals.formErrors) : '',
    Strong: notes.strong.filter(s => s.tone !== 'wait').slice(0, 2).map(s => `${s.title}. ${s.text}`).join(' '), 'Needs work': notes.weak.filter(s => !['wait', 'strong'].includes(s.tone)).slice(0, 2).map(s => `${s.title}. ${s.text}${s.tip ? ` ${s.tip}` : ''}`).join(' '),
    'Good to know': notes.news.filter(s => s.tone !== 'wait').slice(0, 2).map(s => `${s.title}. ${s.text}`).join(' ')
  };
  const title = n ? `${when}: ${people(n)} on your website` : `${when}: nobody visited your website`;
  const body = n ? [facts.From && `From ${facts.From}.`, facts['Most opened'] && `Most opened: ${facts['Most opened']}.`, totals.submissions ? `${many(totals.submissions, 'new enquiry', 'new enquiries')}.` : 'No enquiries.', totals.contactClicks ? `${people(totals.contactClicks)} tapped WhatsApp, phone or email.` : ''].filter(Boolean).join(' ') : 'A new post with a link to one of your pages brings people back.';
  const row = ([k, v]) => `<tr><td style="padding:10px 16px 10px 0;border-top:1px solid #0E3B2E;color:#8FC9B8;font-size:13px;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:10px 0;border-top:1px solid #0E3B2E;color:#EAFFF8;font-size:15px;line-height:1.55">${esc(v)}</td></tr>`;
  const html = `<div style="background:#010F0B;padding:34px 18px;font-family:'Open Sans',Arial,sans-serif"><div style="max-width:580px;margin:0 auto"><p style="margin:0 0 6px;color:#51D9B8;font-size:12px;letter-spacing:2px">CEREVIK · ${esc(when.toUpperCase())}</p><p style="margin:0;color:#EAFFF8;font-size:52px;line-height:1.1;font-weight:300">${n.toLocaleString('en')}</p><p style="margin:2px 0 22px;color:#C2D8CF;font-size:16px">${n === 1 ? 'person' : 'people'} on your website</p><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">${Object.entries(facts).filter(([k, v]) => v && k !== 'People').map(row).join('')}</table><p style="margin:26px 0 0"><a href="${PANEL}" style="display:inline-block;padding:13px 22px;border-radius:999px;background:#51D9B8;color:#01140E;font-weight:bold;font-size:15px;text-decoration:none">Open the panel</a></p></div></div>`;
  return { title, body, mail: { subject: title, fields: facts, html } };
}

/** Everything that is waiting: emails to try again and the report. Visitors and a clock outside call this often; it is cheap. */
const lately = new WeakMap();
export async function runDue(env, db, now) {
  if (now - (lately.get(db) || 0) < 60000) return;
  lately.set(db, now);
  await retryEnquiries(env, now);
  const { report } = await settingsOf(db), today = dayOf(now);
  if (localHour(now) >= REPORT_HOUR && (report === 'daily' || report === 'weekly' && weekday(now) === 1)) {
    const weekly = report === 'weekly', day = dayOf(now - DAY), id = `${weekly ? 'week' : 'report'}:${day}`;
    if (!await db.prepare('SELECT 1 AS yes FROM alerts WHERE id = ?').bind(id).first()) await raise(env, db, now, { id, kind: 'report', url: '/admin', ...await buildReport(db, now, day, weekly) });
    const waiting = await db.prepare("SELECT id FROM alerts WHERE id = ? AND mail NOT IN ('accepted', '') AND tries < 12 AND last < ?").bind(id, now - 1200000).first();
    if (waiting) await post(env, db, now, id, (await buildReport(db, now, day, weekly)).mail);
  }
  if (localHour(now) === 3) await db.prepare('DELETE FROM alerts WHERE created < ?').bind(dayStart(today) - 60 * DAY).run();
}

// ── The "Alerts" part of the panel ──
export async function alertsState(env, db) {
  const [key, list, settings, service, log] = [await pushKey(db), await devices(db), await settingsOf(db), await mailKey(env, db), (await db.prepare("SELECT created, kind, title, body, devices, mail FROM alerts ORDER BY created DESC LIMIT 8").all()).results];
  return { key, devices: list, settings, mail: { to: STUDIO, service: service ? 'resend' : 'formsubmit', fixed: Boolean(env.RESEND_API_KEY) }, log };
}
export async function alertsAction(env, db, now, data) {
  if (data.action === 'subscribe') {
    if (!await addDevice(db, data.subscription, data.name, now)) return { error: 'This browser did not give a valid address for pop-ups.' };
    const reached = await pushAll(db, { title: 'Alerts are on', body: 'You will hear about new enquiries, problems and your visitors here.', url: '/admin#alerts', tag: 'welcome' }, now, { only: data.subscription.endpoint, urgent: true });
    return { ok: true, reached };
  }
  if (data.action === 'unsubscribe') { await removeDevice(db, data.endpoint); return { ok: true }; }
  if (data.action === 'settings') { if (!['daily', 'weekly', 'off'].includes(data.report)) return { error: 'Choose daily, weekly or off.' }; await setMeta(db, 'alerts:settings', JSON.stringify({ report: data.report })); return { ok: true }; }
  if (data.action === 'mail-key') {
    const key = String(data.key || '').trim();
    if (!/^re_[A-Za-z0-9_]{10,120}$/.test(key)) return { error: 'A Resend key starts with "re_". Please copy the whole key.' };
    const sent = await sendMail({ ...env, RESEND_API_KEY: key }, db, { id: `connect/${now}`, subject: 'Your website can email you now', fields: { CEREVIK: 'New enquiries and your morning report arrive in this inbox from now on.' } });
    if (sent.status !== 'accepted') return { error: sent.detail };
    await setMeta(db, 'mail:key', key); return { ok: true };
  }
  if (data.action === 'mail-remove') { await db.prepare("DELETE FROM analytics_meta WHERE key = 'mail:key'").run(); return { ok: true }; }
  if (data.action === 'test') {
    const report = await buildReport(db, now, dayOf(now - DAY)), reached = await pushAll(db, { title: 'Test: this is how an alert looks', body: report.title, url: '/admin#alerts', tag: 'test' }, now, { urgent: true });
    const sent = data.mail === true ? await sendMail(env, db, { id: `test/${now}`, ...report.mail }) : null;
    return { ok: true, reached, mail: sent };
  }
  return { error: 'Unknown action.' };
}
