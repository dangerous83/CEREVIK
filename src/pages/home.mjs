import { workArt, processArt } from '../media.mjs';
import { SITE, SERVICES, PLATFORMS, CLIENT_SITES, SERVICE_GROUPS, WORK } from '../site.mjs';
import { icon, esc, ph, sectionHead, btn, faqList, marquee, label, PETALS, petalMark } from '../helpers.mjs';
import { phoneMock, browserCard } from '../components.mjs';
import { vaultDialog } from './vault.mjs';

const GROUP_COPY = {
  design: ['Brand identity, web and app interfaces, graphic design and ready-made rebrandable websites.', 'Identity or key-visual image', 'image'],
  video: ['Motion graphics, 2D and 3D animation and AI-powered video, made to move people.', 'Animation or AI film still', 'image'],
  media: ['Social media, videography, photography, editing and live weekend workshops.', 'Photo shoot or social content image', 'image']
};

const STEPS = [
  ['Brief', 'We start with your audience, your message and the feeling you want to leave behind.', 'target'],
  ['Script & prompts', 'Scripts, shot lists and prompt systems shaped around your brand world.', 'pen'],
  ['Storyboard', 'Frames are generated, then reviewed and composed by an art director.', 'layers'],
  ['Create', 'Shot-by-shot AI production, directed with intent and checked for consistency.', 'sparkles'],
  ['Human refinement', 'Edit, colour, sound and the small details, finished by hand.', 'eye'],
  ['Delivery', 'Every ratio and language you need, ready to launch the same day.', 'send']
];

const STORY = [
  ['Ideas', 'Every project begins with a clear thought about the audience and the brand.'],
  ['Intelligence', 'AI and expertise shape the idea faster, with more options to explore.'],
  ['Impact', 'Everything converges on one point of focus: work that people remember.']
];

const HOME_FAQ = [
  ['What does an AI advertising specialist media studio do?', 'We combine advertising strategy, design and AI-powered production. That means campaign ideas, AI films and video, graphic design, brand identities, and the websites and platforms that carry them, all under one creative direction.'],
  ['Is AI replacing the creative team?', 'No. AI is part of how we produce. The idea, the direction and the final finish stay human, and our team reviews and refines every frame and layout.'],
  ['How do projects start?', 'Send us a short brief. A strategist replies within one business day to arrange a call, then we share a proposal with scope, timeline and investment.'],
  ['Do you work with brands outside your region?', 'Yes. We are a remote-first studio and work with brands and agencies all over the world.'],
  ['Can you work alongside our in-house team or agency?', 'Of course. We often join in-house teams and agencies as their AI production and design partner.']
];

const workCard = (w, i, r) => `<a class="work-card work-card--rail" href="${r}work.html#${w.cat}" data-cursor="View">
  ${ph({ r, artwork: w.cover || workArt(w.type), caption: 'CEREVIK concept study', label: `Project ${String(i + 1).padStart(2, '0')} cover`, ratio: '4x5', kind: w.cat === 'film' && !w.cover ? 'video' : 'image', size: '1200 × 1500' })}
  <span class="work-card__meta"><span class="work-card__cat">${esc(w.type)}</span><span class="work-card__title">${esc(w.title)}</span><span class="work-card__client">${esc(w.client)}</span></span>
</a>`;

export default {
  path: 'index.html',
  scripts: ['vault-data.js', 'vault.js'],
  faqs: HOME_FAQ,
  title: 'Intelligent Brand Experiences | AI Film, Design & Digital Platforms',
  description: 'CEREVIK is an AI advertising specialist media studio for AI video and film, graphic design, brand identity, websites and digital platforms. Intelligent brand experiences.',
  nav: 'home',
  bodyClass: 'page-home',
  body: r => `
<section class="hero" data-hero>
  <canvas class="silk silk--hero" data-silk="hero" aria-hidden="true"></canvas>
  <div class="hero__veil" aria-hidden="true"></div>
  <div class="container hero__inner">
    <div class="hero__content">
      <div class="hero__label">${label('AI Advertising Specialist Media')}</div>
      <h1 class="display hero__title" aria-label="Intelligent brand experiences.">
        <span class="line" aria-hidden="true"><span>Intelligent brand</span></span>
        <span class="line" aria-hidden="true"><span>experiences.</span></span>
      </h1>
      <p class="hero__lead">CEREVIK is an AI-native creative studio. We direct AI films, design distinctive brands and build the websites and platforms that carry them.</p>
      <div class="hero__actions">
        ${btn({ href: `${r}contact.html`, text: 'Start a project', cls: 'btn--lg btn--magnetic' })}
        <button class="btn btn--ghost btn--lg btn--magnetic" type="button" data-vault-open aria-haspopup="dialog"><span class="btn__ico btn__ico--lead">${icon('play')}</span><span class="btn__text">Realistic AI</span></button>
      </div>
      <div class="hero__meta">
        <button class="chip chip--audio" type="button" data-mood-quick aria-pressed="false"><span class="mood__eq mood__eq--sm" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span data-mood-quick-label>Play the mood</span></button>
        <p class="hero__hint">${icon('sparkles')}<span>Move your cursor through the light. Click for a ripple.</span></p>
      </div>
    </div>
    <ul class="hero__tags" aria-label="What we do">
      <li class="hero__tag hero__tag--a" data-depth="18"><a href="${r}services/ai-video.html">${icon('sparkles')}AI Video</a></li>
      <li class="hero__tag hero__tag--b" data-depth="34"><a href="${r}services/graphic-design.html">${icon('pen')}Graphic Design</a></li>
      <li class="hero__tag hero__tag--c" data-depth="24"><a href="${r}services/web-ui-ux-design.html">${icon('monitor')}Web UI/UX</a></li>
      <li class="hero__tag hero__tag--d" data-depth="44"><a href="${r}services/3d-animation.html">${icon('cube')}3D Animation</a></li>
    </ul>
  </div>
  <a class="hero__scroll" href="#foundation" aria-label="Scroll to the next section"><span class="hero__scroll-line" aria-hidden="true"><i></i></span><span>Scroll</span></a>
</section>

<section class="section intro" id="foundation">
  <div class="container">
    <div class="intro__top">
      <div data-reveal>${label('Foundation', '01')}</div>
      <p class="statement" data-scroll-words>Creativity with a sharper edge. CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.</p>
    </div>
    <div class="intro__grid">
      <aside class="promise is-dark" data-reveal="zoom" data-tilt>
        <span class="promise__petals" aria-hidden="true">${petalMark()}</span>
        <p class="promise__label">The brand promise</p>
        <p class="promise__text">Intelligent Brand Experiences</p>
        <p class="promise__sub">Ideas with intention. Experiences with impact.</p>
      </aside>
      <div class="cols3" data-stagger>
        ${[['Think clearly', 'Start with the audience, the brand and the problem worth solving.'], ['Make distinctively', 'Shape an idea with craft, character and a point of view people recognise.'], ['Deliver intelligently', 'Use expertise and technology to improve the way the work is made.']]
          .map(([t, d], n) => `<article class="col-rule" data-reveal>
          <span class="col-rule__num">0${n + 1}</span>
          <h3 class="h3">${t}</h3>
          <p>${d}</p>
        </article>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

${marquee(['Brand Identity', 'Web UI/UX Design', 'Graphic Design', 'White Label', 'Motion Design', '2D Animation', '3D Animation', 'AI Video', 'Social Media', 'Videography', 'Photography', 'Video Editing', 'Weekend Tutorials'], 'marquee--big')}

<section class="story is-dark" data-story aria-labelledby="story-title">
  <div class="story__sticky">
    <canvas class="silk silk--story" data-silk="page" aria-hidden="true"></canvas>
    <div class="container story__grid">
      <div class="story__text">
        ${label('The symbol', '02')}
        <h2 class="h2" id="story-title">Separate possibilities.<br>A shared direction.</h2>
        <p class="lead">Three expressions move toward one point of focus, the way an idea, intelligence and craft come together in our work.</p>
        <ol class="story__steps">
          ${STORY.map(([t, d], i) => `<li class="story__step${i === 0 ? ' is-on' : ''}" data-story-step><span class="story__num">0${i + 1}</span><span><b>${t}</b><small>${d}</small></span></li>`).join('\n          ')}
        </ol>
      </div>
      <div class="story__art" data-depth="14">
        <span class="story__halo" aria-hidden="true"></span>
        <svg class="story__svg" viewBox="-250 -200 340 380" fill="none" aria-hidden="true">
          ${PETALS.map((d, i) => `<g class="story__petal" data-story-petal="${i}"><path class="story__fill" d="${d}"/><path class="story__line" d="${d}" pathLength="1"/></g>`).join('\n          ')}
          <circle class="story__point" cx="0" cy="0" r="7"/>
        </svg>
        <img class="story__symbol" src="${r}assets/brand/cerevik-symbol.png" alt="" width="267" height="273" loading="lazy">
      </div>
    </div>
    <div class="story__progress" aria-hidden="true"><i data-story-bar></i></div>
  </div>
</section>

<section class="section capabilities" id="services">
  <div class="container">
    ${sectionHead({ index: '03', label: 'Capabilities', title: 'Everything a brand needs to be remembered.', lead: 'Thirteen services across design, video and media, all under one creative direction.' })}
    <div class="acc" data-acc data-reveal>
      ${SERVICE_GROUPS.map((g, i) => {
        const [copy, phLabel, kind] = GROUP_COPY[g.id];
        const list = SERVICES.filter(s => s.group === g.id);
        return `<article class="acc__panel${i === 0 ? ' is-open' : ''}" data-acc-panel>
        <div class="acc__media">${ph({ r, artwork: g.id === 'design' ? 'brand' : g.id === 'video' ? 'animation-capability' : 'production', label: phLabel, ratio: '4x5', kind, size: '1200 × 1500' })}</div>
        <button class="acc__toggle" type="button" aria-expanded="${i === 0}" aria-controls="acc-body-${g.id}">
          <span class="acc__num">0${i + 1}</span>
          <span class="acc__title">${esc(g.title)}</span>
          <span class="acc__plus" aria-hidden="true">${icon('plus')}</span>
        </button>
        <div class="acc__body" id="acc-body-${g.id}">
          <p>${copy}</p>
          <ul class="acc__links">${list.map(s => `<li><a href="${r}services/${s.slug}.html">${icon(s.icon)}<span>${esc(s.title)}</span>${icon('arrowRight', 'acc__arrow')}</a></li>`).join('')}</ul>
        </div>
      </article>`;
      }).join('\n      ')}
    </div>
    <div class="center-actions" data-reveal>${btn({ href: `${r}services.html`, text: 'Explore all services', variant: 'ghost', cls: 'btn--magnetic' })}</div>
  </div>
</section>

<section class="section showreel is-tinted" aria-labelledby="reel-title">
  <div class="container">
    <header class="section-head">
      <div class="section-head__meta">
        <div data-reveal>${label('Showreel 2026', '04')}</div>
        <h2 class="h2" id="reel-title" data-reveal="words">Directed by an idea. Refined by judgement.</h2>
      </div>
      <p class="lead" data-reveal>AI is part of how we produce. The quality of the idea and the experience it creates remain the measure of the work.</p>
    </header>
  </div>
  <div class="showreel__stage" data-reel-scale>
    <button class="showreel__frame" type="button" data-reel-open data-follow-area aria-label="Play the CEREVIK showreel">
      <figure class="ph ph--21x9 ph--video" data-ph="video">
        <img src="https://drive.google.com/thumbnail?id=${SITE.showreelDriveId}&amp;sz=w2560" alt="Still from the CEREVIK showreel 2026" width="2560" height="1440" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-reel-thumb>
      </figure>
      <span class="follow-pill" data-follow aria-hidden="true">${icon('play')}<span>Play showreel</span></span>
    </button>
  </div>
  <div class="container">
    <div class="stats" data-stagger>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="4">0</span>K</p><p class="stat__label">Masters as standard</p></div>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="6">0</span>+</p><p class="stat__label">Formats from one idea</p></div>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="100">0</span>%</p><p class="stat__label">Frames reviewed by people</p></div>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="1">0</span> day</p><p class="stat__label">To reply to every brief</p></div>
    </div>
  </div>
</section>

<section class="hpin is-dark" data-hpin aria-labelledby="process-title">
  <div class="hpin__sticky">
    <canvas class="silk silk--hpin" data-silk="band" aria-hidden="true"></canvas>
    <div class="container hpin__head">
      <div>${label('How we work', '05')}<h2 class="h2" id="process-title">From a first idea to a finished film.</h2></div>
      <p class="lead">Generative tools with human direction at every step. Scroll to follow a production from brief to launch.</p>
    </div>
    <div class="hpin__viewport">
      <ol class="hpin__track" data-hpin-track>
        ${STEPS.map(([t, d, ic], i) => `<li class="step-card" data-tilt>
          <span class="step-card__top"><span class="step-card__num">0${i + 1}</span><span class="step-card__ico">${icon(ic)}</span></span>
          ${ph({ r, artwork: processArt(t), label: `${t} frame`, ratio: '16x10', kind: 'image', size: '1600 × 1000' })}
          <h3 class="step-card__title">${t}</h3>
          <p>${d}</p>
        </li>`).join('\n        ')}
        <li class="step-card step-card--end">
          <img src="${r}assets/brand/cerevik-symbol.png" alt="" width="267" height="273" loading="lazy">
          <p class="step-card__title">Ready to launch.</p>
          ${btn({ href: `${r}contact.html`, text: 'Start a project', cls: 'btn--magnetic' })}
        </li>
      </ol>
    </div>
    <div class="container"><div class="hpin__progress" aria-hidden="true"><i data-hpin-bar></i></div></div>
  </div>
</section>

<section class="section work-home" aria-labelledby="work-title">
  <div class="container">
    <header class="section-head">
      <div class="section-head__meta">
        <div data-reveal>${label('Selected work', '06')}</div>
        <h2 class="h2" id="work-title" data-reveal="words">Work that earns attention.</h2>
      </div>
      <div class="section-head__side" data-reveal>
        <p class="lead">AI films, identities, campaigns and digital builds. Explore concept studies across our creative disciplines.</p>
        <div class="rail-nav"><button class="icon-btn" type="button" data-rail-prev="work" aria-label="Previous projects">${icon('arrowRight')}</button><button class="icon-btn" type="button" data-rail-next="work" aria-label="Next projects">${icon('arrowRight')}</button></div>
      </div>
    </header>
  </div>
  <div class="rail" data-rail="work" data-cursor="Drag">
    <div class="rail__track">
      ${WORK.slice(0, 8).map((w, i) => workCard(w, i, r)).join('\n      ')}
    </div>
  </div>
  <div class="container center-actions" data-reveal>${btn({ href: `${r}work.html`, text: 'View all work', variant: 'ghost', cls: 'btn--magnetic' })}</div>
</section>

<section class="section platform-home is-tinted">
  <div class="container platform-home__grid">
    <div class="platform-home__text">
      <div data-reveal>${label('Digital Platform', '07')}</div>
      <h2 class="h2" data-reveal="words">A studio in your pocket.</h2>
      <p class="lead" data-reveal>Our platforms keep creative work moving, from the first review to the approved master and every asset after it.</p>
      <ul class="platform-list" data-stagger>
        ${PLATFORMS.map(p => `<li data-reveal><a href="${r}platforms/${p.slug}.html">
          <span class="platform-list__ico">${icon(p.icon)}</span>
          <span class="platform-list__txt"><b>${esc(p.title)}</b><small>${esc(p.menu)}</small></span>
          ${icon('arrowRight', 'platform-list__arrow')}
        </a></li>`).join('\n        ')}
      </ul>
    </div>
    <div class="platform-home__device" data-reveal="zoom">${phoneMock(r)}</div>
  </div>
</section>

<section class="section craft">
  <div class="container">
    ${sectionHead({ index: '08', label: 'Craft', title: 'From a gesture to a recognisable form.', lead: 'Drag the handle to compare the first sketch with the finished, AI-assisted and hand-refined result.' })}
    <div class="compare" data-compare data-reveal="zoom">
      <div class="compare__layer compare__layer--after">${ph({ r, artwork: 'sculpture', label: 'After: final render', ratio: '21x9', size: '2520 × 1080' })}<span class="compare__tag compare__tag--r">Final</span></div>
      <div class="compare__layer compare__layer--before" data-compare-before>${ph({ r, artwork: 'sketch', label: 'Before: concept sketch', ratio: '21x9', size: '2520 × 1080', cls: 'ph--sketch' })}<span class="compare__tag">Sketch</span></div>
      <div class="compare__handle" data-compare-handle aria-hidden="true"><span>${icon('arrowRight')}${icon('arrowRight')}</span></div>
      <label class="sr-only" for="compare-range">Comparison position</label>
      <input class="compare__range" id="compare-range" type="range" min="0" max="100" value="50" data-compare-range>
    </div>
  </div>
</section>

<section class="section clients-home" aria-labelledby="clients-title">
  <div class="container">
    <header class="section-head">
      <div class="section-head__meta">
        <div data-reveal>${label('Client websites', '09')}</div>
        <h2 class="h2" id="clients-title" data-reveal="words">Launched, live and loved by their teams.</h2>
      </div>
      <div class="section-head__side" data-reveal>
        <p class="lead">Fast, accessible websites for brands across industries, designed to be simple to update.</p>
        <div class="rail-nav"><button class="icon-btn" type="button" data-rail-prev="sites" aria-label="Previous websites">${icon('arrowRight')}</button><button class="icon-btn" type="button" data-rail-next="sites" aria-label="Next websites">${icon('arrowRight')}</button></div>
      </div>
    </header>
  </div>
  <div class="rail" data-rail="sites" data-cursor="Drag">
    <div class="rail__track">
      ${CLIENT_SITES.map(s => browserCard(s, r)).join('\n      ')}
    </div>
  </div>
  <div class="container center-actions">${btn({ href: `${r}client-websites.html`, text: 'View all client websites', variant: 'ghost', cls: 'btn--magnetic' })}</div>
</section>

<section class="section section--tight logos">
  <div class="container"><div class="logos__label">${label('Trusted by ambitious brands')}</div></div>
  <div class="marquee marquee--logos" data-marquee aria-label="Client logos">
    <div class="marquee__track"><div class="marquee__row">${Array.from({ length: 8 }, (_, i) => `<span class="logo-slot">${petalMark()}Client logo ${String(i + 1).padStart(2, '0')}</span>`).join('')}</div><div class="marquee__row" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<span class="logo-slot">${petalMark()}Client logo ${String(i + 1).padStart(2, '0')}</span>`).join('')}</div></div>
  </div>
</section>

<section class="section brief" id="brief">
  <div class="container">
    <div class="brief__card" data-reveal="zoom">
      <canvas class="silk silk--brief" data-silk="band" aria-hidden="true"></canvas>
      <div class="brief__text">
        ${label('Start a project', '10')}
        <h2 class="h2">Let’s make something worth remembering.</h2>
        <p class="lead">Tell us who you are and what you have in mind. You can add the details on the next screen.</p>
        <ul class="brief__points">
          <li>${icon('message')}<span><b>A reply within one business day</b>From a real strategist, not a bot.</span></li>
          <li>${icon('target')}<span><b>A clear proposal</b>Scope, timeline and investment, in plain words.</span></li>
          <li>${icon('check')}<span><b>No obligation</b>A first conversation is always free.</span></li>
        </ul>
      </div>
      <form class="quick-form" data-quick-brief novalidate>
        <p class="quick-form__title">Quick start</p>
        <div class="field">
          <label for="qb-name">Your name</label>
          <input id="qb-name" name="name" type="text" autocomplete="name" maxlength="80" required placeholder="Jane Doe">
        </div>
        <div class="field">
          <label for="qb-email">Email</label>
          <input id="qb-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" required placeholder="you@company.com">
        </div>
        <div class="field">
          <label for="qb-service">I’m interested in</label>
          <select id="qb-service" name="service" required>
            <option value="">Choose a service…</option>
            ${SERVICES.map(s => `<option value="${s.slug}">${esc(s.title)}</option>`).join('')}
            <option value="platform">Digital Platform</option>
            <option value="other">Something else</option>
          </select>
        </div>
        <input class="hp" type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="quick-form__err" role="alert" data-qb-error></p>
        <button class="btn btn--primary btn--block btn--lg" type="submit"><span class="btn__text">Continue</span><span class="btn__ico">${icon('arrowRight')}</span></button>
        <p class="quick-form__note">Takes about two minutes. No spam, ever.</p>
      </form>
    </div>
  </div>
</section>

<section class="section faq-section">
  <div class="container faq-section__grid">
    ${sectionHead({ index: '11', label: 'Questions', title: 'Good questions, clear answers.', lead: 'Still curious? Ask the assistant in the corner, or write to us directly.' })}
    ${faqList(HOME_FAQ)}
  </div>
</section>

${vaultDialog()}
`
};
