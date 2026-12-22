/* Every piece of real work on the Work page, in one list. Nothing here is invented: the list is built from the films,
   websites, brand books, logo presentations, screens and photographs that the other pages already show.
   New work added to those lists appears here after `python3 tools/work-art.py` has made its small pictures. */
import { AI_PROJECTS } from './ai-projects.mjs';
import { PRIVATE_FILMS } from './private-film-data.mjs';
import { PHOTOGRAPHY } from './photography.mjs';
import { BRAND_BOOKS, BRAND_FILMS, CLIENT_SITES, INTERACTIVE_PROJECTS, LOGO_DECKS, SAMPLE_PROPOSAL } from './site.mjs';

const slug = text => text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const SCREENS = { 'ILS Summit': 'ils', 'HFGC Expo 2026': 'hfgc', 'ITSEC & SVG': 'command' };

/** "Client — film" and "Film — client" are both used in the source list. */
function film(p) {
  const [a, b = ''] = p.title.split(/ — | - /), byClient = a === 'SecureVisa', title = byClient ? b : a;
  // A film with a page of its own opens there; the others play in a window on the page.
  return { id: p.id || slug(byClient ? `${a} ${b}` : a), kind: 'film', title, what: 'AI film', who: p.who || (byClient ? a : b), cover: p.thumbnail, url: p.page || p.url, open: p.page ? 'page' : p.type, featured: p.featured };
}

const films = AI_PROJECTS.filter(p => !p.unavailable).map(film);
const nexo = PRIVATE_FILMS.map(f => ({ id: f.id, kind: 'film', title: f.title, what: 'AI short film', who: 'NEXO TV', cover: f.poster, open: 'private', film: f.id }));
const sites = CLIENT_SITES.filter(s => s.shot).map(s => ({ id: `site-${s.shot}`, kind: 'site', title: s.name, what: 'Website', who: s.tags[0], cover: `assets/img/sites/${s.shot}.webp`, url: s.url, open: 'link', domain: s.domain }));
const books = BRAND_BOOKS.map(b => ({ id: `brand-${b.slug}`, kind: 'brand', title: b.name, what: 'Brand book', who: b.sector, cover: `assets/img/brand-books/${b.slug}.webp`, open: 'book', book: b, label: 'Brand identity guidelines' }));
const decks = LOGO_DECKS.map(b => ({ id: `logo-${b.slug}`, kind: 'brand', title: b.name, what: 'Logo & identity', who: b.sector, cover: `assets/img/logo-branding/${b.slug}.webp`, open: 'book', book: b, label: 'Logo presentation' }));
const brandFilms = BRAND_FILMS.map((b, i) => ({ id: `${slug(b.name)}-${i + 1}`, kind: 'brand', title: b.name, what: 'Logo & 3D brand film', who: b.part, cover: b.cover, url: b.url, open: 'drive' }));
const screens = INTERACTIVE_PROJECTS.map(p => ({ id: `screen-${slug(p.name)}`, kind: 'screen', title: p.name, what: 'Interactive screen', who: p.label, cover: `assets/img/screens/${SCREENS[p.name]}.webp`, url: p.url, open: 'link' }));

const S = SAMPLE_PROPOSAL, SOCIAL = { kind: 'social', what: 'Social media post', url: 'services/social-media.html#sample-proposal', open: 'page' };
const posts = S.posts.map(([title], i) => ({ ...SOCIAL, id: `social-${S.slug}-${i + 1}`, title, who: 'Sample proposal', cover: `assets/books/${S.slug}/${String(i + 1).padStart(2, '0')}.webp`, alt: title }));
// Names that say what is in the picture (the file names do not always).
const SHOWN = {
  food: ['Crispy chicken sandwich', 'Crispy fried bites', 'Glazed prawn', 'Burger in the hand', 'Breaded cheese sticks', 'Golden onion rings', 'Fried chicken with two sauces', 'Spiced fillet with rice', 'Roast with vegetables', 'Tabbouleh with lemon', 'Steamed dumplings', 'Spinach wrap', 'Chicken with melted cheese', 'Pancakes with strawberries', 'Dumplings and vegetables', 'The sauce pour', 'Cheese fries with mushrooms', 'Prawns with lemon', 'Loaded fries', 'The balsamic pour', 'Prawn on a fork', 'Dumpling with red chilli'],
  beverages: ['Passion fruit drink', 'Strawberry drink', 'Colourful cans', 'Four cans', 'Cans with citrus and ice', 'Strawberry yoghurt cup', 'Green can with lime', 'Chia pudding cup', 'Pink can with orange'],
  products: ['Amber perfume bottle', 'Perfume with a gold cap', 'Black bottle with a bow', 'Perfume in the hands', 'Perfume oils on stones', 'Red perfume bottle', 'Oud in the smoke'],
  family: ['In safe arms', 'Fast asleep', 'A parent’s smile', 'Two parents, one baby', 'Asleep with a blue toy', 'A baby’s smile', 'Smiling together', 'The three of us'],
  weddings: ['Bride with flowers', 'Bride with a tiara', 'Bride in profile', 'I said yes', 'The long white gown', 'The happy couple', 'Veil and bouquet', 'Side by side']
}, TYPE = { food: 'Food photography', beverages: 'Beverage photography', products: 'Product photography', family: 'Family photography', weddings: 'Wedding photography' };
const photos = PHOTOGRAPHY.flatMap(g => g.photos.map((p, i) => ({ id: `photo-${g.slug}-${p.number}`, kind: 'photo', title: SHOWN[g.slug]?.[i] || g.title, what: TYPE[g.slug] || `${g.title} photography`, who: '', alt: p.alt, cover: `assets/img/photography/${g.slug}/${p.file}`, url: `services/photography.html#photos-${g.slug}`, open: 'page' })));

/** The order of the cards: the first petal, the second, the third. */
export const PIECES = [...films, ...nexo, ...sites, ...books, ...decks, ...brandFilms, ...screens, ...posts, ...photos];
export const PETAL = { film: 0, site: 1, brand: 1, screen: 1, social: 1, photo: 2 };
export const KINDS = [
  { id: 'film', name: 'Films', title: 'AI films', line: 'Reels, tributes, campaigns and short films. Press play on any of them.' },
  { id: 'site', name: 'Websites', title: 'Websites', line: 'Live today. Each one opens in a new tab.' },
  { id: 'brand', name: 'Brands', title: 'Brands and logos', line: 'Complete brand books and logo presentations. Page through them here.' },
  { id: 'screen', name: 'Screens', title: 'Interactive screens', line: 'Built for events and showrooms. Try them with your own hand.' },
  { id: 'social', name: 'Social', title: 'Social media', line: 'A sample proposal: one month of posts for one clinic.' },
  { id: 'photo', name: 'Photos', title: 'Photography', line: 'Food, drinks, products, families and weddings.' }
];
export const count = kind => PIECES.filter(p => p.kind === kind).length;
/** Photo collections for the written list: one line each instead of one per picture. */
export const COLLECTIONS = PHOTOGRAPHY.flatMap(g => [...(g.projects || []).map(p => ({ id: `photo-${p.slug}`, kind: 'photo', title: p.title, what: p.subtitle, who: `${p.photos.length} photographs`, alt: p.photos[0].alt, cover: `assets/img/photography/${g.slug}/${p.photos[0].file}`, url: `services/photography.html#${p.slug}`, open: 'page' })), { ...photos.find(p => p.id === `photo-${g.slug}-${g.photos[0].number}`), id: `photos-${g.slug}`, title: g.title, what: 'Photography', who: `${g.photos.length} photographs`, url: `services/photography.html#photos-${g.slug}` }]);

COLLECTIONS.push({ ...posts[0], id: `social-${S.slug}`, title: S.name, what: 'Social media proposal', who: `${S.posts.length} posts` });

/** Ten pieces for the row on the home page (tall pictures: assets/img/work/rail-<id>.webp). */
export const RAIL = ['uae-flag-day', 'site-malath-connect', 'screen-hfgc-expo-2026', 'site-uhud', 'brand-purely-freeze', 'photo-dar-albahja-arabic-menu', 'screen-ils-summit', 'mac-millan-trust-1', 'securevisa-vara-broker-dealer', 'logo-habit-mahshi'].map(id => [...PIECES, ...COLLECTIONS].find(p => p.id === id));
