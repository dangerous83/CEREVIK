# Google Tag Manager

Public English and Arabic pages load `assets/js/google-tag-manager.js` from the shared head template. It initializes `dataLayer` and `gtag`, then asynchronously loads container `GTM-TCFV9DXW`. The published container included Google Analytics measurement ID `G-6XSGN1K43Z` when installed. Google tag configuration remains managed in Google Tag Manager.

The bootstrap is an external same-origin script, so no inline-script or eval exception is required. Matching CSP rules in the page template, Cloudflare `_headers` and Apache `.htaccess` allow Tag Manager and the Analytics collection endpoints.

The loader runs on `cerevik.com` and `www.cerevik.com`, respects Do Not Track, Global Privacy Control and the existing site-analytics preference, and omits admin/private legacy/error pages. Advertising storage, ad personalisation and ad user-data consent default to denied. Page-location and referrer parameters supplied to Google omit query strings and fragments. Do not configure tags to collect form values or credentials.

The existing Privacy page explains the addition in both languages. Its analytics toggle also controls this loader, and reloads to apply preference changes to the active tag instance.

Verification:

```sh
node tools/build.mjs
node tools/check-google-tag.mjs
node tools/check-locales.mjs
```

After deployment, verify the container and collection requests in the browser and check the corresponding Google Analytics Realtime report. Loading the container alone does not prove a report has processed an event. Browser privacy tools or an analytics opt-out can intentionally prevent loading.
