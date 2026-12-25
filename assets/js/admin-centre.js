/* The rooms around the ad maker (admin-campaigns.js): the front page, "Boost a post", the emails with their people, and the connect page.
   Every number here is counted by this website, by Buffer, or typed in by the owner. Where none exists, the page says what is missing.
   No button here publishes, sends or pays. Like everywhere in the panel, names avoid the word for advertising: ad blockers hide it. */
(window.CEREVIK = window.CEREVIK || {}).centre = kit => {
  'use strict';
  const { el, ico, ask, num, one, MONEY, USD, STATES, ADS, ICON, NETS, PAGE, V, F, today, cash, button, check, card, agreed, face, fresh, begin, fromPost, say, list, rooms, pick, readPage, changed, S, isOpen, leave } = kit;
  const NS = 'http://www.w3.org/2000/svg', svg = (tag, props, ...kids) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) n.setAttribute(k, v); n.append(...kids); return n; };
  const out = (text, url) => el('a', { class: 'ops-link', href: url, target: '_blank', rel: 'noopener noreferrer' }, text, ico('arrowUpRight'));
  const dayText = d => d ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(d)) : '', dayOf = ts => new Date(ts + 288e5).toISOString().slice(0, 10);
  const head = (title, note, ...tools) => el('div', { class: 'camp-head' }, el('div', {}, el('h3', { text: title }), el('p', { class: 'ops-note', text: note })), tools);
  /** Budgets of the same currency are added up. Different currencies stand beside each other: there is no exchange rate here. */
  const sum = ads => ads.reduce((o, c) => { if (c.budget) o[c.currency] = (o[c.currency] || 0) + c.budget; return o; }, {}), money = (o, by = 1) => Object.entries(o).map(([k, v]) => `${MONEY[k]}${num(v * by, by === 1 ? 2 : 0)}`).join(' + ');

  // ── What each platform needs ── who: 'you' is the owner's own act (account, identity, terms, payment, sign-in). 'duet' is work on this page.
  const LINKS = [
    { id: 'google', icon: 'search', name: 'Google Ads', places: 'Google Search and YouTube', gain: 'Campaigns go to your account from here, paused, and clicks, cost and leads come back to this page.', steps: [
      ['you', 'account', 'Open a Google Ads account for Cerevik', 'Your business name, country and currency. Google does not let you change the currency later.', ['Google Ads', 'https://ads.google.com/home/']],
      ['you', 'identity', 'Show Google who you are', 'Its review takes up to 5 business days, in rare cases 30. Do it right after the account, because everything else waits for it.', ['How long it takes', 'https://support.google.com/adspolicy/answer/15588490?hl=en']],
      ['you', 'payment', 'Add a way to pay', 'You pay Google directly. This page never sees your card.'],
      ['you', 'project', 'Make a Google Cloud project and ask for Explorer access', 'Since September 2026 this is the way in, and Google says it approves most requests by itself. I can prepare every field with you.', ['Google’s own steps', 'https://developers.google.com/google-ads/api/docs/api-policy/developer-token']],
      ['you', 'allow', 'Allow this admin to use your Google Ads account', 'One press on Google’s own page, once I have built the line.'],
      ['duet', 'build', 'Build the line', 'It sends campaigns paused, and reads the numbers. Switching on stays your press.']] },
    { id: 'meta', icon: 'instagram', name: 'Meta', places: 'Instagram and Facebook', gain: 'Ads go to your ad account from here, paused, and reach, clicks and cost come back.', steps: [
      ['you', 'review', 'Ask Meta to look at your restriction again', 'First of all. While a restriction stands, no connection helps. Opening another account to get round it is against Meta’s rules.', ['Business Support Home', 'https://www.facebook.com/business-support-home'], ['About restrictions', 'https://www.facebook.com/business/help/975570072950669']],
      ['you', 'twostep', 'Switch on two-step sign-in at Facebook', 'Meta names a missing one as a reason for restrictions.'],
      ['you', 'account', 'One ad account for Cerevik, with a way to pay', 'It belongs to the Page and the Instagram account that you already have.', ['Meta Business Suite', 'https://business.facebook.com/']],
      ['you', 'app', 'Sign up as a developer at Meta', 'This stopped at the phone code on 24 December, so it comes last.', ['What Meta asks for', 'https://developers.facebook.com/documentation/ads-commerce/marketing-api/get-started/authorization']],
      ['duet', 'build', 'Build the line', 'For your own ad account Meta’s first level of access is enough to start.']] },
    { id: 'linkedin', icon: 'linkedin', name: 'LinkedIn', places: 'LinkedIn feed', gain: 'Ads and pushed posts go out from your company Page, and their numbers come back.', steps: [
      ['you', 'page', 'Make a company Page for Cerevik', 'What you have now is a personal profile, and LinkedIn runs ads only from a Page. It is free, and it helps people find you without ads too.', ['Campaign Manager and Pages', 'https://business.linkedin.com/advertise/ads/campaign-manager']],
      ['you', 'account', 'Open Campaign Manager and add a way to pay', 'Ads start at $10 a day.', ['LinkedIn on budgets', 'https://business.linkedin.com/advertise/ads/best-practices/maximize-your-budget']],
      ['you', 'app', 'Ask LinkedIn for its Advertising API', 'LinkedIn decides itself whom it lets in. The first level is enough for your own account.', ['Levels of access', 'https://learn.microsoft.com/en-us/linkedin/marketing/integrations/marketing-tiers']],
      ['duet', 'build', 'Build the line', 'After LinkedIn has said yes.']] },
    { id: 'tiktok', icon: 'tiktok', name: 'TikTok', places: 'TikTok feed', gain: 'Your tall films run as ads, and views, clicks and cost come back.', steps: [
      ['you', 'account', 'Open a TikTok Ads Manager account', 'With your legal business name. Most accounts are checked in under 24 hours. Have a paper of your business ready.', ['TikTok’s own steps', 'https://ads.tiktok.com/resources/help/article/create-tiktok-ads-manager-account']],
      ['you', 'payment', 'Add a way to pay', 'TikTok wants more than $20 a day for each group of ads.', ['TikTok on budgets', 'https://ads.tiktok.com/resources/help/article/budget?lang=en']],
      ['you', 'app', 'Register at TikTok’s API for Business', 'TikTok checks it before it opens.', ['About it', 'https://ads.tiktok.com/help/article/marketing-api?lang=en']],
      ['duet', 'build', 'Build the line', 'After TikTok has said yes.']] },
    { id: 'email', icon: 'mail', name: 'Email', places: 'People who asked for your news', gain: 'Emails go out from cerevik.com to people who said yes, each with a working unsubscribe link.', steps: [
      ['you', 'sending', 'Open a free Resend account with info@cerevik.com', 'Its free plan holds 1,000 people for marketing mail. Save the key in Settings. It also brings your client messages to your inbox.', ['Resend', 'https://resend.com/pricing']],
      ['you', 'domain', 'Prove that cerevik.com is yours', 'Some lines go into the settings of your domain, so that Gmail trusts your mail. I write them, you sign in.', ['Gmail’s rules', PAGE.gmail[1]]],
      ['you', 'postal', 'Write down your postal address', 'Marketing mail has to show one. A post office box is enough.', ['The US rule', PAGE.ftc[1]]],
      ['you', 'privacy', 'Say yes to a new part of your privacy page', 'It tells people what happens with their address. I write it, you approve it.'],
      ['duet', 'build', 'Build the sending', 'With a mail that asks each new person to confirm, a real unsubscribe page, and a test to you first.']] }
  ];
  const sure = (id, step) => id === 'email' && (step === 'sending' ? S().mail.key : step === 'postal' ? Boolean(S().mail.postal) : false), did = (p, step) => sure(p.id, step) || S().ticks.includes(`${p.id}-${step}`);
  const yours = p => p.steps.filter(s => s[0] === 'you'), nextOf = p => yours(p).find(s => !did(p, s[1]));

  // ── Front page ──
  function board() {
    const all = S().campaigns, ads = all.filter(c => c.format !== 'email'), plan = ads.filter(c => ['draft', 'ready', 'running'].includes(c.state)), run = ads.filter(c => c.state === 'running'), day = sum(plan), open = plan.filter(c => !c.budget).length, now = sum(run);
    const lanes = [...ADS, 'email'].map(f => { const here = all.filter(c => c.format === f), live = here.some(c => c.state === 'running') && f !== 'email'; return { f, here, live, day: sum(here.filter(c => ['draft', 'ready', 'running'].includes(c.state))) }; });
    const lines = svg('svg', { viewBox: '0 0 100 600', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, ...lanes.map((l, i) => svg('path', { d: `M0 300 C 55 300 45 ${50 + i * 100} 100 ${50 + i * 100}`, class: l.live ? 'is-live' : l.here.length ? 'is-made' : '', 'vector-effect': 'non-scaling-stroke' })));
    return el('div', { class: 'ctr-board' },
      el('div', { class: 'ctr-core' }, el('i', { class: 'ctr-core__mark' }, document.querySelector('[data-camp-symbol]').firstElementChild.cloneNode(true)),
        el('p', { class: 'ops-label', text: 'Planned for a day' }), el('strong', { class: Object.keys(day).length ? '' : 'is-open', text: money(day) || 'Your choice' }),
        el('p', { class: 'ctr-core__month', text: Object.keys(day).length ? `About ${money(day, 30.4)} in a month${open ? `, and ${one(open, 'ad')} without a budget yet` : ''}` : 'No ad has a budget yet' }),
        el('p', { class: 'ctr-core__now', 'data-on': run.length > 0 }, el('i'), run.length ? `You noted ${one(run.length, 'ad')} as running${Object.keys(now).length ? `, ${money(now)} a day` : ''}` : 'Nothing is running, nothing is being spent')),
      lines,
      el('ul', { class: 'ctr-lanes' }, lanes.map(({ f, here, live, day: d }) => el('li', { 'data-has': here.length > 0, 'data-live': live },
        el('i', { class: 'ctr-lane__ico' }, ico(ICON[f])), el('div', { class: 'ctr-lane__name' }, el('b', { text: S().formats[f].name }), el('small', { text: f === 'email' ? `${one(agreed().length, 'person', 'people')} said yes` : money(d) ? `${money(d)} a day` : here.length ? 'Budget open' : 'Nothing yet' })),
        el('div', { class: 'ctr-lane__all' }, here.slice(0, 2).map(c => el('button', { type: 'button', class: 'ctr-pill', 'data-state': c.state, title: `${STATES[c.state]}: ${c.name}`, onclick: () => begin(c, 'words') }, el('i'), el('span', { text: c.name }), el('em', { text: STATES[c.state] }))),
          here.length > 2 && el('button', { type: 'button', class: 'ops-link', text: `${here.length - 2} more`, onclick: () => { if (f === 'email') return rooms('email'); pick.place = f; pick.state = ''; rooms('all'); } }),
          !here.length && el('button', { type: 'button', class: 'ctr-new', onclick: () => fresh(f) }, ico('plus'), f === 'email' ? 'Write the first email' : 'Make the first ad'))))));
  }
  /** What to do next, the nearest thing first. */
  function nextSteps() {
    const s = S(), l = [], ads = s.campaigns.filter(c => c.format !== 'email' && ['draft', 'ready'].includes(c.state)), open = ads.find(c => !c.budget), google = LINKS[0], g = nextOf(google), fix = ads.find(c => c.budget && check(c).stops), go = ads.find(c => c.budget && !check(c).stops);
    if (open) l.push([`Choose the budget of “${open.name}”`, 'It is the one thing only you can decide. Nothing is spent when you do.', 'Choose it', () => begin(open, 'money')]);
    if (g) l.push([g[2], g[3], 'Show me', () => { shown = 'google'; rooms('connect'); }]);
    if (fix) l.push([`Finish “${fix.name}”`, `${one(check(fix).stops, 'thing')} would get it refused.`, 'See what', () => begin(fix, 'check')]);
    if (go) l.push([`“${go.name}” is ready to leave`, 'It passed the check. Take the file or the list to your own account.', 'Take it', () => begin(go, 'out')]);
    if (!s.counting) l.push(['Decide about counting', 'Then this page shows which ad brought which visitor and lead. Your answer goes to Duet in the chat.']);
    if (!agreed().length) l.push(['Collect the first people for your emails', 'Only those who asked for your news. The form at the foot of your website counts.', 'Open the list', () => rooms('email')]);
    else if (!s.campaigns.some(c => c.format === 'email')) l.push(['Write your first email', `${one(agreed().length, 'person', 'people')} asked for your news.`, 'Write it', () => fresh('email')]);
    if (!s.campaigns.some(c => c.boost)) l.push(['Push a post that is already out', 'The fastest ad there is: the picture and the words exist.', 'Choose a post', () => rooms('boost')]);
    return l;
  }
  function next() {
    return el('section', { class: 'ctr-next' }, el('h3', { text: 'What to do next' }), el('ol', {}, nextSteps().slice(0, 3).map(([t, p, b, on]) => el('li', {}, el('div', {}, el('b', { text: t }), el('p', { text: p })), b && button(b, on)))));
  }
  function results() {
    const s = S(), all = s.campaigns, add = k => all.reduce((n, c) => n + (c[k] || 0), 0), tile = (name, value, small, real) => el('div', { 'data-real': real }, el('p', { class: 'ops-label', text: name }), el('strong', { text: value }), el('p', { class: 'ops-small', text: small }));
    return el('section', { class: 'ctr-real' }, el('h3', { text: 'Results' }), el('p', { class: 'ops-note', text: 'Only real numbers. An empty field says what is missing.' }), el('div', {},
      s.counting ? tile('Visits from ads', num(add('visits')), 'Counted by your website', true) : tile('Visits from ads', '–', 'Missing: your yes to the new cookie question', false),
      s.counting ? tile('Leads from ads', num(add('leads')), 'Briefs in your inbox', true) : tile('Leads from ads', '–', 'Missing: the same yes', false),
      tile('Money spent', '–', 'Missing: a connected ad account', false), tile('All leads, 30 days', num(s.leads30), 'From everywhere, not only from ads', true), tile('Said yes to email', num(agreed().length), 'Each with a day and a reason', true)));
  }
  function state(p) { const y = yours(p), n = y.filter(s => did(p, s[1])).length; return [n, y.length]; }
  const home = () => [
    el('div', { class: 'ctr-acts' }, button('New ad', () => fresh(), { main: true, icon: 'plus' }), button('Boost a post', () => rooms('boost'), { icon: 'bolt' }), button('New email', () => fresh('email'), { icon: 'mail' })),
    next(), board(), fold('Results', 'Visits, leads and money', results()),
    fold('Connections', 'What Google, Meta, LinkedIn and TikTok still need', el('section', { class: 'ctr-links' }, el('ul', {}, LINKS.map(p => { const [n, of] = state(p); return el('li', {}, el('button', { type: 'button', onclick: () => { shown = p.id; rooms('connect'); } }, ico(p.icon), el('b', { text: p.name }), el('small', { text: 'Not connected' }), el('i', { style: `--v:${n / of}` }), el('em', { text: `${n} of ${of} of your steps` }))); }))))];
  /** Kept out of the way until somebody asks for it. It stays open while the page is drawn again. */
  const unfolded = new Set(), fold = (title, text, body) => el('details', { class: 'ctr-fold', open: unfolded.has(title), ontoggle: e => { if (e.currentTarget.open) unfolded.add(title); else unfolded.delete(title); } }, el('summary', {}, el('b', { text: title }), el('span', { text }), ico('plus')), body);

  // ── Boost a post ──
  let out_ = null, looking = false, net = '', wait = '';
  async function look(fresh = false) { if (looking) return; looking = true; try { out_ = await ask(null, fresh ? '?posts=new' : '?posts=1'); } catch (e) { out_ = { linked: true, posts: [], problem: e.message }; } looking = false; if (wait) { const p = out_.posts.find(p => p.id === wait); if (p || fresh) { wait = ''; if (p && !isOpen()) return begin(fromPost(p), 'where'); } else return look(true); } if (!isOpen()) list(); }
  /** From the planner: "Boost" beside a post that is out. */
  function push(id) { wait = id || ''; const p = out_?.posts.find(p => p.id === id); if (p) { wait = ''; begin(fromPost(p), 'where'); } else look(true); }
  const SEEN = p => Math.max(p.numbers.impressions || 0, p.numbers.views || 0, p.numbers.reach || 0);
  function boost() {
    if (!out_ && !looking) look();
    const tools = button(looking ? 'Looking…' : 'Look again', () => { look(true); list(); }, { icon: 'eye', disabled: looking }), top = head('Boost a post', 'Take a post that is already out and show it to more people. You choose who, how long and how much. Then you press Boost in Instagram, Facebook, LinkedIn or TikTok yourself.', tools);
    if (!out_) return [top, el('div', { class: 'ctr-posts is-wait', role: 'status', 'aria-label': 'Fetching your posts' }, [0, 1, 2, 3].map(() => el('i')))];
    if (!out_.linked) return [top, el('div', { class: 'camp-none' }, ico('bolt'), el('p', { text: 'Your posts come from Buffer, and Buffer is not connected in the post planner yet.' }), el('a', { class: 'ops-button', href: '#social' }, 'Go to Social media'))];
    const all = out_.posts, now = all.filter(p => !net || p.net === net), best = Math.max(0, ...all.map(SEEN)), used = new Set(S().campaigns.filter(c => c.boost).map(c => c.boost.id));
    return [top, out_.problem && el('p', { class: 'camp-hint is-gold', text: `${out_.problem}${all.length ? ' These are the posts from the last time.' : ''}` }),
      all.length > 0 && el('div', { class: 'ops-chips', role: 'group', 'aria-label': 'Where the post is' }, el('button', { type: 'button', 'aria-pressed': String(!net), onclick: () => { net = ''; list(); } }, 'All', el('small', { text: all.length })), [...new Set(all.map(p => p.net))].map(k => el('button', { type: 'button', 'aria-pressed': String(net === k), onclick: () => { net = k; list(); } }, ico(k), NETS[k], el('small', { text: all.filter(p => p.net === k).length })))),
      now.length ? el('ul', { class: 'ctr-posts' }, now.map(p => { const c = fromPost(p), stops = check(c).out.filter(o => o.tone === 'stop' && o.name === 'The post'), words = p.text.split('\n').map(t => t.trim()).filter(Boolean), n = SEEN(p), love = ['reactions', 'comments', 'shares', 'saves'].reduce((x, k) => x + (p.numbers[k] || 0), 0);
        return el('li', {}, el('div', { class: 'ctr-post__pic' }, el('img', { src: `/api/admin/campaigns?pic=${encodeURIComponent(p.id)}`, alt: '', loading: 'lazy', onerror: e => { e.currentTarget.hidden = true; } }), el('span', {}, ico(p.net), NETS[p.net]), p.video && el('i', {}, ico('play')), best > 0 && n === best && el('em', { text: 'Most seen' })),
          el('div', { class: 'ctr-post__body' }, el('b', { text: words[0] || 'A post without words' }), el('small', { text: `${dayText(dayOf(p.sent))} · ${n ? `seen ${num(n)} times` : p.counted ? 'not seen yet' : 'no numbers yet'}${love ? ` · ${one(love, 'reaction')}` : ''}` }),
            stops.length > 0 && el('p', { class: 'ctr-post__stop', text: stops[0].text }), used.has(p.id) && el('p', { class: 'ops-small', text: 'There is an ad for this post already.' }),
            el('div', {}, button('Boost this post', () => begin(c, 'where'), { main: !stops.length, icon: 'bolt' }), p.link && out('Open', p.link))));
      })) : el('div', { class: 'camp-none' }, ico('bolt'), el('p', { text: all.length ? 'No post there.' : 'No post is out yet. Plan one in the post planner, and it appears here once it is online.' })),
      el('p', { class: 'ops-note', text: `Seen and reactions are the numbers Buffer has${out_.seen ? `, fetched ${new Date(out_.seen + 288e5).toISOString().slice(11, 16)} your time on ${dayText(dayOf(out_.seen))}` : ''}. Stories are left out, because they are gone after a day.` })];
  }

  // ── Emails and their people ──
  let form = false, note = '', tone = '', find = '';
  function person() {
    const f = el('form', { class: 'ctr-form', onsubmit: async e => { e.preventDefault(); const d = new FormData(f), b = f.querySelector('[type=submit]'); b.disabled = true; try { const r = await ask({ action: 'person', email: d.get('email'), name: d.get('name'), how: d.get('how'), agreed: d.get('agreed'), note: d.get('note'), sure: d.get('sure') === 'on' }); S().people = r.people; note = `${d.get('email')} is on your list.`; tone = 'good'; form = false; list(); } catch (x) { b.disabled = false; const n = f.querySelector('[role=status]'); n.textContent = x.message; } } },
      el('label', {}, 'Email', el('input', { name: 'email', type: 'email', required: true, maxlength: 250, autocomplete: 'off' })), el('label', {}, 'Name, if you know it', el('input', { name: 'name', maxlength: 80, autocomplete: 'off' })),
      el('label', {}, 'How did this person say yes?', el('select', { name: 'how', required: true }, el('option', { value: '', text: 'Choose' }), Object.entries(S().hows).filter(([k]) => k !== 'website').map(([k, t]) => el('option', { value: k, text: t })))), el('label', {}, 'On which day?', el('input', { name: 'agreed', type: 'date', required: true, min: '2005-01-01', max: today() })),
      el('label', { class: 'is-wide' }, 'Where is the proof? For example: the email of 3 December', el('input', { name: 'note', maxlength: 200, autocomplete: 'off' })),
      el('label', { class: 'ctr-sure is-wide' }, el('input', { name: 'sure', type: 'checkbox', required: true }), el('span', { text: 'This person asked for news and offers from Cerevik by email. It is not just somebody who sent a brief, and not an address I bought or found.' })),
      el('div', { class: 'is-wide' }, el('button', { type: 'submit', class: 'ops-button ops-button--main' }, 'Add this person'), el('button', { type: 'button', class: 'ops-link', text: 'Cancel', onclick: () => { form = false; list(); } }), el('p', { class: 'ops-notify__say', 'data-tone': 'bad', role: 'status' }))); return f;
  }
  function row(p) {
    const b = el('button', { type: 'button', class: 'ops-link', text: 'No more mail', 'aria-label': `No more mail for ${p.email}`, onclick: async () => { if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Sure? This is for good'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'No more mail'; } }, 5000); return; } try { const r = await ask({ action: 'stop-mail', email: p.email }); S().people = r.people; note = `${p.email} gets no more mail, and cannot be added again.`; tone = 'good'; } catch (x) { note = x.message; tone = 'bad'; } list(); } });
    return el('li', {}, el('div', {}, el('b', { text: p.name || p.email }), p.name && el('small', { text: p.email })), el('div', {}, el('span', { text: S().hows[p.how] || p.how }), el('small', { text: [dayText(p.agreed), p.note].filter(Boolean).join(' · ') })), p.state === 'in' ? b : el('small', { text: 'Said no' }));
  }
  function email() {
    const mails = S().campaigns.filter(c => c.format === 'email'), inn = agreed(), off = S().people.filter(p => p.state === 'out'), hit = inn.filter(p => !find || `${p.email} ${p.name} ${p.note}`.toLowerCase().includes(find.toLowerCase()));
    const people = el('ul', { class: 'ctr-people' }, hit.slice(0, 60).map(row)), site = inn.filter(p => p.how === 'website').length;
    return [head('Email', 'Write to people who asked for your news. Sending is not connected yet, so you prepare here and nothing goes out.', button('New email', () => fresh('email'), { main: true, icon: 'plus' })),
      mails.length ? el('ul', { class: 'camp-list' }, mails.map(card)) : el('ul', { class: 'camp-list' }, el('li', { class: 'camp-ghost' }, el('button', { type: 'button', onclick: () => fresh('email') }, ico('mail'), el('b', { text: 'Write the first email' }), el('small', { text: 'The first words are already there.' })))),
      el('section', { class: 'ctr-list' }, el('div', { class: 'camp-head' }, el('div', {}, el('h3', {}, 'Who gets it ', el('small', { text: num(inn.length) })), el('p', { class: 'ops-note', text: 'Only people who said yes to marketing mail, each with the day and the way. Briefs, bought lists and addresses from the web do not count.' })), !form && button('Add a person', () => { form = true; note = ''; list(); document.querySelector('.ctr-form input')?.focus(); }, { icon: 'plus' })),
        el('p', { class: 'ops-notify__say', role: 'status', 'data-tone': tone, text: note }), form && person(),
        inn.length > 8 && el('input', { type: 'search', class: 'ctr-find', placeholder: 'Find a person', 'aria-label': 'Find a person', value: find, 'data-keep': 'find', oninput: e => { find = e.target.value; people.replaceChildren(...inn.filter(p => `${p.email} ${p.name} ${p.note}`.toLowerCase().includes(find.toLowerCase())).slice(0, 60).map(row)); } }),
        inn.length ? people : el('p', { class: 'ops-empty', text: 'Nobody yet. Who signs up in the newsletter form at the foot of your website appears here by itself.' }), hit.length > 60 && el('p', { class: 'ops-small', text: `The newest 60 of ${num(hit.length)}. Search to find the others.` }),
        site > 0 && el('p', { class: 'ops-note', text: `${one(site, 'person', 'people')} came from your website. Your privacy page promises to keep such a signup for 90 days, so it leaves this list after that. That changes when you approve the new privacy words.` }),
        off.length > 0 && el('details', { class: 'camp-more' }, el('summary', {}, `${one(off.length, 'person', 'people')} said no to more mail`, ico('plus')), el('ul', { class: 'ctr-people' }, off.map(row))))];
  }
  function postal(small) {
    const i = el('input', { id: 'ctr-postal', maxlength: 200, value: S().mail.postal, placeholder: 'Street or P.O. box, city, country', autocomplete: 'off' }), n = el('p', { class: 'ops-notify__say', role: 'status' });
    return el('form', { class: 'ctr-postal', onsubmit: async e => { e.preventDefault(); try { const r = await ask({ action: 'sender', postal: i.value }); S().mail.postal = r.postal; if (small) { changed(); return; } list(); } catch (x) { n.textContent = x.message; } } }, el('label', { for: 'ctr-postal', text: 'Your postal address. Everybody who gets an email can read it.' }), el('span', {}, i, el('button', { type: 'submit', class: 'ops-button', text: 'Save' })), n);
  }
  /** The last step of an email. It cannot be sent, so it shows what is still missing. */
  function before(c) {
    const p = LINKS.find(l => l.id === 'email'), r = check(c), n = agreed().length, item = (ok, t, text, more) => el('li', { 'data-ok': ok }, el('i', {}, ok ? ico('check') : ''), el('div', {}, el('b', { text: t }), el('p', { text }), more));
    return [el('h3', { text: 'Before this email can go' }), el('p', { class: 'ops-note', text: 'Sending is not connected, so there is no send button here. This is what it still needs.' }), el('ul', { class: 'ctr-ready' },
      item(!r.out.some(o => o.tone === 'stop' && o.step === 'words'), 'The words', 'Subject, heading and text pass the check.'), item(n > 0, 'People who said yes', n ? `${one(n, 'person', 'people')} on your list.` : 'Nobody yet.'), item(Boolean(S().mail.postal), 'Your postal address', S().mail.postal || 'It has to stand in every marketing email.', !S().mail.postal && postal(true)),
      item(S().mail.key, 'A sending account', S().mail.key ? 'Your Resend key is saved.' : 'A free Resend account that belongs to info@cerevik.com. Only you can open it.'), item(false, 'Your domain, the privacy words and the unsubscribe page', 'These come with the sending itself. I build them once your account is open.')),
      button('What only you can do', () => steps(p.id))];
  }

  // ── Connect ──
  let shown = 'google';
  function connect() {
    const p = LINKS.find(l => l.id === shown), [n, of] = state(p), posting = S().posting || [];
    return [head('Connect', 'What each platform needs before this page can publish for you. Accounts, identity, terms and payment are always yours. The rest is my work.'),
      el('div', { class: 'ctr-connect' }, el('ul', { class: 'ctr-plats' }, LINKS.map(l => { const [a, b] = state(l); return el('li', {}, el('button', { type: 'button', 'aria-pressed': String(l.id === shown), onclick: () => { shown = l.id; list(); } }, ico(l.icon), el('span', {}, el('b', { text: l.name }), el('small', { text: 'Not connected' })), el('i', { class: 'ctr-ring', style: `--v:${a / b}` }, el('em', { text: `${a}/${b}` })))); })),
        el('section', { class: 'ctr-plat' }, el('header', {}, el('div', {}, el('h3', { text: p.name }), el('p', { class: 'ops-note', text: p.places })), el('span', { class: 'ops-state', 'data-state': 'wait', text: 'Not connected' })), el('p', { class: 'ctr-gain' }, el('b', { text: 'Once connected: ' }), p.gain),
          el('ol', {}, p.steps.map(([who, id, t, text, ...links]) => { const key = `${p.id}-${id}`, auto = sure(p.id, id), done = did(p, id); return el('li', { 'data-done': done, 'data-who': who }, el('span', { class: 'ctr-who', text: who === 'you' ? 'You' : 'Duet' }), el('div', {}, el('b', { text: t }), el('p', { text }), id === 'postal' && postal(), links.length > 0 && el('p', { class: 'ctr-out' }, links.map(([a, b]) => out(a, b)))),
            who === 'you' && (auto || id === 'postal' ? el('small', { class: 'ctr-auto', text: auto ? 'Done' : 'Open' }) : el('label', { class: 'ctr-tick' }, el('input', { type: 'checkbox', checked: done, onchange: async e => { const on = e.target.checked; try { const r = await ask({ action: 'tick', step: key, on }); S().ticks = r.ticks; list(); } catch (x) { e.target.checked = !on; say(x.message); } } }), 'Done'))); })),
          el('p', { class: 'ops-note', text: n === of ? 'All your steps are ticked. Tell Duet in the chat, and I check them and build the line.' : 'A tick is only your own note. It connects nothing.' }))),
      posting.length > 0 && el('div', { class: 'camp-hint' }, el('p', {}, el('b', { text: 'Your posts already go out through Buffer. ' }), `That is ${posting.map(k => NETS[k] || k).join(', ')}. It is a line for normal posts only and cannot run or pay for ads.`))];
  }
  /** From an open ad to what its platform needs. The ad is saved on the way out. */
  function steps(id) { leave().then(() => { if (!isOpen()) { shown = id; rooms('connect'); } }); }
  return { home, boost, email, connect, before, push, steps, nextSteps };
};
