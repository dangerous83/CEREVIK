import { icon, esc, btn, sectionHead, faqList } from './helpers.mjs';
import { ctaBand } from './components.mjs';
import { landingLinks } from './landing-links.mjs';
import { filmCard, filmOf, lampHero } from './films.mjs';

/* Pages below AI Video, one search intention each: brand films, commercials, and the UAE.
   Only what the studio offers and what its films show. No prices, no promised dates: those belong in a proposal. */
export const SERVICE_LINKS = { 'ai-video': 'AI video production', 'ai-brand-films': 'AI brand films', 'ai-commercials': 'AI commercials', 'ai-video-dubai': 'AI video in Dubai and the UAE' };

export const FILM_SERVICES = [
  {
    slug: 'ai-brand-films', name: 'AI Brand Films', type: 'AI brand film production', film: 'two-souls-one-heartbeat', focus: '60% 55%',
    seo: { title: 'Corporate AI Brand Films & Founder Stories', description: 'Human-directed AI brand films for corporate communications, investor meetings and launches in Dubai, the UAE and beyond. See completed films.' },
    h1: 'AI brand films with the weight of cinema.',
    lead: 'A brand film leaves people with one feeling about you. We write it, direct it and produce it with generative AI, so the story can go where a camera crew cannot.',
    uses: ['Where a brand film earns its place', 'One film can open a website, a sales meeting, an exhibition or an investor evening.', [
      ['The brand story', 'Who you are and what you stand for, in one or two minutes that people watch to the end.'],
      ['The founder’s story', 'How it began, what it took and where it is going. Old photographs can become moving scenes.'],
      ['The launch', 'The film that opens a product, a property or a new name.'],
      ['Luxury and lifestyle', 'Slow light, real materials and very little text. What you leave out matters most.'],
      ['Technology you cannot film', 'Software, networks and ideas, turned into something people can see.'],
      ['The occasion', 'An anniversary, an opening or a holiday that your audience celebrates.']
    ]],
    proof: ['See it in finished films', 'Watch them in full, and look for one thing in each.', [['two-souls-one-heartbeat', 'Look at the car: it is the same car from dawn to dusk.'], ['cyber-knuckle', 'Look at the faces: the same people return for almost six minutes.'], ['alcon-mobile', 'Look at the light: one red colour leads your eye through the film.']]],
    steps: [
      ['Brief', 'Audience, message and the feeling that should stay. We ask before we choose any tool.'],
      ['Script and storyboard', 'You read the story and see it as still pictures before anything moves.'],
      ['The look', 'We settle faces, clothes, products and light in still frames. You approve them.'],
      ['Production', 'Each shot is generated many times. We keep the take that holds up on a big screen.'],
      ['Edit, colour and sound', 'One rhythm, one grade, music, effects and voice.'],
      ['Delivery', 'The film, plus the shorter and vertical cuts your channels need.']
    ],
    faqs: [
      ['How long should a brand film be?', 'One to two minutes is enough for most stories. We plan the shorter cuts for social media at the same time, so they do not feel like leftovers.'],
      ['Can our product and our people look the same in every shot?', 'Products, places and invented characters are planned for that: you approve their look before production starts. Real people need to give their permission first, and we tell you honestly when a camera is the better choice for them.'],
      ['What does an AI brand film cost?', 'A 15-second AI video is AED 450, 45 to 60 seconds is AED 750, and one and a half to two minutes is AED 1,300. Picture, voice-over and music are included.'],
      ['Who owns the finished film?', 'You do. Usage rights for delivered work are set out clearly in every agreement.'],
      ['Our project is confidential. How do we start?', 'Write to us without the details and say that it is confidential. We agree with you how to handle the material before you share it.']
    ],
    related: ['ai-commercials', 'ai-video', 'ai-video-dubai']
  },
  {
    slug: 'ai-commercials', name: 'AI Commercials', type: 'AI commercial production', film: 'alcon-mobile', focus: '50% 45%',
    seo: { title: 'AI Commercial Production & Video Ads for UAE Brands', description: 'AI video ads and product films for Dubai and UAE brands, with English and Arabic versions. Watch campaigns made for SecureVisa Group and ITSEC.' },
    h1: 'AI commercials people stop for.',
    lead: 'A commercial has seconds to make its point. We build each one around a single idea, produce it with generative AI and cut it for every screen it has to live on.',
    uses: ['What we make', 'From a fifteen-second story to a full launch film.', [
      ['Product films', 'Your product from every side, inside and out, in exactly the light you want.'],
      ['Launch campaigns', 'One main film, and the shorter ads that carry it through the launch.'],
      ['Presenter ads', 'A speaking presenter, created with AI, in the setting your offer needs.'],
      ['Social video ads', 'Vertical ads for Reels, TikTok and Shorts that make sense without sound.'],
      ['App and platform ads', 'Screens and software, shown as objects that people want to touch.'],
      ['Several versions', 'The same idea in other colours, lengths or languages, so you can compare what works.']
    ]],
    proof: ['Ads we have made', 'Two for clients in Dubai and one of our own.', [['securevisa-licensing-ads', 'A dry subject, clear in fifteen seconds.'], ['crypto-platform-ads', 'One product, two colour versions.'], ['alcon-mobile', 'A product film with its own voice-over.']]],
    steps: [
      ['One idea', 'We agree on the single thing a viewer should remember.'],
      ['Script and storyboard', 'You see every shot as a still picture, with its text and its timing.'],
      ['Product check', 'Shape, colour and label are compared with your photographs before the film moves.'],
      ['Production', 'We generate, select and direct the ad shot by shot.'],
      ['Finish', 'Edit, colour, sound and voice. Logos, prices and legal lines are set by hand, so they stay sharp and correct.'],
      ['Every screen', 'Widescreen, square and vertical files, ready for your media team.']
    ],
    faqs: [
      ['Can you work from product photographs only?', 'Yes. Good photographs from several sides are the best start. We turn them into moving shots and check shape, colour and label against the originals.'],
      ['Can an AI commercial run on television?', 'Tell us where it will run before we start. Channels and platforms have their own technical rules, and we plan the file for them.'],
      ['Do we have to say that an ad was made with AI?', 'That depends on the country and the platform, and the rules keep changing. We tell you what was generated, so that you can label it correctly.'],
      ['Do you work with agencies?', 'Yes. We often join agencies and in-house teams as their AI production partner.'],
      ['How fast can you deliver?', 'First ideas often arrive within days. The final date depends on length, revisions and finishing, and we confirm a schedule in every proposal.']
    ],
    related: ['ai-brand-films', 'ai-video', 'ai-video-dubai']
  },
  {
    slug: 'ai-video-dubai', name: 'AI Video Dubai & UAE', type: 'AI video production', film: 'securevisa-licensing-ads', focus: '50% 30%',
    seo: { title: 'AI Video Production Dubai: Arabic & English Films', description: 'Campaign films planned for a Dubai and UAE audience: Arabic and English scripts, local places, media rules and holidays. See films made for Dubai companies.' },
    h1: 'AI video production for Dubai and the UAE.',
    lead: 'We produce AI commercials, corporate brand films and real estate launch videos for Dubai and UAE businesses. Our studio works remotely from the Philippines, four hours ahead of Dubai, with a direct UAE contact line.',
    uses: ['What changes when your audience is here', 'A film for the Gulf is not a film with a skyline in it. These points decide whether it feels right.', [
      ['Arabic is planned, not added', 'Arabic reads from right to left, needs its own line breaks and changes the rhythm of a voice-over. We plan both versions in the storyboard, so neither looks like a translation.'],
      ['Places people know', 'Your audience knows every tower. We check buildings, roads and signs against references before a shot goes into the edit.'],
      ['Subjects with rules', 'Licensing, finance and property need exact wording. Send us the text your compliance team has approved, and the script keeps to it.'],
      ['The calendar', 'Ramadan, Eid, Flag Day on 3 November and Eid Al Etihad on 2 and 3 December. Brief us early for these dates, because everybody else is planning for them too.']
    ]],
    proof: ['Made for companies in Dubai', 'Vertical ads for a licensing firm and a technology company.', [['securevisa-licensing-ads', 'DFSA and virtual asset licensing, explained by an AI presenter.'], ['crypto-platform-ads', 'A trading platform and a rocket launch, in four versions.']]],
    rules: ['Know this before you plan an AI film in the UAE', [
      ['National symbols and public figures', 'The UAE’s National Media Authority says that AI pictures or videos of national symbols or public figures need official approval first. If your idea includes them, plan time for the approval, or let us find another picture for the same feeling.'],
      ['National dress in advertising', 'The authority says that in advertising the Emirati kandura is only for Emiratis. Plan the people and their clothes with that in mind.'],
      ['Filming on location', 'Commercial filming in Dubai needs a permit. A generated film is not shot on location, but the rules for advertising still apply to what it shows.']
    ], ['Source: Khaleej Times on the National Media Authority, 30 September 2026', 'https://www.khaleejtimes.com/uae/uae-national-media-authority-warns-against-ai-images-of-national-symbols-rules'], 'This is general information, not legal advice. Please check your own case with the authority or your lawyer.'],
    places: ['Saudi Arabia and Qatar', 'The same team works for Riyadh, Jeddah and Doha, five hours behind our studio. For films in the Kingdom we plan the Arabic version first. The days to plan for are Founding Day on 22 February and National Day on 23 September in Saudi Arabia, and National Day on 18 December in Qatar.'],
    steps: [
      ['Say hello', 'WhatsApp or call +971 56 164 3886, or send a short brief.'],
      ['Talk it through', 'Your morning is our afternoon, so calls fit into a normal working day.'],
      ['Script in both languages', 'English and Arabic are written side by side and approved by you.'],
      ['Look and production', 'You approve still frames first. Then we produce the film shot by shot.'],
      ['Review', 'You leave notes when it suits you. We pick them up in our next working day.'],
      ['Delivery', 'Files for every screen, with Arabic and English titles or voice.']
    ],
    faqs: [
      ['Do you have an office in Dubai?', 'No. Our studio is in the Philippines, and we work with clients in the UAE remotely. You reach us on a UAE phone number and on WhatsApp.'],
      ['Can you make the film in Arabic and in English?', 'Yes. Titles, layout and voice-over can be made for both languages. We ask an Arabic speaker on your side to approve the final wording.'],
      ['Can you also film in Dubai?', 'AI films, animation and editing are produced remotely. If your project needs a camera on location, tell us in the brief and we will say what is possible.'],
      ['What does an AI video cost in Dubai?', 'The place does not change the price. A 15-second AI video is AED 450, 45 to 60 seconds is AED 750, and one and a half to two minutes is AED 1,300. Picture, voice-over and music are included.'],
      ['How do we start?', 'Send a short brief with your goal, your references and your date. A strategist replies within one business day.']
    ],
    related: ['ai-commercials', 'ai-brand-films', 'ai-video']
  }
];
export const filmService = slug => FILM_SERVICES.find(s => s.slug === slug);

/** What separates a real-looking AI film from a row of clips. Also used on the AI Video page. */
export const QUALITY = [
  ['Direction', 'Every shot has a reason, a lens and a camera move before anything is generated.'],
  ['The same world', 'Faces, clothes, products and light are settled in still frames first, then carried from shot to shot.'],
  ['Strict selection', 'We look at hands, eyes, reflections, lettering and movement before a take may enter the edit.'],
  ['One edit, one grade', 'The film is cut and coloured as one piece, so it does not feel like a row of clips.'],
  ['Sound and voice', 'Music, effects and voice carry half of the feeling. Voice-over can be made in several languages.'],
  ['Every format', 'One widescreen film, and the vertical and square cuts that your channels need.']
];
export const qualitySection = (index = '') => `<section class="section fq" aria-labelledby="fq-h">
  <div class="container">
    ${sectionHead({ index, label: 'Quality', title: '<span id="fq-h">What makes an AI film look real.</span>', lead: 'The tools are the same for everybody. These six habits make the difference.' })}
    <ol class="fq-list" data-stagger>${QUALITY.map(([t, d], i) => `<li data-reveal><span>${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  </div>
</section>`;

/** An honest answer to "should this be AI at all?". */
export const fitSection = () => `<section class="section is-dark fit" aria-labelledby="fit-h">
  <div class="container">
    ${sectionHead({ label: 'Before you decide', title: '<span id="fit-h">AI or a camera?</span>', lead: 'We say it openly when a normal film shoot would serve you better. Often the answer is both.' })}
    <div class="fit__grid">
      <div class="fit__col fit__col--ai" data-reveal><h3 class="h3">AI is the stronger choice when</h3><ul>${['the place or the scene would be impossible or too costly to film', 'your product is not built yet, or people should see inside it', 'you need several languages, lengths or versions of one idea', 'the story needs cinema, and there is no crew, cast or travel in the plan'].map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul></div>
      <div class="fit__col" data-reveal><h3 class="h3">A camera is the stronger choice when</h3><ul>${['a real person has to be seen saying something true, such as a customer or a founder', 'an event is happening, and people will ask for the real pictures', 'the film is evidence, for example of a site, a test or a result', 'a very exact product detail has to be shown for legal reasons'].map(t => `<li>${icon('video')}<span>${t}</span></li>`).join('')}</ul></div>
    </div>
  </div>
</section>`;

const uses = s => `<section class="section" id="what-it-is-for">
  <div class="container">
    ${sectionHead({ index: '01', label: s.name, title: esc(s.uses[0]), lead: esc(s.uses[1]) })}
    <div class="deliv-grid${s.uses[2].length === 4 ? ' deliv-grid--two' : ''}" data-stagger>${s.uses[2].map(([t, d], i) => `<article class="deliv" data-reveal data-tilt><span class="deliv__num">${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p><span class="deliv__line" aria-hidden="true"></span></article>`).join('')}</div>
  </div>
</section>`;
const proof = (s, r) => `<section class="section is-dark films-band" id="films" aria-labelledby="films-h">
  <div class="container">
    ${sectionHead({ index: '02', label: 'Films', title: `<span id="films-h">${esc(s.proof[0])}</span>`, lead: esc(s.proof[1]) })}
    <div class="fc-row${s.proof[2].length === 2 ? ' fc-row--two' : ''}">${s.proof[2].map(([slug, note]) => filmCard(filmOf(slug), r, { note, sizes: '(max-width: 760px) 92vw, 33vw' })).join('')}</div>
    <div class="center-actions">${btn({ href: `${r}films.html`, text: 'See all films', variant: 'ghost', ico: 'film' })}</div>
  </div>
</section>`;
const steps = s => `<section class="section" aria-labelledby="steps-h">
  <div class="container">
    ${sectionHead({ label: 'Process', title: '<span id="steps-h">From the first call to the finished film.</span>', lead: 'You see and approve the important steps before they become expensive to change.' })}
    <ol class="fsteps" data-stagger>${s.steps.map(([t, d], i) => `<li data-reveal><span>${i + 1}</span><div><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol>
  </div>
</section>`;
const rules = s => !s.rules ? '' : `<section class="section rules is-tinted" aria-labelledby="rules-h">
  <div class="container rules__grid">
    <div><h2 class="h2" id="rules-h">${esc(s.rules[0])}</h2><p class="fine">${esc(s.rules[3])}</p><p class="fine"><a href="${s.rules[2][1]}" target="_blank" rel="noopener">${esc(s.rules[2][0])}</a></p></div>
    <div class="rules__list">${s.rules[1].map(([t, d]) => `<div><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
  </div>
</section>
<section class="section section--tight gulf"><div class="container gulf__in"><h2 class="h2">${esc(s.places[0])}</h2><p class="lead">${esc(s.places[1])}</p></div></section>`;

export const filmServicePage = s => ({
  path: `services/${s.slug}.html`, title: s.name, crumb: s.name, description: s.seo.description, nav: 'services', bodyClass: `page-film-service page-${s.slug}`,
  styles: ['film-cards.css', 'films.css'], scripts: ['films.js'], card: `assets/img/films/${filmOf(s.film).videos[0].file}.webp`, filmService: s, faqs: s.faqs,
  body: r => `
${lampHero({ r, film: s.film, focus: s.focus, crumbs: [['services.html', 'Services'], ['services/ai-video.html', 'AI Video'], ['', s.name]], kind: SERVICE_LINKS['ai-video'], title: esc(s.h1), lead: s.lead, actions: `${btn({ href: `${r}contact.html?interest=ai-video`, text: 'Discuss your film' })}${btn({ href: '#films', text: 'View selected films', variant: 'ghost', ico: 'play' })}` })}

${uses(s)}

${proof(s, r)}

${s.slug === 'ai-video-dubai' ? `<section class="section" id="dubai-industries"><div class="container">
  ${sectionHead({label:'Dubai industries',title:'AI films for your next UAE campaign.',lead:'Choose the brief that fits the business you are growing. Each film is scoped to your audience, language and approved brand assets.'})}
  <div class="deliv-grid" data-stagger>
    ${[
      ['Real estate and property launches','Show the vision of a property before it is built, using approved architectural references. Create launch teasers, property walkthrough concepts and short social advertisements.','services/3d-animation.html','See 3D visualisation'],
      ['Corporate and professional services','Explain a company, a complex service or a new offer with a directed film. For licensing and technology examples, see our delivered work for SecureVisa and ITSEC.','case-studies.html','See Dubai client work'],
      ['Advertising agencies and marketing teams','Produce AI commercials, product films and campaign variations for Reels, TikTok, websites and presentations, including English and Arabic versions.','services/ai-commercials.html','Explore AI commercials']
    ].map(([title,lead,href,text],i)=>`<article class="deliv" data-reveal><span class="deliv__num">0${i+1}</span><h3 class="h3">${esc(title)}</h3><p>${esc(lead)}</p><a class="link-arrow" href="${r}${href}">${esc(text)} ${icon('arrowRight')}</a></article>`).join('')}
  </div></div></section>` : ''}

${rules(s)}

${s.rules ? '' : qualitySection('03')}

${steps(s)}

${fitSection()}

<section class="section faq-section">
  <div class="container faq-section__grid">
    ${sectionHead({ label: 'Questions', title: 'Questions before you start.' })}
    ${faqList(s.faqs)}
  </div>
</section>

${landingLinks(s.slug, r)}

<section class="section section--tight fnext"><div class="container">
  <h2 class="h3">Keep reading</h2>
  <p class="fp-links">${s.related.map(x => `<a class="link-arrow" href="${r}services/${x}.html">${esc(SERVICE_LINKS[x])} ${icon('arrowRight')}</a>`).join('')}<a class="link-arrow" href="${r}pricing.html">Prices ${icon('arrowRight')}</a><a class="link-arrow" href="${r}guides/ai-video-production-cost.html">What an AI video costs ${icon('arrowRight')}</a><a class="link-arrow" href="${r}guides/ai-film-brief.html">How to brief an AI film ${icon('arrowRight')}</a><a class="link-arrow" href="${r}guides/ai-advertising-for-uae-businesses.html">AI advertising for UAE businesses ${icon('arrowRight')}</a></p>
</div></section>

${ctaBand(r, { title: 'Tell us about your film.', lead: 'A few lines are enough: what it is for, who should see it and when it has to be ready.', interest: 'ai-video', text: 'Discuss your film' })}
`
});
