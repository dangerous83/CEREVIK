#!/usr/bin/env node
// Builds assets/js/admin-map.js: the dotted world used by the private admin globe.
// Not part of the normal build. To run it again, install the map packages in any folder first:
//   npm i world-atlas@2 topojson-client@3 d3-geo@3 i18n-iso-countries@7
//   node tools/admin-map.mjs <that folder>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const from = resolve(process.argv[2] || '.');
const need = createRequire(join(from, 'package.json'));
const { feature } = need('topojson-client');
const { geoContains, geoCentroid, geoArea, geoBounds } = await import(need.resolve('d3-geo').replace(/dist\/d3-geo\.js$/, 'src/index.js'));
const iso = need('i18n-iso-countries');
const read = name => JSON.parse(readFileSync(join(from, 'node_modules/world-atlas', name)));

const topo = read('countries-50m.json');
const countries = feature(topo, topo.objects.countries).features.map(f => ({
  f, code: iso.numericToAlpha2(String(f.id)) || (f.properties?.name === 'Kosovo' ? 'XK' : ''), box: geoBounds(f)
})).filter(c => c.code !== 'AQ');

const STEP = 1.5, NORTH = 78, SOUTH = -56, W = 360 / STEP, H = Math.round((NORTH - SOUTH) / STEP);
const codes = [''];                       // 0 is sea, 1 is land without a country code
const index = new Map([['', 1]]);
codes.push('');
const inBox = ([[w, s], [e, n]], lon, lat) => lat >= s && lat <= n && (w <= e ? lon >= w && lon <= e : lon >= w || lon <= e);
const at = (lon, lat) => countries.find(c => inBox(c.box, lon, lat) && geoContains(c.f, [lon, lat]));

const b36 = n => n.toString(36).padStart(2, '0');
let rows = '', land = 0;
for (let y = 0; y < H; y++) {
  let run = -1, length = 0;
  const flush = () => { if (length) rows += b36(run) + b36(length); };
  for (let x = 0; x < W; x++) {
    const hit = at(-180 + (x + .5) * STEP, NORTH - (y + .5) * STEP);
    let id = 0;
    if (hit) { land++; if (!index.has(hit.code)) { index.set(hit.code, codes.length); codes.push(hit.code); } id = index.get(hit.code); }
    if (id !== run) { flush(); run = id; length = 0; }
    length++;
  }
  flush();
}

// One point for each country, inside its largest part, so France is not pulled towards Guiana.
const points = {};
for (const { f, code } of countries) {
  if (!code || points[code]) continue;
  const parts = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map(c => ({ type: 'Polygon', coordinates: c })) : [f.geometry];
  points[code] = geoCentroid(parts.sort((a, b) => geoArea(b) - geoArea(a))[0]);
}
// Where most people live, for the countries CEREVIK works with.
Object.assign(points, { AE: [55.3, 25], SG: [103.8, 1.35], AU: [146, -31], CA: [-88, 50], US: [-95, 39], PH: [120.6, 16], HK: [114.2, 22.3], MO: [113.5, 22.2], BH: [50.6, 26.1], MT: [14.4, 35.9], MV: [73.5, 4.2] });
for (const code in points) points[code] = points[code].map(v => Math.round(v * 10) / 10);

const out = join(dirname(fileURLToPath(import.meta.url)), '../assets/js/admin-map.js');
const text = `/* The dotted world for the admin globe. Built by tools/admin-map.mjs from Natural Earth data (public domain). */
window.CEREVIK_WORLD = ${JSON.stringify({ step: STEP, north: NORTH, w: W, h: H, codes, rows, points })};
`;
writeFileSync(out, text);
console.log(`${W} x ${H}, ${land} land cells, ${codes.length - 2} countries with cells, ${Object.keys(points).length} points, ${(text.length / 1024).toFixed(1)} KB`);
