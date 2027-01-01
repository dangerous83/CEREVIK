import { icon, esc, label } from '../helpers.mjs';
import { watchAttrs } from '../ai-projects.mjs';
import { handmadeFilms, clock, WHEN, HOW, NO_AI } from './handmade.mjs';
import { serviceCopy, range, pick, text, act, stepList } from '../craft.mjs';

/* 2D Animation: the visitor directs Bo, an original character drawn new for every frame (assets/js/bo.js). */
const face = d => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><circle cx="16" cy="16" r="13"/>${d}</svg>`;
const SAD = face('<path d="M10 22c3-4 9-4 12 0M10 13h.01M22 13h.01"/>'), GLAD = face('<path d="M9.500 18c1 8 12 8 13 0ZM11 12h.01M21 12h.01"/>');

export function hero(s, group, r) {
  return `<section class="craft is-dark td" data-td aria-labelledby="craft-title">
  <div class="td-stage" data-td-stage>
    <canvas data-td-canvas role="img" aria-label="Bo, a small green character, walks through a landscape made of paper"></canvas><i class="td-shade" aria-hidden="true"></i>
    <button type="button" class="td-grab" data-td-grab aria-label="Pick Bo up, or press to make Bo jump"></button>
    <p class="td-say" data-td-bubble aria-live="polite" hidden></p>
    <p class="k-hint td-hint" data-td-hint>${icon('target')}<span>Pick Bo up.</span></p>
  </div>
  <div class="container td__grid">
    ${serviceCopy(s, group, r, { lead: 'Meet Bo. Change the mood and the whole story changes with it: the walk, the face, even the weather.' })}
    <form class="k-desk td-desk" data-td-desk aria-label="Direct Bo">
      <div class="td-mood">${SAD}${range('mood', 'Mood', -100, 100, -90, { out: true })}${GLAD}</div>
      ${range('weight', 'Weight', -100, 100, 0, { low: 'Light', high: 'Heavy' })}
      ${pick('td', 'fps', 'Drawings per second', [['8', '8'], ['12', '12'], ['24', '24']], '24', { cls: 'td-fps' })}
      <div class="td-line">${text('line', 'Bo says', 'Big ideas can be simple.', { max: 60, attrs: 'data-td-text' })}${act('say', 'Say it', 'volume')}</div>
      <div class="td-acts">${act('jump', 'Jump', 'arrowUp')}<a class="k-act k-act--main" href="${r}contact.html?interest=2d-animation" data-idea-link>${icon('arrowRight')}<span>Create our character</span></a></div>
    </form>
  </div>
</section>`;
}

/* Films from before AI, animated by hand in After Effects. Each one was made for a project of Tadweer, the Abu Dhabi Waste Management Center: its name is in every film.
   The words say what the work was made for, never that the center recommends us. Covers: frames of the films.
   Each film plays from our own web version (assets/film-pieces/2d-*, sizes in server/public-films.mjs). The id is the original in the owner's Drive. */
const PLACE = 'Government project · Abu Dhabi, UAE';
const HANDMADE = [
  ['ants', '11otzRrSvWTnsavYhDBrQFr0tvOTB61sS', 85, 'How to Protect Your House from Ants', 'Two ants bring the music, a pest control team brings the answer.'],
  ['farm-sketch', '1aTxrsNuHg1ydWIMRKJk97EJj497NfG3O', 101, 'Farm Waste and Pests', 'A hand sketches a farm, and the drawing turns into the real place.'],
  ['recycling', '1RNEI-1cmB2mbEpePlWBwATvPR8nxlJZK', 101, 'Recycling Centers', 'Where do old batteries and devices go? A couple finds out.'],
  ['pest-adventures', '11cZx3Z8JJA_VNqGFAkCX2UC_oQROjxYl', 365, 'Pest Adventures', 'A family comes home from a trip, and somebody has moved in.'],
  ['furniture', '1SE-R-RwGT6R1jhLsxoYlqTxtLGXaRIk4', 108, 'Out with the Old Furniture', 'Abu Salem learns the easy way to let go of an old sofa.'],
  ['pests-at-home', '1u_OZvDZh5_tsACSxWSMKlXQBjJYwUeUd', 283, 'Protect Your Family and Home from Pests', 'One house, one garden and every place where pests hide.'],
  ['pesticides', '1SDhe1_LZ42ZvEBjP7X5mjRYyLFu5GbZt', 111, 'The Safe Use of Pesticides', 'Clear rules for a product that can harm you.'],
  ['work-safety', '1JIK7cnpoaL5wBkLpNk05nrsnfumOtcLR', 298, 'Safety at Work', 'Chemicals, electricity, heavy loads and summer heat, explained for the crew.']
];
export const handmade = r => handmadeFilms(r, {
  label: 'Handmade animation', folder: 'handmade', films: HANDMADE.map(([file, id, seconds, title, line]) => ({ file, id, media: `/media/2d-${file}.mp4`, seconds, title, line, place: PLACE })),
  lead: 'We set every movement in these eight films ourselves, one keyframe at a time. We use AI today, and we can still make yours completely by hand.',
  keys: [WHEN, HOW, NO_AI],
  work: 'Government project work, mostly in Abu Dhabi, United Arab Emirates.'
});

/* More 2D films, sorted by the shape of the file: wide ones in a grid, tall ones in their own row. Measure a new file before you choose its list; each list keeps the owner's order.
   Ruwais and SecureVisa Group are named because the films show those names; nothing here says that they recommend us. Covers: frames of the films (assets/img/motion-films).
   They play in the window that the section above brings (playerDialog). */
const RUWAIS = 'Awareness film · Ruwais, UAE', SVG = 'Vertical video for SecureVisa Group';
const WIDE = [
  ['road-safety', '1w5rTiRxkVhfGIRZ16Tsbkmv5RO7IMn7-', 92, RUWAIS, 'Road Safety Rules for Kids', 'When to stop, when to go and where to cross the street.'],
  ['waste', '1QaEIH0aNfhpScSUOXYyzkl1Hy_718zDL', 127, RUWAIS, 'Waste Reduction and Recycling', 'Where our waste goes, and what recycling can save.'],
  ['first-aid', '1kjN-x5tsARLKxJv8lSHRp2fWo9P3W25B', 99, RUWAIS, 'First Aid Basics', 'Cuts, choking and heat: what to do in the first minutes.'],
  ['covid', '1dta8SSr7fxUwlMdBOHaOnarrXxLbpIIR', 97, RUWAIS, 'Covid-19: Know the Signs', 'The symptoms to look for, and the habits that protect everyone.'],
  ['twice', '1SBnhdxDCZTFNt4aSMuDGdm4NysQmzTIc', 47, 'Logo animation', 'Twice', 'Circles and ribbons move until they become a logo.']
];
const TALL = [
  ['dominica', '1yxLT2hpL_7tEPOlkDtP1IAW46DqUwcSz', 113, SVG, 'The Dominica Passport', 'A turning globe and flat characters explain a second passport.'],
  ['dubai-awaits', '1zurdXbFRkdWbbYW2hlzww_ow6IvWDxm9', 40, SVG, 'Dubai Awaits', 'Big moving words, for people who want to start a company.']
];
export function moreFilms(r) {
  const card = tall => ([file, , seconds, place, title, line], i) => {
    const pic = `${r}assets/img/motion-films/${file}`, [w, h, sm] = tall ? [720, 1280, 432] : [1200, 675, 640];
    const sizes = tall ? '(max-width: 700px) 45vw, 340px' : `(max-width: 700px) 92vw, ${i < 2 ? '48vw' : '31vw'}`;
    return `<li class="hm-card${tall ? ' hm-card--tall' : ''}" data-reveal>
        <a class="hm-card__link" ${watchAttrs({ id: file, type: 'site', shape: tall ? 'tall' : '', url: `/media/2d-${file}.mp4`, title })}>
          <span class="hm-card__pic"><img src="${pic}.webp" srcset="${pic}-sm.webp ${sm}w, ${pic}.webp ${w}w" sizes="${sizes}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"><span class="hm-card__play">${icon('play')}</span><span class="hm-card__time">${clock(seconds)}</span></span>
          <span class="hm-card__place">${place}</span>
          <strong>${esc(title)}</strong>
          <span class="hm-card__line">${esc(line)}</span>
        </a>
      </li>`;
  };
  return `<section class="hm mf is-dark" id="more-films" aria-labelledby="mf-title">
  <div class="container">
    ${label('More 2D films')}
    <h2 class="h2" id="mf-title">Wide for screens. Tall for phones.</h2>
    <div class="mf__shape"><h3>Wide films</h3><span dir="ltr">16:9</span></div>
    <ul class="hm-grid" data-stagger>
      ${WIDE.map(card(false)).join('\n      ')}
    </ul>
    <div class="mf__phones">
      <div><div class="mf__shape"><h3>Tall videos</h3><span dir="ltr">9:16</span></div><p>Made for stories, reels and every screen you hold upright.</p></div>
      <ul class="mf__tall" data-stagger>
      ${TALL.map(card(true)).join('\n      ')}
      </ul>
    </div>
  </div>
</section>`;
}

export function passes(s) {
  return `<section class="lt is-dark" data-lt aria-labelledby="lt-title">
  <div class="lt__stage" data-lt-stage>
    <canvas class="lt__art" data-lt-art aria-hidden="true"></canvas>
    <div class="container lt__copy"><div class="lt__text">
      ${label('How it is made')}
      <h2 class="h2" id="lt-title">One jump, from script to screen.</h2>
      ${stepList(s, 'data-lt-step')}
      <div class="lt-split" data-lt-split><p class="k-hint">${icon('eye')}<span>Drag the lines to compare pencil, ink and paint.</span></p><label><span>Pencil and ink</span><input type="range" min="0" max="100" value="45" data-lt-cut="0"></label><label><span>Ink and paint</span><input type="range" min="0" max="100" value="58" data-lt-cut="1"></label></div>
    </div></div>
  </div>
</section>`;
}
