import { ask, brand, choice, FACTS, field, head, icon, nameBox, page, pic, picks, questions, scopeChoice, scopes, two, WA_SIGN, WHO } from './parts.mjs';
import { onto } from './onto.mjs';

/* Corporate AI films. The visitor's company opens on a cinema screen, with another title for each kind of film. Further down the same
   name stands in a page of a script. The films shown are the ones the client website already shows in public. */
const KINDS = [
  ['profile', 'Company profile film', 'Who you are, in two minutes'], ['founder', 'Founder story', 'It started with one idea'], ['vision', 'Corporate vision', 'Where we are going'],
  ['investor', 'Investor presentation', 'Prepared for the meeting'], ['change', 'Business transformation', 'The same name. A new chapter.'], ['launch', 'Product and service introduction', 'Introducing']
];
const l = {
  id: 'corporate', path: 'corporate-ai-films.html', panel: 'Corporate AI Films', what: 'Corporate film', service: 'Corporate AI film production', act: 'Request My Corporate Film', ask: 'I would like a corporate film',
  headline: 'Your company has a story worth remembering.', formTitle: 'Your corporate film', card: 'assets/img/campaign/share-corporate.webp', scripts: ['campaign-corporate.js'],
  choice: { brief: 'Kind of film', label: 'Which film do you need?', list: KINDS.map(k => k[1]) },
  scopes: [
    { name: 'One corporate film', short: 'One film', text: 'One film with a clear purpose, for your website, a meeting or an event.', gives: ['Script and storyboard', 'Voice-over in English or Arabic', 'Wide and upright versions'] },
    { name: 'Film with presenter', short: 'With presenter', text: 'A digital presenter speaks to your audience, in your colours and with your message.', gives: ['Presenter chosen with you', 'Lip movement matched to the voice', 'New versions from the same presenter'] },
    { name: 'Corporate film series', short: 'Series', text: 'Profile, vision, services and people, planned together and released step by step.', gives: ['One look for all films', 'Release plan', 'Short cuts for LinkedIn and events'] }
  ],
  faqs: [
    ['What is a corporate AI film?', 'A company film where scenes, presenter or voice are made with AI tools. People write the script, direct every scene and check the result with you.'],
    ['Do we need to appear on camera?', 'No. The film can work with a digital presenter, a voice-over or your own footage. If somebody from your team wants to appear, we plan it with you.'],
    ['Can you use the face or voice of our CEO?', 'Only with written permission from that person. We do not copy the voice, the face or the likeness of anybody without it.'],
    ['Will it follow our brand guidelines?', 'Yes. Send your guidelines with the first materials. Colours, type, tone and logo rules are part of the storyboard you approve.'],
    ['How do reviews and approvals work?', 'You approve three things: the script, the storyboard and the finished film. Nothing moves to the next step before that.'],
    ['How much does a corporate film cost?', 'It depends on the length, the presenter, the languages and the number of versions. You get a written quote before any work starts.']
  ]
};
const name = (cls = '') => `<div class="cf-name ${cls}" data-ld-fitbox>${brand('Your Company')}</div>`;
const CARD = {
  profile: r => `${pic(r, 'campaign/estate-office-night.webp', 1600, 900, { sm: true, sizes: '70vw' })}${name()}<p>${KINDS[0][2]}</p>`,
  founder: () => `<p class="cf-first">${KINDS[1][2]}</p>${name()}`,
  vision: () => `<i class="cf-sun"></i>${name()}<p>${KINDS[2][2]}</p>`,
  investor: () => `<svg viewBox="0 0 1600 670" preserveAspectRatio="none"><path class="cf-grid" d="M0 134H1600M0 268H1600M0 402H1600M0 536H1600M200 0V670M400 0V670M600 0V670M800 0V670M1000 0V670M1200 0V670M1400 0V670"/><path class="cf-line" pathLength="1" d="M0 610C240 596 330 520 520 500S790 470 930 350S1240 250 1600 70"/></svg>${name()}<p>${KINDS[3][2]}</p>`,
  change: () => `<div class="cf-both">${name('cf-old')}${name('cf-new')}</div><p>${KINDS[4][2]}</p>`,
  launch: r => `${pic(r, 'campaign/product-dark.webp', 1600, 900, { sm: true, later: true, sizes: '70vw' })}<p>${KINDS[5][2]}</p>${name()}`
};
const hero = r => `<section class="ld-hero cp-hero cf-hero" data-ld-hero aria-labelledby="ld-title">
  <div class="cf-room"><div class="cf-set">${pic(r, 'campaign/corp-room.webp', 1600, 900, { sm: true, now: true })}<div data-cp-sheet><div class="cf-screen" style="${onto('screen', 1600, 670, .008)}">${KINDS.map(([id], i) => `<div class="cf-card cf-card--${id}${i ? '' : ' is-on'}" data-ld-scene>${CARD[id](r)}</div>`).join('')}</div></div></div></div>
  <div class="cp-hero__in">
    ${picks('Kind of film', KINDS.map(([, label]) => ({ label })))}
    <h1 id="ld-title">${l.headline}</h1><p class="lead">We make company films with AI tools and real direction: profile films, founder stories, vision films and investor presentations in English and Arabic.</p>
    <div class="cf-go">${nameBox('Your company', 'Your Company')}<a class="ld-btn" href="#start" data-ld-go><span>${l.act}</span>${icon('arrowRight')}</a><a class="cp-chat" href="https://wa.me/971561643886" target="_blank" rel="noopener noreferrer" data-ld-wa>${WA_SIGN}<span>Ask on WhatsApp</span></a></div>
  </div>
</section>`;

const WHAT = [['Corporate profile videos', 'For your website, tenders and first meetings.'], ['Executive storytelling', 'A leader\'s view, told with calm and clarity.'], ['Vision and mission films', 'For town halls, anniversaries and new teams.'], ['Corporate presentations', 'Slides that become scenes, ready for a big screen.'], ['Investor communication films', 'Your business explained before the questions begin.'], ['AI presenter production', 'A presenter who can speak again whenever the facts change.']];
const what = () => `<section class="cf-what" aria-labelledby="cf-what-title"><div class="ld-wrap">${head('cf-what-title', 'Films for the moments that decide.')}<ul>${WHAT.map(([t, d], i) => `<li data-reveal><b aria-hidden="true">${two(i + 1)}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ul></div></section>`;

const script = () => `<section class="cf-script" aria-labelledby="cf-script-title"><div class="ld-wrap cf-script__in">
  <div data-reveal><h2 id="cf-script-title">First the words. Then the pictures.</h2><p>We write the script with you and draw every scene as a storyboard. This is how the first page of your film could read.</p>
    <dl><div><dt>English and Arabic narration</dt><dd>Both versions are written, not only translated.</dd></div><div><dt>Your brand guidelines</dt><dd>Colours, type, tone and logo rules from the first draft.</dd></div></dl></div>
  <figure class="cf-page" data-reveal><figcaption>Example script</figcaption>
    <p class="cf-slug">Scene 1. Your building, early morning.</p><p>Light moves slowly across the wall. A name appears.</p><p class="cf-brand" data-ld-fitbox>${brand('Your Company')}</p>
    <p class="cf-who">Narrator, calm</p><p class="cf-says">Every company begins with a question somebody could not leave alone.</p>
    <p class="cf-slug">Scene 2. The people.</p><p>Hands, faces, a door that opens. Nobody looks into the camera.</p><p class="cf-who">Narrator</p><p class="cf-says">Yours is still being answered, every day.</p></figure>
</div></section>`;

const FILMS = [['securevisa-dfsa-difc-licensing', 'DFSA and DIFC licensing', '720x1280'], ['securevisa-vara-virtual-asset', 'VARA virtual asset licence', '720x1280'], ['securevisa-crypto-company-gold', 'Crypto company in Dubai', '1080x1920']];
const work = r => `<section class="cf-work" aria-labelledby="cf-work-title"><div class="ld-wrap cf-work__in">
  <div data-reveal><h2 id="cf-work-title">A presenter who never needs a studio.</h2><p>AI presenter films for SecureVisa Group, a licensing and business advisory client in Dubai. Press play to see them with sound.</p>
  <div class="cf-yes">${icon('fingerprint')}<p><b>A real person has to say yes.</b> A cloned voice, a digital double or the likeness of a real person needs that person's written permission. Without it we use a presenter who does not exist.</p></div></div>
  <ul data-reveal>${FILMS.map(([file, t, size]) => { const [w, h] = size.split('x'); return `<li><button type="button" data-ld-film="/media/${file}.mp4" data-w="${w}" data-h="${h}">${pic(r, `films/${file}-sm.webp`, 360, 640)}<span class="cf-play">${icon('play')}</span><span class="cf-cap"><b>${t}</b><span>SecureVisa Group</span></span></button></li>`; }).join('')}</ul>
</div></section>`;

const STEPS = [['Conversation', 'Purpose, audience and the one thing people should remember.', ''], ['Script', 'The words, in English and Arabic if you need both.', 'You approve'], ['Storyboard', 'Every scene as a picture, in your brand style.', 'You approve'], ['Production', 'Scenes, presenter, voice, music and titles.', ''], ['Review', 'You see the whole film and collect your comments in one list.', 'You approve'], ['Delivery', 'Files for the website, the stage, LinkedIn and the meeting room.', '']];
const way = () => `<section class="cf-way" aria-labelledby="cf-way-title"><div class="ld-wrap">${head('cf-way-title', 'You approve three times.', 'So the finished film is never a surprise.')}<ol data-reveal>${STEPS.map(([t, d, ok]) => `<li${ok ? ' class="is-gate"' : ''}><h3>${t}</h3><p>${d}</p>${ok ? `<b>${icon('check')}<span>${ok}</span></b>` : ''}</li>`).join('')}</ol>
  <div class="cf-quiet" data-reveal>${icon('lock')}<div><h3>Handled in confidence.</h3><p>Internal numbers, names and plans stay in the project team. If you need a confidentiality agreement, tell us in the form and we agree on it before you send documents.</p></div></div></div></section>`;

l.body = r => [hero(r), what(), script(), work(r), way(), scopes(l, ['Choose the format.', 'Each film gets its own written quote.']), questions(l),
  ask(r, l, { title: 'Let\'s find your story.', text: 'Tell us about the company and the occasion. You get an answer and a written quote.', facts: [FACTS[0], FACTS[1], ['lock', 'Confidentiality agreement on request'], FACTS[2]], fields: [
    scopeChoice(l), choice(l), WHO.company('Company name'), field({ id: 'position', label: 'Your position (optional)', brief: 'Position', max: 80, attrs: 'autocomplete="organization-title"' }), WHO.name, WHO.phone, WHO.email('Business email'),
    field({ id: 'length', label: 'Length of the film', brief: 'Video duration', type: 'select', list: ['Up to 1 minute', '1 to 2 minutes', '2 to 4 minutes', 'Not sure yet'] }),
    field({ id: 'langs', label: 'Narration', brief: 'Languages', type: 'radios', list: ['English', 'Arabic', 'English and Arabic'] }),
    field({ id: 'show', label: 'Where will it be shown?', brief: 'Shown on', type: 'ticks', list: ['Website', 'Investor meeting', 'Event or stage', 'LinkedIn', 'Internal'] }),
    field({ id: 'message', name: 'message', label: 'About the film (optional)', type: 'area', max: 900 })
  ] })].join('\n');
export default page(l);
