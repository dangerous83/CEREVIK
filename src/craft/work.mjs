import { readFileSync } from 'node:fs';
import { icon, esc, label, btn, sectionHead } from '../helpers.mjs';
import { crumbs, pick, act } from '../craft.mjs';
import { PIECES, KINDS, PETAL, COLLECTIONS, count } from '../work-data.mjs';
import { bookAttrs } from './shelf.mjs';
import { watchAttrs } from '../ai-projects.mjs';

/* The Work page: every card is a real piece of work, and together the cards are the CEREVIK symbol.
   Pictures: tools/work-art.py. Scene: assets/js/work.js. */
const ART = JSON.parse(readFileSync(new URL('../work-art.json', import.meta.url), 'utf8'));
const PATHS = ['M74 19C-15 -2 -86 -18 -111 -25C-132 -31 -137 -46 -115 -68C-91 -89 -76 -98 -55 -88C-31 -75 12 -48 52 -30C59 -27 60 -11 74 19Z', 'M74 19C94 26 112 -23 123 -67C131 -106 135 -133 113 -133C98 -134 77 -108 54 -85C29 -55 54 -31 74 19Z', 'M74 19C38 5 4 22 -45 34C-85 45 -103 113 -78 123C-57 134 -31 137 -14 120C11 94 39 58 74 19Z'];
// The far end of each petal, seen from the root at 74,19, and how its cards are turned.
const TIP = [[-126, -58], [122, -128], [-64, 122]], ROLL = [21.6, 19.1, -36.5];

function outline(d) {
  const n = d.match(/-?\d+\.?\d*/g).map(Number), p = [[n[0], n[1]]];
  for (let i = 2; i + 5 < n.length; i += 6) { const [x, y] = p.at(-1), c = n.slice(i, i + 6); for (let k = 1; k <= 20; k++) { const t = k / 20, u = 1 - t; p.push([0, 1].map(a => u ** 3 * [x, y][a] + 3 * u * u * t * c[a] + 3 * u * t * t * c[a + 2] + t ** 3 * c[a + 4])); } }
  return p;
}
const within = (p, x, y) => { let odd = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) odd = !odd; return odd; };

/** Lays exactly n cards on a petal like feathers, in rows along its own direction. */
function feathers(petal, n) {
  const shape = outline(PATHS[petal]), a = ROLL[petal] * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), ox = shape.reduce((s, p) => s + p[0], 0) / shape.length, oy = shape.reduce((s, p) => s + p[1], 0) / shape.length;
  const lay = w => { const h = w / 1.5, out = []; for (let r = -16; r <= 16; r++) for (let c = -16; c <= 16; c++) { const u = (c + (r & 1 ? .5 : 0)) * w * .8, v = r * h * .8, x = ox + u * ca - v * sa, y = oy + u * sa + v * ca; let on = 0; for (const p of [-.42, 0, .42]) for (const q of [-.42, 0, .42]) on += within(shape, x + p * w * ca - q * h * sa, y + p * w * sa + q * h * ca) ? 1 : 0; if (on >= 4) out.push({ x, y, on }); } return out; };
  let low = 8, high = 60; for (let i = 0; i < 22; i++) { const m = (low + high) / 2; if (lay(m).length >= n) low = m; else high = m; }
  const [tx, ty] = TIP[petal], length = Math.hypot(tx - 74, ty - 19), dx = (tx - 74) / length, dy = (ty - 19) / length;
  const cards = lay(low).sort((p, q) => q.on - p.on).slice(0, n).map(p => { const along = ((p.x - 74) * dx + (p.y - 19) * dy) / length, across = -(p.x - 74) * dy + (p.y - 19) * dx; return { x: p.x, y: p.y, along, across }; });
  return { w: low, cards: cards.sort((p, q) => p.along - q.along) };
}
const petals = [0, 1, 2].map(k => feathers(k, PIECES.filter(p => PETAL[p.kind] === k).length));

/** What the scene needs to know, as small as possible. */
function sceneData() {
  const next = [0, 0, 0], r1 = v => Math.round(v * 10) / 10;
  return JSON.stringify({ cols: ART.cols, w: ART.w, h: ART.h, card: petals.map(p => r1(p.w)), roll: ROLL,
    list: PIECES.map(p => { const k = PETAL[p.kind], at = petals[k].cards[next[k]++]; return [p.id, p.kind, p.title, p.what, p.who || '', p.open, ...ART.crop[p.id], p.cover.replace('assets/img/', '').replace(/^assets\//, '../'), k, r1(at.x), r1(at.y), Math.round(at.along * 100) / 100, r1(at.across), p.open === 'link' ? p.url : p.open === 'page' ? p.url.replace(/\.html/, '') : '']; }) }).replace(/</g, '\\u003c');
}

export const KIND_OPTIONS = [['all', `All <b>${PIECES.length}</b>`], ...KINDS.map(k => [k.id, `${k.name} <b>${count(k.id)}</b>`])];

export function hero(r) {
  const design = count('site') + count('brand') + count('screen') + count('social');
  return `<section class="craft is-dark wk" data-wk data-wk-sheet="${r}assets/img/work/mono.webp" aria-labelledby="craft-title">
  <div class="wk-stage" data-wk-stage>
    <img class="wk-still" src="${r}assets/img/work/still.webp" alt="The CEREVIK symbol, made of ${PIECES.length} pictures from our real work" width="1100" height="1100" fetchpriority="low" decoding="async">
    <canvas class="wk-canvas" data-wk-canvas aria-hidden="true"></canvas>
    <i class="wk-shade" aria-hidden="true"></i>
    ${[['film', 'Film', count('film')], ['design', 'Design', design], ['photo', 'Photography', count('photo')]].map(([k, t, n]) => `<button type="button" class="wk-tag" data-wk-tag="${k}"><span>${t}</span><b>${n}</b></button>`).join('\n    ')}
    <p class="wk-tip" data-wk-tip aria-hidden="true"><b></b><span></span></p>
  </div>
  <div class="container wk__grid">
    <div class="wk__text">
      <div class="craft__copy" data-wk-intro>
        ${crumbs(r, [['', 'Work']])}
        ${label('Our work')}
        <h1 class="display display--page" id="craft-title">Made of real work.</h1>
        <p class="page-hero__lead"><b data-wk-count>${PIECES.length}</b> pieces form our symbol: films in one petal, brands and websites in the second, photographs in the third. Turn it, step inside, or pick one up.</p>
        <div class="page-hero__actions">${btn({ href: '#all-work', text: 'See every project' })}</div>
      </div>
      <div class="wk-card" data-wk-card hidden>
        <p class="wk-card__no"><b data-wk-no></b> / ${PIECES.length}</p>
        <h2 class="wk-card__title" data-wk-title tabindex="-1"></h2>
        <p class="wk-card__what" data-wk-what></p>
        <p class="wk-card__who" data-wk-who></p>
        <div class="wk-card__go">
          <a class="btn btn--primary btn--lg" data-wk-link href="#all-work"><span class="btn__text" data-wk-go>Open it live</span><span class="btn__ico">${icon('arrowUpRight')}</span></a>
          <button type="button" class="btn btn--primary btn--lg" data-wk-play><span class="btn__text" data-wk-go>Play the film</span><span class="btn__ico" data-wk-ico="film">${icon('play')}</span><span class="btn__ico" data-wk-ico="book" hidden>${icon('layers')}</span></button>
          <span class="wk-card__turn"><button type="button" class="icon-btn" data-wk-prev aria-label="Previous piece">${icon('arrowRight')}</button><button type="button" class="icon-btn" data-wk-next aria-label="Next piece">${icon('arrowRight')}</button></span>
        </div>
        <button type="button" class="wk-card__back" data-wk-back>${icon('close')}<span>Put it back</span></button>
      </div>
    </div>
    <form class="k-desk wk-desk" data-wk-desk aria-label="Explore our work">
      ${pick('wk', 'shape', 'Shape', [['symbol', 'Symbol'], ['room', 'Room'], ['globe', 'Globe']], 'symbol')}
      ${pick('wk', 'kind', 'Show', KIND_OPTIONS, 'all', { cls: 'wk-kinds' })}
      ${act('surprise', 'Surprise me', 'sparkles', 'k-act--main')}
    </form>
  </div>
  <script type="application/json" data-wk-list>${sceneData()}</script>
</section>`;
}

// ── One of each kind, full screen: the petal of the symbol is the window to the next piece (assets/js/work-look.js) ──
const LOOKS = [
  ['uae-flag-day', 'AI film', 'UAE Flag Day', 'An AI film for Flag Day in the United Arab Emirates.', 'Play the film', 'play'],
  ['site-uhud', 'Website', 'UHUD', 'An online home for desert streetwear, born in Dubai.', 'Open it live', 'arrowUpRight'],
  ['mac-millan-trust-1', 'Brand', 'Mac Millan Trust', 'A logo proposal, seen on the building before anything was built, with its own 3D brand film.', 'Play the film', 'play'],
  ['screen-ils-summit', 'Interactive screen', 'ILS Summit', 'A screen that visitors of a freight forwarders’ summit could explore with their own hands.', 'Try the screen', 'arrowUpRight'],
  ['photo-dar-albahja-arabic-menu', 'Photography', 'Dar Albahja', 'Forty-seven pictures for one Arabic menu, all in the same light.', 'See the menu', 'arrowRight']
];
export function look(r) {
  return `<section class="lk is-dark" data-lk aria-labelledby="lk-title">
  <div class="lk__stage" data-lk-stage data-looks="${LOOKS.map(l => l[0]).join(' ')}">
    <canvas class="lk__art" data-lk-art aria-hidden="true"></canvas>
    <div class="container lk__copy">
      <div class="lk-intro is-on" data-lk-intro>${label('One of each')}<h2 class="h2" id="lk-title">Look through the petals.</h2><p class="lead">Behind each one is a finished piece. Scroll, and step into it.</p></div>
      ${LOOKS.map(([id, kind, title, line, go, ico]) => { const p = [...PIECES, ...COLLECTIONS].find(q => q.id === id), inside = `<span class="btn__text">${go}</span><span class="btn__ico">${icon(ico)}</span>`; return `<article class="lk-note" data-lk-note><p class="lk-note__kind">${kind}</p><h3>${esc(title)}</h3><p>${line}</p>${p.open === 'link' ? `<a class="btn btn--primary" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${inside}</a>` : p.open === 'page' ? `<a class="btn btn--primary" href="${r}${p.url}">${inside}</a>` : `<button type="button" class="btn btn--primary" data-lk-open="${id}">${inside}</button>`}</article>`; }).join('\n      ')}
      <nav class="lk-steps" aria-label="Five pieces">${LOOKS.map(([, kind, title], i) => `<button type="button" data-lk-step="${i}" aria-label="${esc(kind)}: ${esc(title)}"><i></i><span>${kind}</span></button>`).join('')}</nav>
    </div>
  </div>
</section>`;
}

// ── The written list: every project once, with a real link or button ──
const ICON = { drive: 'play', site: 'play', video: 'play', private: 'play', book: 'layers', link: 'arrowUpRight', page: 'arrowRight' };
const VERB = { drive: 'Play', site: 'Play', video: 'Play', private: 'Watch', book: 'Page through', link: 'Open', page: 'See' };
function row(p, r) {
  const inside = `<img src="${r}assets/img/work/${p.id}.webp" alt="${esc(p.alt || `${p.title}: ${p.what}`)}" width="480" height="320" loading="lazy" decoding="async"><span class="wl-title">${esc(p.title)}</span><span class="wl-what">${esc(p.what)}</span><span class="wl-who">${esc(p.who || '')}</span>${icon(p.kind === 'film' ? 'play' : ICON[p.open])}`;
  const film = p.open === 'page' && p.kind === 'film', name = ` aria-label="${film ? 'Watch' : VERB[p.open]} ${esc(p.title)}, ${esc(p.what)}${p.who ? `, ${esc(p.who)}` : ''}"`;
  const tag = p.open === 'book' ? `<button type="button" class="wl-open" data-open ${bookAttrs(r, p.book, p.label)}${name}>${inside}</button>`
    : p.open === 'private' ? `<button type="button" class="wl-open" data-open data-private-film="${p.film}" data-film-title="${esc(p.title)}" data-poster="${r}${p.cover}" aria-haspopup="dialog"${name}>${inside}</button>`
    : p.open === 'page' ? `<a class="wl-open" data-open href="${r}${p.url}"${name}>${inside}</a>`
    : p.open === 'link' ? `<a class="wl-open" data-open href="${esc(p.url)}" target="_blank" rel="noopener noreferrer"${name}>${inside}</a>`
    : `<a class="wl-open" data-open ${watchAttrs({ id: p.id, type: p.open, url: p.url, title: p.title, poster: `${r}${p.cover}` })}${name}>${inside}</a>`;
  return `<li class="wl-row" id="list-${p.id}">${tag}</li>`;
}
const FIRST = 6;
// The strongest pieces of each kind stand first.
const LEAD = ['uae-flag-day', 'main-ai-reel', 'securevisa-vara-broker-dealer', 'red-horizon', 'asin', 'last-signal', 'site-uhud', 'site-arcane', 'site-inow', 'site-fph', 'site-koll', 'site-ils', 'brand-purely-freeze', 'logo-habit-mahshi', 'mac-millan-trust-1', 'brand-nexosphere', 'logo-salam', 'logo-almasar'];
const lead = p => { const i = LEAD.indexOf(p.id); return i < 0 ? 99 : i; };

export function written(r) {
  return `<section class="section wl" id="all-work" data-wl aria-labelledby="all-work-title">
  <div class="container">
    ${sectionHead({ label: 'Every project', title: '<span id="all-work-title">The complete list.</span>', lead: 'All of it is real and all of it opens: films play here, brand books turn their pages here, and websites open live.' })}
    ${KINDS.map(k => { const groups = COLLECTIONS.filter(c => c.kind === k.id), total = groups.length ? groups.reduce((n, c) => n + parseInt(c.who, 10), 0) : count(k.id), items = groups.length ? groups : PIECES.filter(p => p.kind === k.id).sort((a, b) => lead(a) - lead(b)), more = items.slice(FIRST); return `<section class="wl-group" id="work-${k.id}" aria-labelledby="work-${k.id}-title">
      <header class="wl-head"><h3 id="work-${k.id}-title">${esc(k.title)}&nbsp;<b>${total}</b></h3><p>${esc(k.line)}</p></header>
      <div class="wl-body"><ul class="wl-rows">${items.slice(0, FIRST).map(p => row(p, r)).join('\n')}</ul>${more.length ? `
      <details class="wl-more"><summary><span class="wl-more__open">Show ${more.length} more</span><span class="wl-more__close">Show fewer</span>${icon('chevronDown')}</summary><ul class="wl-rows">${more.map(p => row(p, r)).join('\n')}</ul></details>` : ''}</div>
    </section>`; }).join('\n    ')}
  </div>
  <div class="wl-peek" data-wl-peek aria-hidden="true"><img alt="" width="480" height="320"></div>
</section>`;
}
