# Audience command centre (`/admin`)

A private panel that shows who is on the website, how many people came on each day, which pages are strong and which need work, plus the enquiry inbox.

| Part | File |
|---|---|
| Collecting visits, sign-in, inbox actions | `server/analytics.mjs` |
| Password of the panel | `server/lock.mjs`, `server/admin-seal.mjs`, `tools/seal-admin.mjs` |
| Every report (totals, days, hours, pages, live) | `server/audience.mjs` |
| Tracker on the public pages (reading time, scroll depth, check-ins) | `assets/js/analytics.js` |
| Instagram planner | `server/social.mjs`, `assets/js/admin-social.js`, clock in `server/clock` |
| Trends and the page of the team | `server/trends.mjs`, `assets/js/trends.js`, `src/pages/trends.mjs` |
| Rules for strong and weak pages, and all notification texts | `assets/js/admin-signals.js` |
| Panel, globe, styles | `src/pages/admin.mjs`, `assets/js/admin.js`, `assets/js/admin-globe.js`, `assets/css/admin.css` |
| Dotted world data (only rebuild it if you want another map) | `tools/admin-map.mjs` → `assets/js/admin-map.js` |

## How people are counted

- **Audience** is people, counted once a day. The server turns the network address and browser type into a code with a random key. The key changes every midnight (Philippine time, UTC+8) and the old one is deleted.
- **New and returning** visitors are told apart by one cookie, `__Host-cerevik_seen`. It holds the day of the last visit (Philippine time) and nothing else: no number, no name. It is set once a person has touched a page and leaves 90 days after the last visit. The server writes it into `prior` of the next page view. `returning_since` in `analytics_meta` is the start; earlier days cannot be split. "Different people" are the new ones plus those whose last visit was before the period.
- That cookie is never set in the EEA, the UK, Switzerland and their territories, or without a known country (`ASK_FIRST` in `server/analytics.mjs`), because most of them want a website to ask first and this one does not ask (the UK allows some counting, with conditions). Those visitors are "cannot tell". Only take countries off that list together with a consent question.
- **Visits** are browser sessions with a 30-minute limit. **On the site now** are visitors whose page checked in during the last 80 seconds.
- Detailed events are deleted after 90 days. `analytics_daily` keeps the anonymous daily totals, so "Total audience" stays correct for ever.
- Visits from a browser that is signed in to the panel, and from bots, are not counted. Do Not Track, Global Privacy Control and the opt-out button on the privacy page are respected.

- Only real people count. A page counts once somebody moves, scrolls, taps or types on it (`human` in `analytics_events`). Robots, and every device that has opened the panel, are left out. The view `analytics_people` holds the visits that count; nothing is deleted.
- "How far down" is the share of the page's parts (the direct children of `main`) that came into view, so a long scroll scene counts as one part.

## Enquiries and email

1. `functions/api/forms.js` saves the enquiry and raises a pop-up.
2. Without a mail key, the visitor's browser sends the email through FormSubmit and reports back (`relay`). If FormSubmit is busy, the page tries twice more while it stays open. FormSubmit answers 429 to the shared address of our server, so the server only tries when no report came within three minutes (`retryEnquiries`). On 22 December 2026 it answered 429 to a normal browser too: connect Resend to be independent of it. The thank-you screen of the form also offers WhatsApp with the brief already written.
3. With a Resend key (saved in the panel under Alerts, or as the secret `RESEND_API_KEY`), the server sends every email itself, with the same rows. The Resend account has to be opened with info@cerevik.com. Until cerevik.com is verified at Resend, the emails come from `onboarding@resend.dev`, which reaches only the address of the account.
4. If our server cannot be reached, the browser sends the email alone. If both fail, the page offers WhatsApp and the visitor's email app.
5. Emails that did not go out leave by themselves when the owner opens the panel, from that computer. A late email has a `received` row with the time the client really wrote.

**FormSubmit needs one click for every pair of address and website.** Before that click it sends only its own "Activate FormSubmit" email, without the details of the client. This happened in December 2026, until the owner made the click. Keep the FormSubmit address and `_url` in `assets/js/main.js` and `server/mail.mjs` as they are: a new pair needs a new click. An enquiry that waited for the click is tried again once a later email went out.

The form shows no prices and asks for no budget, because prices differ from country to country (the owner's wish, 24 December 2026). Older enquiries still show theirs. The studio gets every choice in English, also from the Arabic pages (`data-en` and the `value` of the options in `src/pages/contact.mjs`); the visitor sees the Arabic words.

## Files from clients

A client can attach up to 5 files to a brief: PDF, JPG, PNG, WebP, GIF, HEIC, Word, PowerPoint and Excel (docx, pptx, xlsx, without macros), 10 MB each and 25 MB together. Everything is in `server/files.mjs`; the limits stand there in `LIMITS`, and again in `assets/js/lead-form.js` and in the words on the form.

1. The brief is saved first. Its answer holds a ticket, and the browser sends each file with it to `/api/files`. If a file fails, the brief has arrived; the client is asked to send the file on WhatsApp or by email, and the inbox says what is missing.
2. The server decides what a file is from its content, not from its name. It keeps at most 500 MB for all clients together and takes 30 files a day from one address.
3. Files lie in the private bucket (`FILM_BUCKET`, under `enquiries/`) and open only through `/api/admin/file` after the sign-in. Pictures are shown, everything else is downloaded, and nothing can run as a page of the website.
4. They are deleted with their enquiry: 90 days after it came, or 30 days after it went to Trash.

The emails hold only the names and sizes of the files, never the files.

## Alerts

`server/alerts.mjs` decides what is worth a pop-up: enquiries, form problems, a tap on WhatsApp, phone or email, a started form, the first visitor from a target country, and a visitor who stays four minutes. The report goes out after 8:00 Philippine time, every morning or every Monday. `server/push.mjs` encrypts pop-ups (Web Push, no outside account); `sw.js` shows them. On an iPhone the panel must be added to the Home Screen first.

Cloudflare Pages has no clock of its own. `/api/pulse` starts whatever is waiting; visitors, the open panel, the clock Worker (`server/clock`) and the GitHub workflow `pulse.yml` all call it.

## Instagram planner

Write a post, let the AI suggest the hook, description, call to action and hashtags, and plan the day and time (Philippine time).

- **Connection:** goes through [Composio](https://docs.composio.dev/) and its own Instagram app, so no Meta developer account is needed. The owner pastes a Composio key into the panel once: the one of a personal account (`ck_`, page *Sessions & API Key*, spoken to over `connect.composio.dev/mcp`) or of a developer project (`ak_`, REST). A personal key opens every app connected in that Composio account, so treat it like a password. It is kept (`social:composio` in the database). The owner then presses *Connect Instagram*, logs in at Instagram and allows it. Every question to Instagram goes through Composio's proxy (`tools/execute/proxy`), which adds the sign-in and never repeats a request. Neither key nor sign-in reaches a browser. Never put the key in this repository.
- **Clock:** `server/clock` is a small Cloudflare Worker (`cerevik-clock`) that opens `/api/pulse?from=clock` every minute. The GitHub job runs only every few hours in practice, so it is no clock for posts. The panel says when the exact clock is off. A post that is more than three hours late is not sent; it is marked as missed.
- **Never twice:** a post is prepared at Instagram up to five minutes early (a "container") and sent once. When an answer gets lost, the next knock first asks Instagram what became of it.
- **Files** wait in the film bucket under `social/` (at most 1 GB together) at a long random address, and are removed a day after the post is out.
- **AI:** 20 suggestions a day, on the same free amount as the assistant (`server/chat.mjs`). Without the AI, everything works by hand.

## Trends (`/trends`)

Headlines about social media, design and AI creative work, and a form with which the team reports a trend to the owner.

- **Two doors.** The team signs in at `/trends` with its own password. That sign-in has its own cookie and its own table and works for `/api/trends` only; every address under `/api/admin` asks for the sign-in of the panel. The owner sets the password in the panel (Trends, *Page for your team*). Only a salted hash (PBKDF2) is kept in the database. A new password, or *Close the page*, signs everybody out.
- **Trending now:** the public feed of Google Trends for each market (`MARKETS`), asked every hour: search, number of searches, picture and one headline. Only what the feed names now is kept.
- **Pictures:** the preview picture of the feed or of the article (`og:image`). Only its address is kept. `/api/trends/picture` fetches it for a signed-in viewer and passes on nothing but pictures the lists name.
- **Order of the news:** a story that several websites carry comes first and says on how many. *Most talked about this week* counts headlines of the last seven days for each name in `NAMES` (`assets/js/trends.js`).
- **Sources:** `SOURCES` in `server/trends.mjs`. Each allows showing its headlines with its name and a link: TechCrunch and Digital Information World by their RSS terms, the GDELT Project for any use when it is named and linked. GDELT often refuses Cloudflare's shared addresses, so it is an extra: the page is complete without it. Only headline, source and link are kept, for 60 days. Never add a source without reading its terms.
- **Refresh:** each source at most every two hours, started by somebody opening Trends or by `/api/pulse`. No AI is used, so nothing is taken from the free amount of the assistant.
- **Reports** stay until the owner removes them. A new one raises a pop-up. Names are chosen from a list, not proven.

## Strong and weak pages

The panel starts to judge pages once 20 people have visited in the chosen period (`ENOUGH` in `admin-signals.js`).

- **Strong:** the three most visited pages (at least 5% of the audience).
- **Holds attention:** few visitors, but they stay much longer than usual.
- **Needs work:** most visits end there, people stay under 12 seconds, or they stop near the top.
- **Almost unseen / No visitors:** under 1.5% of the audience, or nobody.

Contact, the legal pages and private pages are listed but not judged.

## Settings

The panel always stays behind its password (`server/lock.mjs`). Do not remove it.

This repository is public, so the password is not in it. The website keeps a key of its own in its database, and `server/admin-seal.mjs` holds the password check locked with that key: only the running website can open it. To change the password:

1. Open `https://www.cerevik.com/api/admin/lock` and copy the text (it is a public key, not a secret).
2. Run `node tools/seal-admin.mjs '<that text>'`, type the new password and press Enter.
3. Commit `server/admin-seal.mjs` and publish. The old password stops working and every open session ends.

`/api/admin/lock` answers `"sealed": true` when the password is in force. If the database is ever replaced, the seal no longer fits: the panel then uses the encrypted secret `ADMIN_PASSWORD` in Cloudflare Pages, or stays closed when there is none. Five tries are allowed in 15 minutes and 20 wrong passwords a day from one address.

The database binding is `ANALYTICS_DB` (see `wrangler.jsonc`). New tables and columns are created by the first request after a deployment.
