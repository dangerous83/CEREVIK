import { readFileSync } from 'node:fs';
import { esc, icon, sectionHead } from './helpers.mjs';

// Public projects from Alvin's AI service page. Covers are stored locally.
export const AI_PROJECTS = JSON.parse(readFileSync(new URL('./ai-projects.json', import.meta.url), 'utf8'));

function projectCard(p, r) {
  return `<article class="ai-project${p.featured ? ' ai-project--featured' : ''}">
    <a class="ai-project__link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" data-ai-project data-player-type="${p.type}" data-title="${esc(p.title)}"${p.unavailable ? ' data-unavailable="true"' : ''} aria-label="${p.unavailable ? 'View' : 'Watch'} ${esc(p.title)}" aria-haspopup="dialog">
      <div class="ai-project__cover">
        <img src="${r}${p.thumbnail}" alt="${esc(p.title)} — video cover" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">
        ${p.unavailable ? '<span class="ai-project__badge">Video unavailable</span>' : ''}
        ${p.featured ? '<span class="ai-project__badge">Featured reel</span>' : ''}
        <span class="ai-project__play" aria-hidden="true">${icon(p.unavailable ? 'video' : 'play')}</span>
      </div>
      <div class="ai-project__caption"><h3>${esc(p.title)}</h3><span class="ai-project__action">${p.unavailable ? 'View project' : 'Watch film'} ${icon('arrowUpRight')}</span></div>
    </a>
  </article>`.replace(/^[ \t]+$/gm, '');
}

export function aiProjects(r) {
  return `<section class="section section--flush-top" id="ai-projects" aria-labelledby="ai-projects-title">
    <div class="container">
      ${sectionHead({ label: 'AI video projects', title: '<span id="ai-projects-title">Stories brought to life with AI.</span>', lead: 'Explore our AI films, brand stories and creative experiments. Choose a cover to watch the video.' })}
      ${AI_PROJECTS.filter(p => p.featured).map(p => projectCard(p, r)).join('')}
      <div class="ai-project-grid">${AI_PROJECTS.filter(p => !p.featured).map(p => projectCard(p, r)).join('\n')}</div>
    </div>
  </section>
  <dialog class="ai-player" data-ai-player aria-labelledby="ai-player-title">
    <div class="ai-player__header">
      <h2 id="ai-player-title" data-ai-player-title>AI video</h2>
      <button class="icon-btn" type="button" data-ai-player-close aria-label="Close video">${icon('close')}</button>
    </div>
    <div class="ai-player__media" data-ai-player-media></div>
    <div class="ai-player__footer">
      <p data-ai-player-status role="status">If the player cannot load, open the original video.</p>
      <a data-ai-player-original target="_blank" rel="noopener noreferrer">Open original video ${icon('arrowUpRight')}</a>
    </div>
  </dialog>`;
}
