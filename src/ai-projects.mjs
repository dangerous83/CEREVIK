import { readFileSync } from 'node:fs';
import { icon } from './helpers.mjs';

// Public projects from Alvin's AI service page. Covers are stored locally.
// Set "unavailable": true on a film whose source link is broken, and it stays off the page.
export const AI_PROJECTS = JSON.parse(readFileSync(new URL('./ai-projects.json', import.meta.url), 'utf8'));

/** The window in which a film plays (assets/js/ai-projects.js). */
export const playerDialog = () => `<dialog class="ai-player" data-ai-player aria-labelledby="ai-player-title">
  <div class="ai-player__header">
    <h2 id="ai-player-title" data-ai-player-title>AI video</h2>
    <button class="icon-btn" type="button" data-ai-player-close aria-label="Close video">${icon('close')}</button>
  </div>
  <div class="ai-player__media" data-ai-player-media></div>
  <div class="ai-player__footer">
    <p data-ai-player-status role="status">If the player cannot load, open the original video.</p>
    <a data-ai-player-original href="https://www.alvinjampazar.com/" target="_blank" rel="noopener noreferrer">Open original video ${icon('arrowUpRight')}</a>
  </div>
</dialog>`;
