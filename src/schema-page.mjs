import { SITE, PRICES } from './site.mjs';
import { FILMS } from './films.mjs';
import { pageURL, translate } from './i18n.mjs';

/* The part of the structured data that is read from the finished page (tools/build.mjs): its films, photographs, website designs and prices.
   So the schema can only name what a visitor really sees there, in the words of that page and in its language.
   src/seo.mjs writes the rest: company, page, trail, services, questions, articles. */
const ORG = { '@id': `${SITE.url}/#organization` };
const GRAPH = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': '’', nbsp: ' ' };
const plain = t => String(t).replace(/<[^>]+>/g, ' ').replace(/&(#39|\w+);/g, (m, k) => NAMED[k] ?? m).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => plain(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] || '');

/** Our own films have a page of their own. */
const HOMES = new Map(FILMS.flatMap(f => f.videos.map(v => [`/media/${v.file}.mp4`, { page: `films/${f.slug}.html`, name: f.videos.length > 1 ? v.name : f.title }])));
/** Which prices of the Pricing page belong to a page. They are named only where the page says them. */
const PRICED = { 'services/ai-video.html': 'ai-video', 'services/ai-brand-films.html': 'ai-video', 'services/ai-commercials.html': 'ai-video', 'services/ai-video-dubai.html': 'ai-video', 'services/social-media.html': 'social', 'services/web-ui-ux-design.html': 'websites', 'services/brand-identity.html': 'branding' };

/** Every picture with words in the text of a page, as the page shows it: for the schema and for the sitemap.
    Not the covers of the films behind the password: they belong to the client (docs/private-films.md). */
export function picturesOf(html, url) {
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] || '', seen = new Map();
  for (const [tag] of main.matchAll(/<img\b[^>]*>/g)) {
    const src = attr(tag, 'src'), alt = attr(tag, 'alt');
    if (src && alt && !/\/(?:brand|icons|private-films)\//.test(src)) seen.set(new URL(src, url).href, { alt, width: Number(attr(tag, 'width')), height: Number(attr(tag, 'height')) });
  }
  return [...seen].map(([src, rest]) => ({ src, ...rest }));
}

export function completeSchema(html, page) {
  if (page.noindex || page.path === '404.html') return html;
  const lang = page.lang || 'en', path = page.sourcePath || page.path, url = pageURL(path, lang), ar = lang === 'ar', say = t => ar ? translate(t) : t;
  const data = JSON.parse(html.match(GRAPH)[1]), graph = data['@graph'], main = html.match(/<main\b[\s\S]*<\/main>/)[0];
  const about = graph.find(n => n['@id'] === `${url}#webpage`), service = graph.find(n => n['@id'] === `${url}#service`), parts = [];

  // Photographs: who made them. Google Images can show it.
  if (path === 'services/photography.html' || path === 'food-photography.html') {
    const list = picturesOf(html, url).filter(p => /\/(?:photography|campaign\/food)\//.test(p.src));
    parts.push({
      '@type': 'ImageGallery', '@id': `${url}#photographs`, name: path === 'food-photography.html' ? (ar ? 'تصوير الطعام من CEREVIK' : 'Food photography by CEREVIK') : (ar ? 'أعمال التصوير من CEREVIK' : 'Photography by CEREVIK'), url, inLanguage: lang, creator: ORG,
      image: list.map(p => ({ '@type': 'ImageObject', contentUrl: p.src, name: p.alt, ...(p.width ? { width: p.width, height: p.height } : {}), creator: ORG, creditText: SITE.name }))
    });
  }

  // Website designs to choose from.
  const designs = [...main.matchAll(/<article\b[^>]*\sdata-wl-card\b[^>]*>[\s\S]*?<\/article>/g)].map(([card]) => ({
    '@type': 'CreativeWork', name: ar ? `تصميم موقع: ${say(attr(card, 'data-name'))}` : `${attr(card, 'data-name')} website design`, genre: say(attr(card, 'data-category')), identifier: attr(card, 'data-id'),
    image: new URL(card.match(/\shref="([^"]+)"[^>]*data-wl-preview/)[1], url).href, creator: ORG
  }));
  if (designs.length) parts.push({ '@type': 'ItemList', '@id': `${url}#designs`, name: ar ? 'تصاميم مواقع جاهزة للتخصيص من CEREVIK' : 'White label website designs by CEREVIK', numberOfItems: designs.length, itemListElement: designs.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) });

  // Films that play on a page. Their first day is known only for our own films, and those have pages and VideoObjects of their own.
  if (!/^(?:index|about|work|films)\.html$|^films\//.test(path)) {
    const films = new Map();
    for (const [tag] of main.matchAll(/<[a-z]+\s[^>]*\s(?:data-ai-project|data-ld-film|data-clip)\b[^>]*>/g)) {
      const home = HOMES.get(attr(tag, 'data-film-url') || attr(tag, 'data-ld-film') || attr(tag, 'data-clip')), name = attr(tag, 'data-title') || (home ? say(home.name) : '');
      if (name && !films.has(name)) films.set(name, { '@type': 'CreativeWork', name, genre: ar ? 'فيلم' : 'Film', creator: ORG, ...(home ? { url: pageURL(home.page, lang) } : {}) });
    }
    if (films.size > 1) parts.push({ '@type': 'ItemList', '@id': `${url}#films-here`, name: ar ? 'أفلام تشاهدها في هذه الصفحة' : 'Films to watch on this page', numberOfItems: films.size, itemListElement: [...films.values()].map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) });
  }

  // Prices, only those that a visitor reads on this very page.
  const group = PRICES.find(g => g.id === PRICED[path]), text = plain(main.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' '));
  const plans = service && group ? group.plans.filter(p => { const n = p.aed.toLocaleString('en-US'); return new RegExp(`(?:AED|درهم)\\s?${n}(?!\\d|,\\d)|(?<!\\d|\\d,)${n}\\s(?:AED|درهم)`).test(text); }) : [];
  if (plans.length) service.offers = plans.map(p => ({ '@type': 'Offer', name: `${say(group.title)}: ${say(p.name)}`, price: p.aed, priceCurrency: 'AED', url: pageURL('pricing.html', lang) + `#${group.id}` }));

  graph.push(...parts);
  if (about && parts.length) about.hasPart = parts.map(p => ({ '@id': p['@id'] }));
  return html.replace(GRAPH, () => `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`);
}
