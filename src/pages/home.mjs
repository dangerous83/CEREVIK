import { SERVICES, PLATFORMS, CLIENT_SITES, SERVICE_GROUPS } from '../site.mjs';
import { icon, esc, ph, sectionHead, btn, faqList, marquee } from '../helpers.mjs';
import { phoneMock, browserCard } from '../components.mjs';

const PIPELINE = [
  { t: 'Brief', d: 'Audience, message, emotion', lines: ['$ cerevik brief --new', '› client ............ [ your brand ]', '› audience .......... defined ✓', '› message ........... one clear idea ✓', '› emotion ........... curiosity → trust ✓', '✔ brief locked · human sign-off'] },
  { t: 'Script & prompts', d: 'Story, shots, prompt systems', lines: ['$ cerevik script --from brief', '› scenes ............ 12', '› prompt system ..... brand-tuned v3', '› style lock ........ #99EFD6 · #51D9B8 · #05916F', '✔ shot prompts compiled'] },
  { t: 'Storyboard', d: 'Frames reviewed by an art director', lines: ['$ cerevik board --frames 12', '› generating frames . ██████████ 100%', '› art director ...... 3 notes applied', '› composition ....... approved ✓', '✔ storyboard locked'] },
  { t: 'Generate', d: 'Shot-by-shot AI production', lines: ['$ cerevik render --shots 12 --res 4k', '› shot 01/12 ........ ✓', '› shot 06/12 ........ ✓', '› shot 12/12 ........ ✓', '› consistency ....... checked ✓', '✔ raw sequence ready'] },
  { t: 'Human refinement', d: 'Edit, colour, sound, detail', lines: ['$ cerevik refine --edit --grade --sound', '› edit .............. 30s master', '› colour ............ graded', '› artefacts ......... fixed by hand ✓', '✔ creative director sign-off'] },
  { t: 'Delivery', d: 'Every format, verified', lines: ['$ cerevik deliver --all-formats', '› ratios ............ 16:9 · 9:16 · 1:1 · 4:5', '› languages ......... 4 versions', '› integrity ......... sha-256 verified ✓', '✔ delivered · ready to launch'] }
];

const HOME_FAQ = [
  ['What does an AI advertising specialist media studio do?', 'We combine advertising strategy, design and AI-powered production. That means campaign ideas, AI films and video, graphic design, brand identities, and the websites and platforms that carry them — under one creative direction.'],
  ['Is AI replacing the creative team?', 'No. AI is part of our production method. The quality of the idea, the direction and the final finish remain human — every frame and layout is reviewed and refined by our team.'],
  ['How do projects start?', 'Send a secure brief. A strategist replies within one business day to schedule a short call, then we share a proposal with scope, timeline and investment.'],
  ['Do you work with brands outside your region?', 'Yes. We are a remote-first studio and collaborate with brands and agencies worldwide.'],
  ['Can you work alongside our in-house team or agency?', 'Absolutely. We often plug in as the AI production and design partner for in-house teams and agencies.']
];

export default {
  path: 'index.html',
  title: 'Intelligent Brand Experiences | AI Film, Design & Digital Platforms',
  description: 'CEREVIK is an AI advertising specialist media studio — AI video and film, graphic design, brand identity, websites and digital platforms. Intelligent brand experiences.',
  nav: 'home',
  bodyClass: 'page-home',
  scripts: ['symbol-points.js', 'hero.js'],
  body: r => `
<section class="hero" data-hero>
  <div class="hero__bg" aria-hidden="true"><span class="hero__glow hero__glow--a"></span><span class="hero__glow hero__glow--b"></span><span class="hero__grid"></span></div>
  <canvas class="hero__canvas" data-hero-canvas aria-hidden="true"></canvas>
  <div class="hud" aria-hidden="true">
    <span class="hud__corner hud__corner--tl"></span><span class="hud__corner hud__corner--tr"></span><span class="hud__corner hud__corner--bl"></span><span class="hud__corner hud__corner--br"></span>
    <div class="hud__readout hud__readout--tl"><span>SYS://CEREVIK.AI</span><span>MODE · <b data-hud-mode>CONVERGENCE</b></span></div>
    <div class="hud__readout hud__readout--tr"><span>NODES <b data-hud-count>0000</b></span><span>FPS <b data-hud-fps>--</b></span></div>
    <div class="hud__readout hud__readout--br"><span>X <b data-hud-x>000</b> · Y <b data-hud-y>000</b></span><span>Move · click to pulse</span></div>
  </div>
  <div class="container hero__inner">
    <div class="hero__content">
      <p class="eyebrow hero__label"><span class="pulse-dot"></span><span data-scramble>AI Advertising Specialist Media</span></p>
      <h1 class="display hero__title">
        <span class="line"><span>Intelligent</span></span>
        <span class="line"><span>brand</span></span>
        <span class="line"><span class="text-grad">experiences.</span></span>
      </h1>
      <p class="hero__rotator"><span class="hero__prompt">&gt; now rendering:</span> <span class="hero__rot" data-rotate="AI commercials|brand films|visual identities|ad campaigns|websites &amp; platforms">AI commercials</span><span class="caret" aria-hidden="true"></span></p>
      <p class="hero__lead">CEREVIK is an AI-native creative studio. We direct AI films, design distinctive brand systems and build the websites and platforms that carry them.</p>
      <div class="hero__actions">
        ${btn({ href: `${r}contact.html`, text: 'Start a project', cls: 'btn--lg btn--magnetic' })}
        <button class="btn btn--ghost btn--lg" type="button" data-reel-open><span class="btn__ico btn__ico--lead">${icon('play')}</span><span class="btn__text">Play showreel</span></button>
      </div>
      <div class="hero__meta">
        <button class="chip chip--audio" type="button" data-mood-quick aria-pressed="false"><span class="mood__eq mood__eq--sm" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span data-mood-quick-label>Enable AI ambience</span></button>
        <ul class="hero__pillars" aria-label="Ideas, intelligence, impact"><li>Ideas</li><li>Intelligence</li><li>Impact</li></ul>
      </div>
    </div>
  </div>
  <a class="hero__scroll" href="#manifesto"><span>Scroll</span><i aria-hidden="true"></i></a>
</section>

${marquee(['AI Video Production', 'AI Films & Commercials', 'Graphic Design', 'Brand Identity', 'Motion & 3D', 'AI Advertising', 'Social Content', 'Websites & Platforms'], 'marquee--band')}

<section class="section manifesto" id="manifesto">
  <div class="container">
    <p class="eyebrow" data-reveal><span class="eyebrow__index">01</span><span data-scramble>Foundation</span></p>
    <p class="manifesto__text" data-scroll-words>Creativity with a sharper edge. CEREVIK connects advertising thinking, design and intelligent production to build brand experiences that feel clear, distinctive and relevant.</p>
    <div class="pillars" data-stagger>
      ${[['Think clearly', 'Start with the audience, the brand and the problem worth solving.', 'target'], ['Make distinctively', 'Shape an idea with craft, character and a recognisable point of view.', 'pen'], ['Deliver intelligently', 'Use expertise and technology to improve the way the work is made.', 'cpu']]
        .map(([t, d, i], n) => `<article class="pillar spotlight" data-reveal>
        <span class="pillar__num">0${n + 1}</span>
        <span class="pillar__ico">${icon(i)}</span>
        <h3 class="h3">${t}</h3>
        <p>${d}</p>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section reel-band is-dark">
  <div class="container">
    <div class="reel-band__head">
      <div data-reveal>
        <p class="eyebrow"><span class="eyebrow__index">02</span><span data-scramble>Showreel 2026</span></p>
        <h2 class="h2" data-reveal="words">Directed by an idea.<br><span class="text-grad">Refined by judgement.</span></h2>
      </div>
      <p class="lead" data-reveal>AI is part of the production method. The quality of the idea and the final experience remain the measure of the work.</p>
    </div>
    <button class="reel-band__frame" type="button" data-reel-open aria-label="Play the CEREVIK showreel" data-reveal="zoom">
      ${ph({ label: 'Showreel cover frame — your best AI film still', ratio: '21x9', kind: 'video', size: '2520 × 1080' })}
      <span class="play-orb" aria-hidden="true">
        <svg class="play-orb__text" viewBox="0 0 200 200"><defs><path id="orbPath" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"/></defs><text><textPath href="#orbPath">PLAY SHOWREEL • PLAY SHOWREEL • PLAY SHOWREEL • </textPath></text></svg>
        <span class="play-orb__btn">${icon('play')}</span>
      </span>
    </button>
    <div class="stats" data-stagger>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="4">0</span>K</p><p class="stat__label">Masters as standard</p></div>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="6">0</span>+</p><p class="stat__label">Formats from one idea</p></div>
      <div class="stat" data-reveal><p class="stat__num"><span data-count="100">0</span>%</p><p class="stat__label">Human-reviewed frames</p></div>
      <div class="stat" data-reveal><p class="stat__num">24/7</p><p class="stat__label">Intelligent render pipeline</p></div>
    </div>
  </div>
</section>

<section class="section services-home" id="services">
  <div class="container">
    ${sectionHead({ index: '03', label: 'Capabilities', title: 'Everything a brand needs<br>to be <span class="text-grad">remembered.</span>', lead: 'Eight specialist services, one creative direction. Mastered in AI film and graphic design — delivered across websites and platforms.' })}
    <div class="bento" data-stagger>
      ${SERVICES.map((s, i) => `<a class="svc-card spotlight${i === 0 ? ' svc-card--feature' : ''}${i === 7 ? ' svc-card--wide' : ''}" href="${r}services/${s.slug}.html" data-reveal${i === 0 ? '' : ' data-tilt'}>
        <span class="svc-card__top"><span class="svc-card__num">${String(i + 1).padStart(2, '0')}</span><span class="svc-card__group">${esc(SERVICE_GROUPS.find(g => g.id === s.group).title)}</span></span>
        ${i === 0 ? ph({ label: 'AI video still or looping reel', ratio: '16x9', kind: 'video', size: '1600 × 900', cls: 'svc-card__media' }) : ''}
        <span class="svc-card__ico">${icon(s.icon)}</span>
        <span class="svc-card__body"><h3 class="svc-card__title">${esc(s.title)}</h3><p class="svc-card__desc">${esc(s.menu)}</p></span>
        <span class="svc-card__more">Explore ${icon('arrowRight')}</span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section pipeline is-dark" data-pipeline>
  <div class="container">
    ${sectionHead({ index: '04', label: 'Intelligent production', title: 'From prompt<br>to <span class="text-grad">premiere.</span>', lead: 'Generative tools with human direction at every step. Click through a live production — or let it run on its own.' })}
    <div class="pipeline__grid" data-reveal>
      <div class="pipeline__steps" role="tablist" aria-label="Production pipeline steps">
        ${PIPELINE.map((s, i) => `<button class="pipeline__step" type="button" role="tab" id="pl-tab-${i}" aria-controls="pl-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-step="${i}">
          <span class="pipeline__num">${String(i + 1).padStart(2, '0')}</span>
          <span class="pipeline__txt"><b>${s.t}</b><small>${s.d}</small></span>
          <span class="pipeline__bar"><i></i></span>
        </button>`).join('\n        ')}
      </div>
      <div class="pipeline__screen" id="pl-panel" role="tabpanel" aria-live="polite">
        <div class="term">
          <div class="term__bar"><span class="term__dots"><i></i><i></i><i></i></span><span class="term__title">cerevik-pipeline — production.log</span><span class="term__live"><span class="pulse-dot"></span>LIVE</span></div>
          <pre class="term__body" data-term></pre>
        </div>
        <div class="pipeline__preview">
          ${ph({ label: 'Pipeline preview frame', ratio: '16x9', kind: 'image', size: '1600 × 900' })}
          <div class="pipeline__overlay"><span data-pl-label>STEP 01 · BRIEF</span><span class="pipeline__render"><i data-pl-progress></i></span></div>
        </div>
      </div>
    </div>
    <script type="application/json" data-pipeline-script>${JSON.stringify(PIPELINE.map(p => ({ t: p.t, lines: p.lines })))}</script>
  </div>
</section>

<section class="section work-home">
  <div class="container">
    ${sectionHead({ index: '05', label: 'Selected work', title: 'Work that earns<br><span class="text-grad">attention.</span>', lead: 'A selection of AI films, identities, campaigns and digital builds. Replace these frames with your latest projects.' })}
    <div class="work-grid work-grid--home" data-stagger>
      ${[['AI commercial', 'film', 'wide'], ['Identity system', 'brand', 'tall'], ['Campaign key visual', 'design', ''], ['Website launch', 'web', '']].map(([t, c, sz], i) => `<a class="work-card${sz ? ' work-card--' + sz : ''}" href="${r}work.html#${c}" data-reveal>
        ${ph({ label: `Project ${String(i + 1).padStart(2, '0')} — cover image`, ratio: sz === 'tall' ? '3x4' : sz === 'wide' ? '16x9' : '4x3', kind: c === 'film' ? 'video' : 'image', size: sz === 'tall' ? '1200 × 1600' : '1600 × 1200' })}
        <span class="work-card__overlay"><span class="work-card__cat">${t}</span><span class="work-card__title">Project title</span><span class="work-card__client">Client name ${icon('arrowUpRight')}</span></span>
      </a>`).join('\n      ')}
    </div>
    <div class="center-actions" data-reveal>${btn({ href: `${r}work.html`, text: 'View all work', variant: 'ghost' })}</div>
  </div>
</section>

<section class="section platform-home is-tinted">
  <div class="container platform-home__grid">
    <div class="platform-home__text">
      <p class="eyebrow" data-reveal><span class="eyebrow__index">06</span><span data-scramble>Digital Platform</span></p>
      <h2 class="h2" data-reveal="words">A studio<br><span class="text-grad">in your pocket.</span></h2>
      <p class="lead" data-reveal>Our platforms keep creative work moving — from the first review to the final approved master, and every asset after it.</p>
      <ul class="platform-list" data-stagger>
        ${PLATFORMS.map(p => `<li data-reveal><a href="${r}platforms/${p.slug}.html">
          <span class="platform-list__ico">${icon(p.icon)}</span>
          <span><b>${esc(p.title)}</b><small>${esc(p.menu)}</small></span>
          <span class="badge">${esc(p.status)}</span>
          ${icon('arrowRight', 'platform-list__arrow')}
        </a></li>`).join('\n        ')}
      </ul>
    </div>
    <div class="platform-home__device" data-reveal="zoom">${phoneMock(r)}</div>
  </div>
</section>

<section class="section craft">
  <div class="container">
    ${sectionHead({ index: '07', label: 'Craft', title: 'From a gesture to a<br><span class="text-grad">recognisable form.</span>', lead: 'Drag to compare the first sketch with the finished, AI-assisted and human-refined result.' })}
    <div class="compare" data-compare data-reveal="zoom">
      <div class="compare__layer compare__layer--after">${ph({ label: 'AFTER — final render', ratio: '21x9', size: '2520 × 1080' })}<span class="compare__tag compare__tag--r">Final</span></div>
      <div class="compare__layer compare__layer--before" data-compare-before>${ph({ label: 'BEFORE — concept sketch', ratio: '21x9', size: '2520 × 1080', cls: 'ph--sketch' })}<span class="compare__tag">Sketch</span></div>
      <div class="compare__handle" data-compare-handle aria-hidden="true"><span>${icon('chevronDown')}${icon('chevronDown')}</span></div>
      <label class="sr-only" for="compare-range">Comparison position</label>
      <input class="compare__range" id="compare-range" type="range" min="0" max="100" value="50" data-compare-range>
    </div>
  </div>
</section>

<section class="section clients-home">
  <div class="container">
    ${sectionHead({ index: '08', label: 'Client websites', title: 'Launched, live and<br><span class="text-grad">built to perform.</span>', lead: 'Fast, secure, accessible websites for brands across industries.' })}
  </div>
  <div class="h-scroll" data-hscroll>
    <div class="h-scroll__track">
      ${CLIENT_SITES.slice(0, 6).map(s => browserCard(s, r)).join('\n      ')}
    </div>
  </div>
  <div class="container center-actions">${btn({ href: `${r}client-websites.html`, text: 'View all client websites', variant: 'ghost' })}</div>
</section>

<section class="section section--tight logos">
  <div class="container"><p class="logos__label eyebrow"><span data-scramble>Trusted by ambitious brands</span></p></div>
  <div class="marquee marquee--logos" aria-label="Client logos">
    <div class="marquee__track"><div class="marquee__row">${Array.from({ length: 8 }, (_, i) => `<span class="logo-slot">${icon('sparkles')}Client logo ${String(i + 1).padStart(2, '0')}</span>`).join('')}</div><div class="marquee__row" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<span class="logo-slot">${icon('sparkles')}Client logo ${String(i + 1).padStart(2, '0')}</span>`).join('')}</div></div>
  </div>
</section>

<section class="section brief-cta is-dark" id="brief">
  <div class="container brief-cta__grid">
    <div class="brief-cta__text">
      <p class="eyebrow" data-reveal><span class="eyebrow__index">09</span><span data-scramble>Secure brief</span></p>
      <h2 class="h2" data-reveal="words">Initialise your<br><span class="text-grad">next project.</span></h2>
      <p class="lead" data-reveal>Three fields to begin. Your details stay in this browser until you complete the full brief on the next screen.</p>
      <ul class="sec-list" data-stagger>
        <li data-reveal>${icon('lock')}<span><b>Encrypted in transit</b>Submitted over HTTPS only.</span></li>
        <li data-reveal>${icon('shield')}<span><b>Bot shield</b>Honeypot and time-trap filtering.</span></li>
        <li data-reveal>${icon('eye')}<span><b>Private by default</b>No tracking cookies, ever.</span></li>
      </ul>
    </div>
    <form class="console-form" data-quick-brief novalidate data-reveal="zoom">
      <div class="console-form__bar"><span class="term__dots"><i></i><i></i><i></i></span><span>secure-brief.sh</span><span class="console-form__lock">${icon('lock')} SECURE</span></div>
      <div class="console-form__body">
        <p class="console-form__line"><span class="ok">●</span> channel ready · session <b data-session-id>········</b></p>
        <div class="field field--console">
          <label for="qb-name">&gt; name</label>
          <input id="qb-name" name="name" type="text" autocomplete="name" maxlength="80" required placeholder="Your full name">
          <span class="field__state" aria-hidden="true"></span>
        </div>
        <div class="field field--console">
          <label for="qb-email">&gt; email</label>
          <input id="qb-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" required placeholder="you@company.com">
          <span class="field__state" aria-hidden="true"></span>
        </div>
        <div class="field field--console">
          <label for="qb-service">&gt; service</label>
          <select id="qb-service" name="service" required>
            <option value="">Select a service…</option>
            ${SERVICES.map(s => `<option value="${s.slug}">${esc(s.title)}</option>`).join('')}
            <option value="platform">Digital Platform</option>
            <option value="other">Something else</option>
          </select>
          <span class="field__state" aria-hidden="true"></span>
        </div>
        <input class="hp" type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="console-form__err" role="alert" data-qb-error></p>
        <button class="btn btn--primary btn--block btn--lg" type="submit"><span class="btn__text">Begin secure brief</span><span class="btn__ico">${icon('arrowRight')}</span></button>
      </div>
    </form>
  </div>
</section>

<section class="section faq-section">
  <div class="container faq-section__grid">
    ${sectionHead({ index: '10', label: 'Questions', title: 'Good questions,<br><span class="text-grad">clear answers.</span>', lead: 'Still curious? Ask the assistant in the corner, or write to us directly.' })}
    ${faqList(HOME_FAQ)}
  </div>
</section>
`
};
