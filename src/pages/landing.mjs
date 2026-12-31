import { icon, esc } from '../helpers.mjs';
import { PRICES, LANDING_PRICES, SITE, CLIENT_SITES, LOGO_DECKS, INTERACTIVE_PROJECTS, MARKETS, money, inUsd } from '../site.mjs';
import { MOTIONS, MOTION_FILMS, chip, motionBack, motionFront } from './landing-motion.mjs';
import { PLATFORM_TYPES, PLATFORM_PLANS, platformStage, platformCard, platformProof } from './landing-platform.mjs';
import { WA_SIGN } from '../wa-sign.mjs';
import { talkFilm, talkFilmEntry, TALK_FILMS } from '../talk-film.mjs';
import { campaigns } from './campaigns/index.mjs';
import { PLACES_ON_GLASS, SCREEN_PAGES, REAL_SCREENS, kiosk } from './landing-screen.mjs';

/* Pages for ads and for search results. The six with a price list stand here, the seven with a tailored quote in campaigns/. Nothing on the website leads to them: no menu, no link and no search (tools/build.mjs).
   They are in the sitemap, so Google reads them, and the panel lists them under "Landing pages".
   One idea carries all of them: the visitor writes the name of the business into the form and sees it at once in the headline, on the
   website, on the logo, in a moving film and on a touch screen. Prices come from PRICES and LANDING_PRICES (src/site.mjs), the
   movement from assets/js/landing.js. The first screens of the last two pages live in landing-motion.mjs and landing-screen.mjs. */
const pic = (r, file, w, h, { now = false, alt = '', cls = '' } = {}) => `<img${cls ? ` class="${cls}"` : ''} src="${r}assets/img/${file}" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async"${now ? '' : ' loading="lazy"'}>`;
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const two = n => String(n).padStart(2, '0');
const plansOf = id => id === 'platform' ? PLATFORM_PLANS : [...PRICES, ...LANDING_PRICES].find(g => g.id === id).plans;

/** The words that show the name of the business. Until somebody writes one, assets/js/landing.js changes them with the pictures. */
const NAME = '<span class="ld-name" data-ld-name data-no-translate><span dir="auto">your business</span></span>';

// ── The stage of the film page: four scenes, moved by the camera ──
const SCENES = [
  { id: 'home', label: 'Property', word: 'your property', line: 'Come home to the light.' },
  { id: 'table', label: 'Restaurant', word: 'your restaurant', line: 'Made fresh. Made for you.' },
  { id: 'shop', label: 'Shop', word: 'your shop', line: 'A scent they will remember.' },
  { id: 'trip', label: 'Travel', word: 'your tours', line: 'Go where the road ends.' }
];
const filmStage = r => `<div class="lf" aria-hidden="true">${SCENES.map((s, i) => `
    <div class="lf-scene lf-scene--${s.id}${i ? '' : ' is-on'}" data-ld-scene data-film="${r}media/cut-${s.id}.mp4" data-film-small="${r}media/cut-${s.id}-small.mp4"><img ${i ? 'data-' : ''}src="${r}assets/img/landing/${s.id}.webp" ${i ? 'data-' : ''}srcset="${r}assets/img/landing/${s.id}-sm.webp 960w, ${r}assets/img/landing/${s.id}.webp 1600w" sizes="100vw" alt="" width="1600" height="900" decoding="async"${i ? '' : ' fetchpriority="high"'}></div>`).join('')}
  </div>`;

// ── The stage of the website page: one browser and one phone, four example designs ──
const EXAMPLES = [
  { id: 'table', label: 'Restaurant', word: 'your restaurant', brand: 'Your restaurant', nav: ['Menu', 'Our story', 'Contact'], act: 'Book a table', title: 'Dinner is ready when you are.', hero: 'table-sm', items: ['Pancakes', 'Spicy wings', 'Tabbouleh'], chat: 'Hello! Would you like to book a table?', lead: 'A table for two on Friday' },
  { id: 'home', label: 'Property', word: 'your property', brand: 'Your property', nav: ['Buy', 'Rent', 'Contact'], act: 'Book a viewing', title: 'Find the place you want to come home to.', hero: 'home-sm', items: ['Villa with a pool', 'Tower apartments', 'Private residence'], chat: 'Hello! Do you want to buy or to rent?', lead: 'A viewing of the villa with a pool' },
  { id: 'shop', label: 'Shop', word: 'your shop', brand: 'Your shop', nav: ['New', 'Gifts', 'Contact'], act: 'Shop now', title: 'A scent you come back to.', hero: 'shop-sm', items: ['Night cream', 'Clear frames', 'Green amber'], chat: 'Hello! Is it a gift, or is it for you?', lead: 'A question about the night cream' },
  { id: 'trip', label: 'Travel', word: 'your tours', brand: 'Your tours', nav: ['Trips', 'Dates', 'Contact'], act: 'Plan my trip', title: 'Go where the road ends.', hero: 'blue-sm', items: ['Desert sunset', 'City in the rain', 'Night dive'], chat: 'Hello! When would you like to travel?', lead: 'Desert sunset for four people' }
];
const shot = (r, s, file, w, h, now) => now ? pic(r, `landing/${file}.webp`, w, h, { now }) : `<img data-src="${r}assets/img/landing/${file}.webp" alt="" width="${w}" height="${h}" decoding="async">`;
const siteStage = r => `<div class="lw" data-ld-fitbox>
    <div class="lw-web" aria-hidden="true">
      <div class="lw-tab"><i></i><i></i><i></i><p dir="ltr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span data-ld-address data-no-translate>yourname.com</span></p></div>
      <div class="lw-page">${EXAMPLES.map((s, i) => `
        <div class="ws ws--${s.id}${i ? '' : ' is-on'}" data-ld-scene>
          <div class="ws-bar"><b class="ws-logo"><i data-ld-initial data-no-translate>${s.brand.split(' ')[1][0].toUpperCase()}</i><span data-ld-brand data-no-translate dir="auto">${s.brand}</span></b><p>${s.nav.map(t => `<span>${t}</span>`).join('')}</p><em>${s.act}</em></div>
          <div class="ws-hero">${shot(r, s, s.hero, 960, 540, !i)}<div><strong>${s.title}</strong><em>${s.act}</em></div></div>
          <ul class="ws-items">${s.items.map((t, n) => `<li>${shot(r, s, `${s.id}-${n + 1}`, 440, 308, !i)}<span>${t}</span></li>`).join('')}</ul>
        </div>`).join('')}
      </div>
    </div>
    <div class="lw-phone" aria-hidden="true"><div>${EXAMPLES.map((s, i) => `
      <div class="wp wp--${s.id}${i ? '' : ' is-on'}" data-ld-scene>
        <div class="wp-bar"><b data-ld-brand data-no-translate dir="auto">${s.brand}</b><i></i></div>
        <div class="wp-hero">${shot(r, s, s.hero, 960, 540, !i)}<strong>${s.title}</strong><em>${s.act}</em></div>
      </div>`).join('')}
      <div class="lw-chat"><p><i>${icon('bot')}</i><span>AI chatbot</span></p><p data-ld-chat data-no-translate>${EXAMPLES[0].chat}</p></div>
      <span class="lw-wa">${WA_SIGN}</span></div></div>
    <p class="lw-lead" aria-hidden="true"><i>${icon('mail')}</i><span><b>New enquiry</b><span data-ld-lead data-no-translate>${EXAMPLES[0].lead}</span></span></p>
  </div>`;

// ── The stage of the logo page: the name on a wall, on paper and on a product ──
const STYLES = [
  { id: 'modern', label: 'Modern', word: 'your studio', brand: 'Your studio', place: 'wall' },
  { id: 'elegant', label: 'Elegant', word: 'your perfume', brand: 'Your perfume', place: 'box' },
  { id: 'bold', label: 'Bold', word: 'your gym', brand: 'Your gym', place: 'cards' },
  { id: 'hand', label: 'Handmade', word: 'your bakery', brand: 'Your bakery', place: 'wall' }
];
const PLACES = [['wall', 'On the wall', ['sign']], ['cards', 'On paper', ['folder', 'card', 'foil']], ['box', 'On a product', ['box', 'bottle']]];
const mark = where => `<div class="lg lg--${where}" data-ld-fitbox><span class="lg-m"><i data-ld-initial data-no-translate>S</i></span><span class="lg-w"><span data-ld-brand data-ld-fit data-no-translate dir="auto">Your studio</span></span></div>`;
const logoStage = r => `<div class="ll" data-ld-style="modern" aria-hidden="true"><div class="ll-cover">${PLACES.map(([id, , marks], i) => `
    <div class="ll-place ll-place--${id}${i ? '' : ' is-on'}" data-ld-place="${id}"><img ${i ? 'data-' : ''}src="${r}assets/img/landing/${id}.webp" ${i ? 'data-' : ''}srcset="${r}assets/img/landing/${id}-sm.webp 960w, ${r}assets/img/landing/${id}.webp 1600w" sizes="(max-width: 860px) 100vw, max(100vw, 177vh)" alt="" width="1600" height="900" decoding="async"${i ? '' : ' fetchpriority="high"'}>${marks.map(mark).join('')}</div>`).join('')}
  </div></div>`;

// ── The six pages with their own look. The seven campaign pages stand in campaigns/. ──
const NOTHING = ['Do I pay anything when I send the form?', 'No. The form is a question to us. You get a written proposal first, and the payment steps stand in it.'];
const CHANGES = ['Can I ask for changes?', 'Yes. Two rounds of changes are in the price.'];
const PLAN = ['Agree on the plan', 'You get a written proposal with the scope, the price and the delivery date.'];

/** Films we made, one shelf for each length. The ads of 15 seconds are upright, so three of them stand side by side. */
const REAL_FILMS = [
  [
    { file: 'securevisa-dfsa-difc-licensing', who: 'SecureVisa', what: 'DFSA licensing', w: 720, h: 1280 },
    { file: 'securevisa-crypto-company-gold', who: 'SecureVisa', what: 'Crypto company', w: 1080, h: 1920 },
    { file: 'securevisa-vara-virtual-asset', who: 'SecureVisa', what: 'Virtual assets', w: 720, h: 1280 }
  ],
  [{ file: 'alcon-mobile', who: 'Alcon Mobile', what: 'Product film', time: '0:44', w: 1280, h: 720 }],
  [{ file: 'two-souls', who: 'Two Souls, One Heartbeat', what: 'Concept film', time: '2:10', w: 1920, h: 1080 }]
];
const filmShelf = (r, i, films = REAL_FILMS) => `<div class="ld-shelf${films[i].length > 1 ? ' ld-shelf--tall' : ''}">${films[i].map(f => {
  const tall = f.h > f.w;
  return `<button type="button" class="ld-film ld-film--${f.file}" data-ld-film="/media/${f.file}.mp4" data-w="${f.w}" data-h="${f.h}">${pic(r, `films/${f.file}${tall ? '-sm' : ''}.webp`, tall ? 400 : 1280, tall ? 711 : 720)}<i aria-hidden="true">${icon('play')}</i><span class="${tall ? 'sr-only' : 'ld-film__text'}"><span class="sr-only">Play</span> <b>${esc(f.who)}</b> <span>${esc(f.what)}</span></span>${tall ? '' : `<time>${f.time}</time>`}</button>`;
}).join('')}</div>`;
const SITE_TILES = ['uhud', 'inow', 'creaiva', 'mts', 'arcane', 'fph', 'kangen', 'tina-ramos', 'alcon', 'koll'].map(n => `sites/${n}-sm`).concat(['hotel', 'cosmetics', 'furniture', 'florist', 'interiors', 'airline', 'jewelry', 'hiking', 'coworking', 'bookstore', 'camping', 'grocery', 'garden', 'dentist', 'driving', 'fooddelivery', 'logistics', 'agriculture'].map(n => `pricing/site-${n}`), ['sites/securevisa-sm', 'sites/itsec-sm']);

const PAGES = [
  {
    id: 'film', path: 'ai-video-film.html', panel: 'AI video film', plans: 'ai-video', what: 'AI video', service: 'AI video production',
    styles: ['talk-film.css'], scripts: ['talk-film.js'], talk: { film: TALK_FILMS.real, id: 'real-or-ai', title: 'Real or AI? Look closer.', lead: 'This film was created with artificial intelligence. We handle yours from the first script to the final cut, and it stays true to your brand.' },
    before: 'An AI film for', act: 'Get my film', ask: 'I would like an AI video', stage: filmStage, hint: 'and see it in the headline', last: 'trip',
    picks: { name: 'Scenes', list: SCENES.map(s => ({ label: s.label, pic: `landing/${s.id}-xs.webp`, word: s.word, line: s.line })) },
    size: p => [p.name], formTitle: 'Get your film',
    packs: ['Pick a length.', 'These are films we made. Press play.'],
    visual: filmShelf,
    always: ['In every film', [['image', 'Picture by Seedance 2.6 on Higgsfield'], ['volume', 'Voice-over by ElevenLabs'], ['wave', 'Background music by Suno AI'], ['pen', 'Written, directed and edited by people']]],
    steps: [['Send the form', 'Pick a length and tell us how to reach you. We answer within one business day.'], PLAN, ['See your film', 'Ask for changes in two rounds. The final film is yours.']],
    faqs: [
      ['How much does an AI video cost?', 'A film of 15 seconds costs AED 450. A film of 45 to 60 seconds costs AED 750, and one of 1:30 to 2 minutes costs AED 1,300. Picture, voice-over and background music are in the price.'],
      ['How long does it take?', 'The first concepts often arrive within days. The final date depends on the length, your changes and the finishing. We agree on it before work begins.'],
      ['Can the film speak Arabic?', 'Yes. We make films in Arabic and in English. If you need the same film in a second language, we quote it separately.'],
      ['Is it made by AI alone?', 'No. The pictures, the voice and the music come from AI tools. People write, direct, select and edit every shot.'],
      CHANGES, ['Who owns the film?', 'You do. The final video is yours.'], NOTHING
    ],
    card: 'assets/img/landing/trip.webp'
  },
  {
    id: 'site', path: 'website-design.html', panel: 'Website services', plans: 'websites', what: 'Website', service: 'Website design and development',
    before: 'A website for', act: 'Get my website', ask: 'I would like a website', inside: siteStage, hint: 'and see it in the picture', last: 'laptop',
    picks: { name: 'Example designs', note: 'Example designs. Yours is made for you.', list: EXAMPLES.map(s => ({ label: s.label, pic: `landing/${s.id === 'trip' ? 'blue' : s.id}-xs.webp`, word: s.word, brand: s.brand, chat: s.chat, lead: s.lead })) },
    size: p => [p.size, p.name], formTitle: 'Get your website',
    packs: ['Pick a size.', 'One page, ten pages or thirty.'],
    visual: (r, i) => `<div class="ld-tiles ld-tiles--${['one', 'ten', 'thirty'][i]}">${SITE_TILES.slice(0, [1, 10, 30][i]).map(n => i ? pic(r, `${n}.webp`, 320, 200) : pic(r, 'sites/uhud.webp', 1372, 857)).join('')}</div>`,
    always: ['In every website', [['message', 'WhatsApp widget'], ['bot', 'AI chatbot'], ['mail', 'Lead form'], ['clock', '1 month of support']]],
    proof: ['Websites we built.', 'Open one and have a look around.'],
    steps: [['Send the form', 'Pick a size and tell us how to reach you. We answer within one business day.'], PLAN, ['See your website', 'Ask for changes in two rounds. The finished website is yours.']],
    faqs: [
      ['How much does a website cost?', 'One page costs AED 850. A website of up to 10 pages costs AED 2,400, and one of up to 30 pages costs AED 4,500.'],
      ['What is in the price?', 'Every website has a WhatsApp widget, an AI chatbot, a lead form and one month of support. The Pro package also has a domain and professional email with Microsoft 365 for one year.'],
      ['Can I have it in Arabic and English?', 'Yes. The Arabic pages read from right to left, as they should. A second language is quoted separately.'],
      ['How long does it take?', 'It depends on the number of pages and on how soon we have your texts and pictures. We agree on the delivery date before work begins.'],
      CHANGES, ['Who owns the website?', 'You do. The finished website is yours.'], NOTHING
    ],
    card: 'assets/img/landing/laptop.webp'
  },
  {
    id: 'logo', path: 'logo-design.html', panel: 'Logo branding', plans: 'branding', what: 'Logo and branding', service: 'Logo design and branding',
    before: 'A logo for', act: 'Get my logo', ask: 'I would like a logo', stage: logoStage, hint: 'and see it in the picture', last: 'box',
    picks: { name: 'Styles', note: 'Only a first look. Our designers draw the real one for you.', list: STYLES.map(s => ({ label: s.label, style: s.id, word: s.word, brand: s.brand, place: s.place })) },
    size: p => [p.size, p.name], formTitle: 'Get your logo',
    packs: ['Pick a size.', 'From the logo alone to the whole identity.'],
    visual: (r, i) => `<div class="ld-tiles ld-tiles--${['four', 'book', 'full'][i]}">${times([4, 25, 60][i], n => pic(r, `pricing/page-${two(n + 1)}.webp`, 320, 452))}</div>`,
    always: ['In every package', [['pen', 'Original Adobe Illustrator file'], ['check', 'Two rounds of changes'], ['globe', 'In Arabic or in English']]],
    proof: ['Logos we drew.', 'Six brands, from a restaurant to a school.'],
    steps: [['Send the form', 'Pick a size and tell us how to reach you. We answer within one business day.'], PLAN, ['See your logo', 'Ask for changes in two rounds. The logo and its source files are yours once the work is complete and paid for.']],
    faqs: [
      ['How much does a logo cost?', 'The logo alone costs AED 450. A logo with branding of up to 25 pages costs AED 2,000, and the full identity of up to 60 pages costs AED 4,700.'],
      ['Which files do I get?', 'Every package has the original Adobe Illustrator file. The Pro package also has an interactive PDF, a company profile, a stationery mockup, a business card, a letterhead, a stamp and an email signature.'],
      ['Is the logo on this page my final logo?', 'No. This page only shows your name in four styles. Our designers draw the real logo for you.'],
      ['I already have a logo. Can you improve it?', 'Yes. We can refresh an existing brand and keep what people already know.'],
      CHANGES, ['Who owns the logo?', 'You do. The logo artwork and its source files are yours once the work is complete and paid for.'], NOTHING
    ],
    card: 'assets/img/landing/box.webp'
  },
  {
    id: 'motion', path: 'motion-design-video.html', panel: 'Motion design', plans: 'motion', what: 'Motion design', service: 'Motion design and motion graphics',
    before: 'Motion design for', act: 'Get my video', ask: 'I would like a motion design video', stage: motionBack, inside: motionFront, hint: 'and see it move', last: 'orbit',
    styles: ['landing-motion.css'], scripts: ['landing-motion.js'],
    picks: { name: 'Kinds of motion design', note: 'Only a first look. Our designers make the real one for you.', list: MOTIONS.map(m => ({ label: m.label, chip: chip(m), word: m.word, brand: m.brand })) },
    size: p => [p.name], formTitle: 'Get your video',
    packs: ['Pick a length.', 'These are films we made. Press play.'],
    visual: (r, i) => filmShelf(r, i, MOTION_FILMS),
    always: ['In every film', [['layers', 'Storyboard before we animate'], ['pen', 'Your logo and your brand colours'], ['monitor', 'Files for every platform you use'], ['check', 'Two rounds of changes']]],
    steps: [['Send the form', 'Pick a length and tell us how to reach you. We answer within one business day.'], PLAN, ['See your film', 'Ask for changes in two rounds. The final film is yours.']],
    faqs: [
      ['How much does motion design cost?', 'A film of 1 to 15 seconds costs AED 300. One of 30 to 60 seconds costs AED 450, and one of 1 to 2 minutes costs AED 700.'],
      ['What is motion design?', 'Words, shapes, pictures and your logo move together and explain one idea. It works for a logo animation, an offer, an event or a short explainer.'],
      ['What do I need to send you?', 'Your logo, your brand colours and a few sentences about your idea. If you have a script or a video you like, even better.'],
      ['Can you add music and sound effects?', 'Yes. We choose or create music and sounds that match the movement.'],
      ['Can the film speak Arabic?', 'Yes. We make films in Arabic and in English. If you need the same film in a second language, we quote it separately.'],
      ['How long does it take?', 'It depends on the length and on your changes. We agree on the delivery date before work begins.'],
      CHANGES, NOTHING
    ],
    card: 'assets/img/landing/card-motion.webp'
  },
  {
    id: 'screen', path: 'interactive-screen-design.html', panel: 'Interactive screens', plans: 'screens', what: 'Interactive screen', service: 'Interactive touch screen design',
    before: 'An interactive screen for', act: 'Get my screen', ask: 'I would like an interactive screen', stage: kiosk, hint: 'and see it on the screen', last: 'hall',
    styles: ['landing-screen.css'], scripts: ['landing-screen.js'],
    picks: { name: 'Example screens', note: 'Go ahead, touch the screen. Yours is made for you.', list: PLACES_ON_GLASS.map(p => ({ label: p.label, pic: `landing/${p.cover}.webp`, word: p.word, brand: p.brand })) },
    size: p => [p.size, p.name], formTitle: 'Get your screen',
    packs: ['Pick a size.', 'These are pages of touch screens we made.'],
    visual: (r, i) => `<div class="ld-tiles ld-tiles--${['five', 'fifteen', 'thirty'][i]}">${SCREEN_PAGES.slice(0, [5, 15, 30][i]).map((n, k) => pic(r, `${n}.webp`, k ? 320 : 720, k ? 180 : 405)).join('')}</div>`,
    always: ['In every package', [['hand', 'Touch design for your screen'], ['monitor', 'Kiosk, booth, television or tablet'], ['globe', 'In Arabic or in English'], ['check', 'Two rounds of changes']]],
    proof: ['Screens we made.', 'Open one and try it yourself.'],
    steps: [['Send the form', 'Pick a size and tell us how to reach you. We answer within one business day.'], PLAN, ['See your screen', 'Ask for changes in two rounds. The finished design is yours.']],
    faqs: [
      ['How much does an interactive screen cost?', 'Up to 5 pages cost AED 2,400. Up to 15 pages cost AED 3,100, and 16 to 30 pages cost AED 3,850.'],
      ['Where can I use it?', 'On a touch kiosk, at an event booth, on a television or on a menu tablet.'],
      ['What counts as a page?', 'Everything people see at one time: a start page, a menu, a map or a product. The list of pages stands in your proposal.'],
      ['Is the screen itself in the price?', 'No. The price is for the design and its pages. The screen itself is not included.'],
      ['Can I have it in Arabic and English?', 'Yes. The Arabic pages read from right to left, as they should. A second language is quoted separately.'],
      ['How long does it take?', 'It depends on the number of pages and on how soon we have your texts and pictures. We agree on the delivery date before work begins.'],
      CHANGES, NOTHING
    ],
    card: 'assets/img/landing/card-screen.webp'
  },
  {
    id: 'platform', path: 'platform-development.html', panel: 'Digital platforms', plans: 'platform', quote: true, what: 'Digital platform', service: 'Custom digital platform development',
    before: 'A digital platform for', act: 'Request a quote', ask: 'I would like a digital platform', inside: platformStage, hint: 'and see it in the preview', last: 'platform-network',
    styles: ['landing-platform.css'],
    picks: { name: 'Platform examples', note: 'Illustrative previews. Your platform is designed for you.', list: PLATFORM_TYPES.map(p => ({ label: p.name, word: p.word, brand: p.brand, chip: `<em class="lp-chip">${icon(p.icon)}</em>` })) },
    size: p => [p.name], formTitle: 'Build your platform',
    packs: ['What would you like to build?', 'Choose a direction. We scope and quote each project individually.'],
    visual: platformCard,
    always: ['Planned around your needs', [['layers', 'Custom web application'], ['phone', 'Responsive interface'], ['shield', 'Access and permissions'], ['globe', 'English and Arabic options']]],
    proof: true,
    steps: [['Send the form', 'Tell us what you want to build and how to reach you. We answer within one business day.'], PLAN, ['Design and build', 'Review the prototype and agree on the features before development.']],
    faqs: [
      ['How much does a custom platform cost?', 'Pricing depends on the features, integrations, users and scope. Request a tailored proposal before development begins.'],
      ['What kinds of platforms do you build?', 'Business dashboards, client portals, AI-powered applications and custom web tools for companies and teams.'],
      ['Can I have it in Arabic and English?', 'Yes. The Arabic pages read from right to left, as they should. A second language is quoted separately.'],
      ['Can you connect it to our existing systems?', 'Tell us which systems your team uses. We assess the available integrations and include them in the proposal.'],
      ['What about hosting and ongoing support?', 'Hosting, third-party services, maintenance and support are scoped in the written proposal. We agree on any ongoing costs before work begins.'],
      NOTHING
    ],
    card: 'assets/img/editorial/platform-network.webp'
  }
];

// ── The form ──
const field = (id, name, label, attrs, extra = '') => `<div class="ld-f" data-ld-field><label for="ld-${id}">${label}${extra}</label><input id="ld-${id}" name="${name}" ${attrs} aria-describedby="ld-${id}-say"><p class="ld-f__say" id="ld-${id}-say"></p></div>`;
const form = (r, l) => {
  const plans = plansOf(l.plans), p = plans[0], numbers = SITE.phones.map(x => x.href.replace('+', '')).sort((a, b) => b - a);
  return `<form class="ld-form" id="start" tabindex="-1" aria-labelledby="ld-form-title" data-lead-form data-ld-form="${l.id}" data-endpoint="${esc(SITE.formEndpoint)}" data-email="${esc(SITE.email)}" data-wa="${numbers.join(' ')}" data-source="Landing page: ${esc(l.panel)}" data-what="${esc(l.what)}" data-ask="${esc(l.ask)}" method="post" action="mailto:${esc(SITE.email)}" enctype="text/plain" novalidate>
      <div class="ld-form__in" data-ld-open>
        <div class="ld-form__head"><h2 id="ld-form-title">${l.formTitle}</h2>${l.quote ? '<p class="lp-quote">Custom quote</p>' : `<p class="ld-form__price" aria-live="polite"><span data-ld-was${p.was ? '' : ' hidden'}><span class="sr-only">Before</span> <s><i>AED</i> <b data-ld-was-n>${p.was ? money(p.was[0]) : ''}</b></s></span><strong><i>AED</i> <b data-ld-aed>${money(p.aed)}</b></strong></p>`}</div>
        <fieldset class="ld-size"><legend class="sr-only">Package</legend>${plans.map((q, i) => { const [a, b] = l.size(q); return `<label><input type="radio" name="package" value="${i}"${i ? '' : ' checked'} data-aed="${q.aed ?? ''}" data-was="${q.was ? q.was[0] : ''}" data-en="${esc([q.name, q.size].filter(Boolean).join(', '))}"><span><b>${esc(a)}</b>${b ? `<i>${esc(b)}</i>` : ''}</span></label>`; }).join('')}</fieldset>
        ${field('company', 'company', 'Business name', 'autocomplete="organization" maxlength="60" data-ld-type', `<em data-ld-hint>${l.hint}</em>`)}
        <div class="ld-two">${field('name', 'name', 'Your name', 'autocomplete="name" maxlength="80" required')}${field('phone', 'phone', 'WhatsApp number', 'type="tel" inputmode="tel" autocomplete="tel" maxlength="24" dir="ltr"')}</div>
        ${field('email', 'email', 'Email', 'type="email" inputmode="email" autocomplete="email" maxlength="120" dir="ltr" required')}${l.quote ? `\n        ${field('message', 'message', 'Project idea (optional)', 'maxlength="180"')}` : ''}
        <label class="ld-ok" data-ld-field><input type="checkbox" name="consent" required aria-describedby="ld-ok-say"><i aria-hidden="true">${icon('check')}</i><span><span>You may contact me about this request.</span> <a href="${r}privacy.html" target="_blank" rel="noopener">Privacy notice</a></span></label>
        <label class="hp" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
        <p class="ld-form__err" id="ld-ok-say" role="alert" data-form-error></p>
        <div class="ld-form__go"><button class="ld-btn" type="submit" data-form-submit><span data-submit-label>${l.act}</span>${icon('arrowRight')}</button><a class="ld-wa" href="https://wa.me/${numbers[0]}" target="_blank" rel="noopener noreferrer" data-ld-wa aria-label="Ask on WhatsApp">${WA_SIGN}</a></div>
        <p class="ld-form__note">Answer within one business day. You pay nothing now.</p>
        <noscript><p class="ld-form__note">The button opens your email app. You can also write to <a href="mailto:${SITE.email}">${SITE.email}</a></p></noscript>
      </div>
      <div class="ld-done" data-form-done tabindex="-1" hidden>
        <span class="ld-done__ok" aria-hidden="true">${icon('check')}</span>
        <h2 data-done-title data-no-translate>Thank you!</h2>
        <p data-done-copy data-no-translate></p>
        <p class="ld-done__ref"><span>Your number</span> <b dir="ltr" data-ref data-no-translate></b></p>
        <a class="ld-btn" href="https://wa.me/${numbers[0]}" target="_blank" rel="noopener noreferrer" data-ld-wa="sent">${WA_SIGN}<span>Tell us more on WhatsApp</span></a>
      </div>
    </form>`;
};

const picks = (r, l) => `<div class="ld-picks${l.id === 'logo' ? ' ld-picks--type' : ''}" role="group" aria-label="${l.picks.name}">${l.picks.list.map((s, i) => `<button type="button" class="ld-pick${i ? '' : ' is-on'}${s.style ? ` ld-pick--${s.style}` : ''}" data-ld-pick data-en="${s.label}${s.style ? ' style' : ''}" aria-pressed="${!i}"${Object.entries({ word: s.word, brand: s.brand, line: s.line, chat: s.chat, lead: s.lead }).filter(([, v]) => v).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}${s.style ? ` data-style="${s.style}" data-place="${s.place}"` : ''}>${s.pic ? pic(r, s.pic, 176, 132, { now: true }) : s.chip || ''}<span>${s.label}</span><i aria-hidden="true"></i></button>`).join('')}<button type="button" class="ld-hold" data-ld-hold aria-pressed="false" aria-label="Pause the pictures">${icon('pause')}${icon('play')}</button></div>`;
const VOICE = `<svg viewBox="0 0 44 18" aria-hidden="true" focusable="false">${[5, 9, 14, 8, 16, 11, 6, 13, 7].map((h, i) => `<rect x="${i * 5}" y="${9 - h / 2}" width="2.6" height="${h}" rx="1.3"/>`).join('')}</svg>`;

const hero = (r, l) => `<section class="ld-hero ld-hero--${l.id}" data-ld-hero aria-labelledby="ld-title">
  ${l.stage ? l.stage(r) : ''}
  <div class="ld-hero__in">
    <div class="ld-say">
      ${l.id === 'motion' ? l.inside(r) : ''}
      <h1 id="ld-title"><span>${l.before}</span> ${NAME}</h1>
      ${l.id === 'film' ? `<p class="ld-voice">${VOICE}<span data-ld-line data-no-translate>${SCENES[0].line}</span></p>` : ''}
      ${['site','platform'].includes(l.id) ? l.inside(r) : ''}
      ${picks(r, l)}
      ${l.picks.note ? `<p class="ld-say__note">${l.picks.note}</p>` : ''}
    </div>
    ${form(r, l)}
  </div>
</section>`;

// ── Below the first screen ──
const card = (r, l, p, i) => {
  const [a, b] = l.size(p), same = new Set(plansOf(l.plans)[0].gives.filter(g => plansOf(l.plans).every(q => q.gives.includes(g))));
  const own = [...p.gives.filter(g => !same.has(g)).map(g => ['check', g]), ...(p.not || []).map(g => ['minus', g])];
  return `<li class="ld-card${i ? '' : ' is-on'}" data-ld-card="${i}">
        <div class="ld-card__pic">${l.visual(r, i)}</div>
        <div class="ld-card__text">
          <h3>${esc(a)}${b ? ` <span>${esc(b)}</span>` : ''}</h3>
          <p class="ld-card__was">${p.was ? `<s><i>AED</i> ${money(p.was[0])}</s> <span>${esc(p.was[1])}</span>` : ''}</p>
          <div class="ld-card__row">${l.quote ? '<p class="lp-quote">Custom quote</p>' : `<p class="ld-card__now"><i>AED</i> <b>${money(p.aed)}</b></p>`}<a class="ld-choose" href="#start" data-ld-choose="${i}"><span class="ld-choose__do">Choose</span><span class="ld-choose__on">${icon('check')}<span>Chosen</span></span> <span class="sr-only">${esc(a)}</span></a></div>
          ${l.quote ? '' : `<p class="ld-card__usd"><span>about USD</span> ${inUsd(p.aed)}</p>`}
          ${own.length ? `<ul${own.length > 4 ? ' class="is-many"' : ''}>${own.map(([sign, g]) => `<li${sign === 'minus' ? ' class="is-not"' : ''}>${icon(sign)}<span>${esc(g)}</span></li>`).join('')}</ul>` : ''}
        </div>
      </li>`;
};
const packages = (r, l) => `<section class="ld-packs" id="packages" aria-labelledby="ld-packs-title">
  <div class="ld-wrap">
    <div class="ld-packs__top" data-reveal>
      <header class="ld-head"><h2 id="ld-packs-title">${l.packs[0]}</h2><p>${l.packs[1]}</p></header>
      <div class="ld-always"><h3>${l.always[0]}</h3><ul>${l.always[1].map(([sign, t]) => `<li>${icon(sign)}<span>${t}</span></li>`).join('')}</ul></div>
    </div>
    <ul class="ld-cards ld-cards--${l.id}" data-reveal>${plansOf(l.plans).map((p, i) => card(r, l, p, i)).join('')}</ul>
  </div>
</section>`;

/** One large picture and the names beside it. The name under the pointer brings its picture (assets/js/landing.js). On a phone every name has its own picture. */
const REAL_SITES = ['ils', 'arcane', 'uhud', 'kangen', 'creaiva', 'fph'], REAL_LOGOS = ['bakepoint', 'salam', 'almasar', 'artistic-imagery', 'habit-mahshi', 'dsps'];
const proof = (r, l) => {
  if (!l.proof) return '';
  if (l.id === 'platform') return platformProof(r);
  const row = (picture, name, what) => `<span class="ld-show__pic">${picture}</span><span class="ld-show__text"><b>${esc(name)}</b> <span>${esc(what)}</span></span>`;
  const rows = l.id === 'site'
    ? REAL_SITES.map(k => CLIENT_SITES.find(c => c.shot === k)).map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${row(`<img src="${r}assets/img/sites/${c.shot}-sm.webp" srcset="${r}assets/img/sites/${c.shot}-sm.webp 640w, ${r}assets/img/sites/${c.shot}.webp 1372w" sizes="(max-width: 860px) 92vw, 860px" alt="${esc(`Website for ${c.name}`)}" width="1372" height="857" loading="lazy" decoding="async">`, c.name, c.tags[0])}${icon('arrowUpRight')}</a>`)
    : l.id === 'screen' ? INTERACTIVE_PROJECTS.map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${row(pic(r, `landing/${REAL_SCREENS[c.name]}.webp`, 1280, 800, { alt: `Interactive screen for ${c.name}` }), c.name, c.label)}${icon('arrowUpRight')}</a>`)
    : REAL_LOGOS.map(k => LOGO_DECKS.find(c => c.slug === k)).map(c => `<button type="button">${row(pic(r, `logo-branding/${c.slug}.webp`, 1280, 800, { alt: `Logo for ${c.short || c.name}` }), c.short || c.name, c.sector)}</button>`);
  return `<section class="ld-proof ld-proof--${l.id}" aria-labelledby="ld-proof-title">
  <div class="ld-wrap"><div class="ld-show" data-reveal data-ld-show>
    <header class="ld-head"><h2 id="ld-proof-title">${l.proof[0]}</h2><p>${l.proof[1]}</p></header>
    <ul>${rows.map((t, i) => `<li${i ? '' : ' class="is-on"'}>${t}</li>`).join('')}</ul>
  </div></div>
</section>`;
};

const steps = l => `<section class="ld-steps" aria-labelledby="ld-steps-title">
  <div class="ld-wrap">
    <header class="ld-head" data-reveal><h2 id="ld-steps-title">Three steps.</h2></header>
    <ol data-reveal-group>${l.steps.map(([t, d], i) => `<li data-reveal><b aria-hidden="true">${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>`;

const questions = l => `<section class="ld-faq" aria-labelledby="ld-faq-title">
  <div class="ld-wrap ld-faq__grid">
    <header class="ld-head" data-reveal><h2 id="ld-faq-title">Good to know.</h2><p><span>Something else?</span> <a href="https://wa.me/971561643886" target="_blank" rel="noopener noreferrer" data-ld-wa>Ask on WhatsApp</a></p></header>
    <div class="ld-faq__list" data-reveal>${l.faqs.map(([q, a], i) => `<details name="ld-faq"${i ? '' : ' open'}><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>`;

const last = (r, l) => `<section class="ld-last ld-last--${l.id}" aria-labelledby="ld-last-title">
  ${l.quote ? `<img src="${r}assets/img/editorial/platform-network.webp" alt="" width="1600" height="900" loading="lazy" decoding="async">` : (n => `<img src="${r}assets/img/landing/${n}.webp" srcset="${r}assets/img/landing/${n}-sm.webp 960w, ${r}assets/img/landing/${n}.webp 1600w" sizes="100vw" alt="" width="1600" height="900" loading="lazy" decoding="async">`)(l.last)}
  <div class="ld-wrap" data-reveal>
    <h2 id="ld-last-title"><span>${l.before}</span> ${NAME}</h2>
    ${l.quote ? '<p class="lp-last-quote">A proposal tailored to your business.</p>' : `<p class="ld-last__from"><span>From</span> <i>AED</i> <b>${money(plansOf(l.plans)[0].aed)}</b></p>`}
    <a class="ld-btn ld-btn--light" href="#start" data-ld-go><span>${l.act}</span>${icon('arrowUp')}</a>
  </div>
</section>`;

export const landings = [...PAGES.map(l => ({
  path: l.path, title: l.panel, crumb: l.panel, description: l.faqs[0][1], nav: '',
  landing: { id: l.id, name: l.panel, before: l.before, act: l.act, service: l.service, source: `Landing page: ${l.panel}`, plans: plansOf(l.plans).map(p => ({ name: [p.name, p.size].filter(Boolean).join(', '), ...(l.quote ? {} : { aed: p.aed }) })), quote: l.quote === true, from: l.quote ? null : money(plansOf(l.plans)[0].aed), countries: MARKETS.map(m => m.name) },
  faqs: l.faqs, card: l.card, bodyClass: `page-land page-land--${l.id}`, styles: ['landing.css', ...(l.styles || [])], scripts: ['landing.js', ...(l.scripts || [])], ...(l.talk ? { talk: [l.talk.film], films: [talkFilmEntry(l.talk.film)] } : {}),
  body: r => `${hero(r, l)}${l.talk ? `\n${talkFilm(r, l.talk.film, { ...l.talk, act: l.act })}` : ''}
${packages(r, l)}
${proof(r, l)}
${steps(l)}
${questions(l)}
${last(r, l)}`
})), ...campaigns];
export const LANDING_WA = WA_SIGN;
