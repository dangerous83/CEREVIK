import { readFileSync } from 'node:fs';
import { icon, esc } from './helpers.mjs';

// Public projects from Alvin's AI service page. Covers are stored locally.
// Set "unavailable": true on a film whose source link is broken, and it stays off the page.
export const AI_PROJECTS = JSON.parse(readFileSync(new URL('./ai-projects.json', import.meta.url), 'utf8'));

/** The window in which a film plays (assets/js/ai-projects.js). Films play here, on our own page: nothing in it leads to another tab. */
export const playerDialog = () => `<dialog class="ai-player" data-ai-player aria-labelledby="ai-player-title">
  <div class="ai-player__header">
    <h2 id="ai-player-title" data-ai-player-title>AI video</h2>
    <button class="icon-btn" type="button" data-ai-player-close aria-label="Close video">${icon('close')}</button>
  </div>
  <div class="ai-player__media" data-ai-player-media></div>
  <p class="ai-player__status" data-ai-player-status role="status"></p>
</dialog>`;
/** What a link needs to open that window. Its address stays on our page, so no press can lead away from it. shape "tall" is for 9:16 videos. */
export const watchAttrs = ({ id, type, url, title, poster, shape }) => `href="#watch-${id}" data-ai-project data-player-type="${type}" data-film-url="${esc(url)}" data-title="${esc(title)}"${poster ? ` data-poster="${poster}"` : ''}${shape ? ` data-film-shape="${shape}"` : ''} aria-haspopup="dialog"`;
