import { PLATFORMS, SITE } from '../site.mjs';
import { icon, esc, sectionHead, btn } from '../helpers.mjs';
import { pageHero, ctaBand, platformMock } from '../components.mjs';

const SECURE = [
  ['Encrypted in transit', 'All traffic is served over HTTPS with modern TLS.', 'lock'],
  ['Role-based access', 'Every user sees only what their role allows.', 'users'],
  ['Audit trail', 'Approvals and downloads are logged with time and user.', 'fingerprint'],
  ['Private by default', 'No public links unless you choose to create them.', 'eye']
];

export const platformsOverview = {
  path: 'platforms.html',
  title: 'Digital Platform — Studio, Creative Lab, Brand Hub & Intelligence',
  description: 'CEREVIK Digital Platform: a client workspace app, an AI Creative Lab, a Brand Hub asset portal and Campaign Intelligence analytics.',
  nav: 'platforms',
  bodyClass: 'page-platforms',
  body: r => `
${pageHero({
  r, crumbs: [['', 'Digital Platform']], label: 'Digital Platform',
  title: 'Platforms that keep<br><span class="text-grad">work moving.</span>',
  lead: 'Four connected tools that make creative collaboration faster, clearer and more secure — from first review to final asset.',
  actions: `${btn({ href: `${r}contact.html?interest=platform`, text: 'Request a demo' })}${btn({ href: SITE.clientLogin, text: 'Client login', variant: 'ghost', ico: 'lock' })}`
})}

<section class="section section--flush-top">
  <div class="container">
    ${PLATFORMS.map((p, i) => `<article class="plat-row${i % 2 ? ' plat-row--rev' : ''}" id="${p.slug}">
      <div class="plat-row__media" data-reveal="zoom">${platformMock(p.mock, r)}</div>
      <div class="plat-row__text">
        <p class="eyebrow" data-reveal><span class="eyebrow__index">0${i + 1}</span><span data-scramble>${esc(p.kicker)}</span></p>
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
    ${sectionHead({ label: 'Secure by design', title: 'Built like a vault.<br><span class="text-grad">Feels like a studio.</span>', lead: 'Creative work is valuable before it launches. Our platforms are designed to protect it.' })}
    <div class="sec-grid" data-stagger>
      ${SECURE.map(([t, d, i]) => `<article class="sec-card spotlight" data-reveal><span class="sec-card__ico">${icon(i)}</span><h3 class="h3">${t}</h3><p>${d}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

${ctaBand(r, { interest: 'platform', title: 'See the platform <span class="text-grad">in action.</span>', lead: 'Book a short walkthrough of CEREVIK Studio, Creative Lab, Brand Hub and Campaign Intelligence.' })}
`
};

export function platformPage(p) {
  const others = PLATFORMS.filter(x => x.slug !== p.slug);
  return {
    path: `platforms/${p.slug}.html`,
    title: `${p.title} — ${p.kicker}`,
    description: `${p.title}: ${p.intro}`.slice(0, 158),
    nav: 'platforms',
    bodyClass: 'page-platform',
    body: r => `
${pageHero({
  r, crumbs: [[`${r}platforms.html`, 'Digital Platform'], ['', p.title]], label: `${p.title} · ${p.kicker}`,
  title: p.h1.replace('<em>', '<span class="text-grad">').replace('</em>', '</span>'),
  lead: esc(p.intro),
  actions: `${btn({ href: `${r}contact.html?interest=platform-${p.slug}`, text: 'Request access' })}<span class="badge badge--lg">${esc(p.status)}</span>`,
  aside: `<div class="page-hero__media page-hero__media--mock" data-reveal="zoom">${platformMock(p.mock, r)}</div>`
})}

<section class="section">
  <div class="container">
    ${sectionHead({ index: '01', label: 'Features', title: 'Everything in<br><span class="text-grad">one place.</span>' })}
    <div class="feat-grid" data-stagger>
      ${p.features.map(([t, d, i]) => `<article class="feat spotlight" data-reveal data-tilt><span class="feat__ico">${icon(i)}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section is-dark">
  <div class="container">
    ${sectionHead({ index: '02', label: 'How it works', title: 'Three steps.<br><span class="text-grad">Zero friction.</span>' })}
    <ol class="timeline timeline--3" data-timeline data-stagger>
      ${p.steps.map(([t, d], i) => `<li class="timeline__item" data-reveal><span class="timeline__dot">${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ label: 'Explore the platform', title: 'Connected <span class="text-grad">tools.</span>' })}
    <div class="related" data-stagger>
      ${others.map(x => `<a class="svc-card spotlight" href="${r}platforms/${x.slug}.html" data-reveal data-tilt>
        <span class="svc-card__top"><span class="svc-card__group">${esc(x.kicker)}</span><span class="badge">${esc(x.status)}</span></span>
        <span class="svc-card__ico">${icon(x.icon)}</span>
        <span class="svc-card__body"><h3 class="svc-card__title">${esc(x.title)}</h3><p class="svc-card__desc">${esc(x.menu)}</p></span>
        <span class="svc-card__more">Explore ${icon('arrowRight')}</span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>

${ctaBand(r, { interest: `platform-${p.slug}`, title: `Get access to <span class="text-grad">${esc(p.title)}.</span>`, lead: 'Tell us about your team and we will set up a walkthrough.' })}
`
  };
}
