# Audience command centre (`/admin`)

A private panel that shows who is on the website, how many people came on each day, which pages are strong and which need work, plus the enquiry inbox.

| Part | File |
|---|---|
| Collecting visits, sign-in, inbox actions | `server/analytics.mjs` |
| Limits, spam check, second copy of every message | `server/guard.mjs`, `server/care.mjs` |
| Password of the panel | `server/lock.mjs`, `server/admin-seal.mjs`, `tools/seal-admin.mjs` |
| Every report (totals, days, hours, pages, live, landing pages) | `server/audience.mjs` |
| When Google was on a landing page | `server/crawlers.mjs`, called by `functions/_middleware.js` |
| Tracker on the public pages (reading time, scroll depth, check-ins) | `assets/js/analytics.js` |
| Post planner | `server/social.mjs`, `assets/js/admin-social.js` |
| Assets of Social media | `server/library.mjs`, `assets/js/admin-library.js`, `assets/css/admin-library.css` |
| Ad centre (*Ads*) | `server/campaigns.mjs`, `server/campaigns-data.mjs`, `assets/js/admin-campaigns.js`, `assets/js/admin-centre.js`, and their styles |
| Trends and the page of the team | `server/trends.mjs`, `assets/js/trends.js`, `src/pages/trends.mjs` |
| The page of the sales team | `server/sales.mjs`, `assets/js/sales.js`, `src/pages/sales.mjs` (closed, see `sales-handbook.md`) |
| Working hours of the team | `server/hours.mjs`, `assets/js/admin-hours.js`, `assets/css/admin-hours.css` |
| Sales tasks and Sales report | `server/desk.mjs`, `assets/js/admin-desk.js`, `assets/css/admin-desk.css` |
| The password for deleting there | `server/lock.mjs` (`deleteLock`), `server/delete-seal.mjs`, `tools/seal-admin.mjs` |
| The door both pages share | `server/team-door.mjs` |
| AI agent: one question from the ear to the voice | `server/agent.mjs` |
| AI agent: what it knows, and its search | `server/agent-knowledge.mjs`, `server/agent-pages.mjs`, `server/known.mjs` |
| AI agent: the ElevenLabs account | `server/voice.mjs` |
| AI agent: button, card, page, microphone | `src/pages/agent.mjs`, `assets/js/admin-agent.js`, `assets/js/agent-mic.js`, `assets/css/admin-agent.css` |
| Sales handbook (its own notes: `docs/sales-handbook.md`) | `src/handbook/`, `server/handbook.mjs`, `assets/js/admin-handbook.js`, `assets/css/admin-handbook.css` |
| Rules for strong and weak pages, and all notification texts | `assets/js/admin-signals.js` |
| The pages of the panel, its menu and the front page | `src/pages/admin.mjs` (`SHEETS`, `MENU`), `assets/js/admin-pages.js`, `assets/css/admin-pages.css` |
| Team chat (*Team chat*, live, who is online) | `server/team-chat.mjs`, `assets/js/admin-chat.js`, `assets/css/admin-chat.css` |
| AI videos and AI news, for the Team pages and Trends | `server/ai-feed.mjs`, `assets/js/admin-feed.js`, `assets/css/admin-feed.css` |
| Files of the team, one storage for every part of the panel | `server/team-files.mjs`, `assets/js/team-files.js` |
| Panel, globe, styles | `src/pages/admin.mjs`, `assets/js/admin.js`, `assets/js/admin-globe.js`, `assets/css/admin.css` |
| Dotted world data (only rebuild it if you want another map) | `tools/admin-map.mjs` → `assets/js/admin-map.js` |

## The pages of the panel

One page is one job. Never put a second job on a page, and never show two pages at once (the owner's wish, 25 December 2026).

| Page | Address | Parts |
|---|---|---|
| Home | `/admin#home` | The dashboard of whoever is signed in (picture, own tasks, newest posts of the team), then what to do first, the next steps, five real numbers |
| Team pages | `#team` | The posts of everybody. One page for each member (`#team/connie`). Beside them popular AI videos, AI news and a player |
| AI agent | `#agent` | The talk, its voice (ElevenLabs), what it knows. On every other page it waits behind the green button at the corner, for the whole team. The page itself is for Alvin and the members he gives it to |
| Team chat | `#chat` | One room for every member, with files and videos, and who is online |
| Messages | `#messages` | Inbox, Trash, Save a copy |
| Working hours | `#hours` | Who works now, the report, every log in. Alvin sees everybody, a member only their own |
| Sales handbook | `#handbook` | Services, Become a professional (`/pro`), Messages and emails (`/messages`), Downloads (`/downloads`). The only page with pages inside its parts, such as `#handbook/services/seo/offer` (`data-deep`) |
| Sales tasks | `#tasks` | To do: one card for each colleague, what is now and what comes next. Finished (`/done`), Trash (`/trash`) |
| Sales report | `#report` | Everything open, Pending work (`/work`), Discount requests (`/discount`), Not paid (`/unpaid`), Invoices and quotations (`/papers`), Settled (`/closed`) |
| Social media | `#social` | Write a post, Your posts (`/posts`: calendar and list), Assets (`/assets`: pictures and videos that are kept). Only Alvin and the members he gives it to |
| Trends | `#trends` | Trending now, From your team (`/team`, with the password of the team) |
| Paid ads | `#ads` | Overview, My ads (`/mine`), Boost a post (`/boost`), Email (`/email`), Connect (`/connect`). Only Alvin and the members he gives it to |
| Landing pages | `#landing` | One card for each landing page: its link, requests, people, and when Google was there |
| Analytics | `#analytics` | Visitors (every visitor of one day at the top, then the globe), Day by day (`/days`), Countries (`/countries`), Your pages (`/pages`), Live activity (`/activity`) |
| SEO Intelligence | `#seo` | See [SEO Intelligence](seo-studio.md). Only Alvin and the members he gives it to |
| Settings | `#settings` | Who can open what, Alerts and email (`/alerts`), WhatsApp agent (`/whatsapp`), Sign-ins (`/security`). Only Alvin |

- The addresses from before (`#inbox`, `#campaigns`, `#instagram`, `#alerts`, `#access` …) stand in alerts that were already sent and in `server/`. `BEFORE` in `admin-pages.js` leads them to their new place. Keep it.
- `CEREVIK.pages.open('messages')` opens a page, `mark` writes the address of a room of the ads, and the event `cerevik:page` says that a page was opened. A chart has no width on a closed page, so it is drawn again on that event.
- **Home** shows only what the other scripts report with `CEREVIK.pages.tell`: `todo` (the smallest `rank` comes first) and `now`. Nothing on it is counted or made up there.
- Every page is in the document all the time and only hidden, so words that are half written stay when another page is opened.

## Pages that are closed for members

The owner's wish, 29 and 30 December 2026. `server/rights.mjs`, `allow` in `assets/js/admin-pages.js`, `assets/js/admin-rights.js`.

- **Social media**, **Paid ads**, **SEO Intelligence** and the page **AI agent** (`GIVEN`) are for Alvin, and for the members he switches on, page by page, under *Settings, Who can open what*. Nobody has them at the start. Each of the four pages shows him one line with who can open it. **Settings** and **Partnerships** are for him alone.
- **What stays with Alvin, also when a page is given:** the AI that writes posts (Social media), GitHub (SEO Intelligence), and publishing website texts, GitHub, the keys and the voice (AI agent). There a member prepares a draft and copies it for him. The server refuses the rest (`owner` in `server/analytics.mjs`), the page hides it (`data-boss`).
- **The server decides** with every question, by the member of the sign-in, and answers 403 to everybody else. The menu, Home and the addresses only follow. A switch reaches an open panel within about 15 seconds; when one is taken away, that panel starts again, so nothing of the page stays in it.
- **What goes with Settings:** the list of sign-ins, alerts of a device, the email service, and the WhatsApp agent. A member still answers a WhatsApp chat in Messages (`quiet` and `private` stay open), and signs out with *Sign out*. A device of a member where alerts were on before keeps getting them, until Alvin removes it under *Alerts*.
- **Asking the AI agent** is for the whole team. It gets nothing from a page that whoever asks cannot open (`outside` and `search` in `server/agent-knowledge.mjs`), so a member does not hear it by asking, and it does not lead there.
- A new closed page needs its name in `CLOSED` in both `server/rights.mjs` and `admin-pages.js`, and the check `shut` at its address in `server/analytics.mjs`.
- Older copies of the website at Cloudflare (addresses of their own) do not know this rule.

## Dashboards and pages of the members

The owner's wish, 28 December 2026: each member has a dashboard and a page of their own, like on Facebook, and only signed-in members see it. `server/people.mjs`, `assets/js/admin-people.js`, `assets/css/admin-people.css`.

- **Who it is** comes from the sign-in (`admin_sessions.member`), never from the browser. Everybody writes only on their own page. A post or a comment is deleted by who wrote it, or by the CEO.
- **A profile** has a picture (their own, a drawn avatar, or the photo of the About page), a cover and 200 letters about them. The pictures of the sign-in page stay the photos of the About page, because that page is public.
- **A post** has up to 3,000 letters and up to 6 pictures, or one video. The browser makes pictures smaller first, which also takes away where they were taken.
- **Files** lie in the one private storage of the team (`server/team-files.mjs`), as `post:<id>`, `avatar:<member>:<id>` and `cover:<member>:<id>`. Nothing of it is in this repository.
- **A deleted member** is not shown any more: the names come from the list of the sign-in. What they wrote stays in the database.
- **Places for other parts** on Home: `data-dash-slot="time"` (working hours) and `data-dash-slot="chat"`. An empty one is not shown. `CEREVIK.people.face(name)` gives the picture of a member as it is now, and the event `cerevik:people` says when it changed.
- A new member needs a line in `DOOR` and `TEAM`, and a login (*One new member* under Settings).

## AI videos and AI news beside the Team pages

The owner's wish, 30 December 2026: something to look at about Higgsfield, Seedance and the other AI models, so that the page feels like Facebook. Three boxes: *Popular AI videos* (most views, last 30 days, at most two of one channel), *AI news*, and *Watch*, a player that goes on to the next video by itself. The rule "no news" of Trends does not count here: this page has news on purpose, but only about AI. Trends shows videos from the same collection.

- **Where it comes from** (`SOURCES` in `server/ai-feed.mjs`): the public lists (RSS) of YouTube channels and magazines, without a key. A new channel is one line there. Its number stands in the source of its YouTube page, next to `channel_id`.
- **YouTube's lists fail now and then for hours.** So everything stays in the database (videos 60 days, news 30), a good list is asked again after two hours and a failed one after 20 minutes. `feed_sources.note` says how the last try went, and `/api/pulse` gives the two numbers `feed.videos` and `feed.news`.
- **Refresh:** at most six lists at a time, started by somebody opening Team pages or by `/api/pulse`.
- **The buttons of the models** (`MODELS`) follow the title of a video, or its channel. A button without videos is not shown.
- **Upright short films** and the makers (`maker: true`) are left out here and stand in Trends, except the upright ones of Higgsfield about films or pictures (`feed_items.team`).
- **Safety:** titles are only ever written as text. Pictures of articles pass through our server (`?picture=`), only for saved articles and only when the first bytes are those of a picture. Small pictures of videos come from `i.ytimg.com`, which only `/admin` and `/trends` allow (`_headers`, `functions/_middleware.js` and `imageOrigin` in `src/pages/`, all three). YouTube's player is loaded only after a press on play.
- **The player** stands outside of what `admin-people.js` draws again, so a like or a new post does not stop a video. It stops when another page of the panel is opened.
- **Check:** `node tools/check-ai-feed.mjs`.

## Sales tasks and Sales report

- **Names** come from `TEAM` in `src/site.mjs`; any other name can be typed. Everybody uses the same panel, so a name is chosen, not proven.
- **A task** has a first day. Until then it stands under *Coming next*, and on that day (Philippine time) it moves to *To do now* by itself. A tick asks *Are you sure it is done?* and moves the task to *Finished*, where the CEO checks it and moves it to *Trash*. Both steps can be taken back. Emptying Trash, or deleting one task for good, asks for the password of the CEO every time.
- **Files of a task**: PDF, JPEG, PNG or audio (`soundOf` in `server/desk.mjs` reads the first bytes; a film is refused). They leave together with the task.
- **A report** is one of four kinds (`KINDS`). A change never loses anything: what stood there before is written into the history of the report.
- **Only the CEO deletes**: tasks, reports and documents. The server asks for a second password each time. It is sealed like the one of the panel, never written here. To change it: `node tools/seal-admin.mjs '<text of /api/admin/lock>' delete`, then publish. After eight wrong tries a place waits 15 minutes.
- **Documents** lie in the private bucket under `desk/` and open only after the sign-in: PDF, pictures, Word, Excel, PowerPoint, 10 MB each, 12 for a report, 1 GB together (`LIMITS` in `server/desk.mjs`). Nothing here is removed by time.

## Team chat

One room for everybody who can sign in (the owner's wish, 28 December 2026). The name on a message comes from the sign-in.

- **Live** without a paid service: each open panel keeps one question waiting at the server for up to 24 seconds (`HELD`), which looks every two seconds whether something is new. That is about 150 questions an hour for each open panel. All questions of the website share Cloudflare's free 100,000 a day, so do not make it ask more often.
- **Online** means: the panel is open and the member is signed in. It ends at once with *Sign out*, and about a minute after the panel is closed (`ONLINE`). It is no record of working hours.
- **The menu folds** (the owner's wish, 30 December 2026): Home, Messages, Partnerships, Analytics, AI agent and Settings stand alone, the rest is in Team, Sales and Marketing (`MENU`). One group is open at a time, the one with the page you are on. A closed group shows the sum of the numbers inside it. A new page belongs in a group, so that the menu keeps fitting a laptop without scrolling.
- **New messages** show as a number in the menu, on Home, and as a note on every other page. A device where alerts are on also shows a pop-up while the panel is open in the background. With the panel closed nothing arrives, because devices for pop-ups are not tied to a member.
- **Deleting** is for the CEO alone and for good, files included. The talk then says that a message was deleted. Nothing leaves by time.
- **The AI agent does not read the chat.** Keep it that way: its questions go to an AI model.
- **Files** (`team-files.mjs`) lie in the private bucket under `team/`, 200 MB each, 10 in a message, and open only after the sign-in. They travel in pieces of 8 MB. Before each upload the real size of the whole bucket is measured, films included; above 9 GB (`STORE`) nothing more is taken, so it stays inside Cloudflare's free 10 GB. The first bytes decide what is shown as a picture, video or sound; everything else is only downloaded, and programs are refused. A file that was never sent leaves after a day. Other parts of the panel use the same storage: `CEREVIK.teamFiles.send` in the browser, `mayTie`, `tie`, `filesOf` and `dropOwned` on the server.

## AI agent

Everybody in the team asks, by voice or by typing (the owner's wish, 30 December 2026), and the agent answers out loud, with the voice Alvin has chosen. **The answer is never shown as text** (the owner's wish, 27 December 2026); only a device that has no voice at all shows the words. It is not the assistant of the website: that one talks to visitors and knows only the website, this one talks to the team and knows the panel.

1. **Ear:** the browser records until nobody speaks for a moment (`agent-mic.js`, 16 kHz, at most 40 seconds). Whisper on Cloudflare writes down the words. It gets the names of the team and the clients, so it can spell them.
2. **Knowledge:** `panelNow` writes everything that is saved into short lines, from every page of the panel. Counts and sums are made there, never by the AI. `found` adds passages of the website and the handbook, `about` searches the names and numbers of the question through all messages, tasks and reports, also the finished ones. A new page of the panel needs a line in `PAGES` and `GUIDE` (`server/agent-pages.mjs`; the build checks the addresses) and its data in `panelNow`.
3. **Brain:** the models in `BRAINS` (`server/agent.mjs`), tried in this order. Cloudflare switches models off from time to time; then the next one answers. The answer can hold three signs that are never spoken: `PAGE:` (a button to a page), `OPEN:` (opens the page) and `LOOK:` (search once more, then answer).
4. **Voice:** ElevenLabs speaks sentence by sentence while the rest is still being written. The owner pastes a key, and a voice ID if they want a certain voice, into the box behind the button under *Its voice* (in ElevenLabs: MCP and API, API Keys, Create Key, with Text to Speech: Access and Voices: Read). The same steps stand in `src/pages/agent.mjs`, `server/voice.mjs` (`WHERE`) and `server/agent-pages.mjs`: when ElevenLabs moves its menu, change all three. It is kept in the database (`agent:voice`) and never goes to a browser. Without a key, without credits, or when ElevenLabs says no, the voice of the device speaks, and one line says why.

- **Its face is sound, not the logo** (the owner's wish, 28 December 2026). `paint` in `admin-agent.js` draws the bars: while it speaks, its voice starts in the middle and echoes out to both sides; while it listens, the voice of whoever speaks comes in from both sides; while it thinks, a light wanders over quiet bars. The voice of a device cannot be measured, so there the beginning of every word gives the beat. Nothing runs while the card is closed, and with less movement the bars stand still.
- **It knows who asks** from the sign-in, so "my tasks" are the tasks of that member. What a member may hear is decided by the server (see *Pages that are closed for members*). What is wrong with the ElevenLabs account is told only to Alvin.
- **Ask the agent** remains read-only. **Edit website** uses a separate prompt with the selected public copy, previous draft and the request only. Every member who has the page has a draft of their own, and only Alvin publishes. See [Website editor](website-editor.md).
- **Limits** (`QUESTIONS` in `server/agent.mjs`): 60 questions a day for everybody together, 40 of them for the members, 12 for each member. So 20 always stay for Alvin. 200 recordings, counted in the same way. One question takes about 250 neurons; 10,000 a day are free for the whole website, its assistant included. On Cloudflare's free plan all AI stops when they are gone, until 8:00 Philippine time, and the agent says so. On a paid plan the fullest day costs about 20 US cents. One answer takes about 150 to 300 credits of ElevenLabs.
- **Nothing of a talk is saved.** The browser keeps the last sentences for the next question and forgets them when the panel is closed or after 20 minutes.
- **The microphone** is allowed for `/admin` only (`_headers` and `functions/_middleware.js`, both). The browser still asks the person.
- **Voices leave.** The old standard voices of ElevenLabs end on 31 December 2026. When the chosen voice is gone, the agent takes the next one of the account that speaks (those marked “Yours” first) and says so. ElevenLabs does not say how it will refuse the old ones, so an unknown refusal counts too when the voice is not in the account any more. Until February 2027 the page tells whoever has chosen a standard voice.
- **Privacy page:** it says that an AI reads what is saved in the panel, and that ElevenLabs gets the spoken words. Change it together with this.

## Landing pages

Five pages that ask for one thing, a message: `/ai-video-film`, `/website-design`, `/logo-design`, `/motion-design-video` and `/interactive-screen-design`, each in English and Arabic. They come from `src/pages/landing.mjs` (words, packages, first screen), `assets/css/landing.css` and `assets/js/landing.js`. The prices are the ones of `PRICES` in `src/site.mjs`; motion design stands in `LANDING_PRICES` beside it, because the Pricing page does not show it.

- **Motion design** plays four small films with the visitor's own name in them (`src/pages/landing-motion.mjs`, `landing-motion.css`, `landing-motion.js`). They are letters and shapes, no video files. Colours of the films start with `--m-`, so the form stays CEREVIK green.
- **Interactive screens** has a kiosk that works (`src/pages/landing-screen.mjs`, `landing-screen.css`, `landing-screen.js`). The app is a flat 300 × 600 page laid on the glass of the photo; the four corners of the glass are numbers in `landing-screen.js` and belong to `assets/img/landing/kiosk.webp`. A new photo needs new corners.

- **Hidden, but open to Google** (the owner's wish, 27 December 2026). No menu, no page, not the search and not the assistant leads to them. They are in the sitemap, and nothing forbids search engines to show them. Never link to them from the website.
- **Requests** go the way of every other brief. The form writes `Landing page: …` into `source`; the panel counts the messages by it, and the inbox shows it as *Found CEREVIK through*. The name is `panel` in `src/pages/landing.mjs`. If it changes, older requests are no longer counted for the page.
- **Google was here**: the server notes the time when Googlebot opens one of these pages, English or Arabic, in the table `crawls`. It counts only from Google's own network (AS15169), because anybody can call themselves Googlebot. It says that Google read the page, not that Google shows it.
- **The pictures** in the panel are photos of the real pages: `assets/img/landing/shot-<id>.webp` (window of 1440 × 900, saved at 960 × 600) and `shot-<id>-phone.webp` (390 × 844, saved at 260 × 563). Take them again when a first screen changes.
- **A new page**: one more entry in the list of `src/pages/landing.mjs`, its words in `src/locales/ar.mjs`, title and description in `src/seo.mjs`, two photos, and the numbers in `tools/check-locales.mjs`, `tools/check-landing-conversion.mjs` and `tools/check-google-tag.mjs`. The panel, the counting and the sitemap follow by themselves.

## The seven pages with a tailored quote

- **Files**: `src/pages/campaigns/`, one file for each page, `parts.mjs` for what they share. Styles `campaign.css` and `campaign-<id>.css`, scripts `campaign.js` and `campaign-<id>.js`. The Arabic is in `src/locales/ar-campaigns.mjs`; the build puts only what the scripts say into `assets/js/arabic-campaign.js`.
- **Pictures**: the buildings, bottles and other objects are our own 3D scenes, no client work. The food photos come from the portfolio.
- **Extra questions** of a form travel as `brief` and are saved only when their name stands in `server/brief.mjs`. The inbox, the email and the file with all messages show each as its own row.
- **Partnerships**: applications from `/business-partnership` have their own sheet in the panel, open only to Alvin (`server/rights.mjs`, `server/partners.mjs`). Other members do not see them in Messages, Trash or the file either.
- **Check**: `node tools/check-campaigns.mjs`.

## How people are counted

- **Audience** is people, counted once a day. The server turns the network address and browser type into a code with a random key. The key changes every midnight (Philippine time, UTC+8) and the old one is deleted.
- **New and returning** visitors are told apart by one cookie, `__Host-cerevik_seen`. It holds the day of the last visit (Philippine time) and nothing else: no number, no name. It is set only after **Accept** on the cookie question, and leaves 90 days after the last visit. The server writes it into `prior` of the next page view. `returning_since` in `analytics_meta` is the start; earlier days cannot be split. "Different people" are the new ones plus those whose last visit was before the period.
- **The cookie question** (`assets/js/cookies.js`, `assets/css/cookies.css`, markup `cookies()` in `src/layout.mjs`). The answer is kept in `localStorage` as `cerevik-cookies` (`yes 2026-12-25`), for a year. Every message to `/api/collect` says `agreed: 1` or `0`.
  - *Accept*: Google's tag loads, the tab keeps a visit number, the server sets `__Host-cerevik_seen`.
  - *Not answered yet*: no Google, nothing kept in the browser. The page is still counted; the server joins the pages of the last half hour by the code of the day (`visitOf`). New or returning is "cannot tell".
  - *Decline*: no Google, `_ga` cookies and `__Host-cerevik_seen` are removed, and nothing more is sent to `/api/collect`. Messages through the forms arrive as always.
  - Do Not Track and Global Privacy Control count as a no, and the question does not appear.
  - On the home page the card waits for the opening: 7.6 s after the light is touched, or once the scroll scene is over, or after 12 s without a touch. On a small screen the landed name fills the place, so there the card comes when the visitor moves on. It only reads the classes and the label of the hero; `studio.js` knows nothing of it.
- **Visits** are browser sessions with a 30-minute limit. **On the site now** are visitors whose page checked in during the last 80 seconds.
- **The visitors of one day** stand at the top of Analytics, one line each, the newest first: country, time, pages in order with the seconds on each, the page where they left (or "Still here"), and whether they opened the AI agent or the WhatsApp window. `visitors` in `server/audience.mjs` makes the list, `/api/admin/visitors?date=…&most=…` sends it (25 lines, at most 300). A line is one person of one day, exactly as in the totals, so the lines add up to the number above them. The code of the person never leaves the server. `node tools/check-visitors.mjs` checks this.
- **The chat windows:** opening one sends `widget_open` with `assistant` or `whatsapp` (`assets/js/analytics.js` listens to `cerevik:corner`). Nothing that is written there is recorded. A tap that leads on to WhatsApp stays `contact_click`. `widgets_since` in `analytics_meta` is the start; the days before show "–" instead of "No".
- Detailed events are deleted after 90 days. `analytics_daily` keeps the anonymous daily totals, so "Total audience" stays correct for ever.
- Visits from a browser that is signed in to the panel, and from bots, are not counted. Do Not Track, Global Privacy Control and a Decline are respected.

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

**Nothing gets lost** (`server/care.mjs`)

- Every message has a second copy in the private bucket (`FILM_BUCKET`, under `enquiry-copies/<day>/`). It leaves together with its message: after 90 days, or after 30 days in Trash. If the database is down or its free writes are used up, the copy alone holds the message and the form still says that it arrived. Once an hour the website looks for copies that the inbox does not have, puts them back and raises the pop-up; once a day it compares everything.
- *Save a copy* in the inbox (`/api/admin/backup`, only after the sign-in) gives one table with every message, Trash included. A week before messages leave that were never saved this way, a pop-up says so. Attached files are not in it, and they have no second copy.
- Both copies are in the same Cloudflare account. Only the saved table helps if that account is lost.

- *Delete forever* and *Empty trash* (`removeForever` in `server/care.mjs`) work only on messages that already lie in Trash, and only after the sign-in. They remove the second copy first, because the hourly check would bring the message back from it, then the files, the pop-up with its first words, and the message. *Empty trash* takes only what lay there when the list was read. The email that was sent, and a table saved on the owner's computer, stay.

**Spam** (`server/guard.mjs`): one place may send 5 messages in ten minutes and 20 a day. A message with the hidden field filled in, with code of links or more than 4 links, or one after the first 100 of a day, is kept and marked *Looks like spam* (`held`), at the end of the list, with one quiet pop-up a day and without an email. *Not spam, email it to me* sends it on.

## Files from clients

A client can attach up to 5 files to a brief: PDF, JPG, PNG, WebP, GIF, HEIC, Word, PowerPoint and Excel (docx, pptx, xlsx, without macros), 10 MB each and 25 MB together. Everything is in `server/files.mjs`; the limits stand there in `LIMITS`, and again in `assets/js/lead-form.js` and in the words on the form.

1. The brief is saved first. Its answer holds a ticket, and the browser sends each file with it to `/api/files`. If a file fails, the brief has arrived; the client is asked to send the file on WhatsApp or by email, and the inbox says what is missing.
2. The server decides what a file is from its content, not from its name. It keeps at most 500 MB for all clients together and takes 30 files a day from one address.
3. Files lie in the private bucket (`FILM_BUCKET`, under `enquiries/`) and open only through `/api/admin/file` after the sign-in. Pictures are shown, everything else is downloaded, and nothing can run as a page of the website.
4. They are deleted with their enquiry: 90 days after it came, or 30 days after it went to Trash.

The emails hold only the names and sizes of the files, never the files.

## Alerts

`server/alerts.mjs` decides what is worth a pop-up: enquiries, form problems, a tap on WhatsApp, phone or email, a started form, the first visitor from a target country, and a visitor who stays four minutes. The report goes out after 8:00 Philippine time, every morning or every Monday. `server/push.mjs` encrypts pop-ups (Web Push, no outside account); `sw.js` shows them. On an iPhone the panel must be added to the Home Screen first.

Cloudflare Pages has no clock of its own. `/api/pulse` starts whatever is waiting; visitors, the open panel and the GitHub workflow `pulse.yml` all call it.

## Post planner

Write a post, let the AI suggest the hook, description, call to action and hashtags, tick where it goes, and plan the day and time (Philippine time).

- **Where it goes:** the panel reads the channels from Buffer (`refresh`, at most every two minutes), so one that is connected there later appears by itself. Instagram is ticked for a new post; every other place is ticked by hand. `NETS` holds what each network takes (length of the text, pictures or video, number of files), in `server/social.mjs` and, for the preview, in `assets/js/admin-social.js`. Facebook groups and personal Instagram accounts cannot be used.
- **Types:** post, reel and story for Instagram and Facebook. A story goes out without words: text, links, music and stickers cannot be sent through Buffer automatically.
- **Shapes:** pictures are cut in the browser, never stretched, and the cut can be moved. The whole picture is stored too, so the cut can still be moved in a saved post. Videos are not cut; the panel says when their shape or length does not suit the type.
- **Cover of a video** (the owner's wish, 30 December 2026): under a post with one video, for every place but stories. *Choose a frame* has a filmstrip and steps of one frame; a new video starts with its first frame, or one second in when that frame is black. *Upload a picture* cuts a picture to the shape of the video, and it can be moved and zoomed. The square marks what the profile shows (3:4) and can be dragged, with a finger, the mouse or the arrow keys. The cover also shows in the preview, in *Your Instagram*, in the calendar and in the list.
- **How the cover gets there:** Buffer takes only a moment of the video (`metadata.thumbnailOffset`, in milliseconds) and refuses a picture of its own (`VideoAssetInput.thumbnailUrl` on [developers.buffer.com](https://developers.buffer.com/reference.html)). So an uploaded picture, or a frame other than the first, takes the place of the first two frames or so (0.06 seconds) of the video, made in the browser when the post is planned (`src/cover-film.mjs`, H.264, at least as many bits as before, the sound and the length as they were), and moment 0 is the cover. This video goes to every place (`filmed`, `sends` in `server/social.mjs`). Facebook and LinkedIn take no cover through Buffer ([Buffer's page](https://support.buffer.com/articles/sharing-videos-through-buffer-LOe2p2rnAI)) and choose their own, so the panel says that another frame may show there. Until 31 December 2026 the cover stood in the last 0.2 seconds: all three Instagram posts made that way showed a wrong cover, while the posts with the cover on the first frame showed it. Before the video is sent, the panel opens it and compares its first frame and its length (`proven`). A browser that cannot write video, or gets it wrong, sends nothing and says so. Stories have none, and posts with several files keep the first frame. When Buffer names another moment than ours, the panel says so.
- **The square** (the owner's wish, 30 December 2026): Instagram always shows the middle of a cover on the profile and lets no other program say anything else. So when the square is dragged, the whole cover is moved until the square stands in its middle (`shift`), and the empty edge is filled with the turned-over picture, soon soft (`extend`). This works for a frame too: then the frame goes into the video like an uploaded picture (`still`, a `cover` without `pic`). The first frame with the square in the middle needs nothing, and the video stays as it is. `sx` and `sy` in `cover` keep the place of the square.
- **Its writer:** `assets/js/cover-film.min.js` holds [Mediabunny](https://mediabunny.dev) (Mozilla Public License 2.0) and loads only when a cover is put in. After a change run `npm i --no-save esbuild jsdom html-rewriter-wasm mediabunny@1.66.8 && node tools/make-cover-film.mjs`, then build. It needs a browser that can write video: Chrome, Edge, Safari 16.4 or newer. `node tools/check-cover.mjs` checks what Buffer is told.
- **Each place on its own:** `container` keeps the state, number and link for each channel. When one place refuses, the others stay planned. What is already out in one place is never changed or sent again.

- **Your Instagram** (the owner's wish, 29 and 30 December 2026) stands beside the preview on *Write a post*: dark, three in a row, 3:4, the newest first, in a box that scrolls. *Live now* holds what is online, up to the 50 newest. *Planned* also holds what waits, with its day, and the post in the form at the place it will take. A press opens a post in a player over the panel (`show` in `assets/js/admin-social.js`), with its words, Previous, Next and *Open on Instagram*. Until 30 December *Live now* was Instagram's own window; that one is always white, holds six posts and cannot be changed.
- **What it shows:** `wall` in `server/social.mjs` asks Buffer once for the last 50 posts, also those made in Instagram itself, and keeps the answer for 3 hours (*Read Instagram again*, or a post that has just gone out: 2 minutes). Left out: stories, drafts, reminders nobody posted, and what stands in `OFF` in `server/blog-feed.mjs`. Buffer does not say which posts are pinned or were deleted in Instagram: a deleted one stays until its address is put into `OFF`. The number of followers is not known here.
- **Its files:** the copy the Blog keeps (`copies` in `server/blog-feed.mjs`) comes first. Without one, pictures and videos come through this website (`smallPicture`, `wallFilm`), from the storage of Buffer and Instagram only, and are not stored. For some reels Buffer gives no video. Those play in Instagram's own player, inside the same window, so the panel alone may show it (`frame-src` in `_headers`, `functions/_middleware.js` and `frameOrigin` of the page). `node tools/check-instagram-wall.mjs` checks all of this without a live key.
- **Buffer:** posts go out through the owner's [Buffer](https://developers.buffer.com/) account, which holds the planned ones and sends them on the minute. No Meta developer account and no clock of our own. The owner makes a personal key in Buffer (profile picture, API, New Key, every permission ticked, one year at most) and pastes it into the panel once. It is kept in the database (`social:account`) and never sent to a browser. Never put it in this repository.
- **Free plan:** 10 waiting posts for each channel, and 1,000 questions in 30 days for each channel. So `socialDue` asks only when a post is due, or the open panel wants news (at most every 45 minutes).
- **Changes:** a new text, time or file, a removal and "back to draft" are made in Buffer first and written here only when Buffer agreed. What the owner changes in Buffer itself (a moved time, a deleted post) comes back here too.
- **By itself, or said so:** every post is made as `automatic` with its own time. Buffer can still turn one into a phone reminder or a draft without an error, so every planned post is read back from Buffer before the panel calls it planned (there, automatic, at the chosen time: `sure`), and its answer is checked (`held`), set right once, and otherwise shown in the list with *Repair*, which never posts early and never makes a second post. Pictures for Instagram are cut to the exact range (0.8 to 1.91): 0.7998 already becomes a reminder.
- **Never twice:** a post is marked before Buffer hears of it. When the answer gets lost, the planner looks for it in Buffer and never sends it again by itself.
- **Files** wait in the film bucket under `social/` (at most 1 GB together) at a long random address, are copied to Buffer when the post is planned, and are removed a day after the post is out.
- **Assets** (the owner's wish, 1 January 2027): a place that keeps his pictures and videos, up to 200 MB each, to use them in posts again. `server/library.mjs`. The files lie in the storage of the team (`team/<id>`, owner `library:<id>`), not under `social/`, so the daily clean-up of posts never touches them. *Use in a post*, or *Choose from your Assets* under *Write a post*, hands the planner a copy (`stored` in `admin-social.js`), which goes the same way as a file from the device, cover and checks included; the stored file stays. A post takes MP4 or MOV up to 95 MB, and the panel says so on files that are larger.
- **Sorted** (his wish, same day): in *Assets* and in *Choose from your Assets*, pictures and videos never mix, and each size (9:16, 4:5, 1:1, 16:9, then any other) has a group of its own (`wall` in `admin-library.js`), by the measured size of the file.
- **Trash in Assets** (his wish the same day): the bin on a file moves it to *Trash*, without a question, because *Undo* and *Put back* bring it back. As in Messages it leaves by itself after 30 days (`libraryCare`, once a day and whenever Assets is opened). *Delete forever* and *Empty trash* ask first. A file in Trash is not offered under *Choose from your Assets*, still counts in the space that is used, and posts made with it stay.
- **Who and how much:** the same right as the page, also for each file (`hand` in `server/team-files.mjs`), and nothing goes on the website by itself. Alvin may delete every file, a member only their own. The library stops at `STORE`, less the part of the 1 GB for planned posts that is still free (`roomFor`), so a full library never stops a post. `node tools/check-library.mjs` checks all of this.
- **AI (`server/words.mjs`), two steps that never mix.** *Watch:* as soon as a file is added, the AI gets up to twelve moments from the whole length of a video (the clearest of each stretch, chosen in the browser), reads the words on the screen in their order, and the voice is written down by Whisper (first 90 seconds). It gives back a brief: what the post is for, its message, who it is for, what they get. *Write:* a second question gets only that brief and the facts of the service (`OFFERS`), never a word about how the post looks, and writes hook, description and call to action in the voice of the owner's own captions (`VOICE`). Hashtags are chosen by code from the service and the markets.
- **What is refused:** `flaws` reads every text before it is shown. Colours, lines, shapes, circuits, textures, backgrounds, shots, frames, the logo, objects that are only decoration, worn-out phrases, numbers and claims nobody gave: the AI writes again, three times at most, then the safe text of the service is used. It covers English, Taglish and Arabic. A new kind of slip belongs in `LOOK`.
- **SEO** (added 30 December 2026): a post about SEO got words about social media, because `OFFERS` did not know the service. It now has its own facts from `services/seo`, and `PLACE` refuses every promise of a place on Google, as our own SEO page does. When the AI names SEO in the purpose but picks another service, the purpose counts (`searched`). A new service on the website needs an entry in `OFFERS`; `node tools/check-writer.mjs` stops when one is missing.
- **The line "What is this post about?"** says the purpose. When the owner corrects it, his line wins over everything the AI understood. All writing buttons are locked until the look is finished; when the purpose stays unclear, the panel asks for one line and unlocks on the answer.
- **Contacts** (`CONTACT`, checked against `src/site.mjs` by the build) stand above the hashtags of every new post; a switch leaves them out (`contact` in `social_posts`).
- **Amount:** 25 looks and 30 suggestions a day, on the same free amount as the assistant (`server/chat.mjs`). Words typed by hand are never replaced without asking, and Undo brings the old ones back. Without the AI, everything works by hand.

## Ads (the ad centre)

Date boxes: a browser reports `0002-12-05` after the first figure of a year, so a date counts only once its year starts with 20, and the box is never drawn again while it is being typed in. The budget is a plan; paying always happens in the owner's account at the platform.

One place for the paid ads of Cerevik, and only of Cerevik: Google Search, YouTube and partner sites, Instagram and Facebook, LinkedIn, TikTok, and email. Files, addresses and class names say *campaigns*, *camp* or *centre*, because ad blockers hide anything called "ads".

| Room | What it does | Where |
|---|---|---|
| Overview | One line to each place with its ads, the planned budget, what to do next, results | `home` in `admin-centre.js` |
| My ads | Every ad, by place and state, and the maker with its live previews and its check | `admin-campaigns.js` |
| Boost a post | Posts that are already out, with Buffer's numbers. "Boost" in the post planner leads here too | `boost`, `postsOut` in `server/social.mjs` |
| Email | Emails and the people who agreed to get them | `email`, `people` in `server/campaigns.mjs` |
| Connect | What each platform needs, and whose step it is | `LINKS` |

- **Nothing is connected.** Nothing here publishes, sends or pays, and no button may pretend it does. *Running* and the ticks on the connect page are only notes of the owner.
- **Real numbers only.** An empty field says what is missing. Budgets of different currencies stand beside each other, they are never converted.
- **Out:** a Google search ad leaves as a CSV for Google Ads Editor (`csv`), with every campaign paused. Google's question about political ads is left to the owner. The import was not tried in a real account. All others leave as a list to copy (`paper`).
- **The check** (`RULES` and `check`) names the policy page behind each point (`PAGE`, `src`). It also opens the page of the ad and reads it like a reviewer: crypto words, and ForgeCrypto in the menu. Read those pages again before you change a rule. LinkedIn's policy page and help centre refuse automatic reading, so its lengths come from its ads guide and the check says so. The page never suggests a way round a restriction of Meta.
- **Films and pictures** are listed in `MEDIA`. Only the studio's own work without flags or other brands belongs there; the NEXO TV films do not.
- **Words from the AI** (`wordsFor`, `letterFor`) share the 30 free ideas a day with the post planner. Every line passes `flaws` and the length limit, and the ready words of the service (`SERVICES`) fill the gaps.
- **Boost:** the words belong to the post, so they are checked but never changed here. The list is kept for six hours, because Buffer's free plan allows few questions. Its pictures come through `?pic=`, only from Buffer's own addresses.
- **The email list** (`campaign_people`) takes nobody without a day and a way of saying yes. Briefs, bought lists and found addresses do not count. Signups of the newsletter form count, and are read from the inbox each time instead of copied, because the privacy page promises 90 days. Somebody who says no stays as `out` and cannot be added again.
- **Email cannot be sent yet.** It needs a Resend account and a verified domain, new privacy words the owner approves, a mail that asks each new person to confirm, and a real unsubscribe page (one press, with the `List-Unsubscribe` headers). Every preview already carries the unsubscribe line, the contacts and the postal address, and they cannot be taken out.
- **Direct lines:** since 9 September 2026 Google needs no developer token any more, only a Google Cloud project with Explorer access. The other platforms are described in `LINKS`, read on 25 December 2026.
- **The first campaign** comes from the plan of 25 December 2026, once (`campaigns:first`). Its budget is open on purpose.
- **Visits and leads for each ad are switched off** (`adSource` in `src/site.mjs`). The link of an ad already ends in its code (`?ad=`). Switching it on loads `assets/js/ad-source.js` on the public pages, keeps the code with a brief (`payload.ad`), and changes the cookie question and the privacy notice in English and Arabic. Do that only after the owner has approved those words. After Accept the tab keeps the code; without an answer it only travels in the links; after Decline it is not used.

## Trends (`/trends`)

The AI videos people watch most now, with pictures and a player, and a form with which the team reports a trend to the owner. Only what people make with AI models: no news, no talk, no other subject. The owner decided this on 30 December 2026; before that the page listed names of general trends from Bluesky and Mastodon.

- **Two doors.** The team signs in at `/trends` with its own password. That sign-in has its own cookie and its own table and works for `/api/trends` only; every address under `/api/admin` asks for the sign-in of the panel. The owner sets the password in the panel (Trends, *Page for your team*). Only a salted hash (PBKDF2) is kept in the database. A new password, or *Close the page*, signs everybody out.
- **Where the videos come from:** the public lists (RSS) of YouTube channels, collected together with the Team pages (`SOURCES` in `server/ai-feed.mjs`). Makers have `maker: true` and stand in Trends only. Each says on its own channel or below its videos that it works with AI; check that before adding one, because much that looks like AI is handmade. `kind` says what its videos are when the title does not; `kind: 'how'` is a channel of tutorials.
- **The order** is views a day since the video came out (`trending` in `server/trends.mjs`), last 30 days. Without a choice the page shows at most three of one channel. Ads have few views, so they are found with the button *Ads and products*.
- **Parts of the page:** a row of models (a press shows only their videos), the videos, *Short and upright* for Reels and TikTok, *How they are made*, and links to AI videos on TikTok, Instagram, Reddit and X. Those four have no open list, and their terms forbid reading their pages with a program.
- **No news:** `judge` takes out news, talks, sales, voices and chatbots that write code (`TALK`, `CHATBOT`), and names the kind of the rest from its title. Titles of the model makers that say nothing are sorted by the AI service (`env.AI`), each one once, at most twelve questions a day; the answer stands in `feed_items.subject`. Until then a video is shown without a kind. When news still gets through, add its word to `TALK`.
- **The model** of a video comes from its title, or from what the maker writes below it ("generated using Kling"), never from a mere link (`toldModels`).
- **Why not Bluesky or Mastodon:** looked at on 30 December 2026. Their feeds of AI videos are mostly pornography, and the rest is advertising with no likes.
- **Pictures** come from `i.ytimg.com`, which only `/admin` and `/trends` allow (`_headers`, `functions/_middleware.js` and `imageOrigin` of both pages). The player of YouTube is loaded only after a press on a picture. A report with a YouTube link shows its picture too.
- **What is kept:** title, address, day, views, and the names of the models, for 60 days. The tables `trend_social`, `trend_sources`, `trend_news`, `trend_searches`, `trend_pictures` and `trend_summaries` from before are no longer read or filled.
- **Refresh:** six lists at a time, each at most every two hours, started by somebody opening Trends or Team pages or by `/api/pulse`. `node tools/check-visitors.mjs` and `node tools/check-ai-feed.mjs` check this without asking YouTube.
- **Reports** stay until the owner removes them. A new one raises a pop-up. Names are chosen from a list, not proven.

## Audience by country

`places` in the summary (`placesOf` in `server/audience.mjs`), shown by `renderPlacesTable` in `assets/js/admin.js` under *Audience*. For each country: visitors, visits that went on to Contact, leads, and the page opened most after Home and Contact.

- Visitors carry the country that Cloudflare names (`analytics_events.country`), since the first day of the counter.
- A brief keeps the country it was sent from in `enquiries.country`, and the second copy holds it too. `lead_country_since` in `analytics_meta` is the start. Earlier leads have no country, and the panel says so; they are never guessed from a phone number or joined to a visit. Newsletter signups keep none. The privacy page names this.
- The network address is never kept with it.

## Strong and weak pages

The panel starts to judge pages once 20 people have visited in the chosen period (`ENOUGH` in `admin-signals.js`).

- **Strong:** the three most visited pages (at least 5% of the audience).
- **Holds attention:** few visitors, but they stay much longer than usual.
- **Needs work:** most visits end there, people stay under 12 seconds, or they stop near the top.
- **Almost unseen / No visitors:** under 1.5% of the audience, or nobody.

Contact, the legal pages and private pages are listed but not judged.

## Working hours

The owner's wish, 28 December 2026: when each member logs in and out, how long they work, and on what device. `server/hours.mjs` holds the rules.

- **Two tables of its own:** `work_visits` (one sign-in: member, log in, device, how it ended) and `work_spans` (the time the panel was open in it). They are kept for 400 days.
- **The clock** runs while the panel is open, also behind another window: a beat every minute. Without a beat for 5 minutes the time ends at the last one. When the page comes back, the member is asked whether they worked in between; a yes counts and is marked as added by the member.
- **Counted once:** two devices at the same time, or two pages. A visit belongs to the day of its log in (Philippine time), so a night shift stays in one piece.
- **After 8 hours** the sign-in ends and the clock with it. The next sign-in asks about the time in between.
- **Who sees what:** the server sends Alvin everybody and a member only their own rows, also in the download. Alvin has no clock.
- **Device:** Mobile, Tablet or Computer. A browser does not tell a laptop from a desktop.
- `[data-hours]` (the report) and `[data-hours-clock]` (the timer) may stand on any page of the panel.
- The time shows that the panel was open, not what somebody did.

## Settings

The panel always stays behind its sign-in (`server/lock.mjs`). Do not remove it.

**Everybody signs in with their own user and password** (the owner's wish, 28 December 2026). `/admin` opens with a picture of each member (`DOOR` in `src/pages/admin.mjs`). Alvin types only a password, the others a user and a password. Home and the own page differ for each member; Social media, Paid ads and Settings are closed for members (see above); the other pages are the same for everybody. *Settings, Sign-ins* shows who it was. *Sign out on every device* signs out the devices of that person, and everybody when Alvin presses it.

**Team credentials**, below the pictures, is the list of all users and passwords. Only Alvin's password opens it, each time again (`/api/admin/credentials`), and it is checked on the server. The list is locked twice: with the key of the website and with that password.

**The first box** (the owner's wish, 29 December 2026). The button with the three dots, and *Admin* in the footer, first ask for one password that the whole team shares (`adminWindow` in `src/layout.mjs`). The right one gives the browser a pass for 8 hours (`givePass`), and a picture on `/admin` then leads straight to the login of that member. Who opens `/admin` without a pass gets the same box there. The server refuses every sign-in without a pass. It is sealed in `server/door-seal.mjs`; to change it: `node tools/seal-admin.mjs '<text of /api/admin/lock>' door`, then publish.

**The code of the phone** (the owner's wish, 28 December 2026, `server/phone-code.mjs`). **Switched off since 29 December 2026: the owner found it annoying.** `AT_SIGN_IN` and `AT_LIST` bring it back. When it is on, the CEO's password is followed by a code from an authenticator app. A code works once, wrong codes are counted, and three on one day raise a pop-up. The first phone is connected right after the password: the page shows the QR code, and the first six numbers finish it. It gives 8 backup codes. From then on the password alone cannot connect another phone. When the phone and the backup codes are lost: `node tools/seal-admin.mjs '<text of /api/admin/lock>' setup`, publish `server/setup-seal.mjs`, and give the printed code to the CEO only. He types it in place of the six numbers and gets a new QR code. It works once, for 7 days.

**Older copies of the website.** Cloudflare keeps each one open under its own address, with the same database, and those from before do not ask for the code. Or they still know a member who was deleted. That is why the website changes its key (`lock:key3` now) and removes the older ones. `"onlyThisKey": true` in `/api/admin/lock` says that they are gone and no older copy opens the panel.

**Deleting a member** (`/api/admin/member`). In the open list the CEO presses *Delete* and types his password again. The login, the password and the open sessions are gone, and the picture leaves the sign-in page. The website and its About page do not change. The members live in the database (`lock:members`); each `admin-seal.mjs` is taken in once (`renew`), so a new seal replaces the whole team: leave deleted members out of `list.json`.

**One new member** (30 December 2026). `node tools/seal-admin.mjs '<text of /api/admin/lock>' join < one.json` writes `server/join-seal.mjs`. After publishing, the website adds this member to the others once (`join` in `server/lock.mjs`): nobody else needs a new password, and nobody is signed out. The member also needs a line in `TEAM` (`src/site.mjs`) and `DOOR` (`src/pages/admin.mjs`), and a photo. The next new member simply replaces the file. A seal of the whole team replaces everybody, so whoever joined this way must then be in `list.json` too.

This repository is public, so no user and no password is in it. The website keeps a key of its own in its database, and `server/admin-seal.mjs` holds the checks and the list locked with that key: only the running website can open it. To change a password:

1. Open `https://www.cerevik.com/api/admin/lock` and copy the text (it is a public key, not a secret).
2. Run `node tools/seal-admin.mjs '<that text>' team < list.json` with the whole team (the form stands in the tool). Keep `list.json` outside this folder and delete it afterwards.
3. Commit `server/admin-seal.mjs` and publish. The old passwords stop working and every open session ends.

`/api/admin/lock` answers `"sealed": true` when the passwords are in force. If the database is ever replaced, the seal no longer fits: the panel then uses the encrypted secret `ADMIN_PASSWORD` in Cloudflare Pages, or stays closed when there is none. From one address, five tries in 15 minutes are allowed for each user, and 40 wrong passwords a day for all together.

Five wrong passwords from one place, or 15, 60 and 250 on one day from everywhere, raise a pop-up (`guessingAlert`, also for the Trends page). A sign-in from a country the panel was not opened from in the last 90 days raises one too.

The database binding is `ANALYTICS_DB` (see `wrangler.jsonc`). New tables and columns are created by the first request after a deployment.
