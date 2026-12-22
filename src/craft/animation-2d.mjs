import { icon, label } from '../helpers.mjs';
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
