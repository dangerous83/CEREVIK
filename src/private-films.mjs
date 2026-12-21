import { esc, icon, sectionHead } from './helpers.mjs';

import { PRIVATE_FILMS } from './private-film-data.mjs';
export { PRIVATE_FILMS };
const duration = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function privateFilmSelection(r) {
  return `<section class="section private-films" id="private-ai-films" aria-labelledby="private-films-title">
  <div class="container">
    ${sectionHead({ label: 'Private film selection', title: '<span id="private-films-title">Realistic AI. Cinematic storytelling.</span>', lead: `${PRIVATE_FILMS.length} special AI films with realistic characters, expressive performances and cinematic detail. Private screenings for clients exploring advanced AI production.` })}
    <div class="private-films__intro"><span>${icon('video')} Advanced AI film production</span><span>${icon('eye')} Password-protected screenings</span></div>
    <div class="private-film-grid">
      ${PRIVATE_FILMS.map(f => `<article class="private-film">
        <button type="button" class="private-film__open" data-private-film="${f.id}" data-film-title="${esc(f.title)}" aria-label="Unlock ${esc(f.title)}" aria-haspopup="dialog">
          <span class="private-film__poster"><img src="${r}${f.poster}" alt="${esc(f.title)} — scene from the film" width="${f.width}" height="${f.height}" loading="lazy" decoding="async"><span class="private-film__badge">Private screening</span><span class="private-film__play" aria-hidden="true">${icon('play')}</span><span class="private-film__duration">${duration(f.duration)}</span></span>
          <span class="private-film__caption"><span class="private-film__title">${esc(f.title)}</span><span class="private-film__action">Unlock screening ${icon('arrowUpRight')}</span></span>
        </button>
      </article>`).join('\n      ')}
    </div>
    <noscript><p class="private-film-note">Please enable JavaScript for private screenings, or contact <a href="mailto:info@cerevik.com">info@cerevik.com</a> for access.</p></noscript>
  </div>
</section>
<dialog class="screening" data-screening aria-labelledby="screening-title">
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
}
