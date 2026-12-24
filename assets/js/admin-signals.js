/* Which pages are strong, which need work, and why. Plain rules, no hidden score.
   Used by the admin panel and by the morning report on the server; no page elements in here. */
(() => {
  'use strict';
  const CEREVIK = globalThis.CEREVIK = globalThis.CEREVIK || {};
  const share = (a, b) => b ? a / b : 0, sum = (list, key) => list.reduce((t, r) => t + (r[key] || 0), 0);
  const percent = v => `${Math.round(v * 100)}%`;
  const people = n => `${n.toLocaleString('en')} ${n === 1 ? 'person' : 'people'}`;
  const length = s => s < 60 ? `${Math.round(s)} seconds` : `${Math.floor(s / 60)} min${Math.round(s % 60) ? ` ${Math.round(s % 60)} s` : ''}`;
  const names = (list, most = 4) => list.length <= most ? list.map(p => p.name).join(', ') : `${list.slice(0, most).map(p => p.name).join(', ')} and ${list.length - most} more`;

  /** Below this many people the numbers jump around too much to judge a page. */
  const ENOUGH = 20;

  /**
   * pages:     [{ page, views, audience, seconds, timed, depth, exits, arabic }]
   * before:    the same pages in the earlier period ([{ page, audience }]) or null
   * catalogue: every page of the website ([{ path, name, kind }])
   */
  function assess({ pages, before, catalogue, audience }) {
    const stats = new Map(pages.map(p => [p.page, p])), earlier = before && new Map(before.map(p => [p.page, p.audience]));
    const rows = catalogue.map(entry => {
      const s = stats.get(entry.path) || {}, views = s.views || 0, timed = s.timed || 0;
      return { ...entry, views, audience: s.audience || 0, timed, arabic: s.arabic || 0, exits: s.exits || 0, seconds: s.seconds || 0,
        time: timed ? s.seconds / timed : null, read: s.read || 0, depth: s.read ? s.depth / s.read : null, leave: views ? s.exits / views : null,
        change: earlier ? (s.audience || 0) - (earlier.get(entry.path) || 0) : null, status: '', issues: [] };
    });
    const known = new Set(catalogue.map(p => p.path)), missing = pages.filter(p => !known.has(p.page));
    const judged = rows.filter(r => r.kind === 'page'), enough = audience >= ENOUGH;
    const usual = { time: share(sum(rows, 'seconds'), sum(rows, 'timed')), leave: share(sum(rows, 'exits'), sum(rows, 'views')) };
    const ranked = [...judged].sort((a, b) => b.audience - a.audience || b.views - a.views);

    ranked.forEach((r, i) => {
      if (r.views >= 8 && r.leave >= .62 && r.leave >= usual.leave + .1) r.issues.push({ id: 'leave', weight: r.leave * r.audience, text: `${Math.round(r.leave * 10)} out of 10 visits end on this page.`, tip: 'Add a clear next step near the end: a button to a related service or to Contact.' });
      if (r.timed >= 5 && r.time < 12 && r.time < usual.time * .6) r.issues.push({ id: 'quick', weight: r.audience, text: `People stay only ${length(r.time)}.`, tip: 'Start with the strongest picture or film, and say in one line what the visitor gets.' });
      if (r.read >= 5 && r.depth < 32) r.issues.push({ id: 'top', weight: r.audience * .8, text: `Most people stop near the top. They reach about ${percent(r.depth / 100)} of its parts.`, tip: 'Move the best part higher, or make the first screen shorter.' });
      const reach = share(r.audience, audience);
      if (!r.audience) r.status = enough ? 'unseen' : 'new';
      else if (i < 3 && r.audience >= 3 && (i === 0 || reach >= .05)) r.status = 'strong';
      else if (r.issues.length) r.status = 'weak';
      else if (r.timed >= 4 && r.time >= 25 && r.time >= usual.time * 1.35) r.status = 'gem';
      else if (enough && (r.audience <= 1 || reach < .015)) r.status = 'quiet';
      else r.status = enough ? 'steady' : 'new';
      if (r.status === 'strong' && !enough) r.status = 'new';
      if (r.status === 'quiet') r.issues.push({ id: 'quiet', weight: 1, text: `Only ${people(r.audience)} opened it.`, tip: 'Link to it from the home page and share it in a post.' });
      if (r.status === 'unseen') r.issues.push({ id: 'unseen', weight: 0, text: 'Nobody opened it in this period.', tip: 'Link to it from the home page and share it in a post.' });
    });
    return { rows, ranked, missing, enough, usual, audience, needed: Math.max(0, ENOUGH - audience) };
  }

  /** The notifications: strong pages, pages that need work, and everything else worth knowing. */
  function signals(report, extra = {}) {
    const { ranked, missing, enough, audience, needed } = report, { days = 30, total = null, before = null, inbox = [], seenInbox = 0, countries = [], markets = [], formErrors = 0, refused = 0 } = extra;
    const period = `the last ${days} days`, strong = [], weak = [], news = [];
    const top = ranked[0], stay = r => r.time ? ` They stay ${length(r.time)} on average.` : '';
    if (!top?.audience) strong.push({ id: 'none', tone: 'wait', title: 'Waiting for visitors', text: `Nobody has opened a page in ${period} yet.` });
    else if (!enough) strong.push({ id: `first:${top.path}`, tone: 'wait', page: top.path, title: `${top.name} leads so far`, text: `${people(top.audience)} opened it. It is still early: after ${needed} more ${needed === 1 ? 'visitor' : 'visitors'} this panel starts to judge your pages.` });
    else {
      ranked.filter(r => r.status === 'strong').forEach((r, i) => strong.push({ id: `strong:${r.path}`, tone: 'strong', page: r.path, title: i ? r.name : `${r.name} is your strongest page`,
        text: `${i ? '' : 'Most visited. '}${percent(share(r.audience, audience))} of your audience opened it (${people(r.audience)}).${stay(r)}`, tip: i ? '' : 'Use it: link from here to a page that needs visitors.' }));
      ranked.filter(r => r.status === 'gem').sort((a, b) => b.time - a.time).slice(0, 1).forEach(r => strong.push({ id: `gem:${r.path}`, tone: 'gem', page: r.path, title: `${r.name} holds attention`, text: `People who find it stay ${length(r.time)}, but only ${people(r.audience)} opened it.`, tip: 'Feature it on the home page or in your next post.' }));
      const issues = ranked.filter(r => r.issues.some(i => !['quiet', 'unseen'].includes(i.id))).map(r => ({ r, issue: [...r.issues].sort((a, b) => b.weight - a.weight)[0] })).sort((a, b) => b.issue.weight - a.issue.weight);
      issues.slice(0, 3).forEach(({ r, issue }) => weak.push({ id: `weak:${r.path}:${issue.id}`, tone: 'weak', page: r.path, title: `${r.name} needs work`, text: issue.text, tip: issue.tip }));
      const quiet = ranked.filter(r => r.status === 'quiet'), unseen = ranked.filter(r => r.status === 'unseen');
      if (quiet.length) weak.push({ id: `quiet:${quiet.length}`, tone: 'quiet', filter: 'quiet', title: quiet.length === 1 ? `${quiet[0].name} is almost unseen` : `${quiet.length} pages are almost unseen`, text: `${names(quiet)}.`, tip: 'Link to them from the home page and share them in a post.' });
      if (unseen.length) weak.push({ id: `unseen:${unseen.length}`, tone: 'quiet', filter: 'unseen', title: unseen.length === 1 ? `${unseen[0].name} had no visitors` : `${unseen.length} pages had no visitors`, text: `${names(unseen)}.`, tip: quiet.length ? '' : 'Link to them from the home page and share them in a post.' });
      if (!weak.length) weak.push({ id: 'fine', tone: 'strong', title: 'No weak pages', text: `Every page was opened in ${period}, and none of them loses people early.` });
    }
    if (!weak.length) weak.push({ id: 'early', tone: 'wait', title: 'Too early to say', text: `Weak pages show up here once ${ENOUGH} people have visited in this period. So far: ${audience}.` });

    const fresh = inbox.filter(e => e.created > seenInbox && e.delivery !== 'held'), unsent = inbox.filter(e => ['deferred', 'activation-required'].includes(e.delivery));
    if (fresh.length) news.push({ id: `inbox:${fresh[0].id}`, tone: 'good', jump: 'inbox', title: fresh.length === 1 ? 'New enquiry in your inbox' : `${fresh.length} new enquiries in your inbox`, text: 'Someone wrote to you since you last looked. Open the inbox to reply.' });
    if (unsent.length) news.push({ id: `mail:${unsent.length}:${unsent[0].id}`, tone: 'weak', jump: 'inbox', title: unsent.length === 1 ? 'One email did not reach you' : `${unsent.length} emails did not reach you`, text: unsent[0].delivery === 'activation-required' ? 'The message is safe in your inbox below. FormSubmit waits for one click: open its email in info@cerevik.com and press ACTIVATE FORM. Then press Retry email on the message here.' : 'The message is safe in your inbox below. The email is tried again by itself; you can also open the message and press Retry email.' });
    if (refused >= 5) news.push({ id: `refused:${Math.floor(refused / 5)}`, tone: 'weak', jump: 'access', title: `${refused} wrong passwords in the last 24 hours`, text: 'Someone tried to open this panel and did not get in. If it was not you, make sure the password is long and used nowhere else.' });
    if (formErrors) news.push({ id: `form:${formErrors}`, tone: 'weak', jump: 'activity', title: `The form failed ${formErrors === 1 ? 'once' : `${formErrors} times`}`, text: `A visitor could not send the project form in ${period}.` });
    if (missing.length) { const visits = sum(missing, 'views'); news.push({ id: `missing:${missing[0].page}:${missing.length}`, tone: 'notice', title: missing.length === 1 ? 'A broken link brings people in' : `${missing.length} broken links bring people in`, text: `${missing.slice(0, 3).map(p => p.page).join(', ')} ${missing.length === 1 ? 'does' : 'do'} not exist, but ${visits === 1 ? 'one visit' : `${visits} visits`} went there.` }); }
    if (before && before.audience >= 10 && total) {
      const change = share(total.audience - before.audience, before.audience);
      if (Math.abs(change) >= .1) news.push({ id: `trend:${change > 0}`, tone: change > 0 ? 'good' : 'notice', jump: 'audience', title: `Audience ${change > 0 ? 'up' : 'down'} ${percent(Math.abs(change))}`, text: `${people(total.audience)} in ${period}, against ${before.audience.toLocaleString('en')} in the ${days} days before.` });
    }
    if (enough && markets.length) {
      const got = new Set(countries.filter(c => c.count).map(c => c.label)), none = markets.filter(m => !got.has(m.code));
      if (none.length) news.push({ id: `markets:${none.map(m => m.code).join()}`, tone: 'notice', jump: 'overview', title: none.length === markets.length ? 'No visitors from your target countries yet' : `Nobody yet from ${none.map(m => m.short || m.name).join(', ').replace(/, ([^,]*)$/, ' or $1')}`, text: `You want to be seen in ${markets.map(m => m.short || m.name).join(', ')}. Posts and ads aimed there will show up on the globe.` });
      else news.push({ id: 'markets:all', tone: 'good', jump: 'overview', title: 'All target countries reached', text: `People from ${markets.map(m => m.short || m.name).join(', ')} visited in ${period}.` });
    }
    if (!news.length) news.push({ id: 'quiet', tone: 'wait', title: 'All quiet', text: 'No new enquiries, no errors, nothing that needs you.' });
    return { strong, weak, news, all: [...news, ...weak, ...strong].filter(s => s.tone !== 'wait' && s.id !== 'fine') };
  }

  CEREVIK.signals = { assess, signals, people, length, percent, ENOUGH };
})();
