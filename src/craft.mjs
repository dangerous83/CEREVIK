import { icon, esc, btn, label, plain } from './helpers.mjs';

/* Shared markup for the interactive service pages.
   Styles: assets/css/craft.css. Tools: assets/js/kit.js. */

export const crumbs = (r, trail) => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${r}index.html">Home</a></li>${trail.map(([h, t], i) => i === trail.length - 1 ? `<li><span aria-current="page">${esc(t)}</span></li>` : `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ol></nav>`;

/** Headline, intro and buttons of a service page, ready to sit over a scene. */
export function serviceCopy(s, group, r, { actions = '', lead = '' } = {}) {
  return `<div class="craft__copy" data-craft-copy>
      ${crumbs(r, [[`${r}services.html`, 'Services'], ['', s.title]])}
      ${label(s.phrase || group.title)}
      <h1 class="display display--page" id="craft-title">${plain(s.h1)}</h1>
      <p class="page-hero__lead">${lead || esc(s.intro)}</p>
      <div class="page-hero__actions">${actions || btn({ href: `${r}contact.html?interest=${s.slug}`, text: 'Start this project' })}</div>
    </div>`;
}

export const range = (name, text, min, max, value, { step = 1, low = '', high = '', unit = '', out = false } = {}) => `<label class="k-range"><span>${text}${out ? `<output data-out="${name}">${value}${unit}</output>` : ''}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-range="${name}"${unit ? ` data-unit="${unit}"` : ''}>${low || high ? `<span class="k-range__ends"><i>${low}</i><i>${high}</i></span>` : ''}</label>`;
export const pick = (group, name, text, options, on, { cls = '' } = {}) => `<fieldset class="k-pick${cls ? ' ' + cls : ''}"><legend>${text}</legend><div>${options.map(([v, t, extra = '']) => `<label><input type="radio" name="${group}-${name}" value="${v}" data-pick="${name}"${v === on ? ' checked' : ''}><span${extra}>${t}</span></label>`).join('')}</div></fieldset>`;
export const text = (name, title, value, { max = 18, placeholder = '', attrs = '' } = {}) => `<label class="k-text"><span>${title}</span><input type="text" value="${esc(value)}" maxlength="${max}" data-text="${name}"${placeholder ? ` placeholder="${esc(placeholder)}"` : ''} autocomplete="off" spellcheck="false" ${attrs}></label>`;
export const act = (name, title, ico = '', cls = '') => `<button type="button" class="k-act${cls ? ' ' + cls : ''}" data-act="${name}">${ico ? icon(ico) : ''}<span>${title}</span></button>`;

/** The four process steps of a service, for scenes that play along with them. */
export const stepList = (s, attr) => `<ol class="k-steps">${s.process.map(([t, d], i) => `<li ${attr}${i ? '' : ' class="is-on"'}><span>0${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol>`;
