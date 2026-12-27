/* The first screen of the landing page for motion design: four small films that play with the name from the form.
   Each film has a back (large shapes that fill the whole first screen) and a front (the words, above the headline).
   Without movement every film stands as it looks in its middle, so a phone that asks for calm still sees a finished picture.
   Movement: assets/css/landing-motion.css. The letters are cut in assets/js/landing-motion.js. */
export const MOTIONS = [
  { id: 'logo', label: 'Logo', word: 'your logo', brand: 'Your brand', sign: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3" fill="currentColor"/>' },
  { id: 'offer', label: 'Offer', word: 'your offer', brand: 'Your shop', sign: '<path d="M3 7h12M3 12h18M3 17h8" stroke-width="3.200"/>' },
  { id: 'event', label: 'Event', word: 'your event', brand: 'Your event', sign: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zM15 6v12" stroke-width="2"/>' },
  { id: 'idea', label: 'Explainer', word: 'your service', brand: 'Your service', sign: '<path d="M5 17C9 17 8 7 12 7s3 10 7 10" stroke-width="2"/><circle cx="5" cy="17" r="2.200" fill="currentColor"/><circle cx="12" cy="7" r="2.200" fill="currentColor"/><circle cx="19" cy="17" r="2.200" fill="currentColor"/>' }
];
export const chip = m => `<em class="lm-chip lm-chip--${m.id}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">${m.sign}</svg></em>`;

const name = brand => `<strong class="lm-name" data-lm-name><span data-no-translate dir="auto">${brand}</span></strong>`;
const row = (cls, text) => `<p class="lm-row lm-row--${cls}"><span>${text}</span><i></i></p>`;

/* Where a ball comes to rest, in hundredths of the stage, its size in hundredths of the height, its colour and its turn. */
const BALLS = [[4, 9, 9, 'acc'], [37, 5, 5, 'pale'], [66, 13, 12, 'deep'], [92, 24, 6, 'pale'], [84, 82, 14, 'acc'], [45, 90, 7, 'deep'], [12, 88, 5, 'pale']];
/* Paper in the air: how far across, how late, how long one fall takes, colour and shape. */
const BITS = [[3, 0, 5.2], [11, 1.9, 4.4], [18, 3.1, 5.8], [27, .7, 4.9], [34, 2.6, 4.2], [42, 1.2, 5.5], [49, 3.7, 4.6], [57, .3, 5.1], [64, 2.2, 4.3], [71, 1.5, 5.7], [79, 3.3, 4.7], [86, .9, 5.3], [93, 2.8, 4.5], [98, 1.7, 5]];
const NODES = [['The question', '<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.100-1.500 2.300M12 18h.01"/>'], ['The idea', '<path d="M9 17.500h6M10 20.500h4M12 3.500a6 6 0 0 0-3.500 10.900c.6.5.9 1 .9 1.700h5.200c0-.7.300-1.200.9-1.700A6 6 0 0 0 12 3.500z"/>'], ['The answer', '<path d="m5 12.500 4.500 4.500L19 7.500"/>']];

const FRONT = {
  logo: m => `<div class="lm-logo"><span class="lm-seal"><i></i><i></i><b data-lm-initial data-no-translate>${m.brand.split(' ')[1][0].toUpperCase()}</b></span>${name(m.brand)}</div>${BALLS.map(([x, y, s, c], n) => `<i class="lm-ball lm-ball--${c}" style="--x:${x};--y:${y};--s:${s};--n:${n}"></i>`).join('')}`,
  offer: m => `${row('new', 'New')}${row('week', 'this week')}<div class="lm-row lm-row--name">${name(m.brand)}<i></i></div>`,
  event: m => `<div class="lm-ticket"><div><small>Save the date</small>${name(m.brand)}</div><b><svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.500 2.700 6.200 6.700.6-5.100 4.400 1.500 6.600L12 16.800l-5.800 3.500 1.500-6.600L2.600 9.300l6.700-.6z"/></svg></b></div>`,
  idea: m => `<div class="lm-path"><svg viewBox="0 0 800 150" fill="none" preserveAspectRatio="none"><path d="M0 98C150 98 240 52 400 52S650 98 800 98" pathLength="1" vector-effect="non-scaling-stroke"/></svg>${NODES.map(([t, d], n) => `<span class="lm-node" style="--n:${n}"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${d}</svg></i><small>${t}</small></span>`).join('')}</div>${name(m.brand)}`
};
const BACK = {
  logo: '<i class="lm-s lm-s--1"></i><i class="lm-s lm-s--2"></i><i class="lm-s lm-s--3"></i>',
  offer: '<i class="lm-s lm-s--1"></i><i class="lm-s lm-s--2"></i><i class="lm-s lm-s--3"></i>',
  event: `<i class="lm-s lm-s--1"></i><i class="lm-s lm-s--2"></i>${BITS.map(([x, late, long], n) => `<i class="lm-bit lm-bit--${n % 4}" style="--x:${x};--late:-${late}s;--long:${long}s"></i>`).join('')}`,
  idea: '<i class="lm-s lm-s--1"></i><i class="lm-s lm-s--2"></i><i class="lm-s lm-s--3"></i>'
};
const scenes = (cls, parts) => MOTIONS.map((m, i) => `<div class="${cls} ${cls}--${m.id}${i ? '' : ' is-on'}" data-ld-scene>${typeof parts[m.id] === 'function' ? parts[m.id](m) : parts[m.id]}</div>`).join('\n    ');

export const motionBack = () => `<div class="lm" aria-hidden="true">
    ${scenes('lm-back', BACK)}
  </div>`;
export const motionFront = () => `<div class="lm-box" aria-hidden="true">
    ${scenes('lm-act', FRONT)}
  </div>`;

/* Real films, one shelf for each length. "Twice" is the first part of a longer film: its logo animation. */
export const MOTION_FILMS = [
  [{ file: 'cut-twice', who: 'Twice', what: 'Logo animation', time: '0:09', w: 1024, h: 576 }],
  [
    { file: 'cut-dubai-awaits', who: 'Dubai Awaits', what: 'Vertical video for SecureVisa Group', w: 650, h: 1050 },
    { file: 'social-1', who: 'AI film, directed by people', what: 'Story for CEREVIK', w: 1080, h: 1350 },
    { file: 'social-3', who: 'Websites that work', what: 'Story for CEREVIK', w: 1080, h: 1350 }
  ],
  [{ file: 'cut-road-safety', who: 'Road Safety Rules for Kids', what: 'Awareness film · Ruwais, UAE', time: '1:32', w: 1024, h: 576 }]
];
