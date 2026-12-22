import { formSubmitResult, mailKey, sendMail, ticketFor } from './mail.mjs';

export const ENQUIRIES_SCHEMA = `CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, created INTEGER NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL, delivery TEXT NOT NULL DEFAULT 'queued')`;

const ready = new WeakMap();
export async function ensureEnquiries(db) {
  if (!ready.has(db)) ready.set(db, (async () => {
    await db.prepare(ENQUIRIES_SCHEMA).run();
    await db.prepare('CREATE TABLE IF NOT EXISTS analytics_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)').run();
    const columns = await db.prepare('PRAGMA table_info(enquiries)').all();
    for (const [name, definition] of Object.entries({trashed:'INTEGER NOT NULL DEFAULT 0',last_attempt:'INTEGER NOT NULL DEFAULT 0',attempts:'INTEGER NOT NULL DEFAULT 0',delivery_detail:"TEXT NOT NULL DEFAULT ''"})) {
      if (!columns.results.some(c => c.name === name)) {
        try { await db.prepare(`ALTER TABLE enquiries ADD COLUMN ${name} ${definition}`).run(); }
        catch (error) { if (!/duplicate column/i.test(error.message)) throw error; }
      }
    }
  })().catch(error => {ready.delete(db);throw error;}));
  await ready.get(db);
}

export const subjectOf = (kind, data) => kind === 'newsletter' ? 'Newsletter signup — CEREVIK' : `Project brief — ${String(data.name || 'Website enquiry').slice(0, 80)}`;

/** Sends the email about one enquiry from the server. The enquiry itself is already safe in the panel. */
export async function deliverEnquiry(env, id) {
  const db = env.ANALYTICS_DB; await ensureEnquiries(db);
  const row = await db.prepare("UPDATE enquiries SET delivery='sending', attempts=attempts+1,last_attempt=? WHERE id=? AND trashed=0 AND delivery<>'accepted' AND (delivery<>'sending' OR last_attempt<?) RETURNING payload,kind").bind(Date.now(), id, Date.now() - 60000).first();
  if (!row) return;
  const data = JSON.parse(row.payload), sent = await sendMail(env, db, { id: `enquiry/${id}`, subject: subjectOf(row.kind, data), fields: data, replyTo: data.email });
  await db.prepare("UPDATE enquiries SET delivery=?,delivery_detail=? WHERE id=? AND delivery<>'accepted'").bind(sent.status, sent.detail, id).run();
}

/** Without a mail key the visitor's browser sends the email: FormSubmit refuses the shared address of our server.
    Returns the ticket the browser needs to report back, or '' when the server sends the email itself. */
export async function relayTicket(env, id) { return await mailKey(env, env.ANALYTICS_DB) ? '' : ticketFor(env.ANALYTICS_DB, id); }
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
  const rows = await db.prepare(`SELECT id FROM enquiries WHERE trashed = 0 AND delivery IN ('queued', 'sending', 'deferred') AND attempts < 14 AND created > ?1
    AND MAX(created, last_attempt) < ?2 - CASE WHEN attempts = 0 THEN 180000 ELSE MIN(attempts * 600000, 10800000) END ORDER BY created DESC LIMIT 3`).bind(now - 3 * 86400000, now).all();
  for (const row of rows.results) await deliverEnquiry(env, row.id);
  return rows.results.length;
}
