import { icon, label } from '../helpers.mjs';
import { serviceCopy, stepList } from '../craft.mjs';

/* 3D Animation: a villa that does not exist yet, rendered live in the browser (assets/js/villa.js). */
const VIEWS = [['street', 'Garden'], ['pool', 'Pool'], ['above', 'From above'], ['room', 'Living room']];

export function hero(s, group, r) {
  return `<section class="craft is-dark th" data-th aria-labelledby="craft-title">
  <div class="th-stage" data-th-home><canvas class="th-canvas" data-th-canvas role="img" aria-label="A modern villa with a pool, rendered live in 3D"></canvas><img class="th-still" data-th-still src="${r}assets/img/villa/golden.webp" alt="A modern villa with a pool at golden hour" width="1440" height="900" hidden><i class="th-shade" aria-hidden="true"></i>
    <p class="k-hint th-hint" data-th-hint>${icon('cube')}<span>Drag to walk around it.</span></p>
    <p class="th-state" data-th-state aria-hidden="true"><i></i><span data-th-count>0%</span></p></div>
  <div class="container th__grid">
    ${serviceCopy(s, group, r, { lead: 'This villa has never been built. Turn it, slice it open and choose the hour. Let go, and it renders with real light.' })}
    <form class="k-desk th-desk" data-th-desk aria-label="Explore the villa">
      <label class="k-range th-time"><span>Time of day<output data-th-clock>18:10</output></span><input type="range" min="330" max="1380" step="5" value="1090" data-th-time></label>
      <label class="k-range th-cut"><span>Slice it open<output data-th-floor>Whole house</output></span><input type="range" min="0" max="100" value="0" data-th-cut></label>
      <fieldset class="k-pick th-views"><legend>Stand here</legend><div>${VIEWS.map(([v, t], i) => `<label><input type="radio" name="th-view" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>
      <a class="k-act k-act--main" href="${r}contact.html?interest=3d-animation" data-idea-link>${icon('arrowRight')}<span>Show my project in 3D</span></a>
    </form>
  </div>
</section>`;
}

export function story(s, r) {
  return `<section class="tv is-dark" data-tv aria-labelledby="tv-title">
  <div class="tv__stage" data-tv-stage>
    <div class="tv__scene" data-tv-home><img class="th-still" data-tv-still src="${r}assets/img/villa/room.webp" alt="" width="1440" height="900" loading="lazy" hidden></div>
    <canvas class="tv__marks" data-tv-marks aria-hidden="true"></canvas>
    <div class="container tv__copy"><div class="tv__text">
      ${label('How it is made')}
      <h2 class="h2" id="tv-title">From a drawing to a film.</h2>
      ${stepList(s, 'data-tv-step')}
    </div></div>
  </div>
</section>`;
}
