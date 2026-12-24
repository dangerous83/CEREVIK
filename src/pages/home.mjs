import { worldsWall, WORLD_FILES } from '../craft/worlds.mjs';
import { processArt } from '../media.mjs';
import { SITE, MARKETS, SERVICES, PLATFORMS, CLIENT_SITES } from '../site.mjs';
import { RAIL } from '../work-data.mjs';
import { icon, esc, ph, sectionHead, btn, faqList, marquee, label, PETALS, petalMark } from '../helpers.mjs';
import { phoneMock, browserCard } from '../components.mjs';
import { filmCard, filmOf } from '../films.mjs';
import { SERVICE_LINKS } from '../film-services.mjs';
import { brandFilm, brandFilmEntry } from '../brand-film.mjs';

const STEPS = [
  ['Brief', 'We start with your audience, your message and the feeling you want to leave behind.', 'target'],
  ['Script & prompts', 'Scripts, shot lists and prompt systems shaped around your brand world.', 'pen'],
  ['Storyboard', 'Frames are generated, then reviewed and composed by an art director.', 'layers'],
  ['Create', 'Shot-by-shot AI production, directed with intent and checked for consistency.', 'sparkles'],
  ['Human refinement', 'Edit, colour, sound and the small details, finished by hand.', 'eye'],
  ['Delivery', 'Every ratio and language you need, ready to launch the same day.', 'send']
];

const STORY = [
  ['Ideas', 'Every project begins with a clear thought about the audience and the brand.'],
  ['Intelligence', 'AI and expertise shape the idea faster, with more options to explore.'],
  ['Impact', 'Everything converges on one point of focus: work that people remember.']
];

const HOME_FAQ = [
  ['What does an AI advertising specialist media studio do?', 'We combine advertising strategy, design and AI-powered production. That means campaign ideas, AI films and video, graphic design, brand identities, and the websites and platforms that carry them, all under one creative direction.'],
  ['Is AI replacing the creative team?', 'No. AI is part of how we produce. The idea, the direction and the final finish stay human, and our team reviews and refines every frame and layout.'],
  ['How do projects start?', 'Send us a short brief. A strategist replies within one business day to arrange a call, then we share a proposal with scope, timeline and investment.'],
  ['Do you make AI videos for companies in Dubai, Singapore, Australia, New Zealand or Canada?', 'Yes. We are a remote-first studio based in the Philippines. We take on AI video, advertising, branding and web design projects from the Gulf, Singapore, Australia, New Zealand, Canada, the USA and Europe, including the UK, Ireland and Germany.'],
  ['Can you work alongside our in-house team or agency?', 'Of course. We often join in-house teams and agencies as their AI production and design partner.']
];

// Real client names from the live websites and logo projects, leaving out our own products.
const CLIENT_NAMES = ['INOW', 'CREAIVA', 'ITSEC', 'SecureVisa', 'Malath', 'Global Harvest', 'UHUD', 'ILS', 'Koll', 'MTS GmbH', 'Arcane', 'Habit Mahshi', 'Bake Point', 'Al Masar'];

// Real work. A piece opens in the hand on the Work page; a photo collection opens on its own page.
const workCard = (p, r) => `<a class="work-card work-card--rail" href="${r}${p.open === 'page' ? p.url : `work.html#${p.id}`}" data-cursor="View">
  <figure class="ph ph--4x5 work-card__pic"><img src="${r}assets/img/work/rail-${p.id}.webp" alt="${esc(p.alt || `${p.title}: ${p.what}`)}" width="640" height="800" loading="lazy" decoding="async"></figure>
  <span class="work-card__meta"><span class="work-card__cat">${esc(p.what)}</span><span class="work-card__title">${esc(p.title)}</span><span class="work-card__client">${esc(p.who || '')}</span></span>
</a>`;

// Each destination has a particle figure, drawn in assets/js/field.js.
const DOORS = [
  ['services/ai-video.html', 'AI films', 'iris', 'Commercials, trailers and brand films, directed by people.'],
  ['services/brand-identity.html', 'Brand identity', 'petals', 'Logos and guidelines, with full brand books to page through.'],
  ['client-websites.html', 'Websites', 'windows', 'Live client websites you can open and explore.'],
  ['platforms.html', 'Platforms', 'lattice', 'Working software, from AI tools to business apps.'],
  ['work.html', 'Our work', 'gallery', 'Film, identity, campaign and web work in one place.'],
  ['contact.html', 'Start a project', 'plane', 'Send a short brief. We reply within one business day.']
];

// Pages that visitors rarely find on their own.
const MORE = [
  ['where-we-work.html', 'Where we work', 'Ten countries, and what we do for each of them.', 'pin'],
  ['platforms/brand-hub.html', 'Brand Hub', 'Every approved asset, in one controlled location.', 'folder'],
  ['platforms/insights.html', 'Campaign Intelligence', 'See which version of an ad works, and why.', 'chart'],
  ['platforms/creative-lab.html', 'AI Creative Lab', 'Our generative pipeline for imagery, video and voice.', 'cpu'],
  ['about.html', 'About us', 'What our name and symbol mean, and how we work.', 'users']
];

// The first screen: who we are, a film of ours and the way to start. The light waits in its corner and leads to the scene below.
function opening(r) {
  const still = `${r}assets/img/film-stills/ride-home`;
  return `<section class="opening is-dark" data-opening aria-labelledby="opening-title">
  <div class="opening__film" aria-hidden="true">
    <picture><source media="(max-width: 700px)" srcset="${still}-phone.webp" width="640" height="716"><img src="${still}.webp" width="1600" height="666" alt="" fetchpriority="high"></picture>
    <video data-opening-film muted loop playsinline disablepictureinpicture preload="none" tabindex="-1"></video>
  </div>
  <div class="container opening__in">
    <div class="opening__copy">
      <h1 id="opening-title"><small><span class="sr-only">CEREVIK — </span>AI video, branding &amp; web design studio</small> <span class="opening__line"><span>We make the things</span> <em>that stay.</em></span></h1>
      <p>We direct AI films, design brand identities and build websites that bring them to life.</p>
      <div class="opening__go">${btn({ href: `${r}contact.html`, text: 'Start a project', cls: 'btn--lg btn--magnetic' })}<button class="btn btn--ghost btn--lg" type="button" data-reel-open aria-haspopup="dialog"><span class="btn__text">Showreel</span><span class="btn__ico">${icon('play')}</span></button></div>
    </div>
    <a class="opening__light" href="#light" data-opening-light><img src="${r}assets/img/scenes/seed.webp" width="440" height="440" alt="" decoding="async"><span data-opening-hint>Click the light</span></a>
    <a class="opening__credit" href="${r}films/two-souls-one-heartbeat.html">From our concept film “Two Souls, One Heartbeat”</a>
  </div>
</section>`;
}

function studioHero(r) {
  return `<section class="studio" id="light" data-hero aria-label="CEREVIK creative studio">
  <div class="studio__stage" data-stage>
    <div class="studio__field" aria-hidden="true">
      <i class="studio__glow" data-glow></i>
      <canvas data-canvas></canvas>
      <picture><source media="(min-width: 761px)" srcset="${r}assets/img/scenes/seed-lg.webp" width="780" height="780"><img class="studio__seed" src="${r}assets/img/scenes/seed.webp" width="440" height="440" alt="" loading="lazy" decoding="async"></picture>
      <img class="studio__still" src="${r}assets/brand/cerevik-symbol.webp" width="267" height="273" alt="">
      <canvas class="studio__word" data-word></canvas>
    </div>
    <button type="button" class="studio__enter" data-enter aria-label="Play the opening scene with music"></button>
    <button type="button" class="studio__hear" data-hear aria-pressed="false" hidden>
      <span class="song__eq song__eq--sm" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span data-hear-label>Click the light</span>
    </button>
    <div class="studio__lines" data-lines>
      <p>An idea <span>takes shape.</span></p>
      <p>Three strands <span>intertwine.</span></p>
      <p>A story finds <span>its rhythm.</span></p>
      <p>A brand <span>emerges.</span></p>
    </div>
    <div class="studio__signature" data-signature>
      <h2>AI video, branding &amp; web design studio</h2>
      <p>We direct AI films, design brand identities and build websites that bring them to life.</p>
      <div class="studio__caption" data-caption aria-hidden="true"><b></b><span></span></div>
    </div>
    <nav class="container studio__dock" data-dock aria-label="Explore CEREVIK">
      ${DOORS.map(([href, name, figure, line]) => `<a href="${r}${href}" data-figure="${figure}" data-title="${esc(name)}" data-line="${esc(line)}"><span>${esc(name)}</span>${icon('arrowUpRight')}</a>`).join('\n      ')}
    </nav>
    <div class="container studio__bar">
      <button class="studio__audio" type="button" data-song-quick aria-pressed="false" aria-label="Play or pause the CEREVIK theme song" aria-keyshortcuts="M">
        <span class="song__eq song__eq--sm" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span data-song-label>Play our theme song</span>
      </button>
      <a class="studio__scroll" href="#brand-film" data-next>
        <span class="studio__dial">${icon('arrowUp')}<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" pathLength="1" data-progress-ring/></svg></span>
        <span data-cue>Scroll to explore</span>
      </a>
      <div class="studio__actions">
        <button class="studio__reel" type="button" data-reel-open aria-haspopup="dialog" aria-label="Watch showreel">${icon('play')}<span>Showreel</span></button>
        <a class="studio__vault" href="${r}services/ai-video.html#private-ai-films" aria-label="Realistic AI films" title="Realistic AI films">${icon('film')}<span>Realistic AI</span></a>
      </div>
    </div>
  </div>
</section>`;
}

export default {
  path: 'index.html',
  brandFilm: true, films: [brandFilmEntry],
  styles: ['studio.css'], lateStyles: ['brand-film.css', 'film-cards.css', ...WORLD_FILES.styles],
  // wait.js plays the film of the first screen. The engine of the light below is heavy: it comes when somebody is there.
  engine: ['prism.js', 'journey.js', 'field.js', 'stage-gl.js', 'stage-2d.js', 'studio.js'],
  scripts: ['petal-sound.js', 'wait.js', 'brand-film.js', 'clocks.js', 'films.js', ...WORLD_FILES.scripts],
  faqs: HOME_FAQ,
  title: 'Intelligent Brand Experiences | AI Film, Design & Digital Platforms',
  description: 'CEREVIK is an AI advertising specialist media studio for AI video and film, graphic design, brand identity, websites and digital platforms. Intelligent brand experiences.',
  nav: 'home',
  bodyClass: 'page-home',
  body: r => `
${opening(r)}
<!-- late styles -->

${studioHero(r)}

${brandFilm(r, { label: 'The CEREVIK film', title: 'Some things stay.', lead: 'One minute about your brand, our work, and why people remember. Best with the sound on.' })}

<section class="section films-home is-dark" id="ai-films" aria-labelledby="ai-films-title">
  <div class="container">
    ${sectionHead({ label: 'AI film production', title: '<span id="ai-films-title">Brand films and commercials, made with AI.</span>', lead: 'People write, direct and edit them. AI makes the pictures. Rest on a film to see it move, or open it and watch it in full.' })}
    <div class="fc-row">${['two-souls-one-heartbeat', 'securevisa-licensing-ads', 'alcon-mobile'].map(s => filmCard(filmOf(s), r, { sizes: '(max-width: 760px) 92vw, 33vw' })).join('')}</div>
    <div class="films-home__foot"><p class="fp-links">${Object.entries(SERVICE_LINKS).map(([s, t]) => `<a class="link-arrow" href="${r}services/${s}.html">${t} ${icon('arrowRight')}</a>`).join('')}</p>${btn({ href: `${r}films.html`, text: 'See all films', variant: 'ghost', ico: 'film' })}</div>
  </div>
</section>

<section class="section capabilities ws-band is-dark" id="services">
  <div class="container">
    ${sectionHead({ index: '01', label: 'Capabilities', title: 'Everything a brand needs to be remembered.', lead: 'Fifteen services, and each one has a world you can step into and try for yourself.' })}
  </div>
  ${worldsWall(r)}
  <div class="container"><div class="center-actions" data-reveal>${btn({ href: `${r}services.html`, text: 'Explore all services', variant: 'ghost', cls: 'btn--magnetic' })}</div></div>
</section>

<section class="villa is-dark" aria-labelledby="villa-title">
  <div class="villa__stage" data-compare="follow">
    ${[['d', 'villa__day', 'A modern villa on a floating island, built in 3D: night on one side, daylight on the other'], ['n', 'villa__night', '']].map(([k, cls, alt]) => `<picture class="${cls}"><source media="(max-width: 700px)" srcset="${r}assets/img/house/sm/${k}-24.webp" width="784" height="560"><img src="${r}assets/img/house/${k}-24.webp" alt="${alt}" width="1600" height="800" loading="lazy" decoding="async"></picture>`).join('\n    ')}
    <div class="compare__handle villa__handle" aria-hidden="true"><span>${icon('moon')}${icon('sun')}</span></div>
    <label class="sr-only" for="villa-range">Night and day</label>
    <input class="compare__range" id="villa-range" type="range" min="0" max="100" value="68" data-compare-range>
    <div class="container villa__copy">
      <div data-reveal>${label('3D Animation', '02')}</div>
      <h2 class="h2" id="villa-title" data-reveal="words">Turn night into day.</h2>
      <p class="lead" data-reveal>This villa does not exist yet. We built it in 3D, and you can walk around it, change the hour and lift off the roof.</p>
      <div data-reveal>${btn({ href: `${r}services/3d-animation.html`, text: 'Step inside the villa', cls: 'btn--magnetic' })}</div>
    </div>
  </div>
  <nav class="container villa__more" aria-labelledby="more-title">
    <h3 id="more-title" data-reveal>Easy to miss. <br>Worth a look.</h3>
    <ul data-stagger>
      ${MORE.map(([href, title, text, ic]) => `<li data-reveal><a href="${r}${href}">${icon(ic)}<b>${esc(title)}</b><span>${esc(text)}</span></a></li>`).join('\n      ')}
    </ul>
  </nav>
</section>

<section class="section work-home" aria-labelledby="work-title">
  <div class="container">
    <header class="section-head">
      <div class="section-head__meta">
        <div data-reveal>${label('Selected work', '03')}</div>
        <h2 class="h2" id="work-title" data-reveal="words">Work that earns attention.</h2>
      </div>
      <div class="section-head__side" data-reveal>
        <p class="lead">AI films, websites, brands, screens and photography. All of it is real, and all of it opens.</p>
        <div class="rail-nav"><button class="icon-btn" type="button" data-rail-prev="work" aria-label="Previous projects">${icon('arrowRight')}</button><button class="icon-btn" type="button" data-rail-next="work" aria-label="Next projects">${icon('arrowRight')}</button></div>
      </div>
    </header>
  </div>
  <div class="rail" data-rail="work" data-cursor="Drag">
    <div class="rail__track">
      ${RAIL.map(p => workCard(p, r)).join('\n      ')}
    </div>
  </div>
  <div class="container center-actions" data-reveal>${btn({ href: `${r}work.html`, text: 'View all work', variant: 'ghost', cls: 'btn--magnetic' })}</div>
</section>

<section class="section intro" id="foundation">
  <div class="container">
    <div class="intro__top">
      <div data-reveal>${label('Foundation', '04')}</div>
      <p class="statement" data-scroll-words>Creativity with a sharper edge. CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.</p>
    </div>
    <div class="intro__grid">
      <aside class="promise is-dark" data-reveal="zoom" data-tilt>
        <span class="promise__petals" aria-hidden="true">${petalMark()}</span>
        <p class="promise__label">The brand promise</p>
        <p class="promise__text">Intelligent Brand Experiences</p>
        <p class="promise__sub">Ideas with intention. Experiences with impact.</p>
      </aside>
      <div class="cols3" data-stagger>
        ${[['Think clearly', 'Start with the audience, the brand and the problem worth solving.'], ['Make distinctively', 'Shape an idea with craft, character and a point of view people recognise.'], ['Deliver intelligently', 'Use expertise and technology to improve the way the work is made.']]
          .map(([t, d], n) => `<article class="col-rule" data-reveal>
          <span class="col-rule__num">0${n + 1}</span>
          <h3 class="h3">${t}</h3>
          <p>${d}</p>
        </article>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

${marquee(['Brand Identity', 'Web UI/UX Design', 'Graphic Design', 'White Label', 'Motion Design', '2D Animation', '3D Animation', 'AI Video', 'Social Media', 'Videography', 'Photography', 'Video Editing', 'Weekend Tutorials'], 'marquee--big')}

<section class="story is-dark" data-story aria-labelledby="story-title">
  <div class="story__sticky">
    <canvas class="silk silk--story" data-silk="page" aria-hidden="true"></canvas>
    <div class="container story__grid">
      <div class="story__text">
        ${label('The symbol', '05')}
        <h2 class="h2" id="story-title">Separate possibilities.<br>A shared direction.</h2>
        <p class="lead">Three expressions move toward one point of focus, the way an idea, intelligence and craft come together in our work.</p>
        <ol class="story__steps">
          ${STORY.map(([t, d], i) => `<li class="story__step${i === 0 ? ' is-on' : ''}" data-story-step><span class="story__num">0${i + 1}</span><span><b>${t}</b><small>${d}</small></span></li>`).join('\n          ')}
        </ol>
      </div>
      <div class="story__art" data-depth="14">
        <span class="story__halo" aria-hidden="true"></span>
        <svg class="story__svg" viewBox="-250 -200 340 380" fill="none" aria-hidden="true">
          ${PETALS.map((d, i) => `<g class="story__petal" data-story-petal="${i}"><path class="story__fill" d="${d}"/><path class="story__line" d="${d}" pathLength="1"/></g>`).join('\n          ')}
          <circle class="story__point" cx="0" cy="0" r="7"/>
        </svg>
        <img class="story__symbol" src="${r}assets/brand/cerevik-symbol.webp" alt="" width="267" height="273" loading="lazy">
      </div>
    </div>
    <div class="story__progress" aria-hidden="true"><i data-story-bar></i></div>
  </div>
</section>

<section class="section showreel is-tinted" aria-labelledby="reel-title">
  <div class="container">
    <header class="section-head">
      <div class="section-head__meta">
        <div data-reveal>${label('Showreel 2026', '06')}</div>
        <h2 class="h2" id="reel-title" data-reveal="words">Directed by an idea. Refined by judgement.</h2>
      </div>
      <p class="lead" data-reveal>AI is part of how we produce. The quality of the idea and the experience it creates remain the measure of the work.</p>
    </header>
  </div>
  <div class="showreel__stage" data-reel-scale>
    <button class="showreel__frame" type="button" data-reel-open data-follow-area aria-label="Play showreel">
      <figure class="ph ph--21x9 ph--video" data-ph="video">
        <img src="${r}assets/img/showreel-cover.webp" alt="Animator shaping an emerald ribbon in a 3D studio, cover of the CEREVIK showreel 2026" width="1672" height="941" loading="lazy" decoding="async" data-reel-thumb>
      </figure>
      <span class="follow-pill" data-follow aria-hidden="true">${icon('play')}<span>Play showreel</span></span>
    </button>
  </div>
  <div class="container">
    <div class="stats" data-stagger>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="4">4</span>K</p><p class="stat__label">Masters as standard</p></div>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="6">6</span>+</p><p class="stat__label">Formats from one idea</p></div>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="100">100</span>%</p><p class="stat__label">Frames reviewed by people</p></div>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="1">1</span> day</p><p class="stat__label">To reply to every brief</p></div>
    </div>
  </div>
</section>

<section class="hpin is-dark" data-hpin aria-labelledby="process-title">
  <div class="hpin__sticky">
    <canvas class="silk silk--hpin" data-silk="band" aria-hidden="true"></canvas>
    <div class="container hpin__head">
      <div>${label('How we work', '07')}<h2 class="h2" id="process-title">From a first idea to a finished film.</h2></div>
      <p class="lead">Generative tools with human direction at every step. Scroll to follow a production from brief to launch.</p>
    </div>
    <div class="hpin__viewport">
      <ol class="hpin__track" data-hpin-track>
        ${STEPS.map(([t, d, ic], i) => `<li class="step-card" data-tilt>
          <span class="step-card__top"><span class="step-card__num">0${i + 1}</span><span class="step-card__ico">${icon(ic)}</span></span>
          ${ph({ r, artwork: processArt(t), label: `${t} frame`, ratio: '16x10', kind: 'image', size: '1600 × 1000' })}
          <h3 class="step-card__title">${t}</h3>
          <p>${d}</p>
        </li>`).join('\n        ')}
        <li class="step-card step-card--end">
          <img src="${r}assets/brand/cerevik-symbol.webp" alt="" width="267" height="273" loading="lazy">
          <p class="step-card__title">Ready to launch.</p>
          ${btn({ href: `${r}contact.html`, text: 'Start a project', cls: 'btn--magnetic' })}
        </li>
      </ol>
    </div>
    <div class="container"><div class="hpin__progress" aria-hidden="true"><i data-hpin-bar></i></div></div>
  </div>
</section>

<section class="section platform-home is-tinted">
  <div class="container platform-home__grid">
    <div class="platform-home__text">
      <div data-reveal>${label('Digital Platform', '08')}</div>
      <h2 class="h2" data-reveal="words">A studio in your pocket.</h2>
      <p class="lead" data-reveal>Our platforms keep creative work moving, from the first review to the approved master and every asset after it.</p>
      <ul class="platform-list" data-stagger>
        ${PLATFORMS.map(p => `<li data-reveal><a href="${r}platforms/${p.slug}.html">
          <span class="platform-list__ico">${icon(p.icon)}</span>
          <span class="platform-list__txt"><b>${esc(p.title)}</b><small>${esc(p.menu)}</small></span>
          ${icon('arrowRight', 'platform-list__arrow')}
        </a></li>`).join('\n        ')}
      </ul>
    </div>
    <div class="platform-home__device" data-reveal="zoom">${phoneMock(r)}</div>
  </div>
</section>

<section class="section clients-home" aria-labelledby="clients-title">
  <div class="container">
    <header class="section-head">
      <div class="section-head__meta">
        <div data-reveal>${label('Client websites', '09')}</div>
        <h2 class="h2" id="clients-title" data-reveal="words">Launched, live and loved by their teams.</h2>
      </div>
      <div class="section-head__side" data-reveal>
        <p class="lead">Fast, accessible websites for brands across industries, designed to be simple to update.</p>
        <div class="rail-nav"><button class="icon-btn" type="button" data-rail-prev="sites" aria-label="Previous websites">${icon('arrowRight')}</button><button class="icon-btn" type="button" data-rail-next="sites" aria-label="Next websites">${icon('arrowRight')}</button></div>
      </div>
    </header>
  </div>
  <div class="rail" data-rail="sites" data-cursor="Drag">
    <div class="rail__track">
      ${CLIENT_SITES.map(s => browserCard(s, r)).join('\n      ')}
    </div>
  </div>
  <div class="container center-actions">${btn({ href: `${r}client-websites.html`, text: 'View all client websites', variant: 'ghost', cls: 'btn--magnetic' })}</div>
</section>

<section class="section section--tight logos">
  <div class="container"><div class="logos__label">${label('Brands we have worked with')}</div></div>
  <div class="marquee marquee--logos" data-marquee role="group" aria-label="Client names">
    <div class="marquee__track">${['', ' aria-hidden="true"'].map(a => `<div class="marquee__row"${a}>${CLIENT_NAMES.map(n => `<span class="logo-slot">${petalMark()}${esc(n)}</span>`).join('')}</div>`).join('')}</div>
  </div>
</section>

<section class="section markets" aria-labelledby="markets-title">
  <div class="container">
    <header class="markets__head">
      <h2 class="h2" id="markets-title" data-reveal="words">AI video, branding and web design for ten countries.</h2>
      <p class="lead" data-reveal>One remote studio in the Philippines, open to brands in Dubai, Singapore, Australia, New Zealand, Canada, the USA and more. Pick your country to see what we can do for you.</p>
    </header>
    <ul class="markets__list">
      ${MARKETS.map(m => `<li><a href="${r}where-we-work.html#${m.id}"><span class="markets__name">${esc(m.name)}</span><span class="markets__line">${esc(m.line)}</span><span class="markets__time"><time data-zone="${m.zone}"></time> <small>${esc(m.city)}</small></span>${icon('arrowUpRight')}</a></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="section brief" id="brief">
  <div class="container">
    <div class="brief__card" data-reveal="zoom">
      <canvas class="silk silk--brief" data-silk="band" aria-hidden="true"></canvas>
      <div class="brief__text">
        ${label('Start a project', '10')}
        <h2 class="h2">Let’s make something worth remembering.</h2>
        <p class="lead">Tell us who you are and what you have in mind. You can add the details on the next screen.</p>
        <ul class="brief__points">
          <li>${icon('message')}<span><b>A reply within one business day</b>From a real strategist, not a bot.</span></li>
          <li>${icon('target')}<span><b>A clear proposal</b>Scope, timeline and investment, in plain words.</span></li>
          <li>${icon('check')}<span><b>No obligation</b>A first conversation is always free.</span></li>
        </ul>
      </div>
      <form class="quick-form" data-quick-brief novalidate>
        <p class="quick-form__title">Quick start</p>
        <div class="field">
          <label for="qb-name">Your name</label>
          <input id="qb-name" name="name" type="text" autocomplete="name" maxlength="80" required placeholder="Jane Doe">
        </div>
        <div class="field">
          <label for="qb-email">Email</label>
          <input id="qb-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" required placeholder="you@company.com">
        </div>
        <div class="field">
          <label for="qb-service">I’m interested in</label>
          <select id="qb-service" name="service" required>
            <option value="">Choose a service…</option>
            ${SERVICES.map(s => `<option value="${s.slug}">${esc(s.title)}</option>`).join('')}
            <option value="platform">Digital Platform</option>
            <option value="other">Something else</option>
          </select>
        </div>
        <input class="hp" type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="quick-form__err" role="alert" data-qb-error></p>
        <button class="btn btn--primary btn--block btn--lg" type="submit"><span class="btn__text">Continue</span><span class="btn__ico">${icon('arrowRight')}</span></button>
        <p class="quick-form__note">Takes about two minutes. No spam, ever.</p>
      </form>
    </div>
  </div>
</section>

<section class="section faq-section">
  <div class="container faq-section__grid">
    ${sectionHead({ index: '11', label: 'Questions', title: 'Good questions, clear answers.', lead: 'Still curious? Ask the assistant in the corner, or write to us directly.' })}
    ${faqList(HOME_FAQ)}
  </div>
</section>


`
};
