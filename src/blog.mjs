import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { icon, esc, label } from './helpers.mjs';
import { ctaBand } from './components.mjs';
import { AR } from './locales/ar.mjs';

/* The articles of the Blog. Each is a text file in src/blog, name.md, in English (the owner's wish, 30 December 2026). With a second file, name.ar.md,
   it also gets an Arabic page; without one the language button leads to the Arabic Blog page. The build finds them by itself and
   puts them on the Blog page, in the sitemap and in the search. How to write one: docs/blog.md. A file there is public after the next push,
   so an article comes here only after the owner has read it and said yes. */
const FOLDER = new URL('./blog/', import.meta.url), ROOT = new URL('../', import.meta.url);
export const TOPICS = { 'ai-video': 'AI Video', 'web-ui-ux-design': 'Websites', platform: 'Platforms', 'brand-identity': 'Brand Identity', 'graphic-design': 'Graphic Design', 'social-media': 'Social Media', seo: 'SEO', 'motion-design': 'Motion Design', photography: 'Photography' };
const NEEDED = { en: ['title', 'headline', 'seo_title', 'description', 'lead', 'date', 'topic', 'picture'], ar: ['title', 'headline', 'seo_title', 'description', 'lead'] };
const NEXT = 'Related work and next steps', BY = 'By CEREVIK';

function read(file, lang) {
  const text = readFileSync(new URL(file, FOLDER), 'utf8').replace(/\r\n?/g, '\n'), parts = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/); if (!parts) throw new Error(`src/blog/${file}: the lines between --- and --- are missing at the top`);
  const head = Object.fromEntries(parts[1].split('\n').filter(l => l.trim()).map(l => { const at = l.indexOf(':'); return [l.slice(0, at).trim(), l.slice(at + 1).trim().replace(/^"(.*)"$/, '$1')]; }));
  for (const key of NEEDED[lang]) if (!head[key]) throw new Error(`src/blog/${file}: "${key}" is missing`);
  return { ...head, blocks: blocksOf(parts[2]) };
}
const blocksOf = text => text.trim().split(/\n{2,}/).flatMap(part => part.startsWith('#') && part.includes('\n') ? [part.slice(0, part.indexOf('\n')), part.slice(part.indexOf('\n') + 1)] : [part]);

/** A link starts with / for a page of ours, or with https:// for another website. */
const inline = (text, r) => esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((\/[^\s)]*|https:\/\/[^\s)]+)\)/g, (m, words, href) => {
  if (href[0] !== '/') return `<a href="${href}" target="_blank" rel="noopener noreferrer">${words}</a>`;
  const [path, part] = href.slice(1).replace(/\/$/, '').split('#');
  return `<a href="${r}${path || 'index'}.html${part ? `#${part}` : ''}">${words}</a>`;
});
/** A picture on a line of its own: ![what it shows](assets/img/blog/name.webp "Words under it"). It is 16:9 and 1024 to 1280 wide, with a small one, name-sm.webp, beside it (tools/blog-picture.py makes both). */
const widthOf = path => { const b = readFileSync(new URL(path, ROOT)), kind = b.toString('latin1', 12, 16); if (kind === 'VP8 ') return b.readUInt16LE(26) & 0x3fff; if (kind === 'VP8X') return b.readUIntLE(24, 3) + 1; throw new Error(`${path}: make this picture with tools/blog-picture.py`); };
const PICTURE = /^!\[([^\]]*)\]\((assets\/img\/[a-z0-9/-]+)\.webp(?: "([^"]+)")?\)$/;
const picture = (line, r) => {
  const [, alt, path, words] = line.match(PICTURE) ?? []; if (!path) throw new Error(`src/blog: this picture line is not right: ${line}`);
  if (alt.trim().length < 12) throw new Error(`src/blog: say what the picture shows, between ![ and ]: ${line}`);
  for (const end of ['', '-sm']) if (!existsSync(new URL(`${path}${end}.webp`, ROOT))) throw new Error(`src/blog: there is no picture ${path}${end}.webp`);
  const wide = widthOf(`${path}.webp`);
  return `<figure class="post-pic"><img src="${r}${path}.webp" srcset="${r}${path}-sm.webp 640w, ${r}${path}.webp ${wide}w" sizes="(max-width: 860px) 92vw, 780px" alt="${esc(alt)}" width="${wide}" height="${wide * 9 / 16}" loading="lazy" decoding="async">${words ? `<figcaption>${esc(words)}</figcaption>` : ''}</figure>`;
};
function body(blocks, r) {
  const sections = [[]], titles = []; let n = 0;
  for (const b of blocks) {
    if (b.startsWith('## ')) { titles.push(b.slice(3)); sections.push([`<h2>${inline(b.slice(3), r)}</h2>`]); continue; }
    const lines = b.split('\n'), items = mark => lines.map(l => `<li>${inline(l.replace(mark, ''), r)}</li>`).join('');
    sections.at(-1).push(b.startsWith('![') ? picture(b, r) : b.startsWith('### ') ? `<h3>${inline(b.slice(4), r)}</h3>` : lines.every(l => /^- /.test(l)) ? `<ul class="post-list">${items(/^- /)}</ul>` : lines.every(l => /^\d+\. /.test(l)) ? `<ol class="post-list">${items(/^\d+\. /)}</ol>` : `<p>${inline(lines.join(' '), r)}</p>`);
  }
  return { titles, html: sections.filter(s => s.length).map(s => { const id = s[0].startsWith('<h2>') ? ` id="part-${++n}"` : ''; return `<section${id}>${s.join('\n      ')}</section>`; }).join('\n    ') };
}

/** 2026-12-30 → 30 December 2026, and the same day in Arabic. */
export function dayWords(date) {
  const at = new Date(`${date}T12:00:00Z`), say = lang => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(at), words = say('en-GB');
  AR[words] ??= say('ar-EG-u-nu-latn'); return words;
}

const page = (a, r, date, topic) => {
  const { titles, html } = body(a.blocks, r);
  return `<article class="guide">
  <header class="guide__head is-dark"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}blog.html">Blog</a></li><li><span aria-current="page">${esc(a.title)}</span></li></ol></nav>
    ${label(TOPICS[topic])}
    <h1 class="display guide__title">${esc(a.headline)}</h1>
    <p class="page-hero__lead">${esc(a.lead)}</p>
    <p class="guide__by"><span>${BY}</span> · <time datetime="${date}">${dayWords(date)}</time></p>
  </div></header>
  <div class="container guide__grid">
    <nav class="guide__toc" aria-label="In this article"><p>In this article</p><ol>${titles.map((t, i) => `<li><a href="#part-${i + 1}">${esc(t)}</a></li>`).join('')}<li><a href="#next">${NEXT}</a></li></ol></nav>
    <div class="guide__body">${html}
    <section id="next"><h2>${NEXT}</h2><p class="fp-links"><a class="link-arrow" href="${r}blog.html">All articles ${icon('arrowRight')}</a><a class="link-arrow" href="${r}work.html">Our work ${icon('arrowRight')}</a><a class="link-arrow" href="${r}contact.html${topic ? `?interest=${topic}` : ''}">Start a project ${icon('arrowRight')}</a></p></section></div>
  </div>
</article>
${ctaBand(r, { interest: topic })}`;
};

/** The words of the picture at the top, for the card on the Blog page: the article says them already. */
const cardWords = a => a.blocks.find(b => b.startsWith('![') && b.includes(`](${a.picture}`))?.match(/^!\[([^\]]*)\]/)[1] || '';

export const articles = readdirSync(FOLDER).filter(f => /^[a-z0-9-]+\.md$/.test(f)).map(file => {
  const slug = file.slice(0, -3), en = read(file, 'en'), ar = existsSync(new URL(`${slug}.ar.md`, FOLDER)) ? read(`${slug}.ar.md`, 'ar') : null, { date, topic } = en;
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) throw new Error(`src/blog/${file}: write the date as 2026-12-30`);
  if (!TOPICS[topic]) throw new Error(`src/blog/${file}: the topic is one of ${Object.keys(TOPICS).join(', ')}`);
  if (!existsSync(new URL(en.picture, ROOT))) throw new Error(`src/blog/${file}: there is no picture ${en.picture}`);
  if (ar) for (const key of ['title', 'headline', 'lead']) AR[en[key]] ??= ar[key];
  const cardAlt = cardWords(en);
  if (ar && cardAlt) AR[cardAlt] ??= cardWords({ ...ar, picture: en.picture }) || cardAlt;
  return {
    path: `blog/${slug}.html`, title: en.title, crumb: en.title, nav: 'about', description: en.description, bodyClass: 'page-guide', styles: ['film-cards.css', 'films.css', 'blog.css'], scripts: ['films.js'], card: en.picture, cardAlt,
    guide: { headline: en.headline, lead: en.lead, seo: { title: en.seo_title, description: en.description }, ...(ar ? { seoAr: { title: ar.seo_title, description: ar.description } } : {}), parent: ['Blog', 'blog.html'], topics: [TOPICS[topic]], interest: topic, published: date },
    body: r => page(en, r, date, topic), ...(ar ? { bodyAr: r => page(ar, r, date, topic) } : { englishOnly: true, arabicInstead: 'blog.html' })
  };
});
