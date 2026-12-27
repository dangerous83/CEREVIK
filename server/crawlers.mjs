/* When Google looks at a landing page. No page of the website links to them, so the owner wants to see that Google comes by itself:
   the panel shows the last visit (Landing pages). The name in a request proves nothing, anybody can write "Googlebot" there.
   It only counts when it comes from Google's own network. */
import { CATALOGUE } from './catalogue.mjs';

const NETWORK = 15169, NAME = /Googlebot|Google-InspectionTool/i;
const PAGES = new Set(CATALOGUE.filter(p => p.kind === 'landing').flatMap(p => [p.path, `/ar${p.path}`]));

const ready = new WeakSet();
export async function ensureCrawls(db) {
  if (ready.has(db)) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS crawls (path TEXT PRIMARY KEY, last INTEGER NOT NULL, visits INTEGER NOT NULL DEFAULT 1)').run();
  ready.add(db);
}

/** Asked for every page of the website, so the quick question comes first. */
export const isGoogle = (request, path) => PAGES.has(path) && request.cf?.asn === NETWORK && NAME.test(request.headers.get('User-Agent') || '');

export async function noteGoogle(db, path, now) {
  await ensureCrawls(db);
  await db.prepare('INSERT INTO crawls (path, last) VALUES (?, ?) ON CONFLICT(path) DO UPDATE SET last = excluded.last, visits = visits + 1').bind(path, now).run();
}
