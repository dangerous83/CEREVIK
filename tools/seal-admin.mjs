#!/usr/bin/env node
/* Sets the users and passwords of /admin, or with "delete" the password that the CEO types before something of the sales desk is deleted.
   1. Open https://www.cerevik.com/api/admin/lock and copy the text.
   2. Everybody at once, also when only one of them changes. The list comes through the input, never from a file in this folder:
        node tools/seal-admin.mjs '<that text>' team < list.json
        [{ "name": "Alvin", "password": "…" }, { "name": "Darwin", "user": "…", "password": "…" }, …]   the CEO first, without a user
      For one new member, while everybody else keeps their password and stays signed in:
        node tools/seal-admin.mjs '<that text>' join < one.json      { "name": "…", "user": "…", "password": "…" }
      Then commit server/join-seal.mjs. The name is the one of DOOR in src/pages/admin.mjs.
      For the password for deleting: node tools/seal-admin.mjs '<that text>' delete   then type it and press Enter.
      For the first box, one password for the whole team: node tools/seal-admin.mjs '<that text>' door   then type it.
      For a new phone of the CEO, when the old one and the backup codes are lost: node tools/seal-admin.mjs '<that text>' setup
      It prints a setup code that works once, for 7 days. Give it to the CEO only, then commit server/setup-seal.mjs.
   3. Commit server/admin-seal.mjs (or server/delete-seal.mjs) and publish. The old passwords stop working. A new seal of
      /admin also ends every open session. Delete list.json. */
import { writeFile } from 'node:fs/promises';
import { text } from 'node:stream/consumers';
import { createInterface } from 'node:readline/promises';
import { CEO, mark, pack, shared, teamSeal, unpack } from '../server/lock.mjs';
import { base32 } from '../server/phone-code.mjs';

const CURVE = { name: 'ECDH', namedCurve: 'P-256' }, given = JSON.parse(process.argv[2] || '{}'), key = given.key || given, forDelete = process.argv[3] === 'delete', forTeam = process.argv[3] === 'team', forSetup = process.argv[3] === 'setup', forDoor = process.argv[3] === 'door', forJoin = process.argv[3] === 'join', file = forJoin ? 'join-seal.mjs' : forDoor ? 'door-seal.mjs' : forDelete ? 'delete-seal.mjs' : forSetup ? 'setup-seal.mjs' : 'admin-seal.mjs';
if (!key.x || !key.y) { console.error('Give the text of /api/admin/lock as the first argument.'); process.exit(1); }
if (!forDelete && !forTeam && !forSetup && !forDoor && !forJoin) { console.error('Add "team", "join", "door", "setup" or "delete" at the end.'); process.exit(1); }
const stop = why => { console.error(why); process.exit(1); };
async function team() {
  let list; try { list = JSON.parse(await text(process.stdin)); } catch { stop('The list is not valid JSON.'); }
  list = list.map(({ name, user = '', password }) => ({ name: String(name || '').trim(), user: user.trim().toLowerCase(), password: String(password || '').trim() }));
  if (list[0]?.name !== CEO || list[0].user) stop(`${CEO} comes first, without a user.`);
  if (list.slice(1).some(m => !m.name || !m.user) || new Set(list.map(m => m.user)).size !== list.length) stop('Everybody else needs a name and a user of their own.');
  if (list.some(m => m.password.length < 8)) stop('Use at least 8 characters for every password.');
  return teamSeal(list);
}
async function oneMember() {
  let one; try { one = JSON.parse(await text(process.stdin)); } catch { stop('The member is not valid JSON.'); }
  const name = String(one.name || '').trim(), user = String(one.user || '').trim().toLowerCase(), password = String(one.password || '').trim();
  if (!name || !user || name === CEO) stop('The new member needs a name and a user of their own.');
  if (password.length < 8) stop('Use at least 8 characters for every password.');
  return { name, user, password };
}
async function forPhone() {
  const code = base32(crypto.getRandomValues(new Uint8Array(10))).slice(0, 16), salt = pack(crypto.getRandomValues(new Uint8Array(24)));
  console.log(`Setup code, only for the CEO: ${code.match(/.{4}/g).join('-')}`);
  return { salt, mark: await mark(code, salt), until: Date.now() + 7 * 86400000 };
}
async function onePassword() {
  const ask = createInterface({ input: process.stdin, output: process.stderr }), password = (await ask.question('New password: ')).trim(); ask.close();
  if (password.length < 8) stop('Use at least 8 characters.');
  const salt = pack(crypto.getRandomValues(new Uint8Array(24))); return { salt, mark: await mark(password, salt) };
}

// A wrong copy of the key is not a point on the curve and is refused here.
const website = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: key.x, y: key.y }, CURVE, false, []), once = await crypto.subtle.generateKey(CURVE, false, ['deriveBits']);
const iv = crypto.getRandomValues(new Uint8Array(12)), content = JSON.stringify(await (forTeam ? team() : forJoin ? oneMember() : forSetup ? forPhone() : onePassword()));
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await shared(once.privateKey, website, 'encrypt'), new TextEncoder().encode(content));
const back = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await shared(once.privateKey, website, 'decrypt'), unpack(pack(data))));
if (back !== content) throw new Error('The seal could not be read back.');

const seal = { from: pack(await crypto.subtle.exportKey('raw', once.publicKey)), iv: pack(iv), data: pack(data) };
await writeFile(new URL(`../server/${file}`, import.meta.url), `// The ${forJoin ? 'login of one new member of /admin' : forDoor ? 'check of the password of the first box of /admin' : forDelete ? 'check of the password for deleting' : forSetup ? 'setup code for a phone of the CEO' : 'check of every user and password of /admin'}, locked for the website's own key. Written by tools/seal-admin.mjs.\nexport const SEAL = ${JSON.stringify(seal, null, 2).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'")};\n`);
console.log(`Sealed. Commit server/${file} and publish.`);
