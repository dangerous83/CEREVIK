import { imagePath } from '../media.mjs';
import { SITE } from '../site.mjs';
import { icon, esc, btn, label } from '../helpers.mjs';
import { pageHero } from '../components.mjs';

export const privacy = {
  path: 'privacy.html',
  title: 'Privacy Notice',
  description: 'How CEREVIK handles the information you share through this website.',
  nav: '',
  bodyClass: 'page-legal',
  body: r => `
${pageHero({ r, artwork: 'technology', crumbs: [['', 'Privacy']], label: 'Legal', title: 'Privacy notice.', lead: `Last updated ${SITE.year}. Plain language, no surprises.` })}
<section class="section section--flush-top">
  <div class="container prose" data-reveal>
    <p class="note">${icon('sparkles')} This is a starting template. Please have it reviewed for the laws that apply to your business before launch.</p>
    <h2>What we collect</h2>
    <p>When you send a brief or subscribe to updates, we receive the details you choose to share, such as your name, email address, company, phone number and project information.</p>
    <h2>How we use it</h2>
    <p>We use these details only to respond to your enquiry, prepare proposals and, if you subscribed, send occasional updates. We do not sell or rent your information.</p>
    <h2>Cookies and storage</h2>
    <p>This website does not use advertising or tracking cookies. It stores a few preferences in your own browser (for example light or dark mode and audio settings). You can clear them at any time in your browser settings.</p>
    <h2>Keeping it safe</h2>
    <p>We use FormSubmit to deliver project enquiries and newsletter signup requests to our inbox. The details you submit are processed by FormSubmit for delivery and spam prevention. You can also email us directly at <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>.</p>
    <p>Forms are sent over HTTPS and filtered for spam. Only the people who need your enquiry to reply can see it.</p>
    <h2>Retention</h2>
    <p>We keep enquiry details only as long as needed to respond and for legitimate business records, then delete them.</p>
    <h2>Your choices</h2>
    <p>You can ask to access, correct or delete your information at any time by writing to <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>.</p>
    <h2>Questions</h2>
    <p>If anything here is unclear, just ask. We are happy to explain. Technical contacts can also find our <a href="${r}.well-known/security.txt">security.txt</a>.</p>
  </div>
</section>
`
};

export const notFound = {
  path: '404.html',
  root: `${new URL(SITE.url).pathname.replace(/\/$/, '')}/`,
  title: 'Page not found (404)',
  description: 'This page could not be found.',
  nav: '',
  bodyClass: 'page-404',
  body: r => `
<section class="lost is-dark">
  <img class="lost__backdrop" src="${imagePath('sketch', r)}" alt="" width="1680" height="945">
  <canvas class="silk silk--page" data-silk="hero" aria-hidden="true"></canvas>
  <div class="container lost__inner">
    ${label('Page not found')}
    <h1 class="display lost__code">404</h1>
    <p class="lead">This page drifted out of focus. Let’s bring you back to a shared direction.</p>
    <div class="page-hero__actions">${btn({ href: `${r}index.html`, text: 'Back to home', cls: 'btn--magnetic' })}${btn({ href: `${r}contact.html`, text: 'Contact us', variant: 'ghost' })}</div>
  </div>
</section>
`
};
