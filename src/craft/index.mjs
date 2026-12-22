import * as brandIdentity from './brand-identity.mjs';
import { shelf } from './shelf.mjs';
import * as graphicDesign from './graphic-design.mjs';
import * as whiteLabel from './white-label.mjs';
import { whiteLabelGallery } from '../white-label.mjs';
import { sectionHead, btn } from '../helpers.mjs';
import { BRANDING_PROJECTS } from '../site.mjs';
import { collectionCards } from '../pages/collections.mjs';

/* Every service with its own interactive page. `top` is everything above "What we deliver". */
export const CRAFT = {
  'brand-identity': {
    styles: ['craft.css', 'brand-identity.css'], scripts: ['kit.js', 'mark.js', 'brand-identity.js'],
    top: (s, group, r) => `${brandIdentity.hero(s, group, r)}

${brandIdentity.drawn(s)}

${shelf(r)}

<section class="section section--flush-top">
  <div class="container">
    ${sectionHead({ label: 'Logo Branding', title: 'Dar Albahja brand presentations.' })}
    ${collectionCards(BRANDING_PROJECTS, { headingTag: 'h3', action: 'Open brand presentation' })}
    <div class="center-actions">${btn({ href: `${r}logo-branding.html`, text: 'Explore Logo Branding', variant: 'ghost' })}</div>
  </div>
</section>`
  },
  'graphic-design': {
    styles: ['craft.css', 'graphic-design.css'], scripts: ['kit.js', 'poster.js', 'graphic-design.js'],
    top: (s, group, r) => `${graphicDesign.hero(s, group, r)}\n\n${graphicDesign.plates(s)}`
  },
  'white-label': {
    styles: ['craft.css', 'white-label.css', 'white-label-wall.css'], scripts: ['kit.js', 'white-label.js', 'white-label-wall.js'],
    top: (s, group, r) => `${whiteLabel.hero(s, group, r)}\n\n${whiteLabelGallery(r)}\n\n${whiteLabel.yours(s, r)}`
  }
};
