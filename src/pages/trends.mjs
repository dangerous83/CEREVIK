import { icon, PETALS } from '../helpers.mjs';
import { SITE, TEAM } from '../site.mjs';

/* The page of the team: posts that take off in AI film, ads and design, and a form to report a trend to Alvin.
   The same block stands in the panel (/admin), where the owner reads the reports and sets the password of the team. */
const symbol = `<svg class="ops-symbol" viewBox="-222 -172 304 334" aria-hidden="true" focusable="false">${PETALS.map(d => `<path d="${d}"/>`).join('')}</svg>`;
const names = TEAM.map(m => m.name.split(' ')[0]).filter(name => name !== 'Alvin');
const TOPICS = [['film', 'AI film'], ['funny', 'Funny ads'], ['ads', 'AI advertising'], ['higgsfield', 'Higgsfield'], ['seedance', 'Seedance'], ['design', 'Graphic design'], ['all', 'All']];
const PLACES = [['all', 'All apps'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube']];
const SORTS = [['rising', 'Rising fastest'], ['views', 'Most viewed'], ['new', 'Newest']];
const chips = (name, label, rows, on) => `<div class="ops-chips" role="group" aria-label="${label}">${rows.map(([k, t]) => `<button type="button" data-trend-${name}="${k}" aria-pressed="${k === on}">${t}</button>`).join('')}</div>`;
const reportForm = `<form class="ops-post__write ops-trend__form" data-trend-form novalidate>
            <h3>Report a trend</h3><p class="ops-small">Seen something our clients should do next? Send it to Alvin.</p>
            <label for="trend-name">Your name</label><select id="trend-name" name="name" required><option value="">Choose your name</option>${names.map(n => `<option>${n}</option>`).join('')}</select>
            <label for="trend-title">What is the trend?</label><input id="trend-title" name="title" maxlength="140" required autocomplete="off" placeholder="Example: slow zoom reels with one sentence">
            <label for="trend-link">Link</label><input id="trend-link" name="link" type="url" inputmode="url" maxlength="600" autocomplete="off" placeholder="Paste the post, video or article">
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

const wallet = `<section class="ops-trend__access"><h3>${icon('search')}<span>Search on Instagram, TikTok and YouTube</span></h3>
            <p data-trend-wallet></p>
            <form class="ops-notify__key" data-trend-key><label for="trend-key">Composio key (only once)</label><span><input id="trend-key" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="ck_…" maxlength="310" required><button type="submit" class="ops-button ops-button--main">Save</button></span></form>
            <p class="ops-small">The searches are paid from your Composio wallet, about 1 US dollar a month, never more than 5.</p>
            <button type="button" class="ops-link" data-trend-stop hidden>Stop the searches</button>
            <p class="ops-notify__say" role="status" aria-live="polite" data-trend-key-say></p></section>`;
/** `owner`: true in the panel, false on the page of the team. */
export const trendsBlock = owner => `<div class="ops-trend" data-trends="${owner ? 'owner' : 'team'}">
        <section class="ops-trend__now"><div class="ops-trend__top"><div><h3>Taking off on social media</h3><p class="ops-small">Posts of the last 60 days in your field. Press one to watch it.</p></div>${chips('topic', 'Choose a subject', TOPICS, 'film')}</div>
          <div class="ops-trend__tools">${chips('place', 'Choose an app', PLACES, 'all')}${chips('sort', 'Order', SORTS, 'rising')}</div>
          <div class="ops-trend__talk" data-trend-talk hidden><span>Hashtags that work here, press to copy</span><div class="ops-chips"></div></div>
          <ol class="ops-trend__cards" data-trend-posts aria-label="Trending posts"></ol>
          <p class="ops-trend__more"><button type="button" class="ops-link" data-trend-all hidden>Show more</button></p>
          <p class="ops-small ops-trend__credit"><span data-trend-checked></span> Each search runs twice a day. The posts belong to their makers: take the idea, not the video.</p></section>
        <div class="ops-trend__side">${owner ? '' : reportForm}
          <section class="ops-trend__reports"><h3>${owner ? 'From your team' : 'What the team reported'}</h3><ol data-trend-reports></ol></section>
          ${owner ? wallet + teamAccess : ''}</div>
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
        <p class="ops-gate__lead">What takes off on social media in AI film, ads and design. Tell Alvin what you spot.</p>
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
