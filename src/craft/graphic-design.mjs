import { esc, icon, label } from '../helpers.mjs';
import { serviceCopy, text, act, stepList } from '../craft.mjs';

/* Graphic Design: a printing press. The posters come from assets/js/poster.js. */
const LAYOUTS = [['sunrise', 'Sunrise'], ['overprint', 'Overprint'], ['grid', 'Grid'], ['ripple', 'Ripple'], ['arches', 'Arches'], ['ribbon', 'Ribbon']];
const INKS = [['leaf', 'Emerald, forest, mint', ['#05916F', '#0A3D30', '#6FE3C5']], ['mint', 'Mint, emerald, pale mint', ['#1FC19B', '#05664F', '#99EFD6']], ['jade', 'On mint paper', ['#05916F', '#03543F', '#51D9B8']], ['moss', 'Jade, evergreen, pale mint', ['#0BA981', '#02382B', '#99EFD6']]];

export function hero(s, group, r) {
  return `<section class="craft is-dark gd" data-gd aria-labelledby="craft-title">
  <div class="craft__scene gd-shop" aria-hidden="true"><i class="gd-lamp"></i></div>
  <div class="container gd__grid">
    <div class="gd__side">
      ${serviceCopy(s, group, r, { lead: 'Write a headline and pull a print. Four inks go down one after another, exactly like on a real press.' })}
      <form class="k-desk gd-desk" data-gd-desk aria-label="Make a poster">
        ${text('headline', 'Your headline', 'Make it clear', { max: 26, attrs: 'data-gd-text' })}
        <fieldset class="k-pick gd-layouts"><legend>Layout</legend><div>${LAYOUTS.map(([v, t], i) => `<label title="${esc(t)}"><input type="radio" name="gd-layout" value="${v}"${i ? '' : ' checked'} aria-label="${esc(t)}"><span><canvas width="96" height="128" data-thumb="${v}"></canvas></span></label>`).join('')}</div></fieldset>
        <fieldset class="k-pick gd-inks"><legend>Inks</legend><div>${INKS.map(([v, t, c], i) => `<label title="${esc(t)}"><input type="radio" name="gd-inks" value="${v}"${i ? '' : ' checked'} aria-label="${esc(t)}"><span>${c.map(x => `<i style="background:${x}"></i>`).join('')}</span></label>`).join('')}</div></fieldset>
        <div class="gd-desk__acts">${act('print', 'Print it', 'layers', 'k-act--main')}${act('surprise', 'Surprise me', 'sparkles')}${act('save', 'Save it', 'image')}</div>
      </form>
    </div>
    <div class="gd-table" data-gd-table>
      <div class="gd-pile" data-gd-pile></div>
      <div class="gd-sheet" data-gd-sheet><canvas data-gd-print role="img" aria-label="Your poster, printed in four inks"></canvas><span class="gd-roller" data-gd-roller aria-hidden="true"></span></div>
      <p class="k-hint gd-hint">${icon('search')}<span class="gd-hint__mouse">Move over the print to see the dots.</span><span class="gd-hint__touch">Tap the print to see the dots.</span></p>
    </div>
  </div>
</section>`;
}

export function plates(s) {
  return `<section class="gd-plates is-dark" data-gd-plates aria-labelledby="plates-title">
  <div class="gd-plates__stage" data-gd-stage>
    <canvas class="gd-plates__art" data-gd-art aria-hidden="true"></canvas>
    <div class="container gd-plates__copy"><div class="gd-plates__text">
      ${label('How it is made')}
      <h2 class="h2" id="plates-title">One idea, four plates, every size.</h2>
      ${stepList(s, 'data-gd-step')}
      <a class="link-arrow gd-plates__go" href="#craft-title" data-idea-link>Turn my poster into a campaign ${icon('arrowRight')}</a>
    </div></div>
  </div>
</section>`;
}
