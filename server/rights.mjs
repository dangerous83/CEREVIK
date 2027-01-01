/* Which pages of the panel a member may open (the owner's wish, 29 and 30 December 2026).
   · Social media, Paid ads, SEO Intelligence and the page AI agent are for the CEO, and for whoever he switches on for them, page by page,
     under Settings, "Who can open what". Only he can give or take a page.
   · Settings, Cyber Intelligence and Partnerships are for the CEO alone. The applications of partners are hidden from everybody else in Messages too.
   · Every other page is open to everybody who can sign in, and so is the talk with the AI agent behind the green button (agent.mjs).
   A page that was given is for working on it. What leaves the panel or belongs to the CEO stays with him: keys, GitHub, publishing website
   texts, the voice of the agent, and the AI in Social media.
   The server decides it with every question, so a page that is taken away closes at once. The panel only follows (assets/js/admin-pages.js).
   Each switch is a line of its own in analytics_meta, so two quick ones never overwrite each other. */
import { CEO, memberNames } from './lock.mjs';

/** The pages the CEO can give to a member. */
export const GIVEN = ['social', 'ads', 'seo', 'agent'];
export const CLOSED = [...GIVEN, 'settings', 'partnerships', 'cyber', 'social2', 'reach'];
const line = (page, member) => `may:${page}:${member}`;

/** The closed pages this member may open: all of them for the CEO, for everybody else those he has given. */
export async function mayOpen(db, member, session = '') {
  if (member === CEO) {
    const proof = session && await db.prepare('SELECT 1 AS ok FROM analytics_limits WHERE key = ? AND expires > ?').bind('cyber:owner:' + session, Date.now()).first();
    return proof ? CLOSED : CLOSED.filter(page => page !== 'cyber' && page !== 'reach');
  }
  if (!member) return [];
  const given = new Set((await db.prepare(`SELECT key FROM analytics_meta WHERE key IN (${GIVEN.map(() => '?').join(', ')})`).bind(...GIVEN.map(page => line(page, member))).all()).results.map(r => r.key));
  return GIVEN.filter(page => given.has(line(page, member)));
}
/** Everybody but the CEO, with the pages they have. */
export async function ticks(db) {
  const given = new Set((await db.prepare("SELECT key FROM analytics_meta WHERE key LIKE 'may:%'").all()).results.map(r => r.key));
  return { members: (await memberNames(db) || []).filter(name => name !== CEO).map(name => ({ name, may: GIVEN.filter(page => given.has(line(page, name))) })) };
}
/** Gives or takes one page. The caller has checked that it is the CEO. */
export async function tick(db, { member, page, on }) {
  if (typeof on !== 'boolean' || !GIVEN.includes(page)) return { error: 'This did not work. Please open the admin again.' };
  if (member === CEO || !(await memberNames(db) || []).includes(member)) return { error: 'This member is not in the team any more.' };
  await (on ? db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES (?, '1')") : db.prepare('DELETE FROM analytics_meta WHERE key = ?')).bind(line(page, member)).run();
  return ticks(db);
}
/** A deleted member takes the pages along, so nobody who later gets the same name finds them. */
export const forgetTick = (db, member) => db.batch(GIVEN.map(page => db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(line(page, member))));
