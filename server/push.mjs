/* Pop-ups on the owner's phone and computer (Web Push). No outside account is needed: the website makes its own key pair
   once and keeps it in its database. Every message is encrypted for the one device it goes to (RFC 8291 and RFC 8292). */
import { STUDIO, meta } from './mail.mjs';

export const PUSH_SCHEMA = "CREATE TABLE IF NOT EXISTS push_devices (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, last INTEGER NOT NULL DEFAULT 0, failures INTEGER NOT NULL DEFAULT 0)";
const text = new TextEncoder(), DH = { name: 'ECDH', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', namedCurve: 'P-256' };
const pack = data => btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = value => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
const stretch = async (secret, salt, info, length) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']), length * 8));

async function ownKey(db) {
  let saved = await meta(db, 'push:key');
  if (!saved) {
    const pair = await crypto.subtle.generateKey(SIGN, true, ['sign', 'verify']);
    await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('push:key', ?)").bind(JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey))).run();
    saved = await meta(db, 'push:key');
  }
  return JSON.parse(saved);
}
/** The public half, in the form a browser wants it. */
export async function pushKey(db) { const { x, y } = await ownKey(db); return pack(join(new Uint8Array([4]), unpack(x), unpack(y))); }

/** Locks a message for one device. `fixed` is only used by the test, with the numbers from the standard. */
export async function seal(message, device, fixed = {}) {
  const theirs = unpack(device.p256dh), secret = unpack(device.auth), once = fixed.pair || await crypto.subtle.generateKey(DH, true, ['deriveBits']), salt = fixed.salt || crypto.getRandomValues(new Uint8Array(16));
  const ours = new Uint8Array(await crypto.subtle.exportKey('raw', once.publicKey));
  const common = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, DH, false, []) }, once.privateKey, 256));
  const base = await stretch(common, secret, join(text.encode('WebPush: info\0'), theirs, ours), 32);
  const key = await crypto.subtle.importKey('raw', await stretch(base, salt, text.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const locked = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: await stretch(base, salt, text.encode('Content-Encoding: nonce\0'), 12) }, key, join(text.encode(message), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, ours.length]), ours, locked);
}
async function permit(db, endpoint, now) {
  const jwk = await ownKey(db), part = value => pack(text.encode(JSON.stringify(value)));
  const claim = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 43200, sub: `mailto:${STUDIO}` })}`;
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d }, SIGN, false, ['sign']);
  return `vapid t=${claim}.${pack(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, text.encode(claim)))}, k=${await pushKey(db)}`;
}

export async function addDevice(db, subscription, name, now) {
  const { endpoint, keys = {} } = subscription || {};
  let address; try { address = new URL(endpoint); } catch { return false; }
  if (address.protocol !== 'https:' || endpoint.length > 1200 || !/^[\w-]{80,100}$/.test(keys.p256dh || '') || !/^[\w-]{16,40}$/.test(keys.auth || '')) return false;
  await db.prepare('INSERT INTO push_devices (endpoint, p256dh, auth, name, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, name = excluded.name, failures = 0').bind(endpoint, keys.p256dh, keys.auth, String(name || 'Device').slice(0, 60), now).run();
  return true;
}
export const removeDevice = (db, endpoint) => db.prepare('DELETE FROM push_devices WHERE endpoint = ?').bind(String(endpoint || '')).run();
export const devices = async db => (await db.prepare('SELECT endpoint, name, created, last FROM push_devices ORDER BY created').all()).results;

/** Sends one pop-up to every device, or to one. Returns how many devices took it. */
export async function pushAll(db, message, now, { only = '', urgent = false } = {}) {
  const list = (await db.prepare(`SELECT endpoint, p256dh, auth FROM push_devices${only ? ' WHERE endpoint = ?' : ''}`).bind(...(only ? [only] : [])).all()).results;
  const results = await Promise.all(list.map(async device => {
    try {
      const response = await fetch(device.endpoint, { method: 'POST', headers: { Authorization: await permit(db, device.endpoint, now), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: urgent ? 'high' : 'normal' }, body: await seal(JSON.stringify(message), device), signal: AbortSignal.timeout(15000) });
      if (response.status === 404 || response.status === 410) { await removeDevice(db, device.endpoint); return 0; }
      await db.prepare(response.ok ? 'UPDATE push_devices SET last = ?1, failures = 0 WHERE endpoint = ?2' : 'UPDATE push_devices SET failures = failures + 1 WHERE endpoint = ?2 AND ?1 > 0').bind(now, device.endpoint).run();
      return response.ok ? 1 : 0;
    } catch { return 0; }
  }));
  return results.reduce((a, b) => a + b, 0);
}
