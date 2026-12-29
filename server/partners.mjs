/* The applications of the page /business-partnership. They are ordinary messages (enquiries) with one more thing: how far the talk is.
   Only the CEO opens them (rights.mjs). For everybody else they stand in no list, no folder and no copy. */
export const PARTNER_SOURCE = 'Landing page: Business Partnerships';
/** For a query on enquiries: only the applications, or everything but them. */
export const PARTNERS_ONLY = `COALESCE(json_extract(payload, '$.source'), '') = '${PARTNER_SOURCE}'`, NO_PARTNERS = `COALESCE(json_extract(payload, '$.source'), '') <> '${PARTNER_SOURCE}'`;
export const STATES = ['new', 'talking', 'partner', 'closed'];
const ready = new WeakSet();
async function ensure(db) { if (ready.has(db)) return; await db.prepare('CREATE TABLE IF NOT EXISTS partner_state (enquiry TEXT PRIMARY KEY, state TEXT NOT NULL, changed INTEGER NOT NULL)').run(); ready.add(db); }

/** Every application that is not in Trash, the newest first. The panel counts, groups and searches them itself. */
export async function partners(db, now) {
  await ensure(db);
  const rows = (await db.prepare(`SELECT e.id, e.created, e.payload, e.delivery, COALESCE(s.state, 'new') AS state FROM enquiries e LEFT JOIN partner_state s ON s.enquiry = e.id
    WHERE e.kind = 'project-enquiry' AND e.trashed = 0 AND ${PARTNERS_ONLY.replace('payload', 'e.payload')} ORDER BY e.created DESC LIMIT 500`).all()).results;
  return { now, applications: rows.map(({ payload, ...row }) => { const { name, email, company, phone, message, brief } = JSON.parse(payload); return { ...row, name, email, company, phone, message, brief: brief || {} }; }) };
}
/** How far the talk with this company is. */
export async function setState(db, now, { id, state }) {
  if (!/^[a-f0-9-]{36}$/.test(id || '') || !STATES.includes(state)) return { error: 'Invalid action.' };
  await ensure(db);
  if (!await isPartner(db, id)) return { error: 'This application is not here any more.', status: 404 };
  await db.prepare('INSERT INTO partner_state (enquiry, state, changed) VALUES (?1, ?2, ?3) ON CONFLICT(enquiry) DO UPDATE SET state = ?2, changed = ?3').bind(id, state, now).run();
  // What belongs to a message that was deleted forever goes too.
  await db.prepare('DELETE FROM partner_state WHERE enquiry NOT IN (SELECT id FROM enquiries)').run();
  return { ok: true, state };
}
export const isPartner = async (db, id) => Boolean(await db.prepare(`SELECT 1 AS yes FROM enquiries WHERE id = ? AND ${PARTNERS_ONLY}`).bind(id).first());
