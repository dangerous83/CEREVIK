/* Anonymous, first-party activity counts. Never sends form values or query strings. */
(() => {
  'use strict';
  if (!['cerevik.com', 'www.cerevik.com', 'cerevik.pages.dev', 'localhost', '127.0.0.1'].includes(location.hostname) || /^\/admin(?:\/|\.|$)/.test(location.pathname)) return;
  const optedOut = () => navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || (() => { try { return localStorage.getItem('cerevik-analytics-off') === '1'; } catch { return false; } })();
  // The day of the last visit (server/analytics.mjs) is forgotten as soon as somebody does not want to be counted.
  const forget = () => { document.cookie = '__Host-cerevik_seen=; Path=/; Secure; SameSite=Lax; Max-Age=0'; };
  if (optedOut()) forget();
  // Older phones do not know randomUUID.
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  let fallbackSession;
  function session() {
    const now = Date.now();
    try {
      let state = JSON.parse(sessionStorage.getItem('cerevik-analytics-session') || 'null');
      if (!state || !state.id || now - state.last > 1800000) state = { id: uuid() };
      state.last = now; sessionStorage.setItem('cerevik-analytics-session', JSON.stringify(state)); return state.id;
    } catch { return fallbackSession ||= uuid(); }
  }
  const root = document.documentElement.dataset.root || '';
  let referrer = '';
  try { const ref = new URL(document.referrer); if (ref.hostname !== location.hostname) referrer = ref.hostname; } catch { /* direct visit */ }
  function send(payload, leaving = false) {
    const body = JSON.stringify(payload);
    // A beacon still arrives when the page is already closing.
    if (leaving && navigator.sendBeacon?.(`${root}api/collect`, new Blob([body], { type: 'application/json' }))) return;
    fetch(`${root}api/collect`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', keepalive: true, body }).catch(() => {});
  }
  function track(event, target = '') {
    if (optedOut()) return '';
    const id = uuid();
    send({ id, event, session: session(), path: location.pathname, target, referrer });
    return id;
  }
  window.CEREVIK = window.CEREVIK || {};
  window.CEREVIK.track = track;

  /* How long people really look at a page, and how far down they go. Time only counts while the page
     is in view and somebody is using it; it stops after a minute without any movement. */
  const IDLE = 60000, EVERY = 45000;
  let view = '', visit = '', seconds = 0, depth = 0, reached = 0, measured = 0, touched = false, moves = 0, ticked = 0, active = 0, checked = 0, told = '', shown = !document.hidden;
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
    if (!view || optedOut()) return;
    tick(); measure();
    const state = `${leaving}:${Math.round(seconds)}:${depth}:${touched}`;
    if (state === told) return;
    told = state; checked = Date.now();
    send({ id: view, event: leaving ? 'page_leave' : 'page_ping', session: visit, path: location.pathname, seconds: Math.round(seconds), depth, parts: reached, human: touched ? 1 : 0 }, leaving);
  }
  function begin() {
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
  const preference = document.querySelector('[data-analytics-preference]');
  if (preference) {
    const status = document.querySelector('[data-analytics-preference-status]');
    const update = () => { const browserPreference = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true; preference.disabled = browserPreference; preference.textContent = browserPreference ? 'Analytics disabled by browser preference' : optedOut() ? 'Enable site analytics' : 'Turn off site analytics'; status.textContent = optedOut() ? 'Analytics is off in this browser.' : 'Site analytics is on.'; };
    preference.addEventListener('click', () => {
      try { if (optedOut()) localStorage.removeItem('cerevik-analytics-off'); else { localStorage.setItem('cerevik-analytics-off', '1'); sessionStorage.removeItem('cerevik-analytics-session'); forget(); } update(); document.dispatchEvent(new CustomEvent('cerevik:analytics-preference')); } catch { status.textContent = 'Your browser controls storage preferences. You can also use Do Not Track.'; }
    });
    update();
  }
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
