import { ask, brand, calls, COUNTRIES, FACTS, field, head, icon, nameBox, page, pic, picks, questions, scopeChoice, scopes, WHO, words } from './parts.mjs';

/* White label services. The screen has two sides. In front stands the finished work with the agency's own name and colour. The visitor
   pulls the edge aside and sees the same work from behind: the drawing, and what our team does. Both sides are the same HTML, only the
   style changes (campaign-whitelabel.css), so every line fits. */
const PIECES = [
  ['web', 'Website', r => `<div class="cw-web"><div class="cw-bar"><i></i><i></i><i></i></div><header><b data-ld-fitbox>${brand('Your Agency')}</b><span>Work</span><span>Services</span><span>Contact</span></header><div class="cw-web__top"><div><p class="cw-big">Ideas that open doors.</p><p>We build brands and campaigns for companies with plans.</p><span class="cw-btn">See the work</span></div><figure>${pic(r, 'campaign/estate-office-day.webp', 1600, 900, { sm: true, now: true, sizes: '420px' })}</figure></div><div class="cw-web__row"><i></i><i></i><i></i></div></div>`, ['Design', 'Code', 'Speed and SEO']],
  ['social', 'Social media campaign', r => `<div class="cw-social">${[['product-nature', 'New this week'], ['', 'Say less. Show more.'], ['product-home', 'Made for your morning']].map(([img, t]) => `<article${img ? '' : ' class="is-plain"'}><header><i></i><b data-ld-fitbox>${brand('Your Agency')}</b></header><figure>${img ? pic(r, `campaign/${img}.webp`, 1600, 900, { sm: true, later: true, sizes: '520px' }) : ''}<p class="cw-big">${t}</p></figure><p class="cw-dots"><i></i><i></i><i></i></p></article>`).join('')}</div>`, ['Art direction', 'Pictures', 'Text']],
  ['deck', 'Brand presentation', () => `<div class="cw-deck"><i class="cw-deck__back"></i><article><p class="cw-big">The new brand, in five steps.</p><div class="cw-deck__art"><i></i><i></i><i></i></div><footer><b data-ld-fitbox>${brand('Your Agency')}</b><span>Brand presentation</span></footer></article></div>`, ['Structure', 'Layout', 'Graphics']],
  ['film', 'Video production title', r => `<div class="cw-film"><figure>${pic(r, 'campaign/estate-tower-night.webp', 1600, 900, { sm: true, later: true, sizes: '900px' })}<div><p>A production by</p><p class="cw-big" data-ld-fitbox>${brand('Your Agency')}</p></div></figure><p class="cw-time"><i></i></p></div>`, ['Script', 'AI scenes', 'Sound and titles']],
  ['proposal', 'Client proposal cover', () => `<div class="cw-prop"><i class="cw-prop__back"></i><article><i class="cw-prop__art"></i><p class="cw-big">Proposal for a new website</p><p>Scope, steps and next actions</p><b data-ld-fitbox>${brand('Your Agency')}</b></article></div>`, ['Text', 'Layout', 'Print file']]
];
const COLOURS = [['#1F4DD8', 'Blue'], ['#D9481C', 'Orange'], ['#7A2BD0', 'Violet'], ['#0B7A5C', 'Green'], ['#1C1C1E', 'Black']];
const SERVICES = [['White label websites', 'monitor', 'Landing pages, company sites and shops, handed over on your domain.'], ['AI video', 'film', 'Commercials, presenters and product films without a film set.'], ['Graphic design', 'pen', 'Posts, brochures, ads and print files.'], ['Motion graphics', 'wave', 'Logo animation, explainers and loops for screens.'], ['Branding', 'sparkles', 'Logo, colours, type and a clear guide.'], ['Presentation design', 'layers', 'Pitch decks and proposals that win the meeting.'], ['Digital platforms', 'cpu', 'Client portals, admin panels and AI assistants.']];
const l = {
  id: 'whitelabel', path: 'white-label-creative-services.html', panel: 'White Label Creative Services', what: 'White label partner', service: 'White label creative services for agencies', act: 'Become a White Label Partner', ask: 'I would like to talk about white label work',
  headline: 'Your brand in front. Our creative team behind it.', formTitle: 'Your agency', card: 'assets/img/campaign/share-whitelabel.webp', scripts: ['campaign-whitelabel.js'],
  scopes: [
    { name: 'One project', short: 'One project', text: 'A website, a film or a brand you want to hand over under your own name.', gives: ['Clear scope and a fixed written quote', 'One contact person', 'Open files at the end, as agreed'] },
    { name: 'Ongoing support', short: 'Ongoing', text: 'Regular design, video and web work beside your own team.', gives: ['Monthly workload agreed together', 'Your templates, tools and tone', 'You add and pause work with notice'] },
    { name: 'Production partner', short: 'Partner', text: 'We become the production side of your agency for several clients and services.', gives: ['Several services from one team', 'Regular planning call', 'Rules for files, feedback and approval'] }
  ],
  faqs: [
    ['What does white label mean here?', 'We design and produce the work, and you deliver it to your client under your agency\'s name. Your client deals only with you.'],
    ['Will you contact our clients?', 'No. We speak only with your team, unless you ask us to join a call. In that case we agree before the call how we are introduced.'],
    ['Who owns the finished work?', 'Ownership and the handover of open files are written into the agreement for each project, before we start.'],
    ['Can we agree on confidentiality?', 'Yes. Tell us in the form if you need a confidentiality agreement, and we settle it before you share client details.'],
    ['How fast do you deliver?', 'It depends on the work. Every quote names the steps and the dates for that project, so you can plan with your client.'],
    ['How do we agree on prices?', 'You send the brief and we send a written quote to your agency. The price you ask from your client is your decision.']
  ]
};
const mock = (r, back) => `<div class="cw-side${back ? ' cw-side--back' : ' cw-side--front'}"${back ? ' aria-hidden="true"' : ''}><div class="cw-set" data-cw-set>${PIECES.map(([id, , fn, tags], i) => `<div class="cw-piece cw-piece--${id}${i ? '' : ' is-on'}"${back ? '' : ' data-ld-scene'} data-cw-piece="${i}">${fn(r)}${back ? tags.map((t, k) => `<em class="cw-tag cw-tag--${k + 1}">${t}</em>`).join('') : ''}</div>`).join('')}</div></div>`;
const hero = r => `<section class="ld-hero cp-hero cw-hero" data-ld-hero aria-labelledby="ld-title">
  <div class="cw-stage" data-cw-stage>${mock(r, true)}${mock(r, false)}<div class="cw-edge" aria-hidden="true"><i>${icon('arrowRight')}${icon('arrowRight')}</i></div><p class="cw-say cw-say--back" aria-hidden="true">Behind: our team</p><p class="cw-say cw-say--front" aria-hidden="true">In front: your brand</p></div>
  <div class="cp-hero__in">
    <div class="cp-hero__say">${words('Your brand in front. Our creative team behind&nbsp;it.', 'Expand your agency\'s creative capabilities with a flexible production partner working behind your brand.')}
    ${calls(l.act)}</div>
    <div class="cw-desk">
      <div class="cw-you">${nameBox('Name of your agency', 'Your Agency')}<div class="cw-colours" role="group" aria-label="Your colour">${COLOURS.map(([c, n], i) => `<button type="button" data-cw-colour="${c}" style="--c:${c}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('')}</div></div>
      ${picks('What your client receives', PIECES.map(([, label]) => ({ label })))}
    </div>
    <label class="sr-only" for="cw-range">Pull to look behind</label><input class="cw-range" id="cw-range" type="range" min="0" max="100" value="0" data-cw-range>
  </div>
</section>`;

const team = () => `<section class="cw-team" aria-labelledby="cw-team-title"><div class="ld-wrap">${head('cw-team-title', 'Choose what your agency offers next.', 'Switch on the services you need. They go straight into your form.')}
  <div class="cw-team__in"><ul data-reveal>${SERVICES.map(([t, sign, d], i) => `<li><button type="button" data-cw-service="${t}" aria-pressed="${i < 2}">${icon(sign)}<span><b>${t}</b><span>${d}</span></span><i aria-hidden="true"></i></button></li>`).join('')}</ul>
  <div class="cw-offer" data-reveal><p class="cw-offer__name" data-ld-fitbox>${brand('Your Agency')}</p><p>can now offer:</p><ul data-cw-offer></ul></div></div></div></section>`;

const ROLES = [['You', ['Talk to your client', 'Set your own price', 'Approve every step', 'Deliver under your name']], ['CEREVIK', ['Reads the brief and asks questions', 'Designs, films and codes', 'Sends the work to your team only', 'Changes what you mark, as agreed in the quote']]];
const roles = () => `<section class="cw-roles" aria-labelledby="cw-roles-title"><h2 class="sr-only" id="cw-roles-title">Who does what</h2>${ROLES.map(([who, list], i) => `<div${i ? '' : ' class="is-front"'}><div data-reveal><h3${i ? ' data-no-translate' : ''}>${who}</h3><ul>${list.map(x => `<li>${icon('check')}<span>${x}</span></li>`).join('')}</ul></div></div>`).join('')}</section>`;
const QUIET = [['Confidentiality first', 'If you need an agreement, we settle it before you share client names.'], ['No CEREVIK mark', 'No logo, no credit line and no hidden link in the work you deliver.'], ['Nothing in our portfolio', 'We show white label work only when your agency agrees in writing.'], ['Clear ownership', 'Who owns files and source code stands in the agreement of each project.']];
const quiet = r => `<section class="cw-quiet" aria-labelledby="cw-quiet-title"><div class="ld-wrap">${head('cw-quiet-title', 'We stay in the background.')}<ul data-reveal>${QUIET.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>
  <a class="cw-link" href="${r}client-websites.html" data-reveal><span><b>Need websites only?</b><span>See the white label website designs you can choose from.</span></span>${icon('arrowRight')}</a></div></section>`;
const STEPS = [['Send the brief', 'In your own format. We ask what is missing.'], ['Get a written quote', 'Scope, steps, dates and price for your agency.'], ['Review the work', 'You collect the comments of your client and send them in one list.'], ['Deliver it as yours', 'Final files, ready with your name on them.']];
const way = () => `<section class="cw-way" aria-labelledby="cw-way-title"><div class="ld-wrap cw-way__in"><h2 id="cw-way-title" data-reveal>Four steps, one contact.</h2><ol data-reveal>${STEPS.map(([t, d], i) => `<li><b aria-hidden="true">${i + 1}</b><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol></div></section>`;

l.body = r => [hero(r), team(), roles(), quiet(r), way(), scopes(l, ['Start small or start wide.', 'Your agency gets its own written quote.']), questions(l),
  ask(r, l, { title: 'Let\'s talk, agency to studio.', text: 'Tell us how you work today. We answer with ideas and the next step.', facts: [FACTS[0], ['lock', 'Confidentiality agreement on request'], FACTS[1], FACTS[2]], fields: [
    scopeChoice(l), WHO.company('Agency name'), field({ id: 'site', label: 'Agency website (optional)', brief: 'Company website', type: 'url', max: 160, attrs: 'inputmode="url" autocomplete="url" dir="ltr"' }), WHO.name, field({ id: 'country', label: 'Country', brief: 'Country', type: 'select', list: COUNTRIES, need: true, attrs: 'autocomplete="country-name"' }), WHO.email('Business email'), WHO.phone,
    field({ id: 'services', label: 'Services you need', brief: 'Services of interest', type: 'ticks', list: SERVICES.map(s => s[0]) }),
    field({ id: 'load', label: 'Expected monthly workload', brief: 'Monthly workload', type: 'select', list: ['1 to 2 projects', '3 to 5 projects', 'More than 5 projects', 'It changes every month', 'Only one project for now'] }), field({ id: 'nda', label: 'Confidentiality', brief: 'Confidentiality', type: 'select', list: ['No agreement needed', 'Agreement before I share details'] }),
    field({ id: 'reach', label: 'How should we answer you?', brief: 'Preferred contact', type: 'radios', list: ['Email', 'WhatsApp', 'Phone call', 'Video call'] }),
    field({ id: 'message', name: 'message', label: 'About your agency (optional)', type: 'area', max: 900 })
  ] })].join('\n');
export default page(l);
