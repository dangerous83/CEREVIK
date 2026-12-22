import { icon } from './helpers.mjs';

import { PRIVATE_FILMS } from './private-film-data.mjs';
export { PRIVATE_FILMS };

// Unlocking and playback: assets/js/private-films.js
export const screeningDialog = () => `<dialog class="screening" data-screening aria-labelledby="screening-title">
  <div class="screening__head"><div><p class="label">CEREVIK · Private screening</p><h2 id="screening-title" data-screening-title></h2></div><button class="icon-btn" type="button" data-screening-close aria-label="Close private screening">${icon('close')}</button></div>
  <div class="screening__gate" data-screening-gate>
    <h3 class="h3">A closer look at what AI can do.</h3>
    <p>Enter the screening password provided by CEREVIK to watch this film.</p>
    <form data-screening-form>
      <label for="screening-password">Screening password</label>
      <input id="screening-password" name="password" type="password" autocomplete="current-password" required maxlength="256">
      <p class="screening__error" data-screening-error role="alert" hidden></p>
      <button type="submit" class="btn btn--primary" data-screening-submit><span class="btn__text">Unlock film</span><span class="btn__ico">${icon('play')}</span></button>
    </form>
    <a class="screening__contact" href="mailto:info@cerevik.com?subject=Private%20AI%20film%20screening">Interested in AI production? Request access ${icon('arrowUpRight')}</a>
  </div>
  <div class="screening__media" data-screening-media hidden></div>
  <div class="screening__foot"><p role="status" data-screening-status></p><button type="button" class="link-btn" data-screening-lock hidden>Lock screenings</button></div>
</dialog>`;
