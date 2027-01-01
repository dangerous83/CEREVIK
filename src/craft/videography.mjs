import { icon, label } from '../helpers.mjs';
import { serviceCopy, pick, range, stepList } from '../craft.mjs';
import { handmadeFilms, WHEN } from './handmade.mjs';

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

/* The films play from our own copies (assets/film-pieces/videography-*, sizes in server/public-films.mjs), because Google's player showed some visitors a download screen. The id is the original in Drive.
   Films from about 4 to 6 years ago (one shows September 2022). A name stands here only when the film itself shows it, as the film spells it. Covers: frames of the films, cropped and graded.
   The film of the Sheikha shows her full name. The page leaves it out, so nobody reads the film as her recommendation. */
const FILMS = [
  ['sheikha', '1YpsnJBB2Ypx7Fub-3x8PvLwBHpAMi6L-', 60, 'A Sheikha Visits the Exhibition', 'Event film', 'She meets the exhibitors and stops beside a car in turquoise.'],
  ['gulf-bride', '1A-0MdYbHS3LTDUESRhbe16mPL-P6_tvE', 60, 'Gulf Bride', 'Event film', 'Jewellery, stands and runway shows, all in one minute.'],
  ['the-gulf-bride', '1Zcfeti3v-_GYiOd5r74NyAJau0FgJE_x', 60, 'The Gulf Bride: Luxurious Bridal Event', 'Event film', 'Gowns on a white runway, with the guests all around it.'],
  ['nada-fayyad', '1Eg-XqQTTfnJfBH1y8b_q49lEbC1p-Ugk', 59, 'Nada Fayyad Fashion Show', 'Fashion show', 'From the last touch of lipstick to the long white veil.'],
  ['dar-leliam', '1YrZgKJb8h2fzsez-TmLsrWLe8VXX4_wM', 60, 'Dar Leliam Fashion', 'Fashion show', 'Pink, lilac, blue and red: every gown brings its own colour.'],
  ['louzan', '1FOE0Vby1UhU5efrymOLPl0onOJtmWvK0', 60, 'Louzan on the Runway', 'Fashion show', 'Black capes, soft silver and a walk into the light.'],
  ['social-plan', '1q18H58khgVFZITecPB30PEIC6P1rezpG', 59, 'A Social Media Plan in One Minute', 'Studio film', 'A presenter, a studio and moving graphics make a plan easy to follow.']
];
export const films = r => handmadeFilms(r, {
  label: 'Films from our archive', title: ['Live moments.', 'No second take.'], id: 'films', look: ' vg-films', folder: 'videography-films',
  films: FILMS.map(([file, id, seconds, title, place, line]) => ({ file, id, media: `/media/videography-${file}.mp4`, seconds, title, place, line })),
  lead: 'A runway does not wait for the camera. These seven films show how we follow a fashion show, an event and a talk in the studio.',
  keys: [[WHEN[0], 'About 4 to 6 years ago'], ['What we filmed', 'Fashion shows, events and a studio talk'], ['Length', 'About one minute each']],
  work: 'Press a film to watch it right here, with sound.',
  note: 'Some films show the name of Cabilo. This is the studio where we worked when we made them.'
});
