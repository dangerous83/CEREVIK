import { icon, esc } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { PRICES, money, inUsd } from '../site.mjs';

/* The price list as a showroom. In the hero every service is a real object with a price; below, every service has a
   picture that grows with the package. All figures come from PRICES (src/site.mjs), the movement from assets/js/pricing.js. */
const pic = (r, file, w, h, now) => `<img src="${r}assets/${file}" alt="" width="${w}" height="${h}" decoding="async"${now ? '' : ' loading="lazy"'}>`;
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const two = n => String(n).padStart(2, '0');

/** What the page may say about a crossed-out amount: a share for a lower price, an amount for a bigger package. */
const saving = p => ['Before', 'Month by month'].includes(p.was[1]) ? `<span class="pc-off" dir="ltr">−${Math.round(100 - p.aed / p.was[0] * 100)}%</span>` : `<span class="pc-off"><span>Save AED</span> ${money(p.was[0] - p.aed)}</span>`;
const price = p => `<div class="pc-price${p.was ? '' : ' pc-price--plain'}">
          ${p.was ? `<p class="pc-was"><span>${esc(p.was[1])}</span> <s><i>AED</i> ${money(p.was[0])}</s></p>` : ''}
          <p class="pc-now"><i>AED</i> <b>${money(p.aed)}</b>${p.per ? ` <span>${esc(p.per)}</span>` : ''}</p>
          <p class="pc-usd"><span>about USD</span> ${inUsd(p.aed)}${p.was ? ` ${saving(p)}` : ''}</p>
        </div>`;

// ── The hero ──
const SHOW = { 'ai-video': 0, social: 2, websites: 1, branding: 1, screens: 1 };
const SHORT = { 'ai-video': 'AI video', social: 'Social media', websites: 'Website', branding: 'Branding', screens: 'Interactive screen' };
const objects = r => ({
  'ai-video': `<span class="o-tv"><video muted loop playsinline preload="none" tabindex="-1" poster="${r}assets/img/film-stills/ride.webp" data-pc-film src="/media/ride.mp4"></video></span>`,
  websites: `<span class="o-mac"><span>${pic(r, 'img/sites/uhud.webp', 1372, 857, true)}</span></span>`,
  branding: `<span class="o-book"><span>${pic(r, 'img/brand-books/idevant.webp', 720, 1018, true)}</span></span>`,
  social: `<span class="o-phone"><span><em><img src="${r}assets/img/social/orthosports-01.webp" alt="" width="448" height="560" decoding="async"></em><em><img src="${r}assets/img/social/orthosports-05.webp" alt="" width="448" height="560" decoding="async"></em><em><img src="${r}assets/img/social/orthosports-13.webp" alt="" width="448" height="560" decoding="async"></em></span></span>`,
  screens: `<span class="o-kiosk"><span>${pic(r, 'img/screens/hfgc.webp', 810, 1440, true)}</span></span>`
});
const hero = r => {
  const o = objects(r);
  return `<section class="pc-hero is-dark" data-pc-hero aria-labelledby="pc-title">
  <div class="container pc-hero__grid">
    <div class="pc-hero__text">
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}services.html">Services</a></li><li><span aria-current="page">Pricing</span></li></ol></nav>
      <h1 id="pc-title">Know the price before we start.</h1>
      <p class="pc-hero__lead">AI video, social media, websites, branding and interactive screens, in clear packages.</p>
      <div class="pc-board" data-pc-board>${PRICES.map((g, i) => { const p = g.plans[SHOW[g.id]]; return `<div class="pc-board__one${i ? '' : ' is-on'}" data-pc-one="${g.id}"><p class="pc-board__what"><b>${esc(SHORT[g.id])}</b> <span>${esc(p.name)}</span>${p.size ? ` <span>${esc(p.size)}</span>` : ''}</p>${price(p)}</div>`; }).join('')}</div>
      <div class="pc-hero__acts"><a class="btn btn--primary" href="#ai-video"><span class="btn__text">See all packages</span><span class="btn__icon">${icon('arrowDown')}</span></a><a class="link-arrow" href="${r}contact.html">Get a proposal ${icon('arrowRight')}</a></div>
    </div>
    <div class="pc-room" data-pc-room dir="ltr">
      <span class="pc-room__light" aria-hidden="true"></span>
      ${['ai-video', 'websites', 'screens', 'branding', 'social'].map(id => `<a class="pc-o pc-o--${id}${id === 'ai-video' ? ' is-on' : ''}" href="#${id}" data-pc-o="${id}" aria-label="${esc(SHORT[id])}">${o[id]}<span class="pc-o__tag" aria-hidden="true">${esc(SHORT[id])}</span></a>`).join('\n      ')}
    </div>
  </div>
</section>`;
};

// ── One picture per service. data-show is 1, 2 or 3: the package that is being looked at. ──
const FRAMES = ['films/alcon-mobile-sm.webp', 'shots/city-golden-sm.webp', 'films/two-souls-sm.webp', 'shots/desert-golden-sm.webp', 'films/cyber-knuckle-sm.webp', 'shots/product-emerald-sm.webp', 'films/cerevik-brand-film-sm.webp', 'shots/ocean-blue-sm.webp', 'films/door-my-services-sm.webp', 'shots/city-neon-sm.webp', 'shots/desert-emerald-sm.webp', 'shots/product-golden-sm.webp'];
const wave = (seed, n, fn) => times(n, i => { const h = fn(i, Math.abs(Math.sin(i * 12.9898 + seed) * 43758.5453) % 1); return `<rect x="${i * 4}" y="${(20 - h * 18).toFixed(1)}" width="2.4" height="${(h * 36 + 1).toFixed(1)}" rx="1.2"/>`; });
const timeline = r => `<div class="v-cut" dir="ltr">
        <div class="v-cut__rule">${['0:00', '0:15', '0:30', '0:45', '1:00', '1:15', '1:30', '1:45', '2:00'].map(t => `<span>${t}</span>`).join('')}</div>
        <div class="v-cut__tracks">
          <div class="v-cut__track v-cut__track--v">${FRAMES.map(f => pic(r, `img/${f}`, 800, 450)).join('')}</div>
          <div class="v-cut__track v-cut__track--a"><svg viewBox="0 0 960 40" preserveAspectRatio="none">${wave(1, 240, (i, q) => (i % 26 < 20 ? .25 + .75 * q * Math.sin((i % 26) / 20 * 3.1) : .02))}</svg></div>
          <div class="v-cut__track v-cut__track--m"><svg viewBox="0 0 960 40" preserveAspectRatio="none">${wave(7, 240, (i, q) => .3 + .35 * q + .3 * Math.abs(Math.sin(i * .39)))}</svg></div>
          <i class="v-cut__head"></i>
        </div>
        <ul class="v-cut__key"><li><b>Picture</b> Seedance 2.6 · Higgsfield</li><li><b>Voice</b> ElevenLabs</li><li><b>Music</b> Suno AI</li></ul>
      </div>`;

const REELS = { 3: 'securevisa-crypto-company-gold', 11: 'itsec-crypto-platform-green', 18: 'securevisa-vara-virtual-asset', 26: 'securevisa-crypto-company-orange' }, FREE = [6, 9, 13, 23];
const calendar = r => { let n = 0; return `<div class="v-cal" dir="ltr">
        <div class="v-cal__days">${times(30, i => REELS[i] ? `<span class="is-film" style="--i:${i}"><b>${pic(r, `img/films/${REELS[i]}-sm.webp`, 400, 711)}${icon('play')}</b></span>` : FREE.includes(i) ? `<span class="is-free" style="--i:${i}"></span>` : `<span style="--i:${i}"><b>${pic(r, `img/social/orthosports-${two(++n)}.webp`, 448, 560)}</b></span>`)}</div>
        <div class="v-cal__year">${times(12, i => `<i style="--i:${i}"></i>`)}</div>
      </div>`; };

const SITES = ['uhud', 'inow', 'arcane', 'fph', 'kangen', 'global-harvest', 'ils', 'creaiva', 'mts', 'tina-ramos', 'alcon', 'alvin-jampazar'];
const sheets = r => `<div class="v-web" dir="ltr"><div class="v-web__rail">${times(30, k => { const i = 29 - k; return `<span class="v-web__page" data-from="${i < 1 ? 1 : i < 10 ? 2 : 3}" style="--i:${i}">${pic(r, `img/sites/${SITES[i % SITES.length]}${i ? '-sm' : ''}.webp`, 640, 400)}</span>`; })}
        <span class="v-web__kit"><b>${icon('message')}WhatsApp</b><b>${icon('bot')}AI chatbot</b><b>${icon('mail')}Lead form</b></span></div></div>`;

/** A hand of pages out of two of our brand books: 4, then 25, then 60, opened around one point. */
const fan = r => { const angle = (i, n, wide) => (-wide / 2 + wide * i / (n - 1)).toFixed(2); return `<div class="v-fan" dir="ltr">${times(60, i => `<span data-from="${i < 4 ? 1 : i < 25 ? 2 : 3}" style="--a:${angle(Math.min(i, 3), 4, 46)}deg;--b:${angle(Math.min(i, 24), 25, 128)}deg;--c:${angle(i, 60, 172)}deg">${pic(r, `img/pricing/page-${two(i + 1)}.webp`, 320, 452)}</span>`)}<p>${[4, 25, 60].map((n, i) => `<b data-n="${i + 1}">${n}</b>`).join('')}</p></div>`; };

const devices = r => `<div class="v-scr" dir="ltr">
        <span class="v-scr__tv">${pic(r, 'img/screens/ils.webp', 1440, 810)}</span>
        <span class="v-scr__kiosk"><video muted loop playsinline preload="none" tabindex="-1" poster="${r}assets/img/screens/hfgc.webp" data-pc-film src="${r}assets/img/screens/hfgc.mp4"></video></span>
        <span class="v-scr__pad">${pic(r, 'img/shots/pancakes.webp', 640, 640)}<em><b>Breakfast</b><i></i><i></i><i></i></em></span>
        <div class="v-scr__dots">${times(30, i => `<i data-from="${i < 5 ? 1 : i < 15 ? 2 : 3}" style="--i:${i}"></i>`)}</div>
      </div>`;
const VISUAL = { 'ai-video': timeline, social: calendar, websites: sheets, branding: fan, screens: devices };

const plan = (g, r) => (p, i) => `<article class="pc-plan${i === 1 ? ' is-on' : ''}" data-pc-plan="${i + 1}">
        <h3>${esc(p.name)}</h3>${p.size ? `
        <p class="pc-plan__size">${esc(p.size)}</p>` : ''}
        ${price(p)}
        <a class="pc-pick" href="${r}contact.html#interest=${g.interest}" data-pc-pick><span>Choose this package</span>${icon('arrowRight')}</a>
        <ul>${p.gives.map(t => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('')}${(p.not || []).map(t => `<li class="is-not">${icon('minus')}<span>${esc(t)}</span></li>`).join('')}</ul>
      </article>`;
const service = r => g => `<section class="pc-s pc-s--${g.id} is-dark" id="${g.id}" data-pc-s data-show="2" aria-labelledby="${g.id}-title">
    <div class="container">
      <header class="pc-s__head"><h2 id="${g.id}-title">${esc(g.title)}</h2><p>${esc(g.line)}</p></header>
      <div class="pc-s__view" aria-hidden="true">${VISUAL[g.id](r)}</div>
      <div class="pc-plans">${g.plans.map(plan(g, r)).join('\n      ')}</div>
    </div>
  </section>`;

const ALWAYS = [['mail', 'A written proposal with scope and price.'], ['pen', 'Two rounds of changes.'], ['clock', 'A delivery date agreed before work begins.'], ['globe', 'Extra languages are quoted separately.']];

export const pricing = {
  path: 'pricing.html', title: 'Pricing', crumb: 'Pricing', nav: 'services', bodyClass: 'page-pricing',
  description: 'Package prices for AI video, social media management, websites, branding and interactive screens by CEREVIK, in AED and USD.',
  styles: ['pricing.css'], scripts: ['kit.js', 'pricing.js'], card: 'assets/img/editorial/brand.webp',
  body: r => `
${hero(r)}
<nav class="pc-nav is-dark" data-pc-nav aria-label="Services on this page"><div class="container"><ul>${PRICES.map(g => `<li><a href="#${g.id}">${esc(SHORT[g.id])}</a></li>`).join('')}</ul></div></nav>
${PRICES.map(service(r)).join('\n')}
<section class="pc-always is-dark" aria-labelledby="pc-always"><div class="container"><h2 id="pc-always">With every package</h2><ul>${ALWAYS.map(([i, t]) => `<li>${icon(i)}<span>${esc(t)}</span></li>`).join('')}</ul></div></section>

${ctaBand(r)}
`
};
