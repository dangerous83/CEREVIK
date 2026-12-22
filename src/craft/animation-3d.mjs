import { existsSync } from 'node:fs';
import { icon, label } from '../helpers.mjs';
import { serviceCopy, stepList } from '../craft.mjs';

/* 3D Animation: a villa on a floating island that does not exist yet. All pictures are rendered in advance (assets/img/house). */
// The villa is seen from 67 sides, 1.5 degrees apart. Until the odd ones are rendered, the script uses every second side.
const STEP = existsSync(new URL('../../assets/img/house/n-01.webp', import.meta.url)) ? 1 : 2;
export function hero(s, group, r) {
  return `<section class="craft is-dark th" data-th aria-labelledby="craft-title">
  <div class="th-stage" data-th-stage data-step="${STEP}">
    <picture><source media="(max-width: 900px)" srcset="${r}assets/img/house/sm/n-24.webp" width="784" height="560"><img class="th-still" data-th-still src="${r}assets/img/house/n-24.webp" width="1600" height="800" alt="A modern villa with a glowing pool on a floating island above still water, at night, in front of a ring of light" fetchpriority="high" decoding="async"></picture>
    <canvas class="th-canvas" data-th-canvas aria-hidden="true"></canvas><canvas class="th-canvas th-air" data-th-air aria-hidden="true"></canvas>
    <i class="th-shade" aria-hidden="true"></i>
    <label class="th-turn"><span class="sr-only">Turn the villa</span><input type="range" min="0" max="66" step="${STEP}" value="24" data-th-turn></label>
    <p class="k-hint th-hint" data-th-hint>${icon('cube')}<span>Drag the villa to turn it.</span></p>
  </div>
  <div class="container th__grid">
    ${serviceCopy(s, group, r, { lead: 'This villa has never been built. Turn it, change the hour and lift the roof off.' })}
    <form class="k-desk th-desk" data-th-desk aria-label="Explore the villa">
      <label class="k-range th-time"><span>Time of day<output data-th-clock>21:30</output></span><input type="range" min="0" max="100" value="0" data-th-hour></label>
      <label class="k-range th-open"><span>Lift the roof</span><input type="range" min="0" max="100" value="0" data-th-open></label>
      <a class="k-act k-act--main" href="${r}contact.html?interest=3d-animation" data-idea-link>${icon('arrowRight')}<span>Show my project in 3D</span></a>
    </form>
  </div>
</section>`;
}

export function story(s, r) {
  return `<section class="tv is-dark" data-tv aria-labelledby="tv-title">
  <div class="tv__stage" data-tv-stage>
    <canvas class="tv__art" data-tv-art role="img" aria-label="The villa as a line drawing, as a model, with its lights on, and as a film"></canvas>
    <div class="container tv__copy"><div class="tv__text">
      ${label('How it is made')}
      <h2 class="h2" id="tv-title">From a drawing to a film.</h2>
      ${stepList(s, 'data-tv-step')}
    </div></div>
  </div>
</section>`;
}
