import { asset } from '../assets.mjs';
import { icon } from '../helpers.mjs';
import { MARKETS, SITE, TEAM } from '../site.mjs';
import { CONTACT } from '../../server/words.mjs';
import { symbol, trendsBlock } from './trends.mjs';
import { HANDBOOK_PARTS, langButton } from './sales.mjs';
import { landings } from './landing.mjs';
import { agentDock, agentPage, MICROPHONE } from './agent.mjs';
import { PAGES } from '../../server/agent-pages.mjs';
import { CLOSED, GIVEN } from '../../server/rights.mjs';
import { QUESTIONS } from '../../server/agent.mjs';

const SHORT = { AE: 'UAE', US: 'USA' };
const markets = MARKETS.map(m => ({ code: m.code, name: m.name, short: SHORT[m.code] || m.name, city: m.city, zone: m.zone }));

// The names for tasks and reports (assets/js/admin-desk.js). They are the ones of the About page.
const people = TEAM.map(p => ({ name: p.name, role: p.role, photo: `assets/img/team/${p.photo}-480.webp` }));

/* The pictures of the sign-in, in the order the owner gave. Users and passwords never stand here, because this page is public:
   they lie sealed in server/admin-seal.mjs, and of one new member in server/join-seal.mjs. */
const DOOR = [['alvin-jampazar', 'Alvin'], ['darwin-villaflor', 'Darwin'], ['connie-jampazar', 'Connie'], ['francis-jampazar', 'Francis'], ['ashley-sumalinog', 'Ashley'], ['joe-marie-balais', 'Joe Marie'], ['ronnie-balonon', 'Ronnie'], ['regine-balonon', 'Regine'], ['hearty', 'Hearty']];
for (const [photo] of DOOR) if (!TEAM.some(p => p.photo === photo)) throw new Error(`src/pages/admin.mjs: ${photo} is not in TEAM`);
/* The page of each member in the panel (assets/js/admin-people.js), under the first name they sign in with. What they write and their own
   pictures never stand here: they come after the sign-in (server/people.mjs). */
const members = DOOR.map(([photo, name]) => { const { name: full, role } = TEAM.find(p => p.photo === photo); return { name, slug: name.toLowerCase().replace(/[^a-z]+/g, '-'), full, role, photo: `assets/img/team/${photo}-480.webp` }; });

// The contact lines under every post must be the ones of the website.
for (const part of [SITE.email, ...SITE.phones.map(p => p.number), SITE.url.replace('https://', '')]) if (!CONTACT.includes(part)) throw new Error(`server/words.mjs: CONTACT lacks ${part}`);

/** A titled block of the control room. */
const panel = ({ id = '', cls = '', title, note = '', tools = '', body }) => `<section class="ops-panel${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''} aria-labelledby="${id || cls}-title">
      <header class="ops-panel__head"><h2 id="${id || cls}-title">${title}</h2>${note ? `<p class="ops-panel__note">${note}</p>` : ''}${tools ? `<div class="ops-panel__tools">${tools}</div>` : ''}</header>
      ${body}
    </section>`;

/* The bell of the panel. */
const BELL = '<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 2H4.2zM10 21h4"/></svg>';

/* The pages of the panel. Those in CLOSED are not for members, and those in GIVEN are for the ones Alvin gives them to (server/rights.mjs). One page is one job, with an address of its own (/admin#social). The second name is one part of a page
   (/admin#social/posts) and stands as a button at its top. assets/js/admin-pages.js opens them and knows the addresses from before. */
/* The menu: what is opened all day stands alone, the rest folds into three groups. One group is open at a time (admin-pages.js), so the menu
   fits the screen without scrolling. */
const MENU = ['home', 'messages', 'partnerships', { id: 'team', name: 'Team', icon: 'people', pages: ['chat', 'team', 'hours'] }, { id: 'sales', name: 'Sales', icon: 'book', pages: ['crm', 'handbook', 'tasks', 'report'] }, { id: 'marketing', name: 'Marketing', icon: 'megaphone', pages: ['social', 'social2', 'trends', 'ads', 'landing'] }, 'analytics', 'seo', 'cyber', 'agent', 'settings'];
const SHEETS = {
  // The dashboard of whoever is signed in. Its two slots (data-dash-slot) belong to the work time and the team chat; an empty one is not shown.
  home: { name: 'Home', icon: 'home', lead: '' },
  chat: { name: 'Team chat', icon: 'talk', lead: 'Everybody in the team reads this. Send messages, pictures, videos and documents, up to 200 MB each.', badge: 'data-chat-badge' },
  // Its parts are the members, who stand there with their faces instead of the usual buttons.
  team: { name: 'Team pages', icon: 'people', lead: 'Everybody has a page of their own. Only signed-in members can see it.', faces: true, parts: [['all', 'Everybody'], ...members.map(m => [m.slug, m.name])] },
  agent: { name: 'AI agent', icon: 'agent', lead: 'Talk to your agent or prepare a website update.' },
  messages: { name: 'Messages', icon: 'mail', lead: 'Everybody who wrote to you through the website.', badge: 'data-inbox-badge' },
  // The applications of the page /business-partnership. Only the CEO opens them (server/rights.mjs).
  partnerships: { name: 'Partnerships', icon: 'hands', lead: 'Companies that want to work with CEREVIK. Only you can open this page.', badge: 'data-partners-badge' },
  // The server decides whose hours are shown (server/hours.mjs).
  hours: { name: 'Working hours', icon: 'clock', lead: 'When you log in and out of this admin, and how long you work. Alvin sees the hours of everybody, a member only their own.' },
  // The texts of the handbook never stand here, because this page is public. They come after the login (server/handbook.mjs).
  crm: { name: 'CEREVIK CRM', icon: 'mail', lead: 'A shared sales workspace for UAE and Philippines business enquiries.', badge: 'data-crm-badge' },
  handbook: { name: 'Sales handbook', icon: 'book', lead: 'Everything a new colleague needs to know about our services.', deep: true, parts: HANDBOOK_PARTS },
  tasks: { name: 'Sales tasks', icon: 'tasks', lead: 'Who does what, now and next. Tick a task when it is finished, and it moves to Finished.', badge: 'data-tasks-badge', parts: [['open', 'To do'], ['done', 'Finished'], ['trash', 'Trash']] },
  report: { name: 'Sales report', icon: 'report', lead: 'What the team tells the CEO: open work, discounts, unpaid clients, invoices and quotations.', badge: 'data-report-badge', parts: [['all', 'Everything open'], ['work', 'Pending work'], ['discount', 'Discount requests'], ['unpaid', 'Not paid'], ['papers', 'Invoices and quotations'], ['closed', 'Settled']] },
  social: { name: 'Social Media - A', icon: 'calendar', lead: 'Write a post, choose where and when, and it goes out by itself.', parts: [['write', 'Write a post'], ['posts', 'Your posts'], ['assets', 'Assets']] },
  social2: { name: 'Social media - B', icon: 'calendar', lead: 'CEO only. Independent Gmail Buffer account for TikTok and YouTube.', parts: [['write', 'Write a post'], ['posts', 'Your posts']] },
  trends: { name: 'Trends', icon: 'bolt', lead: 'Ideas for your next post.', badge: 'data-trends-badge', parts: [['now', 'Trending now'], ['team', 'From your team']] },
  ads: { name: 'Paid ads', icon: 'megaphone', lead: 'Prepare your ads here. Nothing is published or paid from this page.' },
  landing: { name: 'Landing pages', icon: 'window', lead: `${landings.length} pages that ask visitors for one thing: to write to you. Your website links to them only at the end of the service pages that fit.` },
  cyber: { name: 'Cyber Intelligence', icon: 'cyber', lead: '' },
  seo: { name: 'SEO Intelligence', icon: 'seo', lead: '' },
  analytics: { name: 'Analytics', icon: 'chart', lead: 'Who visits your website, and what they do there.', parts: [['visitors', 'Visitors'], ['days', 'Day by day'], ['countries', 'Countries'], ['pages', 'Your pages'], ['activity', 'Live activity']] },
  settings: { name: 'Settings', icon: 'gear', lead: 'Who can open what, alerts on your devices, email, your WhatsApp agent, and who signed in.', parts: [['members', 'Who can open what'], ['alerts', 'Alerts and email'], ['whatsapp', 'WhatsApp agent'], ['security', 'Sign-ins']] }
};
const line = d => `<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
/** A bin whose lid opens when a file falls in (admin-library.css). */
const BIN = '<svg class="ico lb-can" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9 7V4.5h6V7"/><path d="m6.5 7 .8 12.5h9.4L17.5 7M10.3 10.5v5.5M13.7 10.5v5.5"/></svg>';
const SIGN = { cyber: line('M12 2 3.5 5.5v6c0 5.1 4.6 8.9 8.5 10.5 3.9-1.6 8.5-5.4 8.5-10.5v-6L12 2zm-4 10 2.8 2.8 5.5-6'), seo: line('M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm5-2 6 6M7 12l2-3 2 2 2-3'), hands: line('m3.5 8 4-2 4.5 1.6L16.5 6l4 2M3.5 8v7l2.4.6 4.3 3.6c.8.6 1.7.4 2.2-.3l5.2-4.6 2.9-.8V8M12 7.6 9 10.4c.9 1.4 2.5 1.2 3.6.2l1-.8 4 4.3'), people: line('M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM3 19.5c.4-3.4 2.8-5.2 6-5.2s5.6 1.8 6 5.2M15.8 5.4a3.2 3.2 0 0 1 0 5.8M17.6 14.6c2 .7 3.2 2.4 3.4 4.9'), agent: MICROPHONE, home: line('M4 11.2 12 4.5l8 6.7V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z'), mail: icon('mail'), clock: icon('clock'), calendar: line('M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4'), talk: line('M4.5 5h15v11H12l-4.5 4v-4h-3zM8.5 9h7M8.5 12h4.5'), bolt: icon('bolt'), megaphone: icon('megaphone'), chart: line('M4.5 19.5h15M7.5 16v-4M12 16V6.5M16.5 16V9.5'), gear: line('M4.5 7.5h8M16.5 7.5h3M4.5 16.5h3M11.5 16.5h8M14.5 5.5v4M9.5 14.5v4'), book: line('M12 7c-1.7-1.4-4-2-7.5-2v12.5c3.5 0 5.8.6 7.5 2 1.7-1.4 4-2 7.5-2V5c-3.5 0-5.8.6-7.5 2zM12 7v12.5'), tasks: line('M4.5 6.5 6 8l2.7-3M4.5 13l1.5 1.5 2.7-3M4.5 19.5 6 21l2.7-3M12 6.5h8M12 13h8M12 19.5h8'), report: line('M6 3.5h8.5L19 8v12.5H6zM14 3.5V8.5h5M9 12.5h7M9 16h4.5'), window: line('M10.5 19h-5A1.5 1.5 0 0 1 4 17.5v-11A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5V11M4 9h16M13 13l7.5 2.8-3.2 1.5-1.5 3.2z') };
for (const id of Object.keys(SHEETS)) if (MENU.flatMap(m => m.pages || m).filter(x => x === id).length !== 1) throw new Error(`src/pages/admin.mjs: MENU must hold ${id} once`);
/** One line of the menu. Inside a group only the group has an icon. */
const entry = (id, sign) => `<a href="#${id}" data-to="${id}"${CLOSED.includes(id) ? ' hidden' : ''}${id === 'handbook' ? ' class="cr-shine"' : ''}>${sign ? SIGN[SHEETS[id].icon] : ''}<span>${SHEETS[id].name}</span>${SHEETS[id].badge ? `<b ${SHEETS[id].badge} hidden></b>` : ''}</a>`;
/** A group. While it is closed, it carries the light of the handbook and the sum of the numbers inside it. */
const fold = ({ id, name, icon: sign, pages }) => `<div class="cr-fold" data-fold><button type="button" class="cr-fold__top${pages.includes('handbook') ? ' cr-shine' : ''}" aria-expanded="false" aria-controls="cr-fold-${id}">${SIGN[sign]}<span>${name}</span><b data-fold-sum hidden></b>${icon('chevronDown')}</button><div class="cr-fold__body" id="cr-fold-${id}"><div>${pages.map(p => entry(p)).join('')}</div></div></div>`;
// The AI agent leads people to pages. An address that is not in this menu would lead them to the front page.
for (const address of Object.keys(PAGES)) { const [id, part] = address.split('/'); if (!SHEETS[id] || part && !SHEETS[id].parts?.some(([k]) => k === part)) throw new Error(`server/agent-pages.mjs: the panel has no page ${address}`); }
// CRM opens through its own authorization and is deliberately excluded from the AI agent's page catalogue.
for (const id of Object.keys(SHEETS)) if (!PAGES[id] && id !== 'crm') throw new Error(`server/agent-pages.mjs: PAGES lacks ${id}`);
const sheet = (id, body) => { const { name, lead, parts, deep, faces } = SHEETS[id];
  if (id === 'crm') return `<div class="cr-sheet" data-sheet="crm" data-name="${name}" hidden><p class="cr-lead">${lead}</p>${body}</div>`;
  if (id === 'cyber') return `<div class="cr-sheet" data-sheet="cyber" data-name="${name}" hidden>${body}</div>`;
  return `<div class="cr-sheet" data-sheet="${id}" data-name="${name}"${parts ? ` data-parts="${parts.map(([k]) => k).join(' ')}"` : ''}${deep ? ' data-deep' : ''} hidden>
      ${lead ? `<p class="cr-lead">${lead}</p>` : ''}${GIVEN.includes(id) ? `
      <p class="cr-who" data-rights-now="${id}" hidden></p>` : ''}
      ${parts && !faces ? `<nav class="cr-parts" aria-label="Parts of ${name}">${parts.map(([k, t]) => `<a href="#${id}/${k}" data-part="${k}">${t}</a>`).join('')}</nav>` : ''}
      ${body}
    </div>`; };
/* What a member can do on a page that Alvin gives them, for his list in Settings. The workshop on GitHub is not named here, because this page is public. */
const GIVES = {
  social: 'Write, plan and publish posts, and see your Instagram. The AI that writes posts stays with you.',
  ads: 'Everything on the page: prepare ads and emails. Nothing is paid or published there.',
  seo: 'Check websites, find keywords, read the Google numbers and write titles. Putting them on the website stays with you.',
  agent: 'The page of the agent, where they prepare new texts for the website. Only you can publish them, and only you change the voice, the keys and the connections.'
};
const leaf = (id, body) => `<div data-leaf="${id}" hidden>${body}</div>`;
/* One landing page: how it looks, its link, and what it brings (assets/js/admin.js fills in the numbers). The two pictures are photos of the
   real page. Take them again when the first screen changes (docs/audience-panel.md). */
const landingCard = ({ path, landing: l }) => { const slug = path.replace('.html', ''), link = `${SITE.url}/${slug}`; return `<article class="cr-land" data-landing="/${slug}" aria-labelledby="cr-land-${l.id}">
        <a class="cr-land__look" href="${path}" target="_blank" rel="noopener" aria-label="Open the page ${l.name}"><img src="assets/img/landing/shot-${l.id}.webp" alt="" width="960" height="600" loading="lazy" decoding="async"><img src="assets/img/landing/shot-${l.id}-phone.webp" alt="" width="260" height="563" loading="lazy" decoding="async"></a>
        <h2 id="cr-land-${l.id}">${l.name}</h2>
        <p class="cr-land__link">${link.replace('https://', '')}</p>
        <div class="cr-land__acts"><button type="button" class="ops-button ops-button--main" data-landing-copy="${link}">${icon('copy')}<span>Copy link</span></button><a class="ops-button" href="${path}" target="_blank" rel="noopener">Open</a><a class="ops-button" href="ar/${path}" target="_blank" rel="noopener">In Arabic</a></div>
        <details class="cr-land__campaign" data-campaign-link>
          <summary>Copy social campaign link</summary>
          <div class="cr-land__campaign-fields">
            <label>Channel<select data-campaign-channel><option value="linkedin">LinkedIn</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="tiktok">TikTok</option></select></label>
            <label>Language<select data-campaign-language><option value="en">English</option><option value="ar">Arabic</option></select></label>
          </div>
          <label class="sr-only" for="campaign-url-${l.id}">Campaign link for ${l.name}</label><input id="campaign-url-${l.id}" data-campaign-url readonly dir="ltr" type="url">
          <button type="button" class="ops-button" data-campaign-copy>${icon('copy')}<span>Copy tracked link</span></button>
        </details>
        <div class="cr-land__result" data-landing-result></div>
        <div class="cr-land__google" data-landing-google></div>
      </article>`; };

// The two planners share markup and styling, not account data or request routes.
const postPlanner = second => {
  const body = `<div data-post data-cover-film="${asset('js/cover-film.min.js')}" data-contact="${CONTACT.replace(/\n/g, '&#10;')}">
        <div class="ops-post__link" data-post-link hidden><div><h3 data-post-link-title>Buffer is not connected yet</h3><p>You can already write, plan and save drafts. Posts go out through your Buffer account, on the minute, once its key is in.</p></div>
          <div><form class="ops-notify__key" data-post-key><label for="ops-post-key">Buffer key (only once)</label><span><input id="ops-post-key" type="password" autocomplete="off" spellcheck="false" maxlength="500" required><button type="submit" class="ops-button">Save</button></span><a class="ops-link" href="https://publish.buffer.com/settings/api" target="_blank" rel="noopener noreferrer">Get the key in Buffer${icon('arrowUpRight')}</a></form>
            <p class="ops-notify__say" role="status" aria-live="polite" data-post-link-say></p></div></div>
        <div class="ops-post__grid">
          <form class="ops-post__write" data-post-form>
            <div class="ops-post__row"><h3 data-post-mode>New post</h3><button type="button" class="ops-link" data-post-new hidden>Start empty</button></div>
            <div class="ops-post__drop" data-post-drop><ul data-post-media></ul><label><input type="file" data-post-files accept="image/*,video/mp4,video/quicktime" multiple>${icon('plus')}<span><b>Add pictures or a video</b><i>Up to 10 files. Videos up to 95 MB.</i></span></label></div>
            <button type="button" class="ops-button lb-from" data-library-pick>${icon('image')}Choose from your Assets</button>
            <div class="ops-post__where" data-post-where hidden><h4>Where it goes</h4><ul></ul></div>
            <div class="ops-post__cut" data-post-cut hidden><div class="ops-post__shapes" role="group" aria-label="Shape of the pictures" data-post-shapes></div>
              <div class="ops-post__zoom" data-post-zoom hidden><label for="ops-post-zoom">Closer</label><input id="ops-post-zoom" name="zoom" type="range" min="1" max="3" step="0.02" value="1"><label class="ops-post__check"><input type="checkbox" name="fit"><span>Show the whole picture</span></label></div><p data-post-film></p></div>
            <section class="ops-post__cover" data-post-cover aria-label="Cover of the video" hidden>
              <div class="ops-post__coverhead"><h4>Cover of the video</h4><div class="ops-post__types" role="group" aria-label="Where the cover comes from"><button type="button" data-cover-from="film">Choose a frame</button><button type="button" data-cover-from="own">Upload a picture</button></div></div>
              <div class="ops-post__face" data-cover-face><video muted playsinline preload="auto" aria-label="The frame that becomes the cover"></video><canvas role="img" aria-label="Your cover. Move it with the arrow keys." hidden></canvas><span class="ops-post__square" role="slider" tabindex="0" data-cover-lines aria-label="What your profile shows. Drag it, or use the arrow keys." aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/></svg></span></div>
              <div class="ops-post__coverset">
                <div data-cover-film><div class="ops-post__strip" data-cover-strip><div aria-hidden="true"></div><input type="range" name="at" min="0" max="1000" step="10" value="0" aria-label="The moment of the video that becomes the cover"></div>
                  <p class="ops-post__moment"><button type="button" class="ops-icon ops-icon--sm" data-cover-step="-1" aria-label="One frame back"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></button><span data-cover-time></span><button type="button" class="ops-icon ops-icon--sm" data-cover-step="1" aria-label="One frame on"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button></p></div>
                <div data-cover-own hidden><p class="ops-post__own"><label class="ops-button" data-cover-file><input type="file" accept="image/*"><span>Choose a picture</span></label></p>
                  <div data-cover-move><div class="ops-post__zoom"><label for="ops-post-closer">Closer</label><input id="ops-post-closer" name="closer" type="range" min="1" max="3" step="0.02" value="1"><label class="ops-post__check"><input type="checkbox" name="coverfit"><span>Show the whole picture</span></label></div><button type="button" class="ops-link" data-cover-drop>Remove this picture</button></div></div>
                <button type="button" class="ops-link" data-cover-middle hidden>Square back to the middle</button><p class="ops-post__coversay" data-cover-say aria-live="polite"></p></div></section>
            <ul class="ops-post__notes" data-post-notes aria-live="polite"></ul>
            <div class="ops-post__ai" data-post-think hidden><label for="ops-post-topic">What is this post about?</label><textarea id="ops-post-topic" name="topic" rows="2" maxlength="600" placeholder="Add a picture or a video. The AI looks at all of it and says here what the post is for. You can correct it in one line."></textarea>
              <div class="ops-post__types ops-post__lang" role="group" aria-label="Language of the words"><button type="button" data-post-lang="en">English</button><button type="button" data-post-lang="tl">Taglish</button><button type="button" data-post-lang="ar">Arabic</button></div>
              <p><button type="button" class="ops-button" data-post-suggest>${icon('sparkles')}Suggest the words</button><small data-post-left></small></p>
              <p class="ops-post__state" role="status" aria-live="polite" data-post-state hidden></p><p class="ops-notify__say" role="status" aria-live="polite" data-post-ai-say></p><button type="button" class="ops-link" data-post-undo hidden>Undo</button>
              <div class="ops-post__sure" data-post-offer hidden><b></b><button type="button" class="ops-button" data-post-offer-yes>Replace it</button><button type="button" class="ops-button" data-post-offer-no>Keep mine</button></div></div>
            ${[['hook', 'hook', 'Hook title', '<input id="ops-post-hook" name="hook" maxlength="300" placeholder="The first line that makes people stop">'], ['body', 'body', 'Description', '<textarea id="ops-post-body" name="body" rows="4" maxlength="4500"></textarea>'], ['cta', 'cta', 'Call to action', '<input id="ops-post-cta" name="cta" maxlength="400" placeholder="What should people do next?">'], ['tags', 'tags', 'Hashtags', '<input id="ops-post-tags" name="tags" maxlength="600" placeholder="#cerevik">']].map(([id, key, name, control]) => `<div class="ops-post__field"><label for="ops-post-${id}">${name}</label><button type="button" class="ops-link" data-post-again="${key}" hidden aria-label="Another idea for: ${name}">Try another</button></div>${control}${key === 'cta' ? `<label class="ops-post__check ops-post__contact"><input type="checkbox" name="contact" checked><span>Add our contacts under every post<small>${CONTACT.split('\n').map(line => line.replace(/^\P{L}+/u, '')).join('<br>')}</small></span></label>` : ''}`).join('\n            ')}
            <p class="ops-post__count" data-post-count></p>
            <div class="ops-post__time"><span><label for="ops-post-day">Day</label><input id="ops-post-day" name="day" type="date" required></span><span><label for="ops-post-time">Time</label><input id="ops-post-time" name="time" type="time" required></span><p data-post-when></p></div>
            <label class="ops-post__check" data-post-ai><input type="checkbox" name="ai"><span>Tell Instagram that this was made with AI</span></label>
            <div class="ops-post__go"><button type="button" class="ops-button ops-button--main" data-post-as="schedule">${icon('clock')}Schedule</button><button type="button" class="ops-button" data-post-as="draft">Save draft</button><button type="button" class="ops-button" data-post-as="now">Post now</button></div>
            <div class="ops-post__sure" data-post-sure hidden><b></b><button type="button" class="ops-button ops-button--main" data-post-as="now">Yes, post now</button><button type="button" class="ops-button" data-post-sure-no>Not yet</button></div>
            <p class="ops-notify__say" role="status" aria-live="polite" data-post-say="form"></p>
          </form>
          <figure class="ops-post__look" aria-label="How the post will look"><figcaption class="ops-label">How it will look</figcaption><div class="ops-post__tabs" role="group" aria-label="Look at it on" data-post-tabs hidden></div><div class="ops-post__phone"><p>${symbol}<b data-post-name></b></p><div class="ops-post__stage" data-post-stage></div><div class="ops-post__dots" data-post-dots hidden></div><div class="ops-post__caption" data-post-caption></div></div></figure>
          <section class="ops-post__wall" aria-labelledby="ops-wall-title" data-wall hidden>
            <div class="ops-post__wallhead"><h3 class="ops-label" id="ops-wall-title">Your Instagram</h3><div class="ops-post__types" role="group" aria-label="What to show"><button type="button" data-wall-view="live" aria-pressed="true">Live now</button><button type="button" data-wall-view="plan" aria-pressed="false">Planned</button></div><button type="button" class="ops-icon ops-icon--sm" data-wall-new aria-label="Read Instagram again">${line('M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4.5V9H15')}</button></div>
            <div class="ops-post__profile" data-wall-box><p>${symbol}<span><b data-wall-name>${SITE.social.instagram.split('/')[3]}</b><small data-wall-sum></small></span><a class="ops-icon ops-icon--sm" href="${SITE.social.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Open the profile on Instagram">${icon('arrowUpRight')}</a></p><ol data-wall-tiles></ol></div>
            <p class="ops-post__walltip" data-wall-tip></p>
            <p class="ops-notify__say" role="status" aria-live="polite" data-wall-say></p>
          </section>
          <div class="ops-post__plan"><div class="ops-post__row"><h3 data-post-month></h3><span class="ops-daypick"><button type="button" class="ops-icon ops-icon--sm" data-post-step="-1" aria-label="Month before"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></button><button type="button" class="ops-icon ops-icon--sm" data-post-step="1" aria-label="Month after"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button></span></div>
            <p class="ops-post__week" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></p><ol class="ops-post__days" data-post-days></ol>
            <h3 class="ops-post__next">Your posts</h3><p class="ops-notify__say" role="status" aria-live="polite" data-post-say="list"></p><ol class="ops-post__list" data-post-list></ol></div>
        </div>
        <p class="ops-post__owner" data-post-owner hidden></p>
        <button type="button" class="ops-link" data-post-off hidden>Disconnect Buffer</button>
      </div>`;
  const extra = '<fieldset data-youtube-fields class="ops-post__yt"><legend>YouTube video settings</legend><label for="ops-post-yt-title">YouTube title</label><input id="ops-post-yt-title" name="yt_title" maxlength="100"><label for="ops-post-yt-type">Format</label><select id="ops-post-yt-type" name="yt_type"><option value="short">Short</option><option value="regularVideo">Regular video</option></select><label for="ops-post-yt-category">Category</label><select id="ops-post-yt-category" name="yt_category"><option value="22">People &amp; Blogs</option><option value="1">Film &amp; Animation</option><option value="24">Entertainment</option><option value="26">How-to &amp; Style</option><option value="27">Education</option><option value="28">Science &amp; Technology</option></select><label for="ops-post-yt-privacy">Visibility</label><select id="ops-post-yt-privacy" name="yt_privacy"><option value="public">Public</option><option value="unlisted">Unlisted</option><option value="private">Private</option></select><label class="ops-post__check"><input type="checkbox" name="yt_kids"><span>Made for kids</span></label></fieldset>';
  const isolated = second ? body
    .replace('<div data-post ', '<div data-post="2" ')
    .replace(/(id|for)="ops-post-/g, '$1="ops-post2-')
    .replace(/^[ \t]*<button type="button" class="ops-button lb-from"[^>]*>[\s\S]*?<\/button>\n/m, '')
    .replace(/^[ \t]*<section class="ops-post__wall"[\s\S]*?<\/section>\n/m, '')
    .replace('Add pictures or a video', 'Add one video')
    .replace('Up to 10 files. Videos up to 95 MB.', 'MP4 video up to 95 MB.')
    .replace('accept="image/*,video/mp4,video/quicktime" multiple', 'accept="video/mp4"')
    .replace('Tell Instagram that this was made with AI', 'Disclose AI-generated content')
    .replace('<p data-post-when>', '<label for="ops-post2-zone">Schedule timezone</label><select id="ops-post2-zone" name="timezone"><option value="Asia/Manila">Philippines (UTC+8)</option><option value="Asia/Dubai">UAE (UTC+4)</option><option value="Asia/Riyadh">Saudi Arabia (UTC+3)</option><option value="Asia/Singapore">Singapore (UTC+8)</option><option value="UTC">UTC</option></select><p data-post-when>')
    .replace('<p class="ops-post__count"', extra.replace(/(id|for)="ops-post-/g, '$1="ops-post2-') + '<p class="ops-post__count"')
    : body;
  return panel({ id: second ? 'buffer2' : 'instagram', cls: 'ops-post', title: second ? 'Buffer Account 2' : 'Post planner', tools: '<span class="ops-post__account" data-post-account>Checking</span>', body: isolated });
};

export const admin = {
  path: 'admin.html', title: 'Admin', description: 'Private CEREVIK analytics dashboard.',
  nav: '', minimal: true, localFonts: true, noindex: true, bodyClass: 'page-admin is-dark', frameOrigin: 'https://www.instagram.com', imageOrigin: 'https://i.ytimg.com', styles: ['admin.css', 'admin-campaigns.css', 'admin-centre.css', 'trends.css', 'admin-pages.css', 'admin-whatsapp.css', 'admin-handbook.css', 'admin-desk.css', 'admin-hours.css', 'admin-partners.css', 'admin-people.css', 'admin-feed.css', 'admin-agent.css', 'admin-chat.css', 'admin-seo.css', 'admin-cyber.css', 'admin-library.css', 'admin-crm.css'], scripts: ['qr-code.js', 'admin-pages.js', 'admin-map.js', 'admin-globe.js', 'admin-signals.js', 'admin.js', 'admin-alerts.js', 'admin-social.js', 'admin-centre.js', 'admin-campaigns.js', 'trends.js', 'admin-whatsapp.js', 'admin-handbook.js', 'admin-desk.js', 'admin-hours.js', 'admin-partners.js', 'team-files.js', 'admin-library.js', 'admin-people.js', 'admin-feed.js', 'admin-rights.js', 'admin-website.js', 'admin-agent.js', 'admin-chat.js', 'admin-seo.js', 'admin-cyber.js', 'admin-crm.js'], manifest: 'admin.webmanifest',
  // Filled by tools/build.mjs with every page of the website, so the panel can name them and notice the ones nobody opens.
  catalogue: [],
  body() {
    return `
<div class="ops" data-ops data-state="checking">
  <script type="application/json" data-admin-catalogue>${JSON.stringify(this.catalogue).replace(/</g, '\\u003c')}</script>
  <script type="application/json" data-admin-people>${JSON.stringify(people)}</script>
  <script type="application/json" data-admin-members>${JSON.stringify(members)}</script>
  <script type="application/json" data-admin-markets>${JSON.stringify(markets)}</script>

  <section class="ops-gate" data-admin-login>
    <div class="ops-gate__world" data-gate-world aria-hidden="true"></div>
    <a class="ops-gate__home" href="index.html"><img src="assets/brand/cerevik-logo-horizontal-dark.webp" alt="CEREVIK, back to the website" width="170" height="45"></a>
    <div class="ops-gate__card">
      <p class="ops-gate__check" data-gate-check><span></span>Checking your session</p>
      <div class="ops-gate__form">
        <p class="ops-tag">${icon('lock')}Private access</p>
        <h1>Cerevik admin</h1>
        <div data-gate-who>
          <p class="ops-gate__lead">Choose your picture to sign in.</p>
          <p class="ops-gate__note" role="status" aria-live="polite" data-gate-note></p>
          <ul class="ops-gate__team">${DOOR.map(([photo, name], i) => `<li><button type="button" data-member="${name}"${i ? '' : ' data-ceo'}><img src="assets/img/team/${photo}-480.webp" alt="" width="480" height="480" decoding="async"><span>${name}</span></button></li>`).join('')}</ul>
          <button type="button" class="ops-gate__doc" data-gate-credentials>${icon('lock')}<span><b>Team credentials</b><small>Only Alvin can open this</small></span>${icon('arrowRight')}</button>
        </div>
        <dialog class="ops-gate__door" data-door aria-labelledby="door-title">
          <form method="dialog" data-door-form>
            <p class="ops-tag">${icon('shield')}Private access</p>
            <h2 id="door-title">For CEREVIK members only</h2>
            <p>Please contact the administration for your login.</p>
            <label for="door-password">Team password</label>
            <span class="ops-gate__field">${icon('lock')}<input id="door-password" name="door" type="password" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" required maxlength="256"></span>
            <button class="ops-gate__go" type="submit"><span>Continue</span>${icon('arrowRight')}</button>
            <p class="ops-gate__message" role="status" aria-live="polite" data-door-message></p>
            <a class="ops-link" href="./">Back to the website</a>
          </form>
        </dialog>
        <form data-admin-form hidden>
          <div class="ops-gate__me"><img data-gate-face src="assets/img/team/alvin-jampazar-480.webp" alt="" width="480" height="480"><p><b data-gate-name></b><small data-gate-hint></small></p><button type="button" class="ops-link" data-gate-back>Back</button></div>
          <div data-gate-user>
            <label for="admin-user">User</label>
            <span class="ops-gate__field"><input id="admin-user" name="user" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="60"></span>
          </div>
          <label for="admin-password">Password</label>
          <span class="ops-gate__field">${icon('fingerprint')}<input id="admin-password" name="password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required maxlength="256"><button type="button" data-password-show aria-pressed="false" aria-label="Show password">${icon('eye')}</button></span>
          <button class="ops-gate__go" type="submit"><span>Open the admin</span>${icon('arrowRight')}</button>
          <p class="ops-gate__message" role="status" aria-live="polite" data-admin-message></p>
        </form>
        <form data-code-form hidden>
          <p class="ops-gate__step"><b data-code-title></b><span data-code-lead></span></p>
          <div class="ops-gate__app" data-code-app hidden>
            <p>1. Open <b>Google Authenticator</b> on your phone. Press <b>+</b>, then <b>Scan a QR code</b>.</p>
            <p>2. Point your phone at this picture. “User Credential” is then saved in the app.</p>
            <div data-code-qr role="img" aria-label="QR code for your authenticator app"></div>
            <details><summary>I cannot scan it</summary><p>If you are on that phone now: <a data-code-link href="#">open the app</a>. Or press + in the app, choose “Enter a setup key”, and type:</p><code data-code-key></code></details>
          </div>
          <label for="admin-code" data-code-label></label>
          <span class="ops-gate__field">${icon('lock')}<input id="admin-code" name="code" type="text" autocomplete="one-time-code" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="40" placeholder="123456" required></span>
          <button class="ops-gate__go" type="submit"><span data-code-go></span>${icon('arrowRight')}</button>
          <p class="ops-gate__message" role="status" aria-live="polite" data-code-message></p>
          <p class="ops-gate__spare" data-code-spare>No phone with you? Type one of your backup codes instead.</p>
          <button type="button" class="ops-link" data-gate-back>Back</button>
        </form>
        <section class="ops-gate__list" data-gate-backup aria-labelledby="gate-backup-title" hidden>
          <header><h2 id="gate-backup-title">Your phone is connected</h2></header>
          <p>Keep these 8 backup codes on paper or in a safe place, not on the same phone. Each one opens the door once when you do not have your phone. They are shown only now.</p>
          <ol data-backup-codes></ol>
          <div class="ops-gate__acts"><button type="button" class="ops-button" data-backup-copy>Copy the codes</button><button type="button" class="ops-button ops-button--main" data-backup-done>I have saved them</button></div>
        </section>
        <section class="ops-gate__list" data-gate-list aria-labelledby="gate-list-title" hidden>
          <header><h2 id="gate-list-title">Team credentials</h2><button type="button" class="ops-button" data-gate-close>Close</button></header>
          <div><table><thead><tr><th scope="col">Name</th><th scope="col">User</th><th scope="col">Password</th><th scope="col" aria-label="Delete"></th></tr></thead><tbody data-gate-rows></tbody></table></div>
          <p class="ops-gate__said" role="status" aria-live="polite" data-gate-said></p>
          <p>It closes by itself after 3 minutes.</p>
        </section>
        <ul class="ops-gate__facts"><li>${icon('shield')}Encrypted sign-in</li><li>${icon('clock')}Signs out after 8 hours</li><li>${icon('eye')}Every try is logged</li></ul>
      </div>
    </div>
  </section>

  <div class="ops-room" data-admin-dashboard hidden>
    <aside class="cr-menu" id="cr-menu" data-menu>
      <a class="cr-brand" href="#home" aria-label="CEREVIK admin, home">${symbol}<span><b>CEREVIK</b><i>Admin</i></span></a>
      <nav class="cr-group" aria-label="Pages of the admin">${MENU.map(m => m.pages ? fold(m) : entry(m, true)).join('')}</nav>
      <div class="cr-menu__foot">
        <p class="ops-clock"><span class="ops-live" data-live aria-hidden="true"></span><time data-clock>--:--:--</time><i>Philippines</i></p>
        <a href="index.html">${icon('globe')}<span>Open the website</span></a>
        <button type="button" data-admin-logout><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H14M10 12h10M17 8.5l3.5 3.5-3.5 3.5"/></svg><span>Sign out</span></button>
      </div>
    </aside>
    <button class="cr-shade" type="button" data-menu-close aria-label="Close the menu" tabindex="-1" hidden></button>
    <div class="cr-main">
    <header class="cr-top">
      <button class="cr-open" type="button" data-menu-open aria-controls="cr-menu" aria-expanded="false">${line('M4.5 7h15M4.5 12h15M4.5 17h15')}<span>Menu</span><b data-menu-dot hidden></b></button>
      <h1 data-title tabindex="-1">Home</h1>
      <div class="cr-top__side">
        <a class="hr-clock" href="#hours" data-hours-clock hidden></a>
        ${langButton}
        <div class="ops-seg" role="group" aria-label="Period" data-period hidden>${[7, 30, 90].map(d => `<button type="button" data-days="${d}" aria-pressed="${d === 30}" aria-label="Last ${d} days">${d}<span> days</span></button>`).join('')}</div>
        <button class="ops-icon" type="button" data-refresh aria-label="Refresh now">${line('M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4.5V9H15')}</button>
        <button class="ops-icon ops-bell" type="button" data-bell aria-haspopup="dialog" aria-expanded="false" aria-controls="ops-alerts" aria-label="Notifications"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 2H4.2zM10 21h4"/></svg><b data-bell-count hidden></b></button>
      </div>
    </header>
    <p class="ops-error" role="alert" data-admin-error hidden></p>
    <div class="hr-ask" role="region" aria-label="Your working time" data-hours-ask hidden></div>

    ${sheet('home', `<div class="pp-dash" data-dash>
        <section class="pp-hero" data-dash-me aria-label="You"><p class="cr-wait"><span></span>Opening your dashboard</p></section>
        <div data-dash-slot="time"></div>
        <section class="pp-box" data-dash-tasks aria-labelledby="pp-tasks-title" hidden></section>
        <section class="pp-box" data-dash-news aria-labelledby="pp-news-title" hidden></section>
        <div data-dash-slot="chat"></div>
      </div>
      <div class="cr-home" data-home>
        <section class="cr-first" data-home-first aria-live="polite"><p class="cr-wait"><span></span>Looking at what is new</p></section>
        <section class="cr-then" data-home-then hidden><h2>After that</h2><ol></ol></section>
        <section class="cr-now" aria-labelledby="cr-now-title"><h2 id="cr-now-title">Right now</h2><div data-home-now></div></section>
        <section class="cr-want" aria-labelledby="cr-want-title"><h2 id="cr-want-title">What do you want to do?</h2><ul>${[['chat', 'talk', 'Write to the team'], ['agent', 'agent', 'Ask the AI agent'], ['handbook', 'book', 'Learn our services'], ['tasks', 'tasks', 'See the tasks of the team'], ['report', 'report', 'Write a sales report'], ['social/write', 'calendar', 'Write a post'], ['trends', 'bolt', 'Find an idea'], ['ads', 'megaphone', 'Prepare an ad'], ['messages', 'mail', 'Read my messages'], ['analytics', 'chart', 'See my visitors']].map(([to, sign, text]) => `<li><a href="#${to}"${to === 'agent' ? ' data-ask-agent' : ''}>${SIGN[sign]}<span>${text}</span>${icon('arrowRight')}</a></li>`).join('')}</ul></section>
      </div>
      <p class="ops-call" data-notify-call hidden>${BELL}<span><b>Alerts are off on this device.</b> Switch them on and your phone or computer tells you when somebody writes to you.</span><a class="ops-button ops-button--main" href="#settings/alerts">Switch on alerts</a></p>`)}

    ${sheet('chat', '<div data-team-chat><p class="cr-wait"><span></span>Opening the team chat</p></div>')}

    ${sheet('team', '<div class="pp-room"><div class="pp" data-people><p class="cr-wait"><span></span>Opening the pages of the team</p></div><aside class="pf" data-ai-feed aria-label="AI videos and news"></aside></div>')}

    ${sheet('cyber', '<div data-cyber></div>')}
    ${sheet('seo', '<div data-seo-studio></div>')}

    ${sheet('agent', agentPage(SIGN))}

    ${sheet('messages', `${panel({ id: 'inbox', title: 'Inbox', note: '<span data-inbox-status role="status"></span>', tools: '<a class="ops-button" href="/api/admin/backup" download data-backup>Save a copy</a><div class="ops-seg" role="group" aria-label="Inbox folder"><button type="button" data-inbox-view="inbox" aria-pressed="true">Inbox</button><button type="button" data-inbox-view="trash" aria-pressed="false">Trash</button></div>', body: '<div class="ops-inbox" data-admin-enquiries></div><p class="ops-note">Trash can be restored for up to 30 days, unless you delete it forever. Enquiries are kept for up to 90 days. “Email sent” means the mail service accepted the notification. The website keeps a second copy of every message in your private storage. “Save a copy” puts all messages in one table on this device, without the attached files. <span data-backup-note></span></p>' })}`)}

    ${sheet('partnerships', '<div class="pt" data-partners><p class="cr-wait"><span></span>Opening the applications</p></div>')}

    ${sheet('handbook', `<div class="hb" data-hb><p class="cr-wait"><span></span>Opening your handbook</p></div>
      <p class="sr-only" role="status" aria-live="polite" data-hb-say></p>`)}

    ${sheet('hours', '<div class="hr" data-hours><p class="cr-wait"><span></span>Opening the hours</p></div>')}

    ${sheet('crm', '<div class="crm" data-crm><p role="status">Opening the sales workspace…</p></div>')}

    ${sheet('tasks', '<div class="dk" data-desk="tasks"><p class="cr-wait"><span></span>Opening the tasks</p></div>')}

    ${sheet('report', '<div class="dk" data-desk="report"><p class="cr-wait"><span></span>Opening the report</p></div>')}

    ${sheet('social', `${postPlanner(false)}
      <section class="lb" data-leaf="assets" data-library aria-label="Assets" hidden>
        <label class="lb-drop" data-library-drop><input type="file" data-library-files accept="image/*,video/mp4,video/quicktime,video/webm" multiple>${icon('plus')}<span><b>Add pictures and videos</b><i>Up to 200 MB each. Only people who can open this page see them.</i></span></label>
        <ul class="lb-way" data-library-way aria-live="polite"></ul>
        <div class="lb-tools"><label class="lb-find">${icon('search')}<input type="search" data-library-find placeholder="Find by name" aria-label="Find by name" autocomplete="off" spellcheck="false"></label>
          <div class="ops-post__types" role="group" aria-label="What to show"><button type="button" data-library-kind="" aria-pressed="true">All</button><button type="button" data-library-kind="image" aria-pressed="false">Pictures</button><button type="button" data-library-kind="video" aria-pressed="false">Videos</button></div>
          <button type="button" class="ops-button lb-bin" data-library-bin aria-pressed="false">${BIN}<span>Trash</span><b data-library-count hidden></b></button>
          <p class="lb-space" data-library-space></p></div>
        <p class="ops-notify__say" role="status" aria-live="polite" data-library-say></p>
        <div class="lb-trash" data-library-trash hidden><p></p><button type="button" class="ops-button ops-button--bad" data-library-empty>Empty trash</button></div>
        <div class="lb-wall" data-library-grid></div>
        <template data-library-sign>${BIN}</template>
      </section>`)}

    ${sheet('social2', postPlanner(true))}

    ${sheet('trends', `${panel({ id: 'trends', cls: 'ops-trends', title: 'Trends', body: trendsBlock(true) })}`)}

    ${sheet('ads', `${panel({ id: 'campaigns', cls: 'camp', title: 'Paid ads', body: `<div data-camp data-view="list">
        <div hidden data-camp-symbol>${symbol}</div><div hidden>${['search', 'play', 'image', 'eye', 'plus', 'copy', 'megaphone', 'grid', 'bolt', 'mail', 'globe', 'users', 'heart', 'message', 'youtube', 'instagram', 'facebook', 'linkedin', 'tiktok', 'arrowUpRight', 'arrowRight', 'arrowDown', 'sparkles', 'close', 'layers', 'check'].map(name => `<span data-i="${name}">${icon(name)}</span>`).join('')}</div>
        <div data-camp-room><p class="ops-empty">Opening your ads</p></div>
      </div>` })}`)}

    ${sheet('landing', `<section class="cr-convert" aria-label="Landing page performance" data-landing-overview></section><div class="cr-lands">
      ${landings.map(landingCard).join('\n      ')}
      </div>
      <p class="sr-only" role="status" aria-live="polite" data-landing-say></p>
      <details class="cr-how cr-ask" data-landing-ask><summary>${icon('search')}How to bring people to these pages</summary><div>
        <section><h3>Ask Google to come sooner</h3><ol><li>Press <b>Copy link</b> on the page above.</li><li>Open <a class="ops-link" href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Search Console${icon('arrowUpRight')}</a></li><li>Put the link into the field at the top and press Enter.</li><li>Press <b>Request indexing</b>. Do the same for the Arabic page.</li></ol><p>Google also finds the pages by itself, through the sitemap of your website. It decides when it comes and where it shows them.</p></section>
        <section><h3>Send people there yourself</h3><p>For organic social posts, open Copy social campaign link on a card, choose the channel and language, then copy the URL. Tagged visits appear on the card once measured; consenting visits can also appear in Google Analytics Traffic acquisition. Use the ordinary Copy link for other sharing. An ad works best when it says the same as the page it opens.</p></section>
        <section><h3>What the numbers mean</h3><p>Quote requests are saved form enquiries in your inbox, excluding Trash and spam. Measured visits exclude robots, your own devices and opt-outs. Contact intent is a measured visit with a form start, form submission or contact tap. WhatsApp taps are not sent messages. Requests can also come from unmeasured visitors, so they are reported separately rather than divided by the measured audience.</p></section>
      </div></details>`)}

    ${sheet('analytics', `${leaf('visitors', `${panel({ id: 'guests', cls: 'ops-guests', title: '<span data-guest-title>Visitors today</span>', tools: `<div class="ops-daypick"><button type="button" class="ops-icon ops-icon--sm" data-guest-step="-1" aria-label="Day before">${line('M14.5 6 8.5 12l6 6')}</button><label class="sr-only" for="ops-guest-date">Choose a day</label><input id="ops-guest-date" type="date" data-guest-day><button type="button" class="ops-icon ops-icon--sm" data-guest-step="1" aria-label="Day after">${line('m9.5 6 6 6-6 6')}</button></div>`, body: `<div class="ops-guests__top"><p class="ops-day__number"><strong data-guest-total>0</strong><span data-guest-unit>visitors</span></p><dl class="ops-facts" data-guest-facts></dl></div>
      <div class="ops-guests__table" role="table" aria-label="Visitors of this day, the newest first">
        <div class="ops-guests__head" role="row">${['Visitor', 'Time', 'Pages in order, with the time on each', 'Left from', 'AI agent', 'WhatsApp'].map(t => `<span role="columnheader">${t}</span>`).join('')}</div>
        <div data-guests role="rowgroup"></div>
      </div>
      <button type="button" class="ops-link" data-guest-all hidden></button>
      <p class="ops-note" data-guest-note></p>` })}
    <section class="ops-hero" id="overview" aria-label="Overview">
      <div class="ops-hero__world" data-room-world>
        <canvas data-globe role="img" aria-label="Globe with the countries your visitors came from. The same numbers are in the list of countries."></canvas>
        <p class="ops-tip" data-globe-tip hidden></p>
        <div class="ops-seg ops-hero__switch" role="group" aria-label="World view"><button type="button" data-world="globe" aria-pressed="true">Globe</button><button type="button" data-world="map" aria-pressed="false">Map</button></div>
      </div>
      <div class="ops-hero__figures">
        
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
    </section>`)}
    ${leaf('days', `<div class="ops-row ops-row--audience" id="days">
      ${panel({ cls: 'ops-days', title: 'Audience by day', note: '<span data-days-note></span>', tools: '<button type="button" class="ops-link" data-table="days" aria-expanded="false">Show as table</button>', body: `<p class="ops-sum"><strong data-period-total>0</strong> <span data-period-sum></span></p><div class="ops-return" data-return hidden><dl class="ops-facts" data-return-facts></dl><p class="ops-note" data-return-note></p></div><div class="ops-chart" data-chart="days" tabindex="0" role="group" aria-label="Audience by day. Use the left and right arrow keys to choose a day."></div><div class="ops-table-wrap" data-table-for="days" hidden></div>
        <div class="ops-hours"><div class="ops-hours__head"><p class="ops-label">When people visit</p><p data-hours-note></p></div><div class="ops-heat" data-heat role="img"></div></div>` })}
      ${panel({ cls: 'ops-day', title: '<span data-day-title>Today</span>', tools: `<div class="ops-daypick"><button type="button" class="ops-icon ops-icon--sm" data-day-step="-1" aria-label="Day before"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></button><label class="sr-only" for="ops-date">Choose a day</label><input id="ops-date" type="date" data-day-input><button type="button" class="ops-icon ops-icon--sm" data-day-step="1" aria-label="Day after"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg></button></div>`, body: `<div class="ops-day__body" data-day aria-live="polite">
        <div class="ops-day__top"><p class="ops-day__number"><strong data-day-audience>0</strong><span data-day-unit>people</span></p><p class="ops-delta" data-day-delta></p></div>
        <dl class="ops-facts" data-day-facts></dl>
        <div class="ops-day__hours"><p class="ops-label">Hour by hour</p><p class="ops-legend"><span class="is-day" data-day-key>This day</span><span class="is-before">The day before</span></p><button type="button" class="ops-link" data-table="hours" aria-expanded="false">Show as table</button></div>
        <div class="ops-chart ops-chart--hours" data-chart="hours"></div><div class="ops-table-wrap" data-table-for="hours" hidden></div>
        <div class="ops-day__lists"><div><p class="ops-label">Most opened that day</p><ol class="ops-bars" data-day-pages></ol></div><div><p class="ops-label">Where they came from</p><ol class="ops-bars" data-day-countries></ol></div></div>
      </div>` })}
    </div>`)}
    ${leaf('countries', `${panel({ id: 'audience', cls: 'ops-places', title: 'Audience by country', note: '<span data-places-period></span>', body: `<p class="ops-places__early" data-places-early hidden></p>
      <dl class="ops-facts" data-places-facts></dl>
      <div class="ops-places__table" role="table" aria-label="Visitors and leads by country">
        <div class="ops-places__head" role="row">${['Country', 'Visitors', 'Went to contact you', 'Leads', 'Looked at most after Home'].map(t => `<span role="columnheader">${t}</span>`).join('')}</div>
        <div data-places role="rowgroup"></div>
      </div>
      <button type="button" class="ops-link" data-places-all hidden></button>
      <p class="ops-places__none" data-places-none></p><p class="ops-note" data-places-note></p>` })}`)}
    ${leaf('pages', `<section class="ops-signals" id="signals" aria-labelledby="signals-title">
      <header class="ops-panel__head"><h2 id="signals-title">What works, and what needs work</h2><p class="ops-panel__note" data-signals-note></p></header>
      <div class="ops-signals__grid">
        <div class="ops-signals__col" data-tone="strong"><h3>${icon('arrowUp')}Strong</h3><ul data-signals="strong"></ul></div>
        <div class="ops-signals__col" data-tone="weak"><h3><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>Needs work</h3><ul data-signals="weak"></ul></div>
        <div class="ops-signals__col" data-tone="news"><h3>${icon('bolt')}Good to know</h3><ul data-signals="news"></ul></div>
      </div>
    </section>
    ${panel({ id: 'pages', title: 'All your pages', note: '<span data-pages-note></span>', tools: `<div class="ops-chips" role="group" aria-label="Show pages">${[['all', 'All'], ['strong', 'Strong'], ['weak', 'Needs work'], ['quiet', 'Almost unseen'], ['unseen', 'No visitors']].map(([k, t]) => `<button type="button" data-filter="${k}" aria-pressed="${k === 'all'}">${t}<b data-filter-count="${k}"></b></button>`).join('')}</div>`, body: `<div class="ops-pages" role="table" aria-label="Pages of the website">
        <div class="ops-pages__head" role="row">${[['audience', 'Page'], ['status', 'State'], ['audience', 'People'], ['time', 'Time on page'], ['depth', 'How far down'], ['leave', 'Left here'], ['change', 'Change']].map(([k, t], i) => `<span role="columnheader">${i > 1 ? `<button type="button" data-sort="${k}"${k === 'audience' ? ' aria-pressed="true"' : ' aria-pressed="false"'}>${t}</button>` : t}</span>`).join('')}</div>
        <div data-pages></div>
      </div><button type="button" class="ops-link ops-pages__all" data-pages-all hidden></button>` })}`)}
    ${leaf('activity', `<div class="ops-row ops-row--activity" id="activity">
      ${panel({ cls: 'ops-feed', title: 'Live activity', note: '<span data-feed-note></span>', body: '<ol class="ops-feed__list" data-feed tabindex="0" aria-label="Latest activity on the website"></ol>' })}
      <div class="ops-stack">
        ${panel({ cls: 'ops-path', title: 'From visit to enquiry', body: '<ol class="ops-funnel" data-funnel></ol>' })}
        <div class="ops-row ops-row--half">
          ${panel({ cls: 'ops-sources', title: 'Where visits come from', body: '<ol class="ops-bars" data-list="sources"></ol>' })}
          ${panel({ cls: 'ops-devices', title: 'Devices', body: '<ol class="ops-bars" data-list="devices"></ol>' })}
        </div>
      </div>
    </div>
    <details class="ops-panel ops-more"><summary><span>All clicks and form activity</span>${icon('plus')}</summary><div class="ops-table-wrap"><table class="ops-table"><thead><tr><th scope="col">Action</th><th scope="col">Page</th><th scope="col">Detail</th><th scope="col">Count</th></tr></thead><tbody data-admin-actions></tbody></table></div></details>`)}
    <details class="cr-how"><summary>${icon('shield')}How people are counted</summary><p>Only people who touch a page are counted: no robots, and never your own devices. They are never counted by name. The same person on the same day counts once; on another day they count again, as a returning visitor. New and returning can only be told apart for visitors who press Accept on the cookie question. A visitor who presses Decline is not counted any further. Browsers that block analytics are not counted. A day runs from midnight to midnight in the Philippines. <span data-coverage></span></p></details>`)}

    ${sheet('settings', `${leaf('members', panel({ id: 'rights', cls: 'cr-rights', title: 'Who can open what', body: `<div data-rights>
        <p class="cr-rights__lead">These four pages are only for you. Switch one on for a member, and they see it in their menu within seconds. Switch it off, and it is gone again. Nobody but you can do this.</p>
        <div class="cr-rights__head" aria-hidden="true"><span>Your team</span>${GIVEN.map(id => `<span>${SIGN[SHEETS[id].icon]}${SHEETS[id].name}</span>`).join('')}</div>
        <ul class="cr-rights__team" data-rights-list data-pages="${GIVEN.map(id => `${id}:${SHEETS[id].name}`).join('|')}"><li class="cr-wait"><span></span>Opening the team</li></ul>
        <p class="ops-notify__say" role="status" aria-live="polite" data-rights-say></p>
        <div class="cr-rights__more"><section><h3>What a member can do there</h3><dl>${GIVEN.map(id => `<div><dt>${SHEETS[id].name}</dt><dd>${GIVES[id]}</dd></div>`).join('')}</dl></section>
          <section><h3>Asking the agent is for everybody</h3><p>The green button <b>Ask the agent</b> is there for the whole team, with the same voice as yours. The agent tells a member nothing about pages that are closed for them. Each member has ${QUESTIONS.each} questions a day, the team ${QUESTIONS.team} together, and at least ${QUESTIONS.all - QUESTIONS.team} always stay for you.</p></section></div>
      </div>` }))}
    ${leaf('alerts', `${panel({ id: 'alerts', cls: 'ops-notify', title: 'Alerts', note: 'What reaches you without opening this page', tools: '<button type="button" class="ops-button" data-notify-test>Send me a test</button>', body: `<div class="ops-notify__grid" data-notify>
        <section class="ops-notify__device"><h3>${BELL}<span data-notify-state>Checking this device</span></h3><p data-notify-note></p><button type="button" class="ops-button ops-button--main" data-notify-on hidden>Switch on alerts</button><ul class="ops-notify__devices" data-notify-devices></ul></section>
        <section><h3>${icon('clock')}<span>Report about your visitors</span></h3><div class="ops-seg" role="group" aria-label="Report"><button type="button" data-notify-report="daily" aria-pressed="false">Every morning</button><button type="button" data-notify-report="weekly" aria-pressed="false">Every Monday</button><button type="button" data-notify-report="off" aria-pressed="false">Off</button></div><p>Comes shortly after 8:00, Philippine time: how many people, from where, what they opened, and what to fix first.</p>
          <h3>${icon('mail')}<span>Email</span></h3><p data-notify-mail></p><form class="ops-notify__key" data-notify-key hidden><label for="ops-mail-key">Resend key</label><span><input id="ops-mail-key" type="password" autocomplete="off" spellcheck="false" placeholder="re_…" maxlength="130" required><button type="submit" class="ops-button">Connect</button></span><a class="ops-link" href="https://resend.com/api-keys" target="_blank" rel="noopener noreferrer">Get the key at resend.com${icon('arrowUpRight')}</a></form><button type="button" class="ops-link" data-notify-unlink hidden>Disconnect Resend</button></section>
        <section class="ops-notify__sent"><h3>${icon('bolt')}<span>Sent lately</span></h3><ol data-notify-log></ol></section>
        <p class="ops-notify__say" role="status" aria-live="polite" data-notify-say></p>
      </div>` })}`)}
    ${leaf('whatsapp', `${panel({ id: 'whatsapp', cls: 'wag', title: 'WhatsApp agent', note: '<span data-wag-state>Checking</span>', body: `<div class="wag__grid" data-wag>
        <section class="wag__try" aria-labelledby="wag-try"><h3 id="wag-try">Try it</h3><p>Write like a client, in any language. Nothing is sent or saved.</p>
          <div class="wag__phone"><ol data-wag-talk aria-live="polite"></ol><form data-wag-form><label class="sr-only" for="wag-say">Your message as a client</label><input id="wag-say" autocomplete="off" maxlength="600" placeholder="Write as a client" required><button type="submit" class="ops-button ops-button--main">Send</button></form></div>
          <div class="wag__note"><h4>What you would find in Messages</h4><p data-wag-note>Nothing yet.</p><button type="button" class="ops-link" data-wag-again hidden>Start again</button></div>
        </section>
        <section class="wag__link" aria-labelledby="wag-link"><h3 id="wag-link">Your number</h3><div data-wag-link></div><p class="ops-notify__say" role="status" aria-live="polite" data-wag-say></p></section>
      </div>` })}`)}
    ${leaf('security', `${panel({ id: 'access', title: 'Who opened this admin', body: '<dl class="ops-facts" data-access-facts></dl><div class="ops-access-tools" data-access-tools><div class="ops-seg" role="group" aria-label="Login history view"><button type="button" data-access-view="recent" aria-pressed="true">History</button><button type="button" data-access-view="archive" aria-pressed="false">Archive</button></div><div class="ops-access-actions"><label class="ops-access-all"><input type="checkbox" data-access-all> Select all</label><button type="button" class="ops-button ops-button--bad" data-access-action disabled>Delete selected</button></div><p class="ops-note" data-access-note>Deleted entries move to Archive. Security records stay intact.</p><p class="ops-note" role="status" data-access-status></p></div><ol class="ops-log" data-access-log></ol><button type="button" class="ops-button" data-logout-all>Sign out on every device</button>' })}`)}`)}

    <footer class="cr-foot"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></footer>
    </div>

    ${agentDock}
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
// A landing page is opened from an ad or from Google, so nobody has to notice that it is quiet: it has a sheet of its own in the panel.
export const catalogueEntry = page => ({ path: page.path === 'index.html' ? '/' : '/' + page.path.replace(/\.html$/, ''), name: page.landing ? page.landing.source : NAMES[page.path] || page.title.split(/ — | \| /)[0], kind: page.landing ? 'landing' : pageKind(page.path) });
