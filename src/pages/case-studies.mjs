import { icon, esc, label } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { filmOf, filmStrip } from '../films.mjs';
import { INTERACTIVE_PROJECTS } from '../site.mjs';

/* Three client stories. Every line says what the film pages, the Work page or the client websites page already say.
   No results and no quotes: add them only with figures and words the client has approved. */
const licensing = filmOf('securevisa-licensing-ads'), crypto = filmOf('crypto-platform-ads');
const screen = INTERACTIVE_PROJECTS.find(p => p.name === 'ITSEC & SVG');

const CASES = [
  {
    id: 'securevisa', published: '2026-12-27', name: 'SecureVisa', title: 'SecureVisa: making licensing clear in seconds',
    facts: [['Client', 'SecureVisa Group, Dubai'], ['Field', 'UAE licensing & compliance']],
    need: licensing.story[1],
    made: [
      'Two 15-second vertical ads with AI presenters: DFSA licensing in DIFC, and launching a virtual asset business in Dubai.',
      'Two 15-second vertical ads for starting a crypto company in Dubai, built around a rocket launch.',
      'The SecureVisa website.'
    ],
    craft: [...licensing.craft, crypto.craft[2]],
    films: [licensing],
    links: r => [[`${r}films/${licensing.slug}.html`, 'Watch the licensing ads'], [`${r}films/${crypto.slug}.html`, 'Watch the crypto ads']],
    site: 'https://www.securevisanow.com'
  },
  {
    id: 'itsec', published: '2026-12-27', name: 'ITSEC', title: 'ITSEC: giving an unbranded platform a finished look',
    facts: [['Client', 'ITSEC, Dubai'], ['Field', 'Cybersecurity, Dubai']],
    need: crypto.story[1],
    made: [
      'Two 15-second vertical product ads for a white label crypto platform, one in gold and one in green.',
      'The ITSEC website.',
      'An interactive screen for ITSEC and SVG.'
    ],
    craft: crypto.craft.slice(0, 2),
    films: [crypto],
    links: r => [[`${r}films/${crypto.slug}.html`, 'Watch the crypto ads'], [screen.url, 'Open the interactive screen']],
    site: 'https://www.itsecnow.com'
  },
  {
    id: 'malath-connect', published: '2026-12-30', name: 'Malath Connect', title: 'Malath Connect: a digital gateway to Abu Dhabi investment projects',
    facts: [['Client', 'Malath Real Estate Investment'], ['Field', 'Real estate investment, Abu Dhabi']],
    need: 'Present investment projects and corporate information in one public digital experience, with a clear route for visitors to register their interest.',
    made: [
      'A bilingual digital platform for exploring Malath real estate investment projects.',
      'A public corporate profile and project information.',
      'A way for interested visitors to register directly through the platform.'
    ],
    craft: [
      ['One clear destination', 'Project discovery, company information and interest registration are brought together in one experience.'],
      ['Arabic and English', 'Visitors can access the experience in both languages.']
    ],
    films: [],
    picture: 'malath-connect',
    links: r => [[`${r}client-websites.html`, 'Explore our client websites'], [`${r}platforms.html`, 'Explore our digital platforms']],
    site: 'https://connect.malathinvestment.com/'
  }
];

const outside = href => /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
const link = (href, text) => `<a class="link-arrow" href="${href}"${outside(href)}>${esc(text)} ${icon('arrowRight')}</a>`;

export const caseStudies = {
  cases: CASES,
  path: 'case-studies.html', title: 'Case Studies', crumb: 'Case studies', nav: 'work', bodyClass: 'page-guide page-cases',
  description: 'Three CEREVIK client stories in the UAE: AI films, websites, interactive experiences and a digital investment platform.',
  styles: ['film-cards.css', 'films.css'], scripts: ['films.js'], card: `assets/img/films/${crypto.videos[0].file}.webp`,
  body: r => `
<article class="guide">
  <header class="guide__head is-dark"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}work.html">Work</a></li><li><span aria-current="page">Case studies</span></li></ol></nav>
    ${label('Case studies')}
    <h1 class="display guide__title">What our clients needed, and what we made.</h1>
    <p class="page-hero__lead">AI video production, websites and digital platforms for clients in Dubai and Abu Dhabi. Explore the actual work.</p>
  </div></header>
  <div class="container guide__grid">
    <nav class="guide__toc" aria-label="On this page"><p>On this page</p><ol>${CASES.map(c => `<li><a href="#${c.id}">${esc(c.name)}</a></li>`).join('')}</ol></nav>
    <div class="guide__body">
      ${CASES.map(c => `<section id="${c.id}">
        <h2>${esc(c.title)}</h2>
        <div class="guide__example">${c.facts.map(([k, v]) => `<div><strong>${esc(k)}</strong><span>${esc(v)}</span></div>`).join('')}</div>
        <h3>What was needed</h3>
        <p>${esc(c.need)}</p>
        <h3>What we made</h3>
        <ul class="guide__check">${c.made.map(m => `<li>${icon('check')}<span>${esc(m)}</span></li>`).join('')}</ul>
        <h3>How we made it clear</h3>
        <ul class="guide__check">${c.craft.map(([t, d]) => `<li>${icon('check')}<span><strong>${esc(t)}</strong><br>${esc(d)}</span></li>`).join('')}</ul>
        <p class="fp-links">${[...c.links(r), [c.site, 'Visit the website']].map(([h, t]) => link(h, t)).join('')}</p>
        ${c.films.map(f => filmStrip(f, r)).join('')}${c.picture ? `<figure class="case-platform"><a href="${c.site}" target="_blank" rel="noopener noreferrer"><img src="${r}assets/img/sites/${c.picture}.webp" srcset="${r}assets/img/sites/${c.picture}-sm.webp 640w, ${r}assets/img/sites/${c.picture}.webp 1372w" sizes="(max-width: 760px) 90vw, 720px" width="1372" height="857" loading="lazy" decoding="async" alt="Malath Connect public website preview"></a><figcaption>Malath Connect public website preview</figcaption></figure>` : ''}
      </section>`).join('\n      ')}
    </div>
  </div>
</article>

<section class="section section--tight"><div class="container">
  <h2 class="h2">Start a project in Dubai and the UAE.</h2>
  <p class="lead">Explore AI video for Dubai businesses, or discuss a creative production partnership.</p>
  <p class="fp-links">${link(`${r}services/ai-video-dubai.html`,'AI video in Dubai and the UAE')} ${link(`${r}partnerships.html`,'Explore partnerships')}</p>
</div></section>
${ctaBand(r)}
`
};
