import { localizeHTML, pageURL, hasArabic } from './i18n.mjs';
import { readFileSync } from 'node:fs';
import { asset, styleText } from './assets.mjs';
import { seoFor, schemaFor, socialImageFor } from './seo.mjs';
import { SITE, PUBLIC_TEAM as TEAM, SERVICES, SERVICE_GROUPS, PLATFORMS, MENU_PLATFORMS, CLIENT_SITES, BRAND_BOOKS, MARKETS } from './site.mjs';
import { LANDING_WA } from './pages/landing.mjs';
import { campaignWords } from './locales/ar.mjs';
import { icon, esc, ph, label, PETALS } from './helpers.mjs';

const TIKTOK_ORIGINS = 'https://analytics.tiktok.com https://anlytics-ipv6.tiktokw.us';
const tikTokPage = page => !page.minimal && !page.noindex && (Boolean(page.landing) || ['index.html', 'contact.html'].includes(page.sourcePath || page.path));
const tikTokCSP = csp => csp.replace(/(script-src|img-src|connect-src) ([^;]+)/g, (_, directive, sources) => `${directive} ${sources} ${TIKTOK_ORIGINS}`);
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://www.googletagmanager.com https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com",
  "media-src 'self' blob:",
  "connect-src 'self' https://cloudflareinsights.com https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com https://formspree.io https://api.web3forms.com https://formsubmit.co",
  "frame-src https://www.googletagmanager.com https://www.youtube-nocookie.com https://player.vimeo.com https://drive.google.com",
  "form-action 'self' mailto: https://formspree.io https://api.web3forms.com https://formsubmit.co",
  "base-uri 'self'",
  "object-src 'none'"
].join('; ');

const socialLinks = (cls = 'social') => `<ul class="${cls}">
  ${[['instagram', 'Instagram'], ['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['behance', 'Behance'], ['tiktok', 'TikTok'], ['x', 'X']]
    .filter(([k]) => SITE.social[k] && SITE.social[k] !== '#')
    .map(([k, l]) => `<li><a href="${SITE.social[k]}" aria-label="CEREVIK on ${l}" rel="noopener noreferrer" target="_blank">${icon(k)}</a></li>`).join('\n  ')}
</ul>`;

const logo = (r, cls = '') => `<a class="logo${cls ? ' ' + cls : ''}" href="${r}index.html" aria-label="CEREVIK — home">
  <img class="l-on-light" src="${r}assets/brand/cerevik-logo-horizontal-light-sm.webp" srcset="${r}assets/brand/cerevik-logo-horizontal-light-sm.webp 340w, ${r}assets/brand/cerevik-logo-horizontal-light.webp 1033w" sizes="160px" alt="CEREVIK — Intelligent Brand Experiences" width="1033" height="274" loading="lazy">
  <img class="l-on-dark" src="${r}assets/brand/cerevik-logo-horizontal-dark-sm.webp" srcset="${r}assets/brand/cerevik-logo-horizontal-dark-sm.webp 340w, ${r}assets/brand/cerevik-logo-horizontal-dark.webp 1033w" sizes="160px" alt="CEREVIK — Intelligent Brand Experiences" width="1033" height="274">
</a>`;

// ── <head> ───────────────────────────────────────────────────────────────────
/* A campaign page is often the first and only page of a visitor on a phone. So its own style files stand in the page itself, and the
   browser hears about the first pictures (and the serif of the headline) before it has read the styles. */
const firstPictures = (page, r) => [...page.body(r).matchAll(/<img[^>]* src="([^"]+)"(?: srcset="([^"]+)" sizes="([^"]+)")?[^>]*fetchpriority="high">/g)].slice(0, 2).map(([, src, set, sizes]) => `<link rel="preload" as="image" href="${src}"${set ? ` imagesrcset="${set}" imagesizes="${sizes}"` : ''} fetchpriority="high">\n`).join('')
  + (page.landing.font && page.lang !== 'ar' ? `<link rel="preload" href="${r}assets/fonts/${page.landing.font}.woff2" as="font" type="font/woff2" crossorigin>\n` : '');

function head(page, r) {
  const campaign = Boolean(page.landing?.dark);
  const url = pageURL(page.sourcePath || page.path, page.lang);
  const sourcePath = page.sourcePath || page.path;
  const seo = seoFor(page);
  const title = seo.title;
  const jsonLd = schemaFor(page, seo);
  const social = socialImageFor(page);
  const socialUrl = `${SITE.url}/${social.path}`;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${(page.mediaOrigin ? (tikTokPage(page) ? tikTokCSP(CSP) : CSP).replace("media-src 'self' blob:", `media-src 'self' blob: ${page.mediaOrigin}`) : (tikTokPage(page) ? tikTokCSP(CSP) : CSP)).replace('frame-src ', `frame-src ${page.frameOrigin ? `${page.frameOrigin} ` : ''}`).replace("img-src 'self' ", `img-src 'self' ${page.imageOrigin ? `${page.imageOrigin} ` : ''}`)}">
${page.path === 'index.html' ? '<meta name="business-profile-verification" content="YcCLkIPedBJchR_gZr-Y4rvo2S57pYX3WAmDqnaKxiA">\n' : ''}<meta name="referrer" content="strict-origin-when-cross-origin">
${hasArabic(page) || page.englishOnly ? `<!-- Google Tag Manager: GTM-TCFV9DXW -->
<script src="${r}${asset('js/google-tag-manager.js')}" data-gtm-id="GTM-TCFV9DXW"></script>` : ''}
<title>${esc(title)}</title>
<meta name="description" content="${esc(seo.description)}">
<meta name="author" content="${SITE.name}">
<meta name="robots" content="${seo.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">
<meta name="theme-color" content="#010F0B">
<meta name="color-scheme" content="dark light">
<link rel="canonical" href="${url}">
${hasArabic(page) ? `<link rel="alternate" hreflang="en" href="${pageURL(sourcePath)}">
<link rel="alternate" hreflang="ar" href="${pageURL(sourcePath, 'ar')}">
<link rel="alternate" hreflang="x-default" href="${pageURL(sourcePath)}">` : ''}
<meta property="og:type" content="${page.guide ? 'article' : 'website'}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(seo.description)}">
<meta property="og:locale" content="${page.lang === 'ar' ? 'ar_AE' : 'en_GB'}">
${hasArabic(page) ? `<meta property="og:locale:alternate" content="${page.lang === 'ar' ? 'en_GB' : 'ar_AE'}">` : ''}
<meta property="og:url" content="${url}">
<meta property="og:image" content="${socialUrl}">
<meta property="og:image:secure_url" content="${socialUrl}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(social.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(seo.description)}">
<meta name="twitter:image" content="${socialUrl}">
<meta name="twitter:image:alt" content="${esc(social.alt)}">
<link rel="icon" href="${r}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${r}favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="${r}favicon-16x16.png">
<link rel="apple-touch-icon" href="${r}apple-touch-icon.png">
<link rel="manifest" href="${r}${page.manifest || 'site.webmanifest'}">
<script src="${r}${asset('js/theme-init.js')}"></script>
<link rel="preload" href="${r}assets/fonts/${campaign && page.lang === 'ar' ? 'noto-sans-arabic-core-wght-normal' : 'open-sans-latin-wght-normal'}.woff2" as="font" type="font/woff2" crossorigin>
${campaign ? firstPictures(page, r) : ''}<link rel="stylesheet" href="${r}${asset('css/main.css')}">
${page.lang !== 'ar' ? '' : campaign ? `<style>${styleText('css/arabic.css', r)}${styleText('css/campaign-arabic.css', r)}</style>` : `<link rel="stylesheet" href="${r}${asset('css/arabic.css')}">`}
${campaign ? `<style>${styleText('css/language.css', r)}</style>` : `<link rel="stylesheet" href="${r}${asset('css/language.css')}">`}
${(page.styles || []).map(file => campaign ? `<style>${styleText('css/' + file, r)}</style>\n` : `<link rel="stylesheet" href="${r}${asset('css/' + file)}">\n`).join('')}
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>`;
}

// ── Mega navigation ──────────────────────────────────────────────────────────
function megaLink(href, ico, title, desc, extra = '', badge = '', star = false) {
  return `<a class="mega__link${star ? ' mega__link--star' : ''}" href="${href}"${extra}>
      <span class="mega__ico">${icon(ico)}</span>
      <span class="mega__txt"><span class="mega__title">${esc(title)}${badge ? ` <em class="badge badge--new">${esc(badge)}</em>` : ''}</span><span class="mega__desc">${esc(desc)}</span></span>
      <span class="mega__arrow">${icon('arrowRight')}</span>
    </a>`;
}

/** The highlighted service leads its group. */
export const featuredFirst = list => [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

// The pages below AI Video.
const FILM_LINKS = [['services/ai-brand-films.html', 'Brand films'], ['services/ai-commercials.html', 'Commercials'], ['services/ai-video-dubai.html', 'Dubai &amp; UAE'], ['films.html', 'Watch films']];

function servicesMega(r) {
  const cols = [['design'], ['video'], ['media']];
  const group = id => {
    const g = SERVICE_GROUPS.find(x => x.id === id);
    return `<div class="mega__group">
    <p class="mega__heading"><span>${esc(g.title)}</span></p>
    ${featuredFirst(SERVICES.filter(s => s.group === id)).map(s => megaLink(`${r}services/${s.slug}.html`, s.icon, s.title, s.menu, '', s.badge, s.featured) + (s.featured ? `<p class="mega__subs">${FILM_LINKS.map(([h, t]) => `<a href="${r}${h}">${t}</a>`).join('')}</p>` : '')).join('\n    ')}
${id === 'design' ? megaLink(`${r}logo-branding.html`, 'fingerprint', 'Logo Branding', 'Logo presentations, brand books & films') : ''}
${id === 'media' ? megaLink(`${r}interactive-screens.html`, 'monitor', 'Interactive Screens', 'Events, brands and specialist experiences') : ''}
  </div>`;
  };
  return `<div class="mega" id="mega-services" data-mega data-native-scroll role="region" aria-label="Services">
  <div class="container mega__inner mega__inner--services">
    ${cols.map(c => `<div class="mega__col">${c.map(group).join('')}</div>`).join('\n    ')}
    <aside class="mega__feature">
      <a class="mega__films" href="${r}services/ai-video.html#private-ai-films">
        <span class="mega__fan" aria-hidden="true">${[1, 2, 3].map(i => `<img src="${r}assets/img/menu/film-${i}.webp" alt="" width="260" height="390" loading="lazy" decoding="async">`).join('')}<i>${icon('play')}</i></span>
        <span class="mega__films-body"><span class="label">AI Video</span><strong>Realistic AI films, made for NEXO TV.</strong><span class="link-arrow">Watch the films ${icon('arrowRight')}</span></span>
      </a>
    </aside>
    <div class="mega__books">
      <div class="mega__books-head">
        <p class="mega__heading"><span>Brand identity clients</span><b class="mega__count">${BRAND_BOOKS.length}</b></p>
        <a class="link-arrow" href="${r}services/brand-identity.html#brand-books">All brand books ${icon('arrowRight')}</a>
      </div>
      <ul class="mega__books-list">
        ${BRAND_BOOKS.map(b => `<li><button type="button" data-book="${r}assets/books/${b.slug}/" data-book-pages="${b.pages}" data-book-title="${esc(b.name)}" data-book-kind="Brand identity guidelines" data-book-ratio="0.7075" aria-haspopup="dialog" aria-label="View the ${esc(b.name)} brand identity guidelines"><span class="mega__book-cover"><img src="${r}assets/img/brand-books/${b.slug}-sm.webp" alt="" width="200" height="283" loading="lazy" decoding="async"></span><span class="mega__txt"><span class="mega__title">${esc(b.short || b.name)}</span><span class="mega__desc">${esc(b.short ? b.name : b.sector)}</span></span></button></li>`).join('\n        ')}
      </ul>
    </div>
  </div>
  <div class="mega__bar"><div class="container mega__bar-inner">
    <p>${icon('sparkles')} Not sure where to start? <button type="button" class="link-btn" data-assistant-open>Ask the CEREVIK assistant</button></p>
    <span class="mega__bar-links"><button type="button" class="link-btn" data-reel-open>${icon('play')} Showreel 2026</button><a class="link-arrow" href="${r}services.html">All services ${icon('arrowRight')}</a></span>
  </div></div>
</div>`;
}

function platformsMega(r) {
  return `<div class="mega" id="mega-platforms" data-mega data-native-scroll role="region" aria-label="Digital Platform">
  <div class="container mega__inner mega__inner--platforms">
    <div class="mega__col">
      <p class="mega__heading"><span>Platforms we've built</span></p>
      <ul class="mega__clients" style="--rows:${Math.ceil(MENU_PLATFORMS.length / 3)}">
        ${MENU_PLATFORMS.map(p => `<li><a href="${p.url}" target="_blank" rel="noopener noreferrer"><span class="mega__mini-ico">${icon(p.icon || 'globe')}</span><span class="mega__title">${esc(p.name)}</span><span class="mega__desc">${esc(p.tagline)}</span>${icon('arrowUpRight', 'mega__ext')}</a></li>`).join('\n        ')}
      </ul>
      <p class="mega__heading mega__heading--sub"><span>CEREVIK platform suite</span></p>
      <ul class="mega__inline">
        ${PLATFORMS.map(p => `<li><a href="${r}platforms/${p.slug}.html">${icon(p.icon || 'sparkles')}${esc(p.title)}</a></li>`).join('\n        ')}
      </ul>
    </div>
    <aside class="mega__feature">
      <a class="mega__card mega__card--device" href="${r}platforms/studio.html">
        <span class="device-mini mega__fx" aria-hidden="true">
          <span class="device-mini__pulse"></span><span class="device-mini__pulse device-mini__pulse--late"></span>
          <span class="device-mini__chip device-mini__chip--a">${icon('play')}</span>
          <span class="device-mini__chip device-mini__chip--b">${icon('sparkles')}</span>
          <span class="device-mini__chip device-mini__chip--c">${icon('chart')}</span>
          <span class="device-mini__twinkle t1"></span><span class="device-mini__twinkle t2"></span><span class="device-mini__twinkle t3"></span>
          <span class="device-mini__screen"><span class="device-mini__toast">${icon('check')} Render ready</span><span class="device-mini__logo"></span><span class="device-mini__line"></span><span class="device-mini__img"></span><span class="device-mini__line short"></span><span class="device-mini__btn"><span class="device-mini__tap"></span></span></span>
        </span>
        <span class="mega__card-body"><span class="label">CEREVIK Studio</span><span class="mega__card-title">A studio in your pocket.</span><span class="link-arrow">Explore the app ${icon('arrowRight')}</span></span>
      </a>
    </aside>
  </div>
  <div class="mega__bar"><div class="container mega__bar-inner">
    <p>${icon('users')} ${SITE.clientLogin ? `<a href="${SITE.clientLogin}" rel="noopener">Client login</a> <span class="sep">/</span> ` : ''}<a href="${r}contact.html?interest=platform">Request a demo</a></p>
    <a class="link-arrow" href="${r}platforms.html">Digital Platform overview ${icon('arrowRight')}</a>
  </div></div>
</div>`;
}

function clientsMega(r) {
  return `<div class="mega" id="mega-clients" data-mega data-native-scroll role="region" aria-label="Client Websites">
  <div class="container mega__inner mega__inner--clients">
    <div class="mega__col">
      <p class="mega__heading"><span>All client websites</span><b class="mega__count">${CLIENT_SITES.length}</b></p>
      <ul class="mega__clients" style="--rows:${Math.ceil(CLIENT_SITES.length / 3)}">
        ${CLIENT_SITES.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener noreferrer"><span class="mega__mini-ico">${icon(s.icon || 'globe')}</span><span class="mega__title">${esc(s.name)}</span><span class="mega__desc">${esc(s.tags[0] || s.domain)}</span>${icon('arrowUpRight', 'mega__ext')}</a></li>`).join('\n        ')}
      </ul>
    </div>
    <aside class="mega__feature">
      <div class="mega__cta">
        <span class="label">Your brand, online</span>
        <p class="mega__card-title">Your website could be the next launch.</p>
        <a class="btn btn--primary btn--sm" href="${r}contact.html?interest=web-ui-ux-design"><span class="btn__text">Plan a website</span><span class="btn__ico">${icon('arrowRight')}</span></a>
        <span class="launch mega__fx" aria-hidden="true">
          <span class="launch__buddy"><span class="launch__buddy-body"><span class="launch__eyes"><i></i><i></i></span><span class="launch__smile"></span></span></span>
          <span class="launch__win">
            <span class="launch__bar"><i></i><i></i><i></i><span class="launch__url"><span>yourbrand.com</span></span></span>
            <span class="launch__body">
              <span class="launch__hero"><b></b><b></b></span>
              <span class="launch__cards"><b></b><b></b><b></b></span>
              <span class="launch__go"><span class="launch__go-a">Launch</span><span class="launch__go-b">Live ${icon('check')}</span></span>
            </span>
            <span class="launch__cursor"><svg viewBox="0 0 16 20"><path d="M1 1l13 10.2-5.6.6 3.2 6.6-2.4 1.2-3.2-6.7L1 17z"/></svg></span>
          </span>
          <span class="launch__rocket"><svg viewBox="0 0 24 40"><path class="launch__fin" d="M6 24l-5 7v5l6-4zM18 24l5 7v5l-6-4z"/><path class="launch__hull" d="M12 1c5 4 7 11 7 18v13H5V19C5 12 7 5 12 1z"/><circle class="launch__port" cx="12" cy="15" r="3.4"/></svg><span class="launch__flame"></span></span>
          <span class="launch__confetti"><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </span>
      </div>
    </aside>
  </div>
  <div class="mega__bar"><div class="container mega__bar-inner">
    <p>${icon('check')} Design-led websites that are fast, accessible and easy to manage.</p>
    <a class="link-arrow" href="${r}client-websites.html">View all client websites ${icon('arrowRight')}</a>
  </div></div>
</div>`;
}

function aboutDrop(r) {
  const items = [
    ['about.html', 'About CEREVIK', 'Intelligence expressed through creativity.', 'sparkles'],
    ['work.html', 'Our work', 'The films, brands and websites we have made.', 'layers'],
    ['case-studies.html', 'Case studies', 'What SecureVisa and ITSEC needed, and what we made.', 'film'],
    ['blog.html', 'Blog', 'Articles on AI film, advertising and design.', 'pen'],
    ['where-we-work.html', 'Where we work', 'One remote studio, ten countries.', 'globe']
  ];
  return `<div class="drop" id="drop-about" data-mega data-native-scroll role="region" aria-label="About">
  ${items.map(([h, t, d, i]) => megaLink(r + h, i, t, d)).join('\n  ')}
</div>`;
}

function languageSwitch(page, r) {
  // An English article of the Blog has no Arabic page of its own, so the button leads to the Arabic Blog.
  if (page.arabicInstead) return `<a class="language-switch" data-language-switch href="${r}ar/${page.arabicInstead}" hreflang="ar" lang="ar" aria-label="التبديل إلى العربية">العربية</a>`;
  if (!hasArabic(page)) return '';
  const arabic = page.lang === 'ar';
  return `<a class="language-switch" data-language-switch href="${r}${arabic ? '' : 'ar/'}${page.sourcePath || page.path}" hreflang="${arabic ? 'en' : 'ar'}" lang="${arabic ? 'en' : 'ar'}" aria-label="${arabic ? 'Switch to English' : 'التبديل إلى العربية'}">${arabic ? 'English' : 'العربية'}</a>`;
}

// data-nosnippet: Google used to take the line in the footer as the description of a page. It now has to use the page itself.
// ── The cookie question (assets/js/cookies.js). It stands early in the page, so a keyboard reaches it first. ───
function cookies(r) {
  const path = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  return `<p class="sr-only" role="status" data-cookies-say></p>
<section class="ck" data-nosnippet data-cookies data-style="${r}${asset('css/cookies.css')}" role="dialog" aria-modal="false" aria-labelledby="ck-title" aria-describedby="ck-text" tabindex="-1" hidden>
  <div class="ck__top">
    <svg class="ck__cookie" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle class="ck__dough" cx="24" cy="24" r="22"/><circle class="ck__rim" cx="24" cy="24" r="18.6"/><g class="ck__chip" transform="translate(27 27) scale(.082)">${PETALS.map(d => `<path d="${d}"/>`).join('')}</g><circle class="ck__chip" cx="34.5" cy="33" r="1.9"/><circle class="ck__chip" cx="36" cy="23" r="1.3"/><circle class="ck__chip" cx="14" cy="14" r="1.5"/><circle class="ck__bite" cx="39" cy="9" r="10.5"/><ellipse class="ck__crumb" cx="37" cy="13" rx="2" ry="2"/><ellipse class="ck__crumb" cx="40" cy="17" rx="1.4" ry="1.4"/><ellipse class="ck__crumb" cx="32" cy="8" rx="1.6" ry="1.6"/></svg>
    <div><p class="ck__title" id="ck-title">A small cookie question</p>
    <p class="ck__text" id="ck-text"><span>${SITE.adSource ? 'May we count your visit, and which of our ads brought you here, with Google Analytics and a small cookie of our own?' : 'May we count your visit with Google Analytics and a small cookie of our own?'}</span> <a href="${r}privacy.html#cookies">Privacy notice</a></p>
    <label class="ck__ad"><input type="checkbox" data-tiktok-consent> <span>Also allow TikTok ad measurement (optional).</span></label>
    <p class="ck__note" data-cookies-note hidden></p></div>
  </div>
  <div class="ck__acts">
    <button class="ck__btn" type="button" data-cookies-no>${path('M6 6l12 12M18 6L6 18')}<span>Decline</span></button>
    <button class="ck__btn" type="button" data-cookies-yes>${path('M5 12.5l4.6 4.6L19 7.6')}<span>Accept</span></button>
  </div>
  <p class="ck__live" role="status" data-cookies-live></p>
  <button class="ck__close" type="button" data-cookies-close aria-label="Close" hidden>${icon('close')}</button>
</section>`;
}

// A thin line of light that travels around a button without end.
const saber = '<svg class="saber__line" aria-hidden="true" focusable="false"><rect pathLength="100"/><rect pathLength="100"/><rect pathLength="100"/></svg>';

// The search of the whole website (assets/js/search.js). In the bar it looks like a field; on small screens it is a button in the navigation.
const searchField = () => `<button class="topfind" type="button" data-find-open aria-haspopup="dialog" aria-keyshortcuts="/">${icon('search')}<span>Search films, services, work…</span><kbd aria-hidden="true">/</kbd></button>`;
const searchWindow = r => `<dialog class="find" data-find data-root="${r}" data-style="${r}${asset('css/search.css')}" data-engine="${r}${asset('js/search-panel.js')}" aria-label="Search this website">
  <form class="find__bar" role="search">
    ${icon('search')}<input type="search" data-find-input aria-label="Search this website" placeholder="Search films, services, work…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="80">
    <button class="find__clear" type="button" data-find-clear hidden>Clear</button>
    <button class="find__close" type="button" data-find-close aria-label="Close search">${icon('close')}</button>
  </form>
  <p class="sr-only" role="status" data-find-status></p>
  <div class="find__out" data-find-out data-native-scroll></div>
</dialog>`;

// The slim bar above the navigation: who we are on one side, the search in the middle, how to reach us on the other. It stays in view while reading.
const partnerButton = cls => `<button class="${cls}" type="button" data-partner-open aria-haspopup="dialog">Become our partner</button>`;

// "Become our partner" asks first, then opens WhatsApp on the UAE line.
function partnerWindow(page, r) {
  const uae = SITE.phones.find(p => p.region === 'AE').href.replace('+', ''), ceo = TEAM[0];
  const hello = page.lang === 'ar' ? 'مرحباً CEREVIK، أود أن أصبح شريككم وأتحدث مع الرئيس التنفيذي.' : 'Hello CEREVIK, I would like to become your partner and talk with your CEO.';
  return `<dialog class="partner" data-partner data-nosnippet aria-labelledby="partner-title">
  <div class="partner__stage">
    <button class="icon-btn partner__close" type="button" data-partner-close aria-label="Close">${icon('close')}</button>
    <img class="partner__face" src="${r}assets/img/team/${ceo.photo}-480.webp" alt="${ceo.name}" width="480" height="480" loading="lazy">
    <p class="partner__eyebrow">CEREVIK partnership</p>
    <h2 class="partner__title" id="partner-title">Would you like to talk with our CEO?</h2>
    <p class="partner__who"><b>${ceo.name}</b><span>CEO</span></p>
    <p class="partner__line">Tell us what you have in mind. The conversation starts on WhatsApp.</p>
    <div class="partner__actions">
      <a class="btn btn--primary" data-partner-go href="https://wa.me/${uae}?text=${encodeURIComponent(hello)}" target="_blank" rel="noopener noreferrer" autofocus><span class="btn__text">Yes, open WhatsApp</span><span class="btn__ico">${icon('send')}</span></a>
      <button class="partner__later" type="button" data-partner-close>Maybe later</button>
    </div>
  </div>
</dialog>`;
}

/** The box before the admin panel: one password for the whole team. The server checks it, and /admin asks for it again without a pass. */
const adminWindow = () => `<dialog class="adminbox" data-adminbox data-nosnippet aria-labelledby="adminbox-title">
  <form class="adminbox__form" method="dialog" novalidate>
    <button class="icon-btn adminbox__close" type="button" data-adminbox-close aria-label="Close">${icon('close')}</button>
    <span class="adminbox__ico">${icon('lock')}</span>
    <h2 class="adminbox__title" id="adminbox-title">For CEREVIK members only</h2>
    <p class="adminbox__line">Please contact the administration for your login.</p>
    <label class="adminbox__label" for="adminbox-word">Team password</label>
    <input class="adminbox__word" id="adminbox-word" type="password" dir="ltr" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="256" aria-describedby="adminbox-says">
    <div class="adminbox__says" id="adminbox-says" role="status" aria-live="polite">
      <p data-says="bad" hidden>This is not the team password. Your own password comes in the next step.</p>
      <p data-says="wait" hidden>Too many attempts. Please wait 15 minutes.</p>
      <p data-says="off" hidden>This does not work right now. Please try again.</p>
    </div>
    <button class="btn btn--primary btn--block" type="submit"><span class="btn__text">Continue</span><span class="btn__ico">${icon('arrowRight')}</span></button>
  </form>
</dialog>`;

const topbar = () => `<div class="topbar">
    <div class="container topbar__inner">
      <div class="topbar__start">
        ${partnerButton('partner-btn')}
        <p class="topbar__line">Intelligent Brand Experiences</p>
      </div>
      ${searchField()}
      <ul class="topbar__list" aria-label="Contact CEREVIK">
        ${SITE.phones.map(p => `<li><a href="tel:${p.href}">${flag(p.region, 'topbar__flag', 20, 15)}<span class="sr-only">${p.region === 'PH' ? 'Philippines' : 'United Arab Emirates'}: </span><span dir="ltr">${esc(p.number)}</span></a></li>`).join('\n        ')}
        <li><a href="mailto:${SITE.email}" aria-label="${SITE.email}">${icon('mail')}<span class="topbar__mail" dir="ltr">${SITE.email}</span></a></li>
      </ul>
    </div>
  </div>`;

// The light that runs around "Start a project" in the menu (styles: .beam in main.css).
const BEAM = `<svg class="beam" aria-hidden="true">${'<rect pathLength="100"/>'.repeat(4)}</svg>`;

// "Start a project" carries the service of the page with it, so the form opens with it already chosen.
function briefLink(page, r) {
  const path = page.sourcePath || page.path, service = path.match(/^services\/([\w-]+)\.html$/)?.[1];
  const about = page.guide?.interest || (/^(films|guides)[./]|^services\/ai-/.test(path) ? 'ai-video' : SERVICES.some(s => s.slug === service) ? service
    : { 'logo-branding.html': 'brand-identity', 'interactive-screens.html': 'interactive-screens', 'client-websites.html': 'web-ui-ux-design', 'platforms.html': 'platform' }[path]);
  return `${r}contact.html${about ? `?interest=${about}` : ''}`;
}

function header(page, r) {
  const a = key => (page.nav === key ? ' is-active' : '');
  const cur = key => (page.nav === key ? ' aria-current="page"' : '');
  // The title is a real link to its own page. The arrow beside it opens the panel for touch and keyboard; a mouse opens it by resting there.
  const title = (key, href, name, panel) => `<span class="nav__pair"><a class="nav__trigger" href="${r}${href}"${cur(key)}>${name}</a><button class="nav__more" type="button" aria-expanded="false" aria-controls="${panel}" aria-label="Open the ${name} menu">${icon('chevronDown', 'nav__chev')}</button></span>`;
  return `<a class="skip-link" href="#main">Skip to content</a>
${cookies(r)}
<div class="scroll-progress" aria-hidden="true"><span data-progress></span></div>
<header class="site-header${page.path === 'index.html' ? '' : ' is-dark'}" data-header>
  ${topbar()}
  <nav class="nav" aria-label="Primary">
    <div class="container nav__inner">
      ${logo(r, 'nav__logo')}
      <ul class="nav__menu" data-nav-menu>
        <li class="nav__item"><a class="nav__link saber" href="${r}services/ai-video.html"${page.path.endsWith('services/ai-video.html') ? ' aria-current="page"' : ''}>${page.lang === 'ar' ? 'أفلام AI' : 'AI Video'}${saber}</a></li>
        <li class="nav__item has-mega${a('services')}">
          ${title('services', 'services.html', 'Services', 'mega-services')}
          ${servicesMega(r)}
        </li>
        <li class="nav__item has-mega${a('platforms')}">
          ${title('platforms', 'platforms.html', 'Platforms', 'mega-platforms')}
          ${platformsMega(r)}
        </li>
        <li class="nav__item has-mega${a('clients')}">
          ${title('clients', 'client-websites.html', 'Client Websites', 'mega-clients')}
          ${clientsMega(r)}
        </li>
        <li class="nav__item has-drop${a('about')}">
          ${title('about', 'about.html', 'About', 'drop-about')}
          ${aboutDrop(r)}
        </li>
        <li class="nav__item${a('pricing')}"><a class="nav__link" href="${r}pricing.html"${cur('pricing')}>Pricing</a></li>
      </ul>
      <div class="nav__actions">
        <button class="icon-btn nav__find" type="button" data-find-open aria-haspopup="dialog" aria-label="Search this website">${icon('search')}</button>
${languageSwitch(page, r)}
        <a class="icon-btn admin-dots" href="${r}admin.html" rel="nofollow" data-admin-open aria-haspopup="dialog" aria-label="Admin panel" title="Admin panel"><span class="admin-dots__row" aria-hidden="true"><i></i><i></i><i></i></span></a>
        <a class="btn btn--primary btn--sm nav__cta" href="${briefLink(page, r)}">${BEAM}<span class="btn__text">Start a project</span><span class="btn__ico">${icon('arrowRight')}</span></a>
        <button class="icon-btn nav__burger" type="button" data-drawer-toggle aria-expanded="false" aria-controls="drawer" aria-label="Open menu">
          <span class="burger" aria-hidden="true"><i></i><i></i><i></i></span>
        </button>
      </div>
    </div>
  </nav>
</header>
${searchWindow(r)}
${partnerWindow(page, r)}
${adminWindow()}
<div class="mega-backdrop" data-mega-backdrop aria-hidden="true"></div>
${drawer(page, r)}`;
}

function drawer(page, r) {
  // The title leads to its own page, the plus opens the list.
  const acc = (href, title, body) => `<div class="drawer__item"><a class="drawer__title" href="${r}${href}">${esc(title)}</a><details class="drawer__group" name="drawer">
      <summary><span class="sr-only">Open the ${esc(title)} menu</span>${icon('plus')}</summary>
      <div class="drawer__panel">${body}</div>
    </details></div>`;
  const ln = (href, t, ext = false) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(t)}</a>`;
  return `<div class="drawer" id="drawer" data-nosnippet data-drawer aria-label="Menu" hidden>
  <div class="drawer__inner">
    <a class="btn btn--primary btn--block" href="${briefLink(page, r)}">${BEAM}<span class="btn__text">Start a project</span><span class="btn__ico">${icon('arrowRight')}</span></a>
    <nav class="drawer__nav" aria-label="Mobile">
      <a class="drawer__link" href="${r}services/ai-video.html">AI Video</a>
      ${acc('services.html', 'Services', featuredFirst(SERVICES).map(s => s.featured ? `<a class="is-star" href="${r}services/${s.slug}.html">${esc(s.title)} <em class="badge badge--new">${esc(s.badge)}</em></a>${FILM_LINKS.map(([h, t]) => `<a class="is-sub" href="${r}${h}">${t}</a>`).join('')}` : ln(`${r}services/${s.slug}.html`, s.title)).join('') + ln(`${r}logo-branding.html`, 'Logo Branding') + ln(`${r}interactive-screens.html`, 'Interactive Screens') + ln(`${r}services.html`, 'All services →'))}
      ${acc('platforms.html', 'Platforms', MENU_PLATFORMS.map(p => ln(p.url, p.name, true)).join('') + PLATFORMS.map(p => ln(`${r}platforms/${p.slug}.html`, p.title)).join('') + ln(`${r}platforms.html`, 'Platform overview →') + (SITE.clientLogin ? ln(SITE.clientLogin, 'Client login') : ''))}
      ${acc('client-websites.html', 'Client Websites', CLIENT_SITES.map(c => ln(c.url, c.name, true)).join('') + ln(`${r}client-websites.html`, 'All client websites →'))}
      ${acc('about.html', 'About', ln(`${r}about.html`, 'About CEREVIK') + ln(`${r}work.html`, 'Our work') + ln(`${r}case-studies.html`, 'Case studies') + ln(`${r}blog.html`, 'Blog') + ln(`${r}where-we-work.html`, 'Where we work'))}
      <a class="drawer__link" href="${r}pricing.html">Pricing</a>
    </nav>
    <div class="drawer__foot">
      ${partnerButton('partner-btn partner-btn--block')}
      <div class="drawer__row">
        <a class="icon-btn admin-dots" href="${r}admin.html" rel="nofollow" data-admin-open aria-haspopup="dialog" aria-label="Admin panel" title="Admin panel"><span class="admin-dots__row" aria-hidden="true"><i></i><i></i><i></i></span></a>
        <a class="drawer__mail" href="mailto:${SITE.email}">${icon('mail')}${esc(SITE.email)}</a>
      </div>
      ${socialLinks('social')}
    </div>
  </div>
</div>`;
}

// ── Footer ───────────────────────────────────────────────────────────────────
function footer(r) {
  const li = ([h, t, ext]) => `<li><a href="${h}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(t)}</a></li>`;
  // Long columns show the first `keep` links; the rest fold into a "More" toggle (native <details>, no JS needed).
  const col = (title, links, { keep = Infinity, tail = [] } = {}) => {
    const shown = links.slice(0, keep), extra = links.slice(keep);
    return `<nav class="footer__col" aria-label="${esc(title)}">
      <p class="footer__heading">${esc(title)}</p>
      <ul>${shown.map(li).join('')}</ul>${extra.length ? `
      <details class="footer__more">
        <summary><span class="footer__more-open">${extra.length} more</span><span class="footer__more-close">Show less</span>${icon('chevronDown')}</summary>
        <ul>${extra.map(li).join('')}</ul>
      </details>` : ''}${tail.length ? `
      <ul class="footer__tail">${tail.map(li).join('')}</ul>` : ''}
    </nav>`;
  };
  return `<footer class="site-footer is-dark">
  <canvas class="silk silk--footer" data-silk="footer" aria-hidden="true"></canvas>
  <div class="container footer-cta">
    <div data-reveal>${label('Ready when you are')}</div>
    <h2 class="footer-cta__title" data-reveal="words">Ideas with intention. Experiences with impact.</h2>
    <div class="footer-cta__actions" data-reveal>
      <a class="btn btn--primary btn--lg btn--magnetic" href="${r}contact.html"><span class="btn__text">Start a project</span><span class="btn__ico">${icon('arrowRight')}</span></a>
      <a class="btn btn--ghost btn--lg" href="mailto:${SITE.email}"><span class="btn__text">${esc(SITE.email)}</span><span class="btn__ico">${icon('mail')}</span></a>
    </div>
  </div>
  <div class="container footer__grid">
    <div class="footer__brand" data-nosnippet>
      <a class="footer__logo" href="${r}index.html" aria-label="CEREVIK — home"><img src="${r}assets/brand/cerevik-logo-horizontal-dark.webp" alt="CEREVIK — Intelligent Brand Experiences" width="1033" height="274" loading="lazy"></a>
      <p>An AI advertising specialist media studio — design, AI video, animation, photography, websites and digital platforms for brands that want to be remembered.</p>
      <p class="footer__status"><span class="pulse-dot"></span> Booking new projects</p>
      ${socialLinks('social')}
    </div>
    ${col('Services', featuredFirst(SERVICES).map(s => [`${r}services/${s.slug}.html`, s.title]), { keep: 7 })}
    ${col('Digital Platform', [...MENU_PLATFORMS.map(p => [p.url, p.name, true]), [`${r}platforms.html`, 'All platforms'], ...(SITE.clientLogin ? [[SITE.clientLogin, 'Client login']] : [])], { keep: 7 })}
    ${col('Company', [[`${r}work.html`, 'Work'], [`${r}case-studies.html`, 'Case studies'], [`${r}pricing.html`, 'Pricing'], [`${r}logo-branding.html`, 'Logo Branding'], [`${r}interactive-screens.html`, 'Interactive Screens'], [`${r}client-websites.html`, 'Client websites'], [`${r}about.html`, 'About'], [`${r}where-we-work.html`, 'Where we work'], [`${r}contact.html`, 'Contact']])}
    <div class="footer__news">
      <p class="footer__heading">Newsletter</p>
      <p class="footer__news-copy">A short monthly note on AI, film and brand craft. No noise.</p>
      <form class="mini-form" data-newsletter data-endpoint="${esc(SITE.formEndpoint)}" data-email="${esc(SITE.email)}" novalidate>
        <label class="sr-only" for="nl-email">Email address</label>
        <input id="nl-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@company.com" maxlength="120" required>
        <input class="hp" type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button type="submit" aria-label="Subscribe">${icon('arrowRight')}</button>
        <p class="mini-form__msg" role="status" aria-live="polite"></p>
      </form>
      <ul class="footer__contact">
        <li>${icon('mail')}<a href="mailto:${SITE.email}">${esc(SITE.email)}</a></li>
        ${SITE.phones.map(p => `<li>${flag(p.region, 'footer__flag', 20, 15)}<a href="tel:${p.href}">${p.label} · ${esc(p.number)}</a></li>`).join('\n        ')}
        <li>${icon('pin')}<span>${esc(SITE.location)}</span></li>
      </ul>
    </div>
  </div>
  <nav class="container footer__films" aria-label="AI film production">
    <p class="footer__heading">AI film production</p>
    <ul>${[['services/ai-video.html', 'AI video production'], ['services/ai-brand-films.html', 'AI brand films'], ['services/ai-commercials.html', 'AI commercials'], ['services/ai-video-dubai.html', 'AI video in Dubai and the UAE'], ['films.html', 'Films'], ['guides/ai-video-production-cost.html', 'What an AI video costs'], ['guides/ai-film-brief.html', 'How to brief an AI film']].map(([h, t]) => li([r + h, t])).join('')}</ul>
  </nav>
  <div class="container footer__bottom">
    <p>© <span data-year>${SITE.year}</span> CEREVIK. All rights reserved.</p>
    <p class="footer__sig">Intelligent Brand Experiences</p>
    <p class="footer__legal"><a href="${r}privacy.html">Privacy</a><a href="${r}terms.html">Terms</a><button type="button" data-cookies-open>Cookie settings</button><a href="${r}admin.html" rel="nofollow" data-admin-open>Admin</a></p>
  </div>
</footer>`;
}

// ── WhatsApp: a message, two numbers with their flags, and WhatsApp opens with both ───
const WA_LOGO = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'; // simple-icons, CC0
const WA_HELLO = 'Hi CEREVIK, I would like to talk about a project.';
const WA_IDEAS = [
  ['AI video', 'Hi CEREVIK, I would like to make an AI video.'],
  ['Website', 'Hi CEREVIK, I need a website.'],
  ['Brand identity', 'Hi CEREVIK, I need a logo and a brand identity.'],
  ['Price', 'Hi CEREVIK, how much would my project cost?']
];
// The flags are drawn inside the page itself, so they show on every page and address, with nothing to load.
const flag = (region, name = 'wa__flag', width = 48, height = 36) => {
  const svg = readFileSync(new URL(`../assets/img/flags/${region.toLowerCase()}.svg`, import.meta.url), 'utf8');
  const inner = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1];
  return `<svg class="${name}" viewBox="0 0 640 480" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;
};
const WA_LINES = [['AE', 'United Arab Emirates', 'Asia/Dubai'], ['PH', 'Philippines', 'Asia/Manila']];
function whatsApp(r) {
  const lines = WA_LINES.map(([region, country, zone]) => ({ ...SITE.phones.find(p => p.region === region), country, zone }));
  return `<section class="wa" data-nosnippet data-wa aria-label="WhatsApp">
  <div class="wa__panel" id="wa-panel" data-wa-panel data-native-scroll role="dialog" aria-modal="false" aria-labelledby="wa-title" hidden>
    <div class="wa__head">
      <span class="wa__logo"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#wa-logo"/></svg></span>
      <div><p class="wa__title" id="wa-title">Chat on WhatsApp</p><p class="wa__sub">Write to the CEREVIK team</p></div>
      <button class="icon-btn icon-btn--sm" type="button" data-wa-close aria-label="Close WhatsApp chat">${icon('close')}</button>
    </div>
    <div class="wa__chat">
      <p class="wa__in">Hello! What can we make for you?</p>
      <div class="wa__ideas" role="group" aria-label="Ready messages">${WA_IDEAS.map(([name, line]) => `<button type="button" aria-pressed="false" data-wa-say data-line="${esc(line)}">${esc(name)}</button>`).join('')}</div>
      <label class="wa__out"><span>Your message. Change it as you like.</span><textarea data-wa-text rows="2" maxlength="600">${esc(WA_HELLO)}</textarea></label>
    </div>
    <p class="wa__pick">Choose where to send it</p>
    <ul class="wa__lines">${lines.map(p => `
      <li><a data-wa-line="${p.href.replace('+', '')}" data-region="${p.region}" href="https://wa.me/${p.href.replace('+', '')}?text=${encodeURIComponent(WA_HELLO)}" target="_blank" rel="noopener noreferrer">${flag(p.region)}<span class="wa__who"><b>${esc(p.country)}</b><span class="wa__num" dir="ltr">${esc(p.number)}</span><small><span data-wa-time="${p.zone}"></span><em data-wa-near hidden>Nearest to you</em></small></span><span class="wa__go">${icon('send')}</span></a></li>`).join('')}
    </ul>
    <p class="wa__note">WhatsApp opens with your message. You press send there.</p>
  </div>
  <button class="wa__fab" type="button" data-wa-toggle aria-expanded="false" aria-controls="wa-panel" aria-label="Open WhatsApp chat">
    <svg class="wa__fab-logo" viewBox="0 0 24 24" aria-hidden="true"><path id="wa-logo" d="${WA_LOGO}"/></svg>
    <span class="wa__fab-close">${icon('close')}</span>
  </button>
</section>`;
}

// ── The theme song: one button, and a drawer with its real waveform (assets/js/theme-song.js) ───
const SONG = JSON.parse(readFileSync(new URL('./theme-song.json', import.meta.url), 'utf8'));
const WAVE = SONG.wave.map((v, i) => `M${i * 4 + 1.5} ${(18 - v * 16).toFixed(1)}V${(18 + v * 16).toFixed(1)}`).join('');
function themeSong(r) {
  const wave = cls => `<svg class="${cls}" viewBox="0 0 ${SONG.wave.length * 4 - 1} 36" preserveAspectRatio="none" aria-hidden="true"><path d="${WAVE}"/></svg>`;
  return `<section class="song" data-song="${r}${asset('audio/cerevik-theme.mp3')}" aria-label="CEREVIK theme song">
  <button class="song__btn" type="button" data-song-toggle aria-pressed="false" aria-label="Play the CEREVIK theme song"><span class="song__eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="song__ico" aria-hidden="true">${icon('play')}${icon('pause')}</span></button>
  <div class="song__more">
    <p class="song__name"><b>CEREVIK theme song</b><span data-song-state>Off</span></p>
    <span class="song__wave" data-song-wave>${wave('song__line')}${wave('song__line song__line--on')}<input type="range" min="0" max="${Math.floor(SONG.seconds)}" step="1" value="0" data-song-at aria-label="Place in the song"></span>
    <label class="song__vol">${icon('volume')}<span class="sr-only">Volume</span><input type="range" min="0" max="100" value="60" data-song-vol></label>
  </div>
</section>`;
}

// ── Global widgets: theme song, assistant, back-to-top, showreel dialog ───
function widgets(page, r) {
  return `${themeSong(r)}

${(page.sourcePath || page.path) === 'contact.html' ? '' : `<a class="btn btn--primary btn--sm go" data-go href="${briefLink(page, r)}"><span class="btn__text">Start a project</span><span class="btn__ico">${icon('arrowRight')}</span></a>`}

<section class="assistant" data-nosnippet data-assistant data-engine="${r}${asset('js/assistant-chat.js')}" data-email="${esc(SITE.email)}" data-phones="${esc(JSON.stringify(SITE.phones))}" data-address="${esc(SITE.location)}" data-team="${esc(JSON.stringify(TEAM.map(p => [p.name, p.role, p.roleAr, p.words])))}"${SITE.assistantAI ? ' data-ai="/api/chat"' : ''} aria-label="CEREVIK assistant">
  <div class="assistant__teaser" data-assistant-teaser hidden>
    <button class="assistant__teaser-close" type="button" data-assistant-dismiss aria-label="Dismiss">${icon('close')}</button>
    <p><b>Planning an AI film or campaign?</b> I can point you to the right service in seconds.</p>
  </div>
  <div class="assistant__panel" id="assistant-panel" data-assistant-panel role="dialog" aria-modal="false" aria-labelledby="assistant-title" hidden>
    <div class="assistant__head">
      <span class="assistant__avatar"><img src="${r}assets/brand/cerevik-symbol.webp" alt="" width="267" height="273"></span>
      <div><p class="assistant__title" id="assistant-title">CEREVIK Assistant</p><p class="assistant__status"><span class="pulse-dot"></span> ${SITE.assistantAI ? 'AI assistant, here to help' : 'Here to help'}</p></div>
      <button class="icon-btn icon-btn--sm" type="button" data-assistant-close aria-label="Close assistant">${icon('close')}</button>
    </div>
    <div class="assistant__log" data-assistant-log role="log" aria-live="polite"></div>
    <div class="assistant__chips" data-assistant-chips></div>
    <form class="assistant__form" data-assistant-form autocomplete="off">
      <label class="sr-only" for="assistant-input">Message</label>
      <input id="assistant-input" type="text" maxlength="240" placeholder="Ask about AI films, design, websites…" data-assistant-input>
      <button type="submit" aria-label="Send">${icon('send')}</button>
    </form>
    <p class="assistant__note">${icon('sparkles')} ${SITE.assistantAI ? 'AI on Cloudflare reads your messages. We do not save them.' : 'Automated helper · what you type here stays in your browser.'}</p>
  </div>
  <button class="assistant__fab" type="button" data-assistant-toggle aria-expanded="false" aria-controls="assistant-panel" aria-label="Open CEREVIK assistant">
    <span class="assistant__fab-ring" aria-hidden="true"></span>
    <img class="assistant__fab-symbol" src="${r}assets/brand/cerevik-symbol.webp" alt="" width="267" height="273">
    <span class="assistant__fab-close">${icon('close')}</span>
  </button>
</section>

${whatsApp(r)}

<button class="to-top" type="button" data-to-top aria-label="Back to top">
  <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"/><circle class="to-top__ring" data-to-top-ring cx="22" cy="22" r="20" pathLength="100"/></svg>
  ${icon('arrowUp')}
</button>

<dialog class="reel" data-reel aria-label="CEREVIK showreel">
  <div class="reel__inner">
    <button class="icon-btn reel__close" type="button" data-reel-close aria-label="Close showreel">${icon('close')}</button>
    <div class="ph ph--16x9 ph--video reel__media">
      <video title="CEREVIK showreel 2026" data-reel-film data-src="${SITE.showreel}" controls playsinline preload="none"></video>
    </div>
  </div>
</dialog>`;
}

// ── Page wrapper ─────────────────────────────────────────────────────────────
/* The pages for ads (src/pages/landing.mjs) have a frame of their own: no menu, no search and no chat window, so the form stays the one
   thing to do. The numbers, the language switch, the cookie question and the legal links are the same as everywhere. */
const brandPic = (r, on) => `<img class="ld-logo__on-${on}" src="${r}assets/brand/cerevik-logo-horizontal-${on}-sm.webp" srcset="${r}assets/brand/cerevik-logo-horizontal-${on}-sm.webp 340w, ${r}assets/brand/cerevik-logo-horizontal-${on}.webp 1033w" sizes="160px" alt="" width="1033" height="274">`;
const landingTop = (page, r) => `<a class="skip-link" href="#start">Skip to the form</a>
${cookies(r)}
<header class="ld-top${page.landing.id === 'site' ? ' is-light' : ''}" data-ld-top>
  <a class="ld-logo" href="${r}index.html" aria-label="CEREVIK — home">${brandPic(r, 'dark')}${brandPic(r, 'light')}</a>
  <div class="ld-top__side">
    ${languageSwitch(page, r)}
    <a class="ld-chat" aria-label="WhatsApp" href="https://wa.me/971561643886" target="_blank" rel="noopener noreferrer" data-ld-wa>${LANDING_WA}<span>WhatsApp</span></a>
    <a class="ld-top__go" href="#start" data-ld-go tabindex="-1">${page.landing.act}</a>
  </div>
</header>`;
const landingEnd = (page, r) => `<footer class="ld-end">
  <div class="ld-wrap">
    <div class="ld-end__row">
      <a class="ld-logo" href="${r}index.html" aria-label="CEREVIK — home">${brandPic(r, page.landing.dark ? 'dark' : 'light')}</a>
      <p class="ld-end__where">We work online with businesses in the United Arab Emirates, Saudi Arabia, Qatar, Singapore, Australia, New Zealand, Canada, the United States, Spain and the Philippines.</p>
      <ul class="ld-end__contact">
        <li><a href="mailto:${SITE.email}">${esc(SITE.email)}</a></li>
        ${SITE.phones.map(p => `<li>${flag(p.region, 'ld-end__flag', 20, 15)}<a href="tel:${p.href}" dir="ltr">${esc(p.number)}</a></li>`).join('\n        ')}
        <li>${esc(SITE.hours)}</li>
      </ul>
    </div>
    <p class="ld-end__small"><span>© <span data-year>${SITE.year}</span> CEREVIK</span> <a href="${r}privacy.html">Privacy</a> <a href="${r}terms.html">Terms</a> <button type="button" data-cookies-open>Cookie settings</button></p>
  </div>
</footer>
<div class="ld-bar" data-ld-bar><a class="ld-bar__go" href="#start" data-ld-go><span>${page.landing.act}</span>${page.landing.quote ? page.landing.tag === '' ? '' : `<b>${page.landing.tag || 'Custom quote'}</b>` : `<b><i>AED</i> <span data-ld-bar-price>${page.landing.from}</span></b>`}</a><a class="ld-wa" href="https://wa.me/971561643886" target="_blank" rel="noopener noreferrer" data-ld-wa aria-label="Ask on WhatsApp">${LANDING_WA}</a></div>`;
for (const m of MARKETS) if (!landingEnd({ landing: {} }, '').includes(m.name)) throw new Error(`src/layout.mjs: the foot of the landing pages lacks ${m.name}`);

export function renderPage(page) {
  campaignWords(Boolean(page.landing?.dark)); try { return render(page); } finally { campaignWords(false); }
}
function render(page) {
  const depth = page.path.split('/').length - 1;
  // 404 pages are served from any URL depth, so they use root-absolute paths.
  const r = page.root ?? (depth ? '../'.repeat(depth) : '');
  const own = [...(page.lang === 'ar' ? [page.landing?.dark ? 'arabic-campaign.js' : 'arabic-copy.js'] : []), 'language.js', 'smooth.js', 'main.js', 'cookies.js', 'analytics.js', ...(SITE.adSource ? ['ad-source.js'] : []), 'ga-events.js', ...(page.scripts || [])];
  const scripts = page.minimal ? (page.scripts || []) : page.landing ? own : [...(page.lang === 'ar' ? ['arabic-copy.js'] : []), 'language.js', 'smooth.js', 'main.js', 'search.js', 'cursor.js', 'silk.js', 'theme-song.js', 'assistant.js', 'whatsapp.js', 'cookies.js', 'analytics.js', ...(SITE.adSource ? ['ad-source.js'] : []), 'ga-events.js', 'showcase.js', ...(page.scripts || [])];
  return localizeHTML(`<!DOCTYPE html>
<!-- Generated by tools/build.mjs from /src — edit the source files, then rebuild. -->
<html lang="${page.lang || 'en'}" dir="${page.lang === 'ar' ? 'rtl' : 'ltr'}" data-theme="dark" data-root="${r}">
${head(page, r)}
<body class="${page.bodyClass || ''}"${page.nativeScroll ? ' data-native-scroll' : ''}>
${page.minimal ? '' : page.landing ? landingTop(page, r) : header(page, r)}
<main id="main" tabindex="-1">
${page.body(r).replace('<!-- late styles -->', () => (page.lateStyles || []).map(file => `<link rel="stylesheet" href="${r}${asset('css/' + file)}">`).join('\n'))}
</main>
${page.minimal ? '' : page.landing ? landingEnd(page, r) : `${footer(r)}
${widgets(page, r)}`}
${(tikTokPage(page) ? [...scripts, 'tiktok-pixel.js'] : scripts).map(s => `<script src="${r}${asset('js/' + s)}" defer${s === 'wait.js' ? ` data-engine="${page.engine.map(f => r + asset('js/' + f)).join(' ')}"` : ''}></script>`).join('\n')}
</body>
</html>
`, page);
}
