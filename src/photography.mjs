import { readFileSync } from 'node:fs';
import { esc, icon, sectionHead } from './helpers.mjs';

export const PHOTOGRAPHY = JSON.parse(readFileSync(new URL('./photography.json', import.meta.url), 'utf8'));
const collectionCount = g => g.photos.length + (g.projects || []).reduce((n, p) => n + p.photos.length, 0);
export const PHOTOGRAPHY_COUNT = PHOTOGRAPHY.reduce((n, g) => n + collectionCount(g), 0);

function photoCards(r, slug, photos, title) {
  return photos.map(p => `<figure class="photo-card">
    <a class="photo-card__image" href="${r}assets/img/photography/${slug}/${esc(p.file)}" data-photo-preview data-photo-number="${p.number}" aria-label="Open ${esc(title)} photo ${p.number}: ${esc(p.alt)}">
      <img src="${r}assets/img/photography/${slug}/${esc(p.file)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">
      <span class="photo-card__open" aria-hidden="true">${icon('plus')}</span>
    </a>
    <figcaption>${esc(title)}<span>${String(p.number).padStart(2, '0')}</span></figcaption>
  </figure>`).join('\n');
}

function clientProject(r, category, project) {
  const first = project.photos.slice(0, project.initial), rest = project.photos.slice(project.initial);
  return `<section class="photo-project" id="${project.slug}" data-photo-set data-photo-project="${project.slug}" data-photo-set-title="${esc(project.title)} — ${esc(project.subtitle)}" aria-labelledby="${project.slug}-title">
    <div class="photo-project__head"><div><p class="label">${esc(project.subtitle)}</p><h3 class="h3" id="${project.slug}-title">${esc(project.title)}</h3><p>${esc(project.description)}</p></div><span>${project.photos.length} images</span></div>
    <div class="photo-grid">${photoCards(r, category, first, project.title)}</div>
    ${rest.length ? `<details class="photo-project__more" data-photo-more>
      <summary class="btn btn--ghost" aria-controls="${project.slug}-more"><span class="photo-more-closed">See more <span class="photo-more-count">(${rest.length} more images)</span></span><span class="photo-more-open">Show less</span><span class="btn__ico" aria-hidden="true">${icon('plus')}</span></summary>
      <div class="photo-grid" id="${project.slug}-more">${photoCards(r, category, rest, project.title)}</div>
    </details>` : ''}
  </section>`;
}

/** Weddings are what visitors see first; the other collections follow in their usual order. */
const SHOWN = [...PHOTOGRAPHY].sort((a, b) => (b.slug === 'weddings') - (a.slug === 'weddings'));

export function photographyGallery(r) {
  return `<section class="section photo-portfolio" id="photography-portfolio" data-photo-portfolio>
  <div class="container">
    ${sectionHead({ label: 'Photography portfolio', title: 'A different story in every frame.', lead: 'Weddings, food, beverages, products and family. Explore each collection, then open an image for a closer look.' })}
    <nav class="photo-categories" aria-label="Photography collections">
      ${SHOWN.map(g => `<a href="#photos-${g.slug}" data-photo-category="${g.slug}" class="photo-category">${esc(g.title)}<span>${String(collectionCount(g)).padStart(2, '0')}</span></a>`).join('\n      ')}
    </nav>
    <p class="photo-total">${PHOTOGRAPHY_COUNT} images · ${PHOTOGRAPHY.length} collections</p>
    ${SHOWN.map(g => `<section class="photo-collection" id="photos-${g.slug}" data-photo-collection="${g.slug}" aria-labelledby="photo-heading-${g.slug}">
      <div class="photo-collection__head"><div><h2 class="h3" id="photo-heading-${g.slug}">${esc(g.title)}</h2><p>${esc(g.description)}</p></div><span>${collectionCount(g)} images</span></div>
      ${(g.projects || []).map(p => clientProject(r, g.slug, p)).join('\n')}<div data-photo-set data-photo-set-title="${esc(g.title)}">
        ${g.projects?.length ? `<div class="photo-selected-head"><h3 class="h3">More food photography</h3><span>${g.photos.length} photographs</span></div>` : ''}<div class="photo-grid">${photoCards(r, g.slug, g.photos, g.title)}</div>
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
