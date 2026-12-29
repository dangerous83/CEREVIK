import { ask, brand, calls, choice, FACTS, field, head, icon, nameBox, page, pic, picks, questions, scopeChoice, scopes, WHO, words } from './parts.mjs';
import { onto } from './onto.mjs';

/* Luxury commercials. The visitor holds the light: where the pointer goes, the warm light goes, over an object that stands in the dark.
   Two pictures of the same scene (a in the first cold light, b in the warm one) and one from very near (m). */
const KINDS = [
  ['perfume', 'Premium perfume', 'The new fragrance', 560, 330], ['jewel', 'Fine jewelry', 'The new collection', 560, 200], ['motor', 'Luxury automotive', 'Made to be driven slowly', 560, 220], ['fashion', 'High-end fashion', 'The evening collection', 560, 240], ['hotel', 'Luxury hospitality', 'Your table is waiting', 560, 230]
];
const l = {
  id: 'luxury', font: 'instrument-serif-latin-400-normal', path: 'luxury-ai-commercials.html', panel: 'Luxury AI Commercials', what: 'Luxury commercial', service: 'Luxury AI commercial production', act: 'Create My Luxury Campaign', ask: 'I would like a luxury campaign',
  headline: 'Luxury deserves more than an ordinary advertisement.', formTitle: 'Your campaign', card: 'assets/img/campaign/lux-perfume-b.webp', scripts: ['campaign-luxury.js'],
  choice: { brief: 'Campaign for', label: 'What is the campaign for?', list: KINDS.map(k => k[1]) },
  scopes: [
    { name: 'Signature film', short: 'Film', text: 'One film with one idea, made with the patience the product deserves.', gives: ['Creative direction and storyboard', 'Music, sound and titles', 'Wide and upright versions'] },
    { name: 'Film and social campaign', short: 'Film and social', text: 'The film and a family of shorter pieces that share its light, its rhythm and its voice.', gives: ['Short cuts for Instagram and TikTok', 'Still pictures from the same scenes', 'Captions in English or Arabic'] },
    { name: 'Complete brand campaign', short: 'Brand campaign', text: 'A full visual world for a launch or a season, planned for every place your client meets you.', gives: ['Campaign idea and look book', 'Films, stills and screens in store', 'Several languages'] }
  ],
  faqs: [
    ['What is an AI commercial for a luxury brand?', 'A film where the scenes are created with AI tools and directed, selected and finished by our designers. It needs no location and no large crew, and the light, the material and the pace are chosen shot by shot.'],
    ['Will the product look exactly like ours?', 'That is the most important part. We work from your product photos, check shape, label and colour in every scene, and you approve the pictures before the film is finished.'],
    ['Can the project stay confidential?', 'Yes. Tell us in the form if you want a confidentiality agreement first. Send the details only after it is agreed.'],
    ['Which languages are possible?', 'We make voice-over and titles in English and Arabic. For other languages, ask us and we will tell you what is possible.'],
    ['How much does a luxury commercial cost?', 'It depends on the idea, the length and the number of versions. You get a written quote before any work starts.'],
    ['Are the brands on this page real?', 'No. The objects are our own 3D concepts and the name is the one you write. They are not work for a luxury house.']
  ]
};
const LAST = { perfume: 1, jewel: 1, motor: 1, fashion: 1, hotel: 0 };
const scene = (r, [id, name, line, w, h], i) => `<div class="cl-scene${i ? '' : ' is-on'}" data-ld-scene data-line="${line}">
    <div class="cl-set">${pic(r, `campaign/lux-${id}-a.webp`, 1600, 900, { sm: true, now: !i, later: !!i, alt: `${name}, 3D concept` })}<div class="cl-lit">${pic(r, `campaign/lux-${id}-b.webp`, 1600, 900, { sm: true, later: true })}</div><div class="cl-sheet" data-cp-sheet><div class="cl-label cl-label--${id}" style="${onto(id, w, h)}" data-ld-fitbox>${brand('Your Brand')}</div></div></div>
    ${LAST[id] ? `<div class="cl-near">${pic(r, `campaign/lux-${id}-m.webp`, 1600, 900, { sm: true, later: true })}</div>` : ''}</div>`;
const hero = r => `<section class="ld-hero cp-hero cl-hero" data-ld-hero aria-labelledby="ld-title">
  <div class="cl-stage" data-cl-stage>${KINDS.map((k, i) => scene(r, k, i)).join('')}</div>
  <div class="cl-frame" aria-hidden="true"><div data-ld-fitbox>${brand('Your Brand')}</div><p data-cp-say="line">${KINDS[0][2]}</p></div>
  <div class="cp-hero__in">
    <div class="cp-hero__say">${words(l.headline, 'We create AI commercials for perfume, jewelry, cars, fashion and hotels, with the patience, the light and the detail your clients expect.')}
    ${calls(l.act)}</div>
    <div class="cl-desk">
      ${nameBox('Your brand', 'Your Brand')}
      ${picks('Kind of campaign', KINDS.map(([, label, line]) => ({ label, say: { line } })))}
      <button type="button" class="cl-look" data-cl-look aria-pressed="false">${icon('eye')}<span data-cl-word>Look closer</span></button>
    </div>
  </div>
  <p class="cp-concept"><span class="cl-hint">Move the light.</span> <span>3D concept</span></p>
</section>`;

const MAKE = [
  ['motor-b', 'Premium brand campaigns', 'One idea, carried by film, stills and words.'], ['jewel-m', 'Cinematic product storytelling', 'Material, craft and touch, seen from very near.'], ['perfume-b', 'Luxury product visualization', 'Scenes no studio could build, with your product at the centre.'], ['fashion-b', 'High-end social ads', 'Upright films that stay quiet while everything else shouts.'], ['hotel-b', 'Voice-over in several languages', 'A calm voice in English or Arabic, chosen for your brand.']
];
const make = r => `<section class="cl-make" aria-labelledby="cl-make-title"><div class="ld-wrap cl-make__in">
  <div><h2 id="cl-make-title" data-reveal>What we make.</h2><ol data-cl-list>${MAKE.map(([, t, d], i) => `<li${i ? '' : ' class="is-on"'}><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div>
  <figure data-cl-show aria-hidden="true">${MAKE.map(([img], i) => pic(r, `campaign/lux-${img}.webp`, 1600, 900, { sm: true, sizes: '(max-width: 860px) 100vw, 46vw', cls: i ? '' : 'is-on' })).join('')}</figure>
</div></section>`;

const BOARD = [['a', 'Darkness', 'The film begins with almost nothing. One edge, one reflection.'], ['m', 'The detail', 'The camera comes near. Facets, metal, glass.'], ['b', 'The light', 'Warm light arrives and the object is there.'], ['', 'The name', 'Silence, then the brand. Nothing else on the screen.']];
const board = r => `<section class="cl-board" aria-labelledby="cl-board-title"><div class="ld-wrap">${head('cl-board-title', 'You see the film before it is made.', 'Creative direction and storyboard come first. Every scene is agreed as a picture, then it moves.')}</div>
  <ol data-reveal>${BOARD.map(([k, t, d], i) => `<li><div class="cl-shot${k ? '' : ' cl-shot--name'}"${k ? '' : ' data-ld-fitbox'}>${k ? pic(r, `campaign/lux-perfume-${k}.webp`, 1600, 900, { sm: true, sizes: '(max-width: 860px) 80vw, 25vw' }) : brand('Your Brand')}</div><h3><b aria-hidden="true">${i + 1}</b> ${t}</h3><p>${d}</p></li>`).join('')}</ol></section>`;

const GIVES = [['Campaign film', '16:9 for website, cinema screens and presentations'], ['Upright film', '9:16 for Reels, TikTok and Stories'], ['Feed versions', '1:1 and 4:5'], ['Still pictures', 'From the same scenes, for print and web'], ['Language versions', 'Voice-over, titles and subtitles'], ['Screens in store', 'Quiet loops without sound']];
const STEPS = [['The brand', 'We study your product, your past campaigns and the people you speak to.'], ['The idea', 'One idea with a look, a rhythm and a storyboard.'], ['The scenes', 'We create the scenes and check the product in each of them.'], ['The finish', 'Colour, sound, voice and titles. Then every format you need.']];
const gives = () => `<section class="cl-gives" aria-labelledby="cl-gives-title"><div class="ld-wrap cl-gives__in">
  <div data-reveal><h2 id="cl-gives-title">Delivered for every place your client looks.</h2><dl>${GIVES.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div>
  <div data-reveal><h2>How we work.</h2><ol>${STEPS.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div>
</div></section>`;
const secret = r => `<section class="cl-secret" aria-labelledby="cl-secret-title">${pic(r, 'campaign/lux-jewel-a.webp', 1600, 900, { sm: true })}<div class="ld-wrap" data-reveal>${icon('lock')}<h2 id="cl-secret-title">Not public yet? It stays that way.</h2><p>Tell us only the category first. If you want a confidentiality agreement, we agree on it before you share the product, the name or the date.</p></div></section>`;

l.body = r => [hero(r), make(r), board(r), gives(), secret(r), scopes(l, ['Choose the size of the campaign.', 'Every campaign gets its own written quote.']), questions(l),
  ask(r, l, { title: 'Tell us about the brand.', text: 'A few lines are enough. We answer with questions, ideas and a written quote.', facts: [FACTS[0], FACTS[1], ['lock', 'Confidentiality agreement on request'], FACTS[2]], fields: [
    scopeChoice(l), choice(l), WHO.company('Brand or company'), WHO.name, WHO.email(), WHO.phone,
    field({ id: 'where', label: 'Where will it be shown?', brief: 'Shown on', type: 'ticks', list: ['Instagram and TikTok', 'YouTube', 'Website', 'Screens in store', 'Events', 'Cinema or TV'] }),
    field({ id: 'langs', label: 'Languages', brief: 'Languages', type: 'ticks', list: ['English', 'Arabic', 'Another language'] }),
    field({ id: 'date', label: 'Launch date (optional)', brief: 'Launch date', max: 60 }), field({ id: 'nda', label: 'Confidentiality', brief: 'Confidentiality', type: 'select', list: ['No agreement needed', 'Agreement before I share details'] }),
    field({ id: 'message', name: 'message', label: 'About the campaign (optional)', type: 'area', max: 900 })
  ] })].join('\n');
export default page(l);
