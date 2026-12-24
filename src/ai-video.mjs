import { AI_PROJECTS, playerDialog, watchAttrs } from './ai-projects.mjs';
import { PRIVATE_FILMS, screeningDialog } from './private-films.mjs';
import { serviceDoor } from './films.mjs';
import { esc, icon, btn, label, plain, sectionHead } from './helpers.mjs';

/* The AI Video page. It opens with people who do not exist: faces from the ten films we made for NEXO TV, slowed down
   to a breath. Drawing: assets/js/living.js. The films play in the screening room right below, after their notice. */

// Five places, two people each: one face from each of the ten films. The times say when one face turns into the other inside the loop (assets/film-clips/people-ten-*.mp4).
const CAST = [['perfect-wife', 'four-reason-to-stay', 13.958, 6.667], ['red-horizon', 'sing-me-home', 8.625, 2.167], ['i-married-a-broke-stranger', 'last-signal', 3.292, 8.625], ['accidental-investigators', 'son-they-told-me-was-dead', 11.417, 4.958], ['when-heaven-felt-silent', 'when-we-had-nothing', 5.833, 13.958]];
const duration = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/* Phones take the small cover. */
const small = (r, file, sizes) => ` srcset="${r}${file.replace('.webp', '-sm.webp')} 720w, ${r}${file} 1280w" sizes="${sizes}"`;

export function castHero(s, r) {
  const film = id => { const f = PRIVATE_FILMS.find(x => x.id === id); return { id, title: f.title, poster: `${r}${f.poster}`, time: duration(f.duration), label: `Watch ${f.title}` }; };
  return `<section class="cast is-dark" data-cast aria-labelledby="cast-title">
  <div class="cast__film" aria-hidden="true">
    <img class="cast__still" data-cast-still src="${r}assets/img/film-stills/people-sm.webp" srcset="${r}assets/img/film-stills/people-sm.webp 1200w, ${r}assets/img/film-stills/people.webp 2400w" sizes="100vw" alt="" width="2400" height="960" fetchpriority="high" decoding="async">
    <video data-cast-film muted loop playsinline preload="none" tabindex="-1"><source media="(max-width: 760px)" src="/media/people-ten-small.mp4" type="video/mp4"><source src="/media/people-ten-wide-av1.mp4" type='video/mp4; codecs="av01.0.12M.08"'><source src="/media/people-ten-wide.mp4" type="video/mp4"></video>
    <canvas data-cast-canvas></canvas>
  </div>
  <div class="cast__slides" data-slides aria-hidden="true"></div>
  <div class="cast__people" data-cast-people>
    ${CAST.map(([a, b, toB, toA]) => { const A = film(a), B = film(b), first = toB > toA ? B : A; return `<button type="button" class="cast__one" data-cast-one data-private-film="${first.id}" data-film-title="${esc(first.title)}" data-poster="${first.poster}" data-to-b="${toB}" data-to-a="${toA}" data-a="${esc(JSON.stringify(A))}" data-b="${esc(JSON.stringify(B))}" aria-label="${esc(first.label)}" aria-haspopup="dialog"><span class="cast__name"><b>${esc(first.title)}</b><small>${icon('play')}<i>Watch</i> <span>${first.time}</span></small></span></button>`; }).join('\n    ')}
  </div>
  <button type="button" class="cast__arrow cast__arrow--prev" data-slide-prev aria-label="Previous film" hidden><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  <button type="button" class="cast__arrow cast__arrow--next" data-slide-next aria-label="Next film" hidden><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="m9 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  <button type="button" hidden data-slide-notice data-private-film="" data-film-title="" data-poster=""></button>
  <div class="cast__words">
    <div class="cast__count" data-slide-count hidden><span class="cast__dashes" data-slide-dashes aria-hidden="true"></span><span data-slide-start>${PRIVATE_FILMS.length} films</span><span dir="ltr" data-slide-number hidden><b data-slide-now>1</b> / <span data-slide-all>${PRIVATE_FILMS.length}</span></span></div>
    <h1 class="cast__title" id="cast-title"><span class="label">AI video production</span><span class="sr-only">: </span><span class="cast__line"><span>None</span> <span>of</span> <span>these</span> <span>people</span> <span>exist.</span></span></h1>
    <p class="cast__film-title" data-slide-title aria-live="polite"></p>
    <div class="cast__row">
      <p class="cast__lead"><span>Every face on this screen was made with AI. The people who write, direct and edit them are real.</span><span aria-hidden="true">Noise. That is all they are, until somebody directs them.</span><span class="cast__about" data-slide-nexo hidden>A realistic AI film, made for NEXO TV. NEXO TV owns it.</span></p>
      <div class="cast__acts">${btn({ href: '#private-ai-films', text: 'Watch the films', ico: 'play', attrs: 'data-slide-all-films' })}<button type="button" class="btn btn--primary" data-slide-watch hidden><span class="btn__text">Watch this film</span><span class="btn__ico">${icon('play')}</span></button>${btn({ href: `${r}contact.html?interest=ai-video`, text: 'Discuss your film', variant: 'ghost' })}</div>
    </div>
    <button type="button" class="cast__hold" data-cast-hold><i aria-hidden="true"></i><span>Hold to see what they are made of</span></button>
    <p class="cast__foot">Scenes from films made for NEXO TV. NEXO TV owns them.</p>
  </div>
</section>`;
}

export function screeningRoom(r) {
  return `<section class="section private-films is-dark" id="private-ai-films" aria-labelledby="private-films-title">
  <div class="room__glow" data-room-glow aria-hidden="true"></div>
  <div class="container">
    ${sectionHead({ label: 'Ten realistic AI films', title: '<span id="private-films-title">Realistic AI. Cinematic storytelling.</span>', lead: 'Ten AI films with realistic characters, expressive performances and cinematic detail. We made them as part of the NEXO TV project, and NEXO TV owns them.' })}
  </div>
  <div class="room" data-room>
    <div class="room__track" data-room-track data-native-x>
      ${PRIVATE_FILMS.map(f => `<article class="room__item" data-room-item data-moment="/media/moment-${f.id}.mp4">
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
const slug = t => t.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const play = (p, r) => p.page ? `href="${r}${p.page}" aria-label="Watch ${esc(p.title)}"` : `${watchAttrs({ id: p.id || slug(p.title), type: p.type, url: p.url, title: p.title })} aria-label="Watch ${esc(p.title)}"`;

// The three ways in, one for each reason to look for an AI film. The card plays its film on this page, the arrow leads to the service.
const DOORS = [
  { to: 'ai-brand-films', title: 'Brand films', line: 'The story of a company, a founder or a launch, told like cinema.', film: { id: 'my-services', name: 'My Services — Showreel', type: 'drive', url: 'https://drive.google.com/file/d/1KivjsmvQD_rARb3d_MiVHXIkPxx05aT2/view', seconds: 175, cover: 'door-my-services' } },
  { to: 'ai-commercials', title: 'Commercials and product films', line: 'One idea in a few seconds, cut for every screen.', film: { id: 'alcon-mobile', name: 'Alcon Mobile', type: 'site', url: '/media/alcon-mobile.mp4', seconds: 44, cover: 'alcon-mobile' } },
  { to: 'ai-video-dubai', title: 'For Dubai and the UAE', line: 'Films for English and Arabic audiences, and the rules to know.', film: { id: 'cyber-knuckle', name: 'Cyber Knuckle: Endless Battle', type: 'site', url: '/media/cyber-knuckle.mp4', seconds: 347, cover: 'door-cyber-knuckle' } }
];
export function filmDoors(r) {
  return `<section class="section section--tight is-dark doors" aria-labelledby="doors-h">
  <div class="container">
    <h2 class="h2 doors__title" id="doors-h">What should your film do?</h2>
    <div class="fc-row">${DOORS.map(d => serviceDoor(d, r)).join('')}</div>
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
      <img src="${r}${reel.thumbnail}"${small(r, reel.thumbnail, '(max-width: 760px) 94vw, 92vw')} alt="${esc(reel.title)} — video cover" width="${reel.width}" height="${reel.height}" loading="lazy" decoding="async">
      <span class="wall__caption"><span>Featured film</span><b>${esc(reel.title)}</b></span><span class="wall__play" aria-hidden="true">${icon('play')}</span>
    </a>
    <div class="wall__filters" data-wall-filters role="group" aria-label="Filter films"><button type="button" class="chip is-active" data-kind="all" aria-pressed="true">All films</button>${Object.entries(KINDS).map(([k, t]) => `<button type="button" class="chip" data-kind="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
    <div class="wall" data-wall>
      ${rest.map((p, i) => `<a class="wall__item${i > 9 ? ' is-later' : ''}${TITLED.test(p.title) ? ' is-titled' : ''}" ${play(p, r)} data-kind="${kindOf(p.title)}" data-develop-cover>
        <img src="${r}${p.thumbnail}"${small(r, p.thumbnail, '(max-width: 760px) 94vw, 46vw')} alt="${esc(p.title)} — video cover" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">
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
    <div class="container develop__grid">
      <div class="develop__text">
        ${label('Process', '01')}
        <h2 class="h2" id="develop-title">From words to screen.</h2>
        <p class="develop__hint">Keep scrolling. The four steps are shown on a finished shot from our own film <a href="${r}films/two-souls-one-heartbeat.html">“Two Souls, One Heartbeat”</a>.</p>
        <ol class="develop__steps">
          ${s.process.map(([t, d], i) => `<li data-develop-step${i ? '' : ' class="is-on"'}><span>0${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('\n          ')}
        </ol>
      </div>
      <div class="develop__screen" data-develop-screen>
        <img data-develop-still src="${r}assets/img/film-stills/ride.webp" alt="" width="1344" height="560" loading="lazy" decoding="async">
        <video data-develop-film muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" src="/media/ride.mp4"></video>
        <canvas data-develop-canvas aria-hidden="true"></canvas>
        <p class="develop__words" data-words aria-hidden="true">A rider in black leans into the turn at first light. Low camera, wet road, the sun behind the trees.</p>
      </div>
    </div>
    <div class="develop__bar" aria-hidden="true"><i data-develop-bar></i></div>
  </div>
</section>`;
}
