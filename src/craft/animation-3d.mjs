import { existsSync } from 'node:fs';
import { icon, label } from '../helpers.mjs';
import { serviceCopy, stepList } from '../craft.mjs';
import { handmadeFilms, filmCard, WHEN, HOW, NO_AI } from './handmade.mjs';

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

/* Films from before AI. A name of a client or a studio stands here only when the film itself shows it. Covers: frames of the films.
   The words say what the work was made for, never that a client or an authority recommends us.
   Each film plays from our own web version (assets/film-pieces/3d-*, sizes in server/public-films.mjs). The id is the original in the owner's Drive. */
const GOV = 'Government project · Abu Dhabi, UAE';
const HANDMADE = [
  ['dubai', '1upvPoSRKxQEkt7dy98w_jBEJ-phUee_r', 60, 'Dubai in 3D', 'Real estate · Dubai, UAE', 'The skyline, the metro and the sea, in a film for 3R Real Estate.'],
  ['visitors', '1c25hUjzucomlg-LNZG4hzyDipOsPjfLv', 174, 'A Day at the Exhibition', GOV, 'Plants, displays and visitors share one bright hall.'],
  ['event-hall', '1amAN93Go1xXYBNI5iFnzveWopQy2JIKm', 235, 'The Virtual Event Hall', 'Virtual event space', 'A main event, a conference hall and a photo gallery under rings of light.'],
  ['environment', '1YnM7kzbow4RP8A8_qqv0dfI-7qYPWX9G', 409, 'The Environment Exhibition', GOV, 'A walk past every display in a hall about nature.'],
  ['agency', '1BewX14NSqdQq5mL1TR8-LsDU1bWuZtWg', 211, 'Inside a Creative Agency', 'Office tour · Abu Dhabi, UAE', 'The office of Excel Pixels, from the front desk to the last room.'],
  ['myth', '1ZqRuYwGH-r9FrC66U7ZHrYte14yeN2dU', 156, 'Explore the Myth', GOV, 'The exhibition hall lights up and the visitors arrive.'],
  ['media-office', '1N45GamoFY7gdD-JkEPGo03tP-aaZXy44', 60, 'Inside a Media Production Office', 'Office tour · Dubai, UAE', 'Cabilo Media Production, one room after another.']
];
export const handmade = r => handmadeFilms(r, {
  label: 'Handmade 3D', folder: 'handmade-3d', films: HANDMADE.map(([file, id, seconds, title, place, line]) => ({ file, id, media: `/media/3d-${file}.mp4`, seconds, title, place, line })),
  lead: 'We made the storyboards and everything else in these seven films ourselves. Your project can be made the same way: custom, by hand, without depending on AI.',
  keys: [WHEN, HOW, ['Storyboards', 'Made by us, for each project'], NO_AI],
  work: 'Project work for large companies in the United Arab Emirates, mostly government.',
  note: 'Some films show the name of Excel Pixels or Cabilo Media Production. These are the studios where we worked when we made them.'
});

/* More 3D films. The owner sent them later and did not say how old they are or how they were made, so they stay out of the handmade section.
   Both files are wide, 16:9. The names stand here because the films show them. They play in the window that the section above brings. */
const MORE = [
  ['privo', '1MPy2a1uysrUKIzqup1VsMiz7rwQm9VeP', 60, 'Glasses in Every Scene', 'Product film for PRIVO', 'On a desk, by the pool and on a yellow sports car.'],
  ['salam', '1wTQrESwq6uv9TV6VGzzF-fiAUgDIhyRf', 52, 'Welcome to Salam', 'Film for Salam Centre for Learning Difficulties', 'From the waiting room to the front desk, where the balloons are.']
];
export const moreFilms = r => `<section class="hm hm--more is-dark" id="more-films" aria-labelledby="more-films-title">
  <div class="container">
    ${label('More 3D films')}
    <h2 class="h2" id="more-films-title">A product. A place. All in 3D.</h2>
    <ul class="hm-grid" data-stagger>
      ${MORE.map(([file, id, seconds, title, place, line]) => ({ file, id, media: `/media/3d-${file}.mp4`, seconds, title, place, line })).map(filmCard(r, 'handmade-3d', () => true)).join('\n      ')}
    </ul>
  </div>
</section>`;
