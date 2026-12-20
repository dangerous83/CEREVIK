import { icon } from '../helpers.mjs';

export const admin = {
  path: 'admin.html', title: 'Admin', description: 'Private CEREVIK analytics dashboard.',
  nav: '', minimal: true, noindex: true, bodyClass: 'page-admin', styles: ['admin.css'], scripts: ['admin.js'],
  body: () => `
<div class="admin-shell">
  <header class="admin-header"><a href="index.html" aria-label="CEREVIK home"><img src="assets/brand/cerevik-logo-horizontal-dark.png" alt="CEREVIK" width="170" height="45"></a><span class="admin-tag">PRIVATE WORKSPACE</span><a href="index.html" class="admin-back">Back to website ${icon('arrowUpRight')}</a></header>
  <section class="admin-login" data-admin-login>
    <span class="label">CEREVIK Admin</span><h1>Know your audience.<br>See what connects.</h1><p>Sign in to view website visits and enquiry activity.</p>
    <form data-admin-form><label for="admin-password">Password</label><input id="admin-password" name="password" type="password" autocomplete="current-password" required maxlength="256" placeholder="Enter your admin password"><button class="btn btn--primary" type="submit"><span>Sign in</span>${icon('arrowRight')}</button><p class="admin-message" role="status" aria-live="polite" data-admin-message></p></form>
    <p class="admin-private">Your analytics are visible only after signing in.</p>
  </section>
  <section class="admin-dashboard" data-admin-dashboard hidden>
    <div class="admin-title"><div><span class="label">Website intelligence</span><h1>Audience overview.</h1><p data-admin-updated>Loading your analytics…</p></div><div class="admin-controls"><label class="sr-only" for="admin-days">Date range</label><select id="admin-days"><option value="7">Last 7 days</option><option value="30" selected>Last 30 days</option><option value="90">Last 90 days</option></select><button type="button" class="admin-control" data-admin-refresh>Refresh</button><button type="button" class="admin-control" data-admin-logout>Sign out</button></div></div>
    <p class="admin-error" role="alert" data-admin-error hidden></p>
    <article class="admin-panel"><h2>Private enquiry inbox</h2><p class="admin-note">Saved project briefs and newsletter requests. Email status is shown separately.</p><div class="admin-inbox-controls"><button type="button" class="admin-control" data-inbox-view="inbox" aria-pressed="true">Inbox</button><button type="button" class="admin-control" data-inbox-view="trash" aria-pressed="false">Trash</button><span class="admin-note" data-inbox-status role="status"></span></div><div data-admin-enquiries></div><p class="admin-note">Trash is recoverable for up to 30 days, within the overall 90-day retention period. Email acceptance is separate from confirmed inbox delivery.</p></article>
    <div class="admin-metrics">${[['visits','Visits','Anonymous browser sessions; 30-minute inactivity window'],['views','Page views','Pages opened by visitors'],['leadClicks','Lead-form clicks','Clicks on links to the contact page'],['formStarts','Forms started','Sessions interacting with a project brief'],['submissions','Enquiry requests sent','Enquiry saved by the website; email status appears in the inbox'],['newsletter','Newsletter requests','Signup requests saved by the website']].map(([key,name,help]) => `<article class="admin-metric"><p>${name}</p><strong data-metric="${key}">—</strong><small>${help}</small></article>`).join('')}</div>
    <article class="admin-panel admin-chart"><div class="admin-panel-head"><h2>Visits over time</h2><span>UTC · daily browser sessions</span></div><div data-admin-chart></div></article>
    <div class="admin-columns"><article class="admin-panel"><h2>Most visited pages</h2><div data-admin-list="pages"></div></article><article class="admin-panel"><h2>Traffic sources</h2><div data-admin-list="sources"></div></article><article class="admin-panel"><h2>Countries</h2><div data-admin-list="countries"></div></article><article class="admin-panel"><h2>Devices</h2><div data-admin-list="devices"></div></article></div>
    <article class="admin-panel"><div class="admin-panel-head"><h2>Clicks &amp; form activity</h2><span>Source page and action reference</span></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th scope="col">Action</th><th scope="col">Page</th><th scope="col">Reference</th><th scope="col">Count</th></tr></thead><tbody data-admin-actions></tbody></table></div></article>
    <p class="admin-note" data-admin-coverage></p><p class="admin-note">Counts are estimates of browser activity, not identified people. Visitors’ names, email addresses, phone numbers and form messages are never included in analytics. Browser privacy settings and blockers can reduce recorded totals. Data is retained for up to 90 days.</p>
  </section>
  <footer class="admin-footer">CEREVIK · Intelligent Brand Experiences <span><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></span></footer>
</div>`
};
