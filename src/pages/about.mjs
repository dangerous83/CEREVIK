import { SITE, PUBLIC_TEAM as TEAM } from '../site.mjs';
import { icon, esc, ph, sectionHead, btn, label, petalMark } from '../helpers.mjs';
import { pageHero, ctaBand } from '../components.mjs';
import { asset } from '../assets.mjs';
import { playerDialog, watchAttrs } from '../ai-projects.mjs';

// The people. Names and roles come from TEAM in src/site.mjs.
// A real photo takes the place of the drawn portrait: save it as assets/img/team/<file>.webp, upright 4:5, 1000 x 1250, and a smaller <file>-480.webp (the CEO's also <file>-1600.webp). A smaller original keeps its own width in photoWidth,
// and add photo: '<file>' to that person in TEAM.
const initials = name => name.split(' ').map(w => w[0]).join('');
// Portrait anchor near the eyes (x, y as percentages of the original) and zoom for the 4:5 team grid.
// Key by photo so changing the display order never changes someone's framing.
const framing = {
  'francis-jampazar': [48, 22.8, 1.60],
  'connie-jampazar': [49.5, 23.2, 1.60],
  'mechaela-jadena': [52.5, 19.7, 1.96],
  'joe-marie-balais': [49.5, 23.4, 1.67],
  'ronnie-balonon': [52.5, 26.2, 1.48],
  'darwin-villaflor': [49, 22.7, 1.66],
  'regine-balonon': [48.7, 22.7, 1.60],
  'hearty': [50.5, 22.9, 1.62],
  'ashley-sumalinog': [52.2, 23.5, 1.62],
};
const photoAttrs = (p, i) => {
  if (!i) return 'sizes="(max-width: 760px) 94vw, (max-width: 1200px) 60vw, 480px"';
  const [x, y, originalZoom] = framing[p.photo] ?? [50, 35, 1];
  const zoom = originalZoom * 0.85;
  // Reduce the portraits by 15%, preserving their headroom and horizontal centering.
  // Scale both axes equally. Physical offsets keep the same crop in Arabic.
  const scale = +(zoom * 100).toFixed(2);
  const left = (50 - x * zoom).toFixed(2), top = ((35 - y * originalZoom) * 0.85).toFixed(2);
  const sizes = `(max-width: 760px) ${Math.ceil(44 * zoom)}vw, (max-width: 1560px) ${Math.ceil(31 * zoom)}vw, (max-width: 2299px) ${Math.ceil(460 * zoom)}px, ${Math.ceil(600 * zoom)}px`;
  return `sizes="${sizes}" style="max-width:none;width:${scale}%;height:${scale}%;inset:${top}% auto auto ${left}%"`;
};
const portrait = (p, i, r) => `<figure class="who who--${i}">${p.photo
  ? `<img src="${r}assets/img/team/${p.photo}.webp" srcset="${r}assets/img/team/${p.photo}-480.webp 480w, ${r}assets/img/team/${p.photo}.webp ${p.photoWidth || 1000}w${i ? '' : `, ${r}assets/img/team/${p.photo}-1600.webp 1600w`}" ${photoAttrs(p, i)} alt="Portrait of ${esc(p.name)}" width="${p.photoWidth || 1000}" height="${(p.photoWidth || 1000) * 1.25}" loading="lazy" decoding="async">`
  : `<span class="who__petals" aria-hidden="true">${petalMark()}</span><span class="who__initials" aria-hidden="true" data-no-translate>${initials(p.name)}</span>`}</figure>`;
const [lead, ...crew] = TEAM;
// Nine portraits make three full rows. On phones the careers link fills the last space.
const join = `
      <li class="crew__card crew__card--join" data-reveal><a href="#careers"><span class="who" aria-hidden="true"><span class="who__petals">${petalMark()}</span><span class="who__plus">${icon('plus')}</span></span><span class="crew__name">Join the team</span><span class="crew__role">Send your portfolio</span></a></li>`;
// The button in the CEO's card opens Alvin's own film in a window on this page.
const ceoFilm = r => watchAttrs({ id: 'alvin', type: 'site', url: '/media/ceo-film-2.mp4', title: 'Alvin Jampazar', poster: `${r}assets/img/films/door-my-services.webp` }).replace(/^href="[^"]*" /, '');
const people = r => `<section class="section people" id="team">
  <div class="container">
    ${sectionHead({ index: '02', label: 'The team', title: 'The people behind CEREVIK.', lead: 'A small team, and everyone has a clear part in your project.' })}
    <article class="lead-card" data-reveal>
      ${portrait(lead, 0, r)}
      <div class="lead-card__text">
        <p class="lead-card__role">${esc(lead.role)}</p>
        <h3 class="lead-card__name" data-no-translate>${esc(lead.name)}</h3>
        <p class="lead-card__bio">Alvin leads CEREVIK and comes from design. Before AI, Alvin’s films were made by hand in After Effects, storyboards included. That craft still guides how we work with AI.</p>
        <dl class="lead-card__facts">
          ${[['13 years', 'of design experience in Dubai'], ['AI Specialist & Digital Marketing', 'Graphic Designer and 2D & 3D Animation Expert'], ['Philippines', 'where Alvin works today']]
            .map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('\n          ')}
        </dl>
        ${btn({ href: '#watch-alvin', text: 'Who is Alvin?', variant: 'primary', cls: 'btn--glow', attrs: ceoFilm(r) })}
      </div>
    </article>
    <ul class="crew${crew.length === 9 ? ' crew--nine' : ''}" data-stagger>
      ${crew.map((p, i) => `<li class="crew__card" data-reveal>${portrait(p, i + 1, r)}<div><h3 class="crew__name" data-no-translate>${esc(p.name)}</h3><p class="crew__role">${esc(p.role)}</p></div></li>`).join('\n      ')}${crew.length % 2 ? join : ''}
    </ul>
  </div>
</section>`;

// The company profile. Its pages are pictures in assets/books/company-profile-2026-2 (made from the PDF), so it opens
// inside the page on every phone. A new edition gets a new folder name, because browsers keep the old pictures.
const book = r => `${r}assets/books/company-profile-2026-2/`;
const opens = r => `data-book="${book(r)}" data-book-pages="30" data-book-title="CEREVIK company profile" data-book-kind="Company profile" data-book-ratio="0.7075" data-book-links="${book(r)}links.json" aria-haspopup="dialog"`;
const profile = r => `<section class="section is-dark profile" id="company-profile">
  <div class="container profile__grid">
    <button class="profile__stack" type="button" ${opens(r)} aria-label="Open the company profile" data-reveal="zoom">
      ${[['10', 'back'], ['21', 'mid'], ['01', 'front']].map(([n, c]) => `<img class="profile__page profile__page--${c}" src="${book(r)}sm-${n}.webp" alt="" width="640" height="905" loading="lazy" decoding="async">`).join('\n      ')}
    </button>
    <div class="profile__text">
      <div data-reveal>${label('Company profile', '01')}</div>
      <h2 class="h2" data-reveal="words">CEREVIK at a glance.</h2>
      <p class="lead" data-reveal>Who we are, what we do and the work we have made. Tap any picture or icon inside to open the real thing.</p>
      <div class="profile__actions" data-reveal>
        <button class="btn btn--primary" type="button" ${opens(r)}><span class="btn__text">Open the profile</span><span class="btn__ico">${icon('arrowRight')}</span></button>
        <a class="btn btn--ghost" href="${r}${asset('files/Cerevik-Company-Profile.pdf')}" download="Cerevik-Company-Profile.pdf"><span class="btn__text">Download the PDF</span><span class="btn__ico">${icon('arrowDown')}</span></a>
      </div>
      <p class="fine" data-reveal>PDF in English, 11.2 MB</p>
    </div>
  </div>
</section>`;

export default {
  path: 'about.html',
  title: 'About | Intelligence Expressed Through Creativity',
  description: 'CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.',
  nav: 'about',
  bodyClass: 'page-about',
  styles: ['ai-projects.css', 'about-team.css'], scripts: ['ai-projects.js'],
  body: r => `
${pageHero({
  r, artwork: 'agency-team', crumbs: [['', 'About']], label: 'About CEREVIK',
  title: 'Intelligence expressed through creativity.',
  lead: 'CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.',
  actions: `${btn({ href: `${r}contact.html`, text: 'Work with us' })}${btn({ href: '#careers', text: 'Join the team', variant: 'ghost', ico: 'arrowRight' })}`
})}

${profile(r)}

${people(r)}

<section class="section section--tight is-tinted" id="partnerships"><div class="container">
  ${sectionHead({label: "Partnerships & Investment", title: "Grow with CEREVIK.", lead: "For agencies, commercial partners and potential investors interested in our UAE work, creative technology and growth direction."})}
  ${btn({href:`${r}partnerships.html`,text:"Explore partnerships"})}
</div></section>

<section class="section name-story" id="name">
  <div class="container">
    <div data-reveal>${label('The name, the reason', '03')}</div>
    <div class="name-split">
      <div class="name-split__part" data-reveal data-tilt><p class="name-split__word">CERE</p><h2 class="h3 accent">From cerebral</h2><p>CERE comes from cerebral, suggesting thinking, intelligence and ideas.</p></div>
      <div class="name-split__part" data-reveal data-tilt><p class="name-split__word">VIK</p><h2 class="h3 accent">A distinctive sound</h2><p>VIK is a distinctive ending chosen for its sound: confident, short and memorable.</p></div>
    </div>
    <div class="quote-box is-dark" data-reveal="zoom">
      <canvas class="silk" data-silk="band" aria-hidden="true"></canvas>
      <p class="quote-box__label">The intended brand meaning</p>
      <p class="quote-box__text">Intelligence expressed<br>through creativity.</p>
    </div>
  </div>
</section>

<section class="section is-dark symbol-story" id="symbol">
  <div class="container symbol-story__grid">
    <div class="symbol-story__art" data-reveal="zoom" data-depth="20">
      <div class="orbit" aria-hidden="true"><span></span><span></span><span></span></div>
      <span class="symbol-story__petals" aria-hidden="true">${petalMark()}</span>
      <img src="${r}assets/brand/cerevik-symbol.webp" alt="The CEREVIK symbol: three tapered surfaces converging on one point" width="267" height="273" loading="lazy">
    </div>
    <div>
      <div data-reveal>${label('The visual idea', '04')}</div>
      <h2 class="h2" data-reveal="words">Three expressions. One point of focus.</h2>
      <ol class="triad" data-stagger>
        ${[['Ideas', 'An open, human starting point: curiosity, imagination and a useful question.'], ['Intelligence', 'A thoughtful way to explore possibilities, find patterns and refine the work.'], ['Impact', 'The point where strategy and craft become an experience people can recognise.']]
          .map(([t, d], i) => `<li data-reveal><span class="triad__num">0${i + 1}</span><div><h3 class="h3">${t}</h3><p>${d}</p></div></li>`).join('\n        ')}
      </ol>
      <p class="fine" data-reveal>Movement with purpose: the mark can be read as possibilities coming into focus, distinct ideas guided toward a meaningful outcome.</p>
    </div>
  </div>
</section>

<section class="section" id="approach">
  <div class="container">
    ${sectionHead({ index: '05', label: 'Our approach', title: 'Human judgement. Intelligent execution.', lead: 'Advertising gives the work a reason to exist. Intelligent tools expand the ways it can be explored and produced. Creative direction connects both to a coherent brand experience.' })}
    <div class="caps" data-stagger>
      ${[['Brand thinking', 'Positioning, campaign ideas and a clear creative direction.', 'target'], ['Creative design', 'Identity, art direction and communication across touchpoints.', 'pen'], ['Intelligent production', 'AI-assisted exploration, image-making and moving content.', 'sparkles'], ['Experience delivery', 'A consistent identity from the first impression to the final application.', 'layers']]
        .map(([t, d, i], n) => `<article class="cap" data-reveal data-tilt><span class="cap__num">0${n + 1}</span><span class="cap__ico">${icon(i)}</span><h3 class="h3">${t}</h3><p>${d}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-tinted voice">
  <div class="container voice__grid">
    <div data-reveal>
      ${label('A clear creative voice', '06')}
      <h2 class="h2">Confident. Curious. Considered.</h2>
    </div>
    <ol class="voice__list" data-stagger>
      ${[['Lead with the idea.', 'Start with the useful thought, not a list of production tools.'], ['Make the promise concrete.', 'Explain what the experience does for the brand and the audience.'], ['Keep the language human.', 'Use familiar words, direct sentences and a clear next step.']]
        .map(([t, d], i) => `<li data-reveal><span>0${i + 1}</span><div><h3 class="h3">${t}</h3><p>${d}</p></div></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section team">
  <div class="container">
    ${sectionHead({ index: '07', label: 'Creative disciplines', title: 'People direct the intelligence.', lead: 'Strategy, production, design and technology come together under one creative direction. Explore the disciplines behind the work.' })}
    <div class="team-grid" data-stagger>
      ${[['Creative Direction', 'Strategy & ideas', 'strategy'], ['AI Production', 'Directed intelligence', 'editing'], ['Brand & Design', 'Distinctive by design', 'brand'], ['Technology', 'Digital experiences', 'web']]
        .map(([role, n, artwork]) => `<article class="member" data-reveal data-tilt>${ph({ r, artwork, label: role, ratio: '4x5', size: '1000 × 1250' })}<h3 class="member__name">${n}</h3><p class="member__role">${role}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-dark careers" id="careers">
  <div class="container careers__grid">
    <div>
      <div data-reveal>${label('Careers', '08')}</div>
      <h2 class="h2" data-reveal="words">Build the future of creative work.</h2>
      <p class="lead" data-reveal>We are always happy to meet talented people who combine craft with curiosity about intelligent tools.</p>
      <div data-reveal>${btn({ href: `mailto:${SITE.email}?subject=${encodeURIComponent('Portfolio for CEREVIK careers')}`, text: 'Send your portfolio', ico: 'mail' })}</div>
    </div>
    <ul class="disciplines" data-stagger>
      ${['AI video & film direction', 'Motion design & 3D', 'Graphic & brand design', 'Creative strategy & copy', 'Front-end & platform engineering', 'Production & account leadership']
        .map(d => `<li data-reveal>${icon('sparkles')}<span>${d}</span>${icon('arrowUpRight')}</li>`).join('\n      ')}
    </ul>
  </div>
</section>

${ctaBand(r)}
${playerDialog()}
`
};
