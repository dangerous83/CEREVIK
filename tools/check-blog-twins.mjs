/* The Blog shows a repeated video once and never hides a different one. The lines are made up here; the real films were tried when it was built. */
import assert from 'node:assert/strict'; import { repeats } from '../server/blog-twins.mjs';
const film = (seed, seconds = 30) => { let s = seed; return Array.from({ length: seconds * 8 }, () => { s = s * 48271 % 2147483647; return Math.round(40 + (s % 1000) ** 2 / 2000); }); };
const post = (id, line, more = {}) => ({ id, text: more.text || 'A film', marks: [{ line, long: line.length / 8 }] }), off = posts => [...repeats(posts)].join();
const one = film(7), again = [...one.map((v, i) => Math.round(v * 1.4 + i % 3)), 90, 90];
assert.equal(off([post('new', one), post('other', film(99)), post('old', again)]), 'old', 'the older copy goes, the newest stays');
assert.equal(off([post('new', one), post('old', again), post('older', one)]), 'old,older');
assert.equal(off([post('a', film(1)), post('b', film(2)), post('c', film(3))]), '', 'different films all stay');
assert.equal(off([post('a', one), post('b', one, { text: 'إعلان' })]), '', 'an Arabic version is a film of its own');
assert.equal(off([post('a', film(7, 8)), post('b', film(7, 8))]), '', 'too short to be certain');
assert.equal(off([post('a', one), post('b', one.slice(0, 200))]), '', 'another length');
const picture = (id, ...files) => ({ id, text: '', marks: files.map(file => file && { file }) });
assert.equal(off([picture('a', 'x'), picture('b', 'y'), picture('c', 'x'), picture('d', 'x', 'y'), picture('e', null), picture('f', null), { id: 'g', text: '', marks: [] }, { id: 'h', text: '' }]), 'c');
console.log('PASS check-blog-twins');
