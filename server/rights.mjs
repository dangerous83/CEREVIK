/* Which pages of the panel a member may open (the owner's wish, 29 December 2026).
   · The admin agent, Paid ads, Settings and Partnerships are for the CEO alone. The applications of partners are hidden from everybody else in Messages too.
   · Social media is for the CEO, and for whoever he ticks under "Who can use Social media" on that page. A tick excludes AI drafting and media analysis.
   · Every other page is open to everybody who can sign in.
   The server decides it with every question, so a tick that is taken away counts at once. The panel only follows (assets/js/admin-pages.js).
   Each tick is a line of its own in analytics_meta, so two quick ones never overwrite each other. */
import { CEO, memberNames } from './lock.mjs';

export const CLOSED = ['social', 'ads', 'settings', 'agent', 'partnerships', 'seo'];
const line = member => `may:social:${member}`;

/** The closed pages this member may open: all of them for the CEO, ['social'] for whoever has the tick, else none. */
export async function mayOpen(db, member) {
  if (member === CEO) return CLOSED;
  return member && await db.prepare('SELECT 1 AS yes FROM analytics_meta WHERE key = ?').bind(line(member)).first() ? ['social'] : [];
}
/** Everybody but the CEO, with their tick. */
export async function ticks(db) {
  const given = new Set((await db.prepare("SELECT key FROM analytics_meta WHERE key LIKE 'may:social:%'").all()).results.map(r => r.key));
  return { members: (await memberNames(db) || []).filter(name => name !== CEO).map(name => ({ name, social: given.has(line(name)) })) };
}
/** Gives or takes the tick. The caller has checked that it is the CEO. */
export async function tick(db, { member, social }) {
  if (typeof social !== 'boolean' || member === CEO || !(await memberNames(db) || []).includes(member)) return { error: 'This member is not in the team any more.' };
  await (social ? db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES (?, '1')") : db.prepare('DELETE FROM analytics_meta WHERE key = ?')).bind(line(member)).run();
  return ticks(db);
}
/** A deleted member takes the tick along, so nobody who later gets the same name finds it. */
export const forgetTick = (db, member) => db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(line(member)).run();
