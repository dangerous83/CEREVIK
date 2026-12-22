import { icon } from './helpers.mjs';

import { PRIVATE_FILMS } from './private-film-data.mjs';
export { PRIVATE_FILMS };

// The owner's own platform. The notice and the player both lead there.
const NEXO = 'https://www.nexotv.media/';

/* The films in this room were made by CEREVIK for NEXO TV, and NEXO TV owns them.
   Every click opens this notice first; the film starts after it (assets/js/private-films.js). */
export const screeningDialog = () => `<dialog class="screening" data-screening aria-labelledby="screening-title" aria-describedby="screening-text">
  <button class="icon-btn screening__close" type="button" data-screening-close aria-label="Close">${icon('close')}</button>
  <div class="screening__notice" data-screening-notice>
    <div class="screening__poster" aria-hidden="true"><img data-screening-poster alt="" width="720" height="1280"></div>
    <div class="screening__text">
      <p class="label">Ownership notice</p>
      <h2 id="screening-title">This film belongs to NEXO TV.</h2>
      <dl>
        <div><dt>Film</dt><dd data-screening-film></dd></div>
        <div><dt>Owner</dt><dd>NEXO TV</dd></div>
        <div><dt>CEO of NEXO TV</dt><dd dir="ltr">Kurt Reigneir Ilao</dd></div>
        <div><dt>AI film made by</dt><dd>CEREVIK</dd></div>
      </dl>
      <p id="screening-text">We do not own this trailer and we do not claim it. We created this AI short film as part of the NEXO TV project, and we show it here with full respect for its owner.</p>
      <div class="screening__go">
        <button type="button" class="btn btn--primary btn--lg" data-screening-play><span class="btn__text">Watch the film</span><span class="btn__ico">${icon('play')}</span></button>
        <a class="btn btn--ghost btn--lg" href="${NEXO}" target="_blank" rel="noopener"><span class="btn__text">Visit NEXO TV</span><span class="btn__ico">${icon('arrowUpRight')}</span></a>
      </div>
      <p class="screening__support">Like what you see? Support NEXO TV and discover more on its own platform: <a href="${NEXO}" target="_blank" rel="noopener" dir="ltr">nexotv.media</a></p>
    </div>
  </div>
  <div class="screening__film" data-screening-media hidden></div>
  <p class="screening__foot" data-screening-foot hidden><b data-screening-film></b><span>Owned by NEXO TV. AI film made by CEREVIK.</span><a href="${NEXO}" target="_blank" rel="noopener">Visit NEXO TV ${icon('arrowUpRight')}</a><span role="status" data-screening-status></span></p>
</dialog>`;
