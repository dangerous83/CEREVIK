import { SITE, TEAM } from '../site.mjs';
import { esc, sectionHead, btn, icon } from '../helpers.mjs';
import { pageHero } from '../components.mjs';

const founder = TEAM[0];
const email = `mailto:${SITE.email}?subject=${encodeURIComponent('CEREVIK partnership inquiry')}`;
const partnerModels = [
  ['Agency production partners', 'For advertising and digital agencies in Dubai and the GCC: a remote production team for AI commercials, brand films, design, websites and white-label collaboration.'],
  ['Commercial and referral partners', 'For business networks and consultancies: introduce brands that need creative production, website design or interactive experiences. Agree the scope of each collaboration together.'],
  ['Strategic growth and investment', 'We welcome exploratory conversations with strategic partners and potential investors who understand creative technology, digital products and international service delivery.']
];
const proof = [
  ['SecureVisa Group', 'AI presenter commercials and a corporate website for a Dubai licensing and business advisory client.', 'securevisa', 'case-studies.html#securevisa'],
  ['ITSEC', 'Product films, a website and interactive screen work for a Dubai technology client.', 'itsec', 'case-studies.html#itsec'],
  ['Malath Connect', 'A public digital platform for investment projects in Abu Dhabi, shown in our client website portfolio.', 'malath-connect', 'case-studies.html#malath-connect']
];
const proofLink = (r, href, text) => `<a class="link-arrow" href="${r}${href}">${esc(text)} ${icon('arrowRight')}</a>`;

export const partnerships = {
  path: 'partnerships.html', title: 'Partnerships & Investment', crumb: 'Partnerships & Investment', nav: 'about', bodyClass: 'page-partnerships',
  description: 'Explore creative production partnerships and strategic growth conversations with CEREVIK, a Philippines-based AI creative studio serving Dubai and the GCC.',
  partnerModels, styles: ['about-team.css'], card: 'assets/img/editorial/client-investment.webp',
  body: r => `
${pageHero({ r, artwork: 'client-investment', crumbs: [[`${r}about.html`, 'About'], ['', 'Partnerships & Investment']], label: 'CEREVIK partnership',
  title: 'Build the next chapter with us.', lead: 'A human-led AI creative studio in the Philippines, working with brands in Dubai, the UAE and beyond. We welcome agency collaborations, commercial partners and conversations about strategic growth.',
  actions: `${btn({href:email,text:'Request a partnership brief'})}${btn({href:`${r}case-studies.html`,text:'See UAE client work',variant:'ghost',ico:'arrowUpRight'})}` })}
<section class="section" id="models"><div class="container">
  ${sectionHead({index:'01',label:'Partnership models',title:'Three ways to work together.',lead:'Start with a conversation about where our capabilities and your network or business can complement each other.'})}
  <div class="deliv-grid" data-stagger>${partnerModels.map(([t,d],i)=>`<article class="deliv" data-reveal><span class="deliv__num">0${i+1}</span><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p><span class="deliv__line" aria-hidden="true"></span></article>`).join('')}</div>
</div></section>
<section class="section is-dark" id="experience"><div class="container">
  ${sectionHead({index:'02',label:'UAE experience',title:'Real work, not just a vision.',lead:'Explore examples of the work already in our public portfolio. These are delivered projects, not claims about investment returns.'})}
  <div class="deliv-grid" data-stagger>${proof.map(([name,desc,img,href],i)=>`<article class="deliv" data-reveal><img src="${r}assets/img/sites/${img}-sm.webp" alt="${esc(name)}" width="640" height="400" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:12px;margin-bottom:18px"><h3 class="h3">${esc(name)}</h3><p>${esc(desc)}</p>${proofLink(r,href,'Explore the work')}</article>`).join('')}</div>
</div></section>
<section class="section" id="founder"><div class="container">
  ${sectionHead({index:'03',label:'Founder and team',title:'Creative craft, built for growth.',lead:'Our capabilities bring creative direction, generative production and digital development together in one studio.'})}
  <article class="lead-card" data-reveal><figure class="who who--0"><img src="${r}assets/img/team/${founder.photo}.webp" srcset="${r}assets/img/team/${founder.photo}-480.webp 480w, ${r}assets/img/team/${founder.photo}.webp 1000w" sizes="(max-width: 760px) 90vw, 33vw" width="1000" height="1250" alt="${esc(founder.name)}" loading="lazy" decoding="async"></figure><div class="lead-card__text"><p class="lead-card__role">CEO</p><h3 class="lead-card__name" data-no-translate>${esc(founder.name)}</h3><p class="lead-card__bio">Alvin brings 13 years of design experience in Dubai, and leads the studio from the Philippines today. His team combines graphic design, UI/UX, creative production, finance and sales.</p><p>${proofLink(r,'about.html#team','Meet the team')} &nbsp; ${proofLink(r,'platforms.html','Explore our digital platforms')}</p></div></article>
</div></section>
<section class="section is-tinted" id="growth"><div class="container">
  ${sectionHead({index:'04',label:'Growth vision',title:'Creative services and digital products.',lead:'Our direction is to grow through trusted client relationships, repeatable production workflows, and digital platforms that support creative work. The opportunities and terms of any particular partnership are discussed privately.'})}
  <div class="deliv-grid" data-stagger>
    <article class="deliv" data-reveal><h3 class="h3">AI creative production</h3><p>Human-directed campaigns, multilingual films and design for brands and agencies.</p>${proofLink(r,'services/ai-video-dubai.html','AI video for Dubai and the UAE')}</article>
    <article class="deliv" data-reveal><h3 class="h3">Websites and interactive experiences</h3><p>Digital experiences for companies, platforms, exhibitions and customer engagement.</p>${proofLink(r,'client-websites.html','View client websites')}</article>
    <article class="deliv" data-reveal><h3 class="h3">Digital platforms</h3><p>Explore the tools and platforms we have designed and built, and discuss where we can collaborate.</p>${proofLink(r,'platforms.html','Explore our digital platforms')}</article>
  </div>
</div></section>
<section class="section" id="company-profile"><div class="container">
  ${sectionHead({index:'05',label:'Company profile',title:'A creative technology studio with real projects.',lead:'CEREVIK combines creative production and digital product development from the Philippines, serving businesses in the UAE and other international markets.'})}
  <div class="deliv-grid" data-stagger>
    <article class="deliv" data-reveal><h3 class="h3">Creative production</h3><p>Human-directed AI brand films, commercials, visual identity and multilingual content.</p>${proofLink(r,'films.html','See the film portfolio')}</article>
    <article class="deliv" data-reveal><h3 class="h3">Product development</h3><p>Our published platform portfolio includes UIForge for interface design, BuildFlow for website and app creation, and ForgeSuite for online office work.</p>${proofLink(r,'platforms.html#live','View platform capabilities')}</article>
    <article class="deliv" data-reveal><h3 class="h3">UAE project delivery</h3><p>Explore delivered work for SecureVisa Group, ITSEC and Malath Connect, including AI advertising, corporate websites and a public investment-project platform.</p>${proofLink(r,'case-studies.html','Explore UAE case studies')}</article>
  </div>
  <div class="section--tight"><h3 class="h3">For agency partners and prospective investors.</h3><p class="lead">Review our actual work and ask for a private company discussion. We can walk through our creative services, product portfolio and possible collaboration models. Any commercial or investment terms are discussed separately.</p></div>
</div></section>
<section class="section cta-band" id="contact-partnership"><div class="container"><div class="cta-band__box is-dark" data-reveal><div class="cta-band__text"><h2 class="h2">Let's discuss a partnership.</h2><p class="lead">Tell us about your organisation, your market and the kind of collaboration you are exploring. We can share relevant work and arrange a private conversation with the CEO.</p><p class="fine">This page invites business discussions. It is not a public offer of securities or a promise of financial returns.</p></div><div class="cta-band__actions">${btn({href:email,text:'Request a partnership brief',cls:'btn--lg'})}<a class="cta-band__mail" href="https://wa.me/971561643886" target="_blank" rel="noopener noreferrer">${icon('phone')}<span>WhatsApp UAE · +971 56 164 3886</span></a></div></div></div></section>
`
};
