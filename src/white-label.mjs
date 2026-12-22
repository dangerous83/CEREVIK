import { readFileSync } from 'node:fs';
import { esc, icon, sectionHead } from './helpers.mjs';

export const WHITE_LABEL_DESIGNS = JSON.parse(readFileSync(new URL('./white-label-designs.json', import.meta.url), 'utf8'));
const designID = slug => `WL-${slug.toUpperCase()}`;

export function whiteLabelGallery(r) {
  const categories = [...new Set(WHITE_LABEL_DESIGNS.map(d => d.category))].sort();
  return `<section class="section wl-gallery" id="white-label-designs" data-wl-gallery>
  <div class="container">
    ${sectionHead({ label: 'The White Label Collection', title: 'Your next website starts here.', lead: 'Explore 97 website design directions. Find your industry, preview a look you love, then let us tailor it to your brand.' })}
    <div class="wl-intro"><span>${icon('grid')} 97 design choices</span><span>${icon('layers')} Your brand, your content</span><span>${icon('monitor')} Built for your business</span></div>
    <div class="wl-tools" data-wl-tools hidden>
      <div class="wl-field"><label for="wl-search">Find a design</label><div class="wl-input-wrap">${icon('search')}<input id="wl-search" type="search" placeholder="Try restaurant, real estate, beauty…" autocomplete="off" maxlength="100" aria-controls="wl-grid"></div></div>
      <div class="wl-field"><label for="wl-category">Browse by industry</label><select id="wl-category" aria-controls="wl-grid"><option value="all">All industries</option>${categories.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div>
      <button class="wl-reset" type="button" data-wl-reset>Reset filters ${icon('arrowRight')}</button>
    </div>
    <div class="wl-results"><p role="status" aria-live="polite" data-wl-status>97 designs to explore</p><p>Preview a direction. Make it yours.</p></div>
    <div class="wl-grid" id="wl-grid">
      ${WHITE_LABEL_DESIGNS.map(d => {
        const id = designID(d.slug);
        const href = `${r}contact.html?interest=white-label&amp;design=${id}`;
        return `<article class="wl-card" data-wl-card data-name="${esc(d.name)}" data-category="${esc(d.category)}" data-id="${id}">
        <a class="wl-card__preview" href="${r}assets/img/white-label/wl-${d.slug}.jpg" data-wl-preview aria-label="Preview ${esc(d.name)} website design">
          <img src="${r}assets/img/white-label/wl-${d.slug}.jpg" alt="${esc(d.name)} website design reference" width="800" height="600" loading="lazy" decoding="async">
          <span class="wl-card__view">${icon('eye')} Preview design</span>
        </a>
        <div class="wl-card__body"><p class="wl-card__category">${esc(d.category)}</p><div class="wl-card__title"><h3>${esc(d.name)}</h3><span>${id}</span></div><a class="wl-card__choose" href="${href}" data-wl-choose aria-label="Choose ${esc(d.name)} design">Choose this design ${icon('arrowUpRight')}</a></div>
      </article>`;
      }).join('\n      ')}
    </div>
    <div class="wl-empty" data-wl-empty hidden><h3 class="h3">Let’s try another direction.</h3><p>No designs match these filters. Try a broader search or browse all industries.</p><button type="button" class="btn btn--ghost" data-wl-reset>Show all designs</button></div>
    <div class="wl-more"><button class="btn btn--ghost" type="button" data-wl-more hidden>Explore more designs ${icon('plus')}</button></div>
    <p class="wl-note">These images show visual design references. Your final website, content and features are agreed with you before we build.</p>
  </div>
</section>
<dialog class="wl-dialog" data-wl-dialog aria-labelledby="wl-preview-title" aria-describedby="wl-preview-note">
  <div class="wl-dialog__head"><div><p class="wl-card__category" data-wl-dialog-category></p><h2 id="wl-preview-title"></h2></div><button class="icon-btn" type="button" data-wl-close aria-label="Close design preview">${icon('close')}</button></div>
  <div class="wl-dialog__frame"><img class="wl-dialog__image" data-wl-dialog-image alt="" width="800" height="600"><em class="wl-tag" data-wl-tag hidden><i>This website belongs to</i><b data-wl-tag-name></b></em></div>
  <div class="wl-dialog__foot"><p id="wl-preview-note">A starting point for your brand.<br><span data-wl-dialog-id></span></p><a class="btn btn--primary" data-wl-dialog-choose><span class="btn__text">Choose this design</span><span class="btn__ico">${icon('arrowRight')}</span></a></div>
</dialog>`;
}

export function whiteLabelSelection() {
  return `<div class="wl-selection" data-wl-selection hidden><p class="label">Your website choice</p><p data-wl-selection-label></p><p class="fine">We’ll include this design in your project enquiry.</p></div>
  <select data-wl-options hidden aria-label="Website design reference" tabindex="-1"><option value="">No design selected</option>${WHITE_LABEL_DESIGNS.map(d => `<option value="${designID(d.slug)}">${esc(d.name)} · ${designID(d.slug)}</option>`).join('')}</select>`;
}
