import { icon } from '../helpers.mjs';

/* The first screen of the landing page for interactive screens: a kiosk in a lobby, and its glass really answers.
   The photo is assets/img/landing/kiosk.webp (kiosk-tall.webp on a phone, the same photo with more ceiling). The app on the glass is
   drawn as a flat sheet of 300 × 600 and laid on the four corners of the glass by assets/js/landing-screen.js.
   Four example places, three buttons each. A button opens a page: a picture with something to do, a way on a map, or a list of times. */
export const PLACES_ON_GLASS = [
  { id: 'hotel', label: 'Hotel lobby', word: 'your hotel', brand: 'Your hotel', cover: 'home-1', ask: 'Welcome. What can we show you?', keys: [
    { name: 'Rooms', pic: 'home-3', title: 'Garden room', line: 'For two guests, with breakfast', act: 'Ask the front desk', done: 'Somebody is on the way.' },
    { name: 'Dinner', pic: 'table-2', title: 'Dinner tonight', line: 'The kitchen is open until eleven', act: 'Book a table', done: 'Your table is waiting.' },
    { name: 'Find your way', sign: 'pin', map: true, title: 'To the pool', line: 'Two minutes on foot' }
  ] },
  { id: 'food', label: 'Restaurant', word: 'your restaurant', brand: 'Your restaurant', cover: 'table-1', ask: 'Hungry? Touch a dish.', keys: [
    { name: 'Pancakes', pic: 'table-1', title: 'Pancakes', line: 'With fresh strawberries', act: 'Add to my order', done: 'Added to your order.' },
    { name: 'Spicy wings', pic: 'table-2', title: 'Spicy wings', line: 'With lemon, for two', act: 'Add to my order', done: 'Added to your order.' },
    { name: 'Tabbouleh', pic: 'table-3', title: 'Tabbouleh', line: 'Parsley, tomato and lemon', act: 'Add to my order', done: 'Added to your order.' }
  ] },
  { id: 'homes', label: 'Showroom', word: 'your showroom', brand: 'Your showroom', cover: 'home-2', ask: 'Find a place to come home to.', keys: [
    { name: 'Villa with a pool', pic: 'home-1', title: 'Villa with a pool', line: 'Four bedrooms and a garden', act: 'Book a viewing', done: 'We call you today.' },
    { name: 'Tower apartments', pic: 'home-2', title: 'Tower apartments', line: 'One to three bedrooms', act: 'Book a viewing', done: 'We call you today.' },
    { name: 'Private residence', pic: 'home-3', title: 'Private residence', line: 'One home on every floor', act: 'Book a viewing', done: 'We call you today.' }
  ] },
  { id: 'event', label: 'Event', word: 'your event', brand: 'Your event', cover: 'trip-1', ask: 'Good to see you here.', keys: [
    { name: 'Programme', sign: 'clock', title: 'Today', list: [['10:00', 'Opening'], ['11:30', 'Talk on the main stage'], ['13:00', 'Lunch in the garden'], ['14:30', 'Workshops']] },
    { name: 'Hall map', sign: 'pin', map: true, title: 'To the main stage', line: 'One minute on foot' },
    { name: 'Meet the team', pic: 'trip-2', title: 'Meet the team', line: 'We are at the stand by the door', act: 'Say hello', done: 'We are looking forward to it.' }
  ] }
];

const pic = (r, file, w, h, now) => now ? `<img src="${r}assets/img/landing/${file}.webp" alt="" width="${w}" height="${h}" decoding="async">` : `<img data-src="${r}assets/img/landing/${file}.webp" alt="" width="${w}" height="${h}" decoding="async">`;
/* The way through a building, seen from above. The line draws itself when the page opens. */
const MAP = `<svg class="lk-map" viewBox="0 0 300 300" fill="none" aria-hidden="true"><g class="lk-map__rooms"><path d="m40 214 60-34 60 34-60 34zM118 170l60-34 60 34-60 34zM40 126l60-34 60 34-60 34zM182 96l50-28 50 28-50 28zM204 224l50-28 50 28-50 28z"/></g><path class="lk-map__way" d="M100 214V176l78-44V96" pathLength="1"/><circle class="lk-map__goal" cx="178" cy="92" r="11"/><path class="lk-map__pin" d="M100 220c-12-14-17-21-17-29a17 17 0 0 1 34 0c0 8-5 15-17 29z"/><circle cx="100" cy="190" r="6" class="lk-map__eye"/></svg>`;

const page = (r, k, n, now) => `<div class="lk-page${k.map ? ' lk-page--map' : k.list ? ' lk-page--list' : ''}" data-lk-page="${n}">
          <button type="button" class="lk-back" data-lk-back aria-label="Back">${icon('arrowRight')}</button>
          ${k.map ? MAP : k.list ? '' : pic(r, k.pic, 440, 308, now)}
          <div class="lk-page__text"><p class="lk-h">${k.title}</p>${k.line ? `<p>${k.line}</p>` : ''}${k.list ? `<ol>${k.list.map(([t, what]) => `<li><b dir="ltr">${t}</b><span>${what}</span></li>`).join('')}</ol>` : ''}
          ${k.act ? `<button type="button" class="lk-act" data-lk-act><span>${k.act}</span><b>${icon('check')}<span>${k.done}</span></b></button>` : ''}</div>
        </div>`;
const app = (r, p, i) => `<div class="lk-app lk-app--${p.id}${i ? '' : ' is-on'}" data-ld-scene data-lk-app>
        <div class="lk-home">
          <div class="lk-cover">${pic(r, p.cover, 440, 308, !i)}</div>
          <p class="lk-brand"><i data-ld-initial data-no-translate>${p.brand.split(' ')[1][0].toUpperCase()}</i><b data-ld-fitbox><span data-ld-brand data-ld-fit data-no-translate dir="auto">${p.brand}</span></b></p>
          <p class="lk-h">${p.ask}</p>
          <div class="lk-keys">${p.keys.map((k, n) => `<button type="button" data-lk-open="${n}">${k.pic ? pic(r, k.pic, 440, 308, !i) : `<em>${icon(k.sign)}</em>`}<span>${k.name}</span>${icon('arrowRight')}</button>`).join('')}</div>
        </div>
        ${p.keys.map((k, n) => page(r, k, n, !i)).join('\n        ')}
      </div>`;

export const kiosk = r => `<div class="lk">
    <div class="lk-photo" data-lk-photo>
      <picture><source media="(max-width: 860px)" srcset="${r}assets/img/landing/kiosk-tall.webp" width="900" height="1290"><img src="${r}assets/img/landing/kiosk.webp" srcset="${r}assets/img/landing/kiosk-sm.webp 1285w, ${r}assets/img/landing/kiosk.webp 2570w" sizes="max(1510px, 141vw)" alt="" width="2570" height="1055" decoding="async" fetchpriority="high"></picture>
      <div class="lk-glass" data-lk-glass role="group" aria-label="Example of a touch screen">
      ${PLACES_ON_GLASS.map((p, i) => app(r, p, i)).join('\n      ')}
      <i class="lk-finger" data-lk-finger aria-hidden="true"></i>
      <i class="lk-shine" aria-hidden="true"></i>
      </div>
    </div>
  </div>`;

/* Real pages of two touch screens we made (ILS Summit, ITSEC and SecureVisa Group), photographed from the running projects. */
export const SCREEN_PAGES = Array.from({ length: 30 }, (_, i) => `landing/ix-${String(i + 1).padStart(2, '0')}`);
export const REAL_SCREENS = { 'ILS Summit': 'real-ils', 'HFGC Expo 2026': 'real-hfgc', 'ITSEC & SVG': 'real-command' };
