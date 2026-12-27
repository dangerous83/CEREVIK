import { icon, esc, btn, label } from './helpers.mjs';
import { SITE } from './site.mjs';
import { watchAttrs } from './ai-projects.mjs';

/* The films with a page of their own. Everything written here can be seen or heard in the film itself.
   The files live in the film bucket and stream from /media/<file>.mp4 (server/public-films.mjs).
   Left out on purpose: films that show the UAE flag or soldiers (AI pictures of national symbols need official approval there),
   the unofficial ASIN music video, private tributes, and the NEXO TV films, which NEXO TV owns. */
export const PUBLISHED = '2026-12-23T07:00:00+08:00';
const V = (file, name, seconds, w, h, description, script = []) => ({ file, name, seconds, w, h, description, script });

export const FILMS = [
  {
    slug: 'securevisa-licensing-ads', title: 'SecureVisa licensing ads', type: 'AI commercials', client: 'SecureVisa Group',
    line: 'Two vertical ads with an AI presenter, for a licensing firm in Dubai.',
    lead: 'Two fifteen-second ads for a licensing firm in Dubai. A presenter looks you in the eye, says what the firm does and asks for one thing: a call.',
    story: ['What the ads had to do', 'Financial licensing is hard to show. There is no product to hold, and the words are long. The ads had to make “DFSA licensing” and “virtual asset company” clear within seconds, to people who are scrolling on a phone.'],
    craft: [
      ['A presenter instead of a diagram', 'A calm face and a clear voice carry a dry subject further than charts.'],
      ['A setting that names the city', 'The skyline behind the desk and the Museum of the Future behind the walk say Dubai before the voice does.'],
      ['Words on screen, always', 'Every key phrase appears as large type, so the ads also work with the sound off.']
    ],
    facts: [['Made for', 'SecureVisa Group, Dubai'], ['What it is', 'Two vertical ads'], ['Length', '15 seconds each'], ['Format', '9:16'], ['Language', 'English voice-over and captions']],
    videos: [
      V('securevisa-dfsa-difc-licensing', 'DFSA licensing in DIFC', 15, 720, 1280, 'A 15-second vertical ad with an AI presenter for SecureVisa Group: DFSA licensing in DIFC, from setup to approval.', ['DFSA licensing in DIFC made simple.', 'Complete support for setup, approvals and compliance, backed by deep regulatory expertise and a process that stays confidential and secure.', 'Book a free consultation. Call us today.']),
      V('securevisa-vara-virtual-asset', 'Virtual asset companies in Dubai', 15, 720, 1280, 'A 15-second vertical ad with two AI presenters for SecureVisa Group: launching a virtual asset business in Dubai.', ['Launch your virtual asset business in Dubai.', 'Get support for company setup, VARA application preparation, business plan, compliance package, documentation and bank account opening coordination.', 'From advisory to exchange services, SecureVisa helps you move forward with confidence. Book your free consultation today.'])
    ],
    seo: { title: 'SecureVisa: AI Presenter Ads for a Dubai Firm', description: 'Watch two 15-second vertical ads with AI presenters, made for SecureVisa Group in Dubai. See how a hard subject becomes clear in seconds.' },
    services: ['ai-commercials', 'ai-video-dubai'], tall: true
  },
  {
    slug: 'crypto-platform-ads', title: 'Crypto platform ads', type: 'AI commercials', client: 'ITSEC and SecureVisa Group',
    line: 'Four vertical product ads: a trading platform, and the licence that comes first.',
    lead: 'Four vertical ads, two ideas. One shows a trading platform to the companies that will run it. The other shows the licence that comes first.',
    story: ['What the ads had to do', 'A white label platform is software that nobody has put a name on yet, so there was no famous app to show. The films had to make an unbranded product look finished and worth owning.'],
    craft: [
      ['The product is the hero', 'Phones and monitors stand on a black stage and turn slowly, like watches in a shop window.'],
      ['Two versions of one idea', 'The platform film exists in gold and in green, so both can run side by side.'],
      ['A picture for a hard sentence', '“Start your crypto company in Dubai” became a rocket on its launch pad: first the paperwork, then the launch.']
    ],
    facts: [['Made for', 'ITSEC and SecureVisa Group, Dubai'], ['What it is', 'Four vertical ads'], ['Length', '15 seconds each'], ['Format', '9:16, 1080 × 1920'], ['Language', 'English on screen, no voice']],
    videos: [
      V('itsec-crypto-platform-gold', 'White label platform, gold version', 15, 1080, 1920, 'A 15-second vertical product ad for ITSEC: a white label crypto platform on three phones, in black and gold.'),
      V('itsec-crypto-platform-green', 'White label platform, green version', 15, 1080, 1920, 'A 15-second vertical product ad for ITSEC: the same white label crypto platform on phone, tablet and monitor, in black and green.'),
      V('securevisa-crypto-company-gold', 'Crypto company in Dubai, gold version', 15, 1080, 1920, 'A 15-second vertical ad for SecureVisa Group: a golden rocket stands for a crypto company that is ready to launch in Dubai.'),
      V('securevisa-crypto-company-orange', 'Crypto company in Dubai, second version', 15, 1080, 1920, 'A 15-second vertical ad for SecureVisa Group: a robot hand, a phone and a rocket launch tell the way from compliance to launch.')
    ],
    seo: { title: 'Crypto Platform Ads: AI Product Films for ITSEC', description: 'Watch four 15-second vertical product ads for ITSEC and SecureVisa Group: a white label crypto platform and a rocket launch, made with AI.' },
    services: ['ai-commercials', 'ai-video-dubai'], tall: true
  },
  {
    slug: 'alcon-mobile', title: 'Alcon Mobile', type: 'AI product film', client: '',
    line: 'A phone opens up in the air. Forty-four seconds in black, steel and red.',
    lead: 'A phone opens like a watch. Forty-four seconds in black, steel and one red light.',
    story: ['A launch film without a launch event', 'We made this film on our own initiative, to see how far AI can carry the language of a big phone launch: the slow reveal, the camera, the parts that float apart.'],
    craft: [
      ['One colour rule', 'Everything is black, grey or steel. Red appears only where the phone is alive.'],
      ['The inside is the star', 'The exploded view shows what a camera cannot film: every layer in the air at once.'],
      ['Few words', 'The voice-over speaks in short lines, so the picture has time.']
    ],
    note: 'A self-initiated film. The lines of the voice-over belong to its script. They are not claims about a phone you can buy.',
    facts: [['Made for', 'Our own portfolio'], ['What it is', 'A product film'], ['Length', '44 seconds'], ['Format', '16:9'], ['Language', 'English voice-over'], ['Created by', 'Alvin Jampazar']],
    videos: [V('alcon-mobile', 'Alcon Mobile', 44, 1280, 720, 'A 44-second AI product film: a black flagship phone, its camera, its chip and every inner part floating in the air.', ['Introducing the world’s first true AI-powered flagship.', 'Powered by our most advanced neural chip yet. The most advanced interface ever built.', 'Every detail engineered for the future. This is Alcon.', 'Unbreakable by design. Every detail captured in stunning clarity.', 'Try it for yourself. Because once you connect, you’re never going back.'])],
    seo: { title: 'Alcon Mobile: AI Product Film for a Phone', description: 'Watch a 44-second AI product film: a black flagship phone, its camera and every inner part floating in the air. A self-initiated film by CEREVIK.' },
    services: ['ai-commercials', 'ai-brand-films'], person: true
  },
  {
    slug: 'two-souls-one-heartbeat', title: 'Two Souls, One Heartbeat', type: 'AI concept film', client: '',
    line: 'A rider, a black car and one long road. Two minutes at dawn.',
    lead: 'A rider leaves before sunrise. On a forest road, something answers. Two minutes about speed, nerve and respect.',
    story: ['The story', 'The film follows a woman from the quiet of her room to a black motorcycle, and onto a road where a black supercar pulls up beside her. They race through forest and desert until both stop, and two people look at each other.'],
    craft: [
      ['One light from start to end', 'Low sun, dust and long shadows hold every shot together.'],
      ['The same machine in every frame', 'The car, the motorcycle and the black suit stay the same from the forest to the desert.'],
      ['Titles instead of a narrator', 'A few short lines on the screen tell you what the two feel. The engines do the rest.']
    ],
    note: 'A concept film, made on our own initiative. It was not commissioned by Automobili Lamborghini, and we have no connection with the company. The badge and the design of the car belong to their owner.',
    facts: [['Made for', 'Our own portfolio'], ['What it is', 'A concept film'], ['Length', '2 minutes 10 seconds'], ['Format', '16:9, 1080p'], ['Language', 'English titles and voice'], ['Created by', 'Alvin Jampazar']],
    videos: [V('two-souls', 'Two Souls, One Heartbeat', 130, 1920, 1080, 'A two-minute AI concept film: a rider and a black supercar meet on a forest road at dawn and race into the desert. Not commissioned by the car maker.')],
    seo: { title: 'Two Souls, One Heartbeat: AI Concept Film', description: 'Watch a two-minute cinematic AI concept film: a rider and a black supercar meet on a forest road at dawn. Self-initiated, not commissioned by the car maker.' },
    services: ['ai-brand-films'], person: true
  },
  {
    slug: 'cyber-knuckle', title: 'Cyber Knuckle: Endless Battle', type: 'AI short film', client: '',
    line: 'A ruined city, giant creatures and a team with a sense of humour.',
    lead: 'Kyle waits on a rooftop with a rifle. Below her, the city belongs to the creatures. Almost six minutes of action, jokes and teamwork.',
    story: ['The story', 'A team of women holds a ruined city against giant creatures. Kyle covers the others from above, Alex brings the heavy weapon and Amber walks straight into the crowd. Between the explosions they tease each other like colleagues on a long shift.'],
    craft: [
      ['Faces that stay the same', 'Each character returns in close-up, in a fight and in a wide shot, and you know her every time.'],
      ['People who talk', 'The story is told in what the characters say to each other, not by a narrator.'],
      ['Scale', 'A small figure, a long street, a creature as tall as a house: the wide shots make the danger believable.']
    ],
    note: 'A self-initiated short film. It shows fantasy violence.',
    facts: [['Made for', 'Our own portfolio'], ['What it is', 'An action short film'], ['Length', '5 minutes 47 seconds'], ['Format', '16:9'], ['Language', 'English dialogue'], ['Created by', 'Alvin Jampazar']],
    videos: [V('cyber-knuckle', 'Cyber Knuckle: Endless Battle', 347, 1280, 720, 'An action short film made with AI: Kyle, Alex, Amber and their team hold a ruined city against giant creatures.')],
    seo: { title: 'Cyber Knuckle: AI Action Short Film', description: 'Watch Cyber Knuckle, an almost six-minute action short film made with AI: photorealistic characters who talk, fight and stay the same in every shot.' },
    services: ['ai-brand-films'], person: true
  }
];
export const filmOf = slug => FILMS.find(f => f.slug === slug);

const time = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const iso = s => `PT${s >= 60 ? `${Math.floor(s / 60)}M` : ''}${s % 60 ? `${s % 60}S` : ''}`;
const total = f => f.videos.reduce((n, v) => n + v.seconds, 0);
/** The words under a film: who it was made for, or that it is our own. */
export const madeFor = f => f.client ? `Made for ${f.client}` : 'Self-initiated';
const pic = (v, r, { sizes, eager = false, cls = '', alt = '' }) => { const tall = v.h > v.w, small = tall ? 400 : 800, large = tall ? 720 : v.w >= 1600 || v.file === 'cyber-knuckle' ? 1600 : v.w; return `<img${cls ? ` class="${cls}"` : ''} src="${r}assets/img/films/${v.file}.webp" srcset="${r}assets/img/films/${v.file}-sm.webp ${small}w, ${r}assets/img/films/${v.file}.webp ${large}w" sizes="${sizes}" alt="${esc(alt)}" width="${POSTER[v.file][0]}" height="${POSTER[v.file][1]}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`; };
const POSTER = Object.fromEntries(FILMS.flatMap(f => f.videos).map(v => [v.file, v.h > v.w ? [720, 1280] : { 'cyber-knuckle': [1600, 768], 'two-souls': [1600, 788] }[v.file] || [1280, 720]]));

/** One film as a card. It rests in our greens, shows its real colours under the hand and plays there without sound. */
export const filmCard = (f, r, { sizes = '(max-width: 760px) 92vw, 50vw', note = '', cls = '', eager = false } = {}) => { const v = f.videos[0]; return `<a class="fc${f.tall ? ' fc--tall' : ''}${cls ? ` ${cls}` : ''}" href="${r}films/${f.slug}.html" data-film-card data-clip="/media/${v.file}.mp4">
  <span class="fc__pic">${pic(v, r, { sizes, eager, alt: v.description })}</span>
  <span class="fc__play" aria-hidden="true">${icon('play')}<i>${f.videos.length > 1 ? `${f.videos.length} films` : time(total(f))}</i></span>
  <span class="fc__text"><b>${esc(f.title)}</b><small>${esc(madeFor(f))}</small>${note ? `<em>${esc(note)}</em>` : ''}</span>
</a>`; };

/** A film as a card that plays in the window on the same page (playerDialog must be on it). line says whose film it is.
    still: true keeps a large film from playing under the hand; nothing of it loads before a press.
    clip: a short silent preview (/media/cut-....mp4) plays instead of the film. poster: the picture in the window, when it is not the cover. */
export const watchCard = ({ line, clip, poster, ...film }, r, { sizes = '(max-width: 760px) 92vw, 50vw' } = {}) => `<a class="fc" ${watchAttrs({ ...film, poster: `${r}assets/img/films/${poster || film.cover}.webp` })} data-film-card${clip || film.type === 'site' && !film.still ? ` data-clip="${clip || film.url}"` : ''} aria-label="Watch ${esc(film.title)}">
  <span class="fc__pic"><img src="${r}assets/img/films/${film.cover}.webp" srcset="${r}assets/img/films/${film.cover}-sm.webp 800w, ${r}assets/img/films/${film.cover}.webp 1280w" sizes="${sizes}" alt="" width="1280" height="720" loading="lazy" decoding="async"></span>
  <span class="fc__play" aria-hidden="true">${icon('play')}<i>${time(film.seconds)}</i></span>
  <span class="fc__text"><b>${esc(film.title)}</b><small>${esc(line)}</small></span>
</a>`;

/** Boss Alvin's own choice of films. Home and Pricing show them as cards that play in the window on the page (watchCard). */
export const PICKS = {
  services: { id: 'my-services', title: 'My Services — Showreel', line: 'Presented by Alvin Jampazar', type: 'site', url: '/media/ceo-film-2.mp4', still: true, seconds: 175, cover: 'door-my-services' },
  cyber: { id: 'cyber-knuckle', title: 'Cyber Knuckle: Endless Battle', line: 'Self-initiated', type: 'site', url: '/media/cyber-knuckle.mp4', seconds: 347, cover: 'door-cyber-knuckle' },
  nexosphere: { id: 'nexosphere', title: 'NexoSphere', line: 'Product film for a digital platform', type: 'site', url: '/media/nexosphere.mp4', still: true, seconds: 127, cover: 'pick-nexosphere' },
  alcon: { id: 'alcon-mobile', title: 'Alcon Mobile', line: 'Self-initiated', type: 'site', url: '/media/alcon-mobile.mp4', seconds: 44, cover: 'alcon-mobile' }
};

/** A reason to look for a film. The card plays its film in the window on the same page; the round arrow is the way to the service page. */
export const serviceDoor = ({ to, title, line, film }, r) => `<div class="fc fc--door" data-film-card${film.type === 'site' && !film.still ? ` data-clip="${film.url}"` : ''}>
  <span class="fc__pic"><img src="${r}assets/img/films/${film.cover}.webp" srcset="${r}assets/img/films/${film.cover}-sm.webp 800w, ${r}assets/img/films/${film.cover}.webp 1280w" sizes="(max-width: 640px) 92vw, (max-width: 900px) 46vw, 33vw" alt="" width="1280" height="720" loading="lazy" decoding="async"></span>
  <span class="fc__play" aria-hidden="true">${icon('play')}<i>${time(film.seconds)}</i></span>
  <span class="fc__text"><b>${esc(title)}</b><em>${esc(line)}</em></span>
  <a class="fc__hit" ${watchAttrs({ ...film, title: film.name, poster: `${r}assets/img/films/${film.cover}.webp` })} aria-label="Watch ${esc(film.name)}"></a>
  <a class="fc__go" href="${r}services/${to}.html" aria-label="More about ${esc(title)}">${icon('arrowRight')}</a>
</div>`;

/** A campaign of vertical films: every version stands beside the others, like phones on a shelf. */
export const filmStrip = (f, r) => `<a class="fs" href="${r}films/${f.slug}.html" data-film-card><span class="fs__pics">${f.videos.map(v => `<span>${pic(v, r, { sizes: '(max-width: 900px) 44vw, 17vw', alt: v.description })}</span>`).join('')}</span><span class="fs__text"><b>${esc(f.title)}</b><small>${esc(madeFor(f))}</small><em>${esc(f.line)}</em></span></a>`;

/** A dark opening picture from one of our films. The hand is a lamp: where it points, the green picture becomes the real one. */
export function lampHero({ r, film, crumbs, kind, title, lead, actions, focus = '50% 50%' }) {
  // Vertical films stand side by side; a wide film fills the whole opening.
  const f = filmOf(film), shown = f.tall ? f.videos.slice(0, 2) : f.videos.slice(0, 1), img = cls => `<div class="${cls}">${shown.map(v => pic(v, r, { sizes: f.tall ? '(max-width: 900px) 50vw, 27vw' : '100vw', eager: true })).join('')}</div>`;
  return `<section class="lamp${f.tall ? ' lamp--pair' : ''} is-dark" data-lamp aria-labelledby="lamp-title" style="--focus: ${focus}">
  <div class="lamp__pic" aria-hidden="true">${img('lamp__rest')}${img('lamp__real')}</div>
  <div class="container lamp__inner">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li>${crumbs.map(([h, t], i) => i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(t)}</span></li>` : `<li><a href="${r}${h}">${esc(t)}</a></li>`).join('')}</ol></nav>
    ${label(kind)}
    <h1 class="display lamp__title" id="lamp-title">${title}</h1>
    <p class="page-hero__lead">${esc(lead)}</p>
    <div class="page-hero__actions">${actions}</div>
  </div>
  <a class="lamp__credit" href="${r}films/${f.slug}.html">${icon('play')}<span>${f.client ? f.videos.length > 1 ? 'From the campaign' : 'From the film' : f.type === 'AI concept film' ? 'From our concept film' : 'From our own film'} “${esc(f.title)}”</span></a>
</section>`;
}

/** The player. Without scripts it is a normal video with its controls; with them, a cover lies on top until the first press. */
const player = (v, r, { main = false, cover = '' } = {}) => `<div id="${v.file}" class="fp-screen${v.h > v.w ? ' fp-screen--tall' : ''}" data-film-screen style="--ratio: ${v.w} / ${v.h}">
  <video controls playsinline preload="none" poster="${r}assets/img/films/${v.file}.webp" width="${v.w}" height="${v.h}" data-film="${v.file}" data-film-title="${esc(v.name)}" aria-label="${esc(v.name)}"><source src="/media/${v.file}.mp4" type="video/mp4">${v.script.length ? '' : ''}Your browser cannot play this film. <a href="/media/${v.file}.mp4">Open the file</a></video>
  <div class="fp-cover" data-film-cover>${pic(v, r, { sizes: main ? '(max-width: 1280px) 100vw, 1240px' : '(max-width: 760px) 92vw, 380px', eager: main })}${cover}<button type="button" class="fp-play" data-film-play aria-label="Play ${esc(v.name)}">${icon('play')}<span>${time(v.seconds)}</span></button></div>
</div>`;
const spoken = v => v.script.length ? `<details class="fp-script"><summary>${icon('plus')}<span>Read what is said</span></summary>${v.script.map(p => `<p>${esc(p)}</p>`).join('')}</details>` : '';

export function filmBody(f, r, SERVICE_LINKS) {
  const [first, ...more] = f.videos, talk = btn({ href: `${r}contact.html?interest=ai-video`, text: 'Discuss your film' }), all = btn({ href: `${r}films.html`, text: 'See all films', variant: 'ghost', ico: 'film' });
  const crumbs = `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}films.html">Films</a></li><li><span aria-current="page">${esc(f.title)}</span></li></ol></nav>`;
  const facts = `<dl class="fp-facts">${f.facts.map(([k, t]) => `<div><dt>${esc(k)}</dt><dd>${k === 'Created by' ? `<a href="https://www.alvinjampazar.com/" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}</dd></div>`).join('')}</dl>`;
  const head = `${label(`${f.type}`)}<h1 class="display fp-title">${esc(f.title)}</h1>`;
  const others = FILMS.filter(x => x.slug !== f.slug).slice(0, 3);
  return `<article class="fp is-dark">
  ${f.tall ? `<div class="container fp-top fp-top--tall">
    ${player(first, r, { main: true })}
    <div class="fp-intro">${crumbs}${head}<p class="page-hero__lead">${esc(f.lead)}</p><div class="page-hero__actions">${talk}${all}</div>${facts}</div>
  </div>` : `<div class="container fp-top">
    ${crumbs}
    ${player(first, r, { main: true, cover: `<div class="fp-cover__text">${head}</div>` })}
    <div class="fp-split"><div><p class="page-hero__lead">${esc(f.lead)}</p><div class="page-hero__actions">${talk}${all}</div></div>${facts}</div>
  </div>`}
  <div class="container fp-body">
    <section class="fp-story"><h2 class="h2">${esc(f.story[0])}</h2><p class="lead">${esc(f.story[1])}</p>${f.note ? `<p class="fp-note">${icon('film')}<span>${esc(f.note)}</span></p>` : ''}${spoken(first)}</section>
    <section class="fp-craft" aria-labelledby="craft-h"><h2 class="h3" id="craft-h">${f.client ? 'How we made it clear' : 'What to look for'}</h2><ol>${f.craft.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol></section>
  </div>
  ${more.length ? `<section class="container fp-more" aria-labelledby="more-h"><h2 class="h2" id="more-h">From the same campaign</h2><div class="fp-more__grid">${more.map(v => `<figure>${player(v, r)}<figcaption><b>${esc(v.name)}</b><span>${esc(v.description)}</span>${spoken(v)}</figcaption></figure>`).join('')}</div></section>` : ''}
  <section class="container fp-next" aria-labelledby="next-h">
    <h2 class="h2" id="next-h">Watch another one</h2>
    <div class="fc-row">${others.map(x => filmCard(x, r, { sizes: '(max-width: 760px) 92vw, 33vw' })).join('')}</div>
    <p class="fp-links">${f.services.map(s => `<a class="link-arrow" href="${r}services/${s}.html">${esc(SERVICE_LINKS[s])} ${icon('arrowRight')}</a>`).join('')}<a class="link-arrow" href="${r}guides/ai-film-brief.html">How to brief an AI film ${icon('arrowRight')}</a></p>
  </section>
</article>`;
}

/** What Google and other machines read about each video. The same facts stand on the page. */
export const videoData = f => f.videos.map(v => ({ name: f.videos.length > 1 ? `${f.title}: ${v.name}` : v.name, description: v.description, seconds: v.seconds, thumbnail: `${SITE.url}/assets/img/films/${v.file}.webp`, file: `${SITE.url}/media/${v.file}.mp4`, published: PUBLISHED, duration: iso(v.seconds), width: v.w, height: v.h, script: v.script }));
