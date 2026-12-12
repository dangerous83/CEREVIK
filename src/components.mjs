import { icon, esc, ph, btn } from './helpers.mjs';
import { SITE } from './site.mjs';

export function pageHero({ r, crumbs = [], label = '', title = '', lead = '', actions = '', media = '', cls = '', aside = '' }) {
  return `<section class="page-hero${cls ? ' ' + cls : ''}">
  <div class="page-hero__bg" aria-hidden="true"><span class="hero__glow hero__glow--a"></span><span class="hero__glow hero__glow--b"></span><span class="hero__grid"></span></div>
  <div class="container page-hero__inner${media || aside ? ' page-hero__inner--split' : ''}">
    <div class="page-hero__content">
      <nav class="crumbs" aria-label="Breadcrumb"><ol>
        <li><a href="${r}index.html">Home</a></li>
        ${crumbs.map(([h, t], i) => i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(t)}</span></li>` : `<li><a href="${h}">${esc(t)}</a></li>`).join('')}
      </ol></nav>
      ${label ? `<p class="eyebrow"><span class="pulse-dot"></span><span data-scramble>${esc(label)}</span></p>` : ''}
      <h1 class="display display--page" data-reveal="words">${title}</h1>
      ${lead ? `<p class="page-hero__lead" data-reveal>${lead}</p>` : ''}
      ${actions ? `<div class="page-hero__actions" data-reveal>${actions}</div>` : ''}
    </div>
    ${media ? `<div class="page-hero__media" data-reveal="zoom"><div class="hud-frame"><span class="hud-frame__c"></span>${media}<span class="hud-frame__tag">REC ● <span data-clock>--:--:--</span></span></div></div>` : ''}
    ${aside}
  </div>
</section>`;
}

export function ctaBand(r, { title = 'Have an idea worth <span class="text-grad">building?</span>', lead = 'Tell us about it in a secure brief. A strategist — not a bot — replies within one business day.', interest = '' } = {}) {
  const q = interest ? `?interest=${encodeURIComponent(interest)}` : '';
  return `<section class="section cta-band">
  <div class="container">
    <div class="cta-band__box spotlight" data-reveal="zoom">
      <span class="cta-band__scan" aria-hidden="true"></span>
      <div class="cta-band__text">
        <p class="eyebrow"><span data-scramble>Secure brief</span></p>
        <h2 class="h2">${title}</h2>
        <p class="lead">${lead}</p>
      </div>
      <div class="cta-band__actions">
        ${btn({ href: `${r}contact.html${q}`, text: 'Start a project', cls: 'btn--lg btn--magnetic' })}
        <a class="cta-band__mail" href="mailto:${SITE.email}">${icon('mail')}<span>${esc(SITE.email)}</span></a>
      </div>
    </div>
  </div>
</section>`;
}

/** CSS-built phone that recreates the CEREVIK Studio app concept from the brand guide. */
export function phoneMock(r) {
  return `<div class="phone" aria-label="CEREVIK Studio app preview" role="img">
  <div class="phone__frame">
    <div class="phone__screen">
      <div class="phone__status"><span>9:41</span><span class="phone__notch"></span><span class="phone__icons"><i></i><i></i><i></i></span></div>
      <img class="phone__logo" src="${r}assets/brand/cerevik-logo-horizontal-dark.png" alt="" width="1033" height="274">
      <p class="phone__sub">Your creative workspace</p>
      <p class="phone__h">Your projects</p>
      <div class="phone__card">
        ${ph({ label: 'Project cover', ratio: '16x10', size: '1080 × 675' })}
        <p class="phone__card-title">Brand campaign</p>
        <p class="phone__card-meta">Creative direction / <span class="phone__live">In review</span></p>
      </div>
      <div class="phone__row"><p class="phone__card-title">Latest feedback</p><p class="phone__card-meta">Two new comments to review</p></div>
      <span class="phone__btn">Review latest work</span>
      <div class="phone__tabs"><span class="is-on">Projects</span><span>Reviews</span><span>Profile</span></div>
    </div>
  </div>
  <div class="float-card float-card--a"><span class="float-card__ico">${icon('message')}</span><span><b>New comment</b><small>“Love frame 12 — ship it.”</small></span></div>
  <div class="float-card float-card--b"><span class="float-card__ico">${icon('check')}</span><span><b>Approved</b><small>Round 3 · 30s master</small></span></div>
</div>`;
}

/** Platform UI mocks (pure HTML/CSS — no images needed). */
export function platformMock(kind, r) {
  if (kind === 'phone') return phoneMock(r);
  if (kind === 'console') return `<div class="ui-mock ui-mock--console" role="img" aria-label="AI Creative Lab console preview">
  <div class="ui-mock__bar"><i></i><i></i><i></i><span>creative-lab / session 07</span></div>
  <div class="ui-mock__console">
    <p class="ui-prompt"><span>prompt ›</span> <span data-typer="Cinematic product reveal, mint glass ribbons converging on a single point of light, evergreen black studio, 35mm, slow dolly in">Cinematic product reveal…</span></p>
    <div class="ui-gen">
      ${[1, 2, 3, 4].map(i => `<div class="ui-gen__cell"><span class="ui-gen__shimmer"></span><span class="ui-gen__tag">v${i}</span></div>`).join('')}
    </div>
    <div class="ui-meter"><span>Style lock</span><span class="ui-meter__bar"><i data-meter="0.94"></i></span><b>94%</b></div>
    <div class="ui-meter"><span>Brand match</span><span class="ui-meter__bar"><i data-meter="0.88"></i></span><b>88%</b></div>
  </div>
</div>`;
  if (kind === 'assets') return `<div class="ui-mock ui-mock--assets" role="img" aria-label="Brand Hub asset library preview">
  <div class="ui-mock__bar"><i></i><i></i><i></i><span>brand-hub / master artwork</span></div>
  <div class="ui-mock__search">${icon('scan')}<span>Search assets, tags, campaigns…</span><kbd>⌘K</kbd></div>
  <div class="ui-assets">
    <div class="ui-asset ui-asset--logo"><img src="${r}assets/brand/cerevik-symbol.png" alt="" width="267" height="273"><span>Symbol · PNG</span></div>
    <div class="ui-asset ui-asset--dark"><img src="${r}assets/brand/cerevik-logo-horizontal-dark.png" alt="" width="1033" height="274"><span>Logo · Dark</span></div>
    <div class="ui-asset ui-asset--light"><img src="${r}assets/brand/cerevik-logo-horizontal-light.png" alt="" width="1033" height="274"><span>Logo · Light</span></div>
    <div class="ui-asset ui-asset--swatch"><i style="background:#99EFD6"></i><i style="background:#51D9B8"></i><i style="background:#05916F"></i><i style="background:#010F0B"></i><span>Palette</span></div>
    <div class="ui-asset ui-asset--type"><b>Aa</b><span>Open Sans</span></div>
    <div class="ui-asset ui-asset--doc">${icon('layers')}<span>Guidelines · v2.1</span></div>
  </div>
</div>`;
  // chart
  return `<div class="ui-mock ui-mock--chart" role="img" aria-label="Campaign Intelligence dashboard preview">
  <div class="ui-mock__bar"><i></i><i></i><i></i><span>campaign-intelligence / overview</span></div>
  <div class="ui-kpis">
    <div><small>Creative score</small><b data-count="87">0</b></div>
    <div><small>Variants live</small><b data-count="42">0</b></div>
    <div><small>Top hook</small><b>“One point of focus”</b></div>
  </div>
  <svg class="ui-chart" viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="uiArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <g class="ui-chart__grid"><path d="M0 40H400M0 80H400M0 120H400"/></g>
    <path class="ui-chart__area" d="M0 130 C40 120 60 100 100 104 S160 70 200 76 S260 40 300 46 S360 20 400 18 V160 H0Z" fill="url(#uiArea)"/>
    <path class="ui-chart__line" d="M0 130 C40 120 60 100 100 104 S160 70 200 76 S260 40 300 46 S360 20 400 18" pathLength="100"/>
    <path class="ui-chart__line ui-chart__line--b" d="M0 140 C50 136 80 128 120 126 S190 112 230 110 S300 96 340 92 S380 84 400 82" pathLength="100"/>
  </svg>
  <div class="ui-bars">${[62, 80, 45, 92, 70, 55, 85].map((h, i) => `<span style="--h:${h}%" title="Variant ${i + 1}"></span>`).join('')}</div>
</div>`;
}

export function browserCard(site, r, { headingTag = 'h3' } = {}) {
  return `<article class="site-card spotlight" data-cat="${site.category}" data-reveal>
  <a class="site-card__link" href="${site.url}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${esc(site.name)} (opens in a new tab)">
    <div class="browser">
      <div class="browser__bar"><span class="browser__dots"><i></i><i></i><i></i></span><span class="browser__url">${icon('lock')}${esc(site.domain)}</span></div>
      ${ph({ label: `${site.name} — homepage screenshot`, ratio: '16x10', size: '1600 × 1000' })}
    </div>
    <div class="site-card__meta">
      <div><${headingTag} class="site-card__title">${esc(site.name)}</${headingTag}><p class="site-card__tags">${site.tags.map(t => `<span>${esc(t)}</span>`).join('')}</p></div>
      <span class="site-card__visit">${icon('arrowUpRight')}</span>
    </div>
  </a>
</article>`;
}
