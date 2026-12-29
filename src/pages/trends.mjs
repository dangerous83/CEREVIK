import { icon, PETALS } from '../helpers.mjs';
import { SITE, TEAM } from '../site.mjs';

/* The page of the team: what people post about on social networks now, and a form to report a trend to Alvin. No news and no events.
   The same block stands in the panel (/admin), where the owner reads the reports and sets the password of the team. */
export const symbol = `<svg class="ops-symbol" viewBox="-222 -172 304 334" aria-hidden="true" focusable="false">${PETALS.map(d => `<path d="${d}"/>`).join('')}</svg>`;
const names = TEAM.map(m => m.name.split(' ')[0]).filter(name => name !== 'Alvin');
/* These networks give every website their list of trends. The numbers mean something else on each, so each keeps its own ranking. */
const NETWORKS = [['bluesky', 'Bluesky', 'https://bsky.app/', 'Posts since the trend began'], ['mastodon', 'Mastodon', 'https://mastodon.social/explore/tags', 'Posts of today and yesterday']];
/* These show their trends on their own website only. We link there and never copy them. */
const LOOK = [['TikTok', 'Hashtags. Choose your country there', 'https://ads.tiktok.com/business/creativecenter/inspiration/popular/hashtag/pc/en'], ['YouTube', 'Charts of the week, by country', 'https://charts.youtube.com/'], ['Pinterest', 'What people look for there', 'https://trends.pinterest.com/']];
const reportForm = `<form class="ops-post__write ops-trend__form" data-trend-form novalidate>
            <h3>Report a trend</h3><p class="ops-small">Seen something our clients should do next? Send it to Alvin.</p>
            <label for="trend-name">Your name</label><select id="trend-name" name="name" required><option value="">Choose your name</option>${names.map(n => `<option>${n}</option>`).join('')}</select>
            <label for="trend-title">What is the trend?</label><input id="trend-title" name="title" maxlength="140" required autocomplete="off" placeholder="Example: slow zoom reels with one sentence">
            <label for="trend-link">Link</label><input id="trend-link" name="link" type="url" inputmode="url" maxlength="600" autocomplete="off" placeholder="Paste the post or the video">
            <label for="trend-note">Why it matters for us</label><textarea id="trend-note" name="note" rows="4" maxlength="1000" placeholder="Which client could use it, and how?"></textarea>
            <div class="ops-post__go"><button type="submit" class="ops-button ops-button--main">Send to Alvin</button></div>
            <p class="ops-notify__say" role="status" aria-live="polite" data-trend-say></p>
          </form>`;
const teamAccess = `<section class="ops-trend__access"><h3>${icon('lock')}<span>Page for your team</span></h3>
            <p data-trend-access></p>
            <p class="ops-trend__address"><a class="ops-link" href="trends.html" target="_blank" rel="noopener">${new URL(SITE.url).hostname}/trends${icon('arrowUpRight')}</a><button type="button" class="ops-link" data-trend-copy>Copy</button></p>
            <form class="ops-notify__key" data-trend-lock><label for="trend-password" data-trend-lock-label>Choose a password for your team</label><span><input id="trend-password" type="password" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" minlength="10" maxlength="200" required><button type="button" class="ops-button" data-trend-show aria-pressed="false">Show</button><button type="submit" class="ops-button ops-button--main">Save</button></span></form>
            <p class="ops-small">At least 10 characters, and not the password of this panel. A new password signs everybody out.</p>
            <button type="button" class="ops-link" data-trend-close hidden>Close the page for the team</button>
            <p class="ops-notify__say" role="status" aria-live="polite" data-trend-say></p></section>`;

/** `owner`: true in the panel, false on the page of the team. */
export const trendsBlock = owner => `<div class="ops-trend" data-trends="${owner ? 'owner' : 'team'}">
        <section class="ops-trend__now"><div class="ops-trend__top"><div><h3>Trending now</h3><p class="ops-small">What people post about on social networks. News, politics, sport and events are left out.</p></div><div class="ops-chips" role="group" aria-label="Choose a subject" data-trend-kinds hidden></div></div>
          <div class="ops-trend__nets">${NETWORKS.map(([id, name, home, note]) => `<section data-trend-net="${id}"><h4><a href="${home}" target="_blank" rel="noopener noreferrer">${name}</a><span>${note}</span></h4><ol class="ops-trend__rows" aria-label="Trends on ${name}"></ol></section>`).join('')}</div>
          <p class="ops-trend__more"><button type="button" class="ops-link" data-trend-all hidden>Show more</button></p>
          <p class="ops-small ops-trend__credit" data-trend-checked></p>
          <section class="ops-trend__look"><h3>More networks</h3><p class="ops-small">TikTok, YouTube and Pinterest show their trends on their own website only.</p><ul>${LOOK.map(([name, note, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer"><span><b>${name}</b>${note}</span>${icon('arrowUpRight')}</a></li>`).join('')}</ul></section></section>
        <div class="ops-trend__side">${owner ? '' : reportForm}
          <section class="ops-trend__reports"><h3>${owner ? 'From your team' : 'What the team reported'}</h3><ol data-trend-reports></ol></section>
          ${owner ? teamAccess : ''}</div>
      </div>`;

export const trends = {
  path: 'trends.html', title: 'Trends', description: 'Private page of the CEREVIK team.',
  nav: '', minimal: true, localFonts: true, noindex: true, bodyClass: 'page-admin page-trends is-dark', styles: ['admin.css', 'trends.css'], scripts: ['trends.js'],
  body() {
    return `
<div class="ops" data-trend-page data-state="checking">
  <section class="ops-gate" data-trend-gate>
    <a class="ops-gate__home" href="index.html"><img src="assets/brand/cerevik-logo-horizontal-dark.webp" alt="CEREVIK, back to the website" width="170" height="45"></a>
    <div class="ops-gate__card">
      <p class="ops-gate__check"><span></span>Checking your sign-in</p>
      <div class="ops-gate__form">
        <p class="ops-tag">${icon('lock')}For the CEREVIK team</p>
        <h1>Trends</h1>
        <p class="ops-gate__lead">What people post about on social media now. Tell Alvin what you spot.</p>
        <form data-trend-login>
          <label for="team-password">Team password</label>
          <span class="ops-gate__field">${icon('fingerprint')}<input id="team-password" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required maxlength="200"></span>
          <button class="ops-gate__go" type="submit"><span>Open Trends</span>${icon('arrowRight')}</button>
          <p class="ops-gate__message" role="status" aria-live="polite" data-trend-message></p>
        </form>
      </div>
    </div>
  </section>
  <div class="ops-room" data-trend-room hidden>
    <header class="ops-bar"><a class="ops-bar__brand" href="index.html" aria-label="CEREVIK, back to the website">${symbol}<span><b>CEREVIK</b><i>Team trends</i></span></a><div class="ops-bar__side"><button class="ops-button" type="button" data-trend-out>Sign out</button></div></header>
    <h1 class="sr-only">Trends</h1>
    <section class="ops-panel">${trendsBlock(false)}</section>
  </div>
</div>`;
  }
};
