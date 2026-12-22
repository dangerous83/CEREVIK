# Search visibility and languages

The production canonical origin is `https://www.cerevik.com`. English public pages have Arabic counterparts under `/ar/`, with self-referencing canonical URLs, reciprocal `en` / `ar` / `x-default` alternates, localized titles/descriptions and Open Graph locale tags. The header switch keeps the corresponding page, query and section. Visitors choose their language; there are no location redirects.

`src/locales/ar.mjs` contains Arabic copy. `src/arabic.mjs` provides localized service content, and `src/i18n.mjs` localizes shared markup and internal links during the static build. Arabic is rendered into the HTML before delivery, with `lang="ar"`, `dir="rtl"`, Arabic typography and readable left-to-right email/phone values. Public portfolio names, film names and original artwork remain identifiable. Admin and legacy private trailer pages remain noindex and are not duplicated.

The JSON-LD graph describes the organization, website, page, breadcrumbs and applicable services/collections. Contact details remain `info@cerevik.com`, PH `+639678798809`, UAE `+971561643886`, and Philippines (the country only, by the owner's wish). Dubai and the UAE are service areas, not a claimed office address. No invented ratings, reviews, prices or guaranteed search features are included. Password-protected films remain behind the existing server authorization and private R2 storage.

Build and verify:

```sh
node tools/build.mjs
node tools/check-locales.mjs
```

The build writes 28 language pairs plus the existing noindex/error pages and a bilingual sitemap. Dynamic Arabic UI includes gallery search/results, form validation/review/confirmation, assistant navigation and screening messages. User-entered form values and chat messages are excluded from text translation.

After deployment, submit `https://www.cerevik.com/sitemap.xml` in the verified Google Search Console property and inspect a few English/Arabic URLs. Search engines determine indexing and rankings; schema and keywords do not guarantee placement or rich results.
