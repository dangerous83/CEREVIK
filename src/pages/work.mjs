import { hero, look, written } from '../craft/work.mjs';
import { playerDialog } from '../ai-projects.mjs';
import { screeningDialog } from '../private-films.mjs';
import { ctaBand } from '../components.mjs';

export const work = {
  path: 'work.html',
  title: 'Our Work: AI Films, Websites, Brands & Photography',
  description: 'See real work by CEREVIK: AI films and commercials, client websites, brand books, logos, interactive screens and photography for brands in the UAE, the Philippines and beyond.',
  nav: 'work',
  mediaOrigin: 'https://www.alvinjampazar.com', // two films here still come from there; without this the browser refuses them
  card: 'assets/img/scenes/work.webp',
  bodyClass: 'page-work',
  styles: ['craft.css', 'ai-projects.css', 'private-films.css', 'work.css'],
  scripts: ['kit.js', 'ai-projects.js', 'private-films.js', 'work.js', 'work-look.js'],
  body: r => `
${hero(r)}
${look(r)}
${written(r)}
${ctaBand(r, { title: 'The next piece could be yours.', lead: 'Tell us about it in a short brief. A real person replies within one business day.' })}
${playerDialog()}
${screeningDialog()}
`
};
