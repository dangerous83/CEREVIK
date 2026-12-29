import { PLATFORMS, LIVE_PLATFORMS, SITE } from '../site.mjs';
import { icon, esc, sectionHead, btn, label, plain } from '../helpers.mjs';
import { pageHero, ctaBand, platformMock } from '../components.mjs';
import { LAB, hero as labHero, board } from '../craft/creative-lab.mjs';
import { PLATFORM_TEXTS, platformText, platformQuestions } from '../page-texts.mjs';

const CARE = [
  ['Simple to start', 'Sign in and your projects are already waiting for you.', 'sparkles'],
  ['Right people, right work', 'Everyone on your team sees exactly what they need.', 'users'],
  ['Every decision kept', 'Comments and approvals stay together, so nothing gets lost.', 'message'],
  ['Private by default', 'Your work stays yours until you choose to share it.', 'eye']
];

export const platformsOverview = {
  path: 'platforms.html',
  title: 'Digital Platform — Studio, Creative Lab, Brand Hub & Intelligence',
  description: `Explore ${LIVE_PLATFORMS.length} digital platforms, plus CEREVIK Studio, Creative Lab, Brand Hub and Campaign Intelligence.`,
  nav: 'platforms',
  bodyClass: 'page-platforms',
  body: r => `
${pageHero({
  r, artwork: 'platform-network', crumbs: [['', 'Digital Platform']], label: 'Digital Platform',
  title: 'Platforms built end to end.',
  lead: `${LIVE_PLATFORMS.length} platforms, from concept to launch, plus the CEREVIK tools that keep creative work moving.`,
  actions: `${btn({ href: `${r}contact.html?interest=platform`, text: 'Request a demo' })}${SITE.clientLogin ? btn({ href: SITE.clientLogin, text: 'Client login', variant: 'ghost', ico: 'arrowUpRight' }) : btn({ href: '#live', text: 'See them live', variant: 'ghost', ico: 'arrowDown' })}`
})}

<section class="section section--flush-top" id="live">
  <div class="container">
    ${sectionHead({ index: '01', label: 'Live platforms', title: 'Built, launched and running.', lead: 'Open a platform to see it for yourself. NexoMedia and WorshipPlatform ask for a sign-in, because they belong to a team.' })}
    <div class="live-grid" data-stagger>
      ${LIVE_PLATFORMS.map(p => `<article class="live-card" data-reveal data-tilt>
        <a class="live-card__link" href="${p.url}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${esc(p.name)} (opens in a new tab)">
          <div class="live-card__top"><span class="live-card__ico">${icon(p.icon)}</span><span class="badge">${p.status || 'Live'}</span></div>
          <h3 class="live-card__title">${esc(p.name)}</h3>
          <p class="live-card__tag">${esc(p.tagline)}</p>
          <p class="live-card__desc">${esc(p.description)}</p>
          <p class="site-card__tags">${p.features.map(f => `<span>${esc(f)}</span>`).join('')}</p>
          <p class="live-card__impact">${esc(p.impact)}</p>
          <span class="live-card__visit">${esc(p.domain)}${icon('arrowUpRight')}</span>
        </a>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section section--flush-top">
  <div class="container">
    ${sectionHead({ index: '02', label: 'CEREVIK platform suite', title: 'Tools that keep work moving.' })}
    ${PLATFORMS.map((p, i) => `<article class="plat-row${i % 2 ? ' plat-row--rev' : ''}" id="${p.slug}">
      <div class="plat-row__media" data-reveal="zoom">${platformMock(p.mock, r)}</div>
      <div class="plat-row__text">
        <div data-reveal>${label(p.kicker, `0${i + 1}`)}</div>
        <h2 class="h2" data-reveal="words">${esc(p.title)}</h2>
        <p class="lead" data-reveal>${esc(p.intro)}</p>
        <ul class="check-list" data-stagger>${p.features.slice(0, 4).map(([t]) => `<li data-reveal>${icon('check')}${esc(t)}</li>`).join('')}</ul>
        <div class="plat-row__actions" data-reveal><span class="badge">${esc(p.status)}</span>${btn({ href: `${r}platforms/${p.slug}.html`, text: `Explore ${esc(p.title)}`, variant: 'ghost' })}</div>
      </div>
    </article>`).join('\n    ')}
  </div>
</section>

<section class="section is-dark">
  <div class="container">
    ${sectionHead({ label: 'Made with care', title: 'Safe for your work. Simple for your team.', lead: 'Creative work matters long before it launches. Our platforms keep it organised, private and easy to find.' })}
    <div class="care-grid" data-stagger>
      ${CARE.map(([t, d, i]) => `<article class="care-card" data-reveal data-tilt><span class="care-card__ico">${icon(i)}</span><h3 class="h3">${t}</h3><p>${d}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section section--tight"><div class="container"><h2 class="h3">Plan before you build</h2><p><a class="link-arrow" href="${r}guides/platform-development-cost-uae.html">Platform development costs in the UAE ${icon('arrowRight')}</a></p></div></section>
${ctaBand(r, { interest: 'platform', title: 'See the platform in action.', lead: 'Book a short walkthrough of CEREVIK Studio, Creative Lab, Brand Hub and Campaign Intelligence.' })}
`
};

export function platformPage(p) {
  // The Creative Lab opens with a lab that visitors can use (src/craft/creative-lab.mjs).
  const others = PLATFORMS.filter(x => x.slug !== p.slug), lab = p.slug === 'creative-lab';
  return {
    path: `platforms/${p.slug}.html`,
    title: `${p.title} — ${p.kicker}`,
    description: `${p.title}: ${p.intro}`.slice(0, 158),
    nav: 'platforms',
    bodyClass: 'page-platform', ...(lab ? LAB : {}), ...(PLATFORM_TEXTS[p.slug] ? { styles: ['page-text.css'], faqs: PLATFORM_TEXTS[p.slug].faqs } : {}),
    body: r => `
${lab ? `${labHero(p, r)}\n\n${board(p, r)}` : pageHero({
  r, artwork: ({ studio: 'workspace-review', 'creative-lab': 'image-generation', 'brand-hub': 'asset-library', insights: 'campaign-analytics' })[p.slug], crumbs: [[`${r}platforms.html`, 'Digital Platform'], ['', p.title]], label: `${p.title} · ${p.kicker}`,
  title: plain(p.h1),
  lead: esc(p.intro),
  actions: `${btn({ href: `${r}contact.html?interest=platform-${p.slug}`, text: 'Request access' })}<span class="badge badge--lg">${esc(p.status)}</span>`,
  aside: `<div class="page-hero__media page-hero__media--mock" data-reveal="zoom">${platformMock(p.mock, r)}</div>`
})}

<section class="section">
  <div class="container">
    ${sectionHead({ index: '01', label: 'Features', title: 'Everything in one place.' })}
    <div class="feat-grid" data-stagger>
      ${p.features.map(([t, d, i]) => `<article class="feat" data-reveal data-tilt><span class="feat__ico">${icon(i)}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-dark">
  <div class="container">
    ${sectionHead({ index: '02', label: 'How it works', title: 'Three simple steps.' })}
    <ol class="timeline timeline--3" data-timeline data-stagger>
      ${p.steps.map(([t, d], i) => `<li class="timeline__item" data-reveal><span class="timeline__dot">${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

${platformText(p, r)}

<section class="section">
  <div class="container">
    ${sectionHead({ label: 'Explore the platform', title: 'Connected tools.' })}
    <div class="related" data-stagger>
      ${others.map(x => `<a class="svc-card" href="${r}platforms/${x.slug}.html" data-reveal data-tilt>
        <span class="svc-card__top"><span class="svc-card__group">${esc(x.kicker)}</span><span class="badge">${esc(x.status)}</span></span>
        <span class="svc-card__ico">${icon(x.icon)}</span>
        <span class="svc-card__body"><h3 class="svc-card__title">${esc(x.title)}</h3><p class="svc-card__desc">${esc(x.menu)}</p></span>
        <span class="svc-card__more">Explore ${icon('arrowRight')}</span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>

${platformQuestions(p)}

${ctaBand(r, { interest: `platform-${p.slug}`, title: `Get access to ${esc(p.title)}.`, lead: 'Tell us about your team and we will set up a walkthrough.' })}
`
  };
}
