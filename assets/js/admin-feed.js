/* Beside the Team pages: popular AI videos, AI news, and a player that goes on by itself (server/ai-feed.mjs).
   It stands outside of what admin-people.js draws again, so a video keeps playing when somebody posts, likes or looks at another member.
   Nothing of YouTube's player is loaded before somebody presses play. Titles are always written as text, never as HTML. */
(() => {
  'use strict';
  const ops = document.querySelector('[data-ops]'), box = document.querySelector('[data-ai-feed]'); if (!ops || !box) return;
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat(3).filter(x => x || x === 0)); return n; };
  const SIGNS = { play: 'M8.5 5.5v13l10-6.5z', fire: 'M12 20.5c-3.6 0-6-2.4-6-5.7 0-2.6 1.6-4.3 3-6 .3 1.5 1 2.3 1.9 2.7-.3-3 .7-5.8 3.1-8 .2 3 4 5.3 4 10.3 0 4-2.4 6.7-6 6.7z', news: 'M4.5 5.5h12v13h-10a2 2 0 0 1-2-2zM16.5 9.5h3v7a2 2 0 0 1-2 2h-1M7.5 9h6M7.5 12h6M7.5 15h4', screen: 'M3.5 5.5h17v11h-17zM8.5 20h7M12 16.5V20' };
  const ico = name => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); for (const [k, v] of Object.entries({ class: 'ico', viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); p.setAttribute('d', SIGNS[name]); s.append(p); return s; };
  const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }), DAY = 86400000, FEW = 4, MANY = 10, NEXT = 14;
  const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Manila' });
  const ago = ts => { const m = Math.max(0, Math.floor((Date.now() - ts) / 60000)); return m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : m < 10080 ? `${Math.floor(m / 1440)} d ago` : date.format(ts); };
  const facts = v => [v.by, v.views > 0 && `${short.format(v.views)} views`, ago(v.created)].filter(Boolean).join(' · ');

  let state = null, page = '', timer = 0, looks = 0, turn = 0, model = 'all', now = '', playing = false, open = { hot: false, news: false }, drawn = '';

  /** The small picture of a video. YouTube answers a missing large one with a grey picture 120 wide; then the medium one is taken. */
  function thumb(id, large) {
    const src = size => `https://i.ytimg.com/vi/${id}/${size}.jpg`, img = el('img', { src: src(large ? 'maxresdefault' : 'mqdefault'), alt: '', loading: large ? false : 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' }), lower = () => { if (large && !img.dataset.low) { img.dataset.low = '1'; img.src = src('hqdefault'); } else img.style.visibility = 'hidden'; };
    img.addEventListener('load', () => { if (img.naturalWidth <= 120) lower(); }); img.addEventListener('error', lower); return img;
  }
  const head = (id, sign, title, small) => el('header', {}, ico(sign), el('h2', { id, text: title }), small && el('small', { text: small }));
  const fold = (key, count) => count > FEW && el('button', { type: 'button', class: 'pf-more', 'aria-expanded': String(open[key]), onclick: () => { open[key] = !open[key]; draw(true); box.querySelector(`[data-pf="${key}"] .pf-more`)?.focus({ preventScroll: true }); } }, open[key] ? 'Show less' : 'Show more');

  /** The most watched of the last 30 days, at most two of one channel so that it stays mixed. */
  function popular() {
    const list = [], from = new Map(), sorted = state.videos.filter(v => v.created > state.now - 30 * DAY).sort((a, b) => b.views - a.views);
    for (const v of sorted) { const n = from.get(v.by) || 0; if (n < 2) { from.set(v.by, n + 1); list.push(v); } } return list.slice(0, MANY);
  }
  function hot() {
    const list = popular();
    return el('section', { class: 'pf-box', 'data-pf': 'hot', 'aria-labelledby': 'pf-hot' }, head('pf-hot', 'fire', 'Popular AI videos', 'Last 30 days'), list.length
      ? el('ol', { class: 'pf-list' }, list.slice(0, open.hot ? MANY : FEW).map((v, i) => el('li', {}, el('button', { type: 'button', 'aria-label': `Play ${v.title}`, onclick: () => { model = 'all'; play(v.id); } }, el('span', { class: 'pf-pic' }, thumb(v.id), el('b', { text: i + 1 })), el('span', { class: 'pf-what' }, el('b', { text: v.title }), el('small', { text: facts(v) }))))))
      : el('p', { class: 'pp-none', text: 'Nothing new in the last 30 days.' }), fold('hot', list.length));
  }
  function news() {
    const list = state.news.slice(0, 16);
    return el('section', { class: 'pf-box', 'data-pf': 'news', 'aria-labelledby': 'pf-news' }, head('pf-news', 'news', 'AI news'), list.length
      ? el('ul', { class: 'pf-list' }, list.slice(0, open.news ? 16 : FEW).map(n => { const letter = el('i', { 'aria-hidden': 'true', text: n.source.replace(/^The /, '').slice(0, 1) }), pic = el('span', { class: 'pf-pic' }, letter); if (n.picture) pic.append(el('img', { src: `/api/admin/feed?picture=${encodeURIComponent(n.id)}`, alt: '', loading: 'lazy', decoding: 'async', onerror: e => e.target.remove() }));
        return el('li', {}, el('a', { href: /^https:\/\//.test(n.link) ? n.link : '#team', target: '_blank', rel: 'noopener noreferrer nofollow', title: n.about }, pic, el('span', { class: 'pf-what' }, el('b', { text: n.title }), el('small', { text: `${n.source} · ${ago(n.created)}` })))); }))
      : el('p', { class: 'pp-none', text: 'No news right now.' }), fold('news', list.length));
  }

  // ── The player ──
  const ofModel = () => model === 'all' ? state.videos : state.videos.filter(v => v.models.includes(model));
  // The list handed to YouTube begins with the chosen film itself: without it, YouTube starts with the second one.
  const queue = id => { const list = ofModel(), at = Math.max(0, list.findIndex(v => v.id === id)); return [...list.slice(at + 1), ...list.slice(0, at)].map(v => v.id).filter(v => v !== id).slice(0, 25); };
  function play(id) { now = id; playing = true; draw(true); const w = box.querySelector('.pf-watch'), r = w.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) w.querySelector('.pf-player').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); w.querySelector('iframe')?.focus({ preventScroll: true }); }
  function stop() { if (!playing) return; playing = false; if (state) draw(true); }
  let watch = null, shown = '';
  function player() {
    const list = ofModel(), v = state.videos.find(x => x.id === now) || list[0]; if (!v) return null; now = v.id;
    // The part with the film itself is only made again when another film is chosen: a frame that is moved starts from the beginning.
    if (!watch) watch = el('section', { class: 'pf-box pf-watch', 'data-pf': 'watch', 'aria-labelledby': 'pf-watch' }, head('pf-watch', 'screen', 'Watch'), el('div', { class: 'pf-models', role: 'group', 'aria-label': 'AI models' }), el('div', { class: 'pf-player' }), el('div', { class: 'pf-title' }), el('ul', { class: 'pf-next', 'aria-label': 'More videos' }));
    const [, models, stage, title, next] = watch.children, key = `${v.id} ${playing}`;
    const count = [['all', 'All', state.videos.length], ...state.models.map(m => [m.id, m.name, state.videos.filter(x => x.models.includes(m.id)).length])].filter(m => m[2]);
    models.replaceChildren(...count.map(([id, name]) => el('button', { type: 'button', 'aria-pressed': String(id === model), 'data-model': id, onclick: () => { model = id; if (!playing) now = ofModel()[0].id; const at = models.scrollLeft; draw(true); models.scrollLeft = at; models.querySelector(`[data-model="${id}"]`)?.focus({ preventScroll: true }); } }, name)));
    if (shown !== key) {
      shown = key;
      stage.replaceChildren(playing
        ? el('iframe', { src: `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&playlist=${[v.id, ...queue(v.id)].join(',')}`, title: 'YouTube player', allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' })
        : el('button', { type: 'button', 'aria-label': `Play ${v.title}`, onclick: () => play(v.id) }, thumb(v.id, true), el('span', { class: 'pf-go' }, ico('play'))));
      title.replaceChildren(...(playing ? [el('p', { text: 'The next video starts by itself.' }), el('button', { type: 'button', class: 'pf-more', onclick: stop }, 'Close the video')] : [el('b', { text: v.title }), el('small', { text: facts(v) })]));
    }
    next.replaceChildren(...list.filter(x => x.id !== v.id).slice(0, NEXT).map(x => el('li', {}, el('button', { type: 'button', title: x.title, 'aria-label': `Play ${x.title}`, onclick: () => play(x.id) }, el('span', { class: 'pf-pic' }, thumb(x.id)), el('b', { text: x.title }), el('small', { text: x.by }))))); next.hidden = !next.children.length;
    return watch;
  }

  /** The column stays in sight while the posts move. When it is longer than the window, its lower end stays. */
  const settle = () => box.style.setProperty('--pf-top', `${Math.round(Math.min(84, innerHeight - box.offsetHeight - 20))}px`);
  new ResizeObserver(settle).observe(box); addEventListener('resize', settle);

  function draw(must) {
    const key = JSON.stringify([state.videos, state.news]); if (!must && key === drawn) return; drawn = key;
    if (!state.videos.length && !state.news.length) { box.replaceChildren(el('section', { class: 'pf-box' }, head('pf-hot', 'fire', 'AI videos and news'), el('p', { class: state.more ? 'cr-wait' : 'pp-none' }, state.more && el('span'), state.more ? 'Collecting the newest videos and news' : 'Nothing has arrived yet. It is asked again every 20 minutes.'))); return; }
    const video = player(), two = el('div', { class: 'pf-two' }, state.videos.length > 0 && hot(), news());
    if (video && video.parentNode === box) box.querySelector('.pf-two').replaceWith(two); else box.replaceChildren(...[two, video].filter(Boolean));
  }
  async function load() {
    clearTimeout(timer); const mine = ++turn; let got = null;
    try { const r = await fetch('/api/admin/feed', { cache: 'no-store' }); if (r.ok) got = await r.json(); } catch {}
    if (mine !== turn || ops.dataset.state !== 'open') return;
    // A film that plays is never disturbed by a new list.
    if (got) { state = got; if (!playing) draw(false); }
    else if (!state) box.replaceChildren(el('section', { class: 'pf-box' }, el('p', { class: 'pp-error', role: 'alert', text: 'The AI videos and news could not be opened.' }), el('button', { type: 'button', class: 'pf-more', onclick: load }, 'Try again')));
    if (page === 'team') timer = setTimeout(() => document.hidden ? again() : load(), got?.more && looks++ < 10 ? 5000 : 15 * 60000);
  }
  const again = () => document.addEventListener('visibilitychange', () => { if (page === 'team') load(); }, { once: true });
  /** Nothing plays on a closed page, and nothing stays after signing out. */
  function forget() { clearTimeout(timer); turn++; state = null; watch = null; shown = drawn = now = ''; playing = false; model = 'all'; looks = 0; box.replaceChildren(); }
  new MutationObserver(() => { if (ops.dataset.state !== 'open') forget(); }).observe(ops, { attributes: true, attributeFilter: ['data-state'] });
  document.addEventListener('cerevik:page', event => { const before = page; page = event.detail.page; if (page !== 'team') { clearTimeout(timer); stop(); return; } if (ops.dataset.state === 'open' && (before !== 'team' || !state)) load(); });
})();
