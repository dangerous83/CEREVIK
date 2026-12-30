import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

/* Styles and scripts are written in assets/js and assets/css. Pages load the light copy beside them (name.min.js), made here
   with esbuild (npm i --no-save esbuild). Without esbuild the last copy is used while it still fits its source, otherwise the
   source itself, so a build never needs the tool and never ships an old copy. A changed file gets a new address. */
const esbuild = await import('esbuild').catch(() => null);
const BOOK = new URL('./light-copies.json', import.meta.url), book = existsSync(BOOK) ? JSON.parse(readFileSync(BOOK, 'utf8')) : {};
const at = file => new URL(`../assets/${file}`, import.meta.url), code = data => createHash('sha256').update(data).digest('hex').slice(0, 12), known = new Map();

/** 'js/main.js' → 'assets/js/main.min.js?v=…' */
export function asset(file) {
  if (known.has(file)) return known.get(file);
  const source = readFileSync(at(file)), mark = code(source), type = file.split('.').pop(), light = file.replace(/\.(js|css)$/, '.min.$1');
  let address = `assets/${file}?v=${mark}`;
  if (light !== file && !file.startsWith('js/arabic-') && !file.includes('.min.')) {
    if (esbuild && (book[file] !== mark || !existsSync(at(light)))) {
      writeFileSync(at(light), esbuild.transformSync(source.toString(), { loader: type, minify: true, charset: 'utf8', legalComments: 'none', target: type === 'js' ? 'es2022' : ['chrome111', 'safari16.4', 'firefox115'] }).code);
      book[file] = mark; writeFileSync(BOOK, JSON.stringify(Object.fromEntries(Object.entries(book).sort()), null, 1) + '\n');
    }
    if (book[file] === mark && existsSync(at(light))) address = `assets/${light}?v=${code(readFileSync(at(light)))}`;
  }
  known.set(file, address); return address;
}

/** The text of a small style file, to stand inside a page. `r` leads from the page to the root. */
export const styleText = (file, r) => readFileSync(new URL(`../${asset(file).split('?')[0]}`, import.meta.url), 'utf8').trim().replace(/url\((['"]?)\.\.\//g, `url($1${r}assets/`).replace(/<\//g, '<\\/');
