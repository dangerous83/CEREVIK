// The sales handbook of the admin panel. The texts stand in src/handbook, one file per service and per chapter, English first, then Tagalog.
// This file reads them, puts in the prices and addresses of today and gives one object per language. The build writes them to
// server/handbook/en.json and tl.json. They are never part of a public page: server/handbook.mjs hands them out after the login only.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE, PRICES, LANDING_PRICES, CLIENT_SITES, HANDBOOK_TEAM as TEAM, money } from './site.mjs';
import { WHITE_LABEL_DESIGNS } from './white-label.mjs';
import { LABELS, PLAN_WORDS } from './handbook/labels.mjs';

const HERE = new URL('./handbook/', import.meta.url), ROOT = new URL('../', import.meta.url), LANGS = ['en', 'tl'];
const read = name => readFileSync(new URL(name, HERE), 'utf8').replace(/\r/g, '');
const list = folder => readdirSync(new URL(`${folder}/`, HERE)).filter(f => f.endsWith('.txt')).sort().map(f => `${folder}/${f}`);

// ── Prices, numbers and addresses: a text says $websites1, the page says "AED 850". ──
const ALL_PRICES = [...PRICES, ...LANDING_PRICES], VALUES = {
  sites: String(CLIENT_SITES.length), white: String(WHITE_LABEL_DESIGNS.length), email: SITE.email,
  'phone-uae': phone('UAE'), 'phone-ph': phone('PH'),
  ...Object.fromEntries(ALL_PRICES.flatMap(g => g.plans.map((p, i) => [`${g.id}${i + 1}`, `AED ${money(p.aed)}`])))
};
function phone(label) { return SITE.phones.find(p => p.label === label).number; }
const fill = (text, where) => text.replace(/\$([a-z][a-z-]*\d?)/g, (m, key) => { if (!VALUES[key]) throw new Error(`Handbook, ${where}: nobody knows what ${m} is.`); return VALUES[key]; });

// ── Reading ──
const WORDS = new Set(['title', 'line', 'what', 'who', 'gets', 'money', 'say', 'steps', 'steps2', 'ask', 'if', 'show', 'words', 'care', 'message', 'quiz', 'text', 'do', 'avoid', 'swap', 'facts', 'hint', 'today', 'when', 'subject']);
/** "id: x" lines at the top of a file or of a message. */
const header = part => Object.fromEntries(part.split('\n').map(l => l.match(/^([a-z]+): *(.*)$/)).filter(Boolean).map(m => [m[1], m[2].trim()]));
/** One language: a list of { key, title, lines }, in the order of the file. */
function blocks(part, free = '') {
  const out = []; let now = null;
  for (const line of part.split('\n')) {
    const m = now?.key === free && free ? null : line.match(/^([a-z]+2?):(?: (.*))?$/);
    if (m && WORDS.has(m[1])) { now = { key: m[1], title: (m[2] || '').trim(), lines: [] }; out.push(now); } else if (now) now.lines.push(line);
  }
  return out;
}
const paragraphs = b => b.lines.map(l => l.trim()).filter(Boolean);
/** "- a | b" → ['a', 'b']; without a second half only ['a']. */
const items = (b, where) => paragraphs(b).map(l => { if (!l.startsWith('- ')) throw new Error(`Handbook, ${where}, ${b.key}: this line should begin with "- ": ${l.slice(0, 60)}`); const at = l.indexOf(' | '); return at < 0 ? [l.slice(2).trim()] : [l.slice(2, at).trim(), l.slice(at + 3).trim()]; });
function quiz(b, where) {
  const out = []; for (const l of paragraphs(b)) {
    const sign = l[0], text = l.slice(2).trim();
    if (sign === '?') out.push({ q: text, a: [], right: -1, why: '' });
    else if ('-+'.includes(sign)) { const q = out.at(-1); if (sign === '+') q.right = q.a.length; q.a.push(text); } else if (sign === '>') out.at(-1).why = text;
    else throw new Error(`Handbook, ${where}, quiz: ${l.slice(0, 60)}`);
  }
  if (out.length !== 3 || out.some(q => q.right < 0 || q.a.length !== 3 || !q.why)) throw new Error(`Handbook, ${where}: a quiz has three questions with three answers, one of them right (+), and a reason (>).`);
  return out;
}
/** Head, English and Tagalog of one file. */
function halves(text, where) { const m = text.split(/^=== (en|tl)\s*$/m); if (m.length !== 5 || m[1] !== 'en' || m[3] !== 'tl') throw new Error(`Handbook, ${where}: the file needs "=== en" and then "=== tl".`); return { head: header(m[0]), en: fill(m[2], where), tl: fill(m[4], where) }; }

const addresses = text => (text || '').split(',').map(s => s.trim()).filter(Boolean);
/** The picture of a sample (tools/handbook-samples.mjs): "/pricing#social" → "pricing-social". */
export const sampleName = path => path.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'home';
const pairShow = (rows, paths, where) => { if (rows.length !== paths.length) throw new Error(`Handbook, ${where}: ${paths.length} addresses in "show:", but ${rows.length} samples in the text.`); return rows.map(([title, text], i) => ({ title, text: text || '', url: SITE.url + paths[i], picture: `assets/img/handbook/samples/${sampleName(paths[i])}.webp` })); };
/** Calm reading, about 160 words a minute. */
const minutes = o => Math.max(2, Math.round(JSON.stringify(o).split(/\s+/).length / 160));

const LISTS = ['who', 'gets', 'steps', 'ask', 'if', 'words'];
function service(file) {
  const where = file, { head, ...half } = halves(read(file), where), out = {};
  for (const lang of LANGS) {
    const b = Object.fromEntries(blocks(half[lang]).map(x => [x.key, x])), need = ['title', 'line', 'what', ...LISTS, 'money', 'say', 'show', 'care', 'message', 'quiz'];
    for (const k of need) if (!b[k]) throw new Error(`Handbook, ${where}, ${lang}: "${k}:" is missing.`);
    out[lang] = { id: head.id, kind: head.kind, picture: head.picture, share: SITE.url + head.share, with: addresses(head.with), title: b.title.title, line: b.line.title,
      what: paragraphs(b.what), money: paragraphs(b.money), say: paragraphs(b.say).join(' '), care: items(b.care, where).map(x => x.join(' ')),
      ...Object.fromEntries(LISTS.map(k => [k, items(b[k], where)])), show: pairShow(items(b.show, where), addresses(head.show), where), message: paragraphs(b.message).join('\n\n'), quiz: quiz(b.quiz, where) };
    if (head.kind === 'price') { const g = ALL_PRICES.find(x => x.id === head.price); if (!g) throw new Error(`Handbook, ${where}: there is no price group "${head.price}".`); out[lang].plans = g.plans.map(p => plan(p, lang)); }
  }
  return out;
}
const word = (text, lang) => { if (!text || lang === 'en') return text; if (!PLAN_WORDS[text]) throw new Error(`Handbook: "${text}" from the price list has no Tagalog in src/handbook/labels.mjs.`); return PLAN_WORDS[text]; };
const plan = (p, lang) => ({ name: word(p.name, lang), size: word(p.size, lang) || '', aed: `AED ${money(p.aed)}`, per: word(p.per, lang) || '', was: p.was ? [`AED ${money(p.was[0])}`, word(p.was[1], lang)] : null, gives: p.gives.map(t => word(t, lang)), not: (p.not || []).map(t => word(t, lang)) });

const BLOCKS = ['steps', 'steps2', 'do', 'avoid', 'swap', 'say', 'facts'];
function chapter(file) {
  const where = file, { head, ...half } = halves(read(file), where), out = {};
  for (const lang of LANGS) {
    const all = blocks(half[lang]), b = Object.fromEntries(all.map(x => [x.key, x])), U = LABELS[lang];
    for (const k of ['title', 'line', 'text', 'hint', 'today']) if (!b[k]) throw new Error(`Handbook, ${where}, ${lang}: "${k}:" is missing.`);
    out[lang] = { id: head.id, group: head.group, title: b.title.title, line: b.line.title, text: paragraphs(b.text), messages: addresses(head.messages), hint: paragraphs(b.hint).join(' '), today: paragraphs(b.today).join(' '),
      blocks: all.filter(x => BLOCKS.includes(x.key)).map(x => ({ type: x.key.replace('2', ''), title: x.title || { steps: '', do: U.do, avoid: U.avoid, say: U.sayThis, swap: '', facts: '' }[x.key] || '', items: items(x, where) })),
      show: b.show ? pairShow(items(b.show, where), addresses(head.show), where) : [], links: b.show ? [] : addresses(head.show).map(p => SITE.url + p) };
    out[lang].minutes = minutes([out[lang].text, out[lang].blocks, out[lang].show, out[lang].hint, out[lang].today]);
  }
  return out;
}

function messages() {
  return read('messages.txt').split(/^##### /m).slice(1).map(part => {
    const id = part.slice(0, part.indexOf('\n')).trim(), where = `messages.txt, ${id}`, { head, ...half } = halves(part.slice(part.indexOf('\n') + 1), where), out = {};
    for (const lang of LANGS) {
      const b = Object.fromEntries(blocks(half[lang], 'text').map(x => [x.key, x])); for (const k of ['title', 'when', 'text']) if (!b[k]) throw new Error(`Handbook, ${where}, ${lang}: "${k}:" is missing.`);
      out[lang] = { id, group: head.group, way: addresses(head.way), title: b.title.title, when: b.when.title, subject: b.subject?.title || '', text: b.text.lines.join('\n').trim() };
    }
    return out;
  });
}

// ── English and Tagalog must say the same things: the same blocks with the same number of lines. ──
function shape(o) { return Array.isArray(o) ? o.length && typeof o[0] === 'object' ? o.map(shape) : o.length : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o === 'number' ? o : Boolean(o); }
function same(name, pair) { const [a, b] = LANGS.map(l => { const { minutes: _, ...rest } = pair[l]; return shape(rest); }); for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) throw new Error(`Handbook, ${name}: English and Tagalog are not the same in "${k}": ${JSON.stringify(a[k]).slice(0, 140)} and ${JSON.stringify(b[k]).slice(0, 140)}`); }

const FIELD = /\{([a-z]+)\}/g, fieldsOf = (...texts) => [...new Set(texts.flatMap(t => [...t.matchAll(FIELD)].map(m => m[1])))];

/** The whole handbook, { en, tl }. The build gives `codeOf`, the code of a picture, so a new picture is seen at once. The tools need no codes. */
export function handbook(codeOf) {
  const services = list('services').map(service), guide = list('guide').map(chapter), mails = messages();
  services.forEach(s => same(s.en.id, s)); guide.forEach(c => same(c.en.id, c)); mails.forEach(m => same(m.en.id, m));
  const hints = read('hints.txt').split('\n').slice(1).filter(l => l.trim()).map(l => l.split(' | ').map(s => s.trim())); if (hints.some(h => h.length !== 2)) throw new Error('Handbook, hints.txt: every line is "English | Tagalog".');
  const ids = new Set(services.map(s => s.en.id)), known = new Set(mails.map(m => m.en.id));
  services.forEach(s => s.en.with.forEach(id => { if (!ids.has(id)) throw new Error(`Handbook, ${s.en.id}: "with" names ${id}, which does not exist.`); }));
  guide.forEach(c => c.en.messages.forEach(id => { if (!known.has(id)) throw new Error(`Handbook, ${c.en.id}: there is no message ${id}.`); }));
  const stamp = path => { if (!codeOf) return path; const code = codeOf(path); if (!code) throw new Error(`Handbook: the picture ${path} is missing. Samples come from "node tools/handbook-samples.mjs", covers from "node tools/handbook-pdf.mjs".`); return `${path}?v=${code}`; };
  const files = manifest(), pictured = show => show.map(x => ({ ...x, picture: stamp(x.picture) }));
  return Object.fromEntries(LANGS.map(lang => {
    const U = LABELS[lang], order = Object.keys(U.groups);
    const data = {
      lang, site: SITE.url, ui: U, hints: hints.map(h => h[LANGS.indexOf(lang)]),
      services: services.map(s => ({ ...s[lang], picture: stamp(s.en.picture), show: pictured(s[lang].show), message: { en: s.en.message, tl: s.tl.message }, fields: fieldsOf(s.en.message, s.tl.message),
        find: [s.en.title, s.en.line, ...s.en.gets.map(x => x[0]), ...s.en.who.map(x => x[0]), ...s.en.words.map(x => x[0])].join(' ').toLowerCase() })),
      guide: guide.map(c => ({ ...c[lang], show: pictured(c[lang].show) })).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)),
      messages: mails.map(m => ({ id: m.en.id, group: m.en.group, way: m.en.way, title: m[lang].title, when: m[lang].when, texts: Object.fromEntries(LANGS.map(l => [l, { subject: m[l].subject, text: m[l].text }])), fields: fieldsOf(m.en.subject, m.en.text, m.tl.subject, m.tl.text) })),
      team: TEAM.map(p => ({ name: p.name, role: p.role, photo: stamp(`assets/img/team/${p.photo}-480.webp`) })),
      covers: Object.fromEntries(['handbook', 'guide', 'messages'].map(name => [name, stamp(`assets/img/handbook/covers/${name}-${lang}.webp`)])),
      files: files.list || {}
    };
    data.guide.forEach((c, i) => { c.number = i + 1; if (!order.includes(c.group)) throw new Error(`Handbook, ${c.id}: there is no group ${c.group}.`); });
    data.messages.forEach(m => { if (!U.messageGroups[m.group]) throw new Error(`Handbook, message ${m.id}: there is no group ${m.group}.`); m.fields.forEach(f => { if (!U.fields[f] || !U.samples[f]) throw new Error(`Handbook, message ${m.id}: the field {${f}} has no name in labels.mjs.`); }); });
    return [lang, data];
  }));
}

/** What tools/handbook-pdf.mjs has made: { list: { name: { pages, kb, hash } } }. */
export function manifest() { const file = new URL('server/handbook/pdf/manifest.json', ROOT); return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}; }
export const hashOf = value => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex').slice(0, 12);
