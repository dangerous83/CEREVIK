import { icon, esc, label, btn, PETALS } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { PRICES, PRICE_PACKAGE } from '../site.mjs';

/* The three petals of the symbol are the three things people buy. Open one and the price follows.
   The figures live in PRICES (src/site.mjs), the scene in assets/js/pricing.js. */
const INCLUDED = [
  ['pen', 'One concept.'],
  ['layers', 'Two rounds of changes.'],
  ['image', 'For films, you approve still images before production.'],
  ['check', 'Your delivery date is agreed in the proposal.']
];

const option = (g, r) => ([, aed, usd, name, detail, picture, interest], i) => `<label><input type="radio" name="pr-${g.id}" value="${i}" data-aed="${aed.replace(',', '')}" data-usd="${usd.replace(',', '')}" data-picture="${r}assets/img/${picture}" data-interest="${interest}"${i ? '' : ' checked'}><span><b>${esc(name)}</b><small>${esc(detail)}</small><em><i>AED</i> ${aed}</em></span></label>`;

const first = PRICES[0].items[0];

export const pricing = {
  path: 'pricing.html', title: 'Pricing', crumb: 'Pricing', nav: 'services', bodyClass: 'page-pricing',
  description: 'Starting prices for AI films and ads, websites and brand identity by CEREVIK, in AED and USD.',
  styles: ['craft.css', 'pricing.css'], scripts: ['kit.js', 'pricing.js'], card: 'assets/img/editorial/brand.webp',
  body: r => `
<section class="craft is-dark pr" data-pr aria-labelledby="pr-title">
  <canvas class="pr__canvas" data-pr-canvas aria-hidden="true"></canvas>
  <div class="container pr__grid">
    <div class="pr__head">
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}services.html">Services</a></li><li><span aria-current="page">Pricing</span></li></ol></nav>
      <h1 class="pr__title" id="pr-title">Touch a petal. See the price.</h1>
      <p class="pr__lead">Film, website, brand. Open one, or all three.</p>
    </div>
    <div class="pr__view" data-pr-view>
      <svg class="pr__still" viewBox="-220 -170 300 330" aria-hidden="true" focusable="false">${PETALS.map(d => `<path d="${d}"/>`).join('')}</svg>
      <div class="pr__tags" role="group" aria-label="What do you need?">${PRICES.map((g, i) => `<button type="button" data-pr-tag="${g.id}" aria-pressed="${i ? 'false' : 'true'}"><i aria-hidden="true"></i><span>${esc(g.short)}</span></button>`).join('')}</div>
    </div>
    <form class="pr__desk" data-pr-desk>
      <p class="pr__price"><span class="pr__from">Starts from</span><span class="pr__sum"><span class="pr__cur">AED</span> <b data-pr-aed>${first[1]}</b></span><span class="pr__usd"><span>about USD</span> <b data-pr-usd>${first[2]}</b></span></p>
      <p class="sr-only" role="status" data-pr-say></p>
      <div class="pr__groups">${PRICES.map(g => `<fieldset class="pr__group" data-pr-group="${g.id}"><legend>${esc(g.title)}</legend><div>${g.items.map(option(g, r)).join('')}</div></fieldset>`).join('')}</div>
      <div class="pr__foot"><a class="btn btn--primary" href="${r}contact.html#interest=ai-video" data-pr-send><span class="btn__text">Send this choice</span><span class="btn__icon">${icon('arrowRight')}</span></a><p>Your proposal sets the exact price.</p></div>
    </form>
  </div>
</section>

<section class="ls is-dark" data-ls aria-labelledby="ls-title">
  <div class="container ls__grid">
    <div class="ls__text" data-reveal>
      ${label('The launch set')}
      <h2 class="h2" id="ls-title">Open your doors with everything ready.</h2>
      <p class="lead">${esc(PRICE_PACKAGE.what)}</p>
      <p class="pr__price ls__price"><span class="pr__from">Starts from</span><span class="pr__sum"><span class="pr__cur">AED</span> <b>${PRICE_PACKAGE.aed}</b></span><span class="pr__usd"><span>about USD</span> <b>${PRICE_PACKAGE.usd}</b></span></p>
      <p class="ls__apart"><span>Bought separately, from AED</span> <s>${PRICE_PACKAGE.apart}</s></p>
      ${btn({ href: `${r}contact.html#interest=web-ui-ux-design`, text: 'Ask for the launch set', attrs: 'data-ls-send' })}
    </div>
    <div class="ls__art" aria-hidden="true">
      <figure class="ls__site"><span><i></i><i></i><i></i></span><img src="${r}assets/img/sites/uhud.webp" alt="" width="1372" height="857" loading="lazy" decoding="async"></figure>
      <figure class="ls__ad ls__ad--a"><img src="${r}assets/img/films/securevisa-crypto-company-gold.webp" alt="" width="720" height="1280" loading="lazy" decoding="async"></figure>
      <figure class="ls__ad ls__ad--b"><img src="${r}assets/img/films/securevisa-vara-virtual-asset.webp" alt="" width="720" height="1280" loading="lazy" decoding="async"></figure>
    </div>
  </div>
  <div class="container ls__in" data-reveal>
    <h2>In every price</h2>
    <ul>${INCLUDED.map(([ico, t]) => `<li>${icon(ico)}<span>${esc(t)}</span></li>`).join('')}</ul>
    <p>Extra languages, extra formats and hosting are quoted separately.</p>
  </div>
</section>

${ctaBand(r)}
`
};
