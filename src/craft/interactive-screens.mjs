import { esc, icon, label, btn } from '../helpers.mjs';
import { INTERACTIVE_PROJECTS } from '../site.mjs';
import { crumbs, range, text } from '../craft.mjs';

/* Interactive Screens: a wall of light that answers the people in front of it (assets/js/screen-wall.js). */
const SHOWS = [['ink', 'Ink', 'Colour follows every step.'], ['garden', 'Garden', 'Stand still and flowers grow.'], ['echo', 'Echo', 'Your outline, again and again.'], ['words', 'Your word', 'Walk through the letters.']];

export function hero(r) {
  return `<section class="craft is-dark iw" data-iw aria-labelledby="craft-title">
  <div class="iw-hall" data-iw-hall><canvas class="iw-wall" data-iw-wall></canvas><canvas class="iw-people" data-iw-people role="img" aria-label="People walk past a giant screen that reacts to them"></canvas><i class="iw-shade" aria-hidden="true"></i></div>
  <div class="container iw__grid">
    <div class="craft__copy">
      ${crumbs(r, [[`${r}work.html`, 'Work'], ['', 'Interactive Screens']])}
      ${label('Interactive Screens')}
      <h1 class="display display--page" id="craft-title">A wall that notices you.</h1>
      <p class="page-hero__lead"><span class="iw-mouse">You are the person with the green outline. Move your mouse, and the wall answers wherever you point.</span><span class="iw-touch">Put your fingers on the wall. Every finger is a person, and the wall answers them all.</span></p>
    </div>
    <form class="k-desk iw-desk" data-iw-desk aria-label="Run the wall">
      <fieldset class="k-pick iw-shows"><legend>On the wall</legend><div>${SHOWS.map(([v, t, d], i) => `<label><input type="radio" name="iw-show" value="${v}"${i ? '' : ' checked'}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></fieldset>
      <div class="iw-desk__side"><div data-iw-word hidden>${text('word', 'Your word', 'HELLO', { max: 9, attrs: 'data-iw-text' })}</div>${range('people', 'Visitors', 0, 9, 5, { out: true })}</div>
      <a class="k-act k-act--main" href="${r}contact.html?interest=interactive-screens" data-idea-link>${icon('arrowRight')}<span>Plan our screen</span></a>
    </form>
  </div>
</section>`;
}

// Real projects, each on the kind of screen it was made for. A tall one stands on the floor as a kiosk, and its screen moves.
const HALL = {
  'ILS Summit': { shot: 'ils', kind: 'Event stage', line: 'A summit presentation that visitors steer themselves, from a live shipping network to the last slide.' },
  'HFGC Expo 2026': { shot: 'hfgc', tall: true, film: 'hfgc.mp4', kind: 'Touch kiosk', line: 'A welcome desk you can touch. Visitors find the team that suits them, meet the guest artists and ask the assistant.' },
  'ITSEC & SVG': { shot: 'command', kind: 'Touch wall', line: 'A command centre for two brands. Tap the core and its modules open.' }
};
export function hall(r) {
  return `<section class="hl is-dark" id="interactive-projects" data-hl aria-labelledby="hl-title">
  <div class="hl__stage" data-hl-stage>
    <div class="container hl__head">${label('Selected projects')}<h2 class="h2" id="hl-title">Walk past three of ours.</h2></div>
    <div class="hl-room" data-hl-room>
      <i class="hl-floor" aria-hidden="true"></i>
      ${INTERACTIVE_PROJECTS.map((p, i) => { const h = HALL[p.name], size = h.tall ? 'width="810" height="1440"' : 'width="1440" height="810"', pic = `src="${r}assets/img/screens/${h.shot}.webp" ${size}`; return `<article class="hl-stop${h.tall ? ' hl-stop--tall' : ''}" data-hl-stop="${i}"><a class="hl-screen" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(p.name)} (opens in a new tab)"><img ${pic} alt="${esc(p.name)} interactive screen" loading="lazy" decoding="async" draggable="false">${h.film ? `<video data-hl-film="${r}assets/img/screens/${h.film}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : ''}<span class="hl-screen__glass"></span></a>${h.tall ? '<i class="hl-foot" aria-hidden="true"></i>' : `<img class="hl-mirror" ${pic} alt="" loading="lazy" decoding="async" aria-hidden="true">`}</article>`; }).join('\n      ')}
    </div>
    <div class="container hl__texts">${INTERACTIVE_PROJECTS.map((p, i) => `<div class="hl-text" data-hl-text><p class="hl-text__kind">${HALL[p.name].kind}</p><h3 class="h3">${esc(p.name)}</h3><p>${HALL[p.name].line}</p>${btn({ href: p.url, text: 'Open the experience', ico: 'arrowUpRight', attrs: 'target="_blank" rel="noopener noreferrer"' })}</div>`).join('')}</div>
  </div>
</section>`;
}
