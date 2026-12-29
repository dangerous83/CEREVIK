import { CLIENT_SITES, CLIENT_CATEGORIES } from '../site.mjs';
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
  title: 'Business websites we’ve designed and launched.',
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
