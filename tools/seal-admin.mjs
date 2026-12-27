#!/usr/bin/env node
/* Sets the password of /admin, or with "delete" the one that the CEO types before something of the sales desk is deleted.
   1. Open https://www.cerevik.com/api/admin/lock and copy the text.
   2. node tools/seal-admin.mjs '<that text>'   then type the password and press Enter.
      For the password for deleting: node tools/seal-admin.mjs '<that text>' delete
   3. Commit server/admin-seal.mjs (or server/delete-seal.mjs) and publish. The old password stops working. A new password of
      /admin also ends every open session. */
import { writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { mark, pack, shared, unpack } from '../server/lock.mjs';

const CURVE = { name: 'ECDH', namedCurve: 'P-256' }, given = JSON.parse(process.argv[2] || '{}'), key = given.key || given, forDelete = process.argv[3] === 'delete', file = forDelete ? 'delete-seal.mjs' : 'admin-seal.mjs';
if (!key.x || !key.y) { console.error('Give the text of /api/admin/lock as the first argument.'); process.exit(1); }
const ask = createInterface({ input: process.stdin, output: process.stderr }), password = (await ask.question('New password: ')).trim(); ask.close();
if (password.length < 8) { console.error('Use at least 8 characters.'); process.exit(1); }

// A wrong copy of the key is not a point on the curve and is refused here.
const website = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: key.x, y: key.y }, CURVE, false, []), once = await crypto.subtle.generateKey(CURVE, false, ['deriveBits']);
const salt = pack(crypto.getRandomValues(new Uint8Array(24))), iv = crypto.getRandomValues(new Uint8Array(12)), content = JSON.stringify({ salt, mark: await mark(password, salt) });
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await shared(once.privateKey, website, 'encrypt'), new TextEncoder().encode(content));
const back = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await shared(once.privateKey, website, 'decrypt'), unpack(pack(data))));
if (back !== content) throw new Error('The seal could not be read back.');

const seal = { from: pack(await crypto.subtle.exportKey('raw', once.publicKey)), iv: pack(iv), data: pack(data) };
await writeFile(new URL(`../server/${file}`, import.meta.url), `// The ${forDelete ? 'check of the password for deleting' : 'admin password check'}, locked for the website's own key. Written by tools/seal-admin.mjs.\nexport const SEAL = ${JSON.stringify(seal, null, 2).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'")};\n`);
console.log(`Sealed. Commit server/${file} and publish.`);
