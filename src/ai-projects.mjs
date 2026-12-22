import { readFileSync } from 'node:fs';

// Public projects from Alvin's AI service page. Covers are stored locally.
// Set "unavailable": true on a film whose source link is broken, and it stays off the page.
export const AI_PROJECTS = JSON.parse(readFileSync(new URL('./ai-projects.json', import.meta.url), 'utf8'));
