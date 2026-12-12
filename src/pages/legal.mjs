import { SITE } from '../site.mjs';
import { icon, esc, btn } from '../helpers.mjs';
import { pageHero } from '../components.mjs';

export const privacy = {
  path: 'privacy.html',
  title: 'Privacy Notice',
  description: 'How CEREVIK handles the information you share through this website.',
  nav: '',
  bodyClass: 'page-legal',
  body: r => `
${pageHero({ r, crumbs: [['', 'Privacy']], label: 'Legal', title: 'Privacy <span class="text-grad">notice.</span>', lead: `Last updated ${SITE.year}. Plain language, no surprises.` })}
<section class="section section--flush-top">
  <div class="container prose" data-reveal>
    <p class="note">${icon('shield')} This is a starting template. Please have it reviewed for the laws that apply to your business before launch.</p>
    <h2>What we collect</h2>
    <p>When you send a brief or subscribe to updates, we receive the details you choose to share — such as your name, email address, company, phone number and project information.</p>
    <h2>How we use it</h2>
    <p>We use these details only to respond to your enquiry, prepare proposals and, if you subscribed, send occasional updates. We do not sell or rent your information.</p>
    <h2>Cookies and storage</h2>
    <p>This website does not use advertising or tracking cookies. It stores a few preferences in your own browser (for example light or dark mode and audio settings). You can clear them at any time in your browser settings.</p>
    <h2>Security</h2>
    <p>Forms are submitted over encrypted HTTPS connections and filtered for automated abuse. Access to enquiries is limited to the people who need it to respond.</p>
    <h2>Retention</h2>
    <p>We keep enquiry details only as long as needed to respond and for legitimate business records, then delete them.</p>
    <h2>Your choices</h2>
    <p>You can ask to access, correct or delete your information at any time by writing to <a href="mailto:${SITE.email}">${esc(SITE.email)}</a>.</p>
    <h2>Report a security issue</h2>
    <p>Please see our <a href="${r}.well-known/security.txt">security.txt</a> for responsible disclosure.</p>
  </div>
</section>
`
};

export const notFound = {
  path: '404.html',
  root: '/',
  title: 'Signal lost (404)',
  description: 'This page could not be found.',
  nav: '',
  bodyClass: 'page-404',
  body: r => `
<section class="lost">
  <div class="page-hero__bg" aria-hidden="true"><span class="hero__glow hero__glow--a"></span><span class="hero__glow hero__glow--b"></span><span class="hero__grid"></span></div>
  <div class="container lost__inner">
    <p class="eyebrow"><span class="pulse-dot pulse-dot--warn"></span><span data-scramble>Error 404 · signal lost</span></p>
    <h1 class="display lost__code glitch" data-text="404">404</h1>
    <p class="lead">The page you requested drifted out of focus. Let’s guide you back to a shared direction.</p>
    <div class="page-hero__actions">${btn({ href: `${r}index.html`, text: 'Return home' })}${btn({ href: `${r}contact.html`, text: 'Contact us', variant: 'ghost' })}</div>
  </div>
</section>
`
};
