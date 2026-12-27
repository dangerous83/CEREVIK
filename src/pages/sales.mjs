import { icon } from '../helpers.mjs';
import { SITE } from '../site.mjs';
import { symbol } from './trends.mjs';

/* The page of the sales team (/sales): a door with a password of its own, and behind it the sales handbook and nothing else. It is the same
   handbook as in the panel, drawn by the same script (assets/js/admin-handbook.js). Its texts never stand here, because this file is
   public: the server hands them out after the sign-in (server/sales.mjs). The owner opens, changes and closes the door in the panel, in
   the box `salesEntry` on the page of the handbook. */
const line = d => `<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const HANDBOOK_PARTS = [['services', 'Services'], ['pro', 'Become a professional'], ['messages', 'Messages and emails'], ['downloads', 'Downloads']];
/** A blade of light that runs around a button without an end (assets/css/admin-handbook.css). */
export const saber = '<svg class="hb-saber" aria-hidden="true" focusable="false"><rect class="hb-saber__glow" width="100%" height="100%" pathLength="100"/><rect class="hb-saber__core" width="100%" height="100%" pathLength="100"/></svg>';
export const langButton = `<button class="hb-lang" type="button" data-hb-lang hidden>${saber}<img src="assets/img/flags/ph.svg" alt="" width="26" height="26"><i aria-hidden="true">EN</i><span>Basahin sa Tagalog</span></button>`;

const LINK = `${new URL(SITE.url).hostname}/sales`;
/** In the panel: the link for the team, its password, and how many are signed in (assets/js/admin-sales.js). */
export const salesEntry = `<section class="hb-entry" lang="en" data-entry data-link="${LINK}" aria-labelledby="hb-entry-title" hidden>
        <span class="hb-entry__sign" aria-hidden="true">${line('M9.5 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM3.8 19v-.8a4.7 4.7 0 0 1 4.7-4.7h2a4.7 4.7 0 0 1 4.7 4.7v.8M15.8 5.3a3 3 0 0 1 0 5.4M17.2 13.9a4.7 4.7 0 0 1 3 4.3v.8')}</span>
        <div class="hb-entry__text"><h2 id="hb-entry-title" data-entry-title></h2><p data-entry-state></p></div>
        <div class="hb-entry__acts" data-entry-acts hidden><button type="button" class="ops-button ops-button--main" data-entry-copy>${icon('copy')}<span>Copy link</span></button><a class="ops-button" href="sales.html" target="_blank" rel="noopener">${icon('eye')}<span>See their page</span></a><button type="button" class="ops-button" data-entry-more aria-expanded="false" aria-controls="hb-entry-form">Change password</button></div>
        <form class="hb-entry__form" id="hb-entry-form" data-entry-form hidden><label for="entry-password" data-entry-label></label><span><input id="entry-password" name="password" type="password" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" minlength="10" maxlength="200" required><button type="button" class="ops-button" data-entry-show aria-pressed="false">Show</button><button type="submit" class="ops-button ops-button--main">Save</button></span><p class="ops-small">At least 10 characters, and not the password of this panel. <span data-entry-out>A new password signs everybody out.</span></p><button type="button" class="ops-link" data-entry-close hidden>Close the entry</button></form>
        <p class="hb-entry__say" role="status" aria-live="polite" data-entry-say></p>
      </section>`;

// Our own work beside the door. The first six stand on a phone as well.
const WALL = ['branding', 'ai-video', 'motion', 'websites', 'graphic', 'photo', 'animation-2d', 'screens', 'editing', 'social', 'videography', 'animation-3d'];

export const sales = {
  path: 'sales.html', title: 'Sales handbook', description: 'Private page of the CEREVIK sales team.',
  nav: '', minimal: true, localFonts: true, noindex: true, bodyClass: 'page-admin page-sales is-dark', styles: ['admin.css', 'admin-pages.css', 'admin-handbook.css', 'sales.css'], scripts: ['admin-handbook.js', 'sales.js'],
  body() {
    return `
<div class="ops" data-sales data-state="checking">
  <section class="ops-gate" data-sales-gate>
    <a class="ops-gate__home" href="index.html"><img src="assets/brand/cerevik-logo-horizontal-dark.webp" alt="CEREVIK, back to the website" width="170" height="45"></a>
    <div class="ops-gate__card">
      <p class="ops-gate__check"><span></span>Checking your sign-in</p>
      <div class="ops-gate__form">
        <p class="ops-tag">${icon('lock')}For the CEREVIK sales team</p>
        <h1>Sales handbook</h1>
        <p class="ops-gate__lead">What we make, how you offer it, and what you write to a client. In English and Tagalog.</p>
        <form data-sales-login>
          <input type="text" name="username" value="CEREVIK sales team" autocomplete="username" tabindex="-1" hidden>
          <label for="sales-password">Team password</label>
          <span class="ops-gate__field">${icon('fingerprint')}<input id="sales-password" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required maxlength="200"><button type="button" data-sales-show aria-pressed="false" aria-label="Show password">${icon('eye')}</button></span>
          <button class="ops-gate__go" type="submit"><span>Open the handbook</span>${icon('arrowRight')}</button>
          <p class="ops-gate__message" role="status" aria-live="polite" data-sales-message></p>
        </form>
        <ul class="ops-gate__facts"><li>${icon('clock')}You stay signed in for 30 days</li><li>${icon('shield')}On a shared computer, sign out when you finish</li></ul>
      </div>
    </div>
    <ul class="sl-wall" aria-hidden="true">${WALL.map(name => `<li><img src="assets/img/handbook/${name}.webp" alt="" width="1280" height="800" decoding="async"></li>`).join('')}</ul>
  </section>

  <div class="ops-room" data-sales-room hidden>
    <div class="cr-main" data-sheet="handbook" data-home="#" data-api="/api/sales/handbook" data-parts="${HANDBOOK_PARTS.map(([k]) => k).join(' ')}">
      <header class="cr-top">
        <a class="cr-brand" href="#">${symbol}<span><b>CEREVIK</b><i data-hb-text="name">Sales handbook</i></span></a>
        <div class="cr-top__side">
          ${langButton}
          <a class="ops-button sl-out" href="admin.html#handbook" lang="en" data-sales-owner hidden>${line('M19 12H5M11 6l-6 6 6 6')}<span>Back to your panel</span></a>
          <button class="ops-button sl-out" type="button" data-sales-out>${line('M14 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H14M10 12h10M17 8.5l3.5 3.5-3.5 3.5')}<span data-hb-text="out">Sign out</span></button>
        </div>
      </header>
      <nav class="cr-parts" aria-label="Sales handbook">${HANDBOOK_PARTS.map(([k, t]) => `<a href="#/${k}" data-part="${k}">${t}</a>`).join('')}</nav>
      <h1 class="sr-only" tabindex="-1" data-hb-text="name">Sales handbook</h1>
      <p class="cr-lead"></p>
      <div class="hb" data-hb><p class="cr-wait"><span></span>Opening your handbook</p></div>
      <p class="sr-only" role="status" aria-live="polite" data-hb-say></p>
      <footer class="cr-foot"><span data-hb-text="forTeam">For our team only</span><a href="index.html" target="_blank" rel="noopener" data-hb-text="website">Open the website</a></footer>
    </div>
  </div>
  <noscript><p class="ops-error">This page needs JavaScript.</p></noscript>
</div>`;
  }
};
