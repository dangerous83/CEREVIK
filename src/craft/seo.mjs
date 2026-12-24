import { esc, icon, label, sectionHead } from '../helpers.mjs';
import { serviceCopy } from '../craft.mjs';

/* SEO: a light in the dark with four scores around it, the journey of one search, and an example page the visitor improves
   (assets/js/seo.js, assets/css/seo.css). The scores are the ones Google Lighthouse gave our own home page on the day below. */
const SCORES = [
  ['speed', 'Performance', 99, 'How quickly the page opens. People leave slow pages before they have read a word.'],
  ['access', 'Accessibility', 100, 'Whether everybody can use it, also with a keyboard or a screen reader.'],
  ['craft', 'Best practices', 100, 'Whether it is built safely and correctly, with nothing broken behind the scenes.'],
  ['seo', 'SEO', 100, 'Whether a search engine can open the page, read it and understand what it is about.']
];
const MEASURED = '25 December 2026';
const ring = () => '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="46" pathLength="100"/></svg>';

export function hero(s, group, r) {
  const [, name, value, line] = SCORES[3];
  return `<section class="craft is-dark sx" data-sx aria-labelledby="craft-title">
  <div class="craft__scene"><canvas data-sx-canvas aria-hidden="true"></canvas></div>
  <div class="container sx__grid">
    ${serviceCopy(s, group, r, { lead: 'A website without SEO is a light nobody sees. We help search engines read your pages, so the right people find them.' })}
    <div class="sx-side">
      <div class="sx-lamp" data-sx-lamp>
        <div class="sx-big" data-sx-big style="--v:${value}">${ring()}<strong data-sx-num aria-hidden="true">${value}</strong></div>
        <div class="sx-rings" role="group" aria-label="Four scores. Choose one to see what it means">${SCORES.map(([k, t, v, d], i) => `<button type="button" class="sx-ring sx-ring--${i + 1}" data-sx-ring="${k}" aria-pressed="${k === 'seo'}" style="--v:${v}"><span class="sx-ring__dial">${ring()}<b>${v}</b></span><span class="sx-ring__name">${esc(t)}</span><span data-sx-line hidden>${esc(d)}</span></button>`).join('')}</div>
      </div>
      <div class="sx-say" data-sx-say><strong data-sx-name>${name}</strong><p data-sx-text>${line}</p></div>
      <p class="sx-proof">Real scores of our own home page, measured with Google Lighthouse on ${MEASURED}. They change a little with every test.</p>
    </div>
  </div>
</section>`;
}

const JOURNEY = [
  ['It looks for pages', 'A search engine sends out small programs. They follow links from page to page. A page without links stays in the dark.'],
  ['It reads your page', 'It looks at the title, the headings, the words, the pictures and the speed to understand what the page offers.'],
  ['It files the page', 'What it understood goes into a huge library, sorted by topic. Only pages in this library can appear in a search.'],
  ['Somebody asks', 'A person types a question. The search engine pulls out every page that could answer it.'],
  ['The best answer goes first', 'Helpful, clear and quick pages from a source people trust are shown higher. This is the part SEO works on.']
];

export const journey = () => `<section class="sj is-dark" data-sj aria-labelledby="sj-title">
  <div class="sj__stage" data-sj-stage>
    <div class="sj-room" data-sj-room aria-hidden="true">
      <canvas data-sj-canvas></canvas>
      ${['Title', 'Headings', 'Words', 'Pictures', 'Speed'].map(t => `<span class="sj-tag" data-sj-tag>${icon('check')}<span>${t}</span></span>`).join('')}
      <span class="sj-you" data-sj-you>Your page</span>
      <div class="sj-ask" data-sj-ask>${icon('search')}<span data-sj-query>birthday cake near me</span><em>Example</em></div>
    </div>
    <div class="container sj__copy"><div class="sj__text">
      ${label('How SEO works')}
      <h2 class="h2" id="sj-title">The journey of one search.</h2>
      <ol class="k-steps">${JOURNEY.map(([t, d], i) => `<li data-sj-step${i ? '' : ' class="is-on"'}><span>0${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
    </div></div>
  </div>
</section>`;

// name, why it matters, how much it lifts the example page
const FIXES = [
  ['title', 'A clear title', 'It says what the page offers, in the words people type.', 20],
  ['answer', 'A useful answer', 'The page answers the question better than the others.', 24],
  ['speed', 'A fast page', 'It opens at once, also on a slow connection.', 14],
  ['phone', 'Easy on a phone', 'Text and buttons are big enough for a thumb.', 14],
  ['place', 'Address and hours', 'They are the same on your site, on the map and everywhere else.', 14],
  ['trust', 'Mentions from others', 'Other websites link to you, because you are worth a visit.', 14]
];
// Invented competitors: what they are, their line, and their strength in this example.
const OTHERS = [
  ['The best cake shop in town', 'Order a cake, choose the day and pick it up.', 90],
  ['A directory of bakeries', 'Compare bakeries in your area.', 68],
  ['A recipe for birthday cake', 'Bake it yourself with this recipe.', 40],
  ['A blog about cakes', 'Ten ideas for a birthday table.', 12]
];
const row = (title, text, attrs = '', cls = '') => `<li class="sl-row${cls}"${attrs}><i data-sl-place></i><div><strong>${title}</strong><p>${text}</p></div></li>`;
const swap = (key, off, on) => `<span data-sl-off="${key}">${off}</span><span data-sl-on="${key}" hidden>${on}</span>`;

export const lab = () => `<section class="section sl" data-sl aria-labelledby="sl-title">
  <div class="container">
    <header class="section-head"><div class="section-head__meta">${label('Try it yourself', '01')}<h2 class="h2" id="sl-title">Improve the page. Watch it climb.</h2></div><p class="lead">This bakery starts in last place. Switch the improvements on, one after the other, and see what each one does.</p></header>
    <div class="sl__grid">
      <fieldset class="sl-fixes"><legend class="sr-only">Improvements</legend>${FIXES.map(([k, t, d, v]) => `<label class="sl-fix"><input type="checkbox" role="switch" value="${v}" data-sl-fix="${k}"><i aria-hidden="true"></i><span><strong>${t}</strong><small>${d}</small></span></label>`).join('')}</fieldset>
      <div class="sl-page">
        <div class="sl-bar">${icon('search')}<span>birthday cake near me</span><em>Example</em></div>
        <ol class="sl-list" data-sl-list>
          ${OTHERS.map(([t, d, v]) => row(t, d, ` data-sl-power="${v}"`)).join('\n          ')}
          ${row(swap('title', 'Home', 'Birthday cakes, made to order near you'), swap('answer', 'Welcome to our website.', 'Choose a size, a flavour and a day. See which cake is right for 10, 20 or 30 guests.') + `</p><p class="sl-tags">${[['speed', 'Slow to open', 'Opens at once'], ['phone', 'Hard to read on a phone', 'Easy on a phone'], ['place', 'No address', 'Address and opening hours'], ['trust', 'Nobody links here', 'Recommended by others']].map(([k, off, on]) => swap(k, off, on)).join('')}`, ' data-sl-mine', ' is-mine')}
        </ol>
        <div class="sl-foot"><p class="sl-now" aria-live="polite" aria-atomic="true"><span>The bakery is in place</span> <b data-sl-now>5</b> <span>of 5</span></p><button type="button" class="link-btn" data-sl-all>Switch everything on</button><button type="button" class="link-btn" data-sl-none hidden>Start again</button></div>
      </div>
    </div>
    <p class="sl-note">${icon('eye')}<span>An invented example with a simple points system. In real life your competitors, the place and the person searching count as well, so nobody can honestly promise first place.</span></p>
  </div>
</section>`;

export const steps = s => `<section class="section is-dark process-band">
  <div class="container">
    ${sectionHead({ label: 'How we work', title: 'Check, plan, improve, measure.', lead: 'You always know what we changed, why we changed it and what happened next.' })}
    <ol class="timeline" data-timeline data-stagger>
      ${s.process.map(([t, d], i) => `<li class="timeline__item" data-reveal><span class="timeline__dot">0${i + 1}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>`;
