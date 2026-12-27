/* Files that clients attach to a project brief. Anybody on the internet can send one, so nothing here trusts the visitor:
   · a file is only taken for an enquiry that was saved minutes ago, with the ticket that enquiry got;
   · the first bytes decide what a file is, never its name or what the browser says;
   · every file, enquiry, address and the whole store have a limit, so the free storage cannot fill up;
   · files stay in the private bucket and only open behind the password of the panel, never as a page of this website.
   The enquiry itself is saved first. When a file fails, the enquiry is already in the inbox. */
import { meta, ticketFor } from './mail.mjs';
import { ensureEnquiries } from './enquiries.mjs';
import { limit, networkOf } from './guard.mjs';
import { raise } from './alerts.mjs';

const MB = 1048576;
/* The same limits stand in assets/js/lead-form.js and on the form. TOTAL is for all files of all clients together. */
export const LIMITS = { file: 10 * MB, brief: 25 * MB, count: 5, total: 500 * MB, day: 30, window: 3600000 };
const uuid = value => /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value || '');
const place = (enquiry, id) => `enquiries/${enquiry}/${id}`;
const TYPES = {
  pdf: 'application/pdf', jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', heic: 'image/heic',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};
/** Pictures every browser can show. Everything else is only downloaded. */
export const SHOWN = new Set(['jpg', 'png', 'gif', 'webp']);

const latin = new TextDecoder('latin1');
/** Word, PowerPoint and Excel files are zip files. Their list of contents stands at the end and says which one it is. */
function office(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let at = bytes.length - 22, stop = Math.max(0, bytes.length - 65557); at >= stop; at--) {
    if (view.getUint32(at, true) !== 0x06054b50) continue;
    const size = view.getUint32(at + 12, true), start = view.getUint32(at + 16, true);
    if (!size || size > MB || start + size > at) return '';
    const names = []; let next = start;
    while (next + 46 <= start + size && view.getUint32(next, true) === 0x02014b50) {
      const length = view.getUint16(next + 28, true);
      names.push(latin.decode(bytes.subarray(next + 46, next + 46 + length)));
      next += 46 + length + view.getUint16(next + 30, true) + view.getUint16(next + 32, true);
    }
    // Macros are small programs. A client's document does not need them.
    if (!names.includes('[Content_Types].xml') || names.some(name => /vbaProject|\.(?:exe|dll|js|vbs|bat|cmd|scr)$/i.test(name))) return '';
    return names.includes('word/document.xml') ? 'docx' : names.includes('ppt/presentation.xml') ? 'pptx' : names.includes('xl/workbook.xml') ? 'xlsx' : '';
  }
  return '';
}
/** What a file really is, by its own bytes: a key of TYPES, or '' when we do not take it. */
export function kindOf(bytes) {
  if (bytes.length < 12) return '';
  const head = latin.decode(bytes.subarray(0, 1024));
  if (head.startsWith('\xFF\xD8\xFF')) return 'jpg';
  if (bytes[0] === 0x89 && head.startsWith('PNG\r\n\x1A\n', 1)) return 'png';
  if (/^GIF8[79]a/.test(head)) return 'gif';
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') return 'webp';
  if (/^(?:heic|heix|heim|heis|hevc|mif1|msf1)/.test(head.slice(8, 12)) && head.slice(4, 8) === 'ftyp') return 'heic';
  if (head.startsWith('PK\x03\x04')) return office(bytes);
  return head.includes('%PDF-') && !/^(?:\s*<|MZ|\x7fELF|#!)/.test(head) ? 'pdf' : '';
}
/** A name that is safe to show and to save, with the ending that belongs to the real type. */
export function nameOf(value, kind) {
  let name = ''; try { name = decodeURIComponent(value || ''); } catch { /* keeps the spare name */ }
  // Control signs, signs a computer does not allow in names, and signs that turn the reading direction to hide an ending.
  name = name.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, '').replace(/[\\/:*?"<>|]/g, ' ').replace(/\.[a-z0-9]{1,5}$/i, '').replace(/\s+/g, ' ').replace(/^[.\s]+|[.\s]+$/g, '');
  return `${[...name].slice(0, 80).join('') || 'file'}.${kind}`;
}

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const digest = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');

/** The permission to add files to one enquiry, or '' when there is nowhere to keep them. */
export const fileTicket = async (env, id) => env.FILM_BUCKET ? ticketFor(env.ANALYTICS_DB, `files:${id}`) : '';

/** The whole question, or null when it is longer than `maximum` bytes. */
export async function readUpTo(request, maximum) {
  if (!request.body || Number(request.headers.get('Content-Length')) > maximum) return null;
  const reader = request.body.getReader(), chunks = []; let length = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    length += value.length; if (length > maximum) { await reader.cancel().catch(() => {}); return null; }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length); let at = 0;
  for (const chunk of chunks) { bytes.set(chunk, at); at += chunk.length; }
  return bytes;
}

/** Takes one file. `reason` tells the form why a file was refused: type, size, full, limit, late or failed. */
export async function receiveFile({ request, env, waitUntil }) {
  const refuse = (reason, status) => json({ success: false, reason }, status);
  if (request.method !== 'POST') return refuse('failed', 405);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return refuse('failed', 403);
  const db = env.ANALYTICS_DB, bucket = env.FILM_BUCKET; if (!db || !bucket) return refuse('failed', 503);
  const enquiry = request.headers.get('X-Enquiry'), id = request.headers.get('X-File');
  if (!uuid(enquiry) || !uuid(id) || !request.body) return refuse('failed', 400);
  if (Number(request.headers.get('Content-Length')) > LIMITS.file) return refuse('size', 413);
  const now = Date.now(); let reserved = false;
  try {
    await ensureEnquiries(db);
    if (request.headers.get('X-Ticket') !== await fileTicket(env, enquiry)) return refuse('failed', 403);
    const about = await db.prepare("SELECT created FROM enquiries WHERE id = ? AND kind = 'project-enquiry' AND trashed = 0").bind(enquiry).first();
    if (!about || now - about.created > LIMITS.window) return refuse('late', 403);
    // The same file again, because the first answer got lost on the way.
    const before = await db.prepare('SELECT enquiry, stored FROM enquiry_files WHERE id = ?').bind(id).first();
    if (before) return before.enquiry === enquiry && before.stored ? json({ success: true }) : refuse('failed', 409);
    const today = Math.floor(now / 86400000), key = `files:${await digest(`${networkOf(request)}:${today}:${await meta(db, 'relay:key')}`)}`;
    if (!await limit(db, key, LIMITS.day, (today + 1) * 86400000)) return refuse('limit', 429);

    const bytes = await readUpTo(request, LIMITS.file);
    if (!bytes) return refuse('size', 413);
    const kind = kindOf(bytes); if (!kind) return refuse('type', 415);
    // The place is taken before the file is saved, so many files at once cannot pass the limits together.
    const taken = await db.prepare(`INSERT OR IGNORE INTO enquiry_files (id, enquiry, name, kind, size, created, stored) SELECT ?1, ?2, ?3, ?4, ?5, ?6, 0
      WHERE (SELECT COUNT(*) FROM enquiry_files WHERE enquiry = ?2) < ?7 AND (SELECT COALESCE(SUM(size), 0) FROM enquiry_files WHERE enquiry = ?2) + ?5 <= ?8
      AND (SELECT COALESCE(SUM(size), 0) FROM enquiry_files) + ?5 <= ?9`).bind(id, enquiry, nameOf(request.headers.get('X-File-Name'), kind), kind, bytes.length, now, LIMITS.count, LIMITS.brief, LIMITS.total).run();
    if (!taken.meta?.changes) return refuse('full', 413);
    reserved = true;
    await bucket.put(place(enquiry, id), bytes, { httpMetadata: { contentType: 'application/octet-stream' } });
    await db.prepare('UPDATE enquiry_files SET stored = 1 WHERE id = ?').bind(id).run();
    waitUntil?.((async () => {
      const used = Number((await db.prepare('SELECT SUM(size) AS n FROM enquiry_files').first())?.n || 0);
      if (used > LIMITS.total * .8) await raise(env, db, now, { id: `files-full:${today}`, kind: 'problem', title: 'The space for client files is almost full', body: 'Move old messages with files to Trash. New messages still arrive, but soon without their files.', url: '/admin#inbox' });
    })().catch(() => {}));
    return json({ success: true });
  } catch {
    if (reserved) {
      const gone = await bucket.delete(place(enquiry, id)).then(() => true, () => false);
      if (gone) await db.prepare('DELETE FROM enquiry_files WHERE id = ?').bind(id).run().catch(() => {});
    }
    return refuse('failed', 503);
  }
}

/** The files of the enquiries in one folder of the inbox: { enquiry id: [file] }. */
export async function filesFor(db, trash) {
  const rows = await db.prepare(`SELECT id, enquiry, name, kind, size FROM enquiry_files WHERE stored = 1 AND enquiry IN (SELECT id FROM enquiries WHERE trashed ${trash ? '>' : '='} 0) ORDER BY created`).all(), found = {};
  for (const { enquiry, ...file } of rows.results) (found[enquiry] ||= []).push({ ...file, picture: SHOWN.has(file.kind) });
  return found;
}

/** Opens one file for the owner. The caller has checked the sign-in. Pictures are shown, everything else is saved to the computer. */
export async function openFile(env, id) {
  const file = uuid(id) && env.FILM_BUCKET && await env.ANALYTICS_DB.prepare('SELECT enquiry, name, kind FROM enquiry_files WHERE id = ? AND stored = 1').bind(id).first();
  const object = file && await env.FILM_BUCKET.get(place(file.enquiry, id));
  if (!object) return json({ error: 'This file is not here any more.' }, 404);
  return handOut(object, file);
}
/** A stored file on its way to somebody who is signed in. `file` has its name and its kind. */
export function handOut(object, file) {
  const shown = SHOWN.has(file.kind), plain = file.name.replace(/[^\x20-\x7e]|["\\%]/g, '_'), full = encodeURIComponent(file.name).replace(/['()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return new Response(object.body, { headers: {
    'Content-Type': shown ? TYPES[file.kind] : 'application/octet-stream', 'Content-Length': String(object.size),
    'Content-Disposition': `${shown ? 'inline' : 'attachment'}; filename="${plain}"; filename*=UTF-8''${full}`,
    // Even a file made to deceive a browser cannot run anything here.
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; sandbox", 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow'
  } });
}

/** The files of these messages, at once: first in the storage, then in the list. */
export async function dropFiles(env, db, ids) {
  const rows = (await db.prepare('SELECT id, enquiry FROM enquiry_files WHERE enquiry IN (SELECT value FROM json_each(?))').bind(JSON.stringify(ids)).all()).results; if (!rows.length) return;
  if (!env.FILM_BUCKET) throw new Error('The storage of the files is not connected.');
  for (let i = 0; i < rows.length; i += 1000) await env.FILM_BUCKET.delete(rows.slice(i, i + 1000).map(row => place(row.enquiry, row.id)));
  await db.prepare('DELETE FROM enquiry_files WHERE enquiry IN (SELECT value FROM json_each(?))').bind(JSON.stringify(ids)).run();
}
/** Files leave together with their enquiry. An upload that broke off leaves after an hour. */
export async function sweepFiles(env, now) {
  if (!env.FILM_BUCKET) return;
  const db = env.ANALYTICS_DB, rows = await db.prepare('SELECT id, enquiry FROM enquiry_files WHERE enquiry NOT IN (SELECT id FROM enquiries) OR (stored = 0 AND created < ?) LIMIT 80').bind(now - 3600000).all();
  if (!rows.results.length) return;
  await env.FILM_BUCKET.delete(rows.results.map(row => place(row.enquiry, row.id)));
  await db.batch(rows.results.map(row => db.prepare('DELETE FROM enquiry_files WHERE id = ?').bind(row.id)));
}
