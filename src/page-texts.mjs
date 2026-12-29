import { esc, icon, sectionHead, faqList } from './helpers.mjs';
import { filmService, SERVICE_LINKS } from './film-services.mjs';

/* Longer texts for four pages that had few words: Interactive Screens, Brand Hub, Campaign Intelligence and Films.
   Every line rests on something the website already says. No results, no numbers of clients, no promises.
   The Arabic words stand in src/locales/ar-texts.mjs; tools/check-locales.mjs stops a build that lacks one. Look: assets/css/page-text.css */
const arrow = (href, text) => `<a class="link-arrow" href="${href}">${esc(text)} ${icon('arrowRight')}</a>`;

/** A question or a hint on the left of each line, the answer on the right. small: a place, or [address, name] of a film. */
const lines = (head, rows, r) => `<section class="section pt">
  <div class="container faq-section__grid">
    ${sectionHead(head)}
    <div class="pt-lines">
      ${rows.map(([title, text, small]) => `<article class="pt-line" data-reveal><div>${small ? `<p class="pt-line__small">${Array.isArray(small) ? `<a href="${r}${small[0]}">${esc(small[1])}</a>` : esc(small)}</p>` : ''}<h3>${esc(title)}</h3></div><p>${esc(text)}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>`;

const list = ([title, items]) => `<div class="pt-list" data-reveal><h3>${esc(title)}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;

const questions = (name, faqs) => `<section class="section faq-section is-tinted">
  <div class="container faq-section__grid">
    ${sectionHead({ label: 'FAQ', title: `${esc(name)}, answered.` })}
    ${faqList(faqs)}
  </div>
</section>`;

// ── Interactive Screens ──
export const SCREENS_FAQ = [
  ['What is an interactive screen?', 'It is a large screen that people use with a finger, like a phone. They choose what they want to see, and the screen answers. It can stand as a kiosk, hang on a wall, run on a television or lie on a table as a menu tablet.'],
  ['Does someone have to stand next to it?', 'No. A presentation needs a speaker. A touch screen works alone, because each visitor chooses the next page.'],
  ['Can it work in Arabic and in English?', 'Yes. The Arabic pages read from right to left, as they should. A second language is quoted separately.'],
  ['Can it show our own data or take bookings?', 'That is not part of the packages, but we can plan it. Tell us which system you use. We check what is possible and then send you a quote.'],
  ['Can we use it again after the event?', 'Yes. The same pages can welcome people at your next event or in your reception.']
];
export const screensText = r => `${lines({ label: 'Where a screen helps', title: 'Start with the questions people ask.', lead: 'Think of the place where people stand and wait. What do they ask your team every day? Each question can become a page on the screen.' }, [
  ['“When is breakfast, and where is the spa?”', 'A welcome screen shows the rooms, the restaurant, the spa and the way to the beach.', 'Hotel lobby'],
  ['“What does your company do?”', 'Visitors open the subject they care about, even while your team is talking to someone else.', 'Event booth'],
  ['“What will I see from the window?”', 'People choose a floor, look at the plan and see the view.', 'Property showroom'],
  ['“Where do I have to go?”', 'A map answers at once, so nobody has to queue for a simple question.', 'Clinic, mall or office'],
  ['“What is in this dish?”', 'A menu tablet on the table shows each dish with its picture.', 'Restaurant'],
  ['“What am I looking at?”', 'Short texts and pictures explain it, and every visitor reads at their own speed.', 'Museum or school']
], r)}

<section class="section is-dark pt">
  <div class="container pt-split">
    <div class="pt-split__text">${sectionHead({ label: 'Who does what', title: 'We design it. You choose the screen.', lead: 'The price covers the design and its pages. The screen itself is not included, so you are free to buy one, rent one or use the one you have.' })}
      <p class="fp-links" data-reveal>${arrow(`${r}pricing.html#screens`, 'See packages and prices')}${arrow(`${r}contact.html?interest=interactive-screens`, 'Plan our screen')}</p></div>
    <div class="pt-lists">${list(['What we make', ['Every page, from the first one that invites people to the last', 'Buttons that are big enough for a finger and clear at any age', 'Your colours, letters and pictures', 'The right size for a kiosk, a wall, a television or a tablet', 'Two rounds of changes']])}${list(['What you bring', ['The screen, its size and whether it stands upright or lies wide', 'Your logo, texts and pictures', 'The questions your visitors ask most', 'The date of your event or opening']])}</div>
  </div>
</section>

${questions('Interactive screens', SCREENS_FAQ)}`;

// ── Brand Hub and Campaign Intelligence ──
const HUB = {
  faqs: [
    ['How do we get Brand Hub?', 'We offer it together with our identity projects. Tell us about your brand and your team, and we show it to you in a short walkthrough.'],
    ['Can people outside our company use it?', 'Yes. You share with partners through roles and links that expire. A printer can get the logo without seeing everything else.'],
    ['We already have a logo. What then?', 'Tell us what you have. We can also refresh an existing brand: we modernise what works and keep the recognition you have built.'],
    ['Who owns the files?', 'You do. Once the identity project is complete and paid for, the final artwork and the source files are yours.'],
    ['What happens when something changes?', 'The new version takes the place of the old one in the hub. Nobody has to send it around again.']
  ],
  text: r => `${lines({ index: '03', label: 'Why a hub', title: 'Four moments every brand knows.', lead: 'A logo is approved once and then used by many hands. This is where it goes wrong, and what the hub does about it.' }, [
    ['“Is this the latest logo?”', 'The hub keeps one approved version. When it changes, everyone opens the new one.'],
    ['“The printer needs another format.”', 'The logo and the symbol are there in every approved format and colour, ready to share through a link that expires.'],
    ['“Which green is our green?”', 'The guidelines are a living page, not a file in an old email. Colours, letters and rules stand in one place.'],
    ['“I will quickly make a new slide.”', 'Templates for presentations, print and social media are ready to fill in, so new work starts on brand.']
  ], r)}

<section class="section is-dark pt">
  <div class="container pt-split">
    <div class="pt-split__text">${sectionHead({ index: '04', label: 'What is inside', title: 'It does not start empty.', lead: 'We load the hub with everything your identity project has produced. Your team opens it and finds finished work, sorted and tagged.' })}
      <p class="fp-links" data-reveal>${arrow(`${r}services/brand-identity.html`, 'See the Brand Identity service')}${arrow(`${r}logo-branding.html`, 'Page through our brand books')}</p></div>
    <div class="pt-lists">${list(['From your identity project', ['Logo and symbol, for every size from favicon to billboard', 'Colours and typography', 'Brand guidelines', 'Business cards, documents and presentation templates', 'Social profiles and announcement graphics']])}${list(['Easy to find again', ['Search by name, tag or campaign', 'Versions, so everyone can tell the old file from the new one', 'Permissions for teams and partners', 'A view of who uses which file, and where']])}</div>
  </div>
</section>`
};
const INSIGHTS = {
  faqs: [
    ['What do we need to begin?', 'Your ad accounts and your campaign data. We go through the first steps together in a walkthrough.'],
    ['Can we use it today?', 'Campaign Intelligence is in early access. Tell us about your team and the channels you use, and we will set up a walkthrough.'],
    ['Does it guarantee better results?', 'No tool can. It shows which version did better, so the next decision rests on facts and not on taste.'],
    ['What do our managers get to see?', 'A clear summary every week, so they do not have to read the whole dashboard.'],
    ['Can you also make the new versions?', 'Yes. Our studio makes the same idea in other colours, lengths or languages, so you can compare what works.']
  ],
  text: r => `${lines({ index: '03', label: 'What it answers', title: 'Four questions after every campaign.', lead: 'Each answer leads to a decision, not only to a chart.' }, [
    ['“Which opening works?”', 'Openings, pictures and messages are scored, so you see what people react to.'],
    ['“Where does it work?”', 'The results of all your channels stand in one view, instead of one report for each channel.'],
    ['“For whom does it work?”', 'Audience signals show which idea speaks to which group of people.'],
    ['“What do we make next?”', 'The findings go straight into the next round: more of the strong idea, less of the weak one.']
  ], r)}

<section class="section is-dark pt">
  <div class="container pt-split pt-split--ads">
    <div class="pt-split__text">${sectionHead({ index: '04', label: 'What is a variant?', title: 'One idea, two colours.', lead: 'For ITSEC in Dubai we made a product ad in two versions, one in gold and one in green. Each of them is a variant: the same idea, shown in another way.' })}
      <p class="pt-more" data-reveal>An ad can also change its first seconds, its message or its length. Campaign Intelligence puts the numbers next to each version, so you compare ideas and not only totals.</p>
      <p class="fp-links" data-reveal>${arrow(`${r}films/crypto-platform-ads.html`, 'Watch both ads')}${arrow(`${r}services/ai-commercials.html`, SERVICE_LINKS['ai-commercials'])}</p></div>
    <figure class="pt-ads" data-reveal>${[['gold', 'Gold version'], ['green', 'Green version']].map(([c, name]) => `<div><img src="${r}assets/img/films/itsec-crypto-platform-${c}-sm.webp" srcset="${r}assets/img/films/itsec-crypto-platform-${c}-sm.webp 400w, ${r}assets/img/films/itsec-crypto-platform-${c}.webp 720w" sizes="(max-width: 760px) 42vw, 260px" alt="${name}" width="720" height="1280" loading="lazy" decoding="async"><span>${name}</span></div>`).join('')}<figcaption>An example of two variants, not a result.</figcaption></figure>
  </div>
</section>`
};
export const PLATFORM_TEXTS = { 'brand-hub': HUB, insights: INSIGHTS };
export const platformText = (p, r) => PLATFORM_TEXTS[p.slug]?.text(r) || '';
export const platformQuestions = p => PLATFORM_TEXTS[p.slug] ? questions(p.title, PLATFORM_TEXTS[p.slug].faqs) : '';

// ── Films ── (the price line is the one of the AI Brand Films page, so both always say the same)
const price = filmService('ai-brand-films').faqs.find(([q]) => q.startsWith('What does'))[1];
export const FILMS_FAQ = [
  ['Are these films made with AI?', 'Yes. The pictures are generated with AI and directed by people. The page of each film says who it was made for, what it had to do and how it was made.'],
  ['Is all of this paid work for clients?', 'No, and we say so. “Made for” means that the film was made for that client. “Self-initiated” means that we made it on our own initiative, for our portfolio.'],
  ['Can we get a film like one of these?', 'Yes. Tell us which one you liked and what you would change. You approve people, products and light in still pictures before anything moves.'],
  ['What does an AI film cost?', price]
];
export const filmsLook = r => lines({ label: 'How to watch', title: 'What to look for in each film.', lead: 'You can simply enjoy them. These five hints show you the decisions behind the picture, so you know what to ask for in your own film.' }, [
  ['Look at the faces.', 'Each character returns in close-up, in a fight and in a wide shot, and you know her every time. In a long AI film this is hard to do, so check it first in any showreel.', ['films/cyber-knuckle.html', 'Cyber Knuckle: Endless Battle']],
  ['Look at the light.', 'Low sun, dust and long shadows hold the forest and the desert together. The car, the motorcycle and the black suit stay the same all the way.', ['films/two-souls-one-heartbeat.html', 'Two Souls, One Heartbeat']],
  ['Follow the colour red.', 'Everything is black, grey or steel. Red appears only where the phone is alive. When its parts float apart, you see what no camera can film.', ['films/alcon-mobile.html', 'Alcon Mobile']],
  ['Turn the sound off.', 'Every key phrase stands on the screen in large letters, so the ad still works on a silent phone. The skyline says Dubai before the voice does.', ['films/securevisa-licensing-ads.html', 'SecureVisa licensing ads']],
  ['Compare the two colours.', 'The platform film exists in gold and in green. One idea in two versions is a simple way to find out what your audience prefers.', ['films/crypto-platform-ads.html', 'Crypto platform ads']]
], r);
export const filmsQuestions = () => questions('AI films', FILMS_FAQ);
