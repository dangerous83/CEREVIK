import { icon, esc, label } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { PRICES, PRICE_PACKAGE } from '../site.mjs';

/* Where each offer starts. The figures live in PRICES (src/site.mjs). */
const INCLUDED = [
  'One concept.',
  'Two rounds of changes.',
  'For films, you approve still images before production.',
  'Your delivery date is agreed in the proposal.'
];

const table = group => `<section id="${group.id}">
        <h2>${esc(group.title)}</h2>
        <div class="guide__table"><table><thead><tr><th scope="col">Offer</th><th scope="col">From (AED)</th><th scope="col">About (USD)</th></tr></thead><tbody>${group.items.map(([what, aed, usd]) => `<tr><th scope="row">${esc(what)}</th><td>${aed}</td><td>${usd}</td></tr>`).join('')}</tbody></table></div>
      </section>`;

export const pricing = {
  path: 'pricing.html', title: 'Pricing', crumb: 'Pricing', nav: 'services', bodyClass: 'page-guide page-cases',
  description: 'Starting prices for AI films and ads, websites and brand identity by CEREVIK, in AED and USD.',
  styles: ['films.css'], card: 'assets/img/editorial/brand.webp',
  body: r => `
<article class="guide">
  <header class="guide__head is-dark"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}services.html">Services</a></li><li><span aria-current="page">Pricing</span></li></ol></nav>
    ${label('Pricing')}
    <h1 class="display guide__title">Starting prices.</h1>
    <p class="page-hero__lead">See where each offer starts. Your written proposal sets the exact scope and price.</p>
  </div></header>
  <div class="container guide__grid">
    <nav class="guide__toc" aria-label="On this page"><p>On this page</p><ol>${[...PRICES.map(g => [g.id, g.title]), ['package', 'Package'], ['included', 'What is included']].map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>
    <div class="guide__body">
      ${PRICES.map(table).join('\n      ')}
      <section id="package">
        <h2>Website and ads together</h2>
        <p>${esc(PRICE_PACKAGE.what)}</p>
        <p><strong>${esc(PRICE_PACKAGE.price)}</strong></p>
      </section>
      <section id="included">
        <h2>What is included</h2>
        <ul class="guide__check">${INCLUDED.map(t => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('')}</ul>
        <p>Extra languages, extra formats and hosting are quoted separately.</p>
        <p class="fp-links"><a class="link-arrow" href="${r}contact.html">Get a proposal ${icon('arrowRight')}</a></p>
      </section>
    </div>
  </div>
</article>

${ctaBand(r)}
`
};
