import { icon, btn, label } from '../helpers.mjs';
import { crumbs, text } from '../craft.mjs';

/* Logo Branding: one mark in six materials, then the same mark from 16 pixels to 40 metres. */
const MATERIALS = [['foil', 'Gold foil', 'Stamped with heat. For packaging and invitations.'], ['neon', 'Neon', 'Bent glass and gas. For shopfronts and bars.'], ['stone', 'Carved stone', 'Cut at an angle, so the light draws it. For entrances.'], ['thread', 'Thread', 'Stitched in changing directions. For uniforms and caps.'], ['glass', 'Etched glass', 'Frosted on clear. For doors and awards.'], ['paper', 'Pressed paper', 'No ink at all, only depth. For cards and certificates.']];

export function hero(r) {
  return `<section class="craft is-dark lm" data-lm aria-labelledby="craft-title">
  <div class="craft__scene lm-glow" aria-hidden="true"></div>
  <div class="container lm__grid">
    <div class="lm__side">
      <div class="craft__copy">
        ${crumbs(r, [[`${r}work.html`, 'Work'], ['', 'Logo Branding']])}
        ${label('Logo Branding')}
        <h1 class="display display--page" id="craft-title">One mark. Every material.</h1>
        <p class="page-hero__lead">A logo has to survive heat, thread, stone and light. Press yours into six materials and move the lamp.</p>
      </div>
      <form class="lm-desk" data-lm-desk aria-label="Try a material">
        <fieldset class="lm-list"><legend class="sr-only">Material</legend>${MATERIALS.map(([v, t, d], i) => `<label class="lm-item lm-item--${v}"><input type="radio" name="lm-material" value="${i}"${i ? '' : ' checked'}><span class="lm-item__chip" aria-hidden="true"></span><span class="lm-item__text"><b>${t}</b><small>${d}</small></span></label>`).join('')}</fieldset>
        <div class="lm-own">${text('initials', 'Your initials', '', { max: 3, placeholder: 'AB', attrs: 'data-lm-initials' })}<a class="k-act k-act--main" href="${r}contact.html?interest=brand-identity" data-idea-link>${icon('arrowRight')}<span>Start my logo</span></a></div>
      </form>
    </div>
    <div class="lm-bench" data-lm-bench>
      <div class="lm-slab" data-lm-slab><canvas data-lm-canvas role="img" aria-label="Your logo in the chosen material"></canvas><img class="lm-still" src="${r}assets/img/materials/foil.webp" alt="" width="900" height="900" data-lm-still hidden></div>
      <p class="k-hint lm-hint">${icon('sun')}<span>Move the light across the material.</span></p>
    </div>
  </div>
</section>`;
}

const SIZES = [['16 px', 'Browser tab', 'Placed pixel by pixel.'], ['10 mm', 'App icon', 'Fewer details, stronger contrast.'], ['25 mm', 'Business card', 'Every curve is seen up close.'], ['6 cm', 'Coffee cup', 'One colour, on a curved surface.'], ['1.2 m', 'Shopfront', 'Read from across the street.'], ['2 m', 'Delivery van', 'Read at 60 km/h.'], ['40 m', 'Rooftop', 'Seen from a plane.']];
export function zoom(r) {
  return `<section class="lz is-dark" data-lz aria-labelledby="lz-title">
  <div class="lz__stage" data-lz-stage>
    <canvas class="lz__art" data-lz-art aria-hidden="true"></canvas>
    <div class="container lz__copy"><div class="lz__text">
      ${label('One logo, every size')}
      <h2 class="h2" id="lz-title">From 16 pixels to 40 metres.</h2>
      <ol class="lz__sizes">${SIZES.map(([s, t, d], i) => `<li data-lz-step${i ? '' : ' class="is-on"'}><b>${s}</b><span><strong>${t}</strong>${d}</span></li>`).join('')}</ol>
    </div></div>
  </div>
</section>`;
}
export const actions = r => `<section class="section section--tight lm-jump"><div class="container center-actions">${btn({ href: '#logo-presentations', text: 'View presentations', ico: 'eye' })}${btn({ href: `${r}contact.html?interest=brand-identity`, text: 'Start a project', variant: 'ghost' })}</div></section>`;
