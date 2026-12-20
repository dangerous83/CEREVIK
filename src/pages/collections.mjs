import { BRANDING_PROJECTS, INTERACTIVE_PROJECTS, BRAND_BOOKS } from '../site.mjs';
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

export const brandBookHref = (r, b) => `${r}assets/brand-books/${b.slug}-brand-identity.pdf`;

export function brandBookGrid(r, { headingTag = 'h3' } = {}) {
  return `<div class="book-grid" data-stagger>
    ${BRAND_BOOKS.map(b => `<article class="book-card" data-reveal>
      <a class="book-card__link" href="${brandBookHref(r, b)}" target="_blank" rel="noopener noreferrer" aria-label="Open the ${esc(b.name)} brand identity guidelines (PDF, opens in a new tab)">
        <figure class="book-card__cover"><img src="${r}assets/img/brand-books/${b.slug}.webp" width="720" height="1018" alt="Cover of the ${esc(b.name)} brand identity guidelines" loading="lazy" decoding="async"><span class="book-card__pages">${b.pages} pages · PDF</span></figure>
        <div class="book-card__body">
          <span class="book-card__meta">${esc(b.sector)}</span>
          <${headingTag} class="book-card__title">${esc(b.name)}</${headingTag}>
          <p class="book-card__line">${esc(b.line)}</p>
          <span class="book-card__visit">Open brand book ${icon('arrowUpRight')}</span>
        </div>
      </a>
    </article>`).join('\n    ')}
  </div>`;
}

export function brandBookSection(r, { headingTag = 'h3', flushTop = true } = {}) {
  return `<section class="section${flushTop ? ' section--flush-top' : ''}" id="brand-books">
  <div class="container">
    ${sectionHead({ label: 'Brand identity clients', title: 'Brand books we\'ve built.', lead: 'Complete identity guidelines for our clients, from the first sketch of the symbol to packaging, signage and digital. Open a guide to explore it in full.' })}
    ${brandBookGrid(r, { headingTag })}
  </div>
</section>`;
}

function collectionPage({ path, title, description, artwork, projects, ico, action, lead, interest = '', before = () => '' }) {
  return {
    path, title, description, nav: 'work', bodyClass: 'page-collection',
    body: r => `
${pageHero({ r, artwork, crumbs: [[`${r}work.html`, 'Work'], ['', title]], label: title, title, lead, actions: btn({ href: `${r}contact.html`, text: 'Start a project' }) })}
${before(r)}
<section class="section section--flush-top">
  <div class="container">
    ${sectionHead({ label: 'Selected projects', title: 'Explore the work.', lead: 'Open a project to explore the full experience in a new tab.' })}
    ${collectionCards(projects, { ico, action })}
  </div>
</section>
${ctaBand(r, { interest })}
`
  };
}

export const logoBranding = collectionPage({
  path: 'logo-branding.html', title: 'Logo Branding',
  description: 'Explore brand identity guidelines for Idevant, NexoSphere, Purely Freeze, Nexo TV and Fourth Pacific Holdings, plus the Dar Albahja logo presentations.',
  artwork: 'naming-system', projects: BRANDING_PROJECTS, ico: 'fingerprint', action: 'Open brand presentation',
  before: r => brandBookSection(r, { headingTag: 'h2' }),
  lead: 'Logo and identity presentations, from a visual direction to a complete brand story.', interest: 'brand-identity'
});

export const interactiveScreens = collectionPage({
  path: 'interactive-screens.html', title: 'Interactive Screens',
  description: 'Explore the ILS Summit, ITSEC & SVG and Orthopedic interactive screen projects.',
  artwork: 'touchscreen-kiosk', projects: INTERACTIVE_PROJECTS, ico: 'monitor', action: 'Open interactive experience',
  lead: 'Interactive experiences for events, brands and specialist content. Open each project to explore.'
});
