/* The pages of the admin: one page at a time, each with its own address behind the # (/admin#social, /admin#social/posts), so a refresh,
   the back button and a bookmark lead to the same place. Addresses from before (#inbox, #campaigns …) stand in old alerts and still work.
   The front page is here too. It shows only what the other parts report with `tell`; nothing on it is made up. */
(() => {
  'use strict';
  const ops = document.querySelector('[data-ops]'); if (!ops) return;
  const $ = (s, c = ops) => c.querySelector(s), $$ = (s, c = ops) => [...c.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v); } n.append(...kids.flat().filter(Boolean)); return n; };
  const sheets = new Map($$('[data-sheet]').map(s => [s.dataset.sheet, s])), partsOf = id => id === 'ads' ? ['overview', 'mine', 'boost', 'email', 'connect', 'edit'] : (sheets.get(id).dataset.parts || '').split(' ').filter(Boolean);
  const BEFORE = { overview: 'analytics/visitors', signals: 'analytics/pages', campaigns: 'ads', instagram: 'social/write', alerts: 'settings/alerts', audience: 'analytics/countries', days: 'analytics/days', pages: 'analytics/pages', activity: 'analytics/activity', inbox: 'messages', access: 'settings/security' };
  let at = '', part = '', more = '';
  /* The closed pages: the server says which of them this member may open (server/rights.mjs), and refuses the others itself. Until it has
     said so, everything is hidden behind the sign-in anyway, and the address stays as it is. */
  const CLOSED = ['social', 'social2', 'ads', 'settings', 'agent', 'partnerships', 'seo', 'cyber', 'reach']; let mine = null; const may = id => !CLOSED.includes(id) || Boolean(mine?.includes(id)), shut = id => mine !== null && !may(id);
  /** Settings is for the CEO alone, so whoever may open it is him. */
  const owner = () => may('settings');

  /** 'inbox' → ['messages', '', '']. A name nobody knows leads to the front page. The handbook has pages inside its parts
      (#handbook/services/seo); whatever stands after the part is the third value. */
  function find(address) {
    const [id, name, ...rest] = (BEFORE[address] || address).split('/'); if (!sheets.has(id) || shut(id)) return ['home', '', ''];
    const parts = partsOf(id), known = parts.includes(name), inside = rest.join('/');
    return [id, known ? name : parts[0] || '', known && sheets.get(id).hasAttribute('data-deep') && /^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(inside) ? inside : ''];
  }
  const write = (id, name, inside = '') => inside ? `#${id}/${name}/${inside}` : name && name !== partsOf(id)[0] ? `#${id}/${name}` : `#${id}`;
  // Where somebody was on a long page of the handbook, so that the back button leads to the same card again.
  const spots = new Map(); let clicked = false; addEventListener('click', event => { clicked = Boolean(event.target.closest('a[href^="#"]')); if (clicked) { seen = scrollY; setTimeout(() => { clicked = false; }, 400); } }, true);
  const here = () => write(at, part, more); let seen = 0; addEventListener('scroll', () => { seen = scrollY; }, { passive: true });
  function show(id, name, inside = '', { quiet = false } = {}) {
    const moved = id !== at || name !== part || inside !== more, turned = id !== at, back = moved && !turned && !clicked && sheets.get(id).hasAttribute('data-deep'); clicked = false; if (moved && at) spots.set(here(), seen); at = id; part = name; more = inside;
    sheets.forEach((s, k) => { s.hidden = k !== id; }); const sheet = sheets.get(id); sheet.dataset.at = name;
    $$('[data-leaf]', sheet).forEach(l => { l.hidden = l.dataset.leaf !== name; });
    $$('[data-part]', sheet).forEach(a => { if (a.dataset.part === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-to]').forEach(a => { if (a.dataset.to === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (turned) { unfold(foldOf(id)); sums(); }
    $('[data-title]').textContent = sheet.dataset.name; $('[data-period]').hidden = !['analytics', 'landing'].includes(id); document.title = `${sheet.dataset.name} · Cerevik admin`;
    if (moved) { scrollTo(0, 0); if (turned && !quiet) $('[data-title]').focus({ preventScroll: true }); document.dispatchEvent(new CustomEvent('cerevik:page', { detail: { page: id, part: name, more } })); if (back) scrollTo(0, spots.get(here()) || 0); }
  }
  function route(quiet) {
    menu(false); const address = location.hash.slice(1); if (address === 'ops-alerts') return;
    const found = find(address), clean = write(...found); if (address && location.hash !== clean) history.replaceState(null, '', clean);
    show(...found, { quiet });
  }
  addEventListener('hashchange', () => route());
  /** Opens a page, by its address or by the name of a section from before. */
  function open(address) { const found = find(address), to = write(...found); if (location.hash !== to && (location.hash || to !== '#home')) history.pushState(null, '', to); clicked = true; show(...found); clicked = false; }
  /** Takes what the server allows. Gives false when a page was taken away: the panel then starts again, so that nothing of it stays here. */
  function allow(list) {
    if (!Array.isArray(list)) return true;
    if (mine && mine.some(id => !list.includes(id))) { ops.dataset.state = 'checking'; location.reload(); return false; }
    const added = CLOSED.filter(id => list.includes(id) && !mine?.includes(id)), begun = mine !== null; mine = list;
    for (const id of CLOSED) $$(`[data-to="${id}"], [data-for="${id}"], .cr-want a[href^="#${id}"]:not([data-ask-agent])`).forEach(a => { (a.closest('.cr-want li') || a).hidden = shut(id); });
    folds.forEach(f => { f.hidden = $$('[data-to]', f).every(a => a.hidden); }); sums();
    ops.toggleAttribute('data-owner', owner());
    if (shut(at)) { history.replaceState(null, '', '#home'); route(true); }
    if (begun && added.length) document.dispatchEvent(new CustomEvent('cerevik:may', { detail: added }));
    return true;
  }
  /** For the ads, which open their own rooms: writes the address of the room that is open now. */
  function mark(id, name, replace = false) { if (id !== at || name === part) return; part = name; sheets.get(id).dataset.at = name; history[replace ? 'replaceState' : 'pushState'](null, '', write(id, name)); }

  // ── The groups of the menu: one is open at a time, at first the one that holds the page you are on ──
  const folds = $$('[data-fold]'), topOf = f => $('.cr-fold__top', f), foldOf = id => folds.find(f => $(`[data-to="${id}"]`, f)), shines = new Set(folds.filter(f => topOf(f).classList.contains('cr-shine')));
  function turn(f, on) { f.classList.toggle('is-open', on); topOf(f).setAttribute('aria-expanded', String(on)); if (shines.has(f)) topOf(f).classList.toggle('cr-shine', !on); }
  /** Opens one group and closes the others. A page that stands alone leaves them as they are, so that nothing moves under the pointer. */
  function unfold(f) { if (f) folds.forEach(x => turn(x, x === f)); }
  folds.forEach(f => topOf(f).addEventListener('click', () => { if (f.classList.contains('is-open')) turn(f, false); else unfold(f); sums(); }));
  /** A closed group shows how much waits inside it. */
  function sums() {
    for (const f of folds) {
      const on = $$('[data-to]:not([hidden]) b:not([hidden])', f), n = on.reduce((sum, b) => sum + (parseInt(b.textContent, 10) || 0), 0), sum = $('[data-fold-sum]', f);
      const text = n > 99 ? '99+' : String(n), hide = !n || f.classList.contains('is-open');
      if (sum.hidden !== hide) sum.hidden = hide; if (sum.textContent !== text) sum.textContent = text;
      sum.classList.toggle('is-calm', on.every(b => b.matches('[data-tasks-badge], [data-report-badge]')));
    }
  }

  // ── The menu on a phone ──
  const side = $('[data-menu]'), shade = $('[data-menu-close]'), button = $('[data-menu-open]');
  function menu(on) { if (ops.classList.contains('has-menu') === on) return; if (on) { unfold(foldOf(at)); sums(); } ops.classList.toggle('has-menu', on); shade.hidden = !on; button.setAttribute('aria-expanded', String(on)); if (on) ($('[aria-current]', side) || $('a', side)).focus({ preventScroll: true }); else if (side.contains(document.activeElement)) button.focus({ preventScroll: true }); }
  button.addEventListener('click', () => menu(true)); shade.addEventListener('click', () => menu(false));
  side.addEventListener('click', event => { if (event.target.closest('a')) menu(false); }); addEventListener('keydown', event => { if (event.key === 'Escape') menu(false); });
  // On the phone the menu is closed, so its button carries a dot while something in it is new. Open tasks and reports are only counted, they are not news.
  const marks = $$('b', side).filter(b => b.closest('[data-to]') && !b.matches('[data-tasks-badge], [data-report-badge]')), dot = () => { $('[data-menu-dot]').hidden = marks.every(b => b.hidden); };
  const news = $('[data-trends-badge]'), reports = () => { const n = news.hidden ? 0 : Number(news.textContent) || 0; tell('trends', { todo: n ? [{ rank: 40, title: n === 1 ? 'Your team sent you a trend' : `Your team sent you ${n} trends`, text: 'Have a look and mark the good ones.', button: 'See what they sent', to: 'trends/team' }] : [] }); };
  new MutationObserver(() => { dot(); reports(); sums(); }).observe(side, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });

  // ── The front page ──
  const told = new Map(), WAIT = { site: '', posts: 'social', ads: 'ads' }; let patient = true;
  /** `todo`: { rank, title, text, button, to or on }, the smallest rank first. `now`: { rank, name, value, note, to }. */
  function tell(who, { todo = [], now = [] }) { told.set(who, { todo, now }); front(); }
  const doIt = (t, main) => el(t.on ? 'button' : 'a', { class: `ops-button${main ? ' ops-button--main' : ''}`, ...(t.on ? { type: 'button', onclick: t.on } : { href: `#${t.to}` }) }, t.button);
  let drawn = '';
  function front() {
    if (patient && !Object.entries(WAIT).every(([k, page]) => told.has(k) || !may(page))) return;
    const all = [...told.values()], todo = all.flatMap(t => t.todo).sort((a, b) => a.rank - b.rank), now = all.flatMap(t => t.now).sort((a, b) => a.rank - b.rank);
    const key = JSON.stringify([todo, now]); if (key === drawn) return; drawn = key;
    const [one, ...rest] = todo;
    $('[data-home-first]').replaceChildren(...(one ? [el('p', { class: 'cr-first__tag', text: 'Do this first' }), el('h2', { text: one.title }), one.text && el('p', { text: one.text }), doIt(one, true)] : [el('p', { class: 'cr-first__tag', text: 'All done' }), el('h2', { text: 'Nothing needs you right now' }), el('p', { text: 'New messages and problems appear here by themselves.' })]).filter(Boolean));
    $('[data-home-then]').hidden = !rest.length; $('[data-home-then] ol').replaceChildren(...rest.slice(0, 4).map(t => el('li', {}, el('div', {}, el('b', { text: t.title }), t.text && el('p', { text: t.text })), doIt(t))));
    $('[data-home-now]').replaceChildren(...now.map(n => el('a', { href: `#${n.to}` }, el('span', { text: n.name }), el('strong', { text: n.value }), el('small', { text: n.note || '' }))));
  }
  document.addEventListener('cerevik:panel', () => { document.dispatchEvent(new CustomEvent('cerevik:page', { detail: { page: at, part, more } })); setTimeout(() => { patient = false; front(); }, 5000); });

  (window.CEREVIK = window.CEREVIK || {}).pages = { open, mark, tell, allow, may, owner, at: () => at };
  route(true);
})();
