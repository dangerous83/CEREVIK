import { ART, imagePath } from './media.mjs';
import { icon } from './icons.mjs';

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Removes the <em> emphasis used in site.mjs headings (brand headings are one colour). */
export const plain = (s = '') => String(s).replace(/<\/?em>/g, '').replace(/\s*<br>/g, ' <br>');

/* The three petal outlines of the CEREVIK graphic language ("a system of curves and
   convergence"). They meet at 0,0 — the shared point of focus. */
export const PETALS = [
  'M0 0 C -46 -8 -118 -26 -158 -46 C -196 -66 -214 -36 -198 -14 C -180 10 -112 12 0 0 Z',
  'M0 0 C -16 -36 -14 -104 14 -138 C 34 -162 64 -152 60 -122 C 56 -84 32 -30 0 0 Z',
  'M0 0 C -34 26 -84 66 -110 100 C -128 126 -104 152 -78 138 C -48 122 -20 66 0 0 Z'
];

/** Small three-petal outline mark (used in placeholders and as a separator). */
export const petalMark = (cls = '') =>
  `<svg class="petal-mark${cls ? ' ' + cls : ''}" viewBox="-220 -170 300 330" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" aria-hidden="true" focusable="false">${PETALS.map(d => `<path d="${d}"/>`).join('')}</svg>`;

/**
 * Empty image / video placeholder.
 * To use your own artwork later, drop an <img> (or <video>) inside the <figure>:
 *   <figure class="ph ph--16x9"><img src="assets/img/your-image.webp" alt="…"></figure>
 * The placeholder label hides automatically once media is inside.
 */
export function ph({ label = 'Image', ratio = '16x9', kind = 'image', size = '', cls = '', play = false, artwork = '', r = '', caption = '' } = {}) {
  if (kind === 'image' && artwork) {
    if (!ART[artwork]) throw new Error(`Unknown artwork: ${artwork}`);
    return `<figure class="ph ph--${ratio} ph--filled${cls ? ' ' + cls : ''}" data-ph="image">
      <img src="${imagePath(artwork, r, 'card')}" ${imagePath(artwork, r, 'card') !== imagePath(artwork, r) ? `srcset="${imagePath(artwork, r, 'card')} 840w, ${imagePath(artwork, r)} 1680w"` : ''} sizes="(max-width: 760px) 92vw, 50vw" alt="${esc(ART[artwork])}" width="1680" height="945" loading="lazy" decoding="async">
${caption ? `<figcaption class="art-caption">${esc(caption)}</figcaption>` : ''}
    </figure>`;
  }
  const ico = kind === 'video' ? 'video' : kind === 'logo' ? 'sparkles' : 'image';
  const what = kind === 'video' ? 'Video' : kind === 'logo' ? 'Logo' : 'Image';
  return `<figure class="ph ph--${ratio}${kind === 'video' ? ' ph--video' : ''}${cls ? ' ' + cls : ''}" data-ph="${esc(kind)}">
  <span class="ph__art" aria-hidden="true">${petalMark()}</span>
  <span class="ph__label">${icon(ico)}<span><b>${what} placeholder</b> ${esc(label)}${size ? ` · <i>${esc(size)}</i>` : ''}</span></span>
  ${play ? `<span class="ph__play" aria-hidden="true">${icon('play')}</span>` : ''}
</figure>`;
}

/** Small uppercase label in the brand style: "01 / Foundation". */
export const label = (text, index = '', cls = '') =>
  `<p class="label${cls ? ' ' + cls : ''}">${index ? `<span class="label__index">${esc(index)}</span><span class="label__slash" aria-hidden="true">/</span>` : ''}<span>${esc(text)}</span></p>`;

export function sectionHead({ index = '', label: text = '', title = '', lead = '', cls = '', align = '' } = {}) {
  return `<header class="section-head${align ? ' section-head--' + align : ''}${cls ? ' ' + cls : ''}">
  <div class="section-head__meta">
    ${text ? `<div data-reveal>${label(text, index)}</div>` : ''}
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
  const row = items.map(t => `<span class="marquee__item">${esc(t)}</span><span class="marquee__sep">${petalMark()}</span>`).join('');
  return `<div class="marquee${cls ? ' ' + cls : ''}" data-marquee role="img" aria-label="${esc(items.join(', '))}">
  <div class="marquee__track" aria-hidden="true"><div class="marquee__row">${row}</div><div class="marquee__row">${row}</div></div>
</div>`;
}

/** Decorative line pattern built from the symbol's taper + convergence (graphic language). */
export function petalPattern(cls = '') {
  const petal = (cx, cy, s, o) =>
    `<g transform="translate(${cx} ${cy}) scale(${s})" opacity="${o}">${PETALS.map(d => `<path d="${d}"/>`).join('')}</g>`;
  const items = [];
  for (let i = 0; i < 6; i++) items.push(petal(240 + i * 150, 200, 0.95, (0.22 + i * 0.14).toFixed(2)));
  return `<svg class="petals${cls ? ' ' + cls : ''}" viewBox="0 0 1000 400" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">${items.join('')}</svg>`;
}

export { icon };
