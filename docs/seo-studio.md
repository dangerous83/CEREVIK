# SEO Intelligence

Open [SEO Intelligence](https://www.cerevik.com/admin#seo) as Alvin, or as a member he has given the page to under Settings, Who can open what. The admin router and server rights list both close this page to everyone else. Everything about GitHub is for Alvin only: a member writes a title and description and copies them for him. Every operation uses a same-origin authenticated POST to /api/admin/seo on www.cerevik.com. The endpoint checks the server session again before creating a branch. The UI clears reports when the admin gate closes.

## Audit a website

Enter a domain or public URL. The initial check covers the CEREVIK homepage. Choose up to 25 or 150 pages to follow same-origin sitemap entries and internal links, then select Analyze. Keep the tab open. Use Stop scan to end after the current page. The crawler uses public HTTPS pages, strips query strings, reads robots.txt and skips disallowed pages. CEREVIK checks use the Pages asset binding. Private pages, client-side rendering, sitemap indexes and links that require query parameters need separate review. Denied or oversized responses can limit a scan.

The technical score starts at 100 and deducts the average penalty per checked page. An error costs 40, a warning 10 and a notice 3. The score is bounded at zero. Failed fetches are listed separately. A high score cannot establish index status or search performance. Empty alt attributes can be correct on decorative images.

History holds the last 60 summary records in the existing D1 analytics_meta table. Export a CSV before leaving to keep full results. Competitors compares observable page signals, without estimating proprietary market data. Keyword suggestions are templates. Use a custom service and location to adapt them. Select Use in draft to carry a phrase to the copy editor.

## Google Search

Import an English Search Console performance CSV or a private Search Studio CSV. Each import replaces the previous report for the current session. Check its dates and property first. Imported data stays in browser memory.

For direct read-only reports, enable the Search Console API in the service account's Google Cloud project. Grant its email access only to the properties Alvin should see. In the production Cloudflare Pages project, store its JSON credential as an encrypted secret named SEO_GOOGLE_SERVICE_ACCOUNT. Redeploy and use Load performance or Inspect with Google. Never add the key to the repository. The dashboard reads finalized web results through three days ago. It requires an accessible domain or matching URL-prefix property. Google coverage and the HTML scanner are independent. No submission requests are sent.

## GitHub review branches

Connect the private CEREVIK GitHub App using the existing Website editor. In GitHub use Only select repositories and grant access to each authorized project individually. The SEO workflow supports repositories owned by dangerous83. It requests access to one repository at a time, reads the default branch, and supports ordinary static HTML under 900 KB. Choose the right source file yourself when the domain and project differ. Framework templates require a separate source change.

Enter a title or description. Suggest title & description uses the Workers AI binding on demand. Review it for accuracy. Preview code changes shows the source values and destination files. In CEREVIK a metadata update also maintains source overrides, social tags, page schema and modification dates. A new preview replaces the previous preview. It expires after ten minutes and is bound to one admin session and base commit. Approve & create branch creates a fresh seo/review-* branch. Check the diff, preview workflows and tests on GitHub before merging. This workflow never updates main or auto-merges. The existing AI agent's separate publishing mode is unchanged.

## Maintenance

The admin source is src/pages/admin.mjs. Keep server/rights.mjs, server/agent-pages.mjs and assets/js/admin-pages.js in sync. Rebuild with node tools/build.mjs and esbuild for the minified copies. For local tests use Node 24 with jsdom 26 and html-rewriter-wasm 0.4, then run node tools/test-seo.mjs from the repository root. The tests simulate requests, authorization and GitHub responses and never call a real repository.
