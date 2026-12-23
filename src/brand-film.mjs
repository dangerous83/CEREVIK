import { sectionHead, btn, icon, esc } from './helpers.mjs';
import { SITE } from './site.mjs';

/* The CEREVIK brand film: one minute, shown right below the opening of the home page and on About.
   The files live in the film storage and stream from /media/: the full quality for computers, Full HD made lighter
   for phones, and a small one for slow connections (assets/js/brand-film.js chooses). */
export const BRAND_FILM = {
  file: 'cerevik-brand-film', title: 'CEREVIK Brand Film: Some Things Stay', seconds: 60, published: '2026-12-23T16:00:00+08:00',
  description: 'The one-minute brand film of CEREVIK: why most ads are forgotten, and how ideas, intelligent tools and human judgement make brands, websites and AI films that people remember.',
  words: ['Right now, someone is forgetting your brand.', 'They saw the ad. They saw the logo. They kept scrolling. And just like that, gone.', 'But some things stay.', 'CEREVIK. We make the things that stay.', 'It starts with an idea. Sharpened by intelligence. Built for impact.', 'Brands people recognise. Websites people feel. Motion and 3D that stop the scroll. Films made with AI.', 'The tools are intelligent. The judgement is human.', 'When everything else fades, yours is the one they remember.', 'Let’s make something worth remembering.']
};

/** For the site map. */
export const brandFilmEntry = { name: BRAND_FILM.title, description: BRAND_FILM.description, seconds: BRAND_FILM.seconds, published: BRAND_FILM.published, thumbnail: `${SITE.url}/assets/img/films/${BRAND_FILM.file}.webp`, file: `${SITE.url}/media/${BRAND_FILM.file}.mp4` };

export const brandFilmData = () => ({
  '@type': 'VideoObject', '@id': `${SITE.url}/media/${BRAND_FILM.file}.mp4#video`, name: BRAND_FILM.title, description: BRAND_FILM.description, thumbnailUrl: `${SITE.url}/assets/img/films/${BRAND_FILM.file}.webp`,
  uploadDate: BRAND_FILM.published, duration: 'PT1M', contentUrl: `${SITE.url}/media/${BRAND_FILM.file}.mp4`, encodingFormat: 'video/mp4', width: 1920, height: 1080, inLanguage: 'en', transcript: BRAND_FILM.words.join(' ')
});

export function brandFilm(r, { label, title, lead }) {
  const pic = `${r}assets/img/films/${BRAND_FILM.file}`;
  return `<section class="section bf is-dark" id="brand-film" data-bf aria-labelledby="bf-title">
  <div class="container bf__head">${sectionHead({ label, title: `<span id="bf-title">${title}</span>`, lead })}</div>
  <div class="bf__stage" data-bf-stage>
    <canvas class="bf__light" data-bf-light width="32" height="18" aria-hidden="true"></canvas>
    <div class="bf__screen" data-bf-screen>
      <video data-bf-video data-film="${BRAND_FILM.file}" data-film-title="${esc(BRAND_FILM.title)}" controls playsinline preload="none" width="1920" height="1080" aria-label="The CEREVIK brand film, one minute" aria-describedby="bf-words"><source src="/media/${BRAND_FILM.file}.mp4" type="video/mp4"></video>
      <img class="bf__cover" data-bf-cover src="${pic}.webp" srcset="${pic}-sm.webp 960w, ${pic}.webp 1920w" sizes="(max-width: 760px) 100vw, 92vw" width="1920" height="1080" alt="" loading="lazy" decoding="async">
      <span class="bf__line" aria-hidden="true"><i data-bf-line></i></span>
    </div>
    <button type="button" class="bf__play" data-bf-play><span class="bf__ico" aria-hidden="true">${icon('play')}</span><span class="bf__say"><b>Play with sound</b><small>1 minute</small></span></button>
    <div class="bf__end" data-bf-end hidden>${btn({ href: `${r}contact.html`, text: 'Start a project' })}<button type="button" class="btn btn--ghost" data-bf-again><span class="btn__text">Watch again</span><span class="btn__ico">${icon('play')}</span></button></div>
  </div>
  <p class="sr-only" id="bf-words">${esc(BRAND_FILM.words.join(' '))}</p>
</section>`;
}
