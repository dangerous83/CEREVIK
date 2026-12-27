/* The lock of the admin panel. Do not remove it: the owner wants /admin to stay behind a password.
   This repository is public, so the password is never written here. The website makes a key pair of its own once and keeps
   the private half in its database. admin-seal.mjs holds the password check, locked with that key: everybody may read the
   file, only the running website can open it. Change the password with tools/seal-admin.mjs.
   delete-seal.mjs holds a second password in the same way: the one of the CEO, asked before anything of the sales desk is deleted. */
import { SEAL } from './admin-seal.mjs';
import { SEAL as DELETE_SEAL } from './delete-seal.mjs';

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

async function ownKey(db) {
  const saved = () => db.prepare("SELECT value FROM analytics_meta WHERE key = 'lock:key'").first();
  let row = await saved();
  if (!row) {
    const pair = await crypto.subtle.generateKey(CURVE, true, ['deriveBits']);
    await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('lock:key', ?)").bind(JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey))).run();
    row = await saved();
  }
  return JSON.parse(row.value);
}

const opened = new WeakMap(), openedToDelete = new WeakMap();
async function open(db, seal) {
  if (!seal) return null;
  const own = await ownKey(db), privateKey = await crypto.subtle.importKey('jwk', own, CURVE, false, ['deriveBits']);
  try {
    const key = await shared(privateKey, await crypto.subtle.importKey('raw', unpack(seal.from), CURVE, false, []), 'decrypt');
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unpack(seal.iv) }, key, unpack(seal.data))));
  } catch { return null; /* Locked for another database. */ }
}
function same(a, b) {
  let different = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) different |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return different === 0;
}

/** The password in force: { salt, fits(password) }, or null while there is none. */
export async function adminLock(env, db) {
  if (!opened.has(db)) opened.set(db, open(db, SEAL).catch(error => { opened.delete(db); throw error; }));
  const seal = await opened.get(db);
  if (seal) return { salt: seal.salt, fits: async password => same(await mark(password, seal.salt), seal.mark) };
  // Without a seal, the older ADMIN_PASSWORD secret in Cloudflare is used.
  if (env.ADMIN_PASSWORD) return { salt: env.ADMIN_PASSWORD, fits: async password => same(await mark(password, 'secret'), await mark(env.ADMIN_PASSWORD, 'secret')) };
  return null;
}
/** The password of the CEO for deleting: { fits(password) }, or null while there is none. */
export async function deleteLock(db) {
  if (!openedToDelete.has(db)) openedToDelete.set(db, open(db, DELETE_SEAL).catch(error => { openedToDelete.delete(db); throw error; }));
  const seal = await openedToDelete.get(db);
  return seal ? { fits: async password => same(await mark(password, seal.salt), seal.mark) } : null;
}
/** The public half of the website's key, and whether the sealed password is in force. */
export async function lockStatus(env, db) {
  const { kty, crv, x, y } = await ownKey(db);
  await adminLock(env, db);
  return { key: { kty, crv, x, y }, sealed: Boolean(await opened.get(db)) };
}
/** A new password ends every open session. */
export async function renew(db) {
  if (!SEAL) return;
  const last = await db.prepare("SELECT value FROM analytics_meta WHERE key = 'lock:seal'").first();
  if (last?.value === SEAL.iv) return;
  await db.batch([
    db.prepare('DELETE FROM admin_sessions'),
    db.prepare("INSERT INTO analytics_meta (key, value) VALUES ('lock:seal', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(SEAL.iv)
  ]);
}
