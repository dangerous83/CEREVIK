import { FILMS, filmOf, filmBody, filmCard, filmStrip, videoData } from '../films.mjs';
import { SERVICE_LINKS } from '../film-services.mjs';
import { icon, btn, sectionHead, label } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { FILMS_FAQ, filmsLook, filmsQuestions } from '../page-texts.mjs';

const lead = 'Every film here plays in full. Each one has its own page that says who it was made for, what it had to do and how it was made.';
const OWN = ['two-souls-one-heartbeat', 'cyber-knuckle', 'alcon-mobile'];

export const films = {
  path: 'films.html', title: 'Films', crumb: 'Films', nav: 'work', bodyClass: 'page-films',
  description: 'Watch AI films by CEREVIK in full: presenter ads for SecureVisa Group, product ads for ITSEC, a cinematic concept film and an action short.',
  styles: ['film-cards.css', 'films.css', 'page-text.css'], scripts: ['films.js'], card: 'assets/img/films/cyber-knuckle.webp', faqs: FILMS_FAQ,
  body: r => `
<section class="fh is-dark">
  <div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}services/ai-video.html">AI Video</a></li><li><span aria-current="page">Films</span></li></ol></nav>
    <div class="fh__head"><div>${label('AI film portfolio')}<h1 class="display display--page">AI films you can watch.</h1></div><p class="lead">${lead}</p></div>
    <h2 class="fh__part">Made on our own initiative</h2>
    <div class="fh__own">${OWN.map((slug, i) => filmCard(filmOf(slug), r, { note: filmOf(slug).line, cls: i ? '' : 'fc--lead', eager: !i, sizes: i ? '(max-width: 640px) 92vw, 34vw' : '(max-width: 900px) 92vw, 62vw' })).join('')}</div>
    <h2 class="fh__part">Made for clients</h2>
    <div class="fh__client">${FILMS.filter(f => f.client).map(f => filmStrip(f, r)).join('')}</div>
  </div>
</section>

<section class="section section--tight is-dark nexo"><div class="container nexo__in">
  <div><h2 class="h2">Ten more, made for NEXO TV.</h2><p class="lead">These short dramas were made as part of the NEXO TV project, and NEXO TV owns them. A notice says so before each film starts.</p></div>
  ${btn({ href: `${r}services/ai-video.html#private-ai-films`, text: 'Open the screening room', variant: 'ghost', ico: 'film' })}
</div></section>

${filmsLook(r)}

<section class="section">
  <div class="container">
    ${sectionHead({ label: 'Your film', title: 'Which one is closest to yours?', lead: 'Tell us which film you liked and what you would change. That is already a good start for a brief.' })}
    <p class="fp-links fp-links--big">${Object.entries(SERVICE_LINKS).map(([s, t]) => `<a class="link-arrow" href="${r}services/${s}.html">${t} ${icon('arrowRight')}</a>`).join('')}<a class="link-arrow" href="${r}guides/ai-film-brief.html">How to brief an AI film ${icon('arrowRight')}</a></p>
  </div>
</section>

${filmsQuestions()}

${ctaBand(r, { title: 'Tell us about your film.', lead: 'A few lines are enough: what it is for, who should see it and when it has to be ready.', interest: 'ai-video', text: 'Discuss your film' })}
`
};

export const filmPages = FILMS.map(f => ({
  path: `films/${f.slug}.html`, title: f.title, crumb: f.title, nav: 'work', bodyClass: 'page-film', description: f.seo.description,
  styles: ['film-cards.css', 'films.css'], scripts: ['films.js'], card: `assets/img/films/${f.videos[0].file}.webp`, film: f, films: videoData(f),
  body: r => `
${filmBody(f, r, SERVICE_LINKS)}

${ctaBand(r, { title: 'Tell us about your film.', lead: 'A few lines are enough: what it is for, who should see it and when it has to be ready.', interest: 'ai-video', text: 'Discuss your film' })}
`
}));
