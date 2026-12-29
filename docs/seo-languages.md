# Search visibility and languages

The production canonical origin is `https://www.cerevik.com`. English public pages have Arabic counterparts under `/ar/`, with self-referencing canonical URLs, reciprocal `en` / `ar` / `x-default` alternates, localized titles/descriptions and Open Graph locale tags. The header switch keeps the corresponding page, query and section. Visitors choose their language; there are no location redirects.

`src/locales/ar.mjs` contains Arabic copy. `src/arabic.mjs` provides localized service content, and `src/i18n.mjs` localizes shared markup and internal links during the static build. Arabic is rendered into the HTML before delivery, with `lang="ar"`, `dir="rtl"`, Arabic typography and readable left-to-right email/phone values. Public portfolio names, film names and original artwork remain identifiable. Admin and legacy private trailer pages remain noindex and are not duplicated.

The JSON-LD graph describes the organization, website, page, breadcrumbs and applicable services/collections. Contact details remain `info@cerevik.com`, PH `+639678798809`, UAE `+971561643886`, and Philippines (the country only, by the owner's wish). Dubai and the UAE are service areas, not a claimed office address. No invented ratings, reviews, prices or guaranteed search features are included. Password-protected films remain behind the existing server authorization and private R2 storage.

Build and verify:

```sh
node tools/build.mjs
node tools/check-locales.mjs
node tools/check-schema.mjs
```

The build writes 28 language pairs plus the existing noindex/error pages and a bilingual sitemap. Dynamic Arabic UI includes gallery search/results, form validation/review/confirmation, assistant navigation and screening messages. User-entered form values and chat messages are excluded from text translation.

After deployment, submit `https://www.cerevik.com/sitemap.xml` in the verified Google Search Console property and inspect a few English/Arabic URLs. Search engines determine indexing and rankings; schema and keywords do not guarantee placement or rich results.

## Structured data (schema.org)

Every page carries one block of it. Two files write it:

- `src/seo.mjs` (`schemaFor`): Organization with its founder, WebSite, WebPage (with publisher and the date of the last change) and the breadcrumb trail on all pages. On top of that Service and FAQPage (services, landing pages, partnerships), services with prices (Pricing), Article with its days (guides, case studies), VideoObject (only where the film plays on the page itself), Person (About), ItemList (work, films, services, platforms, websites, logos, screens). `mainEntity` says what a page is mainly about.
- `src/schema-page.mjs` (`completeSchema`): reads the finished page and adds what a visitor sees there: the photographs with maker and credit, the white label designs, the films to watch, the prices of a service. So these lists can never differ from the page. The same file lists the pictures for `sitemap.xml`.

The Arabic page has the same schema in Arabic. The words on the pictures are in `src/locales/ar-pictures.mjs`.

Films on another player have no `uploadDate`, because nobody knows their first day: they are a CreativeWork, not a VideoObject. The films of NEXO TV appear only with their public title and their owner. Photographs carry no licence.

`tools/check-schema.mjs` stops when something is wrong: a missing field, a reference to nothing, a question, answer, price or person that a visitor cannot read on the page, a trail that differs from the visible one, a list that is longer or shorter than the page, an article without its day, a page that does not say what it is mainly about. Never add ratings, reviews or an address that do not exist: Google punishes that.

## No GitHub in Google

- Demos on another server are linked as `/go/<name>`. `_redirects` says where they lead, `robots.txt` keeps search engines out of `/go/`, and the check above stops the build of a page with a GitHub address. A new demo needs a line in `_redirects` and `demo('<name>')` in `src/site.mjs`.
- The website cannot hide pages that Google finds on github.com or github.io itself. That is decided in the settings of each repository: Private, or GitHub Pages switched off.

## Titles

Google cuts a title after about 600 pixels, roughly 60 letters with ` | CEREVIK`. On 30 December 2026 all 118 titles fit. A description may have up to 160 letters.

## Links to the landing pages

The thirteen landing pages are linked from one place only: a small row at the end of the service pages that fit (`src/landing-links.mjs`, at most four links, always in the language of the page). The menu, the home page, the foot, the search and the assistant do not name them. `tools/check-platform-landing.mjs` stops when a landing page has no link, or when another page names one.
