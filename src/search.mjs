/* The list behind the search in the top bar. tools/build.mjs calls this with the finished public pages, so whatever is on the
   website is in the search, and every change is there with the next build. Nothing is written by hand here: a new page, film,
   picture or question needs no extra step. The browser searches the list itself (assets/js/search-panel.js); the chatbot reads
   the films and work in it too (src/facts.mjs). Private pages never get here, and checkSearch() stops the build if one does. */
import { existsSync } from 'node:fs';
import { SITE, PUBLIC_TEAM as TEAM } from './site.mjs';
import { translate } from './i18n.mjs';

const CODES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = t => t.replace(/&(?:#(\d+)|(\w+));/g, (m, n, name) => n ? String.fromCodePoint(n) : CODES[name] ?? m);
const VOID = new Set(['img', 'input', 'br', 'hr', 'source', 'meta', 'link', 'wbr', 'track', 'area', 'col', 'embed']);
const SKIP = new Set(['script', 'style', 'svg', 'form', 'dialog', 'template', 'canvas', 'noscript', 'select', 'iframe', 'nav', 'video', 'audio']);
const INLINE = new Set(['span', 'b', 'i', 'em', 'strong', 'small', 'a', 'u', 'sup', 'sub', 'code', 'bdi', 'mark', 'time']), TIGHT = new Set(['i', 'u', 'sup', 'sub']);

/** The build writes every tag complete, so a short reader is enough. */
function parse(html) {
  const root = { tag: '', a: {}, kids: [], up: null }; let at = root;
  for (const [, comment, close, tag, attrs, text] of html.matchAll(/(<!--[\s\S]*?-->)|<\/([\w-]+)>|<([\w-]+)((?:\s+[^\s=>"'/]+(?:="[^"]*")?|\s*\/)*)\s*>|([^<]+)/g)) {
    if (comment) continue;
    if (text) { at.kids.push(decode(text)); continue; }
    if (close) { for (let n = at; n.up; n = n.up) if (n.tag === close) { at = n.up; break; } continue; }
    const node = { tag, a: {}, kids: [], up: at };
    for (const [, name, value = ''] of attrs.matchAll(/([^\s=>"'/]+)(?:="([^"]*)")?/g)) node.a[name] = decode(value);
    at.kids.push(node);
    if (!VOID.has(tag) && !/\/\s*$/.test(attrs)) at = node;
  }
  return root;
}
const silent = n => SKIP.has(n.tag) || n.a['aria-hidden'] === 'true';
const flat = n => typeof n === 'string' ? n : silent(n) ? ' ' : TIGHT.has(n.tag) ? n.kids.map(flat).join('') : ` ${n.kids.map(flat).join('')} `;
const text = n => flat(n).replace(/\s+/g, ' ').replace(/ ([.,:;!?،؟])/g, '$1').trim();
const all = (n, test, out = []) => { for (const k of n.kids) if (typeof k !== 'string') { if (test(k)) out.push(k); all(k, test, out); } return out; };
const first = (n, test) => all(n, test)[0];
const climb = (n, test) => { for (let e = n; e; e = e.up) if (test(e)) return e; return null; };

/** The smallest version of a picture is enough beside a result. */
function picture(n) {
  const img = n.tag === 'img' ? n : first(n, k => k.tag === 'img' && /assets\/img\//.test(k.a.src || '')); if (!img) return '';
  return (img.a.srcset ? img.a.srcset.split(',')[0].trim().split(' ')[0] : img.a.src || '').replace(/^(?:\.\.\/)+|^\//, '');
}
/** A name for something a press opens: the last part of its address. assets/js/search.js finds it again on the page. */
const key = address => address.replace(/\/(?:view)?$/, '').replace(/\?.*$/, '').split('/').pop().replace(/\.\w+$/, '');
const slug = t => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');

const anchored = new Set(); // the addresses made here
/** Every heading and question of a page gets an address of its own, so a result can lead straight to it. */
export function anchor(html) {
  return html.replace(/<main\b[\s\S]*<\/main>/, main => {
    const used = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])); let n = 0;
    return main.replace(/<script\b[\s\S]*?<\/script>|<svg\b[\s\S]*?<\/svg>|<(dialog|form)\b[\s\S]*?<\/\1>|<(h[23]|summary)\b([^>]*)>([\s\S]*?)<\/\2>/g, (m, skip, tag, attrs, inner) => {
      if (!tag || /\sid="/.test(attrs)) return m; n++;
      if (/\sid="/.test(inner)) return m;
      let id = slug(decode(inner.replace(/<[^>]+>/g, '')).replace(tag === 'summary' ? /^\s*\d\d/ : '', '')); if (id.length < 3) id = `part-${n}`;
      anchored.add(id); let free = id; for (let i = 2; used.has(free); i++) free = `${id}-${i}`; used.add(free); anchored.add(free);
      return `<${tag} id="${free}"${attrs}>${inner}</${tag}>`;
    });
  });
}

// Photographs are heavy. The Work page has a light copy of most of them; the others show none.
const there = file => existsSync(new URL(`../${file}`, import.meta.url)), small = (...names) => names.map(n => `assets/img/work/${n}.webp`).find(there) || 'none';

// What a press opens in a window of the page, and the kind of thing it is.
const film = n => (n.a['data-title'] || n.a['data-film-title'] || n.a['data-op-src']) && ('data-ai-project' in n.a || 'data-private-film' in n.a || 'data-op-src' in n.a || (n.tag === 'button' && /^\/media\//.test(n.a['data-film'] || '')));
const MEDIA = [
  [film, n => ({ group: 'film', title: n.a['data-title'] || n.a['data-film-title'], hash: 'data-ai-project' in n.a ? n.a.href.slice(1) : `show-${key(n.a['data-private-film'] || n.a['data-op-src'] || n.a['data-film'])}`, same: key(n.a['data-film-url'] || n.a['data-private-film'] || n.a['data-op-src'] || n.a['data-film']) })],
  [n => n.tag === 'video' && n.a['data-film-title'], n => ({ group: 'film', title: n.a['data-film-title'], hash: climb(n, e => e.a.id)?.a.id || '', same: n.a['data-film'] })],
  [n => n.tag === 'a' && /(?:^|\/)films\/[\w-]+(?:#[\w-]+)?$/.test(n.a.href || '') && first(n, k => k.tag === 'img'), n => ({ group: 'film', page: n.a.href.match(/films\/[\w-]+/)[0], title: '', hash: n.a.href.split('#')[1] || '', same: n.a.href.split('#')[1] })],
  [n => 'data-book' in n.a, n => ({ group: 'work', title: n.a['data-book-title'], sub: n.a['data-book-kind'], hash: `show-${key(n.a['data-book'])}` })],
  [n => 'data-photo-preview' in n.a, n => ({ group: 'photo', title: first(n, k => k.tag === 'img').a.alt, sub: climb(n, e => 'data-photo-set-title' in e.a)?.a['data-photo-set-title'], hash: `show-${key(n.a.href)}`, picture: small(`photo-${climb(n, e => 'data-photo-collection' in e.a)?.a['data-photo-collection']}-${n.a['data-photo-number']}`, `photo-${climb(n, e => 'data-photo-project' in e.a)?.a['data-photo-project']}`) })],
  [n => 'data-wl-card' in n.a, n => ({ group: 'design', title: first(n, k => k.tag === 'h3') ? text(first(n, k => k.tag === 'h3')) : n.a['data-name'], words: `${text(first(n, k => k.a.class === 'wl-card__category'))} ${n.a['data-id']}`, hash: `show-${key(first(n, k => 'data-wl-preview' in k.a).a.href)}`, whole: true })],
  [n => /\bsite-card\b/.test(n.a.class || ''), n => ({ group: 'work', title: text(first(n, k => k.tag === 'h2' || k.tag === 'h3')), hash: first(n, k => /^h[23]$/.test(k.tag)).a.id, whole: true })],
  [n => /\bwl-row\b/.test(n.a.class || ''), n => { const part = c => { const e = first(n, k => k.a.class === c); return e ? text(e) : ''; }, open = first(n, k => 'data-open' in k.a), inner = MEDIA.slice(0, 4).find(([test]) => test(open)), what = part('wl-what'), extra = inner?.[1](open) || {};
    return { group: 'work', ...extra, title: part('wl-title'), sub: [what, part('wl-who')].filter(Boolean).join(' · '), hash: extra.page || /^(?:watch|show)-/.test(extra.hash || '') ? extra.hash : n.a.id, whole: true }; }]
];

/** [{ page, group, title, sub, words, hash, image, order }] of one page. */
function read(path, html, name) {
  const main = parse(html.match(/<main\b[\s\S]*<\/main>/)[0]).kids[0], found = [], h1 = first(main, n => n.tag === 'h1');
  const page = { group: path.startsWith('films/') ? 'film' : 'page', title: name, sub: h1 && text(h1) !== name ? text(h1) : '', words: decode(html.match(/<meta name="description" content="([^"]*)/)[1]), hash: '', image: '', top: true };
  found.push(page); let part = page;
  const say = t => { if (t && !part.words.includes(t)) part.words = `${part.words} ${t}`.trim(); };
  (function walk(n) {
    if (typeof n === 'string') { say(n.replace(/\s+/g, ' ').trim()); return; }
    if (silent(n) && !(n.tag === 'video' && n.a['data-film-title'])) return;
    const hit = MEDIA.find(([test]) => test(n));
    if (hit) {
      const item = hit[1](n), whole = item.whole; delete item.whole; if (item.group === 'film' && !item.title && !item.page) item.title = n.a['aria-label'] || text(n);
      const words = `${item.words || ''} ${whole || n.tag === 'video' ? '' : text(n)}`.replace(/\b\d+:\d\d\b/g, '').replace(/^\s*(?:Watch|شاهد)(?=\s)/, '').replace(/\s+/g, ' ').trim();
      found.push({ sub: '', hash: '', ...item, words: item.title ? words.replace(item.title, '').trim() : words, image: item.picture ? item.picture.replace('none', '') : picture(n) || picture(climb(n, e => e.up && first(e, k => k.tag === 'img')) || n), from: part });
      return;
    }
    const ask = n.tag === 'details' && n.kids.find(k => k.tag === 'summary');
    if (ask && !/more/.test(n.a.class || '')) {
      const answer = n.kids.filter(k => k !== ask).map(flat).join(' ').replace(/\s+/g, ' ').trim();
      if (answer.length > 20) found.push({ group: 'question', title: text(ask).replace(/^\d\d\s*/, ''), sub: '', words: answer, hash: ask.a.id || n.a.id || '', image: '' });
      return;
    }
    if (n.tag === 'h1' || /(?:^|\s)(?:label|crumbs)(?:\s|$)/.test(n.a.class || '') || (n.tag === 'figcaption' && n.up.a.class === 'photo-card')) return;
    if (n.tag === 'h2' || (n.tag === 'h3' && part.words.length > 700)) { const room = climb(n.up, e => e.a.id && e.a.id !== 'main'), id = n.a.id && !anchored.has(n.a.id) ? n.a.id : room && first(room, k => /^h[23]$/.test(k.tag)) === n ? room.a.id : n.a.id || first(n, k => k.a.id)?.a.id; part = { group: 'part', title: text(n), sub: '', words: '', hash: id || '', image: '' }; found.push(part); return; }
    if (INLINE.has(n.tag) || /^(?:p|li|h[3-6]|dt|dd|figcaption|summary|button)$/.test(n.tag)) { if (!all(n, k => MEDIA.some(([test]) => test(k))).length) { say(text(n)); return; } }
    [...n.kids].forEach(walk);
  })(main);
  const scene = `assets/img/scenes/${path.split('/').pop()}-sm.webp`; page.image = there(scene) ? scene : picture(main); return found;
}

const plain = t => t.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// Names that stand on no page in Arabic yet.
const ARABIC = { 'Our Work': 'أعمالنا', 'Privacy Notice': 'إشعار الخصوصية', 'Terms of Use': 'شروط الاستخدام', 'Website design': 'تصميم موقع', 'Logo & brand identity': 'الشعار والهوية البصرية' };
// Headings that only lead on to other pages.
const GUIDE = ['Keep reading', 'Where next', 'Pairs well with.', 'Watch another one', 'From the same campaign', 'Before you ask for a quote'];
const LAST = p => /^(?:work|index|privacy|terms|films)$/.test(p) ? 1 : 0, FIRST = p => /^films\//.test(p) ? -1 : 0;
/** The two lists, English and Arabic. pages: [[path, html]], names: { path: name in the menu }. */
export function searchLists(pages, names) {
  const lists = { en: [], ar: [] };
  for (const lang of ['en', 'ar']) {
    const mine = pages.filter(([p]) => p.startsWith('ar/') === (lang === 'ar')).map(([p, html]) => [p.replace(/^ar\//, '').replace(/\.html$/, ''), html]).sort((a, b) => FIRST(a[0]) - FIRST(b[0]) || LAST(a[0]) - LAST(b[0]));
    const tr = t => lang === 'ar' ? ARABIC[t] || translate(t) : t, called = path => tr(names[`${path}.html`]), seen = new Map(), out = lists[lang];
    const add = e => out.push({ ...e, names: [e.title] });
    const said = new Set(), readings = mine.map(([path, html]) => [path, read(path, html, called(path))]);
    // The pages first, then what is on them.
    for (const [path, x] of [...readings.map(([path, found]) => [path, found[0]]), ...readings.flatMap(([path, found]) => found.slice(1).map(x => [path, x]))]) {
      const label = called(path), url = path === 'index' ? '' : path; {
        const page = x.page || url;
        if (x.page && !x.hash) { const own = seen.get(`page ${x.page}`); if (own) { if (!own.words.includes(x.words)) own.words += ` ${x.words}`; own.image = x.image || own.image; continue; } if (!x.title) x.title = called(x.page) || ''; }
        if (x.page && x.hash) { const own = seen.get(`film ${x.same}`); if (own && !x.title) continue; }
        if (!x.title || (x.group === 'part' && (x.words.length < 40 || GUIDE.some(t => x.title.startsWith(t) || x.title.startsWith(translate(t))) || said.has(x.words)))) continue;
        if (x.group === 'part') said.add(x.words);
        const marks = x.top ? [`page ${path}`, ...(x.group === 'film' ? [`film ${plain(x.title)}`] : [])] : x.group === 'part' ? [`part ${plain(x.title)}`] : [x.same && `${x.group} ${x.same}`, x.hash.startsWith('show-') && `open ${x.hash}`, `${x.group === 'photo' ? `photo ${x.hash}` : x.group} ${plain(x.title)}`].filter(Boolean);
        const twin = marks.map(m => seen.get(m)).find(Boolean) || (/^(?:part|work)$/.test(x.group) && seen.get(`film ${plain(x.title)}`)) || (x.group === 'part' && (seen.get(`work ${plain(x.title)}`) || out.find(e => /^(?:page|film)$/.test(e.group) && e.title === x.title)));
        // The same film or website on a second page adds its words to the first one.
        if (twin && !x.top) { twin.names.push(x.title); for (const t of [x.title, x.sub, x.words]) if (t && t.length < 300 && !`${twin.title} ${twin.sub} ${twin.words}`.includes(t)) twin.words += ` ${t}`; if (!twin.sub) twin.sub = tr(x.sub); twin.words = twin.words.trim(); if (/assets\/img\/work\//.test(x.image) || !twin.image) twin.image = x.image; marks.forEach(m => seen.set(m, seen.get(m) || twin)); continue; }
        const entry = { names: [x.title], group: x.group, title: x.title, sub: x.top ? x.sub : tr(x.sub || ''), words: x.words.replace(/\s+/g, ' ').replace(/(^| )0\d(?= )/g, '').trim().slice(0, 2400), url: page + (x.hash ? `#${x.hash}` : ''), image: x.image, page: label, path };
        marks.forEach(m => seen.set(m, entry)); out.push(entry);
      }
    }
    const contact = (title, sub, words, url = 'contact') => add({ group: 'contact', title, sub, words, url, image: '', page: called('contact'), path: 'contact' }), ar = lang === 'ar';
    SITE.phones.forEach(p => contact(p.number, ar ? `هاتف وواتساب · ${p.region === 'PH' ? 'الفلبين' : 'الإمارات'}` : `Phone and WhatsApp · ${p.region === 'PH' ? 'Philippines' : 'United Arab Emirates'}`, `phone number call telephone mobile whatsapp contact ${p.label} ${p.href} رقم هاتف جوال موبايل اتصال تواصل واتساب واتس`, `tel:${p.href}`));
    contact(SITE.email, ar ? 'البريد الإلكتروني' : 'Email', 'email e-mail mail address contact write بريد ايميل إيميل تواصل مراسلة', `mailto:${SITE.email}`);
    TEAM.forEach(p => contact(p.name, ar ? p.roleAr : p.role, `${p.words} team people who فريق`));
    contact(ar ? 'فيديو أعمال CEREVIK 2026' : 'CEREVIK showreel 2026', ar ? 'أعمالنا في فيلم واحد' : 'Our work in one film', 'showreel reel video best of films شوريل أعمال فيديو', '#show-showreel'); out.at(-1).group = 'film';
    for (const e of out) { if (e.group === 'film' && e.url.includes('#') && e.url[0] !== '#') e.sub = [...new Set([...e.sub.split(' · ').filter(Boolean), e.page])].join(' · '); if (e.group === 'design') e.sub = tr('Website design'); }
  }
  return lists;
}

/** The file a browser loads: short rows, page names only once. */
export function searchFile(list) {
  const pages = [...new Set(list.map(e => e.page))];
  return JSON.stringify({ pages, rows: list.map(e => [e.group, e.title, e.sub, e.words, e.url, e.image, pages.indexOf(e.page)]) });
}

/** Stops the build when a public page is missing, or when something private is in the list. */
export function checkSearch(lists, pages) {
  const bad = [];
  for (const [path] of pages) { const lang = path.startsWith('ar/') ? 'ar' : 'en', url = path.replace(/^ar\//, '').replace(/\.html$/, '').replace(/^index$/, ''); if (!lists[lang].some(e => e.url === url && e.words.length > 20)) bad.push(`${path} is not in the search`); }
  for (const [lang, list] of Object.entries(lists)) for (const e of list) {
    if (/^(?:ar\/)?(?:admin|trends|sales|404|api|private)\b/.test(e.url)) bad.push(`private address in the search (${lang}): ${e.url}`);
    if (!e.title || (e.group !== 'page' && e.group !== 'film' && !e.url)) bad.push(`empty entry in the search (${lang}): ${e.title || e.url}`);
  }
  // Every film a visitor can press on a page must be found by its name.
  for (const [path, html] of pages) { const lang = path.startsWith('ar/') ? 'ar' : 'en', known = new Set(lists[lang].filter(e => e.group === 'film' || e.group === 'work').flatMap(e => [...e.names.map(plain), ...e.url.split('#').slice(1)])); for (const [, tag] of html.matchAll(/<((?:a|button)\b[^>]*\sdata-(?:ai-project|private-film)\b[^>]*)>/g)) { const title = decode(tag.match(/data-(?:film-)?title="([^"]+)"/)?.[1] || ''), at = tag.match(/href="#(watch-[^"]+)"/)?.[1] || `show-${tag.match(/data-private-film="([^"]+)"/)?.[1]}`; if (title && !known.has(plain(title)) && !known.has(at)) bad.push(`${path}: the film "${title}" is not in the search`); } }
  if (bad.length) throw new Error(`Search list:\n  ${bad.join('\n  ')}`);
}

/** The films and work in plain lines for the chatbot, which already reads the rest of every page. */
export const searchFacts = lists => ['en', 'ar'].flatMap((lang, arabic) => {
  const kinds = arabic ? { film: 'فيلم', work: 'من أعمالنا' } : { film: 'Film', work: 'Our work' }, on = arabic ? 'معروض في صفحة' : 'Shown on the page';
  return lists[lang].filter(e => kinds[e.group] && !e.path.startsWith('films/')).map(e => [e.path === 'index' ? 'home' : e.path, arabic, `${kinds[e.group]}: ${e.title}. ${[e.sub, e.words.length < 260 ? e.words : ''].filter(Boolean).join('. ')}. ${on}: ${e.page}.`.replace(/\.\.+/g, '.').slice(0, 420)]);
});
