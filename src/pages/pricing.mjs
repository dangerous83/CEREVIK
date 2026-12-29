import { icon, esc, btn } from '../helpers.mjs';
import { imagePath } from '../media.mjs';
import { watchCard, PICKS } from '../films.mjs';
import { playerDialog } from '../ai-projects.mjs';
import { PRICES, CLIENT_SITES, LOGO_DECKS, INTERACTIVE_PROJECTS, money } from '../site.mjs';
import { sum, others, currencySwitch } from '../currency.mjs';

/* The price list, dark like the whole website and in plain order: choose a service, see its three packages side by side, everything open.
   The page scrolls like any other page (nativeScroll); nothing sticks, slides over something else or opens by itself. That is
   the owner's wish. All figures come from PRICES (src/site.mjs). Without JavaScript the five services follow each other. */
const img = (r, file, w, h, sizes = '') => `<img src="${r}assets/img/${file}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"${sizes}>`;

// ── The five services ──
const NAME = { 'ai-video': 'AI videos', social: 'Social media', websites: 'Websites', branding: 'Branding', screens: 'Interactive screens' };
const tab = r => g => `<a class="pr-tab" href="#${g.id}" data-pr-tab="${g.id}"><img src="${r}assets/img/pricing/tab-${g.id}.webp" alt="" width="160" height="160" decoding="async"><span class="pr-tab__text"><b>${esc(NAME[g.id])}</b> <span class="pr-tab__from"><span>from</span> ${sum(Math.min(...g.plans.map(p => p.aed)), { cls: 'pr-sum' })}</span></span></a>`;

// ── A package. A lower price says how much it saves in per cent, a bigger package says it in money. ──
const saves = ({ aed, was: [old, why] }) => `<span>You save</span> ${['Before', 'Month by month'].includes(why) ? `<span dir="ltr">${Math.round(100 - aed / old * 100)}%</span>` : sum(old, { cls: 'pr-sum', less: aed })}`;
const card = (g, r) => p => `<article class="pr-card">
        <h3 class="pr-card__name"><span data-pr-name>${esc(p.name)}</span>${p.size ? ` <span class="pr-card__size" data-pr-size>${esc(p.size)}</span>` : ''}</h3>
        <p class="pr-card__was${p.was?.[1] === 'Before' ? ' is-short' : ''}">${p.was ? `<span class="pr-card__why">${esc(p.was[1])}</span> ${sum(p.was[0], { tag: 's', cls: 'pr-sum' })} <span class="pr-card__save">${saves(p)}</span>` : '<span class="pr-card__why">Regular price</span>'}</p>
        <p class="pr-card__now">${sum(p.aed, { cls: 'pr-sum', num: 'b' })}${p.per ? ` <span class="pr-card__per">${esc(p.per)}</span>` : ''}</p>
        ${others(p.aed, 'pr-card__usd')}
        ${btn({ href: `${r}contact.html#interest=${g.interest}`, text: 'Choose this package', cls: 'pr-go', attrs: `data-pr-pick="${p.aed}"` })}
        <ul class="pr-card__list">${p.gives.map(t => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('')}${(p.not || []).map(t => `<li class="is-not">${icon('minus')}<span>${esc(t)}</span></li>`).join('')}</ul>
      </article>`;

// ── Real work under the packages: three pictures on the same three columns. The films are cards as on the home page and play in the window. ──
const work = (href, html, name, note, out) => `<li><a href="${href}"${out ? ' target="_blank" rel="noopener noreferrer"' : ''}><span class="pr-work__pic${html.includes('</i>') ? ' is-group' : ''}">${html}</span><span class="pr-work__name"><b data-no-translate>${esc(name)}</b> <span>${esc(note)}</span></span></a></li>`;
const film = r => f => `<li>${watchCard(f, r, { sizes: '(max-width: 720px) 92vw, 33vw' })}</li>`;
// Boss Alvin's three films for this page (Dec 27): a face or a scene as the cover, a short silent preview under the hand, the whole film in the window.
const AI_FILMS = [
  { ...PICKS.cyber, cover: 'pick-cyber-knuckle', clip: '/media/cut-cyber-knuckle.mp4' },
  { ...PICKS.services, cover: 'pick-my-services', poster: 'door-my-services', clip: '/media/cut-my-services.mp4' },
  { ...PICKS.nexosphere, clip: '/media/cut-nexosphere.mp4' }
];
const site = (r, shot) => { const c = CLIENT_SITES.find(x => x.shot === shot); return work(c.url, img(r, `sites/${shot}-sm.webp`, 640, 400, ` srcset="${r}assets/img/sites/${shot}-sm.webp 640w, ${r}assets/img/sites/${shot}.webp 1372w" sizes="(max-width: 720px) 92vw, 400px"`), c.name, c.tags[0], true); };
const logo = (r, slug) => { const c = LOGO_DECKS.find(x => x.slug === slug); return work(`${r}logo-branding.html`, img(r, `logo-branding/${slug}.webp`, 1280, 800), c.name, c.sector); };
const SHOTS = { 'ILS Summit': 'ils', 'HFGC Expo 2026': 'hfgc', 'ITSEC & SVG': 'command' };
const WORK = {
  'ai-video': r => ['Films we made.', `${r}films.html`, 'See all films', AI_FILMS.map(film(r))],
  social: r => ['A sample month of posts.', `${r}services/social-media.html`, 'See all posts', [['Movement', '01', '05'], ['People', '03', '13'], ['Care', '07', '10']].map(([theme, ...two]) => work(`${r}services/social-media.html`, two.map(k => `<i>${img(r, `social/orthosports-${k}.webp`, 448, 560)}</i>`).join(''), 'OrthoSports', theme))],
  websites: r => ['Websites we built.', `${r}client-websites.html`, 'All client websites', ['ils', 'kangen', 'arcane'].map(s => site(r, s))],
  branding: r => ['Logos we drew.', `${r}logo-branding.html`, 'See all logos', ['almasar', 'bakepoint', 'salam'].map(s => logo(r, s))],
  screens: r => ['Screens we made.', `${r}interactive-screens.html`, 'See all screens', INTERACTIVE_PROJECTS.map(p => work(`${r}interactive-screens.html`, img(r, `screens/${SHOTS[p.name]}.webp`, SHOTS[p.name] === 'hfgc' ? 810 : 1440, SHOTS[p.name] === 'hfgc' ? 1440 : 810), p.name, p.label))]
};

const service = r => g => {
  const [title, href, more, items] = WORK[g.id](r);
  return `<section class="pr-service" id="${g.id}" data-pr-panel aria-labelledby="${g.id}-title">
    <header class="pr-service__head"><h2 id="${g.id}-title">${esc(g.title)}</h2><p>${esc(g.line)}</p></header>
    <div class="pr-cards">
      ${g.plans.map(card(g, r)).join('\n      ')}
    </div>
    <p class="pr-note"><span>Answer within one business day. You pay nothing now.</span> <span>Prices are set in UAE dirham. Dollar and peso amounts are converted and rounded.</span></p>
    <div class="pr-work pr-work--${g.id}">${g.id === 'ai-video' ? '<!-- late styles -->' : ''}
      <div class="pr-work__head"><h3>${esc(title)}</h3><a class="link-arrow" href="${href}">${esc(more)} ${icon('arrowRight')}</a></div>
      <ul>${items.join('')}</ul>
    </div>
  </section>`;
};

const ALWAYS = [['mail', 'A written proposal with scope and price.'], ['pen', 'Two rounds of changes.'], ['clock', 'A delivery date agreed before work begins.'], ['globe', 'Extra languages are quoted separately.']];

export const pricing = {
  path: 'pricing.html', title: 'Pricing', crumb: 'Pricing', nav: 'pricing', bodyClass: 'page-pricing', nativeScroll: true,
  description: 'Package prices for AI video, social media management, websites, branding and interactive screens by CEREVIK, in AED, USD and PHP.',
  styles: ['currency.css', 'pricing.css'], lateStyles: ['film-cards.css', 'ai-projects.css'], scripts: ['kit.js', 'currency.js', 'pricing.js', 'films.js', 'ai-projects.js'], card: 'assets/img/editorial/brand.webp',
  body: r => `
<div class="container pr" data-pr>
  <div class="pr-top">
    <img class="pr-art" src="${imagePath('client-interior', r)}" alt="" width="1680" height="945" fetchpriority="high" decoding="async">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}services.html">Services</a></li><li><span aria-current="page">Pricing</span></li></ol></nav>
    <h1>Know the price before we start.</h1>
    <div class="pr-top__row"><p class="pr-top__lead">Choose a service to see its packages and prices.</p>${currencySwitch()}</div>
  </div>
  <nav aria-label="Choose a service"><div class="pr-tabs" data-pr-tabs>
    ${PRICES.map(tab(r)).join('\n    ')}
  </div></nav>
  ${PRICES.map(service(r)).join('\n  ')}
</div>
<section class="pr-end" aria-labelledby="pr-always"><div class="container">
  <h2 id="pr-always">With every package</h2>
  <ul class="pr-always">${ALWAYS.map(([i, t]) => `<li>${icon(i)}<span>${esc(t)}</span></li>`).join('')}</ul>
  <div class="pr-ask">
    <div><h2>Not sure which package fits?</h2><p>Tell us what you need. A person answers within one business day.</p></div>
    <p class="pr-ask__acts">${btn({ href: `${r}contact.html`, text: 'Get a proposal' })}${btn({ href: 'https://wa.me/971561643886', text: 'Ask on WhatsApp', variant: 'ghost', ico: 'message', attrs: 'target="_blank" rel="noopener noreferrer"' })}</p>
  </div>
</div></section>
${playerDialog()}
`
};
