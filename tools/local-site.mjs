// The built website on this computer, for the tools that take pictures of it (handbook-samples.mjs, handbook-pdf.mjs).
// Playwright is not part of the project: `npm i -g playwright` once, or run the tools in an environment that has it.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.woff2': 'font/woff2', '.json': 'application/json', '.mp4': 'video/mp4', '.ico': 'image/x-icon' };

/** Serves the project folder on a free port. Addresses work as on the website: /about gives about.html. `extra` holds things from memory: a page as text, or { type, body }. */
export function serve(extra = {}) {
  const server = createServer((q, a) => {
    const path = decodeURIComponent(new URL(q.url, 'http://local').pathname); const own = extra[path]; if (own) { a.writeHead(200, { 'Content-Type': own.type || TYPES['.html'] }); return a.end(own.body || own); }
    const file = [join(ROOT, normalize(path)), join(ROOT, `${normalize(path).replace(/\/$/, '')}.html`), join(ROOT, normalize(path), 'index.html')].find(f => f.startsWith(ROOT) && existsSync(f) && statSync(f).isFile());
    if (!file) { a.writeHead(404); return a.end('not here'); } a.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }); a.end(readFileSync(file));
  });
  return new Promise(done => server.listen(0, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

/** The browser. Playwright may be installed anywhere on this computer. */
export async function browser() {
  let play; try { play = await import('playwright'); } catch { play = createRequire(import.meta.url)(createRequire(join(process.cwd(), 'x.js')).resolve('playwright', { paths: (process.env.NODE_PATH || '').split(':').filter(Boolean).concat(['/opt/node-tools/node_modules', '/usr/local/lib/node_modules', '/usr/lib/node_modules']) })); }
  return (play.chromium || play.default.chromium).launch();
}
