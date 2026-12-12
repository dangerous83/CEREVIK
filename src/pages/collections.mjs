import { BRANDING_PROJECTS, INTERACTIVE_PROJECTS } from '../site.mjs';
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

function collectionPage({ path, title, description, artwork, projects, ico, action, lead, interest = '' }) {
  return {
    path, title, description, nav: 'work', bodyClass: 'page-collection',
    body: r => `
${pageHero({ r, artwork, crumbs: [[`${r}work.html`, 'Work'], ['', title]], label: title, title, lead, actions: btn({ href: `${r}contact.html`, text: 'Start a project' }) })}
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
  description: 'Explore the Dar Albahja A and Dar Albahja B logo and brand presentations.',
  artwork: 'naming-system', projects: BRANDING_PROJECTS, ico: 'fingerprint', action: 'Open brand presentation',
  lead: 'Logo and identity presentations, from a visual direction to a complete brand story.', interest: 'brand-identity'
});

export const interactiveScreens = collectionPage({
  path: 'interactive-screens.html', title: 'Interactive Screens',
  description: 'Explore the ILS Summit, ITSEC & SVG and Orthopedic interactive screen projects.',
  artwork: 'touchscreen-kiosk', projects: INTERACTIVE_PROJECTS, ico: 'monitor', action: 'Open interactive experience',
  lead: 'Interactive experiences for events, brands and specialist content. Open each project to explore.'
});
