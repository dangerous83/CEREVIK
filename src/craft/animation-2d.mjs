import { icon, esc, label } from '../helpers.mjs';
import { playerDialog, watchAttrs } from '../ai-projects.mjs';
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
   The words say what the work was made for, never that the center recommends us. Covers: frames of the films. */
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
const KEYS = [['When we made them', 'About 5 to 6 years ago'], ['How we made them', 'By hand, in After Effects'], ['AI used', 'None. It was before AI']];
const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;

export function handmade(r) {
  const card = ([file, id, seconds, title, line], i) => {
    const pic = `${r}assets/img/handmade/${file}`;
    return `<li class="hm-card" data-reveal>
        <a class="hm-card__link" ${watchAttrs({ id: file, type: 'drive', url: `https://drive.google.com/file/d/${id}/view`, title })} aria-label="Watch ${esc(title)}">
          <span class="hm-card__pic"><img src="${pic}.webp" srcset="${pic}-sm.webp 640w, ${pic}.webp 1200w" sizes="(max-width: 700px) 92vw, ${i < 2 ? '48vw' : '31vw'}" alt="" width="1200" height="675" loading="lazy" decoding="async"><span class="hm-card__play">${icon('play')}</span><span class="hm-card__time">${clock(seconds)}</span></span>
          <span class="hm-card__place">${PLACE}</span>
          <strong>${esc(title)}</strong>
          <span class="hm-card__line">${esc(line)}</span>
        </a>
      </li>`;
  };
  return `<section class="hm is-dark" id="handmade" aria-labelledby="hm-title">
  <div class="container">
    ${label('Handmade animation')}
    <div class="hm__head">
      <h2 class="display" id="hm-title"><span>Made by hand.</span> <em>Before AI.</em></h2>
      <p class="lead">We set every movement in these eight films ourselves, one keyframe at a time. We use AI today, and we can still make yours completely by hand.</p>
    </div>
    <dl class="hm-track">${KEYS.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <p class="hm__gov">Government project work, mostly in Abu Dhabi, United Arab Emirates.</p>
    <ul class="hm-grid" data-stagger>
      ${HANDMADE.map(card).join('\n      ')}
    </ul>
  </div>
</section>
${playerDialog()}`;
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
