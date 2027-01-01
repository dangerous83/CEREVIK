import { icon, esc, label } from '../helpers.mjs';
import { playerDialog, watchAttrs } from '../ai-projects.mjs';

/* "Made by hand. Before AI.": the films from before AI on the 2D and the 3D Animation page. One look for both (assets/css/handmade.css).
   The Videography page shows its older films with it too, under its own title (title, id, look).
   A film plays in the window of the page and loads only when somebody presses it. */
export const WHEN = ['When we made them', 'About 5 to 6 years ago'], HOW = ['How we made them', 'By hand, in After Effects'], NO_AI = ['AI used', 'None. It was before AI'];
export const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;

/* One wide 16:9 film with its cover. `media` is our own copy (/media/<name>.mp4) and plays without Google; without it the film plays in Drive's player. `wide` says which cards take half of the row. */
export const filmCard = (r, folder, wide) => ({ file, id, media, seconds, title, line, place }, i) => {
  const pic = `${r}assets/img/${folder}/${file}`;
  return `<li class="hm-card" data-reveal>
        <a class="hm-card__link" ${watchAttrs({ id: file, ...(media ? { type: 'site', url: media } : { type: 'drive', url: `https://drive.google.com/file/d/${id}/view` }), title })} aria-label="Watch ${esc(title)}">
          <span class="hm-card__pic"><img src="${pic}.webp" srcset="${pic}-sm.webp 640w, ${pic}.webp 1200w" sizes="(max-width: 700px) 92vw, ${wide(i) ? '48vw' : '31vw'}" alt="" width="1200" height="675" loading="lazy" decoding="async"><span class="hm-card__play">${icon('play')}</span><span class="hm-card__time">${clock(seconds)}</span></span>
          <span class="hm-card__place">${place}</span>
          <strong>${esc(title)}</strong>
          <span class="hm-card__line">${esc(line)}</span>
        </a>
      </li>`;
  };

export function handmadeFilms(r, { label: name, folder, films, lead, keys, work, note, title: [first, second] = ['Made by hand.', 'Before AI.'], id: section = 'handmade', look = '' }) {
  const card = filmCard(r, folder, i => i < 2 || (films.length === 7 && i > 4));
  return `<section class="hm is-dark${look}" id="${section}" aria-labelledby="hm-title">
  <div class="container">
    ${label(name)}
    <div class="hm__head">
      <h2 class="display" id="hm-title"><span>${first}</span> <em>${second}</em></h2>
      <p class="lead">${lead}</p>
    </div>
    <dl class="hm-track${keys.length === 4 ? ' hm-track--4' : ''}">${keys.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <p class="hm__gov">${work}</p>
    <ul class="hm-grid${films.length === 7 ? ' hm-grid--7' : ''}" data-stagger>
      ${films.map(card).join('\n      ')}
    </ul>${note ? `\n    <p class="hm__note">${note}</p>` : ''}
  </div>
</section>
${playerDialog()}`;
}
