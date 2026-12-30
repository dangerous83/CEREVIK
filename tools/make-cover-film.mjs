#!/usr/bin/env node
// Makes assets/js/cover-film.min.js from src/cover-film.mjs and Mediabunny, for the cover of a video post. Run it when one of the two changes, then build.
// npm removes packages that a call does not name, so all four stand here:
//   npm i --no-save esbuild jsdom html-rewriter-wasm mediabunny@1.66.8 && node tools/make-cover-film.mjs
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = path => fileURLToPath(new URL(path, import.meta.url)), { version } = JSON.parse(readFileSync(at('../node_modules/mediabunny/package.json'), 'utf8'));
await build({ entryPoints: [at('../src/cover-film.mjs')], outfile: at('../assets/js/cover-film.min.js'), bundle: true, format: 'esm', minify: true, charset: 'utf8', target: 'es2022', legalComments: 'none', platform: 'browser',
  banner: { js: `/* Made by tools/make-cover-film.mjs from src/cover-film.mjs. Holds parts of Mediabunny ${version}, Copyright (c) Vanilagy and contributors, Mozilla Public License 2.0: https://www.mozilla.org/MPL/2.0/ Source: https://github.com/Vanilagy/mediabunny */` } });
console.log(`assets/js/cover-film.min.js, with Mediabunny ${version}`);
