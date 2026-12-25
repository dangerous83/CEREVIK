import { icon, PETALS } from '../helpers.mjs';
import { MARKETS, SITE } from '../site.mjs';
import { CONTACT } from '../../server/words.mjs';
import { trendsBlock } from './trends.mjs';

const SHORT = { AE: 'UAE', US: 'USA' };
const markets = MARKETS.map(m => ({ code: m.code, name: m.name, short: SHORT[m.code] || m.name, city: m.city, zone: m.zone }));
const symbol = `<svg class="ops-symbol" viewBox="-222 -172 304 334" aria-hidden="true" focusable="false">${PETALS.map(d => `<path d="${d}"/>`).join('')}</svg>`;

// The contact lines under every post must be the ones of the website.
for (const part of [SITE.email, ...SITE.phones.map(p => p.number), SITE.url.replace('https://', '')]) if (!CONTACT.includes(part)) throw new Error(`server/words.mjs: CONTACT lacks ${part}`);

/** A titled block of the control room. */
const panel = ({ id = '', cls = '', title, note = '', tools = '', body }) => `<section class="ops-panel${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''} aria-labelledby="${id || cls}-title">
      <header class="ops-panel__head"><h2 id="${id || cls}-title">${title}</h2>${note ? `<p class="ops-panel__note">${note}</p>` : ''}${tools ? `<div class="ops-panel__tools">${tools}</div>` : ''}</header>
      ${body}
    </section>`;

/* The bell of the panel. */
const BELL = '<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 2H4.2zM10 21h4"/></svg>';

export const admin = {
  path: 'admin.html', title: 'Admin', description: 'Private CEREVIK analytics dashboard.',
  nav: '', minimal: true, localFonts: true, noindex: true, bodyClass: 'page-admin is-dark', styles: ['admin.css', 'admin-campaigns.css', 'admin-centre.css', 'trends.css'], scripts: ['admin-map.js', 'admin-globe.js', 'admin-signals.js', 'admin.js', 'admin-alerts.js', 'admin-social.js', 'admin-centre.js', 'admin-campaigns.js', 'trends.js'], manifest: 'admin.webmanifest',
  // Filled by tools/build.mjs with every page of the website, so the panel can name them and notice the ones nobody opens.
  catalogue: [],
  body() {
    return `
<div class="ops" data-ops data-state="checking">
  <script type="application/json" data-admin-catalogue>${JSON.stringify(this.catalogue).replace(/</g, '\\u003c')}</script>
  <script type="application/json" data-admin-markets>${JSON.stringify(markets)}</script>

  <section class="ops-gate" data-admin-login>
    <div class="ops-gate__world" data-gate-world aria-hidden="true"></div>
    <a class="ops-gate__home" href="index.html"><img src="assets/brand/cerevik-logo-horizontal-dark.webp" alt="CEREVIK, back to the website" width="170" height="45"></a>
    <div class="ops-gate__card">
      <p class="ops-gate__check" data-gate-check><span></span>Checking your session</p>
      <div class="ops-gate__form">
        <p class="ops-tag">${icon('lock')}Private access</p>
        <h1>Audience command&nbsp;centre</h1>
        <p class="ops-gate__lead">See who is on your website, which pages work, and which ones need you.</p>
        <form data-admin-form>
          <label for="admin-password">Password</label>
          <span class="ops-gate__field">${icon('fingerprint')}<input id="admin-password" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required maxlength="256"><button type="button" data-password-show aria-pressed="false" aria-label="Show password">${icon('eye')}</button></span>
          <button class="ops-gate__go" type="submit"><span>Open the panel</span>${icon('arrowRight')}</button>
          <p class="ops-gate__message" role="status" aria-live="polite" data-admin-message></p>
        </form>
        <ul class="ops-gate__facts"><li>${icon('shield')}Encrypted sign-in</li><li>${icon('clock')}Signs out after 8 hours</li><li>${icon('eye')}Every try is logged</li></ul>
      </div>
    </div>
  </section>

  <div class="ops-room" data-admin-dashboard hidden>
    <header class="ops-bar">
      <a class="ops-bar__brand" href="index.html" aria-label="CEREVIK, back to the website">${symbol}<span><b>CEREVIK</b><i>Audience command</i></span></a>
      <nav class="ops-bar__nav" aria-label="Panel sections">${[['overview', 'Overview'], ['signals', 'Signals'], ['campaigns', 'Ads'], ['instagram', 'Posts'], ['trends', 'Trends'], ['alerts', 'Alerts'], ['audience', 'Audience'], ['pages', 'Pages'], ['activity', 'Activity'], ['inbox', 'Inbox'], ['access', 'Access']].map(([id, name]) => `<a href="#${id}">${name}${id === 'inbox' ? '<b data-inbox-badge hidden></b>' : id === 'trends' ? '<b data-trends-badge hidden></b>' : ''}</a>`).join('')}</nav>
      <div class="ops-bar__side">
        <div class="ops-seg" role="group" aria-label="Period">${[7, 30, 90].map(d => `<button type="button" data-days="${d}" aria-pressed="${d === 30}" aria-label="Last ${d} days">${d}<span> days</span></button>`).join('')}</div>
        <p class="ops-clock"><span class="ops-live" data-live aria-hidden="true"></span><time data-clock>--:--:--</time><i>Philippines</i></p>
        <button class="ops-icon" type="button" data-refresh aria-label="Refresh now">${icon('scan')}</button>
        <button class="ops-icon ops-bell" type="button" data-bell aria-haspopup="dialog" aria-expanded="false" aria-controls="ops-alerts" aria-label="Notifications"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 2H4.2zM10 21h4"/></svg><b data-bell-count hidden></b></button>
        <button class="ops-icon" type="button" data-admin-logout aria-label="Sign out"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H14M10 12h10M17 8.5l3.5 3.5-3.5 3.5"/></svg></button>
      </div>
    </header>
    <p class="ops-error" role="alert" data-admin-error hidden></p>
    <p class="ops-call" data-notify-call hidden>${BELL}<span><b>Alerts are off on this device.</b> Switch them on and your phone or computer tells you when somebody writes to you.</span><a class="ops-button ops-button--main" href="#alerts">Switch on alerts</a></p>

    <section class="ops-hero" id="overview" aria-label="Overview">
      <div class="ops-hero__world" data-room-world>
        <canvas data-globe role="img" aria-label="Globe with the countries your visitors came from. The same numbers are in the list of countries."></canvas>
        <p class="ops-tip" data-globe-tip hidden></p>
        <div class="ops-seg ops-hero__switch" role="group" aria-label="World view"><button type="button" data-world="globe" aria-pressed="true">Globe</button><button type="button" data-world="map" aria-pressed="false">Map</button></div>
      </div>
      <div class="ops-hero__figures">
        <h1 class="sr-only">Audience command centre</h1>
        <div class="ops-today">
          <p class="ops-label">Audience today</p>
          <p class="ops-today__number"><strong data-today>0</strong><span data-today-unit>people</span></p>
          <p class="ops-delta" data-today-delta></p>
          <p class="ops-small" data-today-split></p>
          <div class="ops-spark" data-today-spark aria-hidden="true"></div>
        </div>
        <div class="ops-pair">
          <div class="ops-now"><p class="ops-label"><span class="ops-live" aria-hidden="true"></span>On the site now</p><strong data-now>0</strong><p class="ops-small" data-now-note>Nobody right now</p></div>
          <div><p class="ops-label">Total audience</p><strong data-total>0</strong><p class="ops-small" data-total-note></p><p class="ops-small" data-different-note></p><p class="ops-small" data-skipped-note></p></div>
        </div>
      </div>
      <aside class="ops-countries" aria-label="Countries">
        <div class="ops-countries__head"><h2 class="ops-label">Target countries</h2><span class="ops-small" data-period-note></span></div>
        <ul class="ops-markets" data-markets></ul>
        <h2 class="ops-label ops-countries__more">All countries</h2>
        <ol class="ops-bars" data-list="countries"></ol>
      </aside>
    </section>

    <section class="ops-signals" id="signals" aria-labelledby="signals-title">
      <header class="ops-panel__head"><h2 id="signals-title">Signals</h2><p class="ops-panel__note" data-signals-note></p></header>
      <div class="ops-signals__grid">
        <div class="ops-signals__col" data-tone="strong"><h3>${icon('arrowUp')}Strong</h3><ul data-signals="strong"></ul></div>
        <div class="ops-signals__col" data-tone="weak"><h3><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>Needs work</h3><ul data-signals="weak"></ul></div>
        <div class="ops-signals__col" data-tone="news"><h3>${icon('bolt')}Good to know</h3><ul data-signals="news"></ul></div>
      </div>
    </section>

    ${panel({ id: 'campaigns', cls: 'camp', title: 'Ads', note: 'Google, YouTube, Instagram, Facebook, LinkedIn, TikTok and email, for Cerevik only', body: `<div data-camp data-view="list">
        <div hidden data-camp-symbol>${symbol}</div><div hidden>${['search', 'play', 'image', 'eye', 'plus', 'copy', 'megaphone', 'grid', 'bolt', 'mail', 'globe', 'users', 'heart', 'message', 'youtube', 'instagram', 'facebook', 'linkedin', 'tiktok', 'arrowUpRight', 'arrowRight', 'arrowDown', 'sparkles', 'close', 'layers', 'check'].map(name => `<span data-i="${name}">${icon(name)}</span>`).join('')}</div>
        <div data-camp-room><p class="ops-empty">Opening your ads</p></div>
      </div>` })}

    ${panel({ id: 'instagram', cls: 'ops-post', title: 'Post planner', note: 'Write it, tick where it goes, choose the day, and it goes out by itself', tools: '<span class="ops-post__account" data-post-account>Checking</span>', body: `<div data-post data-contact="${CONTACT.replace(/\n/g, '&#10;')}">
        <div class="ops-post__link" data-post-link hidden><div><h3 data-post-link-title>Buffer is not connected yet</h3><p>You can already write, plan and save drafts. Posts go out through your Buffer account, on the minute, once its key is in.</p></div>
          <div><form class="ops-notify__key" data-post-key><label for="ops-post-key">Buffer key (only once)</label><span><input id="ops-post-key" type="password" autocomplete="off" spellcheck="false" maxlength="500" required><button type="submit" class="ops-button">Save</button></span><a class="ops-link" href="https://publish.buffer.com/settings/api" target="_blank" rel="noopener noreferrer">Get the key in Buffer${icon('arrowUpRight')}</a></form>
            <p class="ops-notify__say" role="status" aria-live="polite" data-post-link-say></p></div></div>
        <div class="ops-post__grid">
          <form class="ops-post__write" data-post-form>
            <div class="ops-post__row"><h3 data-post-mode>New post</h3><button type="button" class="ops-link" data-post-new hidden>Start empty</button></div>
            <div class="ops-post__drop" data-post-drop><ul data-post-media></ul><label><input type="file" data-post-files accept="image/*,video/mp4,video/quicktime" multiple>${icon('plus')}<span><b>Add pictures or a video</b><i>Up to 10 files. Videos up to 95 MB.</i></span></label></div>
            <div class="ops-post__where" data-post-where hidden><h4>Where it goes</h4><ul></ul></div>
            <div class="ops-post__cut" data-post-cut hidden><div class="ops-post__shapes" role="group" aria-label="Shape of the pictures" data-post-shapes></div>
              <div class="ops-post__zoom" data-post-zoom hidden><label for="ops-post-zoom">Closer</label><input id="ops-post-zoom" name="zoom" type="range" min="1" max="3" step="0.02" value="1"><label class="ops-post__check"><input type="checkbox" name="fit"><span>Show the whole picture</span></label></div><p data-post-film></p></div>
            <ul class="ops-post__notes" data-post-notes aria-live="polite"></ul>
            <div class="ops-post__ai" data-post-think><label for="ops-post-topic">What is this post about?</label><textarea id="ops-post-topic" name="topic" rows="2" maxlength="600" placeholder="Add a picture or a video. The AI looks at all of it and says here what the post is for. You can correct it in one line."></textarea>
              <div class="ops-post__types ops-post__lang" role="group" aria-label="Language of the words"><button type="button" data-post-lang="en">English</button><button type="button" data-post-lang="tl">Taglish</button><button type="button" data-post-lang="ar">Arabic</button></div>
              <p><button type="button" class="ops-button" data-post-suggest>${icon('sparkles')}Suggest the words</button><small data-post-left></small></p>
              <p class="ops-post__state" role="status" aria-live="polite" data-post-state hidden></p><p class="ops-notify__say" role="status" aria-live="polite" data-post-ai-say></p><button type="button" class="ops-link" data-post-undo hidden>Undo</button>
              <div class="ops-post__sure" data-post-offer hidden><b></b><button type="button" class="ops-button" data-post-offer-yes>Replace it</button><button type="button" class="ops-button" data-post-offer-no>Keep mine</button></div></div>
            ${[['hook', 'hook', 'Hook title', '<input id="ops-post-hook" name="hook" maxlength="300" placeholder="The first line that makes people stop">'], ['body', 'body', 'Description', '<textarea id="ops-post-body" name="body" rows="4" maxlength="4500"></textarea>'], ['cta', 'cta', 'Call to action', '<input id="ops-post-cta" name="cta" maxlength="400" placeholder="What should people do next?">'], ['tags', 'tags', 'Hashtags', '<input id="ops-post-tags" name="tags" maxlength="600" placeholder="#cerevik">']].map(([id, key, name, control]) => `<div class="ops-post__field"><label for="ops-post-${id}">${name}</label><button type="button" class="ops-link" data-post-again="${key}" aria-label="Another idea for: ${name}">Try another</button></div>${control}${key === 'cta' ? `<label class="ops-post__check ops-post__contact"><input type="checkbox" name="contact" checked><span>Add our contacts under every post<small>${CONTACT.split('\n').map(line => line.replace(/^\P{L}+/u, '')).join('<br>')}</small></span></label>` : ''}`).join('\n            ')}
            <p class="ops-post__count" data-post-count></p>
            <div class="ops-post__time"><span><label for="ops-post-day">Day</label><input id="ops-post-day" name="day" type="date" required></span><span><label for="ops-post-time">Time</label><input id="ops-post-time" name="time" type="time" required></span><p data-post-when></p></div>
            <label class="ops-post__check" data-post-ai><input type="checkbox" name="ai"><span>Tell Instagram that this was made with AI</span></label>
            <div class="ops-post__go"><button type="button" class="ops-button ops-button--main" data-post-as="schedule">${icon('clock')}Schedule</button><button type="button" class="ops-button" data-post-as="draft">Save draft</button><button type="button" class="ops-button" data-post-as="now">Post now</button></div>
            <div class="ops-post__sure" data-post-sure hidden><b></b><button type="button" class="ops-button ops-button--main" data-post-as="now">Yes, post now</button><button type="button" class="ops-button" data-post-sure-no>Not yet</button></div>
            <p class="ops-notify__say" role="status" aria-live="polite" data-post-say="form"></p>
          </form>
          <figure class="ops-post__look" aria-label="How the post will look"><figcaption class="ops-label">How it will look</figcaption><div class="ops-post__tabs" role="group" aria-label="Look at it on" data-post-tabs hidden></div><div class="ops-post__phone"><p>${symbol}<b data-post-name></b></p><div class="ops-post__stage" data-post-stage></div><div class="ops-post__dots" data-post-dots hidden></div><div class="ops-post__caption" data-post-caption></div></div></figure>
          <div class="ops-post__plan"><div class="ops-post__row"><h3 data-post-month></h3><span class="ops-daypick"><button type="button" class="ops-icon ops-icon--sm" data-post-step="-1" aria-label="Month before"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></button><button type="button" class="ops-icon ops-icon--sm" data-post-step="1" aria-label="Month after"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button></span></div>
            <p class="ops-post__week" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></p><ol class="ops-post__days" data-post-days></ol>
            <h3 class="ops-post__next">Your posts</h3><p class="ops-notify__say" role="status" aria-live="polite" data-post-say="list"></p><ol class="ops-post__list" data-post-list></ol></div>
        </div>
        <p class="ops-post__owner" data-post-owner hidden></p>
        <button type="button" class="ops-link" data-post-off hidden>Disconnect Buffer</button>
      </div>` })}

    ${panel({ id: 'trends', cls: 'ops-trends', title: 'Trends', note: 'What people search for now, news for your work, and what your team reports', body: trendsBlock(true) })}

    ${panel({ id: 'alerts', cls: 'ops-notify', title: 'Alerts', note: 'What reaches you without opening this panel', tools: '<button type="button" class="ops-button" data-notify-test>Send me a test</button>', body: `<div class="ops-notify__grid" data-notify>
        <section class="ops-notify__device"><h3>${BELL}<span data-notify-state>Checking this device</span></h3><p data-notify-note></p><button type="button" class="ops-button ops-button--main" data-notify-on hidden>Switch on alerts</button><ul class="ops-notify__devices" data-notify-devices></ul></section>
        <section><h3>${icon('clock')}<span>Report about your visitors</span></h3><div class="ops-seg" role="group" aria-label="Report"><button type="button" data-notify-report="daily" aria-pressed="false">Every morning</button><button type="button" data-notify-report="weekly" aria-pressed="false">Every Monday</button><button type="button" data-notify-report="off" aria-pressed="false">Off</button></div><p>Comes shortly after 8:00, Philippine time: how many people, from where, what they opened, and what to fix first.</p>
          <h3>${icon('mail')}<span>Email</span></h3><p data-notify-mail></p><form class="ops-notify__key" data-notify-key hidden><label for="ops-mail-key">Resend key</label><span><input id="ops-mail-key" type="password" autocomplete="off" spellcheck="false" placeholder="re_…" maxlength="130" required><button type="submit" class="ops-button">Connect</button></span><a class="ops-link" href="https://resend.com/api-keys" target="_blank" rel="noopener noreferrer">Get the key at resend.com${icon('arrowUpRight')}</a></form><button type="button" class="ops-link" data-notify-unlink hidden>Disconnect Resend</button></section>
        <section class="ops-notify__sent"><h3>${icon('bolt')}<span>Sent lately</span></h3><ol data-notify-log></ol></section>
        <p class="ops-notify__say" role="status" aria-live="polite" data-notify-say></p>
      </div>` })}

    ${panel({ id: 'audience', cls: 'ops-places', title: 'Audience by country', note: '<span data-places-period></span>', body: `<p class="ops-places__early" data-places-early hidden></p>
      <dl class="ops-facts" data-places-facts></dl>
      <div class="ops-places__table" role="table" aria-label="Visitors and leads by country">
        <div class="ops-places__head" role="row">${['Country', 'Visitors', 'Went to contact you', 'Leads', 'Looked at most after Home'].map(t => `<span role="columnheader">${t}</span>`).join('')}</div>
        <div data-places role="rowgroup"></div>
      </div>
      <button type="button" class="ops-link" data-places-all hidden></button>
      <p class="ops-places__none" data-places-none></p><p class="ops-note" data-places-note></p>` })}

    <div class="ops-row ops-row--audience" id="days">
      ${panel({ cls: 'ops-days', title: 'Audience by day', note: '<span data-days-note></span>', tools: '<button type="button" class="ops-link" data-table="days" aria-expanded="false">Show as table</button>', body: `<p class="ops-sum"><strong data-period-total>0</strong> <span data-period-sum></span></p><div class="ops-return" data-return hidden><dl class="ops-facts" data-return-facts></dl><p class="ops-note" data-return-note></p></div><div class="ops-chart" data-chart="days" tabindex="0" role="group" aria-label="Audience by day. Use the left and right arrow keys to choose a day."></div><div class="ops-table-wrap" data-table-for="days" hidden></div>
        <div class="ops-hours"><div class="ops-hours__head"><p class="ops-label">When people visit</p><p data-hours-note></p></div><div class="ops-heat" data-heat role="img"></div></div>` })}
      ${panel({ cls: 'ops-day', title: '<span data-day-title>Today</span>', tools: `<div class="ops-daypick"><button type="button" class="ops-icon ops-icon--sm" data-day-step="-1" aria-label="Day before"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></button><label class="sr-only" for="ops-date">Choose a day</label><input id="ops-date" type="date" data-day-input><button type="button" class="ops-icon ops-icon--sm" data-day-step="1" aria-label="Day after"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button></div>`, body: `<div class="ops-day__body" data-day aria-live="polite">
        <div class="ops-day__top"><p class="ops-day__number"><strong data-day-audience>0</strong><span data-day-unit>people</span></p><p class="ops-delta" data-day-delta></p></div>
        <dl class="ops-facts" data-day-facts></dl>
        <div class="ops-day__hours"><p class="ops-label">Hour by hour</p><p class="ops-legend"><span class="is-day" data-day-key>This day</span><span class="is-before">The day before</span></p><button type="button" class="ops-link" data-table="hours" aria-expanded="false">Show as table</button></div>
        <div class="ops-chart ops-chart--hours" data-chart="hours"></div><div class="ops-table-wrap" data-table-for="hours" hidden></div>
        <div class="ops-day__lists"><div><p class="ops-label">Most opened that day</p><ol class="ops-bars" data-day-pages></ol></div><div><p class="ops-label">Where they came from</p><ol class="ops-bars" data-day-countries></ol></div></div>
      </div>` })}
    </div>

    ${panel({ id: 'pages', title: 'Page strength', note: '<span data-pages-note></span>', tools: `<div class="ops-chips" role="group" aria-label="Show pages">${[['all', 'All'], ['strong', 'Strong'], ['weak', 'Needs work'], ['quiet', 'Almost unseen'], ['unseen', 'No visitors']].map(([k, t]) => `<button type="button" data-filter="${k}" aria-pressed="${k === 'all'}">${t}<b data-filter-count="${k}"></b></button>`).join('')}</div>`, body: `<div class="ops-pages" role="table" aria-label="Pages of the website">
        <div class="ops-pages__head" role="row">${[['audience', 'Page'], ['status', 'State'], ['audience', 'People'], ['time', 'Time on page'], ['depth', 'How far down'], ['leave', 'Left here'], ['change', 'Change']].map(([k, t], i) => `<span role="columnheader">${i > 1 ? `<button type="button" data-sort="${k}"${k === 'audience' ? ' aria-pressed="true"' : ' aria-pressed="false"'}>${t}</button>` : t}</span>`).join('')}</div>
        <div data-pages></div>
      </div><button type="button" class="ops-link ops-pages__all" data-pages-all hidden></button>` })}

    <div class="ops-row ops-row--activity" id="activity">
      ${panel({ cls: 'ops-feed', title: 'Live activity', note: '<span data-feed-note></span>', body: '<ol class="ops-feed__list" data-feed tabindex="0" aria-label="Latest activity on the website"></ol>' })}
      <div class="ops-stack">
        ${panel({ cls: 'ops-path', title: 'From visit to enquiry', body: '<ol class="ops-funnel" data-funnel></ol>' })}
        <div class="ops-row ops-row--half">
          ${panel({ cls: 'ops-sources', title: 'Where visits come from', body: '<ol class="ops-bars" data-list="sources"></ol>' })}
          ${panel({ cls: 'ops-devices', title: 'Devices', body: '<ol class="ops-bars" data-list="devices"></ol>' })}
        </div>
      </div>
    </div>
    <details class="ops-panel ops-more"><summary><span>All clicks and form activity</span>${icon('plus')}</summary><div class="ops-table-wrap"><table class="ops-table"><thead><tr><th scope="col">Action</th><th scope="col">Page</th><th scope="col">Detail</th><th scope="col">Count</th></tr></thead><tbody data-admin-actions></tbody></table></div></details>

    <div class="ops-row ops-row--inbox">
      ${panel({ id: 'inbox', title: 'Enquiry inbox', note: '<span data-inbox-status role="status"></span>', tools: '<a class="ops-button" href="/api/admin/backup" download data-backup>Save a copy</a><div class="ops-seg" role="group" aria-label="Inbox folder"><button type="button" data-inbox-view="inbox" aria-pressed="true">Inbox</button><button type="button" data-inbox-view="trash" aria-pressed="false">Trash</button></div>', body: '<div class="ops-inbox" data-admin-enquiries></div><p class="ops-note">Trash can be restored for up to 30 days. Enquiries are kept for up to 90 days. “Email sent” means the mail service accepted the notification. The website keeps a second copy of every message in your private storage. “Save a copy” puts all messages in one table on this device, without the attached files. <span data-backup-note></span></p>' })}
      ${panel({ id: 'access', title: 'Who opened this panel', body: '<dl class="ops-facts" data-access-facts></dl><ol class="ops-log" data-access-log></ol><button type="button" class="ops-button" data-logout-all>Sign out on every device</button>' })}
    </div>

    <footer class="ops-foot">
      <p>${icon('shield')}Only people who touch a page are counted: no robots, and never your own devices. They are never counted by name. The same person on the same day counts once; on another day they count again, as a returning visitor. New and returning can only be told apart for visitors who press Accept on the cookie question. A visitor who presses Decline is not counted any further. Browsers that block analytics are not counted. A day runs from midnight to midnight in the Philippines. <span data-coverage></span></p>
      <p><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="index.html">Website</a></p>
    </footer>

    <aside class="ops-alerts" id="ops-alerts" data-alerts role="dialog" aria-label="Notifications" tabindex="-1" hidden><header><h2>Notifications</h2><button type="button" class="ops-icon ops-icon--sm" data-alerts-close aria-label="Close notifications">${icon('close')}</button></header><ul data-alerts-list></ul></aside>
  </div>
  <div class="ops-toasts" data-toasts role="status" aria-live="polite"></div>
  <noscript><p class="ops-error">This panel needs JavaScript.</p></noscript>
</div>`;
  }
};

export const pageKind = path => /^(privacy|terms)\.html$/.test(path) ? 'legal' : path === 'contact.html' ? 'contact' : path === 'realistic-ai.html' ? 'private' : 'page';
// Short names for the panel where the title of a page is written for Google.
const NAMES = { 'index.html': 'Home', 'work.html': 'Our Work' };
export const catalogueEntry = page => ({ path: page.path === 'index.html' ? '/' : '/' + page.path.replace(/\.html$/, ''), name: NAMES[page.path] || page.title.split(/ — | \| /)[0], kind: pageKind(page.path) });
