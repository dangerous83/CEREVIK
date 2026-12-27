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

Every page carries one block of it, written by `schemaFor` in `src/seo.mjs`. All pages: Organization, WebSite, WebPage (with the date of the last change) and the breadcrumb trail. On top of that: Service and FAQPage (services, landing pages), services with prices (Pricing), Article (guides, case studies), VideoObject (films), Person (About), ItemList (lists of work, films, platforms, websites).

`tools/check-schema.mjs` stops when something is wrong: a missing field, a reference to nothing, a question, answer, price or person that a visitor cannot read on the page, a trail that differs from the visible one. Never add ratings, reviews or an address that do not exist: Google punishes that.

## No GitHub in Google

- Demos on another server are linked as `/go/<name>`. `_redirects` says where they lead, `robots.txt` keeps search engines out of `/go/`, and the check above stops the build of a page with a GitHub address. A new demo needs a line in `_redirects` and `demo('<name>')` in `src/site.mjs`.
- The website cannot hide pages that Google finds on github.com or github.io itself. That is decided in the settings of each repository: Private, or GitHub Pages switched off.
