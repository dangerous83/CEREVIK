import { icon, btn, label } from '../helpers.mjs';
import { crumbs } from '../craft.mjs';

/* Logo Branding: the CEREVIK mark as a sculpture over still water, in six materials. The visitor holds the light.
   Every picture is rendered in advance (assets/img/mark), so the page opens at once on any computer. */
const MATERIALS = [['glass', 'Glass', 'Awards and doors'], ['neon', 'Neon', 'Shopfronts and bars'], ['marble', 'Marble', 'Lobbies and counters'], ['metal', 'Metal', 'Signs and badges'], ['thread', 'Thread', 'Uniforms and caps'], ['paper', 'Paper', 'Cards and packaging']];

export function hero(r) {
  return `<section class="craft is-dark mk" data-mk aria-labelledby="craft-title">
  <div class="mk-stage" data-mk-stage>
    <img class="mk-still" data-mk-still src="${r}assets/img/mark/glass-05.webp" srcset="${r}assets/img/mark/sm/glass-05.webp 960w, ${r}assets/img/mark/glass-05.webp 1600w" sizes="(max-width: 900px) 110vh, 100vw" width="1600" height="900" alt="The CEREVIK mark as a giant glass sculpture above still water, in front of a ring of light. A small figure with a lantern looks up at it." fetchpriority="high" decoding="async">
    <canvas class="mk-canvas" data-mk-canvas aria-hidden="true"></canvas><canvas class="mk-canvas" data-mk-air aria-hidden="true"></canvas>
    <i class="mk-shade" aria-hidden="true"></i>
  </div>
  <div class="container mk__grid">
    <div class="craft__copy">
      ${crumbs(r, [[`${r}work.html`, 'Work'], ['', 'Logo Branding']])}
      ${label('Logo Branding')}
      <h1 class="display display--page" id="craft-title">Make your mark.</h1>
      <p class="page-hero__lead">A strong logo works in glass, neon, marble or thread. Choose a material and move the light.</p>
    </div>
    <form class="k-desk mk-desk" data-mk-desk aria-label="Try a material">
      <fieldset class="mk-list"><legend>Material</legend><div>${MATERIALS.map(([v, t, d], i) => `<label class="mk-item"><input type="radio" name="mk-material" value="${v}"${i ? '' : ' checked'}><img src="${r}assets/img/mark/t-${v}.webp" width="132" height="132" alt="" loading="lazy" decoding="async"><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></fieldset>
      <a class="k-act k-act--main" href="${r}contact.html?interest=brand-identity" data-idea-link>${icon('arrowRight')}<span>Start my logo</span></a>
    </form>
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
