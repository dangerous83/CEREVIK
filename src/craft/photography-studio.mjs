import { icon, label } from '../helpers.mjs';
import { serviceCopy, pick, range, stepList } from '../craft.mjs';

/* Photography: a still life the visitor lights and photographs (assets/js/photo-studio.js, pictures in assets/img/still),
   then a contact sheet of real CEREVIK frames that ends in one finished picture. */
export function hero(s, group, r) {
  return `<section class="craft is-dark lx" data-lx data-lx-stills="${r}assets/img/still/" aria-labelledby="craft-title">
  <div class="lx-stage" data-lx-stage>
    <img class="lx-still" data-lx-still src="${r}assets/img/still/lattice-1.webp" width="1440" height="900" alt="" fetchpriority="high"><img class="lx-still" data-lx-still alt="" width="1440" height="900" hidden>
    <canvas data-lx-canvas role="img" aria-label="A still life on a wooden table: a brass coffee pot, two cups, a pomegranate and a plate of dates"></canvas>
    <i class="lx-shade" aria-hidden="true"></i><i class="lx-blink" data-lx-blink aria-hidden="true"></i>
    <i class="lx-hand" data-lx-hand aria-hidden="true"></i>
  </div>
  <div class="container lx__grid">
    <div class="lx__side">
      ${serviceCopy(s, group, r, { lead: 'You are holding the light. Move it, watch the shadows change, then take the picture.' })}
      <div class="lx-roll" data-lx-roll hidden><ol data-lx-shots aria-label="Your photographs"></ol><a class="k-act" data-lx-save href="${r}assets/img/still/lattice-1.webp" download="cerevik-still-life.jpg">${icon('image')}<span>Save my photo</span></a></div>
    </div>
    <form class="k-desk lx-desk" data-lx-desk aria-label="Light and photograph the still life">
      <svg class="lx-plan" data-lx-plan viewBox="0 0 160 118" aria-hidden="true"><path class="lx-plan__beam" data-lx-beam/><circle class="lx-plan__set" cx="80" cy="56" r="13"/><circle class="lx-plan__ring" cx="80" cy="56" r="48"/><path class="lx-plan__cam" d="M71 106h18v10H71zM76 106l4-6 4 6z"/><circle class="lx-plan__lamp" data-lx-lamp r="8.500"/></svg>
      <div class="lx-set">${range('az', 'Direction', -125, 125, -50)}${range('el', 'Height', 12, 74, 38)}</div>
      <div class="lx-set">${range('soft', 'Softness', 0, 100, 12)}${range('warm', 'Warmth', 0, 100, 62)}</div>
      <div class="lx-more">${pick('lx', 'gobo', 'Light through', [['1', 'Carved screen'], ['2', 'Palm leaves'], ['0', 'Softbox']], '1')}
      <a class="k-act k-act--main" href="${r}contact.html?interest=photography" data-idea-link>${icon('arrowRight')}<span>Photograph our product</span></a></div>
      <button type="button" class="lx-shutter" data-lx-shutter><i aria-hidden="true"></i><span class="visually-hidden">Take the picture</span></button>
    </form>
  </div>
</section>`;
}

const FRAMES = ['Prawn, dip', 'Passion fruit', 'Oud, red', 'Glazed prawns', 'Onion rings', 'Chicken sandwich', 'Perfume, rain', 'Balsamic, pour', 'Red glaze, sauce', 'Pancakes', 'Berry drink', 'Dumpling, dip', 'Loaded fries', 'Perfume, hands', 'Burger, in hand', 'Cheese sticks', 'Oud, smoke', 'Roast, sliced', 'Parfait', 'Crispy bites', 'Perfume, amber', 'Prawn, fork', 'Fries, close', 'Grilled fillet'];
const PICKED = 14, RING = 'M8 52C4 20 34 2 60 6c30 4 38 34 30 58C82 90 40 100 20 84 6 72 6 44 24 22';

export function sheet(s, r) {
  const cell = i => [i % 6 * 100, (i / 6 | 0) * 100], mark = (i, d, k, sc = 1) => `<path pathLength="1" data-pr-mark="${k}" transform="translate(${cell(i)[0] + 50 - 50 * sc} ${cell(i)[1] + 50 - 50 * sc}) scale(${sc})" d="${d}"/>`;
  return `<section class="pr is-dark" data-pr aria-labelledby="pr-title">
  <div class="pr__stage" data-pr-stage>
    <div class="pr-room" data-pr-room aria-hidden="true">
      <div class="pr-sheet" data-pr-sheet>${FRAMES.map((t, i) => `<i class="pr-f" data-pr-f style="--c: ${i % 6}; --r: ${i / 6 | 0}"><em>${t}</em><b></b><u>${i + 1}</u></i>`).join('')}
        <svg class="pr-pencil" viewBox="0 0 600 400" preserveAspectRatio="none">${mark(3, 'M20 20 80 82M82 18 18 80', .5, .5)}${mark(9, 'M20 20 80 82M82 18 18 80', .5, .5)}${mark(20, 'M20 20 80 82M82 18 18 80', .5, .5)}${mark(8, RING, .52, .92)}${mark(16, RING, .54, .92)}${mark(PICKED, RING, .57, 1.06)}${mark(PICKED, RING, .6, 1.16)}</svg></div>
      <div class="pr-uses" data-pr-uses>
        <div class="pr-web" data-pr-use></div>
        <div class="pr-menu" data-pr-use><i></i><span>Menu</span><u></u><u></u><u></u><u></u></div>
        <div class="pr-post" data-pr-use><i></i><span>${icon('heart')}${icon('message')}${icon('send')}</span></div>
        <div class="pr-ad" data-pr-use><i></i><span>Hungry?</span></div>
        <div class="pr-line" data-pr-use>${icon('menu')}<span>The burger.</span><small>Tonight, until late.</small></div>
      </div>
      <div class="pr-one" data-pr-one><img src="${r}assets/img/studio/burger.webp" width="800" height="800" alt="" loading="lazy"><img src="${r}assets/img/studio/burger.webp" width="800" height="800" alt="" loading="lazy" data-pr-raw><i data-pr-wipe></i></div>
    </div>
    <div class="container pr__copy"><div class="pr__text">
      ${label('How it is made')}
      <h2 class="h2" id="pr-title">24 frames, one picture.</h2>
      ${stepList(s, 'data-pr-step')}
    </div></div>
  </div>
</section>`;
}
