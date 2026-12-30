/* The lock of the admin panel. Do not remove it: the owner wants /admin to stay behind a password.
   This repository is public, so the password is never written here. The website makes a key pair of its own once and keeps
   the private half in its database. admin-seal.mjs holds the password check of every member, locked with that key: everybody may
   read the file, only the running website can open it. Change the passwords with tools/seal-admin.mjs. The website takes each new seal
   into its database once; from then on the members live there (MEMBERS), so the CEO can delete one.
   delete-seal.mjs holds a second password in the same way: the one of the CEO, asked before anything of the sales desk is deleted.
   setup-seal.mjs holds the setup code for the phone of the CEO (phone-code.mjs).
   join-seal.mjs holds one new member, who comes to the others without a new seal for everybody (join).
   door-seal.mjs holds the password of the first box: one for the whole team, asked before the sign-in of a member. */
import { SEAL } from './admin-seal.mjs';
import { SEAL as DELETE_SEAL } from './delete-seal.mjs';
import { SEAL as SETUP_SEAL } from './setup-seal.mjs';
import { SEAL as DOOR_SEAL } from './door-seal.mjs';
import { SEAL as JOIN_SEAL } from './join-seal.mjs';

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
   the code of the phone, or still know a member who was deleted. So the website now has another key, which they do not know, and
   renew() takes the older ones away: no older copy can open a seal any more. */
const KEY = 'lock:key3', OLDER = ['lock:key2', 'lock:key'], KEPT_DELETE = 'lock:delete', MEMBERS = 'lock:members', TAKEN = 'lock:taken';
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

const openedToDelete = new WeakMap(), openedDoor = new WeakMap();
async function openWith(own, seal) {
  if (!own || !seal) return null;
  const privateKey = await crypto.subtle.importKey('jwk', own, CURVE, false, ['deriveBits']);
  try {
    const key = await shared(privateKey, await crypto.subtle.importKey('raw', unpack(seal.from), CURVE, false, []), 'decrypt');
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unpack(seal.iv) }, key, unpack(seal.data))));
  } catch { return null; /* Locked for another key. */ }
}
const read = async (db, key) => JSON.parse(await kept(db, key) || 'null');
const put = (db, key, value) => db.prepare('INSERT INTO analytics_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value);
async function open(db, seal) {
  if (!seal) return null;
  let content = await openWith(await ownKey(db), seal);
  for (const key of OLDER) content ||= await openWith(await read(db, key), seal);
  return content;
}
function same(a, b) {
  let different = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) different |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return different === 0;
}

/* What admin-seal.mjs holds: { salt, members: [{ name, user, mark }], list }. The first member is the CEO, who signs in without a user.
   list is the page with all users and passwords. It is locked once more with the password of the CEO, so not even the website can
   read it before he has typed it. */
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
  return { salt, members, list: await lockList(team) };
}
/** The list of all users and passwords, locked with the password of the CEO, who is the first in it. */
async function lockList(team) {
  const listSalt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await listKey(team[0].password, listSalt, 'encrypt'), text.encode(JSON.stringify(team)));
  return { salt: pack(listSalt), iv: pack(iv), data: pack(data) };
}

/** The passwords in force, or null while there are none.
    member(user, password) gives the name of who signs in, or ''. Without a user it is the CEO.
    fits(password) is true for the password of anybody. list(password) gives all users and passwords, or null when it is not the CEO.
    remove(user, password) deletes a member for good and gives the list that is left. */
export async function adminLock(env, db) {
  const seal = await read(db, MEMBERS);
  if (seal) {
    const right = async (m, password) => same(await mark(password, `${seal.salt}:${m.user}`), m.mark);
    const lock = {
      salt: seal.salt,
      member: async (user, password) => { const m = seal.members.find(one => one.user === user); return m && await right(m, password) ? m.name : ''; },
      fits: async password => { for (const m of seal.members) if (await right(m, password)) return true; return false; },
      list: async password => {
        if (!await right(seal.members[0], password)) return null;
        const { salt, iv, data } = seal.list;
        const team = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unpack(iv) }, await listKey(password, unpack(salt), 'decrypt'), unpack(data))));
        // Who joined later stays in a seal of their own until the CEO deletes somebody: only his password can write the list again.
        for (const one of seal.joined || []) { const m = await open(db, one); if (m && !team.some(t => t.user === m.user)) team.push(m); }
        return team;
      },
      remove: async (user, password) => {
        const team = await lock.list(password), gone = user && team?.find(m => m.user === user); if (!gone) return null;
        const left = team.filter(m => m !== gone);
        await db.batch([
          put(db, MEMBERS, JSON.stringify({ salt: seal.salt, members: seal.members.filter(m => m.user !== user), list: await lockList(left) })),
          db.prepare('DELETE FROM admin_sessions WHERE member = ?').bind(gone.name)
        ]);
        return { name: gone.name, team: left };
      }
    };
    return lock;
  }
  const alone = (salt, fits) => ({ salt, fits, member: async (user, password) => !user && await fits(password) ? CEO : '', list: async () => null });
  // Without a seal, the older ADMIN_PASSWORD secret in Cloudflare is used.
  if (env.ADMIN_PASSWORD) return alone(env.ADMIN_PASSWORD, async password => same(await mark(password, 'secret'), await mark(env.ADMIN_PASSWORD, 'secret')));
  return null;
}
/** The first names of everybody who can sign in, for the pictures. */
export const memberNames = async db => (await read(db, MEMBERS))?.members.map(m => m.name) || null;
/** The setup code in force: { id, until, fits(code) }, or null while there is none. */
export async function setupLock(db) {
  const seal = await open(db, SETUP_SEAL);
  return seal ? { id: SETUP_SEAL.iv, until: seal.until, fits: async code => same(await mark(code, seal.salt), seal.mark) } : null;
}
/** The password of the first box: { fits(password) }, or null when the seal cannot be opened; then nobody gets in. */
export async function doorLock(db) {
  if (!openedDoor.has(db)) openedDoor.set(db, open(db, DOOR_SEAL).catch(error => { openedDoor.delete(db); throw error; }));
  const seal = await openedDoor.get(db);
  return seal ? { fits: async password => same(await mark(password, seal.salt), seal.mark) } : null;
}
const openDelete = async db => await open(db, DELETE_SEAL) || await read(db, KEPT_DELETE);
/** The password of the CEO for deleting: { fits(password) }, or null while there is none. */
export async function deleteLock(db) {
  if (!openedToDelete.has(db)) openedToDelete.set(db, openDelete(db).catch(error => { openedToDelete.delete(db); throw error; }));
  const seal = await openedToDelete.get(db);
  return seal ? { fits: async password => same(await mark(password, seal.salt), seal.mark) } : null;
}
/** The public half of the website's key, and whether the sealed password is in force. */
export async function lockStatus(env, db) {
  const { kty, crv, x, y } = await ownKey(db);
  let older = false; for (const key of OLDER) older ||= Boolean(await openWith(await read(db, key), SEAL));
  // onlyThisKey: the older keys are gone, so no older copy of the website opens the panel.
  return { key: { kty, crv, x, y }, sealed: Boolean(await kept(db, MEMBERS)), onlyThisKey: !older };
}
/** Takes the new member of join-seal.mjs to the others, once: the logins, passwords and open sessions of everybody else stay as they are.
    A seal that was taken before never comes back, so a member who was deleted stays deleted. */
async function join(db) {
  if (!JOIN_SEAL) return;
  const taken = await read(db, TAKEN) || []; if (taken.includes(JOIN_SEAL.iv)) return;
  const team = await read(db, MEMBERS), one = await open(db, JOIN_SEAL); if (!team || !one?.user || !one.password) return;
  const known = team.members.some(m => m.user === one.user || m.name === one.name);
  if (!known) team.members.push({ name: one.name, user: one.user, mark: await mark(one.password, `${team.salt}:${one.user}`) });
  await db.batch([
    ...(known ? [] : [put(db, MEMBERS, JSON.stringify({ ...team, joined: [...team.joined || [], JOIN_SEAL] }))]),
    put(db, TAKEN, JSON.stringify([...taken, JOIN_SEAL.iv]))
  ]);
}
/** Takes a new seal into the database, once. That ends every open session, and the older keys leave. A seal that was taken before never
    comes back, so an older copy of the website cannot bring back a member who was deleted. */
export async function renew(db) { await renewTeam(db); await join(db); }
async function renewTeam(db) {
  if (!SEAL) return;
  const taken = await read(db, TAKEN) || []; if (taken.includes(SEAL.iv)) return;
  const content = await open(db, SEAL), forDeleting = await openDelete(db); if (!content?.members) return;
  await db.batch([
    put(db, MEMBERS, JSON.stringify(content)), put(db, TAKEN, JSON.stringify([...taken, SEAL.iv])),
    ...(await kept(db, 'lock:seal') === SEAL.iv ? [] : [db.prepare('DELETE FROM admin_sessions'), put(db, 'lock:seal', SEAL.iv)]),
    // The password for deleting was sealed with an older key; its check stays in the database.
    ...(forDeleting ? [put(db, KEPT_DELETE, JSON.stringify(forDeleting)), ...OLDER.map(key => db.prepare('DELETE FROM analytics_meta WHERE key = ?').bind(key))] : [])
  ]);
}
