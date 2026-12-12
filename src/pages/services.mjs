import { SERVICES, SERVICE_GROUPS } from '../site.mjs';
import { icon, esc, ph, sectionHead, btn, faqList } from '../helpers.mjs';
import { pageHero, ctaBand } from '../components.mjs';

const STACK = ['Generative video models', 'Diffusion image models', 'Voice & music synthesis', '3D & real-time engines', 'Compositing & VFX', 'Human colour grading', 'Brand-tuned prompt systems', 'Secure asset pipeline'];

export const servicesOverview = {
  path: 'services.html',
  title: 'Services — AI Film, Design, Advertising & Web',
  description: 'AI video production, AI films and commercials, motion & 3D, graphic design, brand identity, AI advertising, social content, websites and digital platforms.',
  nav: 'services',
  bodyClass: 'page-services',
  body: r => `
${pageHero({
  r, crumbs: [['', 'Services']], label: 'Services',
  title: 'Services built for<br><span class="text-grad">the age of AI.</span>',
  lead: 'Mastered in AI film and graphic design. Delivered across campaigns, identities, websites and platforms — under one creative direction.',
  actions: `${btn({ href: `${r}contact.html`, text: 'Start a project' })}<div class="chip-row">${SERVICE_GROUPS.map(g => `<a class="chip" href="#${g.id}">${esc(g.title)}</a>`).join('')}</div>`
})}

<section class="section section--flush-top">
  <div class="container">
    ${SERVICE_GROUPS.map((g, gi) => `<div class="svc-group" id="${g.id}">
      <p class="svc-group__title eyebrow" data-reveal><span class="eyebrow__index">0${gi + 1}</span><span data-scramble>${esc(g.title)}</span></p>
      <ul class="svc-rows" data-stagger>
        ${SERVICES.filter(s => s.group === g.id).map(s => `<li data-reveal><a class="svc-row" href="${r}services/${s.slug}.html" data-preview="${esc(s.title)}">
          <span class="svc-row__ico">${icon(s.icon)}</span>
          <span class="svc-row__title">${esc(s.title)}</span>
          <span class="svc-row__desc">${esc(s.menu)}</span>
          <span class="svc-row__tags">${s.formats.slice(0, 3).map(f => `<span>${esc(f)}</span>`).join('')}</span>
          <span class="svc-row__arrow">${icon('arrowUpRight')}</span>
        </a></li>`).join('\n        ')}
      </ul>
    </div>`).join('\n    ')}
  </div>
  <div class="hover-preview" data-hover-preview aria-hidden="true">${ph({ label: 'Service preview', ratio: '4x3' })}<span class="hover-preview__label" data-hover-preview-label></span></div>
</section>

<section class="section is-dark approach-band">
  <div class="container">
    ${sectionHead({ label: 'How we work', title: 'Human judgement.<br><span class="text-grad">Intelligent execution.</span>', lead: 'Advertising gives the work a reason to exist. Intelligent tools expand the ways it can be explored and produced. Creative direction connects both.' })}
    <ol class="steps" data-stagger>
      ${[['Brand thinking', 'Positioning, campaign ideas and a clear creative direction.'], ['Creative design', 'Identity, art direction and communication across touchpoints.'], ['Intelligent production', 'AI-assisted exploration, image-making and moving content.'], ['Experience delivery', 'A consistent identity from the first impression to the final application.']]
        .map(([t, d], i) => `<li class="step" data-reveal><span class="step__num">0${i + 1}</span><h3 class="h3">${t}</h3><p>${d}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ label: 'Our AI stack', title: 'The right tool for<br>every <span class="text-grad">frame.</span>', lead: 'We are tool-agnostic. We orchestrate the best models for each task — and finish every output by hand.' })}
    <div class="chip-cloud" data-stagger>${STACK.map(s => `<span class="chip chip--lg" data-reveal>${icon('sparkles')}${esc(s)}</span>`).join('')}</div>
  </div>
</section>

${ctaBand(r)}
`
};

export function servicePage(s) {
  const group = SERVICE_GROUPS.find(g => g.id === s.group);
  return {
    path: `services/${s.slug}.html`,
    title: s.title,
    description: `${s.title} by CEREVIK — ${s.intro}`.slice(0, 158),
    nav: 'services',
    bodyClass: 'page-service',
    body: r => `
${pageHero({
  r, crumbs: [[`${r}services.html`, 'Services'], ['', s.title]], label: group.title,
  title: s.h1.replace('<em>', '<span class="text-grad">').replace('</em>', '</span>'),
  lead: esc(s.intro),
  actions: `${btn({ href: `${r}contact.html?interest=${s.slug}`, text: 'Start this project' })}${btn({ href: `${r}work.html`, text: 'See the work', variant: 'ghost', ico: 'arrowUpRight' })}`,
  media: ph({ label: `${s.title} — hero visual or looping video`, ratio: '4x3', kind: 'video', size: '1600 × 1200' })
})}

<section class="section">
  <div class="container">
    ${sectionHead({ index: '01', label: 'What we deliver', title: 'Built around<br>one <span class="text-grad">clear idea.</span>', lead: `Everything included in our ${esc(s.title.toLowerCase())} service — scoped to your goals.` })}
    <div class="deliv-grid" data-stagger>
      ${s.deliverables.map(([t, d], i) => `<article class="deliv spotlight" data-reveal data-tilt>
        <span class="deliv__num">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="h3">${esc(t)}</h3>
        <p>${esc(d)}</p>
        <span class="deliv__line" aria-hidden="true"></span>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-dark process-band">
  <div class="container">
    ${sectionHead({ index: '02', label: 'Process', title: 'Directed by an idea.<br><span class="text-grad">Refined by judgement.</span>' })}
    <ol class="timeline" data-timeline data-stagger>
      ${s.process.map(([t, d], i) => `<li class="timeline__item" data-reveal><span class="timeline__dot">${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section">
  <div class="container formats">
    <div data-reveal>
      <p class="eyebrow"><span class="eyebrow__index">03</span><span data-scramble>Formats & channels</span></p>
      <h2 class="h2">Every format.<br><span class="text-grad">One direction.</span></h2>
    </div>
    <div class="chip-cloud" data-stagger>${s.formats.map(f => `<span class="chip chip--lg" data-reveal>${icon('check')}${esc(f)}</span>`).join('')}</div>
  </div>
</section>

<section class="section section--flush-top">
  <div class="container">
    <div class="showcase" data-stagger>
      ${[1, 2, 3].map(i => `<div class="showcase__item${i === 1 ? ' showcase__item--lg' : ''}" data-reveal>${ph({ label: `${s.title} — showcase ${i}`, ratio: i === 1 ? '16x10' : '4x5', kind: i === 1 && s.group === 'film' ? 'video' : 'image', size: i === 1 ? '1600 × 1000' : '1200 × 1500' })}</div>`).join('')}
    </div>
  </div>
</section>

<section class="section faq-section is-tinted">
  <div class="container faq-section__grid">
    ${sectionHead({ index: '04', label: 'FAQ', title: `${esc(s.title)},<br><span class="text-grad">answered.</span>` })}
    ${faqList(s.faqs)}
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ label: 'Related services', title: 'Pairs well <span class="text-grad">with.</span>' })}
    <div class="related" data-stagger>
      ${s.related.map(slug => SERVICES.find(x => x.slug === slug)).map(x => `<a class="svc-card spotlight" href="${r}services/${x.slug}.html" data-reveal data-tilt>
        <span class="svc-card__ico">${icon(x.icon)}</span>
        <span class="svc-card__body"><h3 class="svc-card__title">${esc(x.title)}</h3><p class="svc-card__desc">${esc(x.menu)}</p></span>
        <span class="svc-card__more">Explore ${icon('arrowRight')}</span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>

${ctaBand(r, { interest: s.slug, title: `Ready for ${esc(s.title)}<span class="text-grad">?</span>` })}
`
  };
}
