import { workArt } from '../media.mjs';
import { CLIENT_SITES, CLIENT_CATEGORIES, WORK, WORK_CATEGORIES } from '../site.mjs';
import { icon, esc, ph, sectionHead, btn } from '../helpers.mjs';
import { pageHero, ctaBand, browserCard } from '../components.mjs';

const INCLUDED = [
  ['Performance', 'Lightweight, optimised builds that load fast on every network.', 'bolt'],
  ['Peace of mind', 'HTTPS, spam-protected forms and careful updates, built in from day one.', 'check'],
  ['Accessibility', 'Semantic, keyboard-friendly interfaces built to WCAG guidance.', 'eye'],
  ['SEO foundations', 'Clean structure, metadata, sitemaps and structured data.', 'target'],
  ['Content management', 'Edit your own content with the right CMS for your team.', 'layers'],
  ['Ongoing care', 'Backups, gentle improvements and a team that answers when you call.', 'message']
];

export const clientWebsites = {
  path: 'client-websites.html',
  title: 'Client Websites | Launched Projects',
  description: 'Client websites designed and built by CEREVIK for trading, licensing, cybersecurity, logistics, fashion, interiors and community brands.',
  nav: 'clients',
  bodyClass: 'page-clients',
  body: r => `
${pageHero({
  r, artwork: 'web-showcase', crumbs: [['', 'Client Websites']], label: 'Client Websites',
  title: 'Websites we’ve launched.',
  lead: 'Design-led, fast and friendly websites for brands across industries. Filter by sector, then visit each live site.',
  actions: btn({ href: `${r}contact.html?interest=web-ui-ux-design`, text: 'Plan your website' })
})}

<section class="section section--flush-top">
  <div class="container">
    <div class="filters" role="toolbar" aria-label="Filter client websites" data-filter-group="sites">
      <button type="button" class="filter is-active" data-filter="all" aria-pressed="true">All <b>${CLIENT_SITES.length}</b></button>
      ${CLIENT_CATEGORIES.map(c => `<button type="button" class="filter" data-filter="${c.id}" aria-pressed="false">${esc(c.title)} <b>${CLIENT_SITES.filter(s => s.category === c.id).length}</b></button>`).join('\n      ')}
    </div>
    <p class="filters__status" role="status" aria-live="polite" data-filter-status></p>
    <div class="site-grid" data-filter-items="sites">
      ${CLIENT_SITES.map(s => browserCard(s, r, { headingTag: 'h2' })).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-dark">
  <div class="container">
    ${sectionHead({ label: 'Standard on every build', title: 'Beautiful outside. Solid inside.', lead: 'Every website we launch comes with the same thoughtful foundations.' })}
    <div class="feat-grid" data-stagger>
      ${INCLUDED.map(([t, d, i]) => `<article class="feat" data-reveal data-tilt><span class="feat__ico">${icon(i)}</span><h3 class="h3">${t}</h3><p>${d}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

${ctaBand(r, { interest: 'web-ui-ux-design', title: 'Your website could be the next launch.' })}
`
};

export const work = {
  path: 'work.html',
  title: 'Work | AI Films, Identities, Campaigns & Web',
  description: 'Selected work by CEREVIK: AI films and commercials, brand identities, graphic design, campaigns and websites.',
  nav: 'work',
  bodyClass: 'page-work',
  body: r => `
${pageHero({
  r, artwork: 'work-archive', crumbs: [['', 'Work']], label: 'Selected work',
  title: 'Work that earns attention.',
  lead: 'AI films, identities, campaigns and digital builds. Every project starts with an idea and ends with a finish we are proud of.',
  actions: `${btn({ href: `${r}logo-branding.html`, text: 'Logo Branding', variant: 'ghost' })}${btn({ href: `${r}interactive-screens.html`, text: 'Interactive Screens', variant: 'ghost' })}`
})}

<section class="section section--flush-top">
  <div class="container">
    <div class="filters" role="toolbar" aria-label="Filter work" data-filter-group="work">
      <button type="button" class="filter is-active" data-filter="all" aria-pressed="true">All <b>${WORK.length}</b></button>
      ${WORK_CATEGORIES.map(c => `<button type="button" class="filter" data-filter="${c.id}" aria-pressed="false">${esc(c.title)} <b>${WORK.filter(w => w.cat === c.id).length}</b></button>`).join('\n      ')}
    </div>
    <p class="filters__status" role="status" aria-live="polite" data-filter-status></p>
    <div class="work-grid" data-filter-items="work">
      ${WORK.map((w, i) => `<article class="work-card${w.size ? ' work-card--' + w.size : ''}" data-cat="${w.cat}" data-reveal data-cursor="View">
        ${ph({ r, artwork: w.cover || workArt(w.type), caption: 'CEREVIK concept study', label: `Project ${String(i + 1).padStart(2, '0')}: ${w.type}`, ratio: w.size === 'tall' ? '3x4' : w.size === 'wide' ? '16x9' : '4x3', kind: w.cat === 'film' && !w.cover ? 'video' : 'image', size: w.size === 'tall' ? '1200 × 1600' : w.size === 'wide' ? '1920 × 1080' : '1600 × 1200' })}
        <div class="work-card__meta"><span class="work-card__cat">${esc(w.type)}</span><h2 class="work-card__title">${esc(w.title)}</h2><span class="work-card__client">${esc(w.client)}</span></div>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

${ctaBand(r)}
`
};
