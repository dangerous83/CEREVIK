import { ask, brand, calls, choice, FACTS, field, head, icon, nameBox, page, pic, picks, questions, scopeChoice, scopes, WHO, words } from './parts.mjs';
import { onto } from './onto.mjs';

/* AI product advertising. One bottle photographed the plain way and the same bottle in five worlds. The visitor pulls the line between
   the two, puts a name on the label and looks at the picture in the shape of every channel. */
const WORLDS = [['studio', 'Clean studio'], ['dark', 'Cinematic dark'], ['nature', 'Natural environment'], ['home', 'Premium lifestyle'], ['tech', 'Futuristic technology']];
const SHAPES = [['16:9', 'Website and YouTube'], ['9:16', 'Reels, TikTok, Stories'], ['4:5', 'Instagram feed'], ['1:1', 'Shops and marketplaces']];
const l = {
  id: 'product', path: 'ai-product-advertising.html', panel: 'AI Product Advertising', what: 'Product campaign', service: 'AI product advertising', act: 'Create My Product Campaign', ask: 'I would like a product campaign',
  headline: 'One product. A world of creative possibilities.', formTitle: 'Your product campaign', card: 'assets/img/campaign/product-nature.webp', scripts: ['campaign-product.js'],
  choice: { brief: 'Style', label: 'Which world fits your product?', list: WORLDS.map(w => w[1]) },
  scopes: [
    { name: 'Product pictures', short: 'Pictures', text: 'New scenes for your product, made from the photos you already have.', gives: ['Clean shop pictures and campaign scenes', 'Every size your channels need', 'Label and shape checked in each picture'] },
    { name: 'Pictures and product film', short: 'Pictures and film', text: 'The same look in motion: a short film with the product as the hero.', gives: ['Product animation or commercial', 'Upright and wide versions', 'Music, sound and titles'] },
    { name: 'Product launch campaign', short: 'Launch', text: 'Everything for the first weeks, planned as one campaign.', gives: ['Teaser, launch film and still pictures', 'Ads in several versions', 'English and Arabic text'] }
  ],
  faqs: [
    ['What is AI product advertising?', 'We take photos of your real product and create new scenes, pictures and films around it with AI tools. A designer directs and checks every result.'],
    ['Will my packaging stay exactly the same?', 'That is the rule we work by. We compare shape, proportions, colour and label text with your photos, and you approve each picture before you use it.'],
    ['Which photos do you need from me?', 'Three sharp photos are a good start: front, back and a three-quarter view. A phone is enough if the light is even. The flat label file helps too.'],
    ['Can I use the pictures on Amazon or Shopify?', 'We make pictures in the sizes shops ask for. Marketplaces have their own picture rules, so tell us where you sell and we prepare the files for it.'],
    ['Is the bottle on this page a real product?', 'No. It is our own 3D example, so you can try the idea with your name on it.'],
    ['How much does a product campaign cost?', 'It depends on the number of products, scenes and films. You get a written quote before any work starts.']
  ]
};
/** The bottle with the name on its label. The box is always 16:9, the frame around it cuts the shape of the channel. */
const bottle = (r, img, sizes) => `<div class="cd-bottle">${pic(r, `campaign/product-${img}.webp`, 1600, 900, { sm: true, sizes })}<div data-cp-sheet aria-hidden="true"><div class="cd-label" style="${onto('product', 458, 266)}" data-ld-fitbox>${brand('Your Product')}</div></div></div>`;
const hero = r => `<section class="ld-hero cp-hero cd-hero" data-ld-hero aria-labelledby="ld-title">
  <div class="cd-stage" data-cd-stage>
    <div class="cd-set">${WORLDS.map(([id, name], i) => `<div class="cd-world${i ? '' : ' is-on'}" data-ld-scene>${pic(r, `campaign/product-${id}.webp`, 1600, 900, { sm: true, now: !i, later: !!i, sizes: '(max-width: 860px) 200vw, 132vw', alt: `Example product, ${name.toLowerCase()}, 3D concept` })}</div>`).join('')}
      <div class="cd-plain">${pic(r, 'campaign/product-plain.webp', 1600, 900, { sm: true, now: true, sizes: '(max-width: 860px) 200vw, 132vw' })}</div>
      <div data-cp-sheet><div class="cd-label" style="${onto('product', 458, 266)}" data-ld-fitbox>${brand('Your Product')}</div></div>
      <div class="cd-line" data-cd-line aria-hidden="true"><i>${icon('arrowRight')}${icon('arrowRight')}</i></div></div>
    <div class="cd-frame" data-cd-frame aria-hidden="true"></div>
    <p class="cd-tag cd-tag--before" aria-hidden="true">Ordinary photo</p><p class="cd-tag cd-tag--after" aria-hidden="true">Campaign picture</p>
  </div>
  <div class="cp-hero__in">
    <div class="cp-hero__say">${words(l.headline.replace('A world', 'A\u00a0world'), 'AI product photos and commercials for online shops, retail and new brands. Your real product, in every scene your campaign needs.')}
    ${calls(l.act)}</div>
    <div class="cd-desk">
      ${nameBox('Name of your product', 'Your Product')}
      ${picks('The world around your product', WORLDS.map(([, label]) => ({ label })))}
      <div class="cd-shape" role="group" aria-label="Shape of the picture">${SHAPES.map(([s, use], i) => `<button type="button" data-cd-shape="${s}" aria-pressed="${!i}" title="${use}"${i ? '' : ' class="is-on"'}><i style="aspect-ratio:${s.replace(':', '/')}"></i><span dir="ltr">${s}</span></button>`).join('')}</div>
    </div>
    <label class="sr-only" for="cd-range">Ordinary photo or campaign picture</label><input class="cd-range" id="cd-range" type="range" min="0" max="100" value="50" data-cd-range>
  </div>
</section>`;

const TILES = [['studio', '4 / 5', 'AI product photography', 'Clean light, exact colour, ready for the shop.', '4:5'], ['dark', '16 / 9', 'AI product commercials', 'A film where the product is the main character.', '16:9'], ['nature', '9 / 16', 'Social ads', 'Upright, quick and easy to understand without sound.', '9:16'], ['plain', '1 / 1', 'E-commerce visuals', 'One set of pictures for every product page.', '1:1'], ['tech', '16 / 9', 'Launch campaigns', 'Teaser, launch day and the weeks after.', '16:9'], ['home', '1 / 1', 'Product demo videos', 'How it opens, how it works, how it feels.', '1:1'], ['studio', '16 / 9', 'Product animation', 'Parts, layers and ingredients set in motion.', '16:9']];
const make = r => `<section class="cd-make" aria-labelledby="cd-make-title"><div class="ld-wrap">${head('cd-make-title', 'Every channel has its own shape. We fill them all.')}
  <ul>${TILES.map(([img, ratio, t, d, s], i) => `<li class="cd-tile cd-tile--${i + 1}" data-reveal><figure style="aspect-ratio:${ratio}">${bottle(r, img, '(max-width: 860px) 100vw, 60vw')}<b dir="ltr">${s}</b></figure><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul></div></section>`;

const same = r => `<section class="cd-same" aria-labelledby="cd-same-title"><div class="ld-wrap cd-same__in">
  <div class="cd-zoom" data-reveal>${bottle(r, 'studio', '160vw')}</div>
  <div data-reveal><h2 id="cd-same-title">Your packaging stays your packaging.</h2><p>AI likes to invent. We do not let it. Before a picture leaves our studio, a designer compares it with your real product.</p>
    <ul>${[['Shape and proportions', 'The bottle, the box and the cap keep their real size.'], ['Label and text', 'Every word is placed from your own file, not guessed.'], ['Colour and material', 'Glass looks like glass, and your green stays your green.']].map(([t, d]) => `<li>${icon('check')}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul></div>
</div></section>`;
const film = r => `<section class="cd-film" aria-labelledby="cd-film-title"><div class="ld-wrap">${head('cd-film-title', 'A product film we made.', 'Press play to see it with sound.')}<button type="button" class="cd-play" data-reveal data-ld-film="/media/alcon-mobile.mp4" data-w="1280" data-h="720">${pic(r, 'films/alcon-mobile.webp', 1280, 720)}<span class="cd-play__go">${icon('play')}</span><span class="cd-play__cap"><b>Alcon Mobile</b><span>Product film</span></span></button></div></section>`;
const STEPS = [['Three photos', 'Front, back and a three-quarter view. A phone is enough.'], ['First scene', 'We build one world around your product and you say what to change.'], ['The set', 'All pictures and films in the same light and style.'], ['New seasons', 'Ramadan, summer, a sale: the product stays, the scene changes.']];
const way = () => `<section class="cd-way" aria-labelledby="cd-way-title"><div class="ld-wrap">${head('cd-way-title', 'Photograph once. Use it all year.')}<ol data-reveal>${STEPS.map(([t, d], i) => `<li><b aria-hidden="true">${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>`;

l.body = r => [hero(r), make(r), same(r), film(r), way(), scopes(l, ['Choose what you need first.', 'You can start with one product and add more later.']), questions(l),
  ask(r, l, { title: 'What are you selling?', text: 'Tell us about the product. You get an answer and a written quote.', facts: [FACTS[0], ['image', 'You approve every picture'], FACTS[1], FACTS[2]], fields: [
    scopeChoice(l), choice(l), WHO.company('Product or brand'), field({ id: 'kind', label: 'What kind of product?', brief: 'Product type', type: 'select', list: ['Cosmetics and perfume', 'Food and drinks', 'Electronics', 'Fashion and accessories', 'Home and furniture', 'Health and care', 'Tools and industry', 'Another kind of product'] }), WHO.name, WHO.phone, WHO.email(),
    field({ id: 'count', label: 'Number of products', brief: 'Number of products', type: 'select', list: ['1 product', '2 to 5 products', '6 to 20 products', 'More than 20 products'] }),
    field({ id: 'sell', label: 'Where do you sell?', brief: 'Sold on', type: 'ticks', list: ['Amazon', 'Shopify', 'Own website', 'Shops and retail', 'Instagram and TikTok', 'Not launched yet'] }),
    field({ id: 'link', label: 'Link to the product (optional)', brief: 'Product link', type: 'url', max: 200, wide: true, attrs: 'inputmode="url" dir="ltr"' }),
    field({ id: 'message', name: 'message', label: 'About the campaign (optional)', type: 'area', max: 900 })
  ] }), '<section class="cp-honest cd-honest"><div class="ld-wrap"><p>The bottle and its scenes are 3D examples made by CEREVIK. They show the idea and are not work for a client.</p></div></section>'].join('\n');
export default page(l);
