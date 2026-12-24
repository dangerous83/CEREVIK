/* Small helpers against floods and guessing, shared by the forms, the files and the sign-in. */

/** The part of an address that stays with one home or office. IPv6 devices change the rest by themselves, and so could an attacker. */
export function network(address) {
  if (!address.includes(':')) return address;
  const [head, tail] = address.split('::').map(part => part.split(':').filter(Boolean));
  return (tail ? [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail] : head).slice(0, 4).join(':');
}
export const networkOf = request => network(request.headers.get('CF-Connecting-IP') || 'unknown');

/* Whoever is over a limit is remembered here for a while, so a flood does not use up the free writes of the database. */
const shut = new Map();
export async function count(db, key, expires, maximum = Infinity) {
  if (shut.get(key) > Date.now()) return maximum + 1;
  const row = await db.prepare('INSERT INTO analytics_limits (key, count, expires) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count').bind(key, expires).first();
  if (Number(row.count) > maximum) { if (shut.size > 5000) shut.clear(); shut.set(key, expires); }
  return Number(row.count);
}
export const limit = async (db, key, maximum, expires) => await count(db, key, expires, maximum) <= maximum;

/** Why a message looks like advertising from a robot, or ''. Such a message is still kept and shown, only without a pop-up and an email. */
export function suspicious({ name = '', company = '', message = '' }, trap) {
  if (trap) return 'A field that people cannot see was filled in.';
  const links = message.match(/https?:\/\/|\bwww\./gi)?.length || 0;
  if (/\[url\b|<a\s|\bhref\s*=/i.test(message)) return 'It holds the code of web links.';
  if (/https?:\/\/|\bwww\./i.test(`${name} ${company}`)) return 'There is a web link where a name belongs.';
  return links > 4 ? `It holds ${links} web links.` : '';
}
