import { imagePath } from './media.mjs';
import { icon, esc, ph, btn, label } from './helpers.mjs';
import { SITE } from './site.mjs';

/** Dark editorial hero; existing video frames and interactive platform previews stay intact. */
export function pageHero({ r, crumbs = [], label: text = '', title = '', lead = '', actions = '', media = '', cls = '', aside = '', artwork = 'studio' }) {
  return `<section class="page-hero page-hero--art is-dark${cls ? ' ' + cls : ''}">
  <img class="page-hero__backdrop" src="${imagePath(artwork, r)}" alt="" width="1680" height="945" fetchpriority="high" decoding="async">
  <canvas class="silk silk--page" data-silk="page" aria-hidden="true"></canvas>
  <div class="container page-hero__inner${media || aside ? ' page-hero__inner--split' : ''}">
    <div class="page-hero__content">
      <nav class="crumbs" aria-label="Breadcrumb"><ol>
        <li><a href="${r}index.html">Home</a></li>
        ${crumbs.map(([h, t], i) => i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(t)}</span></li>` : `<li><a href="${h}">${esc(t)}</a></li>`).join('')}
      </ol></nav>
      ${text ? label(text) : ''}
      <h1 class="display display--page" data-reveal="words">${title}</h1>
      ${lead ? `<p class="page-hero__lead" data-reveal>${lead}</p>` : ''}
      ${actions ? `<div class="page-hero__actions" data-reveal>${actions}</div>` : ''}
    </div>
${media ? `    <div class="page-hero__media" data-reveal="zoom"><div class="page-hero__frame" data-tilt>${media}</div></div>` : ''}
${aside}
  </div>
</section>`;
}

export function ctaBand(r, { title = 'Have an idea worth building?', lead = 'Tell us about it in a short brief. A real person replies within one business day.', interest = '', text = 'Start a project' } = {}) {
  const q = interest ? `?interest=${encodeURIComponent(interest)}` : '';
  return `<section class="section cta-band">
  <div class="container">
    <div class="cta-band__box is-dark" data-reveal="zoom">
      <canvas class="silk silk--band" data-silk="band" aria-hidden="true"></canvas>
      <div class="cta-band__text">
        ${label('Start a project')}
        <h2 class="h2">${title}</h2>
        <p class="lead">${lead}</p>
      </div>
      <div class="cta-band__actions">
        ${btn({ href: `${r}contact.html${q}`, text, cls: 'btn--lg btn--magnetic' })}
        <a class="cta-band__mail" href="mailto:${SITE.email}">${icon('mail')}<span>${esc(SITE.email)}</span></a>
      </div>
    </div>
  </div>
</section>`;
}

/** CSS-built phone that recreates the CEREVIK Studio app concept from the brand guide. */
export function phoneMock(r) {
  return `<div class="phone" aria-label="CEREVIK Studio app preview" role="img" data-parallax-scope>
  <div class="phone__frame">
    <div class="phone__screen">
      <div class="phone__status"><span>9:41</span><span class="phone__notch"></span><span class="phone__icons"><i></i><i></i><i></i></span></div>
      <img class="phone__logo" src="${r}assets/brand/cerevik-logo-horizontal-dark.webp" alt="" width="1033" height="274">
      <p class="phone__sub">Your creative workspace</p>
      <p class="phone__h">Your projects</p>
      <div class="phone__card">
        <div class="phone__art"><img src="${imagePath('phone-campaign', r)}" alt="Emerald and black headphones in a brand campaign concept" width="1680" height="945" loading="lazy" decoding="async"></div>
        <p class="phone__card-title">Brand campaign</p>
        <p class="phone__card-meta">Creative direction / <span class="phone__live">In review</span></p>
      </div>
      <div class="phone__row"><p class="phone__card-title">Latest feedback</p><p class="phone__card-meta">Two new comments to review</p></div>
      <span class="phone__btn">Review latest work</span>
      <div class="phone__tabs"><span class="is-on">Projects</span><span>Reviews</span><span>Profile</span></div>
    </div>
  </div>
  <div class="float-card float-card--a" data-depth="28"><span class="float-card__ico">${icon('message')}</span><span><b>New comment</b><small>“Love frame 12 — ship it.”</small></span></div>
  <div class="float-card float-card--b" data-depth="46"><span class="float-card__ico">${icon('check')}</span><span><b>Approved</b><small>Round 3 · 30s master</small></span></div>
</div>`;
}

/** Platform UI mocks. The four Creative Lab options are crops of our own editorial artwork (assets/img/lab). */
export function platformMock(kind, r) {
  if (kind === 'phone') return phoneMock(r);
  const bar = t => `<div class="ui-mock__bar"><span class="ui-mock__dots"><i></i><i></i><i></i></span><span>${t}</span></div>`;
  if (kind === 'console') return `<div class="ui-mock ui-mock--lab" role="img" aria-label="AI Creative Lab preview">
  ${bar('AI Creative Lab')}
  <div class="ui-lab">
    <p class="ui-lab__prompt">${icon('sparkles')}<span data-typer="Product reveal in mint glass ribbons, soft studio light, one point of focus">Product reveal…</span></p>
    <div class="ui-gen">
      ${[1, 2, 3, 4].map(i => `<div class="ui-gen__cell"><img src="${r}assets/img/lab/option-${i}.webp" alt="" width="480" height="640" loading="lazy" decoding="async"><span class="ui-gen__shimmer"></span><span class="ui-gen__tag">Option ${i}</span></div>`).join('')}
    </div>
    <div class="ui-meter"><span>Style match</span><span class="ui-meter__bar"><i data-meter="0.94"></i></span><b>94%</b></div>
    <div class="ui-meter"><span>Brand match</span><span class="ui-meter__bar"><i data-meter="0.88"></i></span><b>88%</b></div>
  </div>
</div>`;
  if (kind === 'assets') return `<div class="ui-mock ui-mock--assets" role="img" aria-label="Brand Hub asset library preview">
  ${bar('Brand Hub')}
  <div class="ui-mock__search">${icon('scan')}<span>Search logos, colours, campaigns…</span></div>
  <div class="ui-assets">
    <div class="ui-asset ui-asset--logo"><img src="${r}assets/brand/cerevik-symbol.webp" alt="" width="267" height="273"><span>Symbol</span></div>
    <div class="ui-asset ui-asset--dark"><img src="${r}assets/brand/cerevik-logo-horizontal-dark.webp" alt="" width="1033" height="274"><span>Logo · dark</span></div>
    <div class="ui-asset ui-asset--light"><img src="${r}assets/brand/cerevik-logo-horizontal-light.webp" alt="" width="1033" height="274"><span>Logo · light</span></div>
    <div class="ui-asset ui-asset--swatch"><i style="background:#99EFD6"></i><i style="background:#51D9B8"></i><i style="background:#05916F"></i><i style="background:#010F0B"></i><span>Palette</span></div>
    <div class="ui-asset ui-asset--type"><b>Aa</b><span>Open Sans</span></div>
    <div class="ui-asset ui-asset--doc">${icon('layers')}<span>Guidelines</span></div>
  </div>
</div>`;
  // chart
  return `<div class="ui-mock ui-mock--chart" role="img" aria-label="Campaign Intelligence dashboard preview">
  ${bar('Campaign Intelligence')}
  <div class="ui-kpis">
    <div><small>Creative score</small><b data-count="87">87</b></div>
    <div><small>Variants live</small><b data-count="42">42</b></div>
    <div><small>Top message</small><b>“One point of focus”</b></div>
  </div>
  <svg class="ui-chart" viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="uiArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
    <path class="ui-chart__area" d="M0 130 C40 120 60 100 100 104 S160 70 200 76 S260 40 300 46 S360 20 400 18 V160 H0Z" fill="url(#uiArea)"/>
    <path class="ui-chart__line" d="M0 130 C40 120 60 100 100 104 S160 70 200 76 S260 40 300 46 S360 20 400 18" pathLength="100"/>
    <path class="ui-chart__line ui-chart__line--b" d="M0 140 C50 136 80 128 120 126 S190 112 230 110 S300 96 340 92 S380 84 400 82" pathLength="100"/>
  </svg>
  <div class="ui-bars">${[62, 80, 45, 92, 70, 55, 85].map((h, i) => `<span style="--h:${h}%" title="Variant ${i + 1}"></span>`).join('')}</div>
</div>`;
}

export function browserCard(site, r, { headingTag = 'h3' } = {}) {
  return `<article class="site-card" data-cat="${site.category}" data-reveal>
  <a class="site-card__link" href="${site.url}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${esc(site.name)} (opens in a new tab)" data-cursor="Visit">
    <div class="browser">
      <div class="browser__bar"><span class="browser__dots"><i></i><i></i><i></i></span><span class="browser__url">${esc(site.domain)}</span></div>
      ${site.shot ? `<figure class="ph ph--16x10 ph--filled browser__shot"><img src="${r}assets/img/sites/${site.shot}-sm.webp" srcset="${r}assets/img/sites/${site.shot}-sm.webp 640w, ${r}assets/img/sites/${site.shot}.webp 1372w" sizes="(max-width: 760px) 92vw, 470px" alt="Homepage of the ${esc(site.name)} website" width="1372" height="857" loading="lazy" decoding="async"></figure>`
        : ph({ r, artwork: 'web', label: `${site.name} website`, ratio: '16x10', size: '1600 × 1000' })}
    </div>
    <div class="site-card__meta">
      <div><${headingTag} class="site-card__title">${esc(site.name)}</${headingTag}><p class="site-card__tags">${site.tags.map(t => `<span>${esc(t)}</span>`).join('')}</p></div>
      <span class="site-card__visit">${icon('arrowUpRight')}</span>
    </div>
  </a>
</article>`;
}
