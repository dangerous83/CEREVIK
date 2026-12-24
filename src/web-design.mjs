import { CLIENT_SITES } from './site.mjs';
import { esc, icon, btn, label, plain, sectionHead } from './helpers.mjs';

/* The Web UI/UX Design page. One demo product page is used three times: taken
   apart in layers, seen through an X-ray lens, and restyled by the visitor.
   Styles: assets/css/web-design.css, behaviour: assets/js/web-design.js.
   "Murmur" is an invented brand that exists only for this demo. */

export const DEMO = {
  en: { brand: 'Murmur', n1: 'Sound', n2: 'Design', n3: 'Compare', bag: 'Bag', eyebrow: 'Murmur One', t1: 'Hear less.', t2: 'Feel more.', text: 'Headphones that learn the room, then quietly take it away.', buy: 'Add to bag', listen: 'Listen', price: '$349', c1: 'Adaptive quiet', b1: 'Follows the noise around you.', c2: '40 hours', b2: 'A working week on one charge.', c3: 'Three finishes', b3: 'Forest, sand and ink.' },
  ar: { brand: 'Murmur', n1: 'الصوت', n2: 'التصميم', n3: 'قارن', bag: 'الحقيبة', eyebrow: 'Murmur One', t1: 'اسمع أقل.', t2: 'اشعر أكثر.', text: 'سماعات تتعرف على المكان ثم تُسكت ضجيجه بهدوء.', buy: 'أضف إلى الحقيبة', listen: 'استمع', price: '$349', c1: 'هدوء ذكي', b1: 'يتبع الضجيج من حولك.', c2: '40 ساعة', b2: 'أسبوع عمل بشحنة واحدة.', c3: 'ثلاثة ألوان', b3: 'غابي ورملي وحبري.' }
};

// live: real buttons for the playground, plain text for the decorative copies.
function demo(r, { live = false, cls = '' } = {}) {
  const t = key => `<span data-t="${key}">${esc(DEMO.en[key])}</span>`, b = live ? ['button type="button"', 'button'] : ['span', 'span'];
  return `<div class="demo${cls ? ' ' + cls : ''}" data-mode="dark"${live ? ' data-live' : ''}>
    <div class="demo__nav" data-spec="Navigation"><span class="demo__logo"><i></i>${t('brand')}</span><span class="demo__links">${t('n1')}${t('n2')}${t('n3')}</span><span class="demo__bag">${t('bag')}<b data-bag>0</b></span></div>
    <div class="demo__hero">
      <div class="demo__copy">
        <p class="demo__eyebrow" data-spec="Label">${t('eyebrow')}</p>
        <p class="demo__title" data-spec="Headline">${t('t1')}<br>${t('t2')}</p>
        <p class="demo__text" data-spec="Text">${t('text')}</p>
        <div class="demo__buy"><${b[0]} class="demo__btn" data-spec="Button"${live ? ' data-buy' : ''}>${t('buy')}<i class="fx fx--ring"></i><i class="fx fx--cursor"><svg viewBox="0 0 20 24" aria-hidden="true"><path d="M2 1.500 18 14l-7.300.8 3.900 7.200-3.200 1.600-3.800-7.300L2 21.500z"/></svg></i></${b[1]}><${b[0]} class="demo__ghost" data-spec="Quiet button"${live ? ' data-listen' : ''}><i class="demo__play"></i>${t('listen')}</${b[1]}><span class="demo__price">${t('price')}</span></div>
      </div>
      <div class="demo__photo" data-spec="Picture"><img src="${r}assets/img/editorial/phone-campaign.webp" alt="" width="1680" height="945" loading="lazy" decoding="async"><span class="fx fx--toast"><i></i><b></b></span></div>
    </div>
    <div class="demo__cards">
      <div class="demo__card" data-spec="Card"><span class="demo__wave">${'<i></i>'.repeat(18)}</span><b>${t('c1')}</b><small>${t('b1')}</small></div>
      <div class="demo__card"><span class="demo__ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" pathLength="100"/></svg></span><b>${t('c2')}</b><small>${t('b2')}</small></div>
      <div class="demo__card"><span class="demo__dots"><i></i><i></i><i></i></span><b>${t('c3')}</b><small>${t('b3')}</small></div>
    </div>
  </div>`;
}

const LAYERS = [['base', 'Canvas'], ['grid', 'Grid'], ['wire', 'Wireframe'], ['look', 'Colour & image'], ['type', 'Words'], ['play', 'Motion']];

export function explodedHero(s, group, r) {
  return `<section class="apart is-dark" data-apart aria-labelledby="apart-title">
  <div class="apart__stage" data-apart-stage>
    <div class="apart__floor" aria-hidden="true"></div>
    <div class="apart__space" aria-hidden="true">
      <div class="stack" data-stack>
        ${LAYERS.map(([id, name]) => `<div class="layer layer--${id}" data-layer="${id}"><span class="layer__name">${esc(name)}</span>${id === 'base' ? '' : id === 'grid' ? `<div class="layer__cols">${'<i></i>'.repeat(12)}</div>` : demo(r)}</div>`).join('\n        ')}
        <div class="layer layer--xray" data-xray><div class="xray" data-blueprint></div><i class="xray__lens" data-lens></i></div>
      </div>
    </div>
    <div class="container apart__title" data-apart-title>
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}services.html">Services</a></li><li><span aria-current="page">${esc(s.title)}</span></li></ol></nav>
      ${label(s.phrase || group.title)}
      <h1 class="display display--page" id="apart-title">${plain(s.h1)}</h1>
      <p class="page-hero__lead">${esc(s.intro)}</p>
      <div class="page-hero__actions">${btn({ href: '#process', text: 'Take it apart', ico: 'layers', attrs: 'data-apart-go' })}${btn({ href: '#playground', text: 'Design it yourself', variant: 'ghost', ico: 'pen' })}</div>
    </div>
    <div class="container apart__process" id="process" data-apart-process>
      <div class="apart__text">
        ${label('Process', '01')}
        <h2 class="h2">What holds a good page together.</h2>
        <ol class="apart__steps">
          ${s.process.map(([t, d], i) => `<li data-apart-step${i ? '' : ' class="is-on"'}><span>0${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('\n          ')}
        </ol>
      </div>
    </div>
    <p class="apart__hint" data-apart-hint>${icon('scan')}<span>Move across the page to see the blueprint underneath.</span></p>
  </div>
</section>`;
}

const range = (name, text, min, max, value, step, unit) => `<label class="dial"><span>${text}<output data-out="${name}">${value}${unit}</output></span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-dial="${name}" data-unit="${unit}"></label>`;
const pick = (name, text, options, on) => `<fieldset class="pick"><legend>${text}</legend><div>${options.map(([v, t, extra = '']) => `<label><input type="radio" name="demo-${name}" value="${v}" data-pick="${name}"${v === on ? ' checked' : ''}><span${extra}>${t}</span></label>`).join('')}</div></fieldset>`;

export function playground(r) {
  return `<section class="section studio-lab is-dark" id="playground" data-lab aria-labelledby="lab-title">
  <div class="container">
    ${sectionHead({ label: 'Design it yourself', title: '<span id="lab-title">Change anything. It still works.</span>', lead: 'Good design is a system. Move a slider and every part of the page follows, while contrast and touch sizes are checked for you.' })}
    <div class="lab">
      <form class="lab__panel" data-lab-form aria-label="Design controls">
        ${range('hue', 'Colour', 0, 360, 168, 1, '°')}
        ${range('radius', 'Corners', 0, 32, 18, 1, ' px')}
        ${range('size', 'Text size', 85, 120, 100, 1, '%')}
        ${range('space', 'Space', 70, 135, 100, 1, '%')}
        ${pick('face', 'Typeface', [['sans', 'Sans', ' style="font-family:var(--font)"'], ['serif', 'Serif', ' style="font-family:Georgia,serif"'], ['mono', 'Mono', ' style="font-family:ui-monospace,Menlo,Consolas,monospace"']], 'sans')}
        <div class="lab__two">${pick('mode', 'Theme', [['dark', 'Dark'], ['light', 'Light']], 'dark')}${pick('lang', 'Language', [['en', 'English', ' lang="en"'], ['ar', 'العربية', ' lang="ar"']], 'en')}</div>
        ${pick('device', 'Screen', [['desktop', 'Desktop'], ['tablet', 'Tablet'], ['phone', 'Phone']], 'desktop')}
        <button type="button" class="lab__shuffle" data-shuffle>${icon('sparkles')}Surprise me</button>
      </form>
      <div class="lab__view" data-lab-view><div class="lab__device" data-device="desktop" data-lab-device>${demo(r, { live: true })}</div></div>
      <div class="lab__foot">
        <ul class="lab__checks" aria-live="polite"><li data-check="contrast"><b>–</b><span>Button contrast</span></li><li data-check="body"><b>–</b><span>Text contrast</span></li><li data-check="touch"><b>–</b><span>Touch target</span></li></ul>
        <div class="lab__go"><button type="button" class="btn btn--ghost" data-tokens><span class="btn__text">Copy the design tokens</span><span class="btn__ico">${icon('copy')}</span></button><a class="btn btn--primary" href="${r}contact.html?interest=web-ui-ux-design" data-style-link><span class="btn__text">Build mine in this style</span><span class="btn__ico">${icon('arrowRight')}</span></a></div>
      </div>
    </div>
    <p class="lab__note">Murmur is an invented brand, made for this demo.</p>
    <script type="application/json" data-demo-copy>${JSON.stringify(DEMO).replace(/</g, '\\u003c')}</script>
  </div>
</section>`;
}

export function siteWall(r) {
  const sites = CLIENT_SITES.filter(s => s.shot), cols = [[], [], [], []];
  sites.forEach((s, i) => cols[i % 4].push(s));
  const card = (s, copy) => `<a class="pane" href="${s.url}" target="_blank" rel="noopener noreferrer"${copy ? ' aria-hidden="true" tabindex="-1"' : ` aria-label="Visit ${esc(s.name)} (opens in a new tab)"`}><img src="${r}assets/img/sites/${s.shot}-sm.webp" srcset="${r}assets/img/sites/${s.shot}-sm.webp 640w, ${r}assets/img/sites/${s.shot}.webp 1372w" sizes="(max-width: 760px) 60vw, 30vw" alt="" width="640" height="400" loading="lazy" decoding="async"><span><b>${esc(s.name)}</b><small>${esc(s.tags[0])}</small></span></a>`;
  return `<section class="section panes-section is-dark" aria-labelledby="panes-title">
  <div class="container">${sectionHead({ label: 'Client websites', title: '<span id="panes-title">Real websites. Open any of them.</span>', lead: `${sites.length} of the sites we have designed and launched, live right now.` })}</div>
  <div class="panes" data-panes>
    <div class="panes__plane">${cols.map((list, i) => `<div class="panes__col" data-pane-col="${i % 2 ? -1 : 1}">${list.map(s => card(s)).join('')}${list.map(s => card(s, true)).join('')}</div>`).join('')}</div>
  </div>
  <div class="container center-actions">${btn({ href: `${r}client-websites.html`, text: 'View all client websites', variant: 'ghost' })}</div>
</section>`;
}

export function smallMoments() {
  const tile = (name, hint, body, cls = '') => `<article class="moment${cls ? ' ' + cls : ''}"><div class="moment__stage">${body}</div><p><b>${esc(name)}</b><span>${esc(hint)}</span></p></article>`;
  return `<section class="section moments-section" aria-labelledby="moments-title">
  <div class="container">
    ${sectionHead({ label: 'Small moments', title: '<span id="moments-title">The details people feel.</span>', lead: 'Press, drag and hold. Each of these answers the way a good product should.' })}
    <div class="moments">
      ${tile('Hold to confirm', 'Press and hold', `<button type="button" class="hold" data-hold aria-label="Hold to confirm"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="54" pathLength="100" data-hold-ring/></svg><span>${icon('lock')}${icon('check')}</span></button>`)}
      ${tile('Day and night', 'Tap the switch', `<button type="button" class="sky" role="switch" aria-checked="true" aria-label="Day and night" data-sky><i class="sky__stars"></i><i class="sky__cloud"></i><i class="sky__orb"><b></b><b></b><b></b></i></button>`)}
      ${tile('A line with tension', 'Drag the handle', `<div class="string" data-string><svg viewBox="0 0 300 140" aria-hidden="true"><path d="M10 70H290" data-string-back/><path d="M10 70H150" data-string-line/></svg><input type="range" min="0" max="100" value="50" aria-label="Amount" data-string-input><output data-string-out>50</output></div>`)}
      ${tile('Slide to pay', 'Slide to the end', `<div class="slide" data-slide><i class="slide__fill"></i><span data-slide-text>Slide to pay</span><button type="button" data-slide-knob aria-label="Slide to pay">${icon('arrowRight')}${icon('check')}</button></div>`)}
      ${tile('Say thanks', 'Tap as often as you like', `<button type="button" class="thanks" data-thanks aria-label="Say thanks">${icon('heart')}<b data-thanks-count>12</b></button>`)}
      ${tile('Tabs that stretch', 'Pick a day', `<div class="stretch" role="radiogroup" aria-label="Day" data-stretch><i></i>${['Mon', 'Tue', 'Wed', 'Thu'].map((d, i) => `<button type="button" role="radio" aria-checked="${i === 1}"${i === 1 ? '' : ' tabindex="-1"'}>${d}</button>`).join('')}</div>`)}
    </div>
  </div>
</section>`;
}
