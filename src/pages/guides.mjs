import { icon, esc, btn, label } from '../helpers.mjs';
import { ctaBand } from '../components.mjs';
import { SERVICE_LINKS } from '../film-services.mjs';

/* Two guides for people who are about to buy a film. No prices are invented here, and every claim can be checked by the reader. */
const PUBLISHED = '2026-12-23';
const COST = {
  slug: 'ai-video-production-cost', title: 'What an AI video costs', headline: 'What an AI video costs, and what moves the price',
  seo: { title: 'AI Video Production Cost: What Moves the Price', description: 'Nine things that make an AI video cheaper or more expensive, three example briefs, and the questions to ask before you compare two quotes.' },
  seoAr: { title: 'كم يكلف إنتاج فيديو بالذكاء الاصطناعي؟', description: 'تسعة عوامل ترفع تكلفة فيديو الذكاء الاصطناعي أو تخفضها، ومقارنة بين ثلاثة أفلام، والأسئلة التي تطرحها قبل المقارنة بين عرضي سعر.' },
  lead: 'Two AI videos of the same length can differ widely in price. Length is only one of nine things that decide it. This guide explains all nine, so you can read a quote and know what you are paying for.',
  toc: [['short', 'The short answer'], ['nine', 'Nine things that move the price'], ['examples', 'Three briefs compared'], ['quotes', 'How to compare two quotes'], ['save', 'Where you can save without hurting the film']]
};
const NINE = [
  ['Number of scenes', 'Every new place needs its own look, its own light and its own tests. A one-minute film in one room is easier than thirty seconds in eight countries.', 'One or two places', 'A new place in every shot'],
  ['How exact the product is', 'A bottle in the distance is easy. A watch in close-up, with the right dial and the right date, is not. Exact products need reference pictures, checks and often repair work by hand.', 'The product appears briefly', 'The product fills the screen'],
  ['People', 'A person who walks through one shot is simple. A person who returns ten times must have the same face, hair and clothes each time, and that takes planning.', 'Nobody, or people far away', 'One face that carries the film'],
  ['Speech', 'Lips have to fit the words, and the voice has to fit the face. Spoken scenes take more attempts than silent ones.', 'Voice-over or titles', 'Characters who talk to each other'],
  ['Movement', 'Slow and clear movement works well. Sport, dance, cloth, water and crowds are where AI pictures break most easily.', 'Calm camera, calm subject', 'Fast action, many moving parts'],
  ['Languages', 'A second language is more than a new voice. Titles change length, and Arabic also changes the reading direction.', 'One language', 'Several, with their own layouts'],
  ['Versions', 'Vertical, square and short versions have to be planned as pictures of their own. A widescreen shot cut down to vertical often loses its subject.', 'One format', 'A full set for every channel'],
  ['Rounds of changes', 'A changed word costs little. A changed idea after production costs almost as much as the first film.', 'Decisions made in the storyboard', 'Decisions made after the edit'],
  ['Music, voices and rights', 'Licensed music, a known voice or the face of a real person bring their own fees and permissions.', 'Library music, an AI voice', 'Commissioned music, real talent']
];
const BRIEFS = [
  ['A fifteen-second social ad', 'One idea, one setting, a presenter with one text', 'Low', ['securevisa-licensing-ads', 'Watch an example']],
  ['A forty-second product film', 'One product in close-up, its inside, a voice-over', 'Medium', ['alcon-mobile', 'Watch an example']],
  ['A two-minute brand film', 'A story, two characters, several places, fast vehicles', 'High', ['two-souls-one-heartbeat', 'Watch an example']]
];
const ASK = ['How many finished seconds and how many scenes are included?', 'Do I approve the look in still pictures before the film is produced?', 'How many rounds of changes are included, and at which steps?', 'Which formats and languages do I receive?', 'Who checks product, logo and text for mistakes?', 'Which music and which voice are used, and what am I allowed to do with them?', 'Who owns the film, and for which countries and how long may I use it?', 'What happens if a shot does not work with AI? Who pays for the other solution?'];

const BRIEF = {
  slug: 'ai-film-brief', title: 'How to brief an AI film', headline: 'How to write a brief for an AI commercial or brand film',
  seo: { title: 'How to Brief an AI Commercial or Brand Film', description: 'A one-page brief for AI films: ten questions, a template to copy, an example, and the mistakes that cost the most time.' },
  seoAr: { title: 'كيف تكتب موجز إعلان أو فيلم بالذكاء الاصطناعي', description: 'موجز من صفحة واحدة لأفلام الذكاء الاصطناعي: عشرة أسئلة، ونموذج جاهز للنسخ، ومثال، والأخطاء التي تضيّع أكثر الوقت.' },
  lead: 'A good brief fits on one page. It does not describe camera moves or prompts. It says what should be different after somebody has watched the film.',
  toc: [['ten', 'Ten questions, one page'], ['template', 'The template'], ['example', 'An example'], ['material', 'What to send with it'], ['mistakes', 'Five mistakes that cost time']]
};
const TEN = [
  ['What should people do or feel afterwards?', 'One sentence. “Book a viewing” is a goal. “Be innovative” is not.'],
  ['Who are they?', 'One group of people, not everybody. Say what they already know about you.'],
  ['What is the one thing they should remember?', 'If you have three, choose. The other two can become films of their own.'],
  ['Where will they see it?', 'A website, a phone, an exhibition wall, a cinema. The place decides format, length and whether there is sound.'],
  ['What must be in it?', 'Product, logo, legal lines, a sentence your management insists on.'],
  ['What must not be in it?', 'Competitors’ colours, sensitive places, clichés of your industry.'],
  ['What does it look like in your head?', 'Two or three films you like, and what exactly you like about each.'],
  ['Which languages and countries?', 'Say it at the start. Reading direction, text length and local rules change the storyboard.'],
  ['When does it have to be ready, and why then?', 'A trade fair is a fixed date. “As soon as possible” is not.'],
  ['Who decides?', 'One name. Films become slow and grey when five people edit them.']
];
const TEMPLATE = ['AI FILM BRIEF', '', '1. After watching, people should: ', '2. The audience: ', '3. The one thing to remember: ', '4. Where it will run (screen, sound on or off): ', '5. Must be in it: ', '6. Must not be in it: ', '7. Films we like, and why: ', '8. Languages and countries: ', '9. Needed by (and the reason for the date): ', '10. Final decision by: ', '', 'Material we can send: product photos / logo / brand book / old films / text approved by our legal team'].join('\n');
const EXAMPLE = [['After watching, people should', 'ask for a private viewing of the penthouse.'], ['The audience', 'buyers who live abroad and visit the city twice a year.'], ['The one thing to remember', 'the light in the evening.'], ['Where it will run', 'the project website, and a large screen in the sales gallery without sound.'], ['Must be in it', 'the terrace, the view to the west, the name of the building.'], ['Must not be in it', 'fast cuts, champagne, a couple in a pool.'], ['Languages', 'English and Arabic titles, no voice.'], ['Needed by', 'the opening of the gallery.'], ['Final decision by', 'the marketing director.']];
const SEND = [['Product photographs', 'Front, back, sides and one with a known object beside it for the size.'], ['Your logo as a vector file', 'SVG, AI or PDF. A picture from the website is too small.'], ['Your brand book', 'Colours, fonts and the things you never do.'], ['Approved wording', 'Prices, claims and legal lines, exactly as they must appear.'], ['Permission for real people', 'If a face or a voice belongs to somebody, we need their written consent.']];
const MISTAKES = [['Writing prompts instead of goals', 'The prompt is our work. If you describe the goal, we may find a better picture than the one you had in mind.'], ['Showing only AI films as a reference', 'Show films, photographs and paintings you love. The best AI films borrow from cinema, not from other AI films.'], ['Changing the idea after the storyboard', 'In the storyboard, a new idea costs an hour. In the finished film, it costs the film.'], ['Forgetting the vertical version', 'If the film should also run on a phone, say so at the beginning. Then every shot is composed for both.'], ['Leaving out the reason for the deadline', 'If we know the date is a trade fair, we can plan a safe version first and a finer one after it.']];

const page = (g, r, body) => `
<article class="guide">
  <header class="guide__head is-dark"><div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><a href="${r}services/ai-video.html">AI Video</a></li><li><span aria-current="page">${esc(g.title)}</span></li></ol></nav>
    ${label('Guide')}
    <h1 class="display guide__title">${esc(g.headline)}</h1>
    <p class="page-hero__lead">${esc(g.lead)}</p>
    <p class="guide__by"><span>By CEREVIK</span> · <time dir="auto" datetime="${PUBLISHED}">23 December 2026</time></p>
  </div></header>
  <div class="container guide__grid">
    <nav class="guide__toc" aria-label="In this guide"><p>In this guide</p><ol>${g.toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>
    <div class="guide__body">${body}</div>
  </div>
</article>

${ctaBand(r, { title: 'Tell us about your film.', lead: 'A few lines are enough: what it is for, who should see it and when it has to be ready.', interest: 'ai-video', text: 'Discuss your film' })}
`;
const more = (r, other) => `<p class="fp-links"><a class="link-arrow" href="${r}blog.html">All articles ${icon('arrowRight')}</a>${other}<a class="link-arrow" href="${r}pricing.html">Prices ${icon('arrowRight')}</a><a class="link-arrow" href="${r}services/ai-brand-films.html">${SERVICE_LINKS['ai-brand-films']} ${icon('arrowRight')}</a><a class="link-arrow" href="${r}services/ai-commercials.html">${SERVICE_LINKS['ai-commercials']} ${icon('arrowRight')}</a><a class="link-arrow" href="${r}films.html">Watch our films ${icon('arrowRight')}</a></p>`;
const base = g => ({ path: `guides/${g.slug}.html`, title: g.title, crumb: g.title, nav: 'services', description: g.seo.description, bodyClass: 'page-guide', styles: ['film-cards.css', 'films.css'], scripts: ['films.js'], guide: { ...g, published: PUBLISHED } });

export const guides = [
  { ...base(COST), card: 'assets/img/films/alcon-mobile.webp', body: r => page(COST, r, `
    <section id="short"><h2>The short answer</h2>
      <p>There is no honest price per minute. A calm thirty-second film with one place, no people and one language can cost a fraction of a thirty-second film with talking characters, a product in close-up and versions for five channels.</p>
      <p>So ask for a price for <em>your film</em>, and make sure the offer says what it includes. The nine points below are what a studio looks at when it calculates. We look at the same ones.</p></section>
    <section id="nine"><h2>Nine things that move the price</h2>
      <ol class="guide__nine">${NINE.map(([t, d, low, high], i) => `<li><span class="guide__no">${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p><p class="guide__scale"><span><i>Costs less</i>${esc(low)}</span><span><i>Costs more</i>${esc(high)}</span></p></div></li>`).join('')}</ol></section>
    <section id="examples"><h2>Three briefs compared</h2>
      <p>These are three films from our own portfolio. The last column says how much work they are in relation to each other, not what they cost.</p>
      <div class="guide__table"><table><thead><tr><th scope="col">Film</th><th scope="col">What makes it easy or hard</th><th scope="col">Effort</th></tr></thead><tbody>${BRIEFS.map(([t, d, e, [slug, link]]) => `<tr><th scope="row">${esc(t)}<a href="${r}films/${slug}.html">${link}</a></th><td>${esc(d)}</td><td><b class="guide__effort guide__effort--${e.toLowerCase()}">${e}</b></td></tr>`).join('')}</tbody></table></div></section>
    <section id="quotes"><h2>How to compare two quotes</h2>
      <p>If one offer is half the price of another, they usually do not describe the same film. Put these eight questions to both studios.</p>
      <ul class="guide__check">${ASK.map(q => `<li>${icon('check')}<span>${esc(q)}</span></li>`).join('')}</ul></section>
    <section id="save"><h2>Where you can save without hurting the film</h2>
      <p>Choose fewer places and stay in them longer. Let a voice-over tell what characters would have to act. Decide everything you can in the storyboard. Plan the vertical version from the first day, so nobody has to repair it later.</p>
      <p>Do not save on selection and finishing. That is the part a viewer notices, even when they cannot say why a film looks cheap.</p>
      ${more(r, `<a class="link-arrow" href="${r}guides/ai-film-brief.html">How to brief an AI film ${icon('arrowRight')}</a>`)}</section>`) },
  { ...base(BRIEF), card: 'assets/img/films/two-souls.webp', body: r => page(BRIEF, r, `
    <section id="ten"><h2>Ten questions, one page</h2>
      <ol class="guide__nine">${TEN.map(([t, d], i) => `<li><span class="guide__no">${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol></section>
    <section id="template"><h2>The template</h2>
      <p>Copy it into an email, or write directly into the field and take it with you to our contact form.</p>
      <div class="guide__form" data-brief><label class="sr-only" for="brief-text">Your brief</label><textarea id="brief-text" rows="17" spellcheck="true">${esc(TEMPLATE)}</textarea>
      <p class="guide__acts"><button type="button" class="btn btn--ghost" data-brief-copy><span class="btn__text">Copy the text</span><span class="btn__ico">${icon('copy')}</span></button><a class="btn btn--primary" href="${r}contact.html?interest=ai-video" data-idea-link data-brief-send><span class="btn__text">Send it to CEREVIK</span><span class="btn__ico">${icon('arrowRight')}</span></a></p></div></section>
    <section id="example"><h2>An example</h2>
      <p>This brief is invented. It shows how short a useful answer can be.</p>
      <dl class="guide__example">${EXAMPLE.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
    <section id="material"><h2>What to send with it</h2>
      <ul class="guide__send">${SEND.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ul></section>
    <section id="mistakes"><h2>Five mistakes that cost time</h2>
      <ol class="guide__nine guide__nine--plain">${MISTAKES.map(([t, d], i) => `<li><span class="guide__no">${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol>
      ${more(r, `<a class="link-arrow" href="${r}guides/ai-video-production-cost.html">What an AI video costs ${icon('arrowRight')}</a>`)}</section>`) }
];
