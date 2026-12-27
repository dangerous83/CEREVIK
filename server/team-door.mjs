/* The door of a page for the team: one password that the owner chooses in the panel, with a cookie and a table of its own.
   Trends (/trends) and the sales handbook (/sales) stand behind one each. Nothing under /api/admin asks for these cookies, so a password
   of the team never opens the panel. Only a salted hash (PBKDF2) of the password is kept. */
import { meta, setMeta } from './mail.mjs';
import { adminLock, pack, unpack } from './lock.mjs';

const DAY = 86400000, STAY = 30 * DAY; // STAY: how long a colleague stays signed in.
const ROUNDS = 25000, SHORTEST = 10;

async function stretch(password, salt, rounds) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, key, 256));
}
async function fits(lock, password) {
  const a = await stretch(password, unpack(lock.salt), lock.rounds), b = unpack(lock.hash);
  let different = a.length ^ b.length; for (let i = 0; i < a.length; i++) different |= a[i] ^ b[i];
  return different === 0;
}

/** `id` names the counters, `cookie` and `table` hold the sign-ins, `lock` is where the password lies in analytics_meta. `tools` are the
    sign-in helpers of analytics.mjs. */
export function teamDoor({ id, cookie, table, lock: key }) {
  const lockOf = async db => { try { const lock = JSON.parse(await meta(db, key) || 'null'); return lock?.hash ? lock : null; } catch { return null; } };
  const codeOf = async (request, { cookieValue, digest }) => { const token = cookieValue(request, cookie); return /^[a-f0-9]{64}$/.test(token) ? digest(token) : ''; };
  const hand = (token, seconds) => ({ 'Set-Cookie': `${cookie}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}` });
  return {
    schema: `CREATE TABLE IF NOT EXISTS ${table} (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)`,
    isOpen: async db => Boolean(await lockOf(db)),
    /** Is somebody of the team signed in? */
    async knows(request, db, now, tools) {
      const code = await codeOf(request, tools);
      return Boolean(code && await db.prepare(`SELECT 1 AS yes FROM ${table} WHERE token = ? AND expires > ?`).bind(code, now).first());
    },
    async login(db, now, password, { json, digest, random, count, guessed, address }) {
      const lock = await lockOf(db); if (!lock) return json({ error: 'This page is not open yet. Ask Alvin for the password.' }, 503);
      if (typeof password !== 'string' || password.length > 256) return json({ error: 'Invalid login' }, 400);
      const place = await digest(`${id}:${address}:${lock.salt}`), day = Math.floor(now / DAY);
      if (await count(`${id}-login:${place}:${Math.floor(now / 900000)}`, now + 900000) > 8) return json({ error: 'Too many attempts. Please wait 15 minutes.' }, 429, { 'Retry-After': '900' });
      if (await count(`${id}-login:${place}:day${day}`, now + DAY) > 60) return json({ error: 'Too many attempts today. Please try again tomorrow.' }, 429, { 'Retry-After': '86400' });
      if (!await fits(lock, password.trim())) { guessed({ mine: await count(`${id}-wrong:${place}:${day}`, now + DAY), all: await count(`${id}-wrong:${day}`, now + DAY), place: place.slice(-12) }); return json({ error: 'Incorrect password.' }, 401); }
      const fresh = random();
      await db.batch([db.prepare(`DELETE FROM ${table} WHERE expires <= ?`).bind(now), db.prepare(`INSERT INTO ${table} (token, expires) VALUES (?, ?)`).bind(await digest(fresh), now + STAY)]);
      return json({ ok: true }, 200, hand(fresh, STAY / 1000));
    },
    async logout(request, db, tools) {
      const code = await codeOf(request, tools); if (code) await db.prepare(`DELETE FROM ${table} WHERE token = ?`).bind(code).run();
      return tools.json({ ok: true }, 200, hand('', 0));
    },
    // ── For the owner ──
    /** Since when the door is open and on how many devices, or null while it is closed. */
    async state(db, now) {
      const lock = await lockOf(db); if (!lock) return null;
      return { since: lock.since, devices: Number((await db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE expires > ?`).bind(now).first()).n) };
    },
    /** Did the owner ever choose a password here? It stays true after closing. */
    everOpen: async db => Boolean(await meta(db, key)),
    async setPassword(env, db, now, value) {
      const password = typeof value === 'string' ? value.trim() : '';
      if (password.length < SHORTEST || password.length > 200) return { error: `Please use at least ${SHORTEST} characters.` };
      if (await (await adminLock(env, db))?.fits(password)) return { error: 'This is the password of your own panel. Please choose another one for the team.' };
      const salt = crypto.getRandomValues(new Uint8Array(16));
      await setMeta(db, key, JSON.stringify({ salt: pack(salt), rounds: ROUNDS, hash: pack(await stretch(password, salt, ROUNDS)), since: now }));
      await db.prepare(`DELETE FROM ${table}`).run(); // A new password signs everybody out.
      return { ok: true };
    },
    async close(db, now) {
      await setMeta(db, key, JSON.stringify({ closed: now })); await db.prepare(`DELETE FROM ${table}`).run();
      return { ok: true };
    }
  };
}
