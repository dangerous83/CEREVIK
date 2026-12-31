import { talkFilm, talkFilmEntry, TALK_FILMS } from '../talk-film.mjs';
import { castHero, screeningRoom, filmWall, filmDoors, developing } from '../ai-video.mjs';
import { landingLinks } from '../landing-links.mjs';
import { qualitySection } from '../film-services.mjs';
import { explodedHero, playground, siteWall, smallMoments } from '../web-design.mjs';
import { CRAFT } from '../craft/index.mjs';
import { worldsWall, worldCards, WORLD_FILES } from '../craft/worlds.mjs';
import { crumbs } from '../craft.mjs';
import { whiteLabelGallery } from '../white-label.mjs';
import { photographyGallery, PHOTOGRAPHY_COUNT } from '../photography.mjs';
import { serviceArt, serviceGalleryArt } from '../media.mjs';
import { SERVICES, SERVICE_GROUPS } from '../site.mjs';
import { featuredFirst } from '../layout.mjs';
import { icon, esc, ph, sectionHead, btn, faqList, label, plain } from '../helpers.mjs';
import { pageHero, ctaBand } from '../components.mjs';

const STACK = ['Generative video models', 'Diffusion image models', 'Voice & music synthesis', '3D & real-time engines', 'Compositing & VFX', 'Human colour grading', 'Brand-tuned prompt systems', 'Shared review workspace'];

export const servicesOverview = {
  path: 'services.html',
  title: 'Services — Design, Video & Animation, Media & Production',
  description: 'Brand identity, web UI/UX, SEO, graphic design, white label websites, motion design, 2D and 3D animation, AI video, social media, videography, photography, video editing and weekend tutorials.',
  nav: 'services',
  bodyClass: 'page-services', ...WORLD_FILES, card: 'assets/img/scenes/wall.webp',
  body: r => `
<section class="ws-page is-dark" aria-labelledby="services-title">
  <div class="container ws-page__head">
    ${crumbs(r, [['', 'Services']])}
    <h1 class="display" id="services-title">Everything we do, in one place.</h1>
    <div><p class="page-hero__lead">Advertising, film and design services from one studio. Each one has its own world here, and you can try the craft inside it. Open one.</p><div class="chip-row">${SERVICE_GROUPS.map(g => `<a class="chip" href="#${g.id}">${esc(g.title)}</a>`).join('')}</div></div>
  </div>
  ${worldsWall(r)}
</section>

<section class="section section--flush-top">
  <div class="container">
    ${SERVICE_GROUPS.map((g, gi) => `<div class="svc-group" id="${g.id}">
      <div class="svc-group__title" data-reveal>${label(g.title, `0${gi + 1}`)}</div>
      <ul class="svc-rows" data-stagger>
        ${featuredFirst(SERVICES.filter(s => s.group === g.id)).map(s => `<li data-reveal><a class="svc-row${s.featured ? ' svc-row--star' : ''}" href="${r}services/${s.slug}.html" data-preview="${esc(s.title)}">
          <span class="svc-row__ico">${icon(s.icon)}</span>
          <span class="svc-row__title">${esc(s.title)}${s.badge ? ` <em class="badge badge--new">${esc(s.badge)}</em>` : ''}</span>
          <span class="svc-row__desc">${esc(s.menu)}</span>
          <span class="svc-row__tags">${s.formats.slice(0, 3).map(f => `<span>${esc(f)}</span>`).join('')}</span>
          <span class="svc-row__arrow">${icon('arrowUpRight')}</span>
        </a></li>`).join('\n        ')}
      </ul>
    </div>`).join('\n    ')}
  </div>
  <div class="hover-preview" data-hover-preview aria-hidden="true">${ph({ r, artwork: 'brand', label: 'Service preview', ratio: '4x3' })}<span class="hover-preview__label" data-hover-preview-label></span></div>
</section>

<section class="section is-dark approach-band">
  <div class="container">
    ${sectionHead({ label: 'How we work', title: 'Human judgement. Intelligent execution.', lead: 'Advertising gives the work a reason to exist. Intelligent tools expand the ways it can be explored and produced. Creative direction connects both.' })}
    <ol class="steps" data-stagger>
      ${[['Brand thinking', 'Positioning, campaign ideas and a clear creative direction.'], ['Creative design', 'Identity, art direction and communication across touchpoints.'], ['Intelligent production', 'AI-assisted exploration, image-making and moving content.'], ['Experience delivery', 'A consistent identity from the first impression to the final application.']]
        .map(([t, d], i) => `<li class="step" data-reveal><span class="step__num">0${i + 1}</span><h3 class="h3">${t}</h3><p>${d}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ label: 'Our AI stack', title: 'The right tool for every frame.', lead: 'We are tool-agnostic. We bring together the best models for each task, then finish every output by hand.' })}
    <div class="chip-cloud" data-stagger>${STACK.map(s => `<span class="chip chip--lg" data-reveal data-magnetic>${icon('sparkles')}${esc(s)}</span>`).join('')}</div>
  </div>
</section>

${ctaBand(r)}
`
};

/** A service name inside a sentence: small letters, but 2D, 3D, AI and UI/UX stay as they are. */
const inSentence = title => title.replace(/\b[A-Z][a-z]+/g, w => w.toLowerCase());

const GULF_COPY = {
  'web-ui-ux-design': ['Custom websites and web apps for UAE companies','For companies that need more than a standard package: Arabic and English websites, client portals and dashboards, planned around your own users. Our portfolio includes live client websites in the UAE. We work remotely from the Philippines.','client-websites.html','View client websites'],
  'brand-identity': ['Brand identity and logo design for the UAE','We help Dubai and UAE businesses establish a distinctive visual identity, from a logo and typography to brand guidelines and bilingual materials. Explore selected brand presentations and discuss the scope that suits your company.','logo-branding.html','Explore logo branding'],
  'motion-design': ['Motion graphics for Dubai and UAE campaigns','We create logo animation, explainer videos, animated product messages and social assets for campaigns, websites and event screens. Plan English and Arabic versions together where your audience needs both.','work.html','View all work'],
  '3d-animation': ['3D visualisation for UAE property and product launches','We can help explain an unbuilt space or a new product using approved drawings and reference material. Architectural visualisation, animation and walkthrough concepts can support property launch films and presentations.','services/ai-video-dubai.html','AI video for Dubai and the UAE']
};
const gulfCopy = (s,r) => !GULF_COPY[s.slug] ? '' : `<section class="section section--tight is-tinted"><div class="container">${sectionHead({label:'Dubai & UAE',title:esc(GULF_COPY[s.slug][0]),lead:esc(GULF_COPY[s.slug][1])})}${btn({href:`${r}${GULF_COPY[s.slug][2]}`,text:GULF_COPY[s.slug][3],variant:'ghost'})}</div></section>`;

export function servicePage(s) {
  const group = SERVICE_GROUPS.find(g => g.id === s.group), craft = CRAFT[s.slug];
  // Pages with their own interactive scenes tell the process there, so the shared process and picture blocks step aside.
  const special = Boolean(craft) || ['ai-video', 'web-ui-ux-design'].includes(s.slug);
  return {
    path: `services/${s.slug}.html`,
    title: s.title,
    description: `${s.title} by CEREVIK — ${s.intro}`.slice(0, 158),
    nav: 'services',
    bodyClass: `page-service page-${s.slug}`,
    ...(s.slug === 'ai-video' ? { styles: ['ai-projects.css', 'private-films.css', 'ai-video.css', 'worlds.css', 'film-cards.css', 'films.css', 'talk-film.css'], talk: [TALK_FILMS.real], films: [talkFilmEntry(TALK_FILMS.real)], scripts: ['ai-projects.js', 'talk-film.js', 'private-films.js', 'living.js', 'cast-slides.js', 'ai-video.js', 'films.js'], mediaOrigin: 'https://www.alvinjampazar.com' } : {}),
    ...(s.slug === 'web-ui-ux-design' ? { styles: ['web-design.css', 'worlds.css'], scripts: ['web-design.js'] } : {}),
    ...(craft ? { styles: [...craft.styles, 'worlds.css'], scripts: craft.scripts, ...(craft.films ? { films: craft.films, posts: true } : {}) } : {}),
    card: s.slug === 'ai-video' ? 'assets/img/film-stills/people.webp' : `assets/img/scenes/${s.slug}.webp`,
    ...(!craft && s.slug === 'white-label' ? { styles: ['white-label.css'], scripts: ['white-label.js'] } : {}),
    ...(!craft && s.slug === 'photography' ? { styles: ['photography.css'], scripts: ['photography.js'] } : {}),
    body: r => `
${craft ? craft.top(s, group, r) : s.slug === 'ai-video' ? `${castHero(s, r)}

${screeningRoom(r)}

${talkFilm(r, TALK_FILMS.real, {
  id: 'real-or-ai', label: 'AI film production', title: 'Real or AI? Look closer.',
  lead: 'This film was created with artificial intelligence. We handle yours from the first script to the final cut, and it stays true to your brand.',
  action: { href: `${r}contact.html?interest=ai-video`, text: 'Start your AI film' }, more: { href: '#ai-projects', text: 'See more AI films', ico: 'film' }
})}

${filmDoors(r)}

${filmWall(r)}

${developing(s, r)}` : s.slug === 'web-ui-ux-design' ? `${explodedHero(s, group, r)}\n\n${playground(r)}\n\n${siteWall(r)}\n\n${smallMoments()}` : pageHero({
  r, artwork: serviceArt(s.slug), crumbs: [[`${r}services.html`, 'Services'], ['', s.title]], label: s.phrase || group.title,
  title: plain(s.h1),
  lead: esc(s.intro),
  actions: s.slug === 'white-label' ? `${btn({ href: '#white-label-designs', text: 'Browse 97 designs', ico: 'grid' })}${btn({ href: `${r}contact.html?interest=white-label`, text: 'Discuss your website', variant: 'ghost' })}` : `${btn({ href: `${r}contact.html?interest=${s.slug}`, text: 'Start this project' })}${btn({ href: s.slug === 'photography' ? '#photography-portfolio' : `${r}work.html`, text: s.slug === 'photography' ? `Explore ${PHOTOGRAPHY_COUNT} images` : 'See the work', variant: 'ghost', ico: 'arrowUpRight' })}`
})}

${craft ? '' : s.slug === 'white-label' ? whiteLabelGallery(r) : s.slug === 'photography' ? photographyGallery(r) : ''}

<section class="section">
  <div class="container">
    ${sectionHead({ index: special ? '02' : '01', label: 'What we deliver', title: s.phrase ? `${esc(s.phrase)}, built around one clear idea.` : 'Built around one clear idea.', lead: `Everything included in our ${esc(inSentence(s.title))} service, scoped to your goals.` })}
    <div class="deliv-grid" data-stagger>
      ${s.deliverables.map(([t, d], i) => `<article class="deliv" data-reveal data-tilt>
        <span class="deliv__num">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="h3">${esc(t)}</h3>
        <p>${esc(d)}</p>
        <span class="deliv__line" aria-hidden="true"></span>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

${GULF_COPY[s.slug] ? `${gulfCopy(s,r)}\n\n` : ''}${s.slug === 'ai-video' ? qualitySection() : ''}

${special ? '' : `<section class="section is-dark process-band">
  <div class="container">
    ${sectionHead({ index: '02', label: 'Process', title: 'Directed by an idea. Refined by judgement.' })}
    <ol class="timeline" data-timeline data-stagger>
      ${s.process.map(([t, d], i) => `<li class="timeline__item" data-reveal><span class="timeline__dot">${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>`}

<section class="section">
  <div class="container formats">
    <div data-reveal>
      ${label('Formats & channels', '03')}
      <h2 class="h2">Every format. One direction.</h2>
    </div>
    <div class="chip-cloud" data-stagger>${s.formats.map(f => `<span class="chip chip--lg" data-reveal>${icon('check')}${esc(f)}</span>`).join('')}</div>
  </div>
</section>

${!special && !['white-label', 'photography'].includes(s.slug) ? `<section class="section section--flush-top">
  <div class="container">
    <div class="showcase" data-stagger>
      ${[1, 2, 3].map(i => `<div class="showcase__item${i === 1 ? ' showcase__item--lg' : ''}" data-reveal>${ph({ r, artwork: serviceGalleryArt(s.slug, i), label: `${s.title} showcase ${i}`, ratio: i === 1 ? '16x10' : '4x5', kind: i === 1 && s.group === 'video' ? 'video' : 'image', size: i === 1 ? '1600 × 1000' : '1200 × 1500' })}</div>`).join('')}
    </div>
  </div>
</section>` : ''}

<section class="section faq-section is-tinted">
  <div class="container faq-section__grid">
    ${sectionHead({ index: '04', label: 'FAQ', title: `${esc(s.title)}, answered.` })}
    ${faqList(s.faqs)}
  </div>
</section>

<section class="section">
  <div class="container">
    ${sectionHead({ label: 'Related services', title: 'Pairs well with.' })}
    ${worldCards(r, s.related)}
  </div>
</section>

${landingLinks(s.slug, r)}
${s.slug === 'web-ui-ux-design' ? `<section class="section section--tight"><div class="container"><h2 class="h3">Plan before you build</h2><p><a class="link-arrow" href="${r}guides/corporate-website-design-dubai.html">Corporate website design in Dubai ${icon('arrowRight')}</a></p></div></section>` : ''}
${s.slug === 'ai-video' ? `<section class="section section--tight fnext"><div class="container"><h2 class="h3">Before you ask for a quote</h2><p class="fp-links"><a class="link-arrow" href="${r}pricing.html">Prices ${icon('arrowRight')}</a><a class="link-arrow" href="${r}guides/ai-video-production-cost.html">What an AI video costs ${icon('arrowRight')}</a><a class="link-arrow" href="${r}guides/ai-film-brief.html">How to brief an AI film ${icon('arrowRight')}</a><a class="link-arrow" href="${r}guides/ai-advertising-for-uae-businesses.html">AI advertising for UAE businesses ${icon('arrowRight')}</a></p></div></section>

${ctaBand(r, { title: 'Tell us about your film.', lead: 'A few lines are enough: what it is for, who should see it and when it has to be ready.', interest: 'ai-video', text: 'Discuss your film' })}` : ctaBand(r, { interest: s.slug, title: `Ready for ${esc(s.title)}?` })}
`
  };
}
