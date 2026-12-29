import { PHOTOGRAPHY } from '../../photography.mjs';
import { ask, brand, calls, choice, esc, FACTS, field, icon, nameBox, page, picks, questions, scopeChoice, scopes, WHO, words } from './parts.mjs';

/* Food photography. A round table turns with dishes from our portfolio, and the menu in the middle carries the name of the restaurant.
   Every category uses only pictures we have. Dar Albahja is one project and stays on its own, here and in the gallery. */
const [FOOD, DRINKS] = PHOTOGRAPHY, DAR = FOOD.projects[0];
const TABLES = [
  ['Arabic cuisine', [['d3', 'Vegetables and chickpeas'], ['d35', 'Vegetables in terracotta'], ['d12', 'Carrots and vegetables'], ['d14', 'Eggs and fresh herbs'], ['d1', 'Almonds and flowers'], ['d10', 'Potatoes and ginger'], ['d16', 'Citrus and herbs'], ['d13', 'The patterned bowl']]],
  ['Restaurant dishes', [['f1', 'Crispy chicken sandwich'], ['f7', 'Fried chicken, two sauces'], ['f4', 'Burger with mushrooms'], ['f18', 'Glazed fried prawns'], ['f2', 'Crispy bites'], ['f16', 'Red glaze, spring onion'], ['f13', 'Chicken, melted cheese'], ['f3', 'Prawn in creamy sauce']]],
  ['Beverages', [['b1', 'Passion fruit and mint'], ['b2', 'Strawberry and lime'], ['b5', 'Citrus, ice and berries']]],
  ['Desserts', [['f14', 'Pancakes, strawberries'], ['b6', 'Strawberry yoghurt cup'], ['b8', 'Chia pudding']]],
  ['Food packaging', [['b4', 'Four cans in a row'], ['b9', 'Pink can, orange wedges'], ['b3', 'Cans on a pale table'], ['b7', 'Green can, lime wedge']]]
];
const l = {
  id: 'food', font: 'fraunces-latin-wght-normal', path: 'food-photography.html', panel: 'Food Photography', what: 'Food photography', service: 'Restaurant and food photography', act: 'Request My Food Photography Quote', ask: 'I would like food photography',
  headline: 'Make them hungry before they arrive.', formTitle: 'Your food photos', card: 'assets/img/campaign/food/dar-03.webp', scripts: ['campaign-food.js'],
  choice: { brief: 'Photos of', label: 'What should we photograph?', list: TABLES.map(t => t[0]) },
  scopes: [
    { name: 'Menu photography', short: 'Photos', text: 'One clear, consistent picture for every dish you choose.', gives: ['Styling and light planned per dish', 'Editing and colour', 'Sizes for print, web and delivery apps'] },
    { name: 'Photography and menu design', short: 'Photos and menu', text: 'The pictures and the menu made together, so the page and the plate fit.', gives: ['Everything in menu photography', 'Printed and digital menu design', 'English and Arabic layout'] },
    { name: 'Restaurant campaign', short: 'Campaign', text: 'Pictures and short videos for an opening, a season or a new dish.', gives: ['A look for the whole campaign', 'Posts, stories and ads', 'Pictures for your website'] }
  ],
  faqs: [
    ['Can you photograph at our restaurant?', 'Tell us the city and the date you have in mind. We check first if a shoot on site is possible there, and we say so clearly before you plan anything.'],
    ['What if you cannot come to us?', 'You send photos of your dishes and we edit them, or we create AI-assisted pictures based on your real dishes. We always tell you which method was used.'],
    ['Do AI-assisted pictures show our real food?', 'They are built from photos of your dishes and you approve each one. Portion, ingredients and plate have to match what your guests receive.'],
    ['Can you design the menu too?', 'Yes. We design printed and digital menus in English and Arabic, together with the pictures or later.'],
    ['Which sizes do we get?', 'Files for print, website, social media and delivery apps. Tell us which apps you use, so the pictures fit their format.'],
    ['How much does food photography cost?', 'It depends on the number of dishes, the place and whether you need a menu. You get a written quote before any work starts.']
  ]
};
const dish = (r, [id, name], i, n, on) => `<button type="button" class="cm-dish" data-cm-dish style="--i:${i}" aria-label="${esc(name)}"${on ? '' : ' tabindex="-1"'}><img ${on ? 'src' : 'data-src'}="${r}assets/img/campaign/food/dish-${id}-sm.webp" ${on ? 'srcset' : 'data-srcset'}="${r}assets/img/campaign/food/dish-${id}-sm.webp 220w, ${r}assets/img/campaign/food/dish-${id}.webp 440w" sizes="(max-width: 860px) 27vw, 210px" alt="" width="440" height="440" decoding="async"></button>`;
const table = r => `<div class="cm-table" data-cm-table>${TABLES.map(([, list], k) => `<div class="cm-ring${k ? '' : ' is-on'}" data-ld-scene style="--n:${list.length}">${list.map((d, i) => dish(r, d, i, list.length, !k)).join('')}</div>`).join('')}
    <div class="cm-card"><div data-ld-fitbox>${brand('Your Restaurant')}</div>${TABLES.map(([, list], k) => `<ul${k ? ' hidden' : ''} data-cm-list>${list.map(([, name], i) => `<li${i ? '' : ' class="is-on"'}>${name}</li>`).join('')}</ul>`).join('')}</div></div>`;
const hero = r => `<section class="ld-hero cp-hero cm-hero" data-ld-hero aria-labelledby="ld-title">
  ${table(r)}
  <div class="cp-hero__in">
    <div class="cp-hero__say">${words(l.headline, 'Professional photos for menus, delivery apps, social media and advertising, for restaurants, cafés, hotels and food brands.')}
    ${calls(l.act)}</div>
    <div class="cm-desk">
      ${nameBox('Name of your restaurant', 'Your Restaurant')}
      ${picks('What we photograph', TABLES.map(([label]) => ({ label })))}
      <div class="cm-turn"><button type="button" data-cm-turn="-1" aria-label="Previous dish">${icon('arrowRight')}</button><button type="button" data-cm-turn="1" aria-label="Next dish">${icon('arrowRight')}</button></div>
    </div>
  </div>
</section>`;

const MENU = [
  ['For the menu', [['Restaurant menu photography', 'Every dish in the same light and from the same angle.'], ['Food styling', 'Steam, sauce, herbs and the right plate.'], ['Menu design integration', 'Pictures and menu made for each other.']]],
  ['For your guests online', [['Delivery app imagery', 'Clean pictures that stay readable very small.'], ['Social media food content', 'Upright pictures and short videos for your week.'], ['Commercial food photography', 'Packaging, drinks and products for shops and catalogues.'], ['Restaurant ad campaigns', 'One look for an opening, a season or a new dish.']]]
];
const menu = () => `<section class="cm-menu" aria-labelledby="cm-menu-title"><div class="ld-wrap"><div class="cm-sheet" data-reveal><header><p data-ld-fitbox>${brand('Your Restaurant')}</p><h2 id="cm-menu-title">What we serve.</h2></header>${MENU.map(([t, list]) => `<div><h3>${t}</h3><dl>${list.map(([n, d]) => `<div><dt>${n}</dt><dd>${d}</dd></div>`).join('')}</dl></div>`).join('')}</div></div></section>`;

/* The galleries. The first eight stand on the page, the rest come with the button. A click opens the large picture. */
const shot = (r, x, small, full, i, n, w, h) => `<li${i < 8 ? '' : ' hidden'}><button type="button" data-cm-open="${full}" data-w="${x.width}" data-h="${x.height}"><img ${i < 8 ? 'src' : 'data-src'}="${r}assets/img/campaign/food/${small}.webp" alt="${esc(x.alt)}" width="${w}" height="${h}" decoding="async" loading="lazy"></button></li>`;
const gallery = (list, label) => `<div class="cm-gallery" data-cm-gallery aria-label="${esc(label)}" role="group"><ul>${list.join('')}</ul><button type="button" class="cp-chat cm-more" data-cm-more aria-expanded="false"><span data-cm-word>See More</span>${icon('chevronDown')}</button></div>`;
const FIRST = ['f1', 'b1', 'f16', 'f7', 'f10', 'f14', 'f18', 'b9'], DAR_FIRST = [3, 35, 18, 12, 1, 23, 14, 29];
const all = [...FOOD.photos.map(p => ({ ...p, id: `f${p.number}`, at: 'food' })), ...DRINKS.photos.map(p => ({ ...p, id: `b${p.number}`, at: 'beverages' }))], rank = (a, b, f) => ((f(a) + 1) || 99) - ((f(b) + 1) || 99);
const work = r => { const list = [...all].sort((a, b) => rank(a, b, x => FIRST.indexOf(x.id))); return `<section class="cm-work" aria-labelledby="cm-work-title"><div class="ld-wrap"><header class="cp-head"><h2 id="cm-work-title">Food and drinks from our portfolio.</h2><p>Photos made for restaurants, cafés and brands. Open one to see it large.</p></header>${gallery(list.map((x, i) => shot(r, x, x.id, `${r}assets/img/photography/${x.at}/${x.file}`, i, list.length, 480, 480)), 'Food and drinks from our portfolio.')}</div></section>`; };
const dar = r => { const list = [...DAR.photos].sort((a, b) => rank(a, b, x => DAR_FIRST.indexOf(x.number))); return `<section class="cm-dar" aria-labelledby="cm-dar-title"><div class="ld-wrap"><header class="cm-dar__top"><h2 id="cm-dar-title" data-no-translate>Dar Albahja</h2><div><p>One Arabic menu, 47 pictures, one visual direction. The same dark table, the same light and the same brass and ceramic around every dish.</p><p>Arabic menu imagery, styled for Dar Albahja.</p></div></header>${gallery(list.map((x, i) => shot(r, x, `dar-${String(x.number).padStart(2, '0')}`, `${r}assets/img/photography/food/${x.file.replace(/^.*dar-albahja\//, 'dar-albahja/')}`, i, list.length, 480, 600)), 'Dar Albahja, Arabic menu')}</div></section>`; };

const WAYS = [['On site', 'We photograph your food at your place. This depends on the city and the date, so ask us first.', 'Real photography'], ['From your photos', 'You photograph with a phone and our guide. We correct light, colour and background.', 'Editing at a distance'], ['With AI support', 'We build new scenes around photos of your real dishes. You approve every picture.', 'AI-assisted pictures']];
const ways = () => `<section class="cm-ways" aria-labelledby="cm-ways-title"><div class="ld-wrap"><h2 id="cm-ways-title" data-reveal>Three ways to the picture. We always tell you which one it is.</h2><ol data-reveal>${WAYS.map(([t, d, k]) => `<li><p>${k}</p><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>`;
const STEPS = [['Your dishes', 'Send the menu and the list of dishes. We agree on style, plates and background.'], ['One test picture', 'You see one finished dish first. We go on when it looks right.'], ['The series', 'All dishes in the same light, ready for you to review.'], ['Every size', 'Files for print, web, social media and delivery apps.']];
const process = () => `<section class="cm-steps" aria-labelledby="cm-steps-title"><div class="ld-wrap"><h2 id="cm-steps-title" data-reveal>How it works.</h2><ol data-reveal>${STEPS.map(([t, d], i) => `<li><b aria-hidden="true">${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>`;

l.body = r => [hero(r), menu(), work(r), dar(r), ways(), process(), scopes(l, ['Choose what you need.', 'We count the dishes with you and write one clear quote.']), questions(l),
  ask(r, l, { title: 'What is on the menu?', text: 'Tell us about the restaurant and the dishes. You get a written quote for your menu.', facts: [FACTS[0], ['image', 'One test picture before the series'], FACTS[1], FACTS[2]], fields: [
    scopeChoice(l), choice(l), WHO.company('Restaurant name'), field({ id: 'place', label: 'City and country', brief: 'Location', max: 100 }), WHO.name, WHO.phone, WHO.email(),
    field({ id: 'count', label: 'Number of dishes', brief: 'Number of dishes', type: 'select', list: ['Up to 10 dishes', '11 to 25 dishes', '26 to 50 dishes', 'More than 50 dishes', 'Not sure yet'] }),
    field({ id: 'use', label: 'Where will you use the photos?', brief: 'Used for', type: 'ticks', list: ['Printed menu', 'Digital menu', 'Delivery apps', 'Social media', 'Website', 'Ads'] }),
    field({ id: 'menu', label: 'Do you need a menu design?', brief: 'Menu design', type: 'radios', list: ['No, only photos', 'Yes, a new menu', 'Yes, update our menu'] }),
    field({ id: 'date', label: 'Preferred date (optional)', brief: 'Preferred date', max: 60 }), field({ id: 'way', label: 'How should we work?', brief: 'Way of working', type: 'select', list: ['On site, if possible', 'Edit our own photos', 'With AI support', 'Please advise us'] }),
    field({ id: 'message', name: 'message', label: 'About your food (optional)', type: 'area', max: 900 })
  ] }),
  `<dialog class="cm-light" data-cm-light aria-label="Large picture"><img alt="" data-cm-big><button type="button" class="cm-light__x" data-cm-close aria-label="Close">${icon('close')}</button><button type="button" class="cm-light__go" data-cm-step="-1" aria-label="Previous picture">${icon('arrowRight')}</button><button type="button" class="cm-light__go" data-cm-step="1" aria-label="Next picture">${icon('arrowRight')}</button><p data-cm-count dir="ltr" data-no-translate></p></dialog>`].join('\n');
export default page(l);
