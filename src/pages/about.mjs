import { SITE } from '../site.mjs';
import { icon, esc, ph, sectionHead, btn } from '../helpers.mjs';
import { pageHero, ctaBand } from '../components.mjs';

export default {
  path: 'about.html',
  title: 'About — Intelligence Expressed Through Creativity',
  description: 'CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.',
  nav: 'about',
  bodyClass: 'page-about',
  body: r => `
${pageHero({
  r, crumbs: [['', 'About']], label: 'About CEREVIK',
  title: 'Intelligence expressed<br><span class="text-grad">through creativity.</span>',
  lead: 'CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.',
  actions: `${btn({ href: `${r}contact.html`, text: 'Work with us' })}${btn({ href: '#careers', text: 'Join the team', variant: 'ghost', ico: 'arrowRight' })}`
})}

<section class="section section--flush-top name-story" id="name">
  <div class="container">
    <p class="eyebrow" data-reveal><span class="eyebrow__index">01</span><span data-scramble>The name / the reason</span></p>
    <div class="name-split">
      <div class="name-split__part" data-reveal><p class="name-split__word">CERE</p><h2 class="h3 accent">From cerebral</h2><p>CERE comes from cerebral, suggesting thinking, intelligence and ideas.</p></div>
      <div class="name-split__part" data-reveal><p class="name-split__word">VIK</p><h2 class="h3 accent">A distinctive sound</h2><p>VIK is a distinctive ending chosen for its sound — confident, short and memorable.</p></div>
    </div>
    <div class="quote-box is-dark" data-reveal="zoom">
      <p class="eyebrow">The intended brand meaning</p>
      <p class="quote-box__text">Intelligence expressed<br>through creativity.</p>
    </div>
  </div>
</section>

<section class="section is-dark symbol-story" id="symbol">
  <div class="container symbol-story__grid">
    <div class="symbol-story__art" data-reveal="zoom">
      <div class="orbit" aria-hidden="true"><span></span><span></span><span></span></div>
      <img src="${r}assets/brand/cerevik-symbol.png" alt="The CEREVIK symbol: three tapered surfaces converging on one point" width="267" height="273" loading="lazy">
    </div>
    <div>
      <p class="eyebrow" data-reveal><span class="eyebrow__index">02</span><span data-scramble>The visual idea</span></p>
      <h2 class="h2" data-reveal="words">Three expressions.<br><span class="text-grad">One point of focus.</span></h2>
      <ol class="triad" data-stagger>
        ${[['Ideas', 'An open, human starting point: curiosity, imagination and a useful question.'], ['Intelligence', 'A thoughtful way to explore possibilities, find patterns and refine the work.'], ['Impact', 'The point where strategy and craft become an experience people can recognise.']]
          .map(([t, d], i) => `<li data-reveal><span class="triad__num">0${i + 1}</span><div><h3 class="h3">${t}</h3><p>${d}</p></div></li>`).join('\n        ')}
      </ol>
      <p class="fine" data-reveal>Movement with purpose: the mark can be read as possibilities coming into focus — distinct ideas guided toward a meaningful outcome.</p>
    </div>
  </div>
</section>

<section class="section" id="approach">
  <div class="container">
    ${sectionHead({ index: '03', label: 'Our approach', title: 'Human judgement.<br><span class="text-grad">Intelligent execution.</span>', lead: 'Advertising gives the work a reason to exist. Intelligent tools expand the ways it can be explored and produced. Creative direction connects both to a coherent brand experience.' })}
    <div class="caps" data-stagger>
      ${[['Brand thinking', 'Positioning, campaign ideas and a clear creative direction.', 'target'], ['Creative design', 'Identity, art direction and communication across touchpoints.', 'pen'], ['Intelligent production', 'AI-assisted exploration, image-making and moving content.', 'cpu'], ['Experience delivery', 'A consistent identity from the first impression to the final application.', 'sparkles']]
        .map(([t, d, i], n) => `<article class="cap spotlight" data-reveal data-tilt><span class="cap__num">0${n + 1}</span><span class="cap__ico">${icon(i)}</span><h3 class="h3">${t}</h3><p>${d}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-tinted voice">
  <div class="container voice__grid">
    <div data-reveal>
      <p class="eyebrow"><span class="eyebrow__index">04</span><span data-scramble>A clear creative voice</span></p>
      <h2 class="h2">Confident. Curious.<br><span class="text-grad">Considered.</span></h2>
    </div>
    <ol class="voice__list" data-stagger>
      ${[['Lead with the idea.', 'Start with the useful thought, not a list of production tools.'], ['Make the promise concrete.', 'Explain what the experience does for the brand and the audience.'], ['Keep the language human.', 'Use familiar words, direct sentences and a clear next step.']]
        .map(([t, d], i) => `<li data-reveal><span>0${i + 1}</span><div><h3 class="h3">${t}</h3><p>${d}</p></div></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section team">
  <div class="container">
    ${sectionHead({ index: '05', label: 'The team', title: 'People who direct<br>the <span class="text-grad">intelligence.</span>', lead: 'A compact senior team of strategists, directors, designers and engineers. Add your team portraits here.' })}
    <div class="team-grid" data-stagger>
      ${[['Founder & Creative Director', 'Name Surname'], ['Head of AI Production', 'Name Surname'], ['Design Director', 'Name Surname'], ['Technology Lead', 'Name Surname']]
        .map(([role, n]) => `<article class="member" data-reveal>${ph({ label: 'Team portrait', ratio: '4x5', size: '1000 × 1250' })}<h3 class="member__name">${n}</h3><p class="member__role">${role}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-dark careers" id="careers">
  <div class="container careers__grid">
    <div>
      <p class="eyebrow" data-reveal><span class="eyebrow__index">06</span><span data-scramble>Careers</span></p>
      <h2 class="h2" data-reveal="words">Build the future of<br><span class="text-grad">creative work.</span></h2>
      <p class="lead" data-reveal>We are always happy to meet talented people who combine craft with curiosity about intelligent tools.</p>
      <div data-reveal>${btn({ href: `mailto:${SITE.email}?subject=${encodeURIComponent('Portfolio — CEREVIK careers')}`, text: 'Send your portfolio', ico: 'mail' })}</div>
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
