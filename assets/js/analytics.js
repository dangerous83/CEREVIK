/* Anonymous, first-party activity counts. Never sends form values or query strings. */
(() => {
  'use strict';
  if (!['cerevik.com', 'www.cerevik.com', 'cerevik.pages.dev', 'localhost', '127.0.0.1'].includes(location.hostname) || /^\/admin(?:\/|\.|$)/.test(location.pathname)) return;
  /* The answer to the cookie question (cookies.js). Yes: the visit has a number in this tab and the day of the visit in a cookie.
     No: nothing is sent at all. Not answered yet: the page is counted, but nothing is kept in the browser. */
  const signal = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  let choice = (() => { try { const [answer, day] = (localStorage.getItem('cerevik-cookies') || '').split(' '); return Date.now() - Date.parse(day) < 31536e6 ? answer : ''; } catch { return ''; } })();
  const optedOut = () => signal || choice === 'no', agreed = () => !signal && choice === 'yes';
  const forget = () => { document.cookie = '__Host-cerevik_seen=; Path=/; Secure; SameSite=Lax; Max-Age=0'; try { sessionStorage.removeItem('cerevik-analytics-session'); } catch { /* blocked */ } };
  if (!agreed()) forget();
  // Older phones do not know randomUUID.
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  let fallbackSession;
  function session() {
    const now = Date.now();
    if (!agreed()) return fallbackSession ||= uuid();
    try {
      let state = JSON.parse(sessionStorage.getItem('cerevik-analytics-session') || 'null');
      if (!state || !state.id || now - state.last > 1800000) state = { id: fallbackSession || uuid() };
      state.last = now; sessionStorage.setItem('cerevik-analytics-session', JSON.stringify(state)); return state.id;
    } catch { return fallbackSession ||= uuid(); }
  }
  const root = document.documentElement.dataset.root || '';
  let referrer = '';
  try { const ref = new URL(document.referrer); if (ref.hostname !== location.hostname) referrer = ref.hostname; } catch { /* direct visit */ }
  function send(payload, leaving = false, attempt = 0) {
    const body = JSON.stringify({ ...payload, agreed: agreed() ? 1 : 0 });
    const opening = payload.event === 'page_view';
    // A beacon still arrives when the page is already closing.
    if (leaving && navigator.sendBeacon?.(`${root}api/collect`, new Blob([body], { type: 'application/json' }))) return;
    fetch(`${root}api/collect`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', keepalive: true, body }).then(async answer => {
      if (answer.status >= 500) throw new Error('Temporary collector failure');
      if (!answer.ok || !opening || optedOut() || payload.id !== view) return;
      // Without a number in the browser the server knows from its code of the day which visit this page belongs to.
      const result = !agreed() ? await answer.json() : null;
      if (optedOut() || payload.id !== view) return;
      if (result?.session && !agreed()) fallbackSession = visit = result.session;
      viewReady = true;
      // A fast tap may have happened while the first request was still in flight. Count it only after the row exists.
      if (touched) { told = ''; checkIn(!shown); }
    }).catch(() => {
      // Retry a transient page-view failure once with the same id (the server inserts each id once). Never retry a declined visit.
      if (opening && !attempt && shown && !optedOut() && payload.id === view) setTimeout(() => {
        if (shown && !optedOut() && payload.id === view) send(payload, false, 1);
      }, 800);
    });
  }
  // Only our fixed social labels can be recorded. Never store arbitrary UTM values or the original URL.
  const campaign = (() => {
    try {
      const u = new URL(location.href), slug = u.pathname.replace(/^\/ar\//, '/').replace(/^\//, '').replace(/\.html$|\/$/g, '');
      const s = u.searchParams, ch = s.get('utm_source');
      return ['ai-video-film','website-design','logo-design','motion-design-video','interactive-screen-design','platform-development'].includes(slug) &&
        ['linkedin','instagram','facebook','tiktok'].includes(ch) && s.get('utm_medium') === 'organic_social' && s.get('utm_campaign') === slug &&
        s.get('utm_content') === (u.pathname.startsWith('/ar/') ? 'ar' : 'en') ? `campaign:${ch}` : '';
    } catch { return ''; }
  })();
  function track(event, target = '') {
    if (optedOut()) return '';
    const id = uuid();
    send({ id, event, session: session(), path: location.pathname, target: event === 'page_view' ? campaign : target, referrer });
    return id;
  }
  window.CEREVIK = window.CEREVIK || {};
  window.CEREVIK.track = track;

  /* How long people really look at a page, and how far down they go. Time only counts while the page
     is in view and somebody is using it; it stops after a minute without any movement. */
  const IDLE = 60000, EVERY = 45000;
  let view = '', visit = '', viewReady = false, seconds = 0, depth = 0, reached = 0, measured = 0, touched = false, moves = 0, ticked = 0, active = 0, checked = 0, told = '', shown = !document.hidden;
  // How many parts of the page came into view. A part counts once, however long its scene is.
  const parts = [...document.querySelectorAll('main > *')];
  const measure = () => {
    measured = Date.now(); depth = Math.max(depth, Math.min(100, Math.round((scrollY + innerHeight) / Math.max(1, document.documentElement.scrollHeight) * 100)));
    const list = parts.filter(p => p.offsetHeight > 120), seen = list.filter(p => p.getBoundingClientRect().top < innerHeight * .65).length;
    if (list.length) reached = Math.max(reached, Math.round(seen / list.length * 100));
  };
  const tick = () => {
    const now = Date.now();
    if (shown && now - active < IDLE) seconds += Math.min(5, (now - ticked) / 1000);
    ticked = now;
  };
  function checkIn(leaving = false) {
    if (!view || optedOut() || (!viewReady && !leaving)) return;
    tick(); measure();
    const state = `${leaving}:${Math.round(seconds)}:${depth}:${touched}`;
    if (state === told) return;
    told = state; checked = Date.now();
    send({ id: view, event: leaving ? 'page_leave' : 'page_ping', session: visit, path: location.pathname, seconds: Math.round(seconds), depth, parts: reached, human: touched ? 1 : 0 }, leaving);
  }
  function begin() {
    viewReady = false;
    view = track('page_view'); visit = view ? session() : '';
    seconds = 0; depth = 0; reached = 0; told = ''; ticked = active = checked = Date.now();
  }
  const awake = () => {
    const now = Date.now(), returned = now - active > IDLE;
    active = now;
    if (returned) { ticked = now; checkIn(); }
    if (now - measured > 700) measure();
  };
  /* Robots open a page and never touch it. The first real movement, tap, key or turn of the wheel makes the visit count. */
  const touch = event => {
    if (touched || !event.isTrusted || event.type === 'pointermove' && ++moves < 4) return;
    touched = true; checkIn();
  };
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'touchmove', 'wheel']) addEventListener(type, touch, { passive: true });
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchmove', 'wheel']) addEventListener(type, awake, { passive: true });
  setInterval(() => { if (!shown) return; tick(); measure(); if (Date.now() - checked >= EVERY && Date.now() - active < IDLE) checkIn(); }, 3000);
  document.addEventListener('visibilitychange', () => {
    tick(); shown = !document.hidden;
    if (!shown) checkIn(true); else { ticked = active = Date.now(); checkIn(); }
  });
  addEventListener('pagehide', () => checkIn(true));
  // The Back button can bring a page back without loading it again. That is a new view.
  addEventListener('pageshow', event => { if (event.persisted) { shown = true; begin(); } });
  document.addEventListener('cerevik:cookies', event => {
    choice = event.detail;
    if (optedOut()) { forget(); view = ''; viewReady = false; return; }
    if (view) { session(); told = ''; checkIn(); } else begin(); // The server answers a yes with the cookie.
  });
  begin();
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]'); if (!link) return;
    const href = link.getAttribute('href');
    if (/^(mailto:|tel:)/.test(href)) { track('contact_click', href.startsWith('mailto:') ? 'email' : 'phone'); return; }
    let destination; try { destination = new URL(link.href); } catch { return; }
    if (destination.hostname === 'wa.me') { track('contact_click', 'whatsapp'); return; }
    if (destination.origin !== location.origin) return;
    if (/\/contact(?:\.html)?\/?$/.test(destination.pathname)) {
      track('lead_click', 'contact');
      const design = new URLSearchParams(destination.hash.slice(1) || destination.search).get('design');
      if (design && /^WL-[A-Z0-9-]{1,40}$/.test(design)) track('design_select', design);
    }
  });
  // The two windows in the corner say when they open (assistant.js, whatsapp.js). Only the opening counts, never what is written there.
  document.addEventListener('cerevik:corner', event => { if (['assistant', 'whatsapp'].includes(event.detail)) track('widget_open', event.detail); });
  const started = new WeakSet();
  document.addEventListener('focusin', event => {
    const form = event.target.closest('[data-lead-form], [data-quick-brief]');
    if (form && !started.has(form) && event.target.matches('input:not(.hp), select, textarea')) { started.add(form); track('form_start', form.matches('[data-lead-form]') ? 'lead' : 'quick-brief'); }
  });
  document.addEventListener('cerevik:analytics', event => {
    const allowed = ['form_step', 'form_submit', 'form_error', 'newsletter_submit', 'newsletter_error'];
    if (allowed.includes(event.detail?.event)) track(event.detail.event, event.detail.target || '');
  });
})();
