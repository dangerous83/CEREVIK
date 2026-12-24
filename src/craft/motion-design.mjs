import { esc, icon, label } from '../helpers.mjs';
import { serviceCopy, range, text, act, stepList } from '../craft.mjs';
import { playerDialog, watchAttrs } from '../ai-projects.mjs';
import { clock } from './handmade.mjs';

/* Motion Design: one line drawn by the visitor becomes an animation, and the speed of their hand becomes its timing. */
const SHAPES = [
  ['ribbon', 'Ribbon', '<path d="M4 25C9 7 15 7 18 16s8 10 14-6" stroke-width="6"/>'],
  ['leaves', 'Leaves', '<path d="M5 26C12 25 24 20 31 7"/><path d="M13 23c-5-2-6-7-4-11 4 2 6 6 4 11ZM20 18c0-6 3-9 8-10 0 5-3 9-8 10ZM17 21c5 0 8 2 9 5-4 1-8-1-9-5Z" fill="currentColor"/>'],
  ['balls', 'Balls', '<circle cx="8" cy="24" r="3" fill="currentColor"/><circle cx="15" cy="16" r="4.500" fill="currentColor"/><circle cx="27" cy="11" r="6" fill="currentColor"/>'],
  ['words', 'Words', '<path d="M8 27 14 9l6 18M10 21h8M24 27V9h4a4.500 4.500 0 0 1 0 9h-4"/>']
];
const TIMES = [['hand', 'Your hand'], ['smooth', 'Smooth'], ['spring', 'Spring'], ['bounce', 'Bounce']];
const COLOURS = [['evergreen', 'Evergreen', ['#02150F', '#51D9B8', '#99EFD6']], ['emerald', 'Emerald', ['#05664F', '#99EFD6', '#EAFFF8']], ['jade', 'Jade', ['#0C5E49', '#EAFFF8', '#51D9B8']], ['deep', 'Deep green', ['#010504', '#05916F', '#51D9B8']]];

export function hero(s, group, r) {
  return `<section class="craft is-dark mo" data-mo aria-labelledby="craft-title">
  <div class="container mo__grid">
    ${serviceCopy(s, group, r, { lead: 'Draw one line. The speed of your hand becomes the timing of the animation.' })}
    <div class="mo-stage"><canvas data-mo-canvas role="img" aria-label="An animation made from the line you draw"></canvas><i class="mo-shade" aria-hidden="true"></i><p class="k-hint mo-hint" data-mo-hint>${icon('pen')}<span>Draw anywhere here.</span></p></div>
    <form class="k-desk mo-desk" data-mo-desk aria-label="Animate your line">
      <fieldset class="k-pick mo-shapes"><legend>Shape</legend><div>${SHAPES.map(([v, t, d], i) => `<label><input type="radio" name="mo-shape" value="${v}"${i ? '' : ' checked'}><span><svg viewBox="0 0 36 34" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>${t}</span></label>`).join('')}</div></fieldset>
      <fieldset class="k-pick mo-times"><legend>Timing</legend><div>${TIMES.map(([v, t], i) => `<label><input type="radio" name="mo-time" value="${v}"${i ? '' : ' checked'}><span><svg viewBox="-4 -12 68 56" aria-hidden="true"><path data-curve="${v}"/><circle r="4.500" cx="0" cy="40" data-dot="${v}"/></svg>${t}</span></label>`).join('')}</div></fieldset>
      <div class="mo-desk__mix">${range('copies', 'Repeat', 1, 9, 5, { out: true })}
        <fieldset class="k-pick mo-colours"><legend>Colours</legend><div>${COLOURS.map(([v, t, c], i) => `<label title="${esc(t)}"><input type="radio" name="mo-colour" value="${v}"${i ? '' : ' checked'} aria-label="${esc(t)}"><span style="background:${c[0]}"><i style="background:${c[1]}"></i><i style="background:${c[2]}"></i></span></label>`).join('')}</div></fieldset></div>
      <div class="mo-desk__word" data-mo-word hidden>${text('word', 'Your word', 'motion', { max: 14, attrs: 'data-mo-text' })}</div>
      <div class="mo-desk__acts">${act('surprise', 'Surprise me', 'sparkles')}${act('save', 'Save the clip', 'video')}<a class="k-act k-act--main" href="${r}contact.html?interest=motion-design" data-idea-link>${icon('arrowRight')}<span>Animate my brand</span></a></div>
    </form>
  </div>
</section>`;
}

/* CEREVIK's own three stories, all 9:16, in the owner's order. A new file: measure it first and put it with its shape.
   Covers (assets/img/motion-stories) and the short silent previews (assets/film-clips/moment-story-*.mp4) are cut from the same three films in their sharp 4:5 version
   (assets/film-clips/social-*.mp4) and set in the layout of the story. A press plays the story itself, from Drive. The preview is assets/js/motion-stories.js. */
const STORIES = [
  ['ai-film', '1JOjtKYlXH2wTehj4kpnR40tAit0oTNg9', 30, 'AI film, directed by people', 'One line of light runs through script, scene, light and motion, and becomes a film.'],
  ['websites', '1yaMk9qdKzxSLw_LVukFKxeIwkHDxZE-A', 30, 'Websites that work', 'A website is planned, designed, built and launched in front of your eyes.'],
  ['ideas', '16ku8UfZ5nzL99IQI46Lboi5S-tLavBq1', 30, 'Ideas, intelligence, impact', 'Moving words and three petals say what we bring to a brand.']
];
export function stories(r) {
  return `<section class="mx is-dark" id="stories" data-mx aria-labelledby="mx-title">
  <div class="container">
    <div class="mx__head">
      <div>${label('Our own motion design')}
      <h2 class="display" id="mx-title"><span>Three stories.</span> <em>Always moving.</em></h2></div>
      <p class="lead">Words, lines and pictures move together to tell one idea in 30 seconds. We made these for CEREVIK, in the tall shape of a phone. Press one to watch it here, with sound.</p>
    </div>
    <ul class="mx__row" tabindex="0" aria-label="Motion design stories">
      ${STORIES.map(([file, id, seconds, title, line]) => {
        const pic = `${r}assets/img/motion-stories/${file}`;
        return `<li><a class="mx-card" data-mx-clip="/media/moment-story-${file}.mp4" ${watchAttrs({ id: `story-${file}`, type: 'drive', shape: 'tall', url: `https://drive.google.com/file/d/${id}/view`, title })}>
        <span class="mx-card__pic"><img src="${pic}.webp" srcset="${pic}-sm.webp 540w, ${pic}.webp 1080w" sizes="(max-width: 760px) 72vw, 30vw" alt="" width="1080" height="1920" loading="lazy" decoding="async" draggable="false"><i class="mx-card__play" aria-hidden="true">${icon('play')}</i></span>
        <span class="mx-card__track" aria-hidden="true"><i></i></span>
        <span class="mx-card__kind"><span>Story for CEREVIK</span><span dir="ltr">${clock(seconds)}</span></span>
        <strong>${esc(title)}</strong>
        <span class="mx-card__line">${esc(line)}</span>
      </a></li>`; }).join('\n      ')}
    </ul>
  </div>
</section>
${playerDialog()}`;
}

const PRINCIPLES = [['ease', 'Easing'], ['lap', 'Overlap'], ['ant', 'Anticipation'], ['over', 'Overshoot'], ['blur', 'Motion blur']];
export function sting(s, r) {
  return `<section class="st is-dark" data-st aria-labelledby="st-title">
  <div class="st__stage" data-st-stage>
    <canvas class="st__art" data-st-art data-logo="${r}assets/brand/cerevik-logo-horizontal-dark.webp" aria-hidden="true"></canvas>
    <div class="container st__copy"><div class="st__text">
      ${label('How it is made')}
      <h2 class="h2" id="st-title">Our own logo sting, taken apart.</h2>
      ${stepList(s, 'data-st-step')}
      <fieldset class="st-switch" data-st-switch><legend>Switch the craft off and see what is missing.</legend><div>${PRINCIPLES.map(([v, t]) => `<label><input type="checkbox" value="${v}" checked><span>${t}</span></label>`).join('')}<button type="button" class="k-act" data-st-sound aria-pressed="false">${icon('volume')}<span>Sound</span></button></div></fieldset>
    </div></div>
  </div>
</section>`;
}
