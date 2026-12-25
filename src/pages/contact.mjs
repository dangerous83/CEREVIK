import { SITE, SERVICES } from '../site.mjs';
import { whiteLabelSelection } from '../white-label.mjs';
import { icon, esc, sectionHead, faqList, label, petalMark, btn } from '../helpers.mjs';
import { imagePath } from '../media.mjs';

// Every name here has a finished piece on the Work, Films or Client websites page. Add one only when its work is shown there.
const NAMES = ['SecureVisa Group', 'ITSEC', 'ILS', 'INOW', 'Malath', 'Koll', 'Arcane', 'Purely Freeze', 'MTS GmbH', 'NEXO TV'];

const field = ({ id, label, type = 'text', req = false, auto = '', max = 120, ph = '', mode = '', hint = '' }) => `<div class="field">
  <label for="${id}">${label}${req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">optional</span>'}</label>
  <div class="field__wrap">
    <input id="${id}" name="${id.replace('lf-', '')}" type="${type}"${req ? ' required aria-required="true"' : ''}${auto ? ` autocomplete="${auto}"` : ''}${mode ? ` inputmode="${mode}"` : ''} maxlength="${max}" placeholder="${esc(ph)}" aria-describedby="${id}-msg">
    <span class="field__state" aria-hidden="true">${icon('check')}</span>
  </div>
  <p class="field__msg" id="${id}-msg">${hint}</p>
</div>`;

export default {
  path: 'contact.html',
  title: 'Contact | Start a Project',
  description: 'Start a project with CEREVIK. Tell us about your AI film, design, advertising, website or platform idea. A strategist replies within one business day.',
  nav: 'contact',
  bodyClass: 'page-contact',
  scripts: ['lead-form.js'],
  styles: ['white-label.css', 'contact.css'],
  body: r => `
<section class="page-hero page-hero--art is-dark contact-hero">
  <img class="page-hero__backdrop" src="${imagePath('strategy', r)}" alt="" width="1680" height="945" fetchpriority="high" decoding="async">
  <div class="container contact-hero__grid">
    <div class="contact-hero__copy">
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li><li><span aria-current="page">Contact</span></li></ol></nav>
      ${label('Contact')}
      <h1 class="display display--page" data-reveal="words">Let’s create something together.</h1>
      <p class="page-hero__lead" data-reveal>Fill in the short form. A strategist, not a bot, replies within one business day.</p>
      <div class="contact-hero__direct" data-reveal>
        <p>Or write to us now</p>
        ${SITE.phones.map(p => `<a href="https://wa.me/${p.href.replace('+', '')}" target="_blank" rel="noopener noreferrer"><img src="${r}assets/img/flags/${p.label === 'PH' ? 'ph' : 'ae'}.svg" alt="" width="24" height="18"><span><b>WhatsApp ${p.label}</b><small dir="ltr">${esc(p.number)}</small></span></a>`).join('\n        ')}
        <a href="mailto:${SITE.email}">${icon('mail')}<span><b>Email</b><small dir="ltr">${esc(SITE.email)}</small></span></a>
      </div>
    </div>
    <form class="brief-form lead-card" id="project-form" data-lead-form data-endpoint="${esc(SITE.formEndpoint)}" data-email="${esc(SITE.email)}" aria-labelledby="lf-title" novalidate>
      <div class="lead-card__head">
        <span class="lead-card__ico" aria-hidden="true">${icon('send')}</span>
        <div><h2 id="lf-title">Start your project here</h2><p>Fill in this form and we reply within one business day.</p></div>
      </div>
      ${whiteLabelSelection()}
      <div class="brief-form__body">
        <div class="field-grid">
          ${field({ id: 'lf-name', label: 'Full name', req: true, auto: 'name', max: 80, ph: 'Jane Doe' })}
          ${field({ id: 'lf-email', label: 'Work email', type: 'email', req: true, auto: 'email', mode: 'email', ph: 'jane@company.com' })}
          ${field({ id: 'lf-phone', label: 'Phone or WhatsApp', type: 'tel', auto: 'tel', mode: 'tel', max: 24, ph: '+000 000 0000' })}
          <div class="field">
            <label for="lf-service">What do you need? <span class="req" aria-hidden="true">*</span></label>
            <div class="field__wrap"><select id="lf-service" name="services" required aria-required="true" aria-describedby="lf-service-msg">
              <option value="">Choose a service</option>
              ${[...SERVICES.map(s => [s.slug, s.title]), ['platform', 'Digital Platform'], ['several', 'More than one service'], ['other', 'Something else']].map(([value, title]) => `<option value="${value}" data-en="${esc(title)}">${esc(title)}</option>`).join('\n              ')}
            </select></div>
            <p class="field__msg" id="lf-service-msg"></p>
          </div>
        </div>
        <div class="lead-note" data-brief-note hidden><p class="field__label">We will send this with your form</p><p data-brief-note-text data-no-translate dir="auto"></p></div>
        <input type="hidden" name="message" id="lf-message">
        <div class="field">
          <div class="brief-drop" data-drop>
            <input class="brief-drop__input" id="lf-files" type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp,image/gif,.pdf,.docx,.pptx,.xlsx" aria-labelledby="lf-files-cta" aria-describedby="lf-files-hint lf-files-msg">
            <label class="brief-drop__zone" for="lf-files">${icon('plus')}<span><b id="lf-files-cta">Add a PDF, photo or document</b><small id="lf-files-hint">Optional. Up to 5 files, 10 MB each</small></span></label>
            <ul class="brief-drop__list" data-files hidden></ul>
          </div>
          <p class="field__msg" id="lf-files-msg" role="status" data-files-msg></p>
        </div>
        <div>
          <label class="consent">
            <input type="checkbox" name="consent" required aria-required="true" aria-describedby="lf-consent-msg">
            <span class="consent__box">${icon('check')}</span>
            <span>CEREVIK may use these details to reply to my enquiry, as described in the <a href="${r}privacy.html">privacy notice</a>.</span>
          </label>
          <p class="field__msg" id="lf-consent-msg"></p>
        </div>
        <div class="hp" aria-hidden="true"><label for="lf-website">Leave this field empty</label><input id="lf-website" type="text" name="website" tabindex="-1" autocomplete="off"></div>
        <p class="brief-form__error" role="alert" data-form-error></p>
        <button type="submit" class="btn btn--primary lead-card__send" data-form-submit><span class="btn__text" data-submit-label>Send my project</span><span class="btn__ico">${icon('send')}</span><span class="btn__spinner" aria-hidden="true"></span></button>
      </div>

      <div class="brief-form__done" data-form-done hidden tabindex="-1">
        <div class="done-bloom" aria-hidden="true">
          ${petalMark('done-bloom__petals')}
          <svg class="done-bloom__check" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" pathLength="100"/><path d="M24 41l11 11 22-24" pathLength="100"/></svg>
        </div>
        ${label('Brief received')}
        <h2 class="h2" data-done-title>Thank you!</h2>
        <p class="lead" data-done-copy>A strategist will reply within one business day.</p>
        <p class="done-ref">Your reference <b data-ref>—</b></p>
        <p class="done-files" data-done-files role="alert" hidden></p>
        <p class="done-sooner">Want an answer sooner? Your brief is already written for WhatsApp. You only press send.</p>
        <div class="done-actions"><a class="btn btn--primary" data-done-chat href="https://wa.me/${SITE.phones[0].href.replace('+', '')}" target="_blank" rel="noopener noreferrer"><span class="btn__text">Send it on WhatsApp too</span><span class="btn__ico">${icon('arrowUpRight')}</span></a><a class="btn btn--ghost" href="${r}work.html"><span class="btn__text">Explore our work</span><span class="btn__ico">${icon('arrowRight')}</span></a><a class="btn btn--ghost" href="${r}index.html"><span class="btn__text">Back to home</span><span class="btn__ico">${icon('arrowRight')}</span></a></div>
      </div>
    </form>

  </div>
</section>

<section class="section section--flush-top contact">
  <div class="container contact-names" data-reveal>
    ${label('We have worked for')}
    <ul class="contact-names__list">${NAMES.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    ${btn({ href: `${r}work.html`, text: 'See the work', variant: 'ghost' })}
  </div>
  <div class="container contact__more">
      <div class="contact-card is-dark" data-reveal>
        <canvas class="silk" data-silk="band" aria-hidden="true"></canvas>
        ${label('Say hello')}
        <p class="contact-card__title">Prefer to talk first?</p>
        <ul class="contact-list">
          <li>${icon('mail')}<span><small>Email</small><a href="mailto:${SITE.email}">${esc(SITE.email)}</a></span><button class="icon-btn icon-btn--sm" type="button" data-copy="${esc(SITE.email)}" aria-label="Copy email address">${icon('copy')}</button></li>
          ${SITE.phones.map(p => `<li>${icon('call')}<span><small>${p.label} · Phone or WhatsApp</small><a href="tel:${p.href}">${esc(p.number)}</a> · <a href="https://wa.me/${p.href.replace('+', '')}" target="_blank" rel="noopener noreferrer">WhatsApp</a></span></li>`).join('\n          ')}
          <li>${icon('pin')}<span><small>Studio</small>${esc(SITE.location)}</span></li>
          <li>${icon('clock')}<span><small>Hours</small>${esc(SITE.hours)}</span></li>
        </ul>
      </div>
      <div class="next-steps" data-reveal>
        ${label('What happens next')}
        <ol>
          <li><b>We read your brief</b><span>Every brief, within one business day.</span></li>
          <li><b>A short call</b><span>A relaxed 20-minute chat about your goals.</span></li>
          <li><b>Your proposal</b><span>Scope, timeline and investment, clearly set out.</span></li>
        </ol>
      </div>
      <p class="privacy-note" data-reveal>${icon('eye')}<span>Your enquiry details are used to reply to you. See our privacy notice for website analytics and your choices.</span></p>
  </div>
</section>

<section class="section faq-section is-tinted">
  <div class="container faq-section__grid">
    ${sectionHead({ label: 'Before you send', title: 'Quick answers.' })}
    ${faqList([
      ['How quickly will you reply?', 'Within one business day. In a hurry? Message us on WhatsApp.'],
      ['What happens to my details?', 'We use them only to reply to you and prepare a proposal. We never sell or share them.'],
      ['Can we sign an NDA first?', 'Yes. Ask us by email or WhatsApp and we will send our mutual NDA before any detailed discussion.']
    ])}
  </div>
</section>
`
};
