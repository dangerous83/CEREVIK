import { SITE } from '../site.mjs';
import { icon, esc, ph, sectionHead, btn, label, petalMark } from '../helpers.mjs';
import { pageHero, ctaBand } from '../components.mjs';
import { brandFilm, brandFilmEntry } from '../brand-film.mjs';

export default {
  path: 'about.html',
  title: 'About | Intelligence Expressed Through Creativity',
  description: 'CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.',
  nav: 'about',
  bodyClass: 'page-about',
  brandFilm: true, films: [brandFilmEntry], styles: ['brand-film.css'], scripts: ['brand-film.js'],
  body: r => `
${pageHero({
  r, artwork: 'agency-team', crumbs: [['', 'About']], label: 'About CEREVIK',
  title: 'Intelligence expressed through creativity.',
  lead: 'CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.',
  actions: `${btn({ href: `${r}contact.html`, text: 'Work with us' })}${btn({ href: '#careers', text: 'Join the team', variant: 'ghost', ico: 'arrowRight' })}`
})}

${brandFilm(r, { label: 'Our film', title: 'Some things stay.', lead: 'What we believe, in one minute: the tools are intelligent, the judgement is human. Best with the sound on.' })}

<section class="section name-story" id="name">
  <div class="container">
    <div data-reveal>${label('The name, the reason', '01')}</div>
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
      <div data-reveal>${label('The visual idea', '02')}</div>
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
    ${sectionHead({ index: '03', label: 'Our approach', title: 'Human judgement. Intelligent execution.', lead: 'Advertising gives the work a reason to exist. Intelligent tools expand the ways it can be explored and produced. Creative direction connects both to a coherent brand experience.' })}
    <div class="caps" data-stagger>
      ${[['Brand thinking', 'Positioning, campaign ideas and a clear creative direction.', 'target'], ['Creative design', 'Identity, art direction and communication across touchpoints.', 'pen'], ['Intelligent production', 'AI-assisted exploration, image-making and moving content.', 'sparkles'], ['Experience delivery', 'A consistent identity from the first impression to the final application.', 'layers']]
        .map(([t, d, i], n) => `<article class="cap" data-reveal data-tilt><span class="cap__num">0${n + 1}</span><span class="cap__ico">${icon(i)}</span><h3 class="h3">${t}</h3><p>${d}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-tinted voice">
  <div class="container voice__grid">
    <div data-reveal>
      ${label('A clear creative voice', '04')}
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
    ${sectionHead({ index: '05', label: 'Creative disciplines', title: 'People direct the intelligence.', lead: 'Strategy, production, design and technology come together under one creative direction. Explore the disciplines behind the work.' })}
    <div class="team-grid" data-stagger>
      ${[['Creative Direction', 'Strategy & ideas', 'strategy'], ['AI Production', 'Directed intelligence', 'editing'], ['Brand & Design', 'Distinctive by design', 'brand'], ['Technology', 'Digital experiences', 'web']]
        .map(([role, n, artwork]) => `<article class="member" data-reveal data-tilt>${ph({ r, artwork, label: role, ratio: '4x5', size: '1000 × 1250' })}<h3 class="member__name">${n}</h3><p class="member__role">${role}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-dark careers" id="careers">
  <div class="container careers__grid">
    <div>
      <div data-reveal>${label('Careers', '06')}</div>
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
`
};
