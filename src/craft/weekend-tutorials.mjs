import { icon, label } from '../helpers.mjs';
import { serviceCopy, stepList } from '../craft.mjs';

/* Weekend Tutorials: a design class that takes a minute. Four drills, a score, and a ticket (assets/js/weekend.js). */
const DRILLS = [['space', 'Space'], ['crop', 'Crop'], ['colour', 'Colour'], ['curve', 'Curve']];

export function hero(s, group, r) {
  return `<section class="craft is-dark wk" data-wk aria-labelledby="craft-title">
  <div class="wk-paper" data-wk-paper></div>
  <div class="container wk__grid">
    ${serviceCopy(s, group, r, { lead: 'Take a class right now. Four small drills, about a minute, and your eye gets a score.' })}
    <div class="wk-class" data-wk-class>
      <div class="wk-tabs" role="group" aria-label="Drills">${DRILLS.map(([k, t], i) => `<button type="button" data-wk-tab="${k}"${i ? '' : ' aria-current="step"'}><i>${i + 1}</i><span>${t}</span><b data-wk-mark></b></button>`).join('')}</div>
      <div class="wk-board" data-wk-board>
        <div class="wk-drill is-on" data-wk-drill="space"><p class="wk-ask">Move the A and the V until all three gaps feel equal.</p><canvas class="wk-gaps" data-wk-gaps aria-hidden="true"></canvas><div class="wk-word" data-wk-word role="group" aria-label="WAVY">${[...'WAVY'].map((c, i) => i === 1 || i === 2 ? `<em aria-hidden="true">${c}</em><button type="button" data-wk-letter="${i}" aria-label="Move the letter ${c} with the arrow keys">${c}</button>` : `<span data-wk-letter="${i}">${c}</span>`).join('')}</div></div>
        <div class="wk-drill" data-wk-drill="crop"><img src="${r}assets/img/shots/desert-emerald.webp" width="1600" height="900" alt="A traveller in a long cloak on a dune, with a small sun and a tall ring of light" loading="lazy"><div class="wk-frame" data-wk-frame tabindex="0" role="group" aria-label="Crop. Move it with the arrow keys"><i></i></div><div class="wk-frame wk-frame--best" data-wk-best aria-hidden="true"></div><p class="wk-ask">Drag the frame to the strongest picture.</p></div>
        <div class="wk-drill" data-wk-drill="colour"><i class="wk-half" data-wk-goal></i><i class="wk-half" data-wk-mine></i><p class="wk-ask">Match the two halves until the line disappears.</p><div class="wk-mix"><label><span>Hue</span><input type="range" min="0" max="360" value="180" data-wk-hue></label><label><span>Strength</span><input type="range" min="0" max="100" value="30" data-wk-chroma></label></div></div>
        <div class="wk-drill" data-wk-drill="curve"><p class="wk-ask">Pull the two handles until your line covers the dashed one.</p><svg viewBox="0 0 600 400" data-wk-pen role="group" aria-label="A curve with two handles"><g data-wk-bloom></g><path class="wk-ghost" data-wk-ghost/><path class="wk-line" data-wk-line/><path class="wk-arm" data-wk-arm/><rect class="wk-node" x="-6" y="-6" width="12" height="12" data-wk-a/><rect class="wk-node" x="-6" y="-6" width="12" height="12" data-wk-b/><circle class="wk-handle" r="13" tabindex="0" role="button" aria-label="First handle. Move it with the arrow keys" data-wk-h="0"/><circle class="wk-handle" r="13" tabindex="0" role="button" aria-label="Second handle. Move it with the arrow keys" data-wk-h="1"/></svg></div>
        <div class="wk-drill wk-end" data-wk-drill="ticket"><div class="wk-ticket" data-wk-ticket><div class="wk-ticket__main"><p>Your eye</p><strong data-wk-total>0</strong><ul>${DRILLS.map(([k, t]) => `<li><span>${t}</span><i data-wk-bar="${k}"></i></li>`).join('')}</ul></div><div class="wk-ticket__stub"><p>Start with</p><strong data-wk-first>Space</strong><small>Weekend class, live online</small></div></div></div>
      </div>
      <div class="wk-foot"><p class="wk-say" data-wk-say aria-live="polite">Your tutor is watching. Take your time.</p><button type="button" class="k-act k-act--main" data-wk-check><span data-wk-go>Check</span>${icon('arrowRight')}</button><a class="k-act k-act--main" href="${r}contact.html?interest=weekend-tutorials" data-idea-link hidden><span>Ask for the next date</span>${icon('arrowRight')}</a></div>
    </div>
  </div>
</section>`;
}

export function live(s) {
  return `<section class="cl is-dark" data-cl aria-labelledby="cl-title">
  <div class="cl__stage" data-cl-stage>
    <div class="cl-room" data-cl-room aria-hidden="true">
      ${['Logo', 'Video editing', 'Poster', 'AI images', 'Colour'].map(t => `<b class="cl-topic" data-cl-topic>${t}</b>`).join('')}
      ${[0, 1, 2, 3, 4, 5].map(() => '<canvas class="cl-wall" data-cl-wall></canvas>').join('')}
      <div class="cl-sheet" data-cl-sheet><i class="cl-sun" data-cl-sun></i><strong data-cl-head>Slow Sunday</strong><small data-cl-line>Music in the garden, from ten.</small><u data-cl-grid></u></div>
      ${[['tutor', 'Tutor'], ['you', 'You'], ['mate', 'Classmate']].map(([k, t]) => `<div class="cl-hand cl-hand--${k}" data-cl-hand="${k}"><svg viewBox="0 0 24 24"><path d="M4 3l16 7-7 2.500L10 20z"/></svg><span>${t}</span>${k === 'tutor' ? '<q data-cl-say></q>' : ''}</div>`).join('')}
    </div>
    <div class="container cl__copy"><div class="cl__text">
      ${label('How it is made')}
      <h2 class="h2" id="cl-title">One class, from blank page to wall.</h2>
      ${stepList(s, 'data-cl-step')}
    </div></div>
  </div>
</section>`;
}
