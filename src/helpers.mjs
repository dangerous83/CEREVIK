import { icon } from './icons.mjs';

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/**
 * Empty image / video placeholder.
 * To use your own artwork later, drop an <img> (or <video>) inside the <figure>:
 *   <figure class="ph ph--16x9"><img src="assets/img/your-image.jpg" alt="…"></figure>
 * The placeholder label hides automatically once media is inside.
 */
export function ph({ label = 'Image', ratio = '16x9', kind = 'image', size = '', cls = '', play = false } = {}) {
  const ico = kind === 'video' ? 'video' : kind === 'logo' ? 'sparkles' : 'image';
  return `<figure class="ph ph--${ratio}${cls ? ' ' + cls : ''}" data-ph="${esc(kind)}">
  <span class="ph__grid" aria-hidden="true"></span>
  <span class="ph__corners" aria-hidden="true"></span>
  <span class="ph__label">${icon(ico)}<span><b>${esc(kind === 'video' ? 'Video placeholder' : kind === 'logo' ? 'Logo' : 'Image placeholder')}</b>${esc(label)}${size ? `<i>${esc(size)}</i>` : ''}</span></span>
  ${play ? `<span class="ph__play" aria-hidden="true">${icon('play')}</span>` : ''}
</figure>`;
}

export function sectionHead({ index = '', label = '', title = '', lead = '', cls = '', align = '' } = {}) {
  return `<header class="section-head${align ? ' section-head--' + align : ''}${cls ? ' ' + cls : ''}">
  <div class="section-head__meta" data-reveal>
    ${label ? `<p class="eyebrow">${index ? `<span class="eyebrow__index">${esc(index)}</span>` : ''}<span data-scramble>${esc(label)}</span></p>` : ''}
    <h2 class="h2" data-reveal="words">${title}</h2>
  </div>
  ${lead ? `<p class="lead" data-reveal>${lead}</p>` : ''}
</header>`;
}

export function btn({ href = '#', text = '', variant = 'primary', ico = 'arrowRight', cls = '', attrs = '' } = {}) {
  return `<a class="btn btn--${variant}${cls ? ' ' + cls : ''}" href="${href}"${attrs ? ' ' + attrs : ''}><span class="btn__text">${text}</span>${ico ? `<span class="btn__ico">${icon(ico)}</span>` : ''}</a>`;
}

export function faqList(items) {
  return `<div class="faq" data-reveal>
${items.map(([q, a], i) => `  <details class="faq__item"${i === 0 ? ' open' : ''}>
    <summary><span class="faq__num">${String(i + 1).padStart(2, '0')}</span><span class="faq__q">${esc(q)}</span><span class="faq__toggle" aria-hidden="true">${icon('plus')}</span></summary>
    <div class="faq__a"><p>${esc(a)}</p></div>
  </details>`).join('\n')}
</div>`;
}

export function marquee(items, cls = '') {
  const row = items.map(t => `<span class="marquee__item">${esc(t)}</span><span class="marquee__sep" aria-hidden="true">✦</span>`).join('');
  return `<div class="marquee${cls ? ' ' + cls : ''}" aria-label="${esc(items.join(', '))}">
  <div class="marquee__track" aria-hidden="true"><div class="marquee__row">${row}</div><div class="marquee__row">${row}</div></div>
</div>`;
}

/** Decorative line pattern built from the symbol's taper + convergence (graphic language). */
export function petalPattern(cls = '') {
  const petal = (cx, cy, s, o) =>
    `<g transform="translate(${cx} ${cy}) scale(${s})" opacity="${o}">` +
    `<path d="M0 0 C -46 -8 -118 -26 -158 -46 C -196 -66 -214 -36 -198 -14 C -180 10 -112 12 0 0 Z"/>` +
    `<path d="M0 0 C -16 -36 -14 -104 14 -138 C 34 -162 64 -152 60 -122 C 56 -84 32 -30 0 0 Z"/>` +
    `<path d="M0 0 C -34 26 -84 66 -110 100 C -128 126 -104 152 -78 138 C -48 122 -20 66 0 0 Z"/></g>`;
  const items = [];
  for (let i = 0; i < 6; i++) items.push(petal(240 + i * 150, 200, 0.95, (0.22 + i * 0.14).toFixed(2)));
  return `<svg class="petals${cls ? ' ' + cls : ''}" viewBox="0 0 1000 400" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">${items.join('')}</svg>`;
}

export { icon };
