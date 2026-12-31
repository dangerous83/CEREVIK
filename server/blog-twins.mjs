/* The same video or picture posted twice: how the Blog knows it, from the files alone. Captions, file names and numbers all differ between two such posts.
   · A video: a film has quiet and busy moments, and a busy moment takes more bytes. The list at the head of an MP4 says how heavy each frame is, so two
     exports of one film have the same line of hills, also at another size or speed. Nothing is decoded: only that list is read.
   · A picture: the same file, byte for byte.
   Where this is not certain the answer is no, and both posts stay on the page. */
const STEP = 0.125, LONGEST = 180, HEAD = 3 * 1048576; // Seconds of one step, seconds of film looked at, the longest list that is read.
const CERTAIN = 0.78, LENGTH = 1, SHORT = 14; // How alike two lines have to be (1 is the same), how many seconds the lengths may differ, and the shortest film that says enough.
/* Tried on 31 December 2026 with the real films of cerevik.art and of this website: five pairs of the same film came to 0.80 or more. 48,000 pairs of
   different pieces of 14 seconds stayed at 0.69 or less. Under 14 seconds different films can look alike, so those are never compared.
   Not caught, on purpose: a copy that was pressed much smaller, cut to another length or given other words on the screen.
   Not told apart: a film with only another voice, unless one of the two captions is in Arabic. */

/** What one file is known by: { file } for a picture, { line, long } for a video, or null when it can't be told. */
export async function mark(bucket, key) {
  if (!key.endsWith('.mp4')) { const head = await bucket.head(key); return head?.etag ? { file: head.etag } : null; }
  const size = (await bucket.head(key))?.size || 0, read = async (offset, length) => new DataView(await (await bucket.get(key, { range: { offset, length: Math.min(length, size - offset) } })).arrayBuffer());
  // The boxes of the file one after another, until the one with the lists.
  for (let at = 0, n = 0; at + 16 <= size && n < 12; n++) {
    const v = await read(at, 16), long = v.getUint32(0) === 1 ? Number(v.getBigUint64(8)) : v.getUint32(0) || size - at; if (long < 8) return null;
    if (v.getUint32(4) === 0x6d6f6f76) return long > HEAD ? null : line(await read(at, long)); // moov
    at += long;
  }
  return null;
}
const inside = (v, from, to) => { const all = {}; for (let at = from; at + 8 <= to;) { const long = v.getUint32(at), name = String.fromCharCode(...[4, 5, 6, 7].map(i => v.getUint8(at + i))); if (long < 8 || at + long > to) break; (all[name] ||= []).push([at + 8, at + long]); at += long; } return all; };
function line(v) {
  const film = inside(v, 8, v.byteLength).trak?.map(t => inside(v, ...inside(v, ...t).mdia[0])).find(m => v.getUint32(m.hdlr[0][0] + 8) === 0x76696465); if (!film) return null; // vide
  const list = inside(v, ...inside(v, ...film.minf[0]).stbl[0]), clock = film.mdhd[0][0], speed = v.getUint32(clock + (v.getUint8(clock) ? 20 : 12)), [times] = list.stts[0], [sizes] = list.stsz[0], later = list.ctts?.[0][0], one = v.getUint32(sizes + 4), many = v.getUint32(sizes + 8);
  // A frame is sent before it is shown when others lean on it: `later` says by how much.
  const wait = []; if (later) for (let i = 0; i < v.getUint32(later + 4) && wait.length < many; i++) for (let k = v.getUint32(later + 8 + i * 8), w = v.getInt32(later + 12 + i * 8) / speed; k > 0 && wait.length < many; k--) wait.push(w);
  const hills = [], first = wait[0] || 0; let time = 0, frame = 0;
  for (let i = 0; i < v.getUint32(times + 4) && frame < many; i++) { const same = v.getUint32(times + 8 + i * 8), step = v.getUint32(times + 12 + i * 8) / speed; for (let k = 0; k < same && frame < many; k++, frame++, time += step) { const h = Math.max(0, Math.floor((time + (wait[frame] || 0) - first) / STEP + 1e-6)); if (h < LONGEST / STEP) hills[h] = (hills[h] || 0) + (one || v.getUint32(sizes + 12 + frame * 4)); } }
  return hills.length ? { line: Array.from(hills, h => Math.round((h || 0) / 1024)), long: Math.round(time * 10) / 10 } : null;
}

const close = (x, y) => { const n = x.length, mx = x.reduce((s, i) => s + i, 0) / n, my = y.reduce((s, i) => s + i, 0) / n; let xy = 0, xx = 0, yy = 0; for (let i = 0; i < n; i++) { const p = x[i] - mx, q = y[i] - my; xy += p * q; xx += p * p; yy += q * q; } return xx && yy ? xy / Math.sqrt(xx * yy) : 0; };
/** How alike two lines run, up to 1: the whole, each half, and the quiet moments all have to agree, so the lowest counts. A cover put before or after the film moves it a little. */
export function alike(a, b) {
  let best = -1; const pairs = l => l.slice(1).map((v, i) => v + l[i]).filter((_, i) => i % 2 === 0), soft = l => l.map(i => Math.log(i + 4));
  for (const move of [-2, -1, 0, 1, 2]) {
    const x = pairs(a.slice(Math.max(0, move))), y = pairs(b.slice(Math.max(0, -move))), n = Math.min(x.length, y.length), half = n >> 1; x.length = y.length = n;
    best = Math.max(best, Math.min(close(x, y), close(x.slice(0, half), y.slice(0, half)), close(x.slice(half), y.slice(half)), close(soft(x), soft(y))));
  }
  return best;
}
const same = (a, b) => Boolean(a && b) && (a.file || b.file ? a.file === b.file : Math.min(a.long, b.long) >= SHORT && Math.abs(a.long - b.long) <= LENGTH && alike(a.line, b.line) >= CERTAIN);
const arabic = p => /[\u0600-\u06ff]/.test(p.text);

/** The numbers of the posts that repeat a newer one. `posts` stand the newest first; `marks` holds one mark for each picture or video of the post. */
export function repeats(posts) {
  const out = new Set();
  posts.forEach((p, i) => { if (p.marks?.length && posts.slice(0, i).some(n => !out.has(n.id) && n.marks?.length === p.marks.length && arabic(n) === arabic(p) && p.marks.every((m, k) => same(m, n.marks[k])))) out.add(p.id); });
  return out;
}
