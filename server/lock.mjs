/* The lock of the admin panel. Do not remove it: the owner wants /admin to stay behind a password.
   This repository is public, so the password is never written here. The website makes a key pair of its own once and keeps
   the private half in its database. admin-seal.mjs holds the password check of every member, locked with that key: everybody may
   read the file, only the running website can open it. Change the passwords with tools/seal-admin.mjs.
   delete-seal.mjs holds a second password in the same way: the one of the CEO, asked before anything of the sales desk is deleted.
   setup-seal.mjs holds the setup code for the phone of the CEO (phone-code.mjs). */
import { SEAL } from './admin-seal.mjs';
import { SEAL as DELETE_SEAL } from './delete-seal.mjs';
import { SEAL as SETUP_SEAL } from './setup-seal.mjs';

const CURVE = { name: 'ECDH', namedCurve: 'P-256' }, text = new TextEncoder(), HMAC = { name: 'HMAC', hash: 'SHA-256' };
export const pack = data => btoa(String.fromCharCode(...new Uint8Array(data)));
export const unpack = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));

/** What is kept instead of the password. */
export async function mark(password, salt) {
  return pack(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', text.encode(salt), HMAC, false, ['sign']), text.encode(password)));
}
/** The same key for both sides: the website uses its private half, the tool uses the public one. */
export async function shared(privateKey, publicKey, use) {
  const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: publicKey }, privateKey, 256), base = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: text.encode('cerevik admin') }, base, { name: 'AES-GCM', length: 256 }, false, [use]);
}

/* Cloudflare keeps every older copy of the website open under an address of its own, with the same database. Those copies do not ask for
   the code of the phone. So the website has a second key, which they do not know: once admin-seal.mjs is locked with it, renew() takes
   the first key away and no older copy can check a password any more. */
const KEY = 'lock:key2', FIRST_KEY = 'lock:key', KEPT_DELETE = 'lock:delete';
const kept = async (db, key) => (await db.prepare('SELECT value FROM analytics_meta WHERE key = ?').bind(key).first())?.value;
async function ownKey(db) {
  const saved = () => db.prepare('SELECT value FROM analytics_meta WHERE key = ?').bind(KEY).first();
  let row = await saved();
  if (!row) {
    const pair = await crypto.subtle.generateKey(CURVE, true, ['deriveBits']);
    await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES (?, ?)").bind(KEY, JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey))).run();
    row = await saved();
  }
  return JSON.parse(row.value);
}

const opened = new WeakMap(), openedToDelete = new WeakMap();
async function openWith(own, seal) {
  if (!own || !seal) return null;
  const privateKey = await crypto.subtle.importKey('jwk', own, CURVE, false, ['deriveBits']);
  try {
    const key = await shared(privateKey, await crypto.subtle.importKey('raw', unpack(seal.from), CURVE, false, []), 'decrypt');
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unpack(seal.iv) }, key, unpack(seal.data))));
  } catch { return null; /* Locked for another key. */ }
}
const firstKey = async db => JSON.parse(await kept(db, FIRST_KEY) || 'null');
const open = async (db, seal) => await openWith(await ownKey(db), seal) || await openWith(await firstKey(db), seal);
function same(a, b) {
  let different = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) different |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return different === 0;
}

/* What admin-seal.mjs holds: { salt, members: [{ name, user, mark }], list }. The first member is the CEO, who signs in without a user.
   list is the page with all users and passwords. It is locked once more with the password of the CEO, so not even the website can
   read it before he has typed it. A seal from before has only { salt, mark }: one password, the one of the CEO. */
const ROUNDS = 25000;
export const CEO = 'Alvin';
async function listKey(password, salt, use) {
  const base = await crypto.subtle.importKey('raw', text.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, base, { name: 'AES-GCM', length: 256 }, false, [use]);
}
/** For tools/seal-admin.mjs: what goes into the seal. `team` is [{ name, user, password }], the CEO first and without a user. */
export async function teamSeal(team) {
  const salt = pack(crypto.getRandomValues(new Uint8Array(24))), members = [];
  for (const { name, user = '', password } of team) members.push({ name, user, mark: await mark(password, `${salt}:${user}`) });
  const listSalt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await listKey(team[0].password, listSalt, 'encrypt'), text.encode(JSON.stringify(team)));
  return { salt, members, list: { salt: pack(listSalt), iv: pack(iv), data: pack(data) } };
}

/** The passwords in force, or null while there are none.
    member(user, password) gives the name of who signs in, or ''. Without a user it is the CEO.
    fits(password) is true for the password of anybody. list(password) gives all users and passwords, or null when it is not the CEO. */
export async function adminLock(env, db) {
  if (!opened.has(db)) opened.set(db, open(db, SEAL).catch(error => { opened.delete(db); throw error; }));
  const seal = await opened.get(db);
  if (seal?.members) {
    const right = async (m, password) => same(await mark(password, `${seal.salt}:${m.user}`), m.mark);
    return {
      salt: seal.salt,
      member: async (user, password) => { const m = seal.members.find(one => one.user === user); return m && await right(m, password) ? m.name : ''; },
      fits: async password => { for (const m of seal.members) if (await right(m, password)) return true; return false; },
      list: async password => {
        if (!await right(seal.members[0], password)) return null;
        const { salt, iv, data } = seal.list;
        return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unpack(iv) }, await listKey(password, unpack(salt), 'decrypt'), unpack(data))));
      }
    };
  }
  const alone = (salt, fits) => ({ salt, fits, member: async (user, password) => !user && await fits(password) ? CEO : '', list: async () => null });
  if (seal) return alone(seal.salt, async password => same(await mark(password, seal.salt), seal.mark));
  // Without a seal, the older ADMIN_PASSWORD secret in Cloudflare is used.
  if (env.ADMIN_PASSWORD) return alone(env.ADMIN_PASSWORD, async password => same(await mark(password, 'secret'), await mark(env.ADMIN_PASSWORD, 'secret')));
  return null;
}
/** The setup code in force: { id, until, fits(code) }, or null while there is none. */
export async function setupLock(db) {
  const seal = await open(db, SETUP_SEAL);
  return seal ? { id: SETUP_SEAL.iv, until: seal.until, fits: async code => same(await mark(code, seal.salt), seal.mark) } : null;
}
const openDelete = async db => await open(db, DELETE_SEAL) || JSON.parse(await kept(db, KEPT_DELETE) || 'null');
/** The password of the CEO for deleting: { fits(password) }, or null while there is none. */
export async function deleteLock(db) {
  if (!openedToDelete.has(db)) openedToDelete.set(db, openDelete(db).catch(error => { openedToDelete.delete(db); throw error; }));
  const seal = await openedToDelete.get(db);
  return seal ? { fits: async password => same(await mark(password, seal.salt), seal.mark) } : null;
}
/** The public half of the website's key, and whether the sealed password is in force. */
export async function lockStatus(env, db) {
  const { kty, crv, x, y } = await ownKey(db);
  await adminLock(env, db);
  // onlyThisKey: the first key is gone, so no older copy of the website opens the panel.
  return { key: { kty, crv, x, y }, sealed: Boolean(await opened.get(db)), onlyThisKey: !await openWith(await firstKey(db), SEAL) && Boolean(await openWith(await ownKey(db), SEAL)) };
}
/** A new password ends every open session. The first key leaves as soon as the seal no longer needs it. */
export async function renew(db) {
  if (!SEAL) return;
  if (await kept(db, FIRST_KEY) && await openWith(await ownKey(db), SEAL)) {
    // The password for deleting was sealed with the first key; its check moves into the database.
    const forDeleting = await openDelete(db);
    if (forDeleting) await db.batch([
      db.prepare('INSERT INTO analytics_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(KEPT_DELETE, JSON.stringify(forDeleting)),
      db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(FIRST_KEY)
    ]);
  }
  if (await kept(db, 'lock:seal') === SEAL.iv) return;
  await db.batch([
    db.prepare('DELETE FROM admin_sessions'),
    db.prepare("INSERT INTO analytics_meta (key, value) VALUES ('lock:seal', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(SEAL.iv)
  ]);
}
