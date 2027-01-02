/* ==========================================================================
   CEREVIK — the cookie question
   Analytics cookies wait for a yes. Until then, and after a no, Google Analytics is not loaded and no analytics cookie is
   set (google-tag-manager.js and analytics.js listen to "cerevik:cookies"). The answer stays in this browser for a year.
   On the home page the card comes after the opening: when the petals are open, or when the name has landed. It steps aside
   while the scroll scene plays, and never covers the name. On every other page it is a slim bar at the lower edge, and it
   comes once the visitor moves on: nobody meets it on top of a headline or a button. Its styles (cookies.css) are only fetched when the card is needed.
   ========================================================================== */
(() => {
  'use strict';
  const d = document, root = d.documentElement, box = d.querySelector('[data-cookies]');
  const KEY = 'cerevik-cookies', ADS = 'cerevik-tiktok-consent-v1', OLD = 'cerevik-analytics-off', YEAR = 31536e6;
  const say = text => window.CEREVIK_AR?.[text] || text;
  const signal = () => navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const today = () => new Date().toISOString().slice(0, 10);
  let memory = '';
  const read = () => { try { const [answer, day] = (localStorage.getItem(KEY) || '').split(' '); return Date.now() - Date.parse(day) < YEAR ? answer : ''; } catch { return ''; } };
  const state = () => signal() ? 'no' : memory || read();
  const adsAllowed = () => { try { const [answer, day] = (localStorage.getItem(ADS) || '').split(' '); const age = Date.now() - Date.parse(day); return state() === 'yes' && answer === 'yes' && age >= 0 && age < YEAR; } catch { return false; } };
  // Only TikTok's documented first-party cookies. No Google or site cookies are changed here.
  function wipeAds() {
    if (adsAllowed()) return;
    try {
      for (const name of d.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^(?:_ttp|ttclid|ttcsid_[A-Za-z0-9_-]*)$/.test(n)))
        for (const domain of ['', '; Domain=.cerevik.com', '; Domain=www.cerevik.com']) d.cookie = name + '=; Path=/; Max-Age=0' + domain;
    } catch { /* Cookie access can be blocked; the Pixel stays denied. */ }
  }
  // Whoever turned analytics off before this question existed has already answered it.
  try { if (localStorage.getItem(OLD) === '1') { if (!read()) localStorage.setItem(KEY, `no ${today()}`); localStorage.removeItem(OLD); } } catch { /* blocked */ }

  wipeAds();
  const lines = d.querySelectorAll('[data-cookies-state]');
  const status = () => say(signal() ? 'Your browser asks websites not to track you, so analytics cookies stay off.' : state() === 'yes' ? 'You accepted analytics cookies.' : state() === 'no' ? 'You declined analytics cookies.' : 'You have not answered yet, so analytics cookies are off.');
  const tell = () => lines.forEach(line => { line.textContent = status(); });
  tell();
  if (!box) return;

  const $ = s => box.querySelector(s), yes = $('[data-cookies-yes]'), no = $('[data-cookies-no]'), close = $('[data-cookies-close]'), note = $('[data-cookies-note]'), live = $('[data-cookies-live]'), aloud = d.querySelector('[data-cookies-say]'), ads = $('[data-tiktok-consent]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = d.querySelector('[data-hero]');
  let asking = false, back = null, styled = null, timer = 0, leaving = 0;
  const style = () => styled ||= new Promise(done => { const link = d.createElement('link'); link.rel = 'stylesheet'; link.href = box.dataset.style; link.onload = done; link.onerror = () => { styled = null; }; d.head.append(link); });
  const flag = (name, on) => box.classList.toggle(name, on);

  /** The opening has landed: the name, the line under it and the row of links stand still on the screen. */
  const landed = () => !!hero && root.classList.contains('in-studio') && !root.classList.contains('in-prologue') && !hero.classList.contains('is-leaving');
  /** The card stands above what is already in its corner: the song button, or the row of links of the opening. On Arabic pages it is the right corner. */
  const rtl = root.dir === 'rtl', own = () => rtl ? innerWidth - box.offsetLeft - box.offsetWidth : box.offsetLeft;
  function place() {
    const small = innerWidth < 701, start = !!hero && root.classList.contains('logo-only'), bar = !start && !landed() && !back;
    flag('is-start', start); flag('is-bar', bar);
    let up = start ? small ? 92 : 28 : bar ? small ? 12 : 18 : small ? 70 : 88;
    if (landed()) up = Math.max(up, innerHeight - hero.querySelector('[data-dock]').getBoundingClientRect().top + 16);
    box.style.setProperty('--up', `${Math.round(up)}px`);
    if (!landed()) { box.style.removeProperty('--w'); flag('is-tight', false); return true; }
    // Is the place free? Beside the lines of text the card gets narrower, then tighter. On a small screen the name fills
    // the place; there the card waits until the visitor moves on.
    const seen = el => { if (el.matches('canvas')) return el.getBoundingClientRect(); const range = d.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); };
    const things = [hero.querySelector('[data-word]'), ...hero.querySelectorAll('[data-signature] h1, [data-signature] > p')].map(seen).filter(b => b.width), texts = things.slice(1).map(b => rtl ? innerWidth - b.right : b.left);
    const free = () => {
      const bottom = innerHeight - up, top = bottom - box.offsetHeight, end = own() + box.offsetWidth;
      return top > 90 && !things.some(b => (rtl ? innerWidth - b.right : b.left) < end + 8 && b.bottom > top - 8 && b.top < bottom);
    };
    if (!small) box.style.setProperty('--w', `${Math.max(236, Math.min(352, Math.min(...texts) - own() - 14))}px`);
    if (free()) return true;
    flag('is-tight', true); return free();
  }
  function show() {
    if (box.classList.contains('is-on')) return;
    box.hidden = false;
    if (!place() && !back) return;
    box.offsetWidth; flag('is-on', true); if (!back) aloud.textContent = say('There is a small cookie question at the start of this page.');
  }
  function hide(rest) { flag('is-on', false); aloud.textContent = ''; clearTimeout(leaving); if (rest) leaving = setTimeout(() => { box.hidden = true; flag('is-yes', false); flag('is-no', false); live.textContent = ''; }, 700); }

  function open(from) {
    clearInterval(timer); clearTimeout(leaving); asking = false; back = from; flag('is-yes', false); flag('is-no', false);
    const settled = !!from; close.hidden = !settled; note.hidden = !settled; if (settled) note.textContent = status();
    flag('is-shut', signal()); if (ads) ads.checked = adsAllowed();
    style().then(() => { show(); if (settled) box.focus({ preventScroll: true }); });
  }
  function shut() { hide(true); if (back?.isConnected) back.focus({ preventScroll: true }); back = null; }
  function answer(value) {
    if (box.classList.contains('is-yes') || box.classList.contains('is-no')) return;
    asking = false; clearInterval(timer); memory = value;
    try {
      localStorage.setItem(KEY, `${value} ${today()}`);
      localStorage.setItem(ADS, `${value === 'yes' && ads?.checked && !signal() ? 'yes' : 'no'} ${today()}`);
    } catch { /* The analytics answer then holds for this page only. TikTok remains opt-in only. */ }
    d.dispatchEvent(new CustomEvent('cerevik:cookies', { detail: value }));
    d.dispatchEvent(new CustomEvent('cerevik:tiktok-consent', { detail: value === 'yes' && ads?.checked && adsAllowed() ? 'yes' : 'no' }));
    wipeAds();
    flag('is-yes', value === 'yes'); flag('is-no', value === 'no'); tell(); note.textContent = status();
    live.textContent = `${say(value === 'yes' ? 'Thank you, noted.' : 'No problem, analytics is off.')} ${say('You can change this under Cookie settings, at the bottom of every page.')}`;
    setTimeout(() => { if (box.contains(d.activeElement) || d.activeElement === d.body) shut(); else hide(true); }, calm ? 3200 : 3600);
  }
  yes.addEventListener('click', () => answer('yes')); no.addEventListener('click', () => answer('no')); close.addEventListener('click', shut);
  d.querySelectorAll('[data-cookies-open]').forEach(button => button.addEventListener('click', () => open(button)));
  box.addEventListener('keydown', e => { if (e.key === 'Escape' && !close.hidden) { e.stopPropagation(); shut(); } });
  // The light of a button starts where the pointer is.
  for (const button of [yes, no]) button.addEventListener('pointerenter', e => { const b = button.getBoundingClientRect(); button.style.setProperty('--x', `${e.clientX - b.left}px`); button.style.setProperty('--y', `${e.clientY - b.top}px`); });
  addEventListener('resize', () => { if (!box.hidden) place(); }, { passive: true });
  // An answer in another tab holds here too.
  addEventListener('storage', e => { if (e.key !== KEY || !read()) return; memory = read(); asking = false; clearInterval(timer); hide(true); tell(); d.dispatchEvent(new CustomEvent('cerevik:cookies', { detail: memory })); });

  addEventListener('storage', e => { if (e.key === ADS || e.key === KEY || e.key === null) setTimeout(wipeAds, 0); });
  if (state()) return;
  /* The right moment. On the home page: the petals need 7.3 seconds to open once the light is touched; a visitor who only
     looks at the light is asked after 12 seconds; whoever scrolls is asked when the scene is over. */
  const label = hero?.querySelector('[data-hear-label]'), asleep = ['Click the light', 'Tap the light'].map(say), born = performance.now(), OPEN = 7600, QUIET = 12000, SETTLED = 1100;
  let woke = 0, steady = 0, stood = false, met = false;
  /** Pages without an opening: after the first scroll or a quiet while, but never while somebody is typing. */
  const moved = now => met ||= (scrollY > 240 || now - born > QUIET) && !d.activeElement?.matches('input, textarea, select');
  function ready(now) {
    if (!hero) return moved(now);
    if (calm) return now - born > 1500;
    if (!root.classList.contains('studio-ready') && !root.classList.contains('in-prologue')) return now - born > QUIET;
    if (label && !woke && !asleep.includes(label.textContent)) woke = now;
    if (root.classList.contains('logo-only')) { steady = now; return woke ? now - woke > OPEN : now - born > QUIET; }
    if (root.classList.contains('in-prologue')) { steady = now; return false; }
    return now - steady > SETTLED;
  }
  function watch() {
    if (!asking || d.hidden) return;
    const now = performance.now(), here = landed();
    // The place beside the name is narrower than the one on the page: the card changes over out of sight.
    if (here !== stood) { stood = here; steady = now; if (box.classList.contains('is-on') && !box.contains(d.activeElement)) { hide(false); return; } }
    if (ready(now)) { if (!box.classList.contains('is-on')) style().then(() => { if (asking) show(); }); else if (!place() && !box.contains(d.activeElement)) hide(false); }
    else if (box.classList.contains('is-on') && !box.contains(d.activeElement)) hide(false);
  }
  const begin = () => { asking = true; timer = setInterval(watch, 200); };
  if (d.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
})();
