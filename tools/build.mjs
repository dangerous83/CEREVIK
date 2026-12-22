#!/usr/bin/env node
// CEREVIK static site builder — zero dependencies.
// Renders every page in /src into plain HTML at the repository root.
//   node tools/build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seoFor, socialImageFor } from '../src/seo.mjs';
import { SITE, SERVICES, PLATFORMS } from '../src/site.mjs';
import { arabicPage } from '../src/arabic.mjs';
import { setLocalizedPaths, pageURL, translations } from '../src/i18n.mjs';
import { renderPage } from '../src/layout.mjs';
import home from '../src/pages/home.mjs';
import about from '../src/pages/about.mjs';
import contact from '../src/pages/contact.mjs';
import { servicesOverview, servicePage } from '../src/pages/services.mjs';
import { platformsOverview, platformPage } from '../src/pages/platforms.mjs';
import { clientWebsites, work } from '../src/pages/clients.mjs';
import { privacy, terms, notFound } from '../src/pages/legal.mjs';
import { markets } from '../src/pages/markets.mjs';
import { admin, catalogueEntry } from '../src/pages/admin.mjs';
import { logoBranding, interactiveScreens } from '../src/pages/collections.mjs';
import { vaultPage } from '../src/pages/vault.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const englishPages = [
  home,
  servicesOverview, ...SERVICES.map(servicePage),
  platformsOverview, ...PLATFORMS.map(platformPage),
  clientWebsites, work, logoBranding, interactiveScreens, markets, about, contact, privacy, terms, admin, vaultPage, notFound
];

const localized = englishPages.filter(p => !p.noindex && !['404.html', 'admin.html', 'realistic-ai.html'].includes(p.path));
setLocalizedPaths(localized.map(p => p.path));
const pages = [...englishPages, ...localized.map(arabicPage)];
admin.catalogue = englishPages.filter(p => !['404.html', 'admin.html'].includes(p.path)).map(catalogueEntry);

// Share the same copy catalog with dynamic UI (form errors, gallery controls, screening status).
writeFileSync(join(ROOT, 'assets/js/arabic-copy.js'), `window.CEREVIK_AR = ${JSON.stringify(translations).replace(/</g, '\\u003c')};\n`);

let bytes = 0;
const socialCards = [];
for (const page of pages) {
  const html = renderPage(page);
  const out = join(ROOT, page.path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  bytes += html.length;
  if (page.lang === 'ar') continue;
  const social = socialImageFor(page);
  const hero = html.match(/class="(?:page-hero__backdrop|lost__backdrop)" src="[^"]*?(assets\/img\/editorial\/[^"]+)"/);
  socialCards.push({ ...social, title: page.path === 'index.html' ? SITE.tagline : seoFor(page).title,
    description: seoFor(page).description, background: page.card || (hero ? hero[1] : 'assets/img/editorial/brand.webp') });
  console.log(`  ✓ ${page.path}`);
}

// Page-specific sharing-card artwork is generated separately; the normal build has no dependencies.
mkdirSync(join(ROOT, 'assets/img/og'), { recursive: true });
writeFileSync(join(ROOT, 'assets/img/og/manifest.json'), JSON.stringify(socialCards, null, 2) + '\n');

// sitemap.xml
const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Singapore',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const urls = pages.filter(p => p.path !== '404.html' && !p.noindex).map(p => {
  const source = p.sourcePath || p.path;
  const loc = pageURL(source,p.lang);
  const alternatives = localized.some(x => x.path === source) ? ['en','ar','x-default'].map(lang => `<xhtml:link rel="alternate" hreflang="${lang}" href="${pageURL(source,lang === 'ar' ? 'ar' : 'en')}"/>`).join('') : '';
  const pr = p.path === 'index.html' ? '1.0' : p.path.includes('/') ? '0.7' : '0.8';
  return `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><priority>${pr}</priority>${alternatives}</url>`;
});
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
const sitePrefix = new URL(SITE.url).pathname.replace(/\/$/, '');
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${sitePrefix}/src/\nDisallow: ${sitePrefix}/tools/\nDisallow: ${sitePrefix}/private/\nDisallow: ${sitePrefix}/server/\nDisallow: ${sitePrefix}/functions/\nDisallow: ${sitePrefix}/admin\nDisallow: ${sitePrefix}/api/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

console.log(`\nBuilt ${pages.length} pages (${(bytes / 1024).toFixed(0)} KB) + sitemap.xml + robots.txt`);
