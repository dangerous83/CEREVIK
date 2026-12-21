/* Anonymous, first-party activity counts. Never sends form values or query strings. */
(() => {
  'use strict';
  if (!['cerevik.com', 'www.cerevik.com', 'cerevik.pages.dev', 'localhost', '127.0.0.1'].includes(location.hostname) || /^\/admin(?:\/|\.|$)/.test(location.pathname)) return;
  const optedOut = () => navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || (() => { try { return localStorage.getItem('cerevik-analytics-off') === '1'; } catch { return false; } })();
  let fallbackSession;
  function session() {
    const now = Date.now();
    try {
      let state = JSON.parse(sessionStorage.getItem('cerevik-analytics-session') || 'null');
      if (!state || !state.id || now - state.last > 1800000) state = { id: crypto.randomUUID() };
      state.last = now; sessionStorage.setItem('cerevik-analytics-session', JSON.stringify(state)); return state.id;
    } catch { return fallbackSession ||= crypto.randomUUID(); }
  }
  const root = document.documentElement.dataset.root || '';
  let referrer = '';
  try { const ref = new URL(document.referrer); if (ref.hostname !== location.hostname) referrer = ref.hostname; } catch { /* direct visit */ }
  function track(event, target = '') {
    if (optedOut()) return;
    const payload = { id: crypto.randomUUID(), event, session: session(), path: location.pathname, target, referrer };
    fetch(`${root}api/collect`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', keepalive: true, body: JSON.stringify(payload) }).catch(() => {});
  }
  window.CEREVIK = window.CEREVIK || {};
  window.CEREVIK.track = track;
  const preference = document.querySelector('[data-analytics-preference]');
  if (preference) {
    const status = document.querySelector('[data-analytics-preference-status]');
    const update = () => { const browserPreference = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true; preference.disabled = browserPreference; preference.textContent = browserPreference ? 'Analytics disabled by browser preference' : optedOut() ? 'Enable site analytics' : 'Turn off site analytics'; status.textContent = optedOut() ? 'Analytics is off in this browser.' : 'Site analytics is on.'; };
    preference.addEventListener('click', () => {
      try { if (optedOut()) localStorage.removeItem('cerevik-analytics-off'); else { localStorage.setItem('cerevik-analytics-off', '1'); sessionStorage.removeItem('cerevik-analytics-session'); } update(); document.dispatchEvent(new CustomEvent('cerevik:analytics-preference')); } catch { status.textContent = 'Your browser controls storage preferences. You can also use Do Not Track.'; }
    });
    update();
  }
  track('page_view');
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]'); if (!link) return;
    const href = link.getAttribute('href');
    if (/^(mailto:|tel:)/.test(href)) { track('contact_click', href.startsWith('mailto:') ? 'email' : 'phone'); return; }
    let destination; try { destination = new URL(link.href); } catch { return; }
    if (destination.hostname === 'wa.me') { track('contact_click', 'whatsapp'); return; }
    if (destination.origin !== location.origin) return;
    if (/\/contact(?:\.html)?\/?$/.test(destination.pathname)) {
      track('lead_click', 'contact');
      const design = destination.searchParams.get('design');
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
