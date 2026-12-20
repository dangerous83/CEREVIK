import { BRANDING_PROJECTS, INTERACTIVE_PROJECTS, BRAND_BOOKS, LOGO_DECKS, BRAND_FILMS } from '../site.mjs';
import { icon, esc, sectionHead, btn } from '../helpers.mjs';
import { pageHero, ctaBand } from '../components.mjs';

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

// Data attributes that open a brand book in the in-page viewer (assets/js/showcase.js)
export const bookAttrs = (r, b, kind) => `data-book="${r}assets/books/${b.slug}/" data-book-pages="${b.pages}" data-book-title="${esc(b.name)}" data-book-kind="${esc(kind)}" data-book-ratio="${b.ratio || 0.7075}" aria-haspopup="dialog"`;

export function brandBookGrid(r, { headingTag = 'h3' } = {}) {
  return `<div class="book-grid" data-stagger>
    ${BRAND_BOOKS.map(b => `<article class="book-card" data-reveal>
      <button class="book-card__link" type="button" ${bookAttrs(r, b, 'Brand identity guidelines')} aria-label="View the ${esc(b.name)} brand identity guidelines">
        <figure class="book-card__cover"><img src="${r}assets/img/brand-books/${b.slug}.webp" width="720" height="1018" alt="Cover of the ${esc(b.name)} brand identity guidelines" loading="lazy" decoding="async" draggable="false"><span class="book-card__pages">${b.pages} pages</span><span class="show-card__view" aria-hidden="true">${icon('eye')} View guide</span></figure>
        <span class="book-card__body">
          <span class="book-card__meta">${esc(b.sector)}</span>
          <${headingTag} class="book-card__title">${esc(b.name)}</${headingTag}>
          <span class="book-card__line">${esc(b.line)}</span>
          <span class="book-card__visit">View brand book ${icon('arrowRight')}</span>
        </span>
      </button>
    </article>`).join('\n    ')}
  </div>`;
}

export function brandBookSection(r, { headingTag = 'h3', flushTop = true } = {}) {
  return `<section class="section${flushTop ? ' section--flush-top' : ''}" id="brand-books">
  <div class="container">
    ${sectionHead({ label: 'Brand identity clients', title: 'Brand books we\'ve built.', lead: 'Complete identity guidelines for our clients, from the first sketch of the symbol to packaging, signage and digital. Choose a guide to page through it here.' })}
    ${brandBookGrid(r, { headingTag })}
  </div>
</section>`;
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

function collectionPage({ path, title, description, artwork, projects, ico, action, lead, interest = '', before = () => '', heroActions, projectsHead = { label: 'Selected projects', title: 'Explore the work.', lead: 'Open a project to explore the full experience in a new tab.' } }) {
  return {
    path, title, description, nav: 'work', bodyClass: 'page-collection',
    body: r => `
${pageHero({ r, artwork, crumbs: [[`${r}work.html`, 'Work'], ['', title]], label: title, title, lead, actions: heroActions ? heroActions(r) : btn({ href: `${r}contact.html`, text: 'Start a project' }) })}
${before(r)}
<section class="section section--flush-top">
  <div class="container">
    ${sectionHead(projectsHead)}
    ${collectionCards(projects, { ico, action })}
  </div>
</section>
${ctaBand(r, { interest })}
`
  };
}

export const logoBranding = collectionPage({
  path: 'logo-branding.html', title: 'Logo Branding',
  description: 'Logo and identity presentations for Habit Mahshi, Salam, DSPS, Al Masar, Bake Point and Artistic Imagery, Mac Millan Trust brand films and full brand books.',
  artwork: 'naming-system', projects: BRANDING_PROJECTS, ico: 'fingerprint', action: 'Open brand presentation',
  lead: 'Logos, identity systems and brand books for restaurants, schools, food companies, care organisations and creative studios. Every presentation opens right here.', interest: 'brand-identity',
  heroActions: r => `${btn({ href: '#logo-presentations', text: 'View presentations', ico: 'eye' })}${btn({ href: `${r}contact.html?interest=brand-identity`, text: 'Start a project', variant: 'ghost' })}`,
  before: r => `${logoDeckSection(r, { headingTag: 'h2' })}\n${brandFilmSection(r, { headingTag: 'h2' })}\n${brandBookSection(r, { headingTag: 'h2' })}`,
  projectsHead: { label: 'Web presentations', title: 'Dar Albahja brand directions.', lead: 'Two interactive logo presentations. Each opens in a new tab.' }
});

export const interactiveScreens = collectionPage({
  path: 'interactive-screens.html', title: 'Interactive Screens',
  description: 'Explore the ILS Summit, ITSEC & SVG and Orthopedic interactive screen projects.',
  artwork: 'touchscreen-kiosk', projects: INTERACTIVE_PROJECTS, ico: 'monitor', action: 'Open interactive experience',
  lead: 'Interactive experiences for events, brands and specialist content. Open each project to explore.'
});
