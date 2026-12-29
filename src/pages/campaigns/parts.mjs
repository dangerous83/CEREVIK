import { icon, esc } from '../../helpers.mjs';
import { SITE } from '../../site.mjs';
import { WA_SIGN } from '../../wa-sign.mjs';

/* The parts of the seven pages with a tailored quote. Each page (estate.mjs, luxury.mjs …) has a first screen of its own and puts these
   parts together in its own order and look. The name of the visitor, the choice, the form and WhatsApp work the same on all of them
   (assets/js/campaign.js). The pictures are our own 3D scenes, or work the website already shows. */
export { icon, esc, WA_SIGN };
export const two = n => String(n).padStart(2, '0');
export const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

/** A picture from assets/img. `sm` adds its small copy (name-sm.webp, half as wide) for phones, `later` waits until the script asks for it. */
export const pic = (r, file, w, h, { alt = '', cls = '', now = false, sm = false, sizes = '100vw', later = false } = {}) => {
  const at = `${r}assets/img/${file}`, set = sm ? `${at.replace(/\.webp$/, '-sm.webp')} ${Math.round(w / 2)}w, ${at} ${w}w` : '';
  return `<img${cls ? ` class="${cls}"` : ''} ${later ? 'data-src' : 'src'}="${at}"${set ? ` ${later ? 'data-srcset' : 'srcset'}="${set}" sizes="${sizes}"` : ''} alt="${esc(alt)}" width="${w}" height="${h}" decoding="async"${now ? ' fetchpriority="high"' : later ? '' : ' loading="lazy"'}>`;
};

/** The buttons under the headline: the form first, WhatsApp second. */
export const calls = (act, ask = 'Ask on WhatsApp') => `<div class="cp-calls"><a class="ld-btn" href="#start" data-ld-go><span>${act}</span>${icon('arrowRight')}</a><a class="cp-chat" href="https://wa.me/971561643886" target="_blank" rel="noopener noreferrer" data-ld-wa>${WA_SIGN}<span>${ask}</span></a></div>`;
/** The first words of the page. The paragraph stands right behind the headline, where the website editor of the panel finds it. */
export const words = (title, lead) => `<h1 id="ld-title">${title}</h1><p class="lead">${lead}</p>`;
/** "Write your name here": the same words appear in the picture, in the form and in the WhatsApp message. */
export const nameBox = (label, own) => `<label class="cp-name"><span>${label}</span><input type="text" data-ld-type maxlength="40" autocomplete="off" spellcheck="false" placeholder="${esc(own)}"></label>`;
/** The visitor's name inside a picture. `own` is what stands there before somebody writes. */
export const brand = (own, cls = '') => `<span class="cp-brand${cls ? ` ${cls}` : ''}" data-ld-brand data-ld-fit data-no-translate dir="auto">${own}</span>`;
export const picks = (label, list, cls = '') => `<div class="cp-picks${cls ? ` ${cls}` : ''}" role="group" aria-label="${esc(label)}">${list.map((s, i) => `<button type="button" class="cp-pick${i ? '' : ' is-on'}" data-ld-pick data-en="${esc(s.en || s.label)}" aria-pressed="${!i}"${Object.entries(s.say || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${s.mark || ''}<span>${s.label}</span></button>`).join('')}</div>`;

export const head = (id, title, text = '', cls = '') => `<header class="cp-head${cls ? ` ${cls}` : ''}" data-reveal><h2 id="${id}">${title}</h2>${text ? `<p>${text}</p>` : ''}</header>`;

/** What we can make, with a tailored quote. The chosen one goes into the form. */
export const scopes = (l, [title, text]) => `<section class="cp-scopes" id="packages" aria-labelledby="cp-scopes-title"><div class="ld-wrap">
  ${head('cp-scopes-title', title, text)}
  <ul data-reveal>${l.scopes.map((s, i) => `<li class="cp-scope${i ? '' : ' is-on'}" data-ld-card="${i}"><h3>${s.name}</h3><div><p>${s.text}</p><ul>${s.gives.map(g => `<li>${icon('check')}<span>${g}</span></li>`).join('')}</ul></div><p class="cp-scope__quote"><span>Custom quote</span><a class="ld-choose" href="#start" data-ld-choose="${i}"><span class="ld-choose__do">Choose</span><span class="ld-choose__on">${icon('check')}<span>Chosen</span></span> <span class="sr-only">${s.name}</span></a></p></li>`).join('')}</ul>
</div></section>`;

export const questions = l => `<section class="ld-faq" aria-labelledby="ld-faq-title">
  <div class="ld-wrap ld-faq__grid">
    <header class="ld-head" data-reveal><h2 id="ld-faq-title">Good to know.</h2><p><span>Something else?</span> <a href="https://wa.me/971561643886" target="_blank" rel="noopener noreferrer" data-ld-wa>Ask on WhatsApp</a></p></header>
    <div class="ld-faq__list" data-reveal>${l.faqs.map(([q, a], i) => `<details name="ld-faq"${i ? '' : ' open'}><summary>${esc(q)}<i aria-hidden="true"></i></summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>`;

// ── The form ──
/* Every extra question carries its name in data-brief. The server knows the same names (server/brief.mjs), keeps the answers beside the
   request and writes them into the email. */
const note = id => `<p class="ld-f__say" id="ld-${id}-say"></p>`;
export function field({ id, name = `x-${id}`, label, brief, type = 'text', list, max = 120, need = false, hint = '', attrs = '', rows = 3, wide = false, least = 0 }) {
  const mark = `id="ld-${id}" name="${name}"${brief ? ` data-brief="${brief}"` : ''}${need ? ' required' : ''}${least ? ` data-least="${least}"` : ''} aria-describedby="ld-${id}-say"`, top = `<label for="ld-${id}">${label}${hint ? `<em>${hint}</em>` : ''}</label>`;
  if (type === 'select') return `<div class="ld-f ld-f--select${wide ? ' is-wide' : ''}" data-ld-field>${top}<select ${mark}${attrs ? ` ${attrs}` : ''}><option value="">Please choose</option>${list.map(o => Array.isArray(o) ? `<optgroup label="${esc(o[0])}">${o[1].map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('')}</optgroup>` : `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select>${icon('chevronDown')}${note(id)}</div>`;
  if (type === 'area') return `<div class="ld-f ld-f--area is-wide" data-ld-field>${top}<textarea ${mark} maxlength="${max}" rows="${rows}"${attrs ? ` ${attrs}` : ''}></textarea>${note(id)}</div>`;
  if (type === 'ticks') return `<fieldset class="cp-ticks is-wide" data-brief-set="${brief}"><legend>${label}${hint ? ` <em>${hint}</em>` : ''}</legend><div>${list.map(x => `<label><input type="checkbox" value="${esc(x)}"><span>${esc(x)}</span></label>`).join('')}</div></fieldset>`;
  if (type === 'radios') return `<fieldset class="cp-ticks cp-ticks--one is-wide" data-brief-set="${brief}"><legend>${label}</legend><div>${list.map((x, i) => `<label><input type="radio" name="x-${id}" value="${esc(x)}"${i ? '' : ' checked'}><span>${esc(x)}</span></label>`).join('')}</div></fieldset>`;
  return `<div class="ld-f${wide ? ' is-wide' : ''}" data-ld-field>${top}<input ${mark} type="${type}" maxlength="${max}"${attrs ? ` ${attrs}` : ''}>${note(id)}</div>`;
}
export const WHO = {
  company: (label = 'Business name', need = false) => field({ id: 'company', name: 'company', label, max: 60, need, attrs: 'autocomplete="organization" data-ld-type' }),
  name: field({ id: 'name', name: 'name', label: 'Your name', max: 80, need: true, attrs: 'autocomplete="name"' }),
  email: (label = 'Email') => field({ id: 'email', name: 'email', label, type: 'email', max: 120, need: true, attrs: 'inputmode="email" autocomplete="email" dir="ltr"' }),
  phone: field({ id: 'phone', name: 'phone', label: 'WhatsApp or phone', type: 'tel', max: 24, attrs: 'inputmode="tel" autocomplete="tel" dir="ltr"' })
};
export const consent = r => `<label class="ld-ok is-wide" data-ld-field><input type="checkbox" name="consent" required aria-describedby="ld-ok-say"><i aria-hidden="true">${icon('check')}</i><span><span>You may contact me about this request.</span> <a href="${r}privacy.html" target="_blank" rel="noopener">Privacy notice</a></span></label>
        <label class="hp" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>`;
/** The choice of the first screen, once more in the form: both always say the same. */
export const choice = l => `<fieldset class="cp-ticks cp-ticks--one is-wide" data-brief-set="${l.choice.brief}"><legend>${l.choice.label}</legend><div>${l.choice.list.map((x, i) => `<label><input type="radio" name="choice" value="${esc(x)}"${i ? '' : ' checked'}><span>${esc(x)}</span></label>`).join('')}</div></fieldset>`;
export const scopeChoice = l => `<fieldset class="ld-size is-wide"${l.scopes.length === 3 ? '' : ` style="grid-template-columns:repeat(${l.scopes.length},minmax(0,1fr))"`}><legend class="sr-only">Scope</legend>${l.scopes.map((s, i) => `<label><input type="radio" name="package" value="${i}"${i ? '' : ' checked'} data-en="${esc(s.name)}"><span><b>${s.short || s.name}</b></span></label>`).join('')}</fieldset>`;

/** For the business forms: our markets first, then the rest by name. The panel counts applications by these names. */
export const COUNTRIES = ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Philippines', 'Singapore', 'Australia', 'New Zealand', 'United Kingdom', 'Spain', 'United States', 'Canada', 'Austria', 'Bahrain', 'Bangladesh', 'Belgium', 'Brazil', 'China', 'Cyprus', 'Czechia', 'Denmark', 'Egypt', 'Finland', 'France', 'Germany', 'Greece', 'Hong Kong', 'India', 'Indonesia', 'Iraq', 'Ireland', 'Italy', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kuwait', 'Lebanon', 'Libya', 'Malaysia', 'Malta', 'Mexico', 'Morocco', 'Netherlands', 'Nigeria', 'Norway', 'Oman', 'Pakistan', 'Poland', 'Portugal', 'Romania', 'South Africa', 'South Korea', 'Sri Lanka', 'Sweden', 'Switzerland', 'Taiwan', 'Thailand', 'Tunisia', 'Turkey', 'Vietnam', 'Other country'];

export const numbers = SITE.phones.map(x => x.href.replace('+', '')).sort((a, b) => b - a);
export const formTag = l => `<form class="ld-form cp-form" id="start" tabindex="-1" aria-labelledby="ld-form-title" data-lead-form data-ld-form="${l.id}" data-endpoint="${esc(SITE.formEndpoint)}" data-email="${esc(SITE.email)}" data-wa="${numbers.join(' ')}" data-source="Landing page: ${esc(l.panel)}" data-what="${esc(l.what)}" data-ask="${esc(l.ask)}" method="post" action="mailto:${esc(SITE.email)}" enctype="text/plain" novalidate>`;
export const sendRow = (act, small = 'Answer within one business day. You pay nothing now.') => `<div class="ld-form__go is-wide"><button class="ld-btn" type="submit" data-form-submit><span data-submit-label>${act}</span>${icon('arrowRight')}</button><a class="ld-wa" href="https://wa.me/${numbers[0]}" target="_blank" rel="noopener noreferrer" data-ld-wa aria-label="Ask on WhatsApp">${WA_SIGN}</a></div>
        <p class="ld-form__note is-wide">${small}</p>
        <noscript><p class="ld-form__note is-wide">The button opens your email app. You can also write to <a href="mailto:${SITE.email}">${SITE.email}</a></p></noscript>`;
export const done = `<div class="ld-done" data-form-done tabindex="-1" hidden>
        <span class="ld-done__ok" aria-hidden="true">${icon('check')}</span>
        <h2 data-done-title data-no-translate>Thank you!</h2>
        <p data-done-copy data-no-translate></p>
        <p class="ld-done__ref"><span>Your number</span> <b dir="ltr" data-ref data-no-translate></b></p>
        <a class="ld-btn" href="https://wa.me/${numbers[0]}" target="_blank" rel="noopener noreferrer" data-ld-wa="sent">${WA_SIGN}<span>Tell us more on WhatsApp</span></a>
      </div>`;
export const error = '<p class="ld-form__err is-wide" id="ld-ok-say" role="alert" data-form-error></p>';

/** The last part of the page: the invitation on one side, the form on the other. */
export const ask = (r, l, { title, text, facts, fields, act = l.act, aside = '' }) => `<section class="cp-ask" aria-labelledby="cp-ask-title"><div class="ld-wrap cp-ask__in">
  <div class="cp-ask__say" data-reveal><h2 id="cp-ask-title">${title}</h2><p>${text}</p><ul>${facts.map(([sign, t]) => `<li>${icon(sign)}<span>${t}</span></li>`).join('')}</ul>${aside}</div>
  ${formTag(l)}
      <div class="ld-form__in" data-ld-open>
        <div class="ld-form__head is-wide"><h2 id="ld-form-title">${l.formTitle}</h2><p class="cp-quote">Custom quote</p></div>
        ${fields.join('\n        ')}
        ${consent(r)}
        ${error}
        ${sendRow(act)}
      </div>
      ${done}
    </form>
</div></section>`;
export const FACTS = [['clock', 'Answer within one business day'], ['globe', 'Work in English and Arabic'], ['pin', 'Made by our team in Pangasinan, Philippines'], ['lock', 'Your files and plans stay between us']];

/** One page for the build: what landing.mjs, the panel, the catalogue and the search texts need to know. */
export const page = l => ({
  path: l.path, title: l.panel, crumb: l.panel, description: l.faqs[0][1], nav: '',
  landing: { id: l.id, name: l.panel, act: l.act, service: l.service, source: `Landing page: ${l.panel}`, plans: l.scopes.map(s => ({ name: s.name })), quote: true, dark: true, font: l.font, tag: l.tag ?? 'Custom quote', headline: l.headline, countries: [] },
  faqs: l.faqs, card: l.card, bodyClass: `page-land page-camp page-land--${l.id}`, styles: ['landing.css', 'campaign.css', `campaign-${l.id}.css`], scripts: ['campaign.js', ...(l.scripts || [])], body: l.body
});
