import { icon, label } from '../helpers.mjs';
import { readFileSync } from 'node:fs';
import { serviceCopy, stepList } from '../craft.mjs';

/* Video editing: the first screen is the film. One runner, eight camera positions (assets/js/runner.js), and the visitor cuts it to four bars of the CEREVIK theme song. */
const SONG = JSON.parse(readFileSync(new URL('../theme-song.json', import.meta.url), 'utf8'));
const SCISSORS = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6.500" r="2.700"/><circle cx="6" cy="17.500" r="2.700"/><path d="M8.300 8.100 20 17M8.300 15.900 20 7"/></svg>';
const PETALS = '<svg viewBox="-150 -150 300 300" aria-hidden="true"><path d="M74 19C-15 -2 -86 -18 -111 -25C-132 -31 -137 -46 -115 -68C-91 -89 -76 -98 -55 -88C-31 -75 12 -48 52 -30C59 -27 60 -11 74 19Z"/><path d="M74 19C94 26 112 -23 123 -67C131 -106 135 -133 113 -133C98 -134 77 -108 54 -85C29 -55 54 -31 74 19Z"/><path d="M74 19C38 5 4 22 -45 34C-85 45 -103 113 -78 123C-57 134 -31 137 -14 120C11 94 39 58 74 19Z"/></svg>';
const OPT = [['snap', 'On the beat'], ['grade', 'Colour'], ['sound', 'Sound']];

export function hero(s, group, r) {
  return `<section class="craft is-dark ve" data-ve data-cut="${SONG.cut}" data-beat="${SONG.beat}" data-hits="${SONG.hits.join(' ')}" aria-labelledby="craft-title">
  <div class="ve-stage" data-ve-stage><canvas data-ve-film role="img" aria-label="A short film: one runner, seen from eight camera positions"></canvas><div class="ve-end" data-ve-end aria-hidden="true">${PETALS}<span>Cut by you.</span></div></div>
  <div class="container ve__grid">
    ${serviceCopy(s, group, r, { lead: 'One runner, eight cameras. Cut whenever you feel it, and her stride carries across every cut.' })}
    <div class="k-desk ve-desk" data-ve-desk>
      <button type="button" class="ve-cut" data-ve-cut>${SCISSORS}<span data-ve-word>Start cutting</span></button>
      <canvas class="ve-track" data-ve-track tabindex="0" role="slider" aria-label="Timeline" aria-valuemin="0" aria-valuemax="16" aria-valuenow="0"></canvas>
      <div class="ve-tools"><div class="ve-opts" role="group" aria-label="Finish the edit">${OPT.map(([k, t]) => `<label><input type="checkbox" checked data-ve-opt="${k}"><span>${t}</span></label>`).join('')}</div>
      <p class="ve-hint" data-ve-hint aria-live="polite">Press the button, then cut on every beat you like.</p>
      <a class="k-act" href="${r}contact.html?interest=video-editing" data-idea-link>${icon('arrowRight')}<span>Edit our video</span></a></div>
    </div>
  </div>
</section>`;
}

const CLIPS = [['dune', 0, 11], ['feet', 11, 8], ['city', 19, 13], ['face', 32, 8], ['track', 40, 13], ['tunnel', 53, 14], ['stairs', 67, 14], ['finish', 81, 19]];
export function timeline(s) {
  return `<section class="tl is-dark" data-tl aria-labelledby="tl-title">
  <div class="tl__stage" data-tl-stage>
    <div class="tl-room" data-tl-room aria-hidden="true">
      <div class="tl-plane" data-tl-plane><i class="tl-row"></i><i class="tl-row"></i><i class="tl-row"></i><i class="tl-row"></i>
        ${[['Run.', 4, 13], ['Further.', 34, 17], ['Together.', 83, 15]].map(([t, l, w]) => `<b class="tl-word" data-tl-word style="--l: ${l}%; --w: ${w}%">${t}</b>`).join('')}
        ${CLIPS.map(([n, l, w]) => `<i class="tl-clip" data-tl-clip="${n}" style="--l: ${l}%; --w: ${w}%"><canvas></canvas><canvas data-tl-raw></canvas></i>`).join('')}
        <canvas class="tl-wave" data-tl-wave></canvas><canvas class="tl-wave tl-wave--b" data-tl-wave></canvas><u class="tl-head" data-tl-head></u></div>
      <div class="tl-out" data-tl-out>${[['wide', 'Website'], ['tall', 'Stories'], ['square', 'Feed'], ['post', 'Adverts']].map(([k, t]) => `<figure class="tl-${k}" data-tl-frame><canvas></canvas><figcaption>${t}</figcaption></figure>`).join('')}</div>
    </div>
    <div class="container tl__copy"><div class="tl__text">
      ${label('How it is made')}
      <h2 class="h2" id="tl-title">Inside the timeline.</h2>
      ${stepList(s, 'data-tl-step')}
    </div></div>
  </div>
</section>`;
}
