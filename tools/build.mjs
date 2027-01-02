#!/usr/bin/env node
// CEREVIK static site builder — zero dependencies.
// Renders every page in /src into plain HTML at the repository root.
//   node tools/build.mjs
import { writeFileSync, mkdirSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyCopy, dateText } from '../server/site-copy.mjs';
import { seoFor, socialImageFor } from '../src/seo.mjs';
import { completeSchema, picturesOf } from '../src/schema-page.mjs';
import { describe } from '../src/alt-texts.mjs';
import { SITE, SERVICES, PLATFORMS, MARKETS } from '../src/site.mjs';
import { arabicPage } from '../src/arabic.mjs';
import { setLocalizedPaths, pageURL, translations } from '../src/i18n.mjs';
import { campaignWords } from '../src/locales/ar.mjs';
import pictureWords from '../src/locales/ar-pictures.mjs';
import { renderPage } from '../src/layout.mjs';
import home from '../src/pages/home.mjs';
import about from '../src/pages/about.mjs';
import { partnerships } from '../src/pages/partnerships.mjs';
import contact from '../src/pages/contact.mjs';
import { servicesOverview, servicePage } from '../src/pages/services.mjs';
import { platformsOverview, platformPage } from '../src/pages/platforms.mjs';
import { clientWebsites } from '../src/pages/clients.mjs';
import { work } from '../src/pages/work.mjs';
import { films, filmPages } from '../src/pages/films.mjs';
import { guides } from '../src/pages/guides.mjs';
import { buyerGuides } from '../src/pages/buyer-guides.mjs';
import { blog } from '../src/pages/blog.mjs';
import { articles } from '../src/blog.mjs';
import { caseStudies } from '../src/pages/case-studies.mjs';
import { pricing } from '../src/pages/pricing.mjs';
import { landings } from '../src/pages/landing.mjs';
import { FILM_SERVICES, filmServicePage } from '../src/film-services.mjs';
import { privacy, terms, notFound } from '../src/pages/legal.mjs';
import { markets } from '../src/pages/markets.mjs';
import { admin, catalogueEntry } from '../src/pages/admin.mjs';
import { trends } from '../src/pages/trends.mjs';
import { sales } from '../src/pages/sales.mjs';
import { assistantFacts, teamInArabic, passages } from '../src/facts.mjs';
import { anchor, searchLists, searchFile, checkSearch, searchFacts } from '../src/search.mjs';
import { logoBranding, interactiveScreens } from '../src/pages/collections.mjs';
import { handbook } from '../src/handbook.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const edits = JSON.parse(readFileSync(join(ROOT, 'src/site-edits.json'), 'utf8'));

const englishPages = [
  home,
  servicesOverview, ...SERVICES.flatMap(s => s.slug === 'ai-video' ? [servicePage(s), ...FILM_SERVICES.map(filmServicePage)] : [servicePage(s)]),
  films, ...filmPages, ...guides, ...buyerGuides, blog, ...articles, caseStudies, pricing, ...landings,
  platformsOverview, ...PLATFORMS.map(platformPage),
  clientWebsites, work, logoBranding, interactiveScreens, markets, about, partnerships, contact, privacy, terms, admin, trends, sales, notFound
];

// Every public page has its Arabic twin. A page with englishOnly would stay in English.
const localized = englishPages.filter(p => !p.noindex && !p.englishOnly && !['404.html', 'admin.html'].includes(p.path));
setLocalizedPaths(localized.map(p => p.path));
const pages = [...englishPages, ...localized.map(arabicPage)];
admin.catalogue = englishPages.filter(p => !['404.html', 'admin.html', 'trends.html', 'sales.html'].includes(p.path)).map(catalogueEntry);
const NAMES = Object.fromEntries(admin.catalogue.map(p => [p.path === '/' ? 'index.html' : `${p.path.slice(1)}.html`, p.name]));
// The morning report on the server uses the same page names and target countries as the panel.
writeFileSync(join(ROOT, 'server/catalogue.mjs'), `// Written by tools/build.mjs. Do not edit.\nexport const CATALOGUE = ${JSON.stringify(admin.catalogue)};\nexport const TARGETS = ${JSON.stringify(MARKETS.map(m => ({ code: m.code, name: m.name })))};\n/** Are visits and leads counted for each ad? SITE.adSource in src/site.mjs. */\nexport const AD_SOURCE = ${SITE.adSource === true};\n/** May the WhatsApp agent answer? SITE.whatsappAgent in src/site.mjs. */\nexport const WHATSAPP_AGENT = ${SITE.whatsappAgent === true};\n/** May the CRM keep new chats of the Philippine number? SITE.crmPhilippines in src/site.mjs. */\nexport const CRM_PHILIPPINES = ${SITE.crmPhilippines === true};\n`);
// Share the same copy catalog with dynamic UI (form errors, gallery controls, screening status).
const wordFile = (name, keep) => writeFileSync(join(ROOT, `assets/js/${name}`), `window.CEREVIK_AR = ${JSON.stringify(Object.fromEntries(Object.entries(translations).filter(([english]) => keep(english)))).replace(/</g, '\\u003c')};\n`);
// The words on the pictures stand in the page already, no script needs them.
wordFile('arabic-copy.js', english => !Object.hasOwn(pictureWords, english));
// The campaign pages get a small file: only the words that their scripts say themselves or read from the page, and the answers of the server.
const tailored = landings.filter(p => p.landing.dark), spoken = ['language.js', 'smooth.js', 'main.js', 'cookies.js', 'analytics.js', 'ga-events.js', ...new Set(tailored.flatMap(p => p.scripts))].map(f => readFileSync(join(ROOT, 'assets/js', f), 'utf8')).concat(readFileSync(join(ROOT, 'functions/api/forms.js'), 'utf8')).join('\n').replace(/\\'/g, "'");
const attributes = new Set(tailored.flatMap(p => [...renderPage(p).matchAll(/\s[a-z-]+="([^"]+)"/g)].map(m => m[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&'))));
campaignWords(true); wordFile('arabic-campaign.js', english => attributes.has(english) || [`'${english}'`, `"${english}"`, `\`${english}\``].some(x => spoken.includes(x))); campaignWords(false);

// Browsers keep everything under /assets for a year. So every picture carries a short code of its own content:
// when a picture changes, its address changes too and visitors see the new one at once.
// In these folders the scripts build file names themselves, so all files of a folder share one code.
const SHARED = /^assets\/img\/(shots|still|mark|house|work|white-label)\//, codes = new Map();
const code = (...files) => { const h = createHash('sha256'); files.forEach(f => h.update(readFileSync(f))); return h.digest('hex').slice(0, 8); };
const walk = dir => readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(e => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
function codeOf(file) {
  const folder = file.match(SHARED)?.[0], key = folder || file;
  if (!codes.has(key)) codes.set(key, folder ? code(...walk(join(ROOT, folder))) : existsSync(join(ROOT, file)) ? code(join(ROOT, file)) : '');
  return codes.get(key);
}
const stamp = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|assets\/(?:img|brand)\/[\w./%+-]+\.(?:webp|jpe?g|png|svg|mp4)(?=["'\s,)&])/g, m => { if (m[0] === '<') return m; const c = codeOf(decodeURIComponent(m)); return c ? `${m}?v=${c}` : m; });

// Visitors, Google and our own links all use the same clean address: no .html, no detour through a redirect.
// The service a visitor came from travels behind a # to the contact page, so it is not one more address of the same page.
const clean = href => /^(?:#|mailto:|tel:|javascript:)/.test(href) || (/^[a-z]+:|^\/\//i.test(href) && !href.startsWith(SITE.url)) ? href
  : href.replace(/(^|\/)index\.html(?=$|[?#])/, (m, slash) => slash || './').replace(/\.html(?=$|[?#])/, '').replace(/(^|\/)contact\?(?=interest=|design=)/, '$1contact#');
const tidy = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|(<a\b[^>]*?\shref=")([^"]*)(")/g, (m, head, href, end) => head ? head + clean(href) + end : m)
  // Search engines are asked not to follow the demos (robots.txt keeps them out as well).
  .replace(/(<a\b[^>]*?\shref="[^"]*\/go\/[^"]*"[^>]*?\srel=")/g, '$1nofollow ')
  // Cloudflare would replace every email address with a link that leads nowhere for a search engine. This asks it not to.
  .replace(/<body\b[^>]*>/, m => `${m}<!--email_off-->`).replace('</body>', '<!--/email_off--></body>');

// The date in the sitemap changes only when the content of a page changes, not with every build.
const DATES = join(ROOT, 'src/lastmod.json'), dates = existsSync(DATES) ? JSON.parse(readFileSync(DATES, 'utf8')) : {};
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
function dateOf(path, html) {
  const text = dateText(html);
  const hash = createHash('sha256').update(text).digest('hex').slice(0, 16);
  if (dates[path]?.hash !== hash) dates[path] = { hash, date: today };
  return dates[path].date;
}

let bytes = 0;
const reading = [], pictures = new Map(), wordless = new Set();
const socialCards = [];
for (const page of pages) {
  const html = renderPage(page);
  const out = join(ROOT, page.path);
  mkdirSync(dirname(out), { recursive: true });
  // The headings get their addresses last, so the dates in the sitemap still follow the texts alone.
  const original = completeSchema(tidy(stamp(html)), page);
  // Pictures without words get theirs from src/alt-texts.mjs, in the language of the page.
  const texted = edits[page.path] ? applyCopy(original, edits[page.path]) : original, done = page.noindex ? texted : describe(texted, page.lang, wordless), open = !page.noindex && page.path !== '404.html';
  const version = edits[page.path] && !page.minimal ? anchor(done) : done;
  const dated = open ? version.replaceAll('"LAST-CHANGE"', `"${dateOf(page.path, version)}"`) : done;
  const full = page.minimal || edits[page.path] ? dated : anchor(dated);
  writeFileSync(out, full);
  if (open && page.lang !== 'ar') pictures.set(page.path, picturesOf(full, pageURL(page.path)));
  // The landing pages are for ads and for Google. Only a small row on the service pages leads there (src/landing-links.mjs), never the search or the assistant.
  if (!page.noindex && !page.landing && !['404.html', 'admin.html'].includes(page.path)) reading.push([page.path, full]);
  bytes += html.length;
  if (page.lang === 'ar') continue;
  const social = socialImageFor(page);
  const hero = html.match(/class="(?:page-hero__backdrop|lost__backdrop)" src="[^"]*?(assets\/img\/editorial\/[^"]+)"/);
  socialCards.push({ ...social, title: page.path === 'index.html' ? SITE.tagline : edits[page.path]?.title?.to || seoFor(page).title,
    description: edits[page.path]?.description?.to || seoFor(page).description, background: page.card || (hero ? hero[1] : 'assets/img/editorial/brand.webp'),
    ...(page.landing && !page.landing.quote ? { landing: { before: page.landing.before, from: page.landing.from } } : {}), ...(page.landing?.dark ? { campaign: page.landing.headline } : {}) });
  console.log(`  ✓ ${page.path}`);
}

// The search in the top bar: everything on the public pages, written again with every build. The build stops if a page is missing.
const lists = searchLists(reading, NAMES);
checkSearch(lists, reading);
mkdirSync(join(ROOT, 'search'), { recursive: true });
for (const lang of ['en', 'ar']) writeFileSync(join(ROOT, `search/${lang}.json`), searchFile(lists[lang]));

// The assistant answers only from these facts and from the texts of the pages themselves (server/chat.mjs).
writeFileSync(join(ROOT, 'server/facts.mjs'), `// Written by tools/build.mjs from src/facts.mjs. Do not edit.\nexport const FACTS = ${JSON.stringify(assistantFacts(home.faqs))};\nexport const TEAM_AR = ${JSON.stringify(teamInArabic)};\nexport const PASSAGES = ${JSON.stringify([...passages(reading), ...searchFacts(lists)])};\n`);

// Page-specific sharing-card artwork is generated separately; the normal build has no dependencies.
mkdirSync(join(ROOT, 'assets/img/og'), { recursive: true });
writeFileSync(join(ROOT, 'assets/img/og/manifest.json'), JSON.stringify(socialCards, null, 2) + '\n');

// sitemap.xml, with the films on their own pages and the pictures of each English page (the Arabic page shows the same ones)
const xml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const videoEntry = v => `<video:video><video:thumbnail_loc>${xml(v.thumbnail)}</video:thumbnail_loc><video:title>${xml(v.name)}</video:title><video:description>${xml(v.description)}</video:description><video:content_loc>${xml(v.file)}</video:content_loc><video:duration>${Math.round(v.seconds)}</video:duration><video:publication_date>${v.published}</video:publication_date><video:family_friendly>${v.family === false ? 'no' : 'yes'}</video:family_friendly></video:video>`;
const urls = pages.filter(p => p.path !== '404.html' && !p.noindex).map(p => {
  const source = p.sourcePath || p.path;
  const loc = pageURL(source,p.lang);
  const alternatives = localized.some(x => x.path === source) ? ['en','ar','x-default'].map(lang => `<xhtml:link rel="alternate" hreflang="${lang}" href="${pageURL(source,lang === 'ar' ? 'ar' : 'en')}"/>`).join('') : '';
  return `  <url><loc>${loc}</loc><lastmod>${dates[p.path].date}</lastmod>${alternatives}${(p.lang === 'ar' ? [] : p.films || []).map(videoEntry).join('')}${(pictures.get(p.path) || []).map(i => `<image:image><image:loc>${xml(i.src)}</image:loc></image:image>`).join('')}</url>`;
});
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`);
for (const path of Object.keys(dates)) if (!pages.some(p => p.path === path)) delete dates[path];
writeFileSync(DATES, JSON.stringify(dates, null, 1) + '\n');
// The panel answers with "noindex", and a search engine can only read that if it may open the page. The door itself is the password.
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nDisallow: /api/\nDisallow: /go/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

// The sales handbook of the panel, in English and Tagalog. Not a page: the server hands it out after the login (server/handbook.mjs).
mkdirSync(join(ROOT, 'server/handbook'), { recursive: true });
for (const [lang, book] of Object.entries(handbook(codeOf))) writeFileSync(join(ROOT, `server/handbook/${lang}.json`), JSON.stringify(book));

console.log(`\nBuilt ${pages.length} pages (${(bytes / 1024).toFixed(0)} KB) + sitemap.xml + robots.txt`);
if (wordless.size) console.warn(`\n! ${wordless.size} pictures have no alt text yet. Add it in src/alt-texts.mjs:\n  ${[...wordless].join('\n  ')}`);
