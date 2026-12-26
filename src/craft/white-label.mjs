import { esc, icon, btn, label } from '../helpers.mjs';
import { serviceCopy, text, stepList } from '../craft.mjs';
import { WHITE_LABEL_DESIGNS } from '../white-label.mjs';
import { imagePath } from '../media.mjs';

/* White Label: an endless wall of all the designs. The visitor's name lands on every one of them. */
export const NAME = 'Your Brand!';
const INDUSTRIES = [['all', 'All 97'], ['Food & Hospitality', 'Food & Hospitality'], ['Property & Home', 'Property & Home'], ['Shops & Retail', 'Shops & Retail'], ['Technology', 'Technology'], ['Health & Wellness', 'Health & Wellness'], ['Creative & Events', 'Creative & Events']];

export function hero(s, group, r) {
  const wall = WHITE_LABEL_DESIGNS.map(d => [`WL-${d.slug.toUpperCase()}`, d.category]);
  const spare = [7, 78, 76, 38, 32, 9, 30, 90, 44, 58, 70, 20];
  return `<section class="craft is-dark wall" data-wall aria-labelledby="craft-title">
  <div class="craft__scene" data-wall-scene>
    <canvas data-wall-canvas aria-hidden="true"></canvas>
    <div class="wall__plain" data-wall-plain aria-hidden="true" hidden>${spare.map(i => `<span><img src="${r}assets/img/white-label/wl-${WHITE_LABEL_DESIGNS[i].slug}.jpg" alt="" width="800" height="600" loading="lazy" decoding="async"><em class="wl-tag"><i>This website belongs to</i><b data-wall-name>${NAME}</b></em></span>`).join('')}</div>
    <div class="wall__shade"></div>
  </div>
  <div class="container wall__grid">
    <div class="wall__side">
      ${serviceCopy(s, group, r, { lead: '97 finished designs, one missing thing: your name. Write it once and see it on all of them.', actions: ' ' })}
      <form class="wall__form" data-wall-form aria-label="Put your name on the wall">
        ${text('wall', `Your business name <em class="wall__hint">${icon('pen')}<b>Type your logo name</b></em>`, NAME, { max: 18, placeholder: 'Type your logo name', attrs: 'dir="auto" data-wall-input' })}
        <div class="wall__acts">${btn({ href: '#white-label-designs', text: 'Browse all 97 designs', ico: 'grid' })}</div>
      </form>
    </div>
    <div class="wall__foot">
      <fieldset class="k-pick wall__pick"><legend class="sr-only">Industry</legend><div>${INDUSTRIES.map(([v, t], i) => `<label><input type="radio" name="wall-industry" value="${esc(v)}"${i ? '' : ' checked'}><span>${esc(t)}</span></label>`).join('')}</div></fieldset>
      <p class="k-hint">${icon('layers')}<span>Drag the wall. Click a website to open it.</span></p>
    </div>
  </div>
  <script type="application/json" data-wall-list>${JSON.stringify(wall)}</script>
</section>`;
}

/** The same page four times: a template in black and white, branded, in colour, live. */
export function yours(s, r) {
  const img = (key, w = 840, h = 473) => `<img src="${imagePath(key, r, 'card')}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async">`;
  return `<section class="yours is-dark" data-yours aria-labelledby="yours-title">
  <div class="yours__stage" data-yours-stage>
    <div class="container yours__grid">
      <div class="yours__text">
        ${label('How it works')}
        <h2 class="h2" id="yours-title">Blank label. Then <bdi data-wall-name data-wall-own>your brand</bdi>.</h2>
        ${stepList(s, 'data-yours-step')}
        <label class="k-range yours__hue"><span>Your colour</span><input type="range" min="0" max="359" value="168" data-yours-hue aria-label="Your colour"></label>
      </div>
      <div class="yours__view" data-yours-view aria-hidden="true">
        <div class="site" data-site>
          <div class="site__bar"><i></i><i></i><i></i><span class="site__url"><b data-yours-url></b></span><em class="site__live">Live</em></div>
          <div class="site__page">
            <div class="site__nav"><span class="site__logo"><i></i><span class="site__swap"><em>Your name</em><b data-wall-name>${NAME}</b></span></span><span class="site__links"><span>Shop</span><span>Our story</span><span>Visit us</span></span><span class="site__cta">Book now</span></div>
            <div class="site__hero"><div class="site__copy"><p class="site__title"><span class="site__swap"><em>Your name</em><b data-wall-name>${NAME}</b></span><br><span>is open.</span></p><p class="site__line">Good things, made with care and ready for you.</p><span class="site__btn">Say hello</span></div><div class="site__photo">${img('architecture')}</div></div>
            <div class="site__cards">${[['packaging', 'New in'], ['wellness', 'Wellness'], ['agriculture', 'From nature']].map(([k, t]) => `<div class="site__card"><span>${img(k)}</span><b>${t}</b></div>`).join('')}</div>
          </div>
          <em class="wl-tag site__tag"><i>This website belongs to</i><b data-wall-name>${NAME}</b></em>
        </div>
      </div>
    </div>
  </div>
</section>`;
}
