import { SITE, SERVICES, SERVICE_GROUPS, PLATFORMS, CLIENT_CATEGORIES, CLIENT_SITES } from './site.mjs';
import { icon, esc, ph, petalPattern } from './helpers.mjs';

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self' https://formspree.io https://api.web3forms.com",
  "frame-src https://www.youtube-nocookie.com https://player.vimeo.com",
  "form-action 'self' mailto: https://formspree.io https://api.web3forms.com",
  "base-uri 'self'",
  "object-src 'none'"
].join('; ');

const socialLinks = (cls = 'social') => `<ul class="${cls}">
  ${[['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['behance', 'Behance'], ['tiktok', 'TikTok'], ['x', 'X']]
    .map(([k, l]) => `<li><a href="${SITE.social[k]}" aria-label="CEREVIK on ${l}" rel="noopener noreferrer" target="_blank">${icon(k)}</a></li>`).join('\n  ')}
</ul>`;

const logo = (r, cls = '') => `<a class="logo${cls ? ' ' + cls : ''}" href="${r}index.html" aria-label="CEREVIK — home">
  <img class="l-on-light" src="${r}assets/brand/cerevik-logo-horizontal-light.png" alt="CEREVIK — Intelligent Brand Experiences" width="1033" height="274">
  <img class="l-on-dark" src="${r}assets/brand/cerevik-logo-horizontal-dark.png" alt="CEREVIK — Intelligent Brand Experiences" width="1033" height="274">
</a>`;

// ── <head> ───────────────────────────────────────────────────────────────────
function head(page, r) {
  const url = `${SITE.url}/${page.path === 'index.html' ? '' : page.path}`;
  const title = page.path === 'index.html' ? `${SITE.name} — ${page.title}` : `${page.title} — ${SITE.name}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    slogan: SITE.tagline,
    description: 'AI advertising specialist media studio for AI video, AI film, graphic design, websites and digital platforms.',
    url: SITE.url,
    logo: `${SITE.url}/assets/brand/cerevik-logo-horizontal-light.png`,
    email: SITE.email,
    sameAs: Object.values(SITE.social).filter(u => u && u !== '#')
  };
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="theme-color" content="#F5F7F4">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.url}/assets/img/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${r}favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="${r}favicon-16x16.png">
<link rel="apple-touch-icon" href="${r}apple-touch-icon.png">
<link rel="manifest" href="${r}site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap">
<link rel="stylesheet" href="${r}assets/css/main.css">
<script src="${r}assets/js/theme-init.js"></script>
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>`;
}

// ── Mega navigation ──────────────────────────────────────────────────────────
function megaLink(href, ico, title, desc, extra = '') {
  return `<a class="mega__link" href="${href}"${extra}>
      <span class="mega__ico">${icon(ico)}</span>
      <span class="mega__txt"><span class="mega__title">${esc(title)}</span><span class="mega__desc">${esc(desc)}</span></span>
      <span class="mega__arrow">${icon('arrowRight')}</span>
    </a>`;
}

function servicesMega(r) {
  const cols = [['film'], ['design', 'build'], ['growth']];
  const group = id => {
    const g = SERVICE_GROUPS.find(x => x.id === id);
    return `<div class="mega__group">
    <p class="mega__heading"><span>${esc(g.title)}</span></p>
    ${SERVICES.filter(s => s.group === id).map(s => megaLink(`${r}services/${s.slug}.html`, s.icon, s.title, s.menu)).join('\n    ')}
  </div>`;
  };
  return `<div class="mega" id="mega-services" data-mega role="region" aria-label="Services">
  <div class="container mega__inner mega__inner--services">
    ${cols.map(c => `<div class="mega__col">${c.map(group).join('')}</div>`).join('\n    ')}
    <aside class="mega__feature">
      <a class="mega__card" href="${r}work.html">
        ${ph({ label: 'Showreel still', ratio: '4x3', kind: 'video', play: true })}
        <span class="mega__card-body"><span class="eyebrow">Showreel 2026</span><span class="mega__card-title">Human judgement. Intelligent execution.</span><span class="link-arrow">See the work ${icon('arrowRight')}</span></span>
      </a>
    </aside>
  </div>
  <div class="mega__bar"><div class="container mega__bar-inner">
    <p><span class="pulse-dot"></span> Not sure where to start? <button type="button" class="link-btn" data-assistant-open>Ask the CEREVIK assistant</button></p>
    <a class="link-arrow" href="${r}services.html">All services ${icon('arrowRight')}</a>
  </div></div>
</div>`;
}

function platformsMega(r) {
  return `<div class="mega" id="mega-platforms" data-mega role="region" aria-label="Digital Platform">
  <div class="container mega__inner mega__inner--platforms">
    <div class="mega__platforms">
      ${PLATFORMS.map(p => `<a class="mega__platform" href="${r}platforms/${p.slug}.html">
        <span class="mega__ico mega__ico--lg">${icon(p.icon)}</span>
        <span class="mega__platform-kicker">${esc(p.kicker)}</span>
        <span class="mega__title">${esc(p.title)}</span>
        <span class="mega__desc">${esc(p.menu)}</span>
        <span class="badge">${esc(p.status)}</span>
      </a>`).join('\n      ')}
    </div>
    <aside class="mega__feature">
      <a class="mega__card mega__card--device" href="${r}platforms/studio.html">
        <span class="device-mini" aria-hidden="true"><span class="device-mini__screen"><span class="device-mini__logo"></span><span class="device-mini__line"></span><span class="device-mini__img"></span><span class="device-mini__line short"></span><span class="device-mini__btn"></span></span></span>
        <span class="mega__card-body"><span class="eyebrow">CEREVIK Studio</span><span class="mega__card-title">A studio in your pocket.</span><span class="link-arrow">Explore the app ${icon('arrowRight')}</span></span>
      </a>
    </aside>
  </div>
  <div class="mega__bar"><div class="container mega__bar-inner">
    <p>${icon('lock')} <a href="${SITE.clientLogin}" rel="noopener">Client login</a> <span class="sep">/</span> <a href="${r}contact.html?interest=platform">Request a demo</a></p>
    <a class="link-arrow" href="${r}platforms.html">Digital Platform overview ${icon('arrowRight')}</a>
  </div></div>
</div>`;
}

function clientsMega(r) {
  return `<div class="mega" id="mega-clients" data-mega role="region" aria-label="Client Websites">
  <div class="container mega__inner mega__inner--clients">
    <div class="mega__col">
      <p class="mega__heading"><span>By industry</span></p>
      <ul class="mega__list">
        ${CLIENT_CATEGORIES.map(c => `<li><a href="${r}client-websites.html#${c.id}">${icon(c.icon)}<span>${esc(c.title)}</span><b>${CLIENT_SITES.filter(s => s.category === c.id).length}</b></a></li>`).join('\n        ')}
      </ul>
    </div>
    <div class="mega__col mega__col--wide">
      <p class="mega__heading"><span>Recent launches</span></p>
      <div class="mega__sites">
        ${CLIENT_SITES.slice(0, 4).map(s => `<a class="mega__site" href="${s.url}" target="_blank" rel="noopener noreferrer">
          <span class="browser-mini" aria-hidden="true"><span class="browser-mini__bar"><i></i><i></i><i></i></span><span class="browser-mini__body"></span></span>
          <span class="mega__site-meta"><span class="mega__title">${esc(s.name)}</span><span class="mega__desc">${esc(s.domain)} ${icon('arrowUpRight')}</span></span>
        </a>`).join('\n        ')}
      </div>
    </div>
    <aside class="mega__feature">
      <div class="mega__cta">
        <span class="eyebrow">Your brand, online</span>
        <p class="mega__card-title">Your website could be the next launch.</p>
        <a class="btn btn--primary btn--sm" href="${r}contact.html?interest=web-platforms"><span class="btn__text">Plan a website</span><span class="btn__ico">${icon('arrowRight')}</span></a>
      </div>
    </aside>
  </div>
  <div class="mega__bar"><div class="container mega__bar-inner">
    <p>${icon('shield')} Every build ships with security headers, hardened forms and HTTPS.</p>
    <a class="link-arrow" href="${r}client-websites.html">View all client websites ${icon('arrowRight')}</a>
  </div></div>
</div>`;
}

function aboutDrop(r) {
  const items = [
    ['about.html', 'About CEREVIK', 'Intelligence expressed through creativity.', 'sparkles'],
    ['about.html#approach', 'Our approach', 'Think clearly. Make distinctively. Deliver intelligently.', 'target'],
    ['about.html#symbol', 'The symbol', 'Three expressions. One point of focus.', 'layers'],
    ['about.html#careers', 'Careers', 'Join an AI-native creative team.', 'users']
  ];
  return `<div class="drop" id="drop-about" data-mega role="region" aria-label="About">
  ${items.map(([h, t, d, i]) => megaLink(r + h, i, t, d)).join('\n  ')}
</div>`;
}

function header(page, r) {
  const a = key => (page.nav === key ? ' is-active' : '');
  const cur = key => (page.nav === key ? ' aria-current="page"' : '');
  return `<a class="skip-link" href="#main">Skip to content</a>
<div class="scroll-progress" aria-hidden="true"><span data-progress></span></div>
<header class="site-header" data-header>
  <div class="statusbar">
    <div class="container statusbar__inner">
      <p class="statusbar__item"><span class="pulse-dot"></span><span>All systems operational</span></p>
      <p class="statusbar__item statusbar__mid">${icon('cpu')}<span>AI production pipeline</span><span class="statusbar__state" data-cycle="Online|Rendering|Learning|Directing">Online</span></p>
      <div class="statusbar__right">
        <p class="statusbar__item">${icon('clock')}<span data-clock>--:--:--</span></p>
        <a class="statusbar__item statusbar__link" href="${SITE.clientLogin}" rel="noopener">${icon('lock')}<span>Client login</span></a>
        ${socialLinks('social social--mini')}
      </div>
    </div>
  </div>
  <nav class="nav" aria-label="Primary">
    <div class="container nav__inner">
      ${logo(r, 'nav__logo')}
      <ul class="nav__menu" data-nav-menu>
        <li class="nav__item has-mega${a('services')}">
          <button class="nav__trigger" type="button" aria-expanded="false" aria-controls="mega-services">Services${icon('chevronDown', 'nav__chev')}</button>
          ${servicesMega(r)}
        </li>
        <li class="nav__item has-mega${a('platforms')}">
          <button class="nav__trigger" type="button" aria-expanded="false" aria-controls="mega-platforms">Digital Platform${icon('chevronDown', 'nav__chev')}</button>
          ${platformsMega(r)}
        </li>
        <li class="nav__item has-mega${a('clients')}">
          <button class="nav__trigger" type="button" aria-expanded="false" aria-controls="mega-clients">Client Websites${icon('chevronDown', 'nav__chev')}</button>
          ${clientsMega(r)}
        </li>
        <li class="nav__item${a('work')}"><a class="nav__link" href="${r}work.html"${cur('work')}>Work</a></li>
        <li class="nav__item has-drop${a('about')}">
          <button class="nav__trigger" type="button" aria-expanded="false" aria-controls="drop-about">About${icon('chevronDown', 'nav__chev')}</button>
          ${aboutDrop(r)}
        </li>
        <li class="nav__item${a('contact')}"><a class="nav__link" href="${r}contact.html"${cur('contact')}>Contact</a></li>
      </ul>
      <div class="nav__actions">
        <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode" title="Toggle light / dark">
          <span class="theme-toggle__sun">${icon('sun')}</span><span class="theme-toggle__moon">${icon('moon')}</span>
        </button>
        <a class="btn btn--primary btn--sm nav__cta" href="${r}contact.html"><span class="btn__text">Start a project</span><span class="btn__ico">${icon('arrowRight')}</span></a>
        <button class="icon-btn nav__burger" type="button" data-drawer-toggle aria-expanded="false" aria-controls="drawer" aria-label="Open menu">
          <span class="burger" aria-hidden="true"><i></i><i></i><i></i></span>
        </button>
      </div>
    </div>
  </nav>
</header>
<div class="mega-backdrop" data-mega-backdrop aria-hidden="true"></div>
${drawer(page, r)}`;
}

function drawer(page, r) {
  const acc = (id, title, body) => `<details class="drawer__group" name="drawer">
      <summary>${esc(title)}${icon('plus')}</summary>
      <div class="drawer__panel">${body}</div>
    </details>`;
  const ln = (href, t, ext = false) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(t)}</a>`;
  return `<div class="drawer" id="drawer" data-drawer aria-label="Menu" hidden>
  <div class="drawer__inner">
    <nav class="drawer__nav" aria-label="Mobile">
      ${acc('s', 'Services', SERVICES.map(s => ln(`${r}services/${s.slug}.html`, s.title)).join('') + ln(`${r}services.html`, 'All services →'))}
      ${acc('p', 'Digital Platform', PLATFORMS.map(p => ln(`${r}platforms/${p.slug}.html`, p.title)).join('') + ln(`${r}platforms.html`, 'Platform overview →') + ln(SITE.clientLogin, 'Client login'))}
      ${acc('c', 'Client Websites', CLIENT_CATEGORIES.map(c => ln(`${r}client-websites.html#${c.id}`, c.title)).join('') + ln(`${r}client-websites.html`, 'All client websites →'))}
      <a class="drawer__link" href="${r}work.html">Work</a>
      ${acc('a', 'About', ln(`${r}about.html`, 'About CEREVIK') + ln(`${r}about.html#approach`, 'Our approach') + ln(`${r}about.html#symbol`, 'The symbol') + ln(`${r}about.html#careers`, 'Careers'))}
      <a class="drawer__link" href="${r}contact.html">Contact</a>
    </nav>
    <div class="drawer__foot">
      <a class="btn btn--primary btn--block" href="${r}contact.html"><span class="btn__text">Start a project</span><span class="btn__ico">${icon('arrowRight')}</span></a>
      <div class="drawer__row">
        <button class="theme-switch" type="button" data-theme-toggle aria-label="Toggle light / dark"><span class="theme-switch__track"><span class="theme-switch__thumb"></span></span><span class="theme-switch__label" data-theme-label>Dark mode</span></button>
        <a class="drawer__mail" href="mailto:${SITE.email}">${icon('mail')}${esc(SITE.email)}</a>
      </div>
      ${socialLinks('social')}
    </div>
  </div>
</div>`;
}

// ── Footer ───────────────────────────────────────────────────────────────────
function footer(r) {
  const col = (title, links) => `<nav class="footer__col" aria-label="${esc(title)}">
      <p class="footer__heading">${esc(title)}</p>
      <ul>${links.map(([h, t, ext]) => `<li><a href="${h}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(t)}</a></li>`).join('')}</ul>
    </nav>`;
  return `<footer class="site-footer is-dark">
  ${petalPattern('site-footer__petals')}
  <div class="container footer-cta">
    <p class="footer-cta__label eyebrow"><span data-scramble>Ready when you are</span></p>
    <h2 class="footer-cta__title" data-reveal="words"><span class="text-grad">Ideas with intention.</span><br>Experiences with impact.</h2>
    <div class="footer-cta__actions" data-reveal>
      <a class="btn btn--primary btn--lg btn--magnetic" href="${r}contact.html"><span class="btn__text">Start a secure brief</span><span class="btn__ico">${icon('arrowRight')}</span></a>
      <a class="btn btn--ghost btn--lg" href="mailto:${SITE.email}"><span class="btn__text">${esc(SITE.email)}</span><span class="btn__ico">${icon('mail')}</span></a>
    </div>
  </div>
  <div class="container footer__grid">
    <div class="footer__brand">
      <a class="footer__logo" href="${r}index.html" aria-label="CEREVIK — home"><img src="${r}assets/brand/cerevik-logo-horizontal-dark.png" alt="CEREVIK — Intelligent Brand Experiences" width="1033" height="274" loading="lazy"></a>
      <p>An AI advertising specialist media studio — AI film, graphic design, websites and digital platforms for brands that want to be remembered.</p>
      <p class="footer__status"><span class="pulse-dot"></span> Booking new projects</p>
      ${socialLinks('social')}
    </div>
    ${col('Services', SERVICES.map(s => [`${r}services/${s.slug}.html`, s.title]))}
    ${col('Digital Platform', [...PLATFORMS.map(p => [`${r}platforms/${p.slug}.html`, p.title]), [SITE.clientLogin, 'Client login']])}
    ${col('Company', [[`${r}work.html`, 'Work'], [`${r}client-websites.html`, 'Client websites'], [`${r}about.html`, 'About'], [`${r}about.html#careers`, 'Careers'], [`${r}contact.html`, 'Contact'], [`${r}privacy.html`, 'Privacy']])}
    <div class="footer__news">
      <p class="footer__heading">Signals</p>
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
        <li>${icon('call')}<a href="tel:${SITE.phoneHref}">${esc(SITE.phone)}</a></li>
        <li>${icon('pin')}<span>${esc(SITE.location)}</span></li>
      </ul>
    </div>
  </div>
  <div class="container footer__bottom">
    <p>© <span data-year>${SITE.year}</span> CEREVIK. All rights reserved.</p>
    <p class="footer__sig">Intelligent Brand Experiences</p>
    <p class="footer__legal"><a href="${r}privacy.html">Privacy</a><a href="${r}.well-known/security.txt">Security</a><a href="${r}sitemap.xml">Sitemap</a></p>
  </div>
</footer>`;
}

// ── Global widgets: AI mood audio, assistant, back-to-top, showreel dialog ───
function widgets(r) {
  return `<div class="boot" data-boot aria-hidden="true">
  <div class="boot__inner">
    <img class="boot__symbol" src="${r}assets/brand/cerevik-symbol.png" alt="" width="267" height="273">
    <div class="boot__log" data-boot-log></div>
    <div class="boot__bar"><span data-boot-bar></span></div>
    <p class="boot__pct"><span data-boot-pct>0</span>%</p>
  </div>
</div>
<div class="cursor" data-cursor aria-hidden="true"><span></span></div>

<section class="mood" data-mood aria-label="AI mood audio">
  <button class="mood__fab" type="button" data-mood-toggle aria-expanded="false" aria-controls="mood-panel" aria-label="Open AI mood audio">
    <span class="mood__eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <span class="mood__fab-text"><b>AI Mood</b><span data-mood-name>Calm · off</span></span>
  </button>
  <div class="mood__panel" id="mood-panel" data-mood-panel hidden>
    <div class="mood__head">
      <div><p class="eyebrow">Generative audio</p><p class="mood__title">AI Mood Engine</p></div>
      <button class="icon-btn icon-btn--sm" type="button" data-mood-close aria-label="Close mood panel">${icon('close')}</button>
    </div>
    <canvas class="mood__viz" data-mood-viz width="560" height="120" aria-hidden="true"></canvas>
    <p class="mood__desc">An ambient loop composed live in your browser. It never repeats exactly the same way twice.</p>
    <div class="mood__moods" role="radiogroup" aria-label="Choose a mood">
      <button type="button" role="radio" aria-checked="true" data-mood-set="calm"><b>Calm</b><span>Floating pads</span></button>
      <button type="button" role="radio" aria-checked="false" data-mood-set="focus"><b>Focus</b><span>Deep work pulse</span></button>
      <button type="button" role="radio" aria-checked="false" data-mood-set="cinematic"><b>Cinematic</b><span>Film-score swell</span></button>
      <button type="button" role="radio" aria-checked="false" data-mood-set="pulse"><b>Neon Pulse</b><span>Cyber arpeggio</span></button>
    </div>
    <div class="mood__controls">
      <button class="mood__play" type="button" data-mood-play aria-pressed="false"><span class="mood__play-ico">${icon('play')}</span><span class="mood__play-ico mood__play-ico--pause">${icon('pause')}</span><span data-mood-play-label>Play</span></button>
      <label class="mood__vol">${icon('volume')}<span class="sr-only">Volume</span><input type="range" min="0" max="100" value="55" data-mood-vol></label>
    </div>
  </div>
</section>

<section class="assistant" data-assistant data-email="${esc(SITE.email)}" aria-label="CEREVIK assistant">
  <div class="assistant__teaser" data-assistant-teaser hidden>
    <button class="assistant__teaser-close" type="button" data-assistant-dismiss aria-label="Dismiss">${icon('close')}</button>
    <p><b>Planning an AI film or campaign?</b> I can point you to the right service in seconds.</p>
  </div>
  <div class="assistant__panel" id="assistant-panel" data-assistant-panel role="dialog" aria-modal="false" aria-labelledby="assistant-title" hidden>
    <div class="assistant__head">
      <span class="assistant__avatar"><img src="${r}assets/brand/cerevik-symbol.png" alt="" width="267" height="273"></span>
      <div><p class="assistant__title" id="assistant-title">CEREVIK Assistant</p><p class="assistant__status"><span class="pulse-dot"></span> Online · instant answers</p></div>
      <button class="icon-btn icon-btn--sm" type="button" data-assistant-close aria-label="Close assistant">${icon('close')}</button>
    </div>
    <div class="assistant__log" data-assistant-log role="log" aria-live="polite"></div>
    <div class="assistant__chips" data-assistant-chips></div>
    <form class="assistant__form" data-assistant-form autocomplete="off">
      <label class="sr-only" for="assistant-input">Message</label>
      <input id="assistant-input" type="text" maxlength="240" placeholder="Ask about AI films, design, websites…" data-assistant-input>
      <button type="submit" aria-label="Send">${icon('send')}</button>
    </form>
    <p class="assistant__note">${icon('shield')} Automated assistant · nothing you type here is stored or sent.</p>
  </div>
  <button class="assistant__fab" type="button" data-assistant-toggle aria-expanded="false" aria-controls="assistant-panel" aria-label="Open CEREVIK assistant">
    <span class="assistant__fab-ring" aria-hidden="true"></span>
    <img class="assistant__fab-symbol" src="${r}assets/brand/cerevik-symbol.png" alt="" width="267" height="273">
    <span class="assistant__fab-close">${icon('close')}</span>
  </button>
</section>

<button class="to-top" type="button" data-to-top aria-label="Back to top">
  <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"/><circle class="to-top__ring" data-to-top-ring cx="22" cy="22" r="20" pathLength="100"/></svg>
  ${icon('arrowUp')}
</button>

<dialog class="reel" data-reel aria-label="CEREVIK showreel">
  <div class="reel__inner">
    <button class="icon-btn reel__close" type="button" data-reel-close aria-label="Close showreel">${icon('close')}</button>
    ${ph({ label: 'Showreel — place your MP4 here (or embed YouTube / Vimeo)', ratio: '16x9', kind: 'video', size: '1920 × 1080 · MP4 / H.264', cls: 'reel__media' })}
  </div>
</dialog>`;
}

// ── Page wrapper ─────────────────────────────────────────────────────────────
export function renderPage(page) {
  const depth = page.path.split('/').length - 1;
  // 404 pages are served from any URL depth, so they use root-absolute paths.
  const r = page.root ?? (depth ? '../'.repeat(depth) : '');
  const scripts = ['main.js', 'audio.js', 'assistant.js', ...(page.scripts || [])];
  return `<!DOCTYPE html>
<!-- Generated by tools/build.mjs from /src — edit the source files, then rebuild. -->
<html lang="en" data-theme="light" data-root="${r}">
${head(page, r)}
<body class="${page.bodyClass || ''}">
${header(page, r)}
<main id="main" tabindex="-1">
${page.body(r)}
</main>
${footer(r)}
${widgets(r)}
${scripts.map(s => `<script src="${r}assets/js/${s}" defer></script>`).join('\n')}
</body>
</html>
`;
}
