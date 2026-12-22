import { AI_PROJECTS, playerDialog } from './ai-projects.mjs';
import { PRIVATE_FILMS, screeningDialog } from './private-films.mjs';
import { serviceDoor } from './films.mjs';
import { esc, icon, btn, label, plain, sectionHead } from './helpers.mjs';

/* The AI Video page. A visitor directs one shot, and that same shot returns
   further down to show how a film is made. Drawing: assets/js/shot.js,
   behaviour: assets/js/ai-video.js. */

// Each choice carries the sentence it adds to the prompt.
export const SHOT = {
  world: ['World', [
    ['desert', 'Desert', 'A lone traveller walks a dune crest towards a buried ring.'],
    ['city', 'City', 'A stranger walks home through a rain-soaked avenue.'],
    ['product', 'Product', 'A perfume bottle stands in dark water, wrapped in silk.'],
    ['ocean', 'Deep sea', 'A giant jellyfish drifts through shafts of light.']
  ]],
  light: ['Lighting', [
    ['emerald', 'Emerald', 'Emerald night, calm and dreamlike.'],
    ['golden', 'Golden hour', 'Golden hour, warm and slow.'],
    ['blue', 'Blue hour', 'Blue hour, cold and quiet.'],
    ['neon', 'Neon', 'Neon night, magenta and cyan.']
  ]],
  lens: ['Lens', [
    ['wide', '24 mm', 'Shot on a 24 mm lens, wide and deep.'],
    ['normal', '50 mm', 'Shot on a 50 mm lens, close to the human eye.'],
    ['close', '85 mm', 'Shot on an 85 mm lens, the background melts away.']
  ]],
  move: ['Camera', [
    ['push', 'Push in', 'The camera pushes in slowly.'],
    ['orbit', 'Orbit', 'The camera circles the subject.'],
    ['crane', 'Crane up', 'The camera rises to reveal the scale.'],
    ['hand', 'Handheld', 'Handheld, close and alive.']
  ]],
  format: ['Format', [
    ['16x9', '16:9', 'Widescreen, 16:9.'],
    ['9x16', '9:16', 'Vertical, 9:16.'],
    ['1x1', '1:1', 'Square, 1:1.']
  ]]
};
const FIRST = { world: 'desert', light: 'emerald', lens: 'wide', move: 'push', format: '16x9' };
const MOVES = {
  push: '<path d="M3 7V4h4M21 7V4h-4M3 17v3h4M21 17v3h-4"/><path d="M8 12h8m-3-3 3 3-3 3"/>',
  orbit: '<circle cx="12" cy="12" r="2.2"/><path d="M20 12c0 2.6-3.6 4.6-8 4.6S4 14.6 4 12s3.6-4.6 8-4.6c2.300 0 4.400.5 5.800 1.400"/><path d="m18.400 5.600-.4 3.400-3.300-.5"/>',
  crane: '<path d="M12 20V5m-5 5 5-5 5 5"/><path d="M5 20h14"/>',
  hand: '<path d="M3 13c2-5 3.500-5 5 0s3 5 4.500 0 3-5 4.500 0 2.200 3.500 4 1"/>'
};
const still = (r, world, light, size = '') => `${r}assets/img/shots/${world}-${light}${size}.webp`;

function choice(group, value, name, line, r) {
  const extra = group === 'world' ? `<img src="${still(r, value, FIRST.light, '-sm')}" alt="" width="240" height="135" loading="lazy" decoding="async" data-thumb="${value}">`
    : group === 'light' ? `<i class="desk__swatch desk__swatch--${value}"></i>`
    : group === 'move' ? `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MOVES[value]}</svg>`
    : group === 'format' ? `<i class="desk__ratio desk__ratio--${value}"></i>` : '';
  return `<label class="desk__opt"><input type="radio" name="shot-${group}" value="${value}"${FIRST[group] === value ? ' checked' : ''} data-line="${esc(line)}"><span>${extra}<b>${esc(name)}</b></span></label>`;
}

export function directorStage(s, group, r) {
  return `<section class="set is-dark" data-set aria-labelledby="set-title">
  <div class="set__stage" data-set-stage>
    <div class="set__still" data-still aria-hidden="true"><img src="${still(r, FIRST.world, FIRST.light)}" alt="" width="1600" height="900" fetchpriority="high" decoding="async"></div>
    <canvas class="set__film" data-film aria-hidden="true"></canvas>
    <div class="gate" data-gate aria-hidden="true">
      <i></i><i></i><i></i><i></i>
      <span class="gate__rec"><b></b><span data-timecode>00:00:00:00</span></span>
      <span class="gate__info"><span data-gate-lens>24 mm</span><span data-gate-take>01</span></span>
      <span class="gate__step" data-gate-step></span>
    </div>
    <div class="set__shade" data-shade aria-hidden="true"></div>
    <div class="container set__title" data-set-title>
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}services.html">Services</a></li><li><span aria-current="page">${esc(s.title)}</span></li></ol></nav>
      ${label(group.title)}
      <h1 class="display display--page" id="set-title">${plain(s.h1)}</h1>
      <p class="page-hero__lead">${esc(s.intro)}</p>
      <div class="page-hero__actions">${btn({ href: '#direct', text: 'Direct a shot', ico: 'video', attrs: 'data-direct' })}${btn({ href: '#ai-projects', text: 'Watch our films', variant: 'ghost', ico: 'play' })}</div>
      <p class="set__live"><i></i>Not a video. This scene is drawn live in your browser.</p>
    </div>
    <form class="container desk" id="direct" data-desk aria-label="Direct a shot">
      <div class="desk__screen" data-monitor></div>
      <div class="desk__panel">
        <h2 class="desk__title">You are the director.</h2>
        <p class="desk__lead">Change one thing and the shot rebuilds itself out of noise, the way AI video is made.</p>
        <div class="desk__tabs" data-tabs>${Object.entries(SHOT).map(([key, [name]], i) => `<button type="button" data-tab="${key}" aria-pressed="${i === 0}">${name}</button>`).join('')}</div>
        ${Object.entries(SHOT).map(([key, [name, options]], i) => `<fieldset class="desk__group desk__group--${key}${i === 0 ? ' is-on' : ''}" data-group="${key}">
          <legend>${name}</legend>
          <div>${options.map(o => choice(key, ...o, r)).join('')}</div>
        </fieldset>`).join('\n        ')}
      </div>
      <div class="desk__foot">
        <p class="desk__prompt"><span class="sr-only">Prompt</span><span data-prompt></span></p>
        <div class="desk__go">
          <button type="button" class="btn btn--ghost" data-surprise><span class="btn__text">Surprise me</span><span class="btn__ico">${icon('sparkles')}</span></button>
          <a class="btn btn--primary" href="${r}contact.html?interest=ai-video" data-send><span class="btn__text">Make this shot with us</span><span class="btn__ico">${icon('arrowRight')}</span></a>
        </div>
      </div>
    </form>
  </div>
</section>`;
}

const duration = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
export function screeningRoom(r) {
  return `<section class="section private-films is-dark" id="private-ai-films" aria-labelledby="private-films-title">
  <div class="room__glow" data-room-glow aria-hidden="true"></div>
  <div class="container">
    ${sectionHead({ label: 'Made for NEXO TV', title: '<span id="private-films-title">Realistic AI. Cinematic storytelling.</span>', lead: 'Ten AI films with realistic characters, expressive performances and cinematic detail. We made them as part of the NEXO TV project, and NEXO TV owns them.' })}
  </div>
  <div class="room" data-room>
    <div class="room__track" data-room-track data-native-x>
      ${PRIVATE_FILMS.map(f => `<article class="room__item" data-room-item>
        <button type="button" class="private-film__open" data-private-film="${f.id}" data-film-title="${esc(f.title)}" aria-label="Watch ${esc(f.title)}" aria-haspopup="dialog">
          <span class="room__poster"><img src="${r}${f.poster}" alt="${esc(f.title)} — scene from the film" width="${f.width}" height="${f.height}" loading="lazy" decoding="async"><span class="room__play" aria-hidden="true">${icon('play')}</span><span class="room__time">${duration(f.duration)}</span></span>
        </button>
      </article>`).join('\n      ')}
    </div>
  </div>
  <div class="container room__bar">
    <button class="icon-btn" type="button" data-room-prev aria-label="Previous film">${icon('arrowRight')}</button>
    <p aria-live="polite"><b data-room-title>${esc(PRIVATE_FILMS[0].title)}</b><span><span data-room-count>1</span> / ${PRIVATE_FILMS.length}</span></p>
    <button class="icon-btn" type="button" data-room-next aria-label="Next film">${icon('arrowRight')}</button>
  </div>
  <div class="container"><p class="room__note">${icon('film')}<span>All ten films are owned by NEXO TV.</span> <a href="${r}contact.html?interest=ai-video">Ask us about a film like this</a></p></div>
  <noscript><p class="private-film-note container">Please enable JavaScript to watch the films, or write to <a href="mailto:info@cerevik.com">info@cerevik.com</a>.</p></noscript>
</section>
${screeningDialog()}`;
}

// The order puts the strongest covers first. Films whose source link is broken stay out.
const KINDS = { story: 'Stories', brand: 'Brand films', motion: 'Motion & reels' };
const ORDER = ['Two Souls, One Heartbeat', 'Alcon Mobile', 'SecureVisa — DFSA & DIFC Licensing', 'White Label Crypto Platform, gold', 'ASIN - Band Rock Group', 'Story of Bishop Aldrin Palanca — PMCC Fourth Watch', 'UAE Flag Day — United Arab Emirates', "Father's Day Tribute", 'Story of Prysbeter Elleza Palanca'];
const kindOf = t => /story|tribute|flag day|asin|our home|two souls/i.test(t) ? 'story' : /securevisa|alcon|crypto/i.test(t) ? 'brand' : 'motion';
// These covers already carry their title in the artwork.
const TITLED = /securevisa|father/i;
const rank = p => { const i = ORDER.indexOf(p.title); return i < 0 ? 99 : i; };
const play = (p, r) => p.page ? `href="${r}${p.page}" aria-label="Watch ${esc(p.title)}"` : `href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" data-ai-project data-player-type="${p.type}" data-title="${esc(p.title)}" aria-label="Watch ${esc(p.title)}" aria-haspopup="dialog"`;

// The three ways in, one for each reason to look for an AI film.
const DOORS = [['ai-brand-films', 'two-souls-one-heartbeat', 'Brand films', 'The story of a company, a founder or a launch, told like cinema.'], ['ai-commercials', 'alcon-mobile', 'Commercials and product films', 'One idea in a few seconds, cut for every screen.'], ['ai-video-dubai', 'securevisa-licensing-ads', 'For Dubai and the UAE', 'Films for English and Arabic audiences, and the rules to know.']];
export function filmDoors(r) {
  return `<section class="section section--tight is-dark doors" aria-labelledby="doors-h">
  <div class="container">
    <h2 class="h2 doors__title" id="doors-h">What should your film do?</h2>
    <div class="fc-row">${DOORS.map(([to, film, title, line]) => serviceDoor(to, film, title, line, r)).join('')}</div>
  </div>
</section>`;
}

export function filmWall(r) {
  const films = AI_PROJECTS.filter(p => !p.unavailable), reel = films.find(p => p.featured), rest = films.filter(p => !p.featured).sort((a, b) => rank(a) - rank(b));
  return `<section class="section wall-section" id="ai-projects" aria-labelledby="ai-projects-title">
  <div class="container">
    ${sectionHead({ label: 'AI video projects', title: '<span id="ai-projects-title">Stories brought to life with AI.</span>', lead: 'Every cover below starts as noise and develops into a frame. Choose one to watch the film.' })}
    <p class="fp-links"><a class="link-arrow" href="${r}films.html">Five films with their own page ${icon('arrowRight')}</a></p>
    <a class="wall__reel" ${play(reel, r)} data-develop-cover>
      <img src="${r}${reel.thumbnail}" alt="${esc(reel.title)} — video cover" width="${reel.width}" height="${reel.height}" loading="lazy" decoding="async">
      <span class="wall__caption"><span>Featured film</span><b>${esc(reel.title)}</b></span><span class="wall__play" aria-hidden="true">${icon('play')}</span>
    </a>
    <div class="wall__filters" data-wall-filters role="group" aria-label="Filter films"><button type="button" class="chip is-active" data-kind="all" aria-pressed="true">All films</button>${Object.entries(KINDS).map(([k, t]) => `<button type="button" class="chip" data-kind="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
    <div class="wall" data-wall>
      ${rest.map((p, i) => `<a class="wall__item${i > 9 ? ' is-later' : ''}${TITLED.test(p.title) ? ' is-titled' : ''}" ${play(p, r)} data-kind="${kindOf(p.title)}" data-develop-cover>
        <img src="${r}${p.thumbnail}" alt="${esc(p.title)} — video cover" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">
        <span class="wall__caption"><b>${esc(p.title)}</b></span><span class="wall__play" aria-hidden="true">${icon('play')}</span>
      </a>`).join('\n      ')}
    </div>
    <div class="center-actions"><button type="button" class="btn btn--ghost" data-wall-more><span class="btn__text">Show all films</span><span class="btn__ico">${icon('plus')}</span></button></div>
  </div>
</section>
${playerDialog()}`;
}

export function developing(s, r) {
  return `<section class="develop is-dark" data-develop aria-labelledby="develop-title">
  <div class="develop__stage" data-develop-stage>
    <div class="set__still" data-develop-still aria-hidden="true"><img src="${still(r, FIRST.world, FIRST.light)}" alt="" width="1600" height="900" loading="lazy" decoding="async"></div>
    <div class="container develop__grid">
      <div class="develop__text">
        ${label('Process', '01')}
        <h2 class="h2" id="develop-title">Your shot, from words to screen.</h2>
        <p class="develop__hint">Keep scrolling to develop the frame you directed.</p>
        <ol class="develop__steps">
          ${s.process.map(([t, d], i) => `<li data-develop-step${i ? '' : ' class="is-on"'}><span>0${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('\n          ')}
        </ol>
      </div>
      <div class="develop__screen" data-develop-monitor><p class="develop__words" data-words aria-hidden="true"></p></div>
    </div>
    <div class="develop__bar" aria-hidden="true"><i data-develop-bar></i></div>
  </div>
</section>`;
}
