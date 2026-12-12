import { SITE, SERVICES } from '../site.mjs';
import { icon, esc, sectionHead, faqList } from '../helpers.mjs';
import { pageHero } from '../components.mjs';

const field = ({ id, label, type = 'text', req = false, auto = '', max = 120, ph = '', mode = '', hint = '' }) => `<div class="field">
  <label for="${id}">${label}${req ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="opt">optional</span>'}</label>
  <div class="field__wrap">
    <input id="${id}" name="${id.replace('lf-', '')}" type="${type}"${req ? ' required aria-required="true"' : ''}${auto ? ` autocomplete="${auto}"` : ''}${mode ? ` inputmode="${mode}"` : ''} maxlength="${max}" placeholder="${esc(ph)}" aria-describedby="${id}-msg">
    <span class="field__state" aria-hidden="true"></span>
  </div>
  <p class="field__msg" id="${id}-msg">${hint}</p>
</div>`;

const radioCards = (name, items) => `<div class="radio-cards" role="radiogroup">
  ${items.map(([v, t, s], i) => `<label class="radio-card"><input type="radio" name="${name}" value="${esc(v)}"${i === items.length - 1 ? '' : ''}><span class="radio-card__box"><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></label>`).join('\n  ')}
</div>`;

export default {
  path: 'contact.html',
  title: 'Contact — Start a Secure Brief',
  description: 'Start a project with CEREVIK. Send a secure brief for AI film, design, advertising, websites or digital platforms. A strategist replies within one business day.',
  nav: 'contact',
  bodyClass: 'page-contact',
  scripts: ['lead-form.js'],
  body: r => `
${pageHero({
  r, crumbs: [['', 'Contact']], label: 'Secure channel open',
  title: 'Start a<br><span class="text-grad">secure brief.</span>',
  lead: 'Four short steps. Your brief is validated in your browser, fingerprinted, and transmitted over an encrypted connection. A strategist — not a bot — replies within one business day.'
})}

<section class="section section--flush-top contact">
  <div class="container contact__grid">
    <form class="secure-form" data-lead-form data-endpoint="${esc(SITE.formEndpoint)}" data-email="${esc(SITE.email)}" novalidate>
      <div class="secure-form__head">
        <div class="secure-form__id">
          <span class="secure-form__lock">${icon('lock')}</span>
          <div><p class="secure-form__label">Secure brief terminal</p><p class="secure-form__session">session <b data-session-id>········</b> · <span data-channel-state>handshake…</span></p></div>
        </div>
        <ol class="stepper" aria-label="Form progress">
          ${['Identity', 'Project', 'Scope', 'Transmit'].map((t, i) => `<li class="stepper__item${i === 0 ? ' is-active' : ''}" data-stepper="${i}"><span class="stepper__num">0${i + 1}</span><span class="stepper__txt">${t}</span></li>`).join('')}
        </ol>
        <div class="secure-form__progress" aria-hidden="true"><span data-form-progress></span></div>
      </div>

      <div class="secure-form__body">
        <fieldset class="secure-form__step is-active" data-form-step="0">
          <legend class="secure-form__legend"><span>01 / Identity</span>Who are we talking to?</legend>
          <div class="field-grid">
            ${field({ id: 'lf-name', label: 'Full name', req: true, auto: 'name', max: 80, ph: 'Jane Doe' })}
            ${field({ id: 'lf-email', label: 'Work email', type: 'email', req: true, auto: 'email', mode: 'email', ph: 'jane@company.com' })}
            ${field({ id: 'lf-company', label: 'Company / brand', auto: 'organization', max: 100, ph: 'Company name' })}
            ${field({ id: 'lf-phone', label: 'Phone / WhatsApp', type: 'tel', auto: 'tel', mode: 'tel', max: 24, ph: '+000 000 0000' })}
          </div>
        </fieldset>

        <fieldset class="secure-form__step" data-form-step="1" hidden>
          <legend class="secure-form__legend"><span>02 / Project</span>What are we building?</legend>
          <p class="field__label" id="lf-services-label">Services you need <span class="req" aria-hidden="true">*</span></p>
          <div class="check-chips" role="group" aria-labelledby="lf-services-label" aria-describedby="lf-services-msg">
            ${SERVICES.map(s => `<label class="check-chip"><input type="checkbox" name="services" value="${s.slug}" data-label="${esc(s.title)}"><span>${icon(s.icon)}${esc(s.title)}</span></label>`).join('\n            ')}
            <label class="check-chip"><input type="checkbox" name="services" value="platform" data-label="Digital Platform"><span>${icon('phone')}Digital Platform</span></label>
            <label class="check-chip"><input type="checkbox" name="services" value="other" data-label="Something else"><span>${icon('sparkles')}Something else</span></label>
          </div>
          <p class="field__msg" id="lf-services-msg"></p>
          <div class="field">
            <label for="lf-message">Tell us about the project <span class="req" aria-hidden="true">*</span></label>
            <div class="field__wrap">
              <textarea id="lf-message" name="message" rows="6" required aria-required="true" minlength="20" maxlength="2000" placeholder="Goals, audience, deliverables, references, deadlines…" aria-describedby="lf-message-msg lf-message-count"></textarea>
              <span class="field__state" aria-hidden="true"></span>
            </div>
            <div class="field__foot"><p class="field__msg" id="lf-message-msg"></p><span class="field__count" id="lf-message-count" data-count-for="lf-message">0 / 2000</span></div>
          </div>
          ${field({ id: 'lf-links', label: 'Reference link', type: 'url', mode: 'url', max: 300, ph: 'https://' })}
        </fieldset>

        <fieldset class="secure-form__step" data-form-step="2" hidden>
          <legend class="secure-form__legend"><span>03 / Scope</span>Budget and timing</legend>
          <p class="field__label">Estimated budget (USD) <span class="req" aria-hidden="true">*</span></p>
          ${radioCards('budget', [['under-5k', 'Under 5k', 'Focused deliverable'], ['5k-15k', '5k – 15k', 'Campaign or website'], ['15k-50k', '15k – 50k', 'Integrated project'], ['50k-plus', '50k +', 'Programme / retainer'], ['not-sure', 'Not sure yet', 'Help me scope it']])}
          <p class="field__msg" data-group-msg="budget"></p>
          <p class="field__label">Timeline <span class="req" aria-hidden="true">*</span></p>
          ${radioCards('timeline', [['asap', 'ASAP', 'Within 2 weeks'], ['1-month', 'Within a month', ''], ['1-3-months', '1 – 3 months', ''], ['flexible', 'Flexible', 'No fixed date']])}
          <p class="field__msg" data-group-msg="timeline"></p>
          <div class="field">
            <label for="lf-source">How did you hear about us? <span class="opt">optional</span></label>
            <div class="field__wrap"><select id="lf-source" name="source">
              <option value="">Select…</option><option>Search engine</option><option>Instagram</option><option>LinkedIn</option><option>YouTube / TikTok</option><option>Referral</option><option>Event</option><option>Other</option>
            </select></div>
          </div>
        </fieldset>

        <fieldset class="secure-form__step" data-form-step="3" hidden>
          <legend class="secure-form__legend"><span>04 / Transmit</span>Review and send</legend>
          <dl class="review" data-review></dl>
          <label class="consent">
            <input type="checkbox" name="consent" required aria-required="true" aria-describedby="lf-consent-msg">
            <span class="consent__box">${icon('check')}</span>
            <span>I agree that CEREVIK may use these details to respond to my enquiry, as described in the <a href="${r}privacy.html">privacy notice</a>.</span>
          </label>
          <p class="field__msg" id="lf-consent-msg"></p>
          <div class="hp" aria-hidden="true"><label for="lf-website">Leave this field empty</label><input id="lf-website" type="text" name="website" tabindex="-1" autocomplete="off"></div>
          <div class="transmit" data-transmit hidden>
            <pre class="transmit__log" data-transmit-log aria-live="polite"></pre>
            <div class="transmit__bar"><span data-transmit-bar></span></div>
          </div>
        </fieldset>

        <p class="secure-form__error" role="alert" data-form-error></p>
      </div>

      <div class="secure-form__nav">
        <button type="button" class="btn btn--ghost" data-form-prev hidden><span class="btn__ico btn__ico--lead">${icon('arrowRight', 'flip')}</span><span class="btn__text">Back</span></button>
        <p class="secure-form__hint" data-form-hint>Step 1 of 4</p>
        <button type="button" class="btn btn--primary" data-form-next><span class="btn__text">Continue</span><span class="btn__ico">${icon('arrowRight')}</span></button>
        <button type="submit" class="btn btn--primary" data-form-submit hidden><span class="btn__text">Encrypt &amp; transmit</span><span class="btn__ico">${icon('send')}</span></button>
      </div>

      <div class="secure-form__done" data-form-done hidden tabindex="-1">
        <div class="done-badge" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" pathLength="100"/><path d="M24 41l11 11 22-24" pathLength="100"/></svg></div>
        <p class="eyebrow">Transmission complete</p>
        <h2 class="h2" data-done-title>Brief received.</h2>
        <p class="lead" data-done-copy>A strategist will reply within one business day.</p>
        <dl class="receipt">
          <div><dt>Reference</dt><dd data-ref>—</dd></div>
          <div><dt>Integrity fingerprint (SHA-256)</dt><dd data-hash>—</dd></div>
          <div><dt>Timestamp</dt><dd data-time>—</dd></div>
        </dl>
        <div class="done-actions"><a class="btn btn--ghost" href="${r}work.html"><span class="btn__text">Explore our work</span><span class="btn__ico">${icon('arrowRight')}</span></a><a class="btn btn--ghost" href="${r}index.html"><span class="btn__text">Back to home</span><span class="btn__ico">${icon('arrowRight')}</span></a></div>
      </div>
    </form>

    <aside class="contact__aside">
      <div class="sec-panel is-dark">
        <div class="radar" aria-hidden="true"><span class="radar__sweep"></span><span class="radar__ring"></span><span class="radar__ring"></span><span class="radar__dot"></span></div>
        <p class="eyebrow">Channel security</p>
        <p class="sec-panel__title">Protected submission</p>
        <ul class="sec-checks">
          <li data-check="https"><span class="sec-checks__ico">${icon('lock')}</span><span><b>Encrypted in transit</b><small data-check-text>Checking connection…</small></span></li>
          <li data-check="bot" class="is-ok"><span class="sec-checks__ico">${icon('shield')}</span><span><b>Bot shield active</b><small>Honeypot · time-trap · rate limit</small></span></li>
          <li data-check="cookies" class="is-ok"><span class="sec-checks__ico">${icon('eye')}</span><span><b>No tracking cookies</b><small>Preferences stay in your browser</small></span></li>
          <li data-check="integrity" class="is-ok"><span class="sec-checks__ico">${icon('fingerprint')}</span><span><b>Integrity receipt</b><small>SHA-256 fingerprint on send</small></span></li>
        </ul>
      </div>
      <div class="contact-card">
        <p class="eyebrow">Direct line</p>
        <ul class="contact-list">
          <li>${icon('mail')}<span><small>Email</small><a href="mailto:${SITE.email}">${esc(SITE.email)}</a></span><button class="icon-btn icon-btn--sm" type="button" data-copy="${esc(SITE.email)}" aria-label="Copy email address">${icon('copy')}</button></li>
          <li>${icon('call')}<span><small>Phone / WhatsApp</small><a href="tel:${SITE.phoneHref}">${esc(SITE.phone)}</a></span></li>
          <li>${icon('pin')}<span><small>Studio</small>${esc(SITE.location)}</span></li>
          <li>${icon('clock')}<span><small>Hours</small>${esc(SITE.hours)}</span></li>
        </ul>
      </div>
      <div class="next-steps">
        <p class="eyebrow">What happens next</p>
        <ol>
          <li><b>Review</b><span>We read every brief within one business day.</span></li>
          <li><b>Discovery call</b><span>A focused 20-minute conversation about goals.</span></li>
          <li><b>Proposal</b><span>Scope, timeline and investment — clearly set out.</span></li>
        </ol>
      </div>
    </aside>
  </div>
</section>

<section class="section faq-section is-tinted">
  <div class="container faq-section__grid">
    ${sectionHead({ label: 'Before you send', title: 'Quick <span class="text-grad">answers.</span>' })}
    ${faqList([
      ['How quickly will you reply?', 'Within one business day. Urgent? Mention it in your brief and include a phone number.'],
      ['Is my information safe?', 'Your brief is sent over HTTPS, filtered for bots and used only to respond to you. We never sell or share your details.'],
      ['Can we sign an NDA first?', 'Yes. Mention it in your brief and we will send our mutual NDA before any detailed discussion.']
    ])}
  </div>
</section>
`
};
