import { readFileSync } from 'node:fs';
import { esc, icon, sectionHead } from './helpers.mjs';

export const PHOTOGRAPHY = JSON.parse(readFileSync(new URL('./photography.json', import.meta.url), 'utf8'));

export function photographyGallery(r) {
  return `<section class="section photo-portfolio" id="photography-portfolio" data-photo-portfolio>
  <div class="container">
    ${sectionHead({ label: 'Photography portfolio', title: 'A different story in every frame.', lead: 'Food, beverages, products, family and weddings. Explore each collection, then open a photograph for a closer look.' })}
    <nav class="photo-categories" aria-label="Photography collections">
      ${PHOTOGRAPHY.map(g => `<a href="#photos-${g.slug}" data-photo-category="${g.slug}" class="photo-category">${esc(g.title)}<span>${String(g.photos.length).padStart(2, '0')}</span></a>`).join('\n      ')}
    </nav>
    <p class="photo-total">54 photographs · 5 collections</p>
    ${PHOTOGRAPHY.map(g => `<section class="photo-collection" id="photos-${g.slug}" data-photo-collection="${g.slug}" aria-labelledby="photo-heading-${g.slug}">
      <div class="photo-collection__head"><div><h2 class="h3" id="photo-heading-${g.slug}">${esc(g.title)}</h2><p>${esc(g.description)}</p></div><span>${g.photos.length} photographs</span></div>
      <div class="photo-grid">
        ${g.photos.map(p => `<figure class="photo-card">
          <a class="photo-card__image" href="${r}assets/img/photography/${g.slug}/${esc(p.file)}" data-photo-preview data-photo-number="${p.number}" aria-label="Open ${esc(g.title.toLowerCase())} photo ${p.number}: ${esc(p.alt)}">
            <img src="${r}assets/img/photography/${g.slug}/${esc(p.file)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">
            <span class="photo-card__open" aria-hidden="true">${icon('plus')}</span>
          </a>
          <figcaption>${esc(g.title)}<span>${String(p.number).padStart(2, '0')}</span></figcaption>
        </figure>`).join('\n        ')}
      </div>
    </section>`).join('\n    ')}
  </div>
</section>
<dialog class="photo-dialog" data-photo-dialog aria-labelledby="photo-preview-title" aria-describedby="photo-preview-caption">
  <div class="photo-dialog__head"><h2 id="photo-preview-title"></h2><button type="button" class="icon-btn" data-photo-close aria-label="Close photograph">${icon('close')}</button></div>
  <img class="photo-dialog__image" data-photo-image alt="">
  <div class="photo-dialog__foot"><p id="photo-preview-caption"></p><div class="photo-dialog__controls"><button type="button" class="icon-btn" data-photo-prev aria-label="Previous photograph">${icon('arrowRight')}</button><span data-photo-position aria-live="polite"></span><button type="button" class="icon-btn" data-photo-next aria-label="Next photograph">${icon('arrowRight')}</button></div></div>
</dialog>`;
}
