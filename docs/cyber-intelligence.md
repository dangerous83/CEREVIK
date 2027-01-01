# CEREVIK Cyber Intelligence · 1.0

Cybersecurity & Digital Protection is an owner-only workspace inside the existing CEREVIK admin. The development branch is `dev/cyber-intelligence-v1`. It starts from `abd3209695016a92815f5fff9f6e525b071a3238`. No production migration, Cloudflare change, DNS change, published customer report or main-branch change is part of this delivery.

## Try the private preview first

Use Node.js 24 with its built-in SQLite. The compiled preview ZIP runs locally. Extract it and open `Start-Cerevik.cmd` on Windows, or run `node preview.mjs` from the extracted folder. To run it directly from this branch instead, run the following at the repository root.

```sh
node tools/preview-cyber.mjs
```

Open the one-use `http://127.0.0.1:…` link printed in your terminal. Keep the terminal open. The local server accepts loopback requests only, creates a temporary simulated owner session, and runs the actual admin page, Cyber API and database statements. It has no Cloudflare or production credentials. Other admin tools are outside this preview. Do not put real client records into a local test.

1. Start on **DEMO DATA** with Atlas Studio. Choose **Run security review** and open a category to inspect its evidence and weighting. Try a custom review of just one category.
2. Open **Security Findings**, select multi-factor authentication, create a task and enter the effort. Request and grant approval, start work and record a new passing result with a fictional source, responsible person and dates. Return to the task, submit the evidence and confirm verification. Reopen it to try a second cycle.
3. In **Client Websites**, add a new test company with a unique reference and a domain such as `juniper.example`. For another site for the same client use the existing-client option. Check that review is disabled. In **Authorized Domains**, record a fictional ownership reference and agreement reference, select approved categories, set an expiry date and confirm. A new site with little evidence should show **Insufficient data**.
4. Try notifications, an incident, a package quote and an executive report. Switch English and Arabic, preview and download a PDF, reopen the snapshot in **Security Reports**, and try both CSV exports. Nothing is emailed or billed.
5. Click the mode badge to inspect the separate CEREVIK workspace. Real mode in the local build has no provider and ignores simulated sign-in records. Switch back to demo before experimenting.
6. Stop with Ctrl+C. A new launch creates another one-use link. The database `.cerevik-cyber-preview.sqlite` remains in your user home directory. Remove only this file with the preview stopped if you want a fresh demo. Local database files and downloaded reports should be treated as private.

## What's implemented

| Area | What works |
| --- | --- |
| Admin | A private menu item, 34 navigable views, collapsible sidebar, keyboard controls, responsive English and Arabic layouts and a return to the existing admin |
| Dashboard | Website, client and period controls, latest synchronization, clickable metrics, coverage, trends, status, severity, event samples, comparisons, notifications and changes |
| Clients | Separate site and company records, contacts, notes, scope, renewal dates, disconnection, archive and reauthorization, plus CEREVIK's own `www.cerevik.com` workspace |
| Evidence | 33 bilingual controls covering website, identity, TLS, DNS and email, firewall and cloud, application maintenance, backups, data protection and response |
| Reviews | Saved evidence, full provider refresh or selected categories. The live request streams seven processing milestones. Each completed review retains results, references, coverage and the scoring breakdown |
| Operations | Find, sort, page, filter, assign and export findings. Track approvals, progress, new evidence, verification and reopening. Record incident history, containment, escalation contacts, recovery, checklist, summary and lessons |
| Reporting | Eight private snapshot types, English and Arabic, confidentiality marking, PDF, CSV and browser printing. No automatic distribution |
| Services | Essential, Protect, Advanced, Enterprise and Brand Shield. Prices are editable in AED, USD, SAR, SGD and PHP per workspace. The catalog starts without prices or subscriptions |
| Reminders | Read status and preferences for expiry, failures, configuration, scores, overdue tasks, activity and new findings. The certificate reminder uses the nearest reached 30, 14, 7, 3, 1 or 0 day threshold when the workspace is opened |
| Provider | Authorized Cloudflare reads, per-service availability, cached observations and sync history. Optional **Monitor on open** checks at most hourly when the workspace is viewed. No continuous background job |

### What the score measures

An eligible category's weight is split equally among its applicable controls. The default weights are website 20, account 15, TLS 10, DNS and email 10, firewall and cloud 15, applications 10, backup and data 10, and monitoring 10. Adjust them in **Platform Settings** using positive integers totaling 100. A pass earns 1, needs attention earns 0.5 and a failure earns 0. Unknown and expired records contribute only to eligible weight. A verified not-applicable record removes that control. Categories without applicable controls drop out.

Coverage is assessed weight divided by eligible weight, rounded down to a whole percentage. The score is earned weight divided by assessed weight, rounded to the nearest whole percentage. This release uses a **60% minimum coverage**. Lower coverage or no usable evidence returns no score. The grades are Strong at 90, Good at 75, Needs Improvement at 60, Weak at 40 and Urgent Review below 40. A custom review is limited to its selected scope. Only whole-scope reviews contribute to history. Open the gauge for the calculation.

The dashboard recalculates current evidence on load. Findings and history reflect completed reviews. A passing record does not close a finding. A task needs approval and a later, still-valid passing record, followed by explicit verification. The same authorized CEO can approve and verify in v1. The interface makes no penetration testing, recovery, protection or certification guarantee.

## Installation and migration

The existing deployment uses Cloudflare Pages Functions, `ANALYTICS_DB`, D1-backed admin sessions and a static site generated by `node tools/build.mjs`. **Do not run a remote migration against the production binding for a preview.** Use a new empty preview database. The offline preview applies the migration automatically and never runs Wrangler.

```sh
npx wrangler d1 create cerevik-cyber-preview
npx wrangler d1 execute cerevik-cyber-preview --remote --file=server/cyber/0001.sql
npx wrangler d1 execute cerevik-cyber-preview --remote --command="SELECT name FROM sqlite_master WHERE type='table' AND name GLOB 'cyber_*' ORDER BY name"
```

Verify the account and database shown by Wrangler first. Expect 17 tables. The migration uses only additive `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` statements. It can be run again. It does not rewrite the existing schema or insert client records. The site directory initializes each partition independently on first authorized use. The CEREVIK owner workspace has the service scope requested for this project. Other sites require explicit approval.

### Hosted preview

A development commit can trigger a Pages preview. A green build only verifies publication of the code. An isolated database, admin credentials and a provider connection are separate steps. The branch refuses inherited API and media bindings on `*.cerevik.pages.dev` and on the dedicated `cerevik-cyber-preview.pages.dev` project and its aliases. It skips crawler recording there and allows only the necessary admin routes. Missing `CYBER_PREVIEW_DB` gives HTTP 503. The canonical public hosts retain their original routing.

For a full hosted test, use an isolated Pages project named `cerevik-cyber-preview`, protected by Cloudflare Access for Alvin. In its **separate deployment checkout**, use this minimal `wrangler.jsonc` in place of the production project file. Use the unique ID returned by the preview database command. Do not merge that local configuration. Cloudflare [Pages configuration](https://developers.cloudflare.com/pages/functions/wrangler-configuration/) shares preview configuration across branches, so do not repoint the existing project's preview settings without coordinating with other branches.

```json
{
  "name": "cerevik-cyber-preview",
  "pages_build_output_dir": ".",
  "compatibility_date": "2026-12-01",
  "d1_databases": [{
    "binding": "CYBER_PREVIEW_DB",
    "database_name": "cerevik-cyber-preview",
    "database_id": "<isolated-preview-database-id>"
  }]
}
```

1. Use a clean worktree with no local packages, backups, private files or outputs in the Pages upload directory. Build with `node tools/build.mjs`. Deploy only the sandbox project, for example `npx wrangler pages deploy . --project-name cerevik-cyber-preview --branch dev/cyber-intelligence-v1`. Verify the exact project and branch in Wrangler.
2. An empty D1 has its own encryption keys. Use the existing credential setup in `tools/seal-admin.mjs` with **that preview origin's** `/api/admin/lock` response. Run its `team` operation with only Alvin as the first and sole account and no username, then its `door` operation. Use unique, temporary preview credentials and supply input outside the checkout. Never import the production database, copy a private key, or put credentials in Git or terminal arguments.
3. Deploy those preview-only encrypted seals in the same isolated checkout to the sandbox project only. Keep the production seals on the development branch unchanged. Open `/admin#cyber` on the preview host and use the owner sign-in. Only the offline tool simulates identity.
4. Leave provider credentials unset to test demo and disconnection. For an approved live read, add the preview-only variables below to the sandbox and deploy again. Remove test secrets after verification.

See [Pages preview access](https://developers.cloudflare.com/pages/configuration/preview-deployments/) and [D1 prepared statements and batches](https://developers.cloudflare.com/d1/worker-api/d1-database/).

## Provider permissions and environment

| Binding | Location | Purpose |
| --- | --- | --- |
| `ANALYTICS_DB` | Existing admin deployment | Existing D1 for admin sessions and the additive tables after production approval |
| `CYBER_PREVIEW_DB` | Isolated Pages preview only | D1 for both the test admin and Cyber Intelligence. A missing binding blocks API access |
| `CYBER_CF_ZONE_ID` | Server variable | 32-character zone ID of `cerevik.com` |
| `CYBER_CF_READ_TOKEN` | Encrypted server secret | Zone-restricted read token for CEREVIK |
| `CYBER_PREVIEW_CF_ZONE_ID` and `CYBER_PREVIEW_CF_READ_TOKEN` | Optional isolated preview variable and encrypted secret | Explicitly approved read-only test connection. Never copied from production |
| `CYBER_CF_CLIENTS` | Optional server configuration, private | Per-site mapping for further approved clients |
| `CYBER_CF_READ_<SLOT>` | Separate encrypted server secret per additional site | Token scoped to that client's approved zone |

Only D1 and existing admin authentication are required to use manually recorded evidence. Configure provider variables in **Pages → Settings → Variables and Secrets** for the intended deployment. Mark tokens as encrypted. Do not put them in JS, the D1 database, setup forms, the repository or a build artifact. Missing credentials produce **Not connected**. Sign in afresh after rollout so the session has owner proof.

Create a custom Cloudflare token with the resource restricted to **one specific zone**. Use **Read** for these zone permissions only where the corresponding feature has been approved and is available.

| Zone permission | Use |
| --- | --- |
| [Zone](https://developers.cloudflare.com/api/zones/methods/get/) | Required to verify the exact active zone name and ID |
| [Zone Settings](https://developers.cloudflare.com/api/zones/settings/methods/get/) | Always Use HTTPS, minimum TLS and encryption mode |
| [SSL and Certificates](https://developers.cloudflare.com/api/ssl/certificate-packs/methods/list/) | Matching active certificate metadata |
| [DNS](https://developers.cloudflare.com/api/dns/dnssec/methods/get/) | DNSSEC and up to 100 TXT records, reduced to SPF, DKIM and DMARC counts |
| [Zone WAF](https://developers.cloudflare.com/ruleset-engine/rulesets-api/view/) | Managed firewall phase rule counts |
| [Bot Management](https://developers.cloudflare.com/api/bot-management/methods/get/) | Supported bot management flags |
| [Analytics](https://developers.cloudflare.com/analytics/graphql-api/tutorials/querying-firewall-events/) | Zone-level GraphQL firewall event observations, subject to plan and retention |

No organization-wide token, global API key, DNS edit rights or zone edit access is needed. Review the [Cloudflare permission list](https://developers.cloudflare.com/fundamentals/api/reference/permissions/) if labels vary. A provider subscription error should remain visible. Do not grant write permissions to work around missing data.

For additional clients first record authorization including permission to read the entire named zone. Find the client and website IDs under **Integrations**. Configure the following server-only JSON with the exact IDs and DNS names. The slot below refers to a distinct encrypted secret named `CYBER_CF_READ_CLIENT_A`. The scoped preview deliberately omits additional client credentials.

```json
{
  "<website-uuid>": {
    "client": "<client-uuid>",
    "domain": "<approved-host>",
    "zone": "<approved-parent-zone>",
    "zoneId": "<zone-id>",
    "slot": "CLIENT_A"
  }
}
```

Use **Sync now** and inspect each service separately. Read-only requests use fixed paths under `https://api.cloudflare.com/client/v4`. Only the fixed GraphQL query uses POST. Redirects are refused. The connector verifies zone ID, name and active status before further reads. A successful zone lookup can coexist with unavailable individual APIs. Sync has a five-minute cache for connected zones, up to five uncached provider refreshes per session per minute, and six-second request timeouts. The overall API permits up to 120 requests per session per minute.

### Boundaries and data handling

- No website probing, automated security changes, report delivery, billing, background surveillance or geo inference. This is a review of documented configurations. A domain alone grants nothing. The owner attests to dated export and report references in structured forms. There is no parser for arbitrary report files.
- DNS record presence cannot establish sender alignment. Firewall counts cannot establish policy effectiveness. Certificate packs may omit issuer, validity start or renewal data. Unsupported fields stay empty. Backup effectiveness requires separately recorded restoration evidence.
- The connector stores hourly action and source counts from at most the latest 100 provider observations in a window of up to 24 hours since last sync. Sampling, a provider plan or an interval between refreshes may omit events. A DDoS source appears only when identified by the provider. These are zone-level observations, not a full incident count. Configuration history starts with the first successful records.
- Corporate and website names belong on reports. Report data excludes contacts, free-form incident notes, task notes, credentials and raw logs. Findings CSV includes the authorized assignee for internal follow-up. Formula-like CSV cells are neutralized. Direct PDF exports use browser-rendered A4 images for consistent Arabic shaping. Browser printing provides a text-based option. Downloaded files are outside session control.
- Each request requires a current server session and proof of the sealed owner login path. The CEO's name on its own, team permissions, a stale session or a front-end change cannot grant access. The nondelegable Cyber permission is checked before data access, after provider work and again before returning results. Login sessions use the existing Secure, HttpOnly, SameSite=Strict cookie. Logout and expiry end access. All API calls require same-origin JSON POSTs with a custom header, and responses are private and excluded from indexing.
- Mode, owner, client and site are checked before opening a workspace. Composite keys, foreign keys and revision-checked batches separate writes. Only the authenticated owner can see cross-client summaries. The owner role is centralized for a later permission model. There is no team delegation in v1.
- Keep evidence concise. Credential-pattern checks are a safeguard, not a substitute for leaving secrets and raw logs out of text fields. No customer export should be posted into a demo. No automated email, browser or mobile alerts are enabled.
- Current views load bounded histories per site, including up to 600 evidence rows, 500 findings and tasks, 1,000 event groups, 160 incidents, 100 reviews and 100 report references. Large histories can be incomplete. A manual, confirmation-gated cleanup uses the selected 90, 180, 365 or 730 day retention. It removes old reviews, reports, evidence, scores, control observations, provider history, notifications, events and audit entries for that one site. It preserves separate business, authorization, incident and task records. The default is 365 days. Archive preserves history and suspends operations.
- The design follows the access control, validation and data protection principles of [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) and the governance, inventory, protection, detection, response and recovery functions of [NIST CSF 2.0](https://www.nist.gov/cyberframework). This is not a formal audit.

## Verification

Tests ran locally with Node 24. The preview and API checks use temporary databases. The browser checks use Chromium via Playwright. Optional local tools include esbuild, Miniflare, Playwright, jsdom and html-rewriter-wasm. Use a separate dependency directory outside the Pages upload root. Run from the repository root.

```sh
node tools/build.mjs
node tools/check-cyber.mjs
node tools/check-cyber-d1.mjs
node tools/check-cyber-ui.mjs
node tools/check-access.mjs
node tools/check-access-history.mjs
node tools/check-ceo-agent.mjs
node tools/test-seo.mjs
node tools/check-google-tag.mjs
node tools/check-locales.mjs
node tools/check-schema.mjs
git diff --check
```

The project supports a dependency-free build using the committed minified assets. Set `CYBER_SCREENSHOTS` to an output folder outside the repository to capture the five demo screenshots during the UI test. To compile a new local bundle run `node tools/package-cyber-preview.mjs ../new-output` and zip the resulting preview folder. It excludes site seals and private film records. Never serve the local preview runner as a web deployment.

| Requested tests | Result and evidence |
| --- | --- |
| 01–02 | Passed local owner login, session marker, menu, disabled team access, expired and same-name sessions, unauthorized origins and missing preview binding |
| 03–05 | Passed create and persist, pending restrictions, scope narrowing, mode and client mismatch rejection, expired grant and stale writes |
| 06–08 | Passed deterministic demo review, no provider credentials, partial, expired and non-applicable evidence |
| 09 | Passed against simulated Cloudflare responses including zone mismatch, missing permissions, plan restrictions, caching and error handling. Live token and subscription verification remain pending |
| 10 | Passed assignment, approval, post-start evidence, verification and reopening, incident updates, notification read state, settings and package pricing |
| 11 | Passed all eight private snapshots, secure reopening, download rejection after scope change, English and Arabic PDF file creation and both CSV paths |
| 12–13 | Existing SEO, owner access, agent, access history, analytics tags, localization and schema checks passed. Build generated 128 pages. No public HTML, sitemap or robots changes |
| 14 | Generated test credentials stayed out of returned data, reports and checked database tables. New frontend files contain no provider token. The checks cover the added changes and test data, not an audit of all historical commits or external systems |
| 15 | Passed navigation through 34 views on desktop and Arabic mobile, tablet navigation, width checks, language switching, form actions, returning to admin and zero external browser requests in the preview |

The separate Miniflare test runs the Functions API on Workers with D1, applies the migration twice and verifies a report survives. The local executable also passed a stop and restart test with a new private link and preserved records. No live Cloudflare requests or production tests were needed.

## Files

| Change | Paths |
| --- | --- |
| Existing admin rendering and rights | `src/pages/admin.mjs`, `assets/js/admin-pages.js`, `server/agent-pages.mjs`, `server/analytics.mjs`, `server/rights.mjs` |
| Existing preview request handling | `functions/_middleware.js` |
| Regenerated | `admin.html`, `src/light-copies.json`, `assets/js/admin-pages.min.js` |
| New dashboard sources and generated copies | `assets/css/admin-cyber.css`, `assets/css/admin-cyber.min.css`, `assets/js/admin-cyber.js`, `assets/js/admin-cyber.min.js` |
| New D1 migration and storage | `server/cyber/0001.sql`, `server/cyber/store.mjs` |
| New application logic | `server/cyber/index.mjs`, `server/cyber/controls.mjs`, `server/cyber/review.mjs`, `server/cyber/operations.mjs`, `server/cyber/cloudflare.mjs` |
| New local preview and packaging | `tools/preview-cyber.mjs`, `tools/package-cyber-preview.mjs` |
| New tests | `tools/check-cyber.mjs`, `tools/check-cyber-d1.mjs`, `tools/check-cyber-ui.mjs` |
| New documentation | `docs/cyber-intelligence.md` |

## Production release after approval

> Since the release of 1 January 2027 the production tables need no manual step. `server/cyber/schema.mjs` makes them (only adds) the first time the owner opens the page. Step 2 below is only for a database you prepare by hand.

1. Review the development diff against the current default branch. Reconcile any intervening admin or asset changes in a development checkout, run the build and checks again, and complete an owner review in preview. Keep sandbox credentials, files and configuration out of the release. Confirm the production project, live D1 ID and previous Pages deployment ID. Record a recoverable backup or D1 recovery point under the owner's existing procedure.
2. In a separately approved maintenance window, apply the additive migration once to the confirmed production database using `npx wrangler d1 execute cerevik-analytics --remote --file=server/cyber/0001.sql`. Verify the 17 new tables and unchanged existing tables. No database copy from preview is needed.
3. Add only the approved production zone variable and scoped encrypted token. Leaving both unset permits manual reviews. Merge the reviewed change through the normal protected GitHub workflow, then verify the Pages build. Keep all existing authentication seals and bindings. No Cloudflare DNS changes are necessary.
4. Sign out and sign back in as Alvin. Verify the private menu, a team account without it, the main dashboard, SEO Intelligence, a public landing page and the sitemap. Inspect **Real data → Integrations** and compare each available reading with the authorized provider dashboard before relying on it. Do not treat the fictional demo score as CEREVIK's result.

## Rollback

For a preview, stop the local process or disable the isolated sandbox deployment. Remove preview tokens and retain or dispose of the sandbox database under the agreed retention policy. No production rollback is needed for a preview-only change.

After a future production release, stop provider reads by revoking its dedicated token if needed. Restore the previously verified production Pages deployment, then revert the feature through a reviewed Git change to prevent a later redeploy from reintroducing it. Test the existing public site, owner and team logins, enquiries and SEO. Leave the additive `cyber_*` tables in place. Do not drop them or restore all shared D1 data to reverse an application release. Any eventual data disposal or database recovery needs its own approved, backed-up operation.
