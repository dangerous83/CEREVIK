import { icon, esc } from '../helpers.mjs';

/* Every service as a slice of its own scene. A slice opens under the hand (assets/js/worlds.js).
   Each entry: page, title, what the visitor can do there, where the subject stands in the picture (0 to 1), and the colour behind it. */
const WORLDS = [
  ['services/brand-identity.html', 'Brand Identity', 'Type a name and grow a brand', .74, '#02140f'],
  ['services/motion-design.html', 'Motion Design', 'Draw a line and see it move', .62, '#04241b'],
  ['services/photography.html', 'Photography', 'Hold the light', .72, '#02100c'],
  ['services/2d-animation.html', '2D Animation', 'Change Bo’s mood', .69, '#0A7F62'],
  ['services/video-editing.html', 'Video Editing', 'Cut a film to the beat', .68, '#04261d'],
  ['services/social-media.html', 'Social Media', 'Stop the thumb', .745, '#03241b'],
  ['services/graphic-design.html', 'Graphic Design', 'Pull a print', .77, '#02201a'],
  ['services/ai-video.html', 'AI Video', 'Direct a shot', .565, '#06352a'],
  ['services/3d-animation.html', '3D Animation', 'Lift the roof off a villa', .6, '#04251c'],
  ['services/weekend-tutorials.html', 'Weekend Tutorials', 'Take a one-minute class', .74, '#021a13'],
  ['services/videography.html', 'Videography', 'Pull focus through a city', .585, '#010f0b'],
  ['services/white-label.html', 'White Label', 'Put your name on 97 designs', .43, '#04120e'],
  ['interactive-screens.html', 'Interactive Screens', 'Walk past a living wall', .66, '#010f0b'],
  ['services/web-ui-ux-design.html', 'Web UI/UX Design', 'Take a website apart', .73, '#02120d'],
  ['services/seo.html', 'SEO', 'Follow one search from start to finish', .66, '#010f0b'],
  ['logo-branding.html', 'Logo Branding', 'Light one mark in six materials', .725, '#04100c']
];
export const WORLD_FILES = { styles: ['worlds.css'], scripts: ['worlds.js'] };

const STAR = 'services/ai-video.html'; // the service we lead with
const slice = (r, [href, title, act, x, tone], open, name = true) => `<a class="ws-w${open ? ' is-open' : ''}${name && href === STAR ? ' is-star' : ''}" data-ws-w href="${r}${href}" style="--x: ${x}; --tone: ${tone}"><img src="${r}assets/img/scenes/${href.replace(/^services\/|\.html$/g, '')}-sm.webp" srcset="${r}assets/img/scenes/${href.replace(/^services\/|\.html$/g, '')}-sm.webp 720w, ${r}assets/img/scenes/${href.replace(/^services\/|\.html$/g, '')}.webp 1200w" sizes="(max-width: 760px) 92vw, 560px" width="1200" height="800" alt="" loading="lazy" decoding="async">${name ? `<b aria-hidden="true">${esc(title)}</b>` : ''}${name && href === STAR ? '<span class="ws-star">Featured</span>' : ''}<span class="ws-h"><strong>${esc(title)}</strong><em>${esc(act)}</em><i aria-hidden="true">${icon('arrowUpRight')}</i></span></a>`;

/** All sixteen, side by side. */
export const worldsWall = (r, open = WORLDS.findIndex(w => w[0] === STAR)) => `<nav class="ws" data-ws aria-label="Services, each with its own scene">${WORLDS.map((w, i) => slice(r, w, i === open)).join('')}</nav>`;

/** A few of them as cards, for "related services". */
export const worldCards = (r, slugs) => `<div class="ws-pair" data-reveal>${slugs.map(s => WORLDS.find(w => w[0] === `services/${s}.html`)).map(w => slice(r, w, true, false)).join('')}</div>`;
