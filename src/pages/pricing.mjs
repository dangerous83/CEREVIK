import { icon, esc } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { PRICES, money, inUsd } from '../site.mjs';

/* The price list as a showroom. In the hero every service is a real object with a price; below, every service has one screen:
   a picture that grows with the package beside the three packages. All figures come from PRICES (src/site.mjs), the movement
   from assets/js/pricing.js, the small pictures from assets/img/pricing. */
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

// ── One stage per service: the picture on one side, the three packages on the other, both inside one screen.
//    data-show is 1, 2 or 3: the package that is open. Every picture fills its panel in all three states. ──

/** A place inside a picture that is C fields wide and R fields high, written as the four values of `inset`. */
const spot = (x, y, w, h, C, R) => [y / R, 1 - (x + w) / C, 1 - (y + h) / R, x / C].map(v => `${+(v * 100).toFixed(3)}%`).join(' ');
/** Every field of a C × R picture that is not taken yet, row by row. */
const free = (C, R, taken) => { const used = new Set(taken.flatMap(([x, y, w = 1, h = 1]) => times2(w, h, (a, b) => `${x + a},${y + b}`))); return times2(C, R, (x, y) => [x, y]).sort((a, b) => a[1] - b[1] || a[0] - b[0]).filter(([x, y]) => !used.has(`${x},${y}`)); };
const times2 = (w, h, fn) => Array.from({ length: w * h }, (_, i) => fn(i % w, Math.floor(i / w)));

// The film: fourteen shots of 43 frames each (assets/film-clips/cut-*.mp4). Four, eight or all of them play.
const RULE = [['0:00', '0:05', '0:10', '0:15'], ['0:00', '0:15', '0:30', '0:45', '1:00'], ['0:00', '0:30', '1:00', '1:30', '2:00']];
const wave = (seed, n, fn) => times(n, i => { const h = fn(i, Math.abs(Math.sin(i * 12.9898 + seed) * 43758.5453) % 1); return `<rect x="${i * 4}" y="${(20 - h * 18).toFixed(1)}" width="2.4" height="${(h * 36 + 1).toFixed(1)}" rx="1.2"/>`; });
const film = r => `<div class="v-film" dir="ltr">
          <div class="v-film__screen"><video muted playsinline preload="none" tabindex="-1" poster="${r}assets/img/pricing/cut.webp" data-pc-cut data-src="/media/cut-wide.mp4" data-small="/media/cut-small.mp4"></video><button type="button" class="v-film__play" data-pc-play aria-label="Play the film">${icon('play')}${icon('pause')}</button><p class="v-film__time" data-pc-time>0:00</p></div>
          <div class="v-film__line" data-pc-line aria-hidden="true">
            <div class="v-film__rule">${RULE.map((l, i) => `<p data-n="${i + 1}">${l.map(t => `<span>${t}</span>`).join('')}</p>`).join('')}</div>
            <div class="v-film__track v-film__track--v"><div>${times(14, i => pic(r, `img/pricing/shot-${two(i + 1)}.webp`, 320, 180))}</div></div>
            <div class="v-film__track v-film__track--a"><div><svg viewBox="0 0 960 40" preserveAspectRatio="none">${wave(1, 240, (i, q) => (i % 26 < 20 ? .25 + .75 * q * Math.sin((i % 26) / 20 * 3.1) : .02))}</svg></div></div>
            <div class="v-film__track v-film__track--m"><div><svg viewBox="0 0 960 40" preserveAspectRatio="none">${wave(7, 240, (i, q) => .3 + .35 * q + .3 * Math.abs(Math.sin(i * .39)))}</svg></div></div>
            <i class="v-film__head" data-pc-head></i>
          </div>
          <ul class="v-film__key"><li><b>Picture</b> Seedance 2.6 · Higgsfield</li><li><b>Voice</b> ElevenLabs</li><li><b>Music</b> Suno AI</li></ul>
        </div>`;

// Social media: 10 posts and 2 videos, then 22 and 4, then twelve months of that.
const REELS = ['securevisa-crypto-company-gold', 'itsec-crypto-platform-green', 'securevisa-vara-virtual-asset', 'securevisa-crypto-company-orange'];
const HALF = [[3, 0, 1, 2], [0, 2, 1, 2]], BIG = [[0, 0, 2, 2], [3, 2, 2, 2]], MONTH = [[4, 0, 1, 2], [2, 2, 1, 2], [0, 0, 1, 2], [5, 3, 1, 2]];
const social = r => {
  const half = [...BIG, ...free(5, 4, [...HALF, ...BIG])], month = free(6, 5, MONTH);
  const piece = (a, b, from, html, film) => `<span class="v-tile${film ? ' is-film' : ''}" data-from="${from}" style="--a:${spot(...a, 5, 4)};--b:${spot(...b, 6, 5)};--c:${spot(...b, 24, 15)}">${html}</span>`;
  const films = REELS.map((f, i) => piece(HALF[i] || [4, 1, 1, 1], MONTH[i], i < 2 ? 1 : 2, pic(r, `img/films/${f}-sm.webp`, 400, 711) + icon('play'), true));
  const posts = month.map(([x, y], i) => piece((half[i] || half[i % 10]).concat(half[i]?.length > 2 ? [] : [1, 1]), [x, y, 1, 1], i < 10 ? 1 : 2, pic(r, `img/social/orthosports-${two(i + 1)}.webp`, 448, 560)));
  return `<div class="v-wall v-social" dir="ltr">${films.join('')}${posts.join('')}${times(11, i => { const k = i + 1, c = spot(k % 4, Math.floor(k / 4), 1, 1, 4, 3); return `<span class="v-tile v-tile--month" data-from="3" style="--a:${c};--b:${c};--c:${c};--i:${i}">${pic(r, `img/pricing/month-${k % 4 + 1}.webp`, 505, 390)}</span>`; })}${times(12, i => `<b class="v-social__n" style="--i:${i};--c:${spot(i % 4, Math.floor(i / 4), 1, 1, 4, 3)}"><i>${i + 1}</i></b>`)}</div>`;
};

// Websites: one page fills the stage, then nine more gather around it, then twenty-nine.
const SITES = ['uhud', 'inow', 'arcane', 'kangen', 'global-harvest', 'fph', 'creaiva', 'mts', 'tina-ramos', 'alcon', 'ils', 'alvin-jampazar'], DESIGNS = ['furniture', 'dentist', 'jewelry', 'agriculture', 'interiors', 'airline', 'hotel', 'grocery', 'coworking', 'florist', 'hiking', 'cosmetics', 'garden', 'logistics', 'bookstore', 'fooddelivery', 'camping', 'driving'];
const websites = r => {
  const ten = free(5, 5, [[0, 0, 4, 4]]), all = free(7, 7, [[0, 0, 5, 4]]);
  return `<div class="v-wall v-web" dir="ltr">${all.map(([x, y], i) => { const b = ten[i] || [4, 4]; return `<span class="v-tile" data-from="${i < 9 ? 2 : 3}" style="--a:${spot(4, 4, 1, 1, 5, 5)};--b:${spot(...b, 1, 1, 5, 5)};--c:${spot(x, y, 1, 1, 7, 7)};--i:${i % 9}">${pic(r, i < 11 ? `img/sites/${SITES[i + 1]}-sm.webp` : `img/pricing/site-${DESIGNS[i - 11]}.webp`, 640, 400)}</span>`; }).join('')}
          <span class="v-tile v-web__front" style="--a:0% 0% 0% 0%;--b:${spot(0, 0, 4, 4, 5, 5)};--c:${spot(0, 0, 5, 4, 7, 7)}"><span class="v-web__bar"><i></i><i></i><i></i><em>${icon('lock')}<b data-n="12">Your website</b><b data-n="3">yourcompany.com</b></em><em class="v-web__mail">info@yourcompany.com</em></span>${pic(r, 'img/sites/uhud.webp', 1372, 857)}
            <span class="v-web__kit"><b>${icon('mail')}Lead form</b><b>${icon('bot')}AI chatbot</b><b>${icon('message')}WhatsApp</b></span></span></div>`;
};

/** Pages out of two of our brand books: 4 in a hand, 25 as a half circle, 60 as a full wheel. */
const fan = r => { const angle = (i, n, wide) => (-wide / 2 + wide * i / (n - 1)).toFixed(2); return `<div class="v-fan" dir="ltr"><div class="v-fan__wheel">${times(60, i => `<span data-from="${i < 4 ? 1 : i < 25 ? 2 : 3}" style="--a:${angle(Math.min(i, 3), 4, 45)}deg;--b:${angle(Math.min(i, 24), 25, 156)}deg;--c:${(i * 6 - 90).toFixed(0)}deg">${pic(r, `img/pricing/page-${two(i + 1)}.webp`, 320, 452)}</span>`)}</div><p class="v-fan__files"><b>.ai</b><b>.pdf</b></p></div>`; };

// One menu on three screens. The television shows how many pages it has: 5, 15 or 30.
const FIVE = [[0, 0, 2, 2], [2, 0, 1, 1], [3, 0, 1, 1], [2, 1, 1, 1], [3, 1, 1, 1]];
const screens = r => `<div class="v-scr" dir="ltr">
          <span class="v-scr__tv"><span class="v-wall">${times(30, i => `<span class="v-tile" data-from="${i < 5 ? 1 : i < 15 ? 2 : 3}" style="--a:${spot(...(FIVE[i] || FIVE[1 + i % 4]), 4, 2)};--b:${spot(Math.min(i, 14) % 5, Math.floor(Math.min(i, 14) / 5), 1, 1, 5, 3)};--c:${spot(i % 6, Math.floor(i / 6), 1, 1, 6, 5)};--i:${i % 6}">${pic(r, `img/pricing/dish-${two(i + 1)}.webp`, 360, 300)}</span>`)}</span></span>
          <span class="v-scr__pad"><span>${pic(r, 'img/pricing/dish-06.webp', 360, 300)}<em>${[['06', 'Tagines'], ['29', 'Couscous'], ['12', 'Salads'], ['18', 'Soups']].map(([n, t]) => `<b>${pic(r, `img/pricing/dish-${n}.webp`, 360, 300)}${t}</b>`).join('')}</em></span></span>
          <span class="v-scr__kiosk"><video muted loop playsinline preload="none" tabindex="-1" poster="${r}assets/img/screens/hfgc.webp" data-pc-film src="${r}assets/img/screens/hfgc.mp4"></video></span>
        </div>`;
const VISUAL = { 'ai-video': film, social, websites, branding: fan, screens };
/** The large number in the corner of a stage: what the open package gives. 'pages' and 'Pages' look the same in English;
    Arabic needs another word after 4, 5 and 10 than after larger numbers (src/locales/ar.mjs). */
const COUNT = { 'ai-video': [[15, 'seconds'], [60, 'seconds'], [2, 'minutes']], social: [[12, 'posts and videos'], [26, 'posts and videos'], [312, 'posts and videos a year']], websites: [[1, 'page'], [10, 'pages'], [30, 'Pages']], branding: [[4, 'pages'], [25, 'Pages'], [60, 'Pages']], screens: [[5, 'pages'], [15, 'Pages'], [30, 'Pages']] };

const pack = (g, r) => (p, i) => `<div class="pk${i === 1 ? ' is-on' : ''}" data-pk="${i + 1}">
        <h3><button type="button" aria-expanded="true" aria-controls="${g.id}-${i + 1}"><span class="pk__what"><span class="pk__name">${esc(p.name)}</span>${p.size ? ` <span class="pk__size">${esc(p.size)}</span>` : ''}</span> <span class="pk__sum">${p.was ? `<s>${money(p.was[0])}</s> ` : ''}<span><i>AED</i> ${money(p.aed)}</span></span></button></h3>
        <div class="pk__more" id="${g.id}-${i + 1}"><div>
          ${price(p)}
          <ul>${p.gives.map(t => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('')}${(p.not || []).map(t => `<li class="is-not">${icon('minus')}<span>${esc(t)}</span></li>`).join('')}</ul>
          <a class="pc-pick" href="${r}contact.html#interest=${g.interest}" data-pc-pick><span>Choose this package</span>${icon('arrowRight')}</a>
        </div></div>
      </div>`;
const service = r => g => `<span class="pc-at" id="${g.id}"></span>
  <section class="pc-s pc-s--${g.id} is-dark" data-pc-s="${g.id}" data-show="2" aria-labelledby="${g.id}-title">
    <div class="pc-s__in">
      <div class="pc-view">
        <header class="pc-view__head"><div><h2 id="${g.id}-title">${esc(g.title)}</h2><p>${esc(g.line)}</p></div><p class="pc-count" aria-hidden="true">${COUNT[g.id].map(([n, unit], i) => `<span data-n="${i + 1}"><b>${n}</b> <i>${esc(unit)}</i></span>`).join('')}</p></header>
        <div class="pc-pic">${VISUAL[g.id](r)}</div>
      </div>
      <div class="pc-list">
      ${g.plans.map(pack(g, r)).join('\n      ')}
      </div>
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
<div class="pc-deck" data-pc-deck>
  ${PRICES.map(service(r)).join('\n  ')}
</div>
<section class="pc-always is-dark" aria-labelledby="pc-always"><div class="container"><h2 id="pc-always">With every package</h2><ul>${ALWAYS.map(([i, t]) => `<li>${icon(i)}<span>${esc(t)}</span></li>`).join('')}</ul></div></section>

${ctaBand(r)}
`
};
