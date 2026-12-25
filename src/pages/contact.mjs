import { SITE, SERVICES } from '../site.mjs';
import { whiteLabelSelection } from '../white-label.mjs';
import { icon, esc, sectionHead, faqList, label, petalMark } from '../helpers.mjs';
import { imagePath } from '../media.mjs';

const field = ({ id, label, type = 'text', req = false, auto = '', max = 120, ph = '', mode = '', hint = '' }) => `<div class="field">
  <label for="${id}">${label}${req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">optional</span>'}</label>
  <div class="field__wrap">
    <input id="${id}" name="${id.replace('lf-', '')}" type="${type}"${req ? ' required aria-required="true"' : ''}${auto ? ` autocomplete="${auto}"` : ''}${mode ? ` inputmode="${mode}"` : ''} maxlength="${max}" placeholder="${esc(ph)}" aria-describedby="${id}-msg">
    <span class="field__state" aria-hidden="true">${icon('check')}</span>
  </div>
  <p class="field__msg" id="${id}-msg">${hint}</p>
</div>`;

/* The Arabic pages translate data-label and the words of an option. data-en and value stay English, so the studio can read every email. */
const choice = text => `data-label="${esc(text)}" data-en="${esc(text)}"`;
const options = list => `<option value="">Select…</option>${list.map(text => `<option value="${esc(text)}">${esc(text)}</option>`).join('')}`;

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
    <form class="brief-form lead-card" id="project-form" data-theme="light" data-lead-form data-endpoint="${esc(SITE.formEndpoint)}" data-email="${esc(SITE.email)}" aria-labelledby="lf-title" novalidate>
      <div class="lead-card__head">
        ${petalMark('lead-card__petals')}
        <span class="lead-card__ico" aria-hidden="true">${icon('send')}</span>
        <div><h2 id="lf-title">Start your project here</h2><p>Fill in this form and we reply within one business day.</p></div>
      </div>
      ${whiteLabelSelection()}
      <div class="brief-form__body">
        <fieldset class="lead-part">
          <legend><span aria-hidden="true">1</span>Your details</legend>
          <div class="field-grid">
            ${field({ id: 'lf-name', label: 'Full name', req: true, auto: 'name', max: 80, ph: 'Jane Doe' })}
            ${field({ id: 'lf-email', label: 'Work email', type: 'email', req: true, auto: 'email', mode: 'email', ph: 'jane@company.com' })}
            ${field({ id: 'lf-phone', label: 'Phone or WhatsApp', type: 'tel', auto: 'tel', mode: 'tel', max: 24, ph: '+000 000 0000' })}
            ${field({ id: 'lf-company', label: 'Company or brand', auto: 'organization', max: 100, ph: 'Company name' })}
          </div>
        </fieldset>

        <fieldset class="lead-part">
          <legend id="lf-services-label"><span aria-hidden="true">2</span>What do you need?</legend>
          <p class="lead-part__hint">Pick everything that applies <span class="req" aria-hidden="true">*</span></p>
          <div class="check-chips" role="group" aria-labelledby="lf-services-label" aria-describedby="lf-services-msg">
            ${SERVICES.map(s => `<label class="check-chip"><input type="checkbox" name="services" value="${s.slug}" ${choice(s.title)}><span>${icon(s.icon)}${esc(s.title)}</span></label>`).join('\n            ')}
            <label class="check-chip"><input type="checkbox" name="services" value="platform" ${choice('Digital Platform')}><span>${icon('phone')}Digital Platform</span></label>
            <label class="check-chip"><input type="checkbox" name="services" value="other" ${choice('Something else')}><span>${icon('sparkles')}Something else</span></label>
          </div>
          <p class="field__msg" id="lf-services-msg"></p>
          <div class="film-ask" data-film-ask hidden>
            <p class="field__label">About your film <span class="opt">optional</span></p>
            <div class="field-grid">
              <div class="field"><label for="lf-film-kind">What kind of film?</label><div class="field__wrap"><select id="lf-film-kind" name="film_kind">
                ${options(['Brand or founder film', 'Commercial or social ad', 'Product film', 'Film for an event or a screen', 'Short film or series'])}
              </select></div></div>
              <div class="field"><label for="lf-film-where">Where will people see it?</label><div class="field__wrap"><select id="lf-film-where" name="film_where">
                ${options(['Social media', 'Our website', 'Television or cinema', 'Event, showroom or exhibition', 'Several places'])}
              </select></div></div>
            </div>
            ${field({ id: 'lf-film-countries', label: 'For which countries?', max: 120, ph: 'UAE, Saudi Arabia' })}
          </div>
          <div class="lead-note" data-brief-note hidden><p class="field__label">We will send this with your form</p><p data-brief-note-text data-no-translate dir="auto"></p></div>
          <input type="hidden" name="message" id="lf-message">
          <div class="field">
            <p class="field__label" id="lf-files-label">Photos or files <span class="opt">optional</span></p>
            <div class="brief-drop" data-drop>
              <input class="brief-drop__input" id="lf-files" type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp,image/gif,.pdf,.docx,.pptx,.xlsx" aria-labelledby="lf-files-label lf-files-cta" aria-describedby="lf-files-hint lf-files-msg">
              <label class="brief-drop__zone" for="lf-files">${icon('plus')}<span><b id="lf-files-cta">Add a PDF, photo or document</b><small id="lf-files-hint">Up to 5 files, 10 MB each: PDF, image, Word, PowerPoint or Excel</small></span></label>
              <ul class="brief-drop__list" data-files hidden></ul>
            </div>
            <p class="field__msg" id="lf-files-msg" role="status" data-files-msg></p>
          </div>
          <details class="lead-more" data-lead-more>
            <summary>${icon('plus')}<span>Add a link or a launch date <span class="opt">optional</span></span></summary>
            <div class="field-grid">
              ${field({ id: 'lf-links', label: 'A link we should see', type: 'url', mode: 'url', max: 300, ph: 'https://' })}
              <div class="field">
                <label for="lf-timeline">When would you like to launch? <span class="opt">optional</span></label>
                <div class="field__wrap"><select id="lf-timeline" name="timeline">
                  ${options(['As soon as possible', 'Within a month', 'In 1 to 3 months', 'Flexible'])}
                </select></div>
              </div>
              <div class="field">
                <label for="lf-source">How did you hear about us? <span class="opt">optional</span></label>
                <div class="field__wrap"><select id="lf-source" name="source">
                  ${options(['Search engine', 'Instagram', 'LinkedIn', 'YouTube or TikTok', 'A friend or colleague', 'Event', 'Other'])}
                </select></div>
              </div>
            </div>
          </details>
        </fieldset>

        <label class="consent">
          <input type="checkbox" name="consent" required aria-required="true" aria-describedby="lf-consent-msg">
          <span class="consent__box">${icon('check')}</span>
          <span>CEREVIK may use these details to reply to my enquiry, as described in the <a href="${r}privacy.html">privacy notice</a>.</span>
        </label>
        <p class="field__msg" id="lf-consent-msg"></p>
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
