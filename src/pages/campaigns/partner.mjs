import { readFileSync } from 'node:fs';
import { brand, calls, choice, consent, COUNTRIES, done, error, field, formTag, head, icon, nameBox, page, pic, picks, questions, sendRow, two, WHO, words } from './parts.mjs';

/* Business partnership. The map shows one line from our studio in Pangasinan to the country the visitor chooses, with the time in both
   places, and six ways to work together. No prices, no forecasts and no promises: the page invites a conversation. The other page about
   partners (src/pages/partnerships.mjs) stays as it is. */
const LANDS = JSON.parse(readFileSync(new URL('./lands.json', import.meta.url), 'utf8'));
/* Country, name, place whose clock we show, time zone, longitude and latitude. Only Pangasinan is an office. */
export const MARKS = [
  ['AE', 'United Arab Emirates', 'Dubai', 'Asia/Dubai', 55.3, 25.2], ['SA', 'Saudi Arabia', 'Riyadh', 'Asia/Riyadh', 46.7, 24.7], ['QA', 'Qatar', 'Doha', 'Asia/Qatar', 51.5, 25.3], ['PH', 'Philippines', 'Manila', 'Asia/Manila', 121, 14.6],
  ['SG', 'Singapore', 'Singapore', 'Asia/Singapore', 103.8, 1.35], ['AU', 'Australia', 'Sydney', 'Australia/Sydney', 151.2, -33.9], ['NZ', 'New Zealand', 'Auckland', 'Pacific/Auckland', 174.8, -36.8],
  ['GB', 'United Kingdom', 'London', 'Europe/London', -.1, 51.5], ['ES', 'Spain', 'Madrid', 'Europe/Madrid', -3.7, 40.4], ['US', 'United States', 'New York', 'America/New_York', -74, 40.7], ['CA', 'Canada', 'Toronto', 'America/Toronto', -79.4, 43.7]
];
const HOME = [120.3, 15.9], at = (lon, lat) => [(lon + 180) / 1.5, (78 - lat) / 1.5].map(n => +n.toFixed(1));
const arc = ([, , , , lon, lat]) => { const [x0, y0] = at(...HOME), [x1, y1] = at(lon, lat), lift = Math.max(5, Math.hypot(x1 - x0, y1 - y0) * .3); return `M${x0} ${y0}Q${((x0 + x1) / 2).toFixed(1)} ${(Math.min(y0, y1) - lift).toFixed(1)} ${x1} ${y1}`; };
const map = r => { const [hx, hy] = at(...HOME); return `<div class="pt-map">${pic(r, 'campaign/world.webp', 1920, 712, { now: true })}<svg viewBox="0 0 240 89" aria-hidden="true">${MARKS.map(m => { const [x, y] = at(m[4], m[5]); return `<g data-pt-land="${m[0]}"${m[0] === 'AE' ? ' class="is-on"' : ''}><path class="pt-land" transform="translate(.5 .5)" d="${LANDS[m[0]] || ''}"/>${m[0] === 'PH' ? '' : `<path class="pt-arc" pathLength="1" d="${arc(m)}"/>`}<circle class="pt-dot" cx="${x}" cy="${y}" r=".9"/></g>`; }).join('')}<circle class="pt-home__ring" cx="${hx}" cy="${hy}" r="2.6"/><circle class="pt-home" cx="${hx}" cy="${hy}" r="1.15"/></svg></div>`; };

const TYPES = [
  ['Agency Partnership', 'Collaborate on creative campaigns and digital production.', ['AI films and commercials', 'Design and motion for campaigns', 'Websites and landing pages']],
  ['White Label Partnership', 'Provide production support behind another company\'s brand.', ['Your brand on every file', 'Websites, films and design', 'We stay in the background']],
  ['Referral Partnership', 'Introduce potential clients and discuss mutually agreed commercial arrangements.', ['You make the introduction', 'We handle the project', 'Terms agreed in writing']],
  ['Technology Partnership', 'Collaborate on AI-powered services, interactive technology, software and digital platforms.', ['Web and platform development', 'Touch screens and kiosks', 'AI-assisted production']],
  ['Regional Business Partnership', 'Explore business development and service distribution in new markets.', ['You know the market', 'We bring services and production', 'English and Arabic material']],
  ['Strategic Growth and Investment', 'Invite private exploratory discussions with qualified strategic partners and prospective investors.', ['A private first conversation', 'Your goals and ours', 'No offer of securities']]
];
const l = {
  id: 'partner', path: 'business-partnership.html', panel: 'Business Partnerships', what: 'Partnership', service: 'Business partnership', act: 'Discuss a Partnership', ask: 'I would like to discuss a partnership',
  headline: 'Let\'s build something bigger together.', formTitle: 'Partnership application', card: 'assets/img/campaign/share-partner.webp', scripts: ['campaign-partner.js'], tag: '',
  choice: { brief: 'Partnership type', label: 'Partnership type', list: TYPES.map(t => t[0]) }, scopes: [],
  faqs: [
    ['Who can apply for a partnership with CEREVIK?', 'Agencies, studios, consultants, technology companies, business development professionals and strategic partners. You can also apply as a person, without a company.'],
    ['What happens after I send the application?', 'We read it and answer by email or on WhatsApp. If there is a fit, we arrange a first conversation about your goals.'],
    ['Does the application create a contract?', 'No. The form only starts a conversation. A partnership begins when both sides have agreed on the terms in writing.'],
    ['Are commissions or terms fixed?', 'No. Every arrangement is discussed and agreed with each partner. We do not publish rates, because they depend on the work.'],
    ['Where does CEREVIK work from?', 'Our team works from Pangasinan in the Philippines and works online with businesses in the UAE and other markets.'],
    ['What should I not send?', 'Please do not send bank details, identity documents or confidential financial papers through this form. If we need a document later, we agree on a safe way first.']
  ]
};

const lockup = r => `<figure class="pt-pair" aria-label="Conceptual collaboration preview"><div data-ld-fitbox>${brand('Your Company')}</div><i aria-hidden="true">${icon('x')}</i><div class="pt-pair__we"><img src="${r}assets/brand/cerevik-logo-horizontal-dark.webp" alt="CEREVIK" width="1033" height="274" decoding="async"></div><figcaption>Conceptual collaboration preview</figcaption></figure>`;
const hero = r => `<section class="ld-hero cp-hero pt-hero" data-ld-hero aria-labelledby="ld-title">
  ${map(r)}
  <div class="cp-hero__in">
    <div class="pt-top">
      <div class="cp-hero__say">${words(l.headline, 'Partner with CEREVIK to bring advanced AI production, creative design and digital technology to new clients, industries and international markets.')}
      ${calls(l.act, 'Contact CEREVIK on WhatsApp')}</div>
      ${lockup(r)}
    </div>
    <div class="pt-desk">
      <div class="pt-you">
        ${nameBox('Your business name', 'Your Company')}
        <label class="cp-name pt-where"><span>Where are you?</span><select data-pt-where autocomplete="off">${MARKS.map(([c, name, city, zone]) => `<option value="${c}" data-city="${city}" data-zone="${zone}">${name}</option>`).join('')}</select>${icon('chevronDown')}</label>
        <p class="pt-clock" data-pt-clock data-no-translate></p>
      </div>
      ${picks('Six ways to work together', TYPES.map(([label, text, list], i) => ({ label, say: { text, one: list[0], two: list[1], three: list[2] }, mark: `<b aria-hidden="true">${two(i + 1)}</b>` })))}
      <div class="pt-tell" aria-live="polite"><p data-cp-say="text">${TYPES[0][1]}</p><ul>${['one', 'two', 'three'].map((k, i) => `<li>${icon('check')}<span data-cp-say="${k}">${TYPES[0][2][i]}</span></li>`).join('')}</ul></div>
    </div>
  </div>
</section>`;

const about = () => `<section class="pt-about" aria-labelledby="pt-about-title"><div class="ld-wrap pt-about__in">
  <h2 id="pt-about-title" data-reveal>A creative and technology studio in the Philippines, working with businesses in the UAE and beyond.</h2>
  <div data-reveal><p>CEREVIK makes AI films, brands, websites, platforms and interactive screens. One team covers design, production and development, so a partner has one place to call.</p>
  <div class="pt-day" data-pt-day><p class="pt-day__say" data-pt-say data-no-translate></p><div class="pt-day__rows" aria-hidden="true"><div><span data-pt-city data-no-translate>Dubai</span><i data-pt-bar="you"></i></div><div><span>Pangasinan</span><i data-pt-bar="we"></i></div></div><p>Working hours from 9:00 to 18:00 in both places, shown on your clock.</p></div></div>
</div></section>`;

const WHY = [['layers', 'Many services, one team', 'Film, design, web, platforms and screens under one roof.'], ['bolt', 'Production that adapts', 'One project, a busy month or steady work behind your team.'], ['sparkles', 'AI-assisted workflows', 'More ideas to look at early. People decide and finish the work.'], ['monitor', 'Web and platform development', 'Websites, client portals, admin panels and AI assistants.'], ['globe', 'English and Arabic', 'Text, voice and layout in both directions.'], ['users', 'International collaboration', 'Online meetings, written steps and clear approvals.'], ['pin', 'Based in the Philippines', 'Our team works from Pangasinan.'], ['chart', 'Experience with UAE businesses', 'Films, websites and screens made for clients in Dubai and Abu Dhabi.']];
const why = () => `<section class="pt-why" aria-labelledby="pt-why-title"><div class="ld-wrap">${head('pt-why-title', 'What you get at your side.')}<ul data-reveal>${WHY.map(([sign, t, d]) => `<li>${icon(sign)}<h3>${t}</h3><p>${d}</p></li>`).join('')}</ul></div></section>`;

const models = () => `<section class="pt-models" aria-labelledby="pt-models-title"><div class="ld-wrap">${head('pt-models-title', 'Six ways to work together.', 'Choose the one closest to your idea. We define the details together.')}
  <ol>${TYPES.map(([t, d, list], i) => `<li data-reveal><b aria-hidden="true">${two(i + 1)}</b><div><h3>${t}</h3><p>${d}</p></div><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul><a class="ld-choose" href="#start" data-cp-model="${i}"><span>Discuss this</span> ${icon('arrowRight')}<span class="sr-only">${t}</span></a></li>`).join('')}</ol></div></section>`;

const WORK = [['securevisa', 'SecureVisa Group', 'AI presenter commercials and a corporate website for a Dubai licensing and business advisory client.'], ['itsec', 'ITSEC', 'Product films, a website and interactive screen work for a Dubai technology client.'], ['malath-connect', 'Malath Connect', 'A public digital platform for investment projects in Abu Dhabi, shown in our client website portfolio.']];
const work = r => `<section class="pt-work" aria-labelledby="pt-work-title"><div class="ld-wrap">${head('pt-work-title', 'Work we have done for clients.', 'These companies are clients. We show the work, not a partnership.')}
  <ul>${WORK.map(([id, t, d]) => `<li data-reveal><a href="${r}case-studies.html#${id}"><figure>${pic(r, `sites/${id}.webp`, 1372, 857, { sm: true, sizes: '(max-width: 860px) 90vw, 32vw', alt: `${t} website` })}</figure><h3>${t}</h3><p>${d}</p></a></li>`).join('')}</ul></div></section>`;

const STEPS = ['Submit an introduction', 'Discuss business objectives', 'Identify suitable collaboration opportunities', 'Define responsibilities and commercial terms', 'Formalize the agreement where appropriate', 'Begin the collaboration'];
const way = () => `<section class="pt-way" aria-labelledby="pt-way-title"><div class="ld-wrap">${head('pt-way-title', 'From hello to the first project.')}<ol data-reveal>${STEPS.map((t, i) => `<li><b aria-hidden="true">${two(i + 1)}</b><h3>${t}</h3></li>`).join('')}</ol></div></section>`;

const founder = r => `<section class="pt-founder" aria-labelledby="pt-founder-title"><div class="ld-wrap pt-founder__in">
  <figure data-reveal>${pic(r, 'team/alvin-jampazar.webp', 1000, 1250, { alt: 'Alvin Jampazar, founder of CEREVIK' })}</figure>
  <div data-reveal><h2 id="pt-founder-title">Meet the person behind the studio.</h2><p class="pt-founder__who"><b data-no-translate>Alvin Jampazar</b><span>CEO</span></p><p>Alvin brings 13 years of design experience in Dubai, and leads the studio from the Philippines today. His team combines graphic design, UI/UX, creative production, finance and sales.</p><a class="cp-chat" href="https://wa.me/971561643886" target="_blank" rel="noopener noreferrer" data-ld-wa>${icon('message')}<span>Write to us on WhatsApp</span></a></div>
</div></section>`;

const STEP = ['You', 'Partnership', 'Your idea', 'Review'];
const step = (i, title, text, inner) => `<div class="cp-step" data-cp-step${i ? ' hidden' : ''}><header class="is-wide"><h3 tabindex="-1">${title}</h3><p>${text}</p></header>${inner}</div>`;
const nav = i => `<div class="cp-step__go is-wide">${i ? `<button type="button" class="cp-back" data-cp-back>Back</button>` : ''}<button type="button" class="ld-btn" data-cp-next><span>Continue</span>${icon('arrowRight')}</button></div>`;
const apply = r => `<section class="cp-ask pt-ask" aria-labelledby="cp-ask-title"><div class="ld-wrap cp-ask__in">
  <div class="cp-ask__say" data-reveal><h2 id="cp-ask-title">Introduce yourself.</h2><p>Four short steps. We read every application and answer personally.</p><ul>${[['lock', 'Seen only by CEREVIK'], ['users', 'Companies and individuals are welcome'], ['shield', 'No contract until both sides agree in writing']].map(([s, t]) => `<li>${icon(s)}<span>${t}</span></li>`).join('')}</ul><p class="pt-care">Please do not send bank details, identity documents or confidential financial papers.</p></div>
  ${formTag(l).replace('data-ask=', 'data-end="Please tell me the next step." data-done="Thank you for your interest in partnering with CEREVIK. Your application has been received for review. Our team will contact you regarding the next appropriate step." data-ask=')}
      <div data-ld-open>
        <h2 class="sr-only" id="ld-form-title">${l.formTitle}</h2>
        <ol class="cp-marks">${STEP.map((t, i) => `<li><button type="button" data-cp-mark><b aria-hidden="true">${i + 1}</b><span>${t}</span></button></li>`).join('')}</ol>
        ${step(0, 'Who are you?', 'You can apply as a company or as a person.', [
    WHO.name.replace('Your name', 'Full name'), field({ id: 'position', label: 'Position', brief: 'Position', max: 80, need: true, attrs: 'autocomplete="organization-title"' }),
    WHO.company('Company name').replace('</label>', '<em>empty if you apply as a person</em></label>'), field({ id: 'country', label: 'Country', brief: 'Country', type: 'select', list: COUNTRIES, need: true, attrs: 'autocomplete="country-name"' }),
    WHO.email('Business email'), WHO.phone.replace('WhatsApp or phone', 'WhatsApp or phone, with country code').replace(' aria-describedby', ' required aria-describedby'),
    field({ id: 'city', label: 'City (optional)', brief: 'City', max: 80, attrs: 'autocomplete="address-level2"' }), field({ id: 'site', label: 'Company website (optional)', brief: 'Company website', type: 'url', max: 160, attrs: 'inputmode="url" autocomplete="url" dir="ltr"' }),
    field({ id: 'linkedin', label: 'LinkedIn page (optional)', brief: 'LinkedIn', type: 'url', max: 160, attrs: 'inputmode="url" dir="ltr"' }), field({ id: 'size', label: 'Company size (optional)', brief: 'Company size', type: 'select', list: ['Just me', '2 to 10 people', '11 to 50 people', '51 to 200 people', 'More than 200 people'] })
  ].join('') + nav(0))}
        ${step(1, 'What kind of partnership?', 'You can change this later in our conversation.', [
    choice(l), field({ id: 'industry', label: 'Industry', brief: 'Industry', type: 'select', need: true, wide: true, list: ['Advertising and marketing', 'Design and creative', 'Technology and software', 'Consulting', 'Real estate and construction', 'Retail and e-commerce', 'Hospitality and tourism', 'Food and beverage', 'Finance and investment', 'Healthcare', 'Education', 'Media and entertainment', 'Manufacturing and industry', 'Government-related', 'Other industry'] }),
    field({ id: 'services', label: 'Services you are interested in', hint: 'optional', brief: 'Services of interest', type: 'ticks', list: ['AI video', 'Websites', 'Platforms and software', 'Branding and logo', 'Motion graphics', 'Interactive screens', 'Photography'] }),
    field({ id: 'markets', label: 'Markets you have in mind', hint: 'optional', brief: 'Target markets', type: 'ticks', list: ['UAE', 'Saudi Arabia', 'Qatar', 'Other GCC countries', 'Asia Pacific', 'Europe', 'North America'] })
  ].join('') + nav(1))}
        ${step(2, 'What do you have in mind?', 'A few sentences are enough.', [
    field({ id: 'message', name: 'message', label: 'Describe the collaboration you propose', type: 'area', max: 1500, rows: 5, need: true, least: 20 }),
    field({ id: 'bring', label: 'What can you contribute?', hint: 'optional', brief: 'Can contribute', type: 'area', max: 600 }), field({ id: 'hope', label: 'What do you expect from CEREVIK?', hint: 'optional', brief: 'Expects from CEREVIK', type: 'area', max: 600 }),
    field({ id: 'reach', label: 'How should we answer you?', brief: 'Preferred contact', type: 'radios', list: ['Email', 'WhatsApp', 'Phone call', 'Video call'] }),
    field({ id: 'meet', label: 'Best time for a first meeting (optional)', brief: 'Meeting time', type: 'select', wide: true, list: ['Morning, my time', 'Afternoon, my time', 'Evening, my time', 'No meeting yet, please write first'] })
  ].join('') + nav(2))}
        ${step(3, 'Is everything right?', 'Look through your answers. You can go back and change them.', `<dl class="cp-review is-wide" data-cp-review></dl>${consent(r)}<p class="ld-form__note pt-legal is-wide">Sending this form does not create a legal partnership and is not an offer or an agreement.</p>${error}<div class="cp-step__go is-wide"><button type="button" class="cp-back" data-cp-back>Back</button>${sendRow('Send my application', 'You get a reference number right after sending.')}</div>`)}
      </div>
      ${done}
    </form>
</div></section>`;

l.body = r => [hero(r), about(), why(), models(), work(r), way(), founder(r), questions(l), apply(r), '<section class="cp-honest pt-honest"><div class="ld-wrap"><p>This page invites business discussions. It is not a public offer of securities or a promise of financial returns. The points on the map are markets we would like to work in, not offices.</p></div></section>'].join('\n');
export default page(l);
