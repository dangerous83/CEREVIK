import { FORMSUBMIT, formSubmitBody, formSubmitResult, mailKey, sendMail, ticketFor } from './mail.mjs';

export const ENQUIRIES_SCHEMA = `CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, created INTEGER NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL, delivery TEXT NOT NULL DEFAULT 'queued')`;

const ready = new WeakMap();
export async function ensureEnquiries(db) {
  if (!ready.has(db)) ready.set(db, (async () => {
    await db.prepare(ENQUIRIES_SCHEMA).run();
    await db.prepare('CREATE TABLE IF NOT EXISTS analytics_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)').run();
    // The files themselves are in the private bucket (files.mjs). stored is 1 once a file has fully arrived.
    await db.prepare('CREATE TABLE IF NOT EXISTS enquiry_files (id TEXT PRIMARY KEY, enquiry TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, size INTEGER NOT NULL, created INTEGER NOT NULL, stored INTEGER NOT NULL DEFAULT 0)').run();
    await db.prepare('CREATE INDEX IF NOT EXISTS enquiry_files_enquiry ON enquiry_files(enquiry)').run();
    const columns = await db.prepare('PRAGMA table_info(enquiries)').all();
    for (const [name, definition] of Object.entries({trashed:'INTEGER NOT NULL DEFAULT 0',last_attempt:'INTEGER NOT NULL DEFAULT 0',attempts:'INTEGER NOT NULL DEFAULT 0',delivery_detail:"TEXT NOT NULL DEFAULT ''",country:"TEXT NOT NULL DEFAULT ''"})) {
      if (!columns.results.some(c => c.name === name)) {
        try { await db.prepare(`ALTER TABLE enquiries ADD COLUMN ${name} ${definition}`).run(); }
        catch (error) { if (!/duplicate column/i.test(error.message)) throw error; }
      }
    }
  })().catch(error => {ready.delete(db);throw error;}));
  await ready.get(db);
}

/** The email about one saved enquiry. The rows and their order are the same as in the email a visitor's browser sends (main.js).
    Questions a client left open get no row. The form has no budget any more; older enquiries still show theirs.
    `brief` holds the questions of one page (brief.mjs); each gets its own row. */
const ROWS = ['name', 'email', 'company', 'phone', 'services', 'brief', 'message', 'links', 'files', 'budget', 'timeline', 'source', 'ref'];
const written = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Manila' });
function enquiryMail({ kind, payload, created }) {
  const data = JSON.parse(payload), fields = Object.fromEntries(ROWS.filter(k => data[k]).flatMap(k => k === 'brief' ? Object.entries(data.brief) : [[k, data[k]]]));
  // A late email tells when the client really wrote.
  if (Date.now() - created > 3600000) fields.received = `${written.format(created)}, Philippine time`;
  return { subject: kind === 'newsletter' ? 'Newsletter signup — CEREVIK' : `Project brief — ${String(data.name || 'Website enquiry').slice(0, 80)}`, fields, replyTo: data.email };
}

/** Sends the email about one enquiry from the server. The enquiry itself is already safe in the panel. */
export async function deliverEnquiry(env, id) {
  const db = env.ANALYTICS_DB; await ensureEnquiries(db);
  const row = await db.prepare("UPDATE enquiries SET delivery='sending', attempts=attempts+1,last_attempt=? WHERE id=? AND trashed=0 AND delivery<>'accepted' AND (delivery<>'sending' OR last_attempt<?) RETURNING payload,kind,created").bind(Date.now(), id, Date.now() - 60000).first();
  if (!row) return;
  const mail = enquiryMail(row), sent = await sendMail(env, db, { id: `enquiry/${id}${mail.fields.received ? '/late' : ''}`, ...mail });
  await db.prepare("UPDATE enquiries SET delivery=?,delivery_detail=? WHERE id=? AND delivery<>'accepted'").bind(sent.status, sent.detail, id).run();
}

/** Without a mail key the visitor's browser sends the email: FormSubmit refuses the shared address of our server.
    Returns the ticket the browser needs to report back, or '' when the server sends the email itself. */
export async function relayTicket(env, id) { return await mailKey(env, env.ANALYTICS_DB) ? '' : ticketFor(env.ANALYTICS_DB, id); }
/** The same for the owner's browser, which needs the finished email too. Null when the server sends the email itself. */
export async function relayFor(env, row) { const ticket = await relayTicket(env, row.id); return ticket ? { ticket, url: FORMSUBMIT, body: formSubmitBody(enquiryMail(row)) } : null; }
export async function relayReport(env, { id, ticket, status, success, message }) {
  const db = env.ANALYTICS_DB; await ensureEnquiries(db);
  if (!/^[a-f0-9-]{36}$/.test(id || '') || ticket !== await ticketFor(db, id)) return false;
  const answer = formSubmitResult(Number(status) || 0, { success, message: String(message || '').slice(0, 300) });
  await db.prepare("UPDATE enquiries SET delivery=?, delivery_detail=?, attempts=attempts+1, last_attempt=? WHERE id=? AND delivery<>'accepted'").bind(answer.status, answer.detail, Date.now(), id).run();
  return true;
}

/** Emails that did not go out are tried again: after a few minutes, then with longer and longer pauses, for three days. */
export async function retryEnquiries(env, now) {
  const db = env.ANALYTICS_DB; await ensureEnquiries(db);
  // Some waited for the owner to press ACTIVATE FORM. An email that went out later proves that it is done, so they can go too.
  await db.prepare("UPDATE enquiries SET delivery = 'deferred' WHERE delivery = 'activation-required' AND last_attempt < (SELECT MAX(last_attempt) FROM enquiries WHERE delivery = 'accepted')").run();
  const rows = await db.prepare(`SELECT id FROM enquiries WHERE trashed = 0 AND delivery IN ('queued', 'sending', 'deferred') AND attempts < 14 AND created > ?1
    AND MAX(created, last_attempt) < ?2 - CASE WHEN attempts = 0 THEN 180000 ELSE MIN(attempts * 600000, 10800000) END ORDER BY created DESC LIMIT 3`).bind(now - 3 * 86400000, now).all();
  for (const row of rows.results) await deliverEnquiry(env, row.id);
  return rows.results.length;
}
