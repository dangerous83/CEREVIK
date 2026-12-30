import { icon, esc, label } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { BUYER_GUIDES, BUYER_DATE, BUYER_DATE_LABEL, BUYER_BY, BUYER_READ } from '../buyer-guide-data.mjs';

const link = (r, href, title) => `<a class="link-arrow" href="${r}${href}">${esc(title)} ${icon('arrowRight')}</a>`;
export const buyerGuides = BUYER_GUIDES.map(g => ({
  path: `guides/${g.slug}.html`, title: g.title, crumb: g.title, nav: g.interest === 'platform' ? 'platforms' : 'services',
  description: g.seo.description, bodyClass: 'page-guide', styles: ['film-cards.css','films.css'], card: g.card,
  guide: {...g, published: BUYER_DATE},
  body: r => `<article class="guide">
  <header class="guide__head is-dark"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}${g.parent[1]}">${esc(g.parent[0])}</a></li><li><span aria-current="page">${esc(g.title)}</span></li></ol></nav>
    ${label('Guide')}
    <h1 class="display guide__title">${esc(g.headline)}</h1>
    <p class="page-hero__lead">${esc(g.lead)}</p>
    <p class="guide__by"><span>${BUYER_BY}</span> · <time datetime="${BUYER_DATE}">${BUYER_DATE_LABEL}</time></p>
  </div></header>
  <div class="container guide__grid">
    <nav class="guide__toc" aria-label="In this guide"><p>In this guide</p><ol>${g.sections.map(s=>`<li><a href="#${s.id}">${esc(s.title)}</a></li>`).join('')}<li><a href="#next">${BUYER_READ}</a></li></ol></nav>
    <div class="guide__body">${g.sections.map(s=>`<section id="${s.id}"><h2>${esc(s.title)}</h2>${s.paragraph ? `<p>${esc(s.paragraph)}</p>` : `<ol class="guide__nine guide__nine--plain">${s.items.map(([title,body],i)=>`<li><span class="guide__no">${i+1}</span><div><h3>${esc(title)}</h3><p>${esc(body)}</p></div></li>`).join('')}</ol>`}</section>`).join('\n')}
    <section id="next"><h2>${BUYER_READ}</h2><p class="fp-links">${link(r,'blog.html','All articles')}${g.links.map(([href,title])=>link(r,href,title)).join('')}${BUYER_GUIDES.filter(other=>other.slug!==g.slug).map(other=>link(r,`guides/${other.slug}.html`,other.title)).join('')}</p></section></div>
  </div>
</article>
${ctaBand(r, { ...g.cta, interest:g.interest })}`
}));
