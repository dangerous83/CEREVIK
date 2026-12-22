import { MARKETS } from '../site.mjs';
import { icon, esc, sectionHead, btn, faqList } from '../helpers.mjs';
import { pageHero, ctaBand } from '../components.mjs';

const FAQ = [
  ['Does CEREVIK have an office in my country?', 'No. Our studio is in Pangasinan, Philippines, and we work with clients remotely. We also have a UAE phone number for clients in Dubai and across the Emirates.'],
  ['Which services can you deliver remotely?', 'AI video, animation, branding, graphic design, video editing, websites and digital platforms are all produced remotely. For photography or filming on location, tell us the city in your brief and we will say what is possible.'],
  ['How do reviews work across time zones?', 'We agree a regular call time at the start and send work for review between calls. You leave notes when it suits you, and we pick them up in our next working day.'],
  ['How do we start?', 'Send a short brief with your goals, references and deadline. A strategist replies within one business day, then we share a proposal with scope, timeline and investment.']
];

export const markets = {
  path: 'where-we-work.html',
  title: 'Where We Work',
  description: 'CEREVIK is a remote AI video, branding and web design studio for the UAE, Singapore, Australia, Canada and the USA.',
  nav: 'about',
  bodyClass: 'page-markets',
  scripts: ['clocks.js'],
  faqs: FAQ,
  body: r => `
${pageHero({
    r, artwork: 'studio', crumbs: [['', 'Where We Work']], label: 'Where We Work',
    title: 'Built here. Open everywhere.',
    lead: 'We are a remote AI video, branding and web design studio in the Philippines, working with brands in the UAE, Singapore, Australia, Canada and the United States.',
    actions: `${btn({ href: `${r}contact.html`, text: 'Start a project' })}${btn({ href: `${r}work.html`, text: 'See the work', variant: 'ghost', ico: 'arrowUpRight' })}`
  })}

<section class="section">
  <div class="container places">
    ${MARKETS.map(m => `<article class="place" id="${m.id}">
      <div class="place__side"><p class="place__name">${esc(m.name)}</p><p class="markets__time"><time data-zone="${m.zone}"></time> <small>${esc(m.city)}</small></p></div>
      <div class="place__body">
        <h2 class="h3">${esc(m.heading)}</h2>
        <p>${esc(m.body)}</p>
        <ul class="place__points">${m.points.map(p => `<li>${icon('check')}<span>${esc(p)}</span></li>`).join('')}</ul>
        <p class="place__links">${m.links.map(([h, t]) => `<a class="link-arrow" href="${r}${h}">${esc(t)} ${icon('arrowRight')}</a>`).join('')}</p>
      </div>
    </article>`).join('\n    ')}
  </div>
</section>

<section class="section faq-section is-tinted">
  <div class="container faq-section__grid">
    ${sectionHead({ label: 'FAQ', title: 'Working with a remote studio.' })}
    ${faqList(FAQ)}
  </div>
</section>

${ctaBand(r)}
`
};
