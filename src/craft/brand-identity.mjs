import { icon, label } from '../helpers.mjs';
import { serviceCopy, text, act, stepList } from '../craft.mjs';

/* Brand Identity: type a name and a whole brand grows. The engine is assets/js/mark.js. */
export const NAME = 'Your Brand!';
const mark = (cls = '') => `<svg class="bm${cls ? ' ' + cls : ''}" viewBox="-100 -100 200 200" aria-hidden="true"><use href="#bi-mark" x="-100" y="-100" width="200" height="200"/></svg>`;
const name = (cls = '') => `<b class="bn${cls ? ' ' + cls : ''}" data-brand-name>${NAME}</b>`;
/** The mark as a repeating pattern. Colours come from the element it sits in. */
const pattern = (id, size = 150) => `<svg class="bp" width="100%" height="100%" aria-hidden="true"><defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}"><use href="#bi-mark" x="${size * .08}" y="${size * .08}" width="${size * .34}" height="${size * .34}"/><g transform="translate(${size * .75} ${size * .75}) rotate(45)"><use href="#bi-mark" x="${-size * .17}" y="${-size * .17}" width="${size * .34}" height="${size * .34}"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
const lines = (...w) => w.map(v => `<i class="bl" style="width:${v}%"></i>`).join('');

function table() {
  return `<div class="bi-table" data-table aria-hidden="true"><div class="bi-plane" data-plane>
      <div class="it it--poster on-main" style="--z:.5">${pattern('bi-p1', 230)}</div>
      <div class="it it--letter on-paper" style="--z:.4"><span class="it__head">${mark()}${name()}</span>${lines(34, 26)}<p></p>${lines(92, 88, 95, 90, 62)}<p></p>${lines(94, 86, 91, 48)}<p></p>${lines(24, 30)}</div>
      <div class="it it--envelope on-main" style="--z:.9"><span class="it__flap"></span><span class="it__stamp">${mark()}</span>${name()}${lines(26, 20)}</div>
      <div class="it it--type on-paper" style="--z:.7"><span class="it__aa">Aa</span><span class="it__spec" data-type-spec>Fraunces</span></div>
      <div class="it it--chips" style="--z:1.2">${['main', 'deep', 'accent', 'paper'].map(k => `<span data-chip="${k}" style="background:var(--b-${k})"><em data-hex="${k}">#000000</em></span>`).join('')}</div>
      <div class="it it--card on-deep" style="--z:1.5">${mark()}<i class="it__foil"></i></div>
      <div class="it it--card2 on-paper" style="--z:1.9">${name()}${lines(46, 58)}<span class="it__corner">${mark()}</span></div>
      <div class="it it--phone" style="--z:2.4"><span class="it__screen on-main">${mark()}${name()}</span></div>
      <div class="it it--tote" style="--z:1.6"><span class="it__strap"></span><span class="it__strap it__strap--b"></span><span class="it__cloth on-paper">${mark()}${name()}</span></div>
      <div class="it it--pin on-main" style="--z:2.8">${mark()}<i class="it__foil"></i></div>
    </div></div>`;
}

export function hero(s, group, r) {
  return `<section class="craft is-dark bi" data-bi data-idea-page aria-labelledby="craft-title">
  <svg class="bi-defs" aria-hidden="true" width="0" height="0"><defs><symbol id="bi-mark" viewBox="-100 -100 200 200" overflow="visible"><g data-mark></g></symbol></defs></svg>
  <div class="craft__scene">${table()}<div class="bi-shade"></div></div>
  <div class="container bi__grid">
    ${serviceCopy(s, group, r, { lead: 'Type your name and set the mood. A symbol, colours, type and stationery grow from it while you watch.' })}
    <form class="k-desk bi-desk" data-bi-desk aria-label="Grow a brand">
      ${text('name', `Your brand name <em class="bi-hint">${icon('pen')}<b>Type your logo name</b></em>`, NAME, { max: 16, placeholder: 'Type your logo name', attrs: 'dir="auto" data-bi-name' })}
      <div class="bi-mood"><span class="bi-mood__name">Mood<output data-mood-out>Bold and classic</output></span>
        <div class="bi-pad" data-pad><i class="bi-pad__x">Calm</i><i class="bi-pad__x bi-pad__x--b">Bold</i><i class="bi-pad__y">Future</i><i class="bi-pad__y bi-pad__y--b">Classic</i><span class="bi-pad__dot" data-pad-dot></span>
          <input type="range" min="0" max="100" value="66" aria-label="Calm to bold" data-pad-x><input type="range" min="0" max="100" value="30" aria-label="Classic to future" data-pad-y></div></div>
      <div class="bi-desk__acts">${act('turn', 'Another direction', 'sparkles')}<a class="k-act k-act--main" href="${r}contact.html?interest=brand-identity" data-idea-link>${icon('arrowRight')}<span>Build this brand</span></a></div>
    </form>
  </div>
</section>`;
}

/** The visitor's own mark, drawn again step by step: ideas, construction, colour, system. */
export function drawn(s) {
  return `<section class="bi-drawn" data-drawn aria-labelledby="drawn-title">
  <div class="bi-drawn__stage" data-drawn-stage>
    <div class="bi-drawn__flood on-main" data-flood>${pattern('bi-p2', 260)}</div>
    <svg class="bi-drawn__art" data-drawn-art viewBox="-500 -500 1000 1000" aria-hidden="true">
      <defs><filter id="bi-pencil" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/></filter></defs>
      <g data-drawn-ideas></g><g class="bi-ring" data-drawn-ring><path pathLength="100" d="M118 -22C104 -112 18 -136 -48 -118C-128 -96 -150 -8 -118 62C-88 128 6 146 74 112C132 82 142 8 104 -58"/></g>
      <g data-drawn-hero><g class="bi-guide" data-drawn-guide></g><g class="bi-line" data-drawn-line></g><g data-drawn-fill></g></g>
    </svg>
    <p class="bi-drawn__word" data-drawn-word dir="auto" aria-hidden="true">${NAME}</p>
    <div class="container bi-drawn__copy">
      <div class="bi-drawn__text">
        ${label('How it is made')}
        <h2 class="h2" id="drawn-title">How <bdi data-brand-name>your brand</bdi> gets its symbol.</h2>
        ${stepList(s, 'data-drawn-step')}
      </div>
    </div>
  </div>
</section>`;
}
