import { ask, brand, calls, choice, FACTS, field, head, icon, nameBox, page, pic, picks, questions, scopeChoice, scopes, two, WHO, words } from './parts.mjs';
import { onto } from './onto.mjs';
import { talkFilm, talkFilmEntry, TALK_FILMS } from '../../talk-film.mjs';

/* AI real estate video. One place, one camera, three times: the drawing, the finished building by day, the same building at night. The
   visitor chooses the kind of property and moves the time; the name of the project stands on the sign in front of it. */
const KINDS = [['villa', 'Luxury villa'], ['water', 'Waterfront residence'], ['tower', 'High-rise development'], ['office', 'Commercial property']];
const l = {
  id: 'estate', path: 'ai-real-estate-video.html', panel: 'AI Real Estate Video', what: 'Real estate film', service: 'AI real estate video production', act: 'Request My Property Film', ask: 'I would like a property film',
  headline: 'Sell the vision before the first brick is laid.', formTitle: 'Your property film', card: 'assets/img/campaign/estate-villa-night.webp', scripts: ['campaign-estate.js'],
  choice: { brief: 'Property type', label: 'What are you selling?', list: KINDS.map(k => k[1]) },
  scopes: [
    { name: 'Property teaser', short: 'Teaser', text: 'One short film that opens the conversation: the building, its light and its name.', gives: ['Made for social media and WhatsApp', 'Upright and wide versions', 'Your logo and contact details'] },
    { name: 'Cinematic property showcase', short: 'Showcase', text: 'A longer film that leads through the property, from the arrival to the view.', gives: ['Script and storyboard first', 'Voice-over in English or Arabic', 'Music and titles'] },
    { name: 'Complete development launch campaign', short: 'Launch campaign', text: 'The launch film with everything around it: short cuts, still pictures and an investor version.', gives: ['One look across all channels', 'English and Arabic versions', 'Short cuts and stills for your ads'] }
  ],
  faqs: [
    ['Can you make a film before the building exists?', 'Yes. We work from your drawings, floor plans, renders or a 3D model. The film shows how the finished property is planned to look, and we mark it as a visualization.'],
    ['What do you need from us?', 'The plans or renders you have, the location, your logo and the main selling points. If something is missing, we tell you what to ask your architect for.'],
    ['Do you show the real design or an invented one?', 'Your design. We keep to the materials you approve, and you review the pictures before the film is finished.'],
    ['Can we have it in Arabic and English?', 'Yes. Titles and voice-over can be made in both languages. Tell us in the form, so it is part of the quote.'],
    ['How much does a property film cost?', 'It depends on the length, the number of scenes and the material you have. You get a written quote before any work starts.'],
    ['Do I pay anything when I send the form?', 'No. The form is a question to us. You get a written proposal first, and the payment steps stand in it.']
  ]
};
const LAYERS = [['plan', 'Drawing'], ['day', 'Day'], ['night', 'Night']];
const scene = (r, [id, name], i) => `<div class="ce-scene${i ? '' : ' is-on'}" data-ld-scene>${LAYERS.map(([k]) => `<div class="ce-layer ce-layer--${k}">${pic(r, `campaign/estate-${id}-${k}.webp`, 1600, 900, { sm: true, now: !i && k === 'plan', later: !!i || k !== 'plan', alt: i || k !== 'night' ? '' : `${name}, conceptual 3D visualization at night` })}</div>`).join('')}<div class="ce-sheet" data-cp-sheet><div class="ce-sign" style="${onto(id, 640, 190)}" data-ld-fitbox>${brand('Your Project')}<small>A new development</small></div></div></div>`;
const stage = r => `<div class="ce-stage" data-ce-stage>${KINDS.map((k, i) => scene(r, k, i)).join('')}<i class="ce-line" aria-hidden="true"></i></div>`;

const FILMS = [
  ['tower-night', 'Property launch films', 'The first film the market sees. It gives the project a face, a name and a mood.'],
  ['villa-plan', 'Off-plan visualization', 'Buyers see rooms, views and light while the site is still empty.'],
  ['villa-night', 'Luxury property advertising', 'Slow, quiet pictures for a small circle of buyers.'],
  ['office-day', 'Architectural storytelling', 'Why the building looks the way it does, told in under a minute.'],
  ['water-day', 'Property social reels', 'Upright cuts that work without sound.'],
  ['tower-day', 'Investor presentation films', 'Location, concept and phases, ready for the meeting room.']
];
const films = r => `<section class="ce-films" aria-labelledby="ce-films-title"><div class="ld-wrap">${head('ce-films-title', 'One property. Six ways to show it.', 'From the first announcement to the investor meeting.')}
  <ul>${FILMS.map(([img, t, d], i) => `<li data-reveal><figure>${pic(r, `campaign/estate-${img}.webp`, 1600, 900, { sm: true, sizes: '(max-width: 860px) 84vw, 46vw' })}</figure><div><b aria-hidden="true">${two(i + 1)}</b><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ul></div></section>`;

const STEPS = [['Your drawings', 'Send plans, renders or a model. We read them and ask what is missing.'], ['Script and storyboard', 'You see every scene as a picture and approve it before we animate.'], ['Light and life', 'We build the scenes: materials, sun, evening light, people and the camera.'], ['The finished film', 'Voice, music and titles in your languages, cut for every channel you use.']];
const process = r => `<section class="ce-way" aria-labelledby="ce-way-title"><div class="ld-wrap">${head('ce-way-title', 'From a drawing to a finished film.', 'The same villa, seen from the same place, at three moments of our work.')}</div>
  <div class="ce-way__pic" data-reveal>${['plan', 'day', 'night'].map(k => `<div>${pic(r, `campaign/estate-villa-${k}.webp`, 1600, 900, { sm: true })}</div>`).join('')}</div>
  <div class="ld-wrap"><ol data-reveal>${STEPS.map(([t, d], i) => `<li><b aria-hidden="true">${i + 1}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>`;

const MATERIAL = [['Floor plans and elevations', 'PDF or CAD, whatever your architect has'], ['Renders or a 3D model', 'Helpful, but not a must'], ['Photos of the site and the view', 'Phone pictures are fine'], ['Logo and brand colours', 'So the film belongs to you'], ['Location and selling points', 'What makes this address special']];
const needs = () => `<section class="ce-needs" aria-labelledby="ce-needs-title"><div class="ld-wrap ce-needs__in">
  <div data-reveal><h2 id="ce-needs-title">What we need from you.</h2><p>Nothing ready yet? Write to us anyway. We start with what you have.</p><ul>${MATERIAL.map(([t, d]) => `<li>${icon('check')}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul></div>
  <div class="ce-out" data-reveal><h3>What you receive.</h3><div class="ce-out__frames" aria-hidden="true"><i>16:9</i><i>1:1</i><i>9:16</i></div><p>Your film in the shapes you need: wide for your website and presentations, square and upright for social media.</p><p>English, Arabic or both: script, voice-over and titles. The Arabic version is written in Arabic, not translated word by word.</p></div>
</div></section>`;
const honest = '<section class="cp-honest"><div class="ld-wrap"><p>The buildings on this page are conceptual visualizations made by CEREVIK. They are not photographs, and they do not show completed developments.</p></div></section>';

l.body = r => `<section class="ld-hero cp-hero ce-hero" data-ld-hero aria-labelledby="ld-title">
  ${stage(r)}<div class="ce-title" aria-hidden="true" data-ld-fitbox>${brand('Your Project')}</div>
  <div class="cp-hero__in">
    <div class="cp-hero__say">
      ${words(l.headline, 'Transform architectural concepts, property imagery and development plans into cinematic AI-powered real estate films designed to capture attention and communicate your property\'s potential.')}
      ${calls(l.act, 'Discuss My Project on WhatsApp')}
    </div>
    <div class="ce-desk">
      ${nameBox('Name of your project', 'Your Project')}
      ${picks('Kind of property', KINDS.map(([, name]) => ({ label: name })))}
      <div class="ce-time"><label class="sr-only" for="ce-time">From the drawing to the finished building</label><input id="ce-time" type="range" min="0" max="100" value="0" step="1" data-ce-time><p aria-hidden="true">${LAYERS.map(([, t], i) => `<button type="button" tabindex="-1" data-ce-go="${i * 50}">${t}</button>`).join('')}</p></div>
    </div>
  </div>
  <p class="cp-concept">Conceptual visualization</p>
</section>
${talkFilm(r, TALK_FILMS.villa, { id: 'villa-film', title: 'See what we do with your plans.', lead: 'Send us your architectural plans. We turn them into a cinematic video that lets buyers walk through their future home before the first stone is laid.', act: l.act })}
${films(r)}
${process(r)}
${needs()}
${scopes(l, ['Choose how far the film should go.', 'Every property is different, so every quote is written for your project.'])}
${honest}
${questions(l)}
${ask(r, l, { title: 'Show them what is coming.', text: 'Tell us about the property. You get an answer and a written quote, made for your project.', facts: FACTS, fields: [
    scopeChoice(l), choice(l), WHO.company('Project or company name'), field({ id: 'place', label: 'Project location', brief: 'Location', max: 100 }), WHO.name, WHO.phone, WHO.email(),
    field({ id: 'length', label: 'Length of the film', brief: 'Video duration', type: 'select', list: ['Up to 30 seconds', '30 to 60 seconds', '1 to 2 minutes', 'Longer than 2 minutes', 'Not sure yet'] }),
    field({ id: 'have', label: 'What do you have already?', brief: 'Available materials', type: 'ticks', list: ['Floor plans', 'Renders', '3D model', 'Site photos', 'Nothing yet'] }),
    field({ id: 'message', name: 'message', label: 'About the project (optional)', type: 'area', max: 900 })
  ] })}`;
const made = page(l);
export default { ...made, talk: [TALK_FILMS.villa], films: [talkFilmEntry(TALK_FILMS.villa)], styles: [...made.styles, 'talk-film.css'], scripts: [...made.scripts, 'talk-film.js'] };
