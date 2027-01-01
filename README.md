# CEREVIK — Intelligent Brand Experiences

**Live website: [www.cerevik.com](https://www.cerevik.com/)**

The website for **CEREVIK**, an AI advertising specialist media studio (AI film, graphic design, websites and digital platforms).

It is a fast static site in plain HTML, CSS and JavaScript, with no framework and no runtime dependencies. The pages run on any host. The visitor statistics, the admin panel and the lead form need Cloudflare Pages Functions with a D1 database (see `/functions`). Google Analytics loads through Google Tag Manager, only after a visitor accepts the cookie question.

---

## What's inside

| Area | Highlights |
|---|---|
| **Landing page** | A logo-only opening and reversible scroll animation. The three petals form a knot, waves and the CEREVIK wordmark. They then take on shapes tied to each section and reassemble at the footer. The page also includes scroll-lit statement text, a wall of sixteen services that open under the pointer, a showreel that grows as you scroll, a sideways-scrolling process section, draggable work and website carousels, a before/after slider and a quick project-brief form |
| **Mega navigation** | **Services**, **Digital Platform** and **Client Websites** mega menus, plus an About dropdown. A full mobile drawer with accordions and a scroll progress bar |
| **Separate pages** | Services overview plus 14 service pages, Logo Branding, Interactive Screens, Digital Platform overview plus 4 platform pages, Client Websites (filterable), Work (filterable), Where we work, About, Contact, Privacy, Terms and 404. Every page also exists in Arabic under `/ar`, right to left, with its own text |
| **Interactive service pages** | Each service opens with a scene in which the visitor does the work of that craft, followed by a scroll scene that tells the four process steps. See *Interactive service pages* below |
| **Admin panel** | `admin.html`: audience by hour and by day, visitors on the site now, strongest and weakest pages, notifications, leads and access log |
| **Lead form** | A small dark card on the Start a project page: contact details, one list of services, file attachments and live validation, without prices, spam protection (a hidden honeypot field, a time-trap and a rate limit) and a reference number on the thank-you screen. Without an endpoint it falls back to the visitor's email app, so no lead is lost |
| **AI assistant widget** | A chat in the corner that answers in the visitor's own language. An AI on Cloudflare (Workers AI, `server/chat.mjs`) writes the answers from the texts of this website only (`server/facts.mjs`, written by the build from `src/facts.mjs` and the pages). Nothing is stored. Each visitor and each day have a limit, so it stays inside Cloudflare's free amount. The buttons, and everything when the AI is off or used up, get the ready-made replies in `assets/js/assistant-chat.js`. The team is the list `TEAM` in `src/site.mjs`; `assistantAI: false` there switches the AI off |
| **Search** | A search in the middle of the top bar (a button in the navigation on small screens, `/` on a keyboard). It covers every public page in English and Arabic: titles, texts, films, client work, website designs, photographs, questions, the team and contact details. **Nothing is entered by hand:** `src/search.mjs` reads the finished pages and `tools/build.mjs` writes `search/en.json` and `search/ar.json` with every build. The build stops when a public page or a film is missing, or when a private address gets in. The browser searches the list itself (`assets/js/search.js` opens the window, `assets/js/search-panel.js` finds; close words are the `SAME` list there), so nothing a visitor types is sent or stored. The films and work in the list also go to the assistant |
| **WhatsApp widget** | A button above the assistant on every page. The panel offers ready messages, an editable message and both numbers with their flags; the message travels inside the `wa.me` link and nothing is stored. Numbers come from `SITE.phones`, messages from `WA_IDEAS` in `src/layout.mjs` |
| **AI mood audio loop** | Generative ambient music made live with the Web Audio API. It has 4 moods (Calm, Focus, Cinematic, Uplift), volume control and a visualiser. The homepage starts music on the first intro gesture the browser allows. Tap the mark to begin with sound or press M to toggle it during the intro. The player remembers an explicit mute. |
| **Interactive details** | The small light of the home opening as the pointer on every public page (`assets/js/cursor.js`; same numbers as `wand()` in `field.js`), magnetic buttons, cards that tilt toward the pointer, depth parallax, a marquee that speeds up with your scroll, and calm reveal animations. All of it respects `prefers-reduced-motion`, and the pointer effects switch off on touch screens |
| **Our own films** | Every film plays from the site itself (`/media/<name>.mp4`), none from Google Drive. A long film is stored in pieces of 8 MB in `assets/film-pieces/<name>/`; its exact size stands in `server/public-films.mjs`, which joins the pieces for the visitor. Keep a film at full HD or less and well under 400 MB: a 500 MB one broke off before its end |
| **NEXO TV film room** | Ten AI films on the AI Video page, made for and owned by NEXO TV. A click always opens an ownership notice first (owner, CEO, maker), and the film starts after it. The home button "Realistic AI" leads there. See `docs/private-films.md` |
| **Dark only** | The website is always dark. Three glowing dots in the header and the drawer lead to the admin panel (`/admin`) |
| **Brand** | The palette from the brand guide (Pale Mint `#99EFD6`, Signature Mint `#51D9B8`, Deep Emerald `#05916F`, Evergreen Black `#010F0B`), Open Sans, the petal-outline graphic language, and favicons and app icons made from the symbol |
| **Security** | A Content-Security-Policy, security headers (`_headers` / `.htaccess`), `security.txt`, no inline scripts, `rel="noopener noreferrer"` on external links, and no personal data in URLs |
| **Accessibility & SEO** | Semantic HTML, a skip link, keyboard-friendly menus and form, `prefers-reduced-motion` support, Open Graph and Twitter cards, JSON-LD, `sitemap.xml` and `robots.txt` |
| **SEO & structured data** | Keyword-focused titles, descriptions and meta keywords for every page (`src/seo.mjs`), plus schema.org JSON-LD: Organization, WebSite, WebPage, BreadcrumbList, Service, FAQPage, SoftwareApplication and ItemList. Edit the wording in `src/seo.mjs`, then rebuild |
| **Responsive** | Tested from 320 px phones to 2560 px wide screens, with no sideways scrolling on any page |

---

## Interactive service pages

| Page | Markup in `src/craft/` | Scripts in `assets/js/` | What the visitor does |
|---|---|---|---|
| Brand Identity | `brand-identity.mjs` | `mark.js`, `brand-identity.js` | Type a name; a symbol, colours and stationery grow from it |
| Web UI/UX Design | (src/web-design.mjs) | `web-design.js` | Take a website apart, design one yourself |
| Graphic Design | `graphic-design.mjs` | `poster.js`, `graphic-design.js` | Write a headline and pull a four-ink print |
| White Label | `white-label.mjs` | `white-label-wall.js` | One name on 97 designs |
| Logo Branding | `logo-branding.mjs` | `logo-branding.js` | Light the mark as a sculpture in six materials |
| Motion Design | `motion-design.mjs` | `motion-design.js` | Draw a line; the speed of the hand becomes the timing |
| 2D Animation | `animation-2d.mjs` | `bo.js`, `animation-2d.js` | Change the mood of a character and his whole world |
| 3D Animation | `animation-3d.mjs` | `animation-3d.js` | Turn a villa, change the hour and lift its roof |
| AI Video | (src/ai-video.mjs) | `shot.js`, `ai-video.js` | Direct a shot, then see it develop |
| Social Media | `social-media.mjs` | `social-media.js` | A phone that measures how long each post holds the thumb |
| Interactive Screens | `interactive-screens.mjs` | `people.js`, `screen-wall.js` | A LED wall that answers visitors |
| Videography | `videography.mjs` | `people.js`, `videography.js` | Pull focus through a night city made of light |
| Photography | `photography-studio.mjs` | `photo-studio.js` | Hold the light over a still life and take the picture |
| Video Editing | `video-editing.mjs` | `runner.js`, `video-editing.js` | Cut an eight-shot film to four bars of the theme song |
| Work | `work.mjs` | `work.js`, `work-look.js` | 117 pieces of real work (`src/work-data.mjs`) form the symbol; `python3 tools/work-art.py` makes their small pictures |
| AI Creative Lab (`/platforms/creative-lab`) | `creative-lab.mjs` | `lab-light.js`, `creative-lab.js` | Move through the words AI LAB, give an idea, watch it become a film of four shots made of light, and direct every shot |
| Weekend Tutorials | `weekend-tutorials.mjs` | `poster.js`, `weekend.js` | A one-minute class with four drills and a score |

- `assets/js/kit.js` holds the shared tools: drawing loops that stop off screen, dragging, scroll progress, WebGL set-up and small sounds.
- **One brand:** every scene uses the palette from the brand guide: evergreen night, emerald, mint. Only client work, website templates and food keep their own colours. Do not give a page its own colour.
- Logo Branding, 3D Animation and Photography show pictures that were rendered in advance (`assets/img/mark/`, `assets/img/house/`, `assets/img/still/`). A page never renders heavy 3D live, because some graphics cards give up and then show an empty page.
- **AI Creative Lab:** `lab-light.js` draws every thing, place and weather with points of light; nothing is downloaded. The words of a visitor's film come from an AI (`server/lab.mjs`, `/api/lab`), which may only choose from the lists there. Each film counts as one of the assistant's 280 answers of the day, with at most 70 films a day, so both stay inside Cloudflare's free amount. Without the AI the page puts a film together by itself and says so. Ideas are never stored. The visitor's film brings its own colours; the room around it stays evergreen and mint.
- Every scene has a version without a graphics card, one for reduced motion, one for phones and one that reads right to left.
- The wall of services on the home and Services pages comes from `src/craft/worlds.mjs`. Its pictures in `assets/img/scenes/` are captures of the scenes and also serve as the sharing cards.
- The name Murmur, the character Bo and the example week on Social Media are invented.

---

## Editing the site

The HTML pages at the repository root are **generated**. Edit the sources in `/src`, then rebuild:

```bash
node tools/build.mjs
```

This needs Node.js 18 or newer, and no `npm install`.

| File | What it controls |
|---|---|
| `src/site.mjs` | **Start here.** Contact details, domain, social links, form endpoint, every service, platform, client website and work item |
| `src/seo.mjs` | Page titles, descriptions, keywords and structured data (schema.org) |
| `src/layout.mjs` | Header, mega menus, mobile drawer, footer, widgets and `<head>` (SEO and CSP) |
| `src/pages/*.mjs` | Page content: home, services, platforms, clients and work, about, contact, legal |
| `src/craft/*.mjs`, `src/craft.mjs` | The interactive service pages: markup of each scene (`src/craft/index.mjs` lists which styles and scripts every page loads) |
| `src/locales/ar.mjs`, `src/locales/ar-services.mjs` | Arabic: every text, and the steps, formats and questions of each service |
| `assets/css/main.css` | Shared styles (theme tokens at the top) |
| `assets/css/studio.css`, `assets/js/studio.js`, `assets/js/prism.js` | Homepage layout, native scroll controls and Canvas 2D logo morph. Edit the petal curves and wordmark paths in `prism.js` and the copy in `studioHero` in `src/pages/home.mjs`. The icon opens into four scroll-driven captions. Navigation and controls appear once the wordmark settles. Reduced motion keeps the symbol and skips the sticky timeline. |
| `assets/js/field.js` | The WebGL light layer: mist and will-o'-wisps around the resting symbol, and the particle figures in the hero. Hero destinations are the `DOORS` list in `src/pages/home.mjs`; each `data-figure` names a drawing in `FIGURES`. Browsers without WebGL get the same scene with fewer points in Canvas 2D. |
| `src/pages/markets.mjs` | The Where we work page. Countries come from `MARKETS` in `src/site.mjs`, which also feeds the home page list and `areaServed` in the structured data. |
| `assets/js/journey.js` | The `stations` list pairs homepage headings with three paths each. Each shape morphs in response to its position in the viewport or progress through the pinned section. The final shape returns to the original logo at the bottom of the footer. |
| `assets/js/showcase.js`, `assets/books/` | The in-page brand book viewer and brand film player. Each brand book or logo presentation is a folder of page images (`assets/books/<slug>/01.webp…`, thumbnails in `t/`); no PDF is published, so visitors page through it on the site without a file to download. List them in `BRAND_BOOKS`, `LOGO_DECKS` and `BRAND_FILMS` in `src/site.mjs`. To add one, render the PDF pages (for example `pdftoppm -scale-to 1600 -png guide.pdf p`), save them as WebP, add a cover to `assets/img/`, then rebuild. |
| `assets/js/*.js` | Behaviour: `main.js` (UI, scroll and pointer effects), `silk.js` (the animated silk ribbons), `theme-song.js` (the one song of the website, one endless loop; `python3 tools/theme-song.py song.mp3` makes a new one), `assistant.js` (the button of the chat), `assistant-chat.js` (the chat itself, loaded on opening), `whatsapp.js` (WhatsApp), `lead-form.js` (project brief) |

### Placeholders to replace

Search `src/site.mjs` for **`← REPLACE`**:

- `url`: your live domain (used for canonical links, Open Graph and the sitemap)
- `email`, `phone`, `phoneHref`, `location`, `hours`
- `formEndpoint`: see *Connecting the lead form* below
- `clientLogin`: your client portal URL
- `social`: Instagram, LinkedIn, YouTube, Behance, TikTok and X
- `CLIENT_SITES`: the client websites (already filled with your 12 projects; add screenshots later)
- `WORK`: the 12 work items

Also update:

- `.well-known/security.txt` (contact address and expiry date)
- `src/pages/legal.mjs` (have the privacy notice reviewed for your jurisdiction)
- The stats on the home page (`4K`, `6+`, `100%`, `1 day`) in `src/pages/home.mjs`

### Navigation links

The **Services**, **Digital Platform** and **Client Websites** mega menus are built from the `SERVICES`, `PLATFORMS`, `CLIENT_CATEGORIES` and `CLIENT_SITES` lists in `src/site.mjs`. Add, rename or reorder items there and every menu, footer column, page and the sitemap update together. The layout of each menu is in `src/layout.mjs` (search for `mega-services`, `mega-platforms` and `mega-clients`).

> The 12 client websites come from the client-projects list on www.alvinjampazar.com (name, live URL and description). Edit them in `CLIENT_SITES` in `src/site.mjs`, then rebuild.

---

## Adding your images and video

Every empty frame is a placeholder `<figure class="ph">` that shows its intended size (for example `1600 × 900`). To fill one, put an `<img>` (or `<video>`) inside the figure in the matching `src/` file. The placeholder label hides itself automatically:

```html
<figure class="ph ph--16x9" ...>
  <img src="${r}assets/img/work/project-01.webp" alt="Describe the image" loading="lazy">
  …
</figure>
```

**Every new picture gets alt text (the owner's rule).** Write it in the `alt` of the `<img>`, or add a line with English and Arabic to `src/alt-texts.mjs`; the build then puts it on every page that shows the picture with an empty `alt`. At its end the build names each picture that has no words yet. Only pure backgrounds and small icons beside a word that says the same stay empty (`PLAIN` in that file).

Suggested folder: `assets/img/`. Export to **WebP** at about 2× the displayed size. Keep showreel files as MP4 (H.264) with a poster image.

Brand artwork lives in `assets/brand/`. The untouched originals are in `assets/brand/original/`.

---

## Connecting the lead form

The contact form and the newsletter post to `/api/forms` (`formEndpoint` in `src/site.mjs`); the quick brief on the home page hands over to the contact form. The server keeps every enquiry in the admin panel, and an email with the details goes to `info@cerevik.com`. How that email travels, and what to do when one is missing, is in `docs/audience-panel.md` under *Enquiries and email*.

FormSubmit is switched on for exactly one address and one website. Keep both as they are in `assets/js/main.js` and `server/mail.mjs`: a new pair sends nothing until ACTIVATE FORM is pressed in the email from FormSubmit.

While `formEndpoint` is empty, a completed brief opens the visitor's email app, already filled in and addressed to `SITE.email`. If you use another mail service, add its domain to `connect-src` and `form-action` in `src/layout.mjs` and in `_headers` / `.htaccess`.

---

## Previewing and deploying

**Preview:** open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
```

**Deploy:** upload the repository root (the generated `.html` files, `assets/`, the favicons, `site.webmanifest`, `robots.txt`, `sitemap.xml`, `.well-known/`) to any static host:

- **Netlify / Cloudflare Pages:** security headers are applied from `_headers`
- **Apache / cPanel:** security headers, HTTPS redirect and the 404 page come from `.htaccess`
- **Vercel / Nginx / others:** copy the headers from `_headers` into that host's config

The `src/` and `tools/` folders are only needed for editing, and do not have to be uploaded.

After going live, check the headers at [securityheaders.com](https://securityheaders.com) and submit `sitemap.xml` in Google Search Console.


---

## NEXO TV film room

The ten films stream from a private storage bucket through `/api/films/watch/<id>` (`server/films.mjs`). They are open to every visitor, and the notice in `src/private-films.mjs` appears before each one. To lock them again, see `docs/private-films.md`. The old address `/realistic-ai` forwards to the film room (`_redirects`).

### Page-specific Open Graph images

Every page has a dedicated 1200 × 630 JPEG sharing card in `assets/img/og/`, with Open Graph and Twitter metadata rendered in the HTML. The normal build writes `assets/img/og/manifest.json` and keeps the existing image exports.

After changing page titles or hero artwork, regenerate the cards:

```bash
node tools/build.mjs
python3 -m pip install -r tools/requirements-og.txt
python3 tools/og-cards.py
```

The renderer uses Open Sans when installed; portable font files can also be placed in `tools/fonts/`. `SITE.url` controls canonical links, sharing URLs, structured data, `robots.txt` and sitemap URLs. It points to https://www.cerevik.com. The private screening page and 404 remain `noindex` and stay out of the sitemap.

### Public AI video projects

The AI Video service page (`services/ai-video.html#ai-projects`) shows 25 projects from
https://www.alvinjampazar.com/services/ai, including the featured reel.
Edit titles, original video links, local thumbnail paths and availability in
`src/ai-projects.json`, then run `node tools/build.mjs`. Covers live in
`assets/img/ai-projects/`. Players load only when a visitor selects a card; original
links remain usable without JavaScript. Direct MP4 playback is allowed only from
`https://www.alvinjampazar.com` by the page and host media policies.

URL check on 2026-12-13: 18 Google Drive previews responded successfully and all
four direct MP4s returned partial video content (HTTP 206). The source links for
Al Safa Park 2 — Dubai, Mother's Day and AI Motion Design Showcase returned 404.
Their thumbnail placeholders remain visible and marked unavailable. Replace their
URLs and remove `unavailable` when working links are supplied.
