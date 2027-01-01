import { icon, esc, btn, sectionHead } from './helpers.mjs';
import { SITE } from './site.mjs';

/* Two tall films (9:16) in which a presenter explains what CEREVIK does, beside the words that sell it.
   Boss Alvin's choice: on his landing pages (Dec 31), and the villa film also on services/social-media (Jan 1), above his stories. On the landing pages
   they stand right under the first screen. The villa film on /ai-real-estate-video, "Real or AI?" on
   /ai-video-film. Not on the home page and not on services/ai-video.
   Nothing of a film loads before a press. It then plays with sound, on the page itself (assets/js/talk-film.js).
   The files stream from /media/<file>.mp4 (KEPT in server/public-films.mjs says where they come from). */
export const TALK_FILMS = {
  villa: {
    file: 'villa-not-built', title: 'This Villa Doesn’t Exist', seconds: 47,
    description: 'A 47-second film by CEREVIK: a presenter walks through a villa that is not built yet and shows how architectural plans become a cinematic AI video.'
  },
  real: {
    file: 'real-or-ai', title: 'Real or AI?', seconds: 47,
    description: 'A 47-second film by CEREVIK, created with artificial intelligence: a presenter asks what is real and what is AI, and shows what an AI film can do for a brand.'
  }
};

/** For the site map and the structured data. */
export const talkFilmEntry = f => ({ name: f.title, description: f.description, seconds: f.seconds, published: '2027-01-01T00:00:00+08:00', thumbnail: `${SITE.url}/assets/img/talk/${f.file}.webp`, file: `${SITE.url}/media/${f.file}.mp4` });

export function talkFilm(r, f, { id, title, lead, act, label, action }) {
  const pic = `${r}assets/img/talk/${f.file}`;
  return `<section class="tf${action ? ' is-dark' : ''}" id="${id}" aria-labelledby="${id}-title">
  <div class="${action ? 'container' : 'ld-wrap'} tf__grid">
    <div class="tf__words">
      ${action ? sectionHead({ label, title: `<span id="${id}-title">${title}</span>`, lead }) : `<header class="ld-head" data-reveal><h2 id="${id}-title">${title}</h2><p>${lead}</p></header>`}
      <div class="tf__acts" data-reveal>${action ? btn(action) : `<a class="ld-btn" href="#start" data-ld-go><span>${act}</span>${icon('arrowRight')}</a>`}</div>
    </div>
    <div class="tf__film" data-tf data-reveal>
      <div class="tf__screen">
        <video data-tf-video data-film="${f.file}" data-film-title="${esc(f.title)}" controls playsinline preload="none" width="1080" height="1920" aria-label="${esc(f.title)}"><source src="/media/${f.file}.mp4" type="video/mp4"></video>
        <img class="tf__cover" data-tf-cover src="${pic}.webp" srcset="${pic}-sm.webp 480w, ${pic}.webp 810w" sizes="(max-width: 860px) 80vw, 440px" width="810" height="1440" alt="" loading="lazy" decoding="async">
      </div>
      <button type="button" class="tf__play" data-tf-play><span class="tf__ico" aria-hidden="true">${icon('play')}</span><span class="tf__say"><b>Play with sound</b><small>${f.seconds} seconds</small></span></button>
      <p class="tf__status" data-tf-status role="status"></p>
    </div>
  </div>
</section>`;
}
