import { esc, icon, label, btn } from '../helpers.mjs';
import { serviceCopy, stepList } from '../craft.mjs';
import { playerDialog, watchAttrs } from '../ai-projects.mjs';
import { SAMPLE_PROPOSAL as P, SITE } from '../site.mjs';

/* Social Media: a feed that measures which post holds the visitor's thumb, then a plan made of what worked. */
export const POSTS = [
  ['reel-a', 'Reel A', 'Real or AI? Watch the CEREVIK reel.'],
  ['reel-b', 'Reel B', 'AI video for business storytelling.'],
  ['film', 'Film', 'One idea. Ten seconds.'],
  ['words', 'Big words', 'Say it once. Say it loud.'],
  ['bo', 'Character', 'A face people remember.'],
  ['change', 'Before and after', 'Same house, different hour.'],
  ['food', 'Food', 'Photographed to be tasted.'],
  ['ask', 'Question', 'Ask, and people answer.'],
  ['motion', 'Motion', 'It moves, so you look.'],
  ['product', 'Product', 'Light does the selling.']
];
const symbol = r => `<img src="${r}assets/brand/cerevik-symbol.webp" alt="" width="64" height="64">`;
const reel = (k, r, small) => {
  const letter = k.slice(-1), poster = `${r}assets/img/social/ashley-reel-${letter}.webp`;
  if (small) return `<img src="${poster}" alt="" width="540" height="960" decoding="async">`;
  return `<video data-sm-video controls playsinline preload="none" poster="${poster}" src="/media/social-ashley-reel-${letter}.mp4" aria-label="${letter === 'a' ? 'Reel A' : 'Reel B'}" width="480" height="854"></video><button type="button" class="sm-reel-play" aria-label="Play video" data-sm-play>${icon('play')}</button>`;
};
const art = (k, r, small) => ({
  'reel-a': reel('reel-a', r, small),
  'reel-b': reel('reel-b', r, small),
  film: `<img src="${r}assets/img/shots/desert-emerald${small ? '-sm' : ''}.webp" alt="" width="900" height="506" decoding="async"><b class="a-film">Follow<br>the light.</b>`,
  words: '<b class="a-words"><i>Stop</i><i>right</i><i>here.</i></b>',
  bo: '<canvas data-art="bo"></canvas>',
  change: `<img src="${r}assets/img/house/sm/d-24.webp" alt="" width="784" height="560" decoding="async"><img class="a-over" src="${r}assets/img/house/sm/n-24.webp" alt="" width="784" height="560" decoding="async"><i class="a-line"></i>`,
  food: `<img src="${r}assets/img/shots/pancakes.webp" alt="" width="640" height="640" decoding="async"><b class="a-food">Hungry?</b>`,
  ask: small ? '<b class="a-half"><i>Coffee</i><i>Tea</i></b>' : '<span class="a-half"><button type="button" data-vote="0">Coffee</button><button type="button" data-vote="1">Tea</button></span>',
  motion: '<canvas data-art="motion"></canvas>',
  product: `<img src="${r}assets/img/shots/product-emerald${small ? '-sm' : ''}.webp" alt="" width="900" height="506" decoding="async"><b class="a-new">New</b>`
})[k];

export function hero(s, group, r) {
  return `<section class="craft is-dark sm" data-sm aria-labelledby="craft-title">
  <div class="sm-field" data-sm-field aria-hidden="true">${POSTS.map(([k]) => `<span class="sm-bub" data-bub="${k}"><span class="sm-art sm-art--${k}">${art(k, r, true)}</span></span>`).join('')}</div>
  <div class="container sm__grid">
    <div class="sm__side">
      ${serviceCopy(s, group, r, { lead: 'Scroll the phone. It measures how long every post holds your thumb, and the posts that hold you grow.' })}
      <ol class="sm-list" data-sm-list aria-label="How long each post held you" style="--posts:${POSTS.length}">${POSTS.map(([k, t]) => `<li data-row="${k}"><span>${esc(t)}</span><i></i><output>0.0 s</output></li>`).join('')}</ol>
      <p class="sm-verdict" data-sm-verdict aria-live="polite"></p>
      <div class="sm-acts"><a class="k-act k-act--main" href="${r}contact.html?interest=social-media" data-idea-link>${icon('arrowRight')}<span>Plan my content</span></a><button type="button" class="k-act" data-act="again">${icon('users')}<span>Next thumb</span></button></div>
    </div>
    <div class="sm-hand">
      <div class="sm-phone" data-sm-phone>
        <div class="sm-feed" data-sm-feed tabindex="0" role="region" aria-label="A sample feed. Scroll it.">
          ${POSTS.map(([k, t, line]) => `<article class="sm-post" data-post="${k}"><header><span class="sm-who">${symbol(r)}</span><b>cerevik.art</b><small>${esc(t)}</small></header><div class="sm-art sm-art--${k}">${art(k, r)}</div><footer><p>${esc(line)}</p><button type="button" class="sm-like" aria-pressed="false" aria-label="Like this post">${icon('heart')}</button></footer></article>`).join('\n          ')}
          <div class="sm-end"><b>That is one thumb.</b><p>Now imagine knowing this about all your followers.</p></div>
        </div>
        <span class="sm-timer" data-sm-timer aria-hidden="true">0.0 s</span><i class="sm-thumb" data-sm-thumb aria-hidden="true"></i>
      </div>
      <p class="k-hint sm-hint">${icon('phone')}<span>Scroll inside the phone. Nothing is saved.</span></p>
    </div>
  </div>
</section>`;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// kind, theme, icon, time
export const WEEK = [['Reel', 'show', 'play', '18:30'], ['Photo', 'show', 'image', '12:00'], ['Question', 'ask', 'message', '19:15'], ['Carousel', 'teach', 'copy', '08:45'], ['Offer', 'offer', 'tag', '17:00'], ['Story', 'ask', 'phone', '20:30'], ['Post', 'teach', 'bolt', '10:00']];
export const BUSINESS = [
  ['restaurant', 'Restaurant', ['Tonight’s dish in ten seconds', 'Meet the chef', 'Red sauce or white?', 'How we make our bread', 'A table for the weekend', 'You choose the special', 'Next week’s menu']],
  ['clinic', 'Clinic', ['What a first visit looks like', 'Meet your doctor', 'What should we explain next?', 'Three small habits', 'Book your check-up', 'Myth or fact?', 'Our week in one picture']],
  ['property', 'Property', ['A home tour in ten seconds', 'The view at 6 pm', 'Balcony or garden?', 'Five things to check first', 'Open house on Friday', 'Guess the price', 'New homes this week']],
  ['shop', 'Shop', ['Unboxed in ten seconds', 'Made by these hands', 'Which colour stays?', 'Three ways to wear it', 'Two days only', 'Pick our next design', 'Restocked today']]
];
export function planner(s, r) {
  return `<section class="pl is-dark" data-pl aria-labelledby="pl-title">
  <div class="pl__stage" data-pl-stage>
    <div class="container pl__copy"><div class="pl__text">
      ${label('How it is made')}
      <h2 class="h2" id="pl-title">Next week, already planned.</h2>
      ${stepList(s, 'data-pl-step')}
      <fieldset class="k-pick pl-who"><legend>Plan it for a</legend><div>${BUSINESS.map(([v, t], i) => `<label><input type="radio" name="pl-business" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>
    </div></div>
    <p class="pl-note">Example week</p>
    <div class="pl-board" data-pl-board aria-hidden="true">
      <div class="pl-days" data-pl-days>${DAYS.map(d => `<span>${d}</span>`).join('')}</div>
      ${[0, 1].map(w => WEEK.map(([k, theme, ico, time], i) => `<div class="pl-card pl-card--${theme}${w ? ' pl-card--next' : ''}" data-pl-card="${w * 7 + i}"><div class="pl-card__in"><span class="pl-card__old"><i style="background-image:url(${r}assets/img/lab/earlier-posts.webp);background-position:${((i + w * 3) % 7 / 6 * 100).toFixed(2)}% 0"></i></span><span class="pl-card__face"><small>${esc(k)}</small><span class="pl-card__art">${icon(ico)}</span><b data-pl-title="${i}">${esc(BUSINESS[0][2][i])}</b><em>${icon('clock')}<span dir="ltr">${time}</span></em></span></div><i class="pl-card__bar"><output></output></i></div>`).join('')).join('')}
    </div>
  </div>
  <script type="application/json" data-pl-data>${JSON.stringify(Object.fromEntries(BUSINESS.map(([k, , t]) => [k, t])))}</script>
</section>`;
}

// ── A sample proposal: one month of posts for one clinic, as a wall that lights up theme by theme (assets/js/social-proposal.js) ──
const two = n => String(n).padStart(2, '0');
export function proposal(r) {
  const n = P.posts.length, book = i => `data-book="${r}assets/books/${P.slug}/" data-book-pages="${n}" data-book-start="${i}" data-book-title="${esc(P.name)}" data-book-kind="Sample proposal" data-book-ratio="${P.ratio}" aria-haspopup="dialog"`;
  const cols = [0, 1, 2, 3, 4].map(c => P.posts.map(([title, theme], i) => ({ title, theme, i })).filter(p => p.i % 5 === c));
  return `<section class="sp is-dark" id="sample-proposal" data-sp aria-labelledby="sp-title">
  <div class="container sp__grid">
    <div class="sp__text">
      ${label('Sample proposal')}
      <h2 class="h2" id="sp-title">One clinic.<br>One month.<br>One look.</h2>
      <p class="lead">A social media plan prepared for OrthoSports, an orthopaedic and sports medicine clinic in Dubai. Every month: 25 designed posts, four short reels and one filming day.</p>
      <fieldset class="k-pick sp-themes"><legend>Light up a theme</legend><div>${[['all', 'All', n], ...P.themes.map(([k, t]) => [k, t, P.posts.filter(p => p[1] === k).length])].map(([k, t, c], i) => `<label><input type="radio" name="sp-theme" value="${k}"${i ? '' : ' checked'} data-sp-pick><span>${t}&nbsp;<b>${c}</b></span></label>`).join('')}</div></fieldset>
      <div class="sp__go">${btn({ href: P.url, text: 'Open the full proposal', ico: 'arrowUpRight', attrs: 'target="_blank" rel="noopener noreferrer"' })}<button type="button" class="k-act" ${book(1)}>${icon('layers')}<span>See the posts one by one</span></button></div>
      <p class="sp-note">Concept work prepared with CREAIVA. The people in the pictures are created with AI. The full proposal needs a computer screen.</p>
    </div>
    <div class="sp-wall" data-sp-wall><div class="sp-plane" data-sp-plane>
      ${cols.map(c => `<div class="sp-col" data-sp-col>${c.map(p => `<button type="button" class="sp-post" data-sp-post="${p.theme}" ${book(p.i + 1)} aria-label="Open post ${p.i + 1}: ${esc(p.title)}"><img src="${r}assets/img/social/${P.slug}-${two(p.i + 1)}.webp" alt="${esc(p.title)}" width="448" height="560" loading="lazy" decoding="async" draggable="false"></button>`).join('')}</div>`).join('\n      ')}
    </div></div>
  </div>
</section>`;
}

// ── Our own three posts: the covers are the first frames of the videos and join into one skyline (assets/js/social-posts.js) ──
export const OWN_POSTS = [
  { n: 3, title: 'Websites that work', text: 'Your website is your first impression. How CEREVIK plans, designs and builds websites, in 30 seconds.', alt: 'Dubai at night with the flag of the UAE' },
  { n: 2, title: 'Ideas, intelligence, impact', text: 'Your brand does not need more noise. Human judgement, amplified by intelligence, in 30 seconds.', alt: 'The CEREVIK petals over a city at night: AI video, branding and web design studio' },
  { n: 1, title: 'AI film, directed by people', text: 'Every story starts with a single idea. How an AI film grows from the script to the last frame, in 30 seconds.', alt: 'Manila at night with the flag of the Philippines' }
];
export const ownPostFilms = OWN_POSTS.map(p => ({ name: `CEREVIK: ${p.title}`, description: p.text, seconds: 30, published: '2026-12-23T18:37:00+08:00', thumbnail: `${SITE.url}/assets/img/social/cerevik-post-${p.n}.webp`, file: `${SITE.url}/media/social-${p.n}.mp4` }));
export function ownPosts(r) {
  return `<section class="op is-dark" id="our-posts" data-op aria-labelledby="op-title">
  <div class="op__head"><div><span class="label">On our own feed</span><h2 class="h2" id="op-title">Three posts. One skyline.</h2></div><p>Each cover is the first frame of its own video. Press one to play it.</p></div>
  <div class="op__wall" dir="ltr">
    ${OWN_POSTS.map(p => `<button type="button" class="op__post" data-op-src="/media/social-${p.n}.mp4"><img src="${r}assets/img/social/cerevik-post-${p.n}.webp" srcset="${r}assets/img/social/cerevik-post-${p.n}-sm.webp 540w, ${r}assets/img/social/cerevik-post-${p.n}.webp 1080w" sizes="33vw" width="1080" height="1350" alt="${esc(p.alt)}" loading="lazy" decoding="async" draggable="false"><i aria-hidden="true">${icon('play')}</i><span class="op__name" dir="auto">${esc(p.title)}</span></button>`).join('\n    ')}
  </div>
  <dialog class="op__box" data-op-box aria-label="Video"><video data-op-video controls playsinline preload="none" width="1080" height="1350"></video><button type="button" class="op__close" data-op-close aria-label="Close">${icon('close')}</button></dialog>
</section>`;
}

/* ── Vertical videos, 9:16. Covers are frames of the videos (assets/img/stories); the player loads a video only when it is pressed.
   The second video shows a price of its owner's offer: keep it off the cover and out of the text. ── */
const STORIES = [
  ['ai-war', '1qD3R35SPuqhbjMwZrddrblgiM4TUjnWX', 50, 'Short film', 'AI at war', 'One long zoom, from a glass of water into the future of warfare.'],
  ['dream-big', '1uwD7LI0HFjNH5qnRbGvI0KitXnlprIe7', 21, 'Reel for SecureVisa Group', 'Dream big, start small', 'Bold words over Dubai, for people who want to open a company.'],
  ['blockchain', '1oaj2B9uWAVETDdmlLexLsGuwM9D1cIAM', 15, 'Story for SecureVisa Group', 'Start a blockchain company', 'One offer, one clear list and one call, in 15 seconds.'],
  ['idea-with-a-heart', '1ksnj0DHO4YRUH6s9DRBDx7p_hpeQEzZg', 15, '2D animation ad for CEREVIK', 'An idea with a heart', 'A small idea, lost in the rain, gets a face, a heart and a way up.'],
  ['sharpened', '1IjqGpYcySxqNmwb6Cj2TSeG9ad1PTNmW', 15, 'Motion design ad for CEREVIK', 'Sharpened by intelligence', 'One small dot carries the story from the first idea to the logo.'],
  ['wall-noticed', '1hs4z5ddHN9O2qblk3zOjIleo2WxRQyKU', 15, 'Story for CEREVIK', 'This wall just noticed you', 'An interactive wall of light sees you come, and answers.']
];
export function stories(r) {
  return `<section class="st is-dark" id="stories" aria-labelledby="st-title">
  <div class="st__in">
    <div class="st__head">
      ${label('Stories and reels')}
      <h2 class="h2" id="st-title">Made for the whole phone.</h2>
      <p>These videos are tall from the first frame, so they fill the screen in a story or a reel. Press one to watch it here, with sound.</p>
    </div>
    <ul class="st__row" tabindex="0" aria-label="Vertical videos">
      ${STORIES.map(([file, id, seconds, kind, title, line]) => `<li><a class="st-card" ${watchAttrs({ id: file, type: 'drive', shape: 'tall', url: `https://drive.google.com/file/d/${id}/view`, title })}>
        <img src="${r}assets/img/stories/${file}.webp" srcset="${r}assets/img/stories/${file}-sm.webp 432w, ${r}assets/img/stories/${file}.webp 720w" sizes="(max-width: 760px) 70vw, 22vw" alt="" width="720" height="1280" loading="lazy" decoding="async" draggable="false">
        <i class="st-card__play" aria-hidden="true">${icon('play')}</i>
        <span class="st-card__text"><small><span>${esc(kind)}</span> · <span dir="ltr">0:${two(seconds)}</span></small><strong>${esc(title)}</strong><span>${esc(line)}</span></span>
      </a></li>`).join('\n      ')}
    </ul>
  </div>
</section>
${playerDialog()}`;
}

/* ── Static 9:16 designs, in the order the owner gave them: rows of three (assets/js/social-designs.js). Until a row is full, the words take its free place.
   Some designs show a price of the client's offer: keep prices out of the text here. ── */
const DESIGNS = [
  ['crypto-company', 'SecureVisa Group', 'Start your crypto company', 'Purple story design with three phones that show a trading app'],
  ['digital-privacy', 'ITSEC', 'Elite digital privacy', 'Black and white story design with a man in a suit, an orange tie and orange words'],
  ['security-assessment', 'ITSEC', 'Cybersecurity assessment', 'Dark story design with a glowing purple padlock on chains'],
  ['chess-king', 'SecureVisa Group', 'Register your crypto company', 'Dark blue story design with a glowing orange chess king'],
  ['cyber-threats', 'ITSEC', 'Protect your business from cyber threats', 'Dark story design with a hand that touches a round screen'],
  ['crypto-exchange', 'SecureVisa Group', 'Launch your crypto exchange', 'Black story design with a silver Bitcoin sign and a glass panel']
];
/* CEREVIK's own posts. These files are 4:5, so they have a row of their own: measure a new file first and put it with its shape. */
const POST_DESIGNS = [
  ['cerevik-unmissable', 'CEREVIK', 'Make your brand unmissable', 'Post design with a woman who touches a wall of glowing green waves'],
  ['cerevik-think-bold', 'CEREVIK', 'Think bold, create better', 'Post design with a black book, a mint card and a phone on dark stone'],
  ['cerevik-ideas-into-impact', 'CEREVIK', 'Ideas into impact', 'Post design with a camera, a lamp and a screen that shows a film being cut']
];
function wall(r, { id, list, w, h, name, title, words }) {
  const pic = `${r}assets/img/story-designs/`;
  return `<section class="sd sd--${id}${list.length % 3 ? ' sd--text' : ''} is-dark" id="${id}" data-sd aria-labelledby="${id}-title">
  <div class="sd__in">
    <div class="sd__head">
      ${label(name)}
      <h2 class="h2" id="${id}-title">${title}</h2>
      ${words.map(t => `<p>${t}</p>`).join('\n      ')}
    </div>
    <ul class="sd__row" data-sd-row>
      ${list.map(([file, client, text, alt], i) => `<li${(i - list.length % 3) % 3 ? '' : ' class="is-first"'}><button type="button" class="sd-card" data-sd-card="${pic}${file}.webp" aria-haspopup="dialog"><i class="sd-card__glow" style="background-image:url(${pic}${file}-glow.webp)" aria-hidden="true"></i><span class="sd-card__pic"><img src="${pic}${file}-sm.webp" srcset="${pic}${file}-sm.webp 640w, ${pic}${file}.webp ${w}w" sizes="(max-width: 760px) 74vw, 30vw" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async" draggable="false"></span><span class="sd-card__name"><small>${esc(client)}</small><b>${esc(text)}</b></span></button></li>`).join('\n      ')}
    </ul>
  </div>
  <dialog class="sd__box" data-sd-box aria-label="${name}"><img alt="" width="${w}" height="${h}" data-sd-large><button type="button" class="op__close" data-sd-close aria-label="Close">${icon('close')}</button></dialog>
</section>`;
}
export const designs = r => `${wall(r, { id: 'story-designs', list: DESIGNS, w: 1080, h: 1920, name: 'Story designs', title: 'One look, and they know.', words: ['A still story has one second to speak. We give it one big message, then the details for people who stay.', 'Press a design to see it large.'] })}

${wall(r, { id: 'post-designs', list: POST_DESIGNS, w: 1280, h: 1600, name: 'Post designs', title: 'Our own posts, in one voice.', words: ['Three posts for the CEREVIK feed. They are made in 4:5, the shape of a post in the feed.'] })}`;
