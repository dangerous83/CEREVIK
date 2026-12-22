import { esc, icon, sectionHead } from '../helpers.mjs';
import { BRAND_BOOKS } from '../site.mjs';

// Data attributes that open a brand book in the in-page viewer (assets/js/showcase.js)
export const bookAttrs = (r, b, kind) => `data-book="${r}assets/books/${b.slug}/" data-book-pages="${b.pages}" data-book-title="${esc(b.name)}" data-book-kind="${esc(kind)}" data-book-ratio="${b.ratio || 0.7075}" aria-haspopup="dialog"`;

/** Brand books as real books: the cover opens a little when you reach for it. */
export function shelf(r) {
  return `<section class="section bi-shelf" id="brand-books">
  <div class="container">
    ${sectionHead({ label: 'Brand identity clients', title: 'Brand books we\'ve built.', lead: 'Complete identity guidelines for our clients, from the first sketch of the symbol to packaging, signage and digital. Choose a guide to page through it here.' })}
    <div class="shelf">
      ${BRAND_BOOKS.map(b => `<button class="tome" type="button" ${bookAttrs(r, b, 'Brand identity guidelines')} aria-label="View the ${esc(b.name)} brand identity guidelines">
        <span class="tome__book"><span class="tome__pages"></span><span class="tome__inside"><img src="${r}assets/books/${b.slug}/04.webp" alt="" width="1132" height="1600" loading="lazy" decoding="async"></span><span class="tome__cover"><img src="${r}assets/img/brand-books/${b.slug}.webp" alt="" width="720" height="1018" loading="lazy" decoding="async" draggable="false"></span></span>
        <span class="tome__text"><span class="tome__title">${esc(b.name)}</span><span class="tome__line">${esc(b.line)}</span><span class="tome__meta">${b.pages} pages ${icon('arrowRight')}</span></span>
      </button>`).join('\n      ')}
    </div>
  </div>
</section>`;
}
