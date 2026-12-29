/* The second step of the CEO: a code from an authenticator app (TOTP, RFC 6238), asked after the password. It is switched
   off now (AT_SIGN_IN, AT_LIST).
   The first phone is connected right after the password: the page shows the QR code, and the first six digits finish it (the owner's
   wish, 28 December 2026, no setup code to type). From then on the password alone can never connect another phone. When the phone and
   the backup codes are both lost, a setup code is the way back in: node tools/seal-admin.mjs '<text of /api/admin/lock>' setup, then
   publish. The CEO types it in place of the six digits, and the QR code for a new phone comes. It works once. */
import { meta, setMeta } from './mail.mjs';
import { pack, setupLock } from './lock.mjs';

/** Where the code is asked: at the sign-in of the CEO, and for the list of passwords. Both are off since 29 December 2026: the owner found
    it annoying. A phone that was connected stays saved, so true brings the code back. */
export const AT_SIGN_IN = false, AT_LIST = false;
const PHONE = 'code:phone', PENDING = 'code:pending', USED = 'code:setup-used', LAST = 'code:last', TICKET = 'code:ticket';
const STEP = 30000, BACKUPS = 8, WAIT = 20 * 60000, LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const read = async (db, key) => { try { return JSON.parse(await meta(db, key) || 'null'); } catch { return null; } };
const changed = done => Number(done.meta?.changes || 0) === 1;

export const base32 = bytes => { let bits = '', out = ''; for (const b of bytes) bits += b.toString(2).padStart(8, '0'); for (let i = 0; i < bits.length; i += 5) out += LETTERS[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; return out; };
const bytesOf = value => { const bits = [...value].map(c => LETTERS.indexOf(c).toString(2).padStart(5, '0')).join(''); return Uint8Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8), 2)); };
/** The six digits of one half minute. */
export async function digits(secret, step) {
  const key = await crypto.subtle.importKey('raw', bytesOf(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']), message = new DataView(new ArrayBuffer(8));
  message.setUint32(0, Math.floor(step / 2 ** 32)); message.setUint32(4, step >>> 0);
  const hash = new DataView(await crypto.subtle.sign('HMAC', key, message.buffer)), at = hash.getUint8(19) & 15;
  return String((hash.getUint32(at) & 0x7fffffff) % 1000000).padStart(6, '0');
}
/** The half minute a code belongs to, or 0. The clock of a phone may be one step early or late. */
async function stepOf(secret, code, now) {
  const here = Math.floor(now / STEP); let found = 0;
  for (const step of [here - 1, here, here + 1]) if (await digits(secret, step) === code) found = step;
  return found;
}
const tidy = value => String(value).toUpperCase().replace(/[^A-Z0-9]/g, '');
const hashOf = async (salt, code) => pack(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${code}`)));
/** Every code works once. */
async function firstUse(db, step) {
  await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES (?, '0')").bind(LAST).run();
  return changed(await db.prepare('UPDATE analytics_meta SET value = ? WHERE key = ? AND CAST(value AS INTEGER) < ?').bind(String(step), LAST, step).run());
}

export const connected = async db => Boolean((await read(db, PHONE))?.secret);

/** 'right', 'used' or 'wrong' for the code of the app or a backup code. */
export async function checkCode(db, typed, now) {
  const kept = await meta(db, PHONE), phone = JSON.parse(kept), code = tidy(typed);
  if (/^\d{6}$/.test(code)) { const step = await stepOf(phone.secret, code, now); return !step ? 'wrong' : await firstUse(db, step) ? 'right' : 'used'; }
  const hash = await hashOf(phone.salt, code); if (!phone.backup.includes(hash)) return 'wrong';
  const rest = JSON.stringify({ ...phone, backup: phone.backup.filter(one => one !== hash) });
  return changed(await db.prepare('UPDATE analytics_meta SET value = ? WHERE key = ? AND value = ?').bind(rest, PHONE, kept).run()) ? 'right' : 'used';
}

/** The list was opened with a code: for ten minutes the password alone is enough to delete somebody in it. */
export async function giveTicket(db, now) {
  const ticket = base32(crypto.getRandomValues(new Uint8Array(20)));
  await setMeta(db, TICKET, JSON.stringify({ hash: await hashOf('ticket', ticket), until: now + 600000 })); return ticket;
}
export async function ticketFits(db, typed, now) { const kept = await read(db, TICKET); return Boolean(kept && now < kept.until && await hashOf('ticket', typed) === kept.hash); }

/** Is this the setup code, still unused and in time? */
export async function setupFits(db, typed, now) {
  const lock = await setupLock(db);
  return Boolean(lock && now < lock.until && await meta(db, USED) !== lock.id && await lock.fits(tidy(typed)));
}
/** First half: a new key for the app. It counts only after a code made with it comes back. */
export async function begin(db, now) {
  const secret = base32(crypto.getRandomValues(new Uint8Array(20)));
  await setMeta(db, PENDING, JSON.stringify({ secret, made: now }));
  return { secret, link: `otpauth://totp/CEREVIK:User%20Credential?secret=${secret}&issuer=CEREVIK` };
}
/** Second half: the phone is connected. Gives the backup codes, which are shown this one time, or null when the code is wrong. */
export async function finish(db, typed, now) {
  const pending = await read(db, PENDING), lock = await setupLock(db); if (!pending || now - pending.made > WAIT) return null;
  const step = await stepOf(pending.secret, tidy(typed), now); if (!step) return null;
  const backup = Array.from({ length: BACKUPS }, () => base32(crypto.getRandomValues(new Uint8Array(10))).slice(0, 12)), salt = pack(crypto.getRandomValues(new Uint8Array(16)));
  const phone = { secret: pending.secret, since: now, salt, backup: await Promise.all(backup.map(code => hashOf(salt, code))) };
  const put = (key, value) => db.prepare('INSERT INTO analytics_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value);
  // Whoever was signed in as the CEO before is signed out.
  await db.batch([put(PHONE, JSON.stringify(phone)), ...(lock ? [put(USED, lock.id)] : []), put(LAST, String(step)), db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(PENDING), db.prepare("DELETE FROM admin_sessions WHERE member IN ('Alvin', '')")]);
  return backup.map(code => code.match(/.{4}/g).join('-'));
}
