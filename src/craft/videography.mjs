import { icon, label } from '../helpers.mjs';
import { serviceCopy, pick, range, stepList } from '../craft.mjs';

/* Videography: a night city made of light points, and one focus ring (assets/js/videography.js). */
const MARKS = [['0.5', 0.5], ['0.7', 0.7], ['1', 1], ['1.5', 1.5], ['2', 2], ['3', 3], ['5', 5], ['10', 10], ['30', 30], ['∞', 1e5]];

export function hero(s, group, r) {
  return `<section class="craft is-dark vg" data-vg aria-labelledby="craft-title">
  <div class="vg-stage" data-vg-stage><canvas data-vg-canvas role="img" aria-label="A city at night, seen through a film lens"></canvas><i class="vg-shade" aria-hidden="true"></i><i class="vg-af" data-vg-af aria-hidden="true"></i>
    <div class="vg-says" aria-hidden="true"><b data-vg-say="0">The detail.</b><b data-vg-say="1">The person.</b><b data-vg-say="2">The place.</b></div></div>
  <div class="container vg__grid">
    ${serviceCopy(s, group, r, { lead: 'Turn the focus ring. Every point of light is a possible story, and focus decides which one you tell.' })}
    <form class="k-desk vg-desk" data-vg-desk aria-label="Operate the camera">
      <div class="vg-ring"><span class="vg-ring__name">Focus<output data-vg-dist>∞</output></span><div class="vg-ring__glass"><div class="vg-ring__strip" data-vg-strip aria-hidden="true">${MARKS.map(([t, d]) => `<i data-d="${d}">${t}</i>`).join('')}</div><i class="vg-ring__ribs" data-vg-ribs aria-hidden="true"></i><i class="vg-ring__mark" aria-hidden="true"></i><input type="range" min="0" max="1000" value="0" data-vg-focus aria-label="Focus distance"></div></div>
      ${range('aperture', 'Aperture', 0, 100, 4, { low: 'f/1.2', high: 'f/16' })}
      ${pick('vg', 'lens', 'Lens', [['round', 'Portrait'], ['hex', 'Vintage'], ['wide', 'Anamorphic']], 'round')}
      <a class="k-act k-act--main" href="${r}contact.html?interest=videography" data-idea-link>${icon('arrowRight')}<span>Film our story</span></a>
    </form>
  </div>
</section>`;
}

export function day(s) {
  return `<section class="sd is-dark" data-sd aria-labelledby="sd-title">
  <div class="sd__stage" data-sd-stage>
    <canvas class="sd__art" data-sd-art aria-hidden="true"></canvas>
    <div class="container sd__copy"><div class="sd__text">
      ${label('How it is made')}
      <h2 class="h2" id="sd-title">One day, one film.</h2>
      ${stepList(s, 'data-sd-step')}
    </div></div>
  </div>
</section>`;
}
