import { AR, SERVICE_AR, SERVICE_DETAILS } from './locales/ar.mjs';
import { SERVICE_AR_FLOW, FAQ_AR_REGION } from './locales/ar-services.mjs';
import { SERVICES } from './site.mjs';
import { servicePage } from './pages/services.mjs';

// The formats of a service also appear as small labels on other pages.
for (const s of SERVICES) s.formats.forEach((f, i) => { AR[f] ??= SERVICE_AR_FLOW[s.slug].formats[i]; });

/** The Arabic version of a page. Service pages are built again from their own Arabic content; every other page is translated text by text. */
export function arabicPage(page) {
  let body = page.bodyAr || page.body; // An article of the Blog brings its own Arabic text (src/blog).
  if (page.path.startsWith('services/') && !page.filmService) {
    const original = SERVICES.find(s => page.path === `services/${s.slug}.html`), flow = SERVICE_AR_FLOW[original.slug];
    const [title, h1, intro, titles] = SERVICE_AR[original.slug];
    for (const k of ['process', 'formats', 'faqs']) if (flow[k].length !== original[k].length) throw new Error(`Arabic ${k} of ${original.slug} does not match the English page`);
    body = servicePage({ ...original, phrase: '', title, h1, intro, process: flow.process, formats: flow.formats, faqs: [...flow.faqs, FAQ_AR_REGION], deliverables: titles.map((t, i) => [t, SERVICE_DETAILS[original.slug][i]]) }).body;
  }
  return { ...page, lang: 'ar', sourcePath: page.path, path: `ar/${page.path}`, body };
}
