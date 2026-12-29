import { BRANDING_PROJECTS, INTERACTIVE_PROJECTS, LOGO_DECKS, BRAND_FILMS } from '../site.mjs';
import { icon, esc, sectionHead, btn } from '../helpers.mjs';
import { pageHero, ctaBand } from '../components.mjs';
import * as logoScenes from '../craft/logo-branding.mjs';
import * as screenScenes from '../craft/interactive-screens.mjs';
import { shelf, bookAttrs } from '../craft/shelf.mjs';
import { SCREENS_FAQ, screensText } from '../page-texts.mjs';

export function collectionCards(projects, { headingTag = 'h2', ico = 'fingerprint', action = 'Open presentation' } = {}) {
  return `<div class="live-grid" data-stagger>
    ${projects.map(p => `<article class="live-card" data-reveal>
      <a class="live-card__link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(p.name)} (opens in a new tab)">
        <div class="live-card__top"><span class="live-card__ico">${icon(ico)}</span><span class="badge">${esc(p.label)}</span></div>
        <${headingTag} class="live-card__title">${esc(p.name)}</${headingTag}>
        <p class="live-card__desc">${esc(p.summary)}</p>
        <span class="live-card__visit">${esc(action)}${icon('arrowUpRight')}</span>
      </a>
    </article>`).join('\n')}
  </div>`;
}

export function logoDeckSection(r, { headingTag = 'h3' } = {}) {
  return `<section class="section section--flush-top" id="logo-presentations">
  <div class="container">
    ${sectionHead({ label: 'Logo branding', title: 'Logo & identity presentations.', lead: 'From the idea behind each mark to stationery, packaging, vehicles and signage. Choose a presentation to page through it here.' })}
    <div class="deck-grid" data-stagger>
      ${LOGO_DECKS.map((d, i) => `<article class="deck-card${i === 0 ? ' deck-card--lead' : ''}" data-reveal>
        <button class="deck-card__link" type="button" ${bookAttrs(r, d, 'Logo & brand identity')} aria-label="View the ${esc(d.name)} logo and identity presentation">
          <figure class="deck-card__cover"><img src="${r}assets/img/logo-branding/${d.slug}.webp" width="1280" height="800" alt="${esc(d.name)} logo and identity presentation" loading="lazy" decoding="async" draggable="false"><span class="book-card__pages">${d.pages} pages</span><span class="show-card__view" aria-hidden="true">${icon('eye')} View presentation</span></figure>
          <span class="deck-card__body">
            <span class="deck-card__txt"><span class="book-card__meta">${esc(d.sector)}</span><${headingTag} class="deck-card__title">${esc(d.name)}</${headingTag}><span class="deck-card__scope">${esc(d.scope)}</span></span>
            <span class="deck-card__go" aria-hidden="true">${icon('arrowRight')}</span>
          </span>
        </button>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

export function brandFilmSection(r, { headingTag = 'h3' } = {}) {
  return `<section class="section section--flush-top" id="brand-films">
  <div class="container">
    ${sectionHead({ label: 'Brand films', title: 'Logos in motion.', lead: 'Logo reveals and brand films. Choose a film to watch it here.' })}
    <div class="film-grid" data-stagger>
      ${BRAND_FILMS.map((f, i) => `<article class="film-card" data-reveal>
        <button class="film-card__link" type="button" data-film="${esc(f.url)}" data-film-title="${esc(`${f.name} — ${f.part}`)}" data-film-kind="Brand film" aria-haspopup="dialog" aria-label="Watch ${esc(f.name)} ${esc(f.part)}">
          <span class="film-card__cover${f.cover ? '' : ' film-card__cover--art'}">
            ${f.cover ? `<img src="${r}${f.cover}" width="1280" height="720" alt="" loading="lazy" decoding="async" draggable="false">` : `<span class="film-card__art" aria-hidden="true"><span class="film-card__mark">${esc(f.name)}</span><span class="film-card__no">${String(i + 1).padStart(2, '0')}</span></span>`}
            <span class="film-card__play" aria-hidden="true">${icon('play')}</span>
            ${f.length ? `<span class="book-card__pages">${esc(f.length)}</span>` : ''}
          </span>
          <span class="deck-card__body">
            <span class="deck-card__txt"><span class="book-card__meta">${esc(f.part)}</span><${headingTag} class="deck-card__title">${esc(f.name)}</${headingTag}><span class="deck-card__scope">${esc(f.summary)}</span></span>
            <span class="deck-card__go" aria-hidden="true">${icon('play')}</span>
          </span>
        </button>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

function collectionPage({ path, title, description, artwork, projects, ico, action, lead, interest = '', scenes = {}, hero, before = () => '', after = () => '', faqs, heroActions, projectsHead = { label: 'Selected projects', title: 'Explore the work.', lead: 'Open a project to explore the full experience in a new tab.' } }) {
  return {
    path, title, description, ...(faqs ? { faqs } : {}), nav: 'work', bodyClass: `page-collection page-${path.replace('.html', '')}`, ...scenes, card: `assets/img/scenes/${path.replace('.html', '')}.webp`,
    body: r => `
${hero ? hero(r) : pageHero({ r, artwork, crumbs: [[`${r}work.html`, 'Work'], ['', title]], label: title, title, lead, actions: heroActions ? heroActions(r) : btn({ href: `${r}contact.html`, text: 'Start a project' }) })}
${before(r)}
${projectsHead ? `<section class="section section--flush-top">
  <div class="container">
    ${sectionHead(projectsHead)}
    ${collectionCards(projects, { ico, action })}
  </div>
</section>` : ''}
${after(r)}
${ctaBand(r, { interest })}
`
  };
}

export const logoBranding = collectionPage({
  path: 'logo-branding.html', title: 'Logo Branding',
  description: 'Logo and identity presentations for Habit Mahshi, Salam, DSPS, Al Masar, Bake Point and Artistic Imagery, Mac Millan Trust brand films and full brand books.',
  artwork: 'naming-system', projects: BRANDING_PROJECTS, ico: 'fingerprint', action: 'Open brand presentation',
  lead: 'Logos, identity systems and brand books for restaurants, schools, food companies, care organisations and creative studios. Every presentation opens right here.', interest: 'brand-identity',
  scenes: { styles: ['craft.css', 'logo-branding.css'], scripts: ['kit.js', 'logo-branding.js'] },
  hero: r => `${logoScenes.hero(r)}\n\n${logoScenes.zoom(r)}\n\n${logoScenes.actions(r)}`,
  heroActions: r => `${btn({ href: '#logo-presentations', text: 'View presentations', ico: 'eye' })}${btn({ href: `${r}contact.html?interest=brand-identity`, text: 'Start a project', variant: 'ghost' })}`,
  before: r => `${logoDeckSection(r, { headingTag: 'h2' })}\n${brandFilmSection(r, { headingTag: 'h2' })}\n${shelf(r)}`,
  projectsHead: { label: 'Web presentations', title: 'Dar Albahja brand directions.', lead: 'Two interactive logo presentations. Each opens in a new tab.' }
});

export const interactiveScreens = collectionPage({
  path: 'interactive-screens.html', title: 'Interactive Screens',
  description: 'Explore the ILS Summit, HFGC Expo 2026 and ITSEC & SVG interactive screen projects.',
  artwork: 'touchscreen-kiosk', projects: INTERACTIVE_PROJECTS, ico: 'monitor', action: 'Open interactive experience',
  lead: 'Interactive experiences for events, brands and specialist content. Open each project to explore.',
  scenes: { styles: ['craft.css', 'interactive-screens.css', 'page-text.css'], scripts: ['kit.js', 'people.js', 'screen-wall.js'] },
  hero: r => `${screenScenes.hero(r)}\n\n${screenScenes.hall(r)}`, projectsHead: null, after: screensText, faqs: SCREENS_FAQ
});
