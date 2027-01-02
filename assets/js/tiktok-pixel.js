/* Optional TikTok ad measurement. No SDK or event before separate consent.
   Only the home, contact and campaign pages include this script. */
(() => {
  'use strict';
  const d = document, ID = 'DCSFBV3C77U5DT9CKT2G', ADS = 'cerevik-tiktok-consent-v1', ANALYTICS = 'cerevik-cookies', YEAR = 31536e6;
  if (!['cerevik.com', 'www.cerevik.com'].includes(location.hostname)) return;
  // The vendor SDK can see the address of the page. Do not load it on links with
  // arbitrary query values or fragments (which could contain personal details).
  function safeAddress(value, referrer = false) {
    if (!value && referrer) return true;
    try {
      const u = new URL(value);
      if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password || (u.hash && !['#start', '#main'].includes(u.hash))) return false;
      if (referrer && u.origin !== location.origin) return u.pathname === '/' && !u.search;
      return [...u.searchParams].every(([k, v]) => k === 'ttclid' && /^[A-Za-z0-9_.-]{8,1024}$/.test(v) ||
        k === 'utm_source' && v === 'tiktok' || k === 'utm_medium' && ['paid_social','cpc','organic_social'].includes(v));
    } catch { return false; }
  }
  const signal = () => navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const kept = key => { try { const [answer, day] = (localStorage.getItem(key) || '').split(' '); const age = Date.now() - Date.parse(day); return answer === 'yes' && age >= 0 && age < YEAR; } catch { return false; } };
  const permitted = () => !signal() && kept(ANALYTICS) && kept(ADS) && safeAddress(location.href) && safeAddress(d.referrer, true);
  let ttq, active = false, leadSent = false, failed = false;
  function start() {
    // TikTok's supplied loader, deferred until the explicit opt-in. No identify,
    // form fields, emails, phone numbers, request IDs, budget or event parameters.
    window.TiktokAnalyticsObject = 'ttq';
    ttq = window.ttq = window.ttq || [];
    ttq.methods = ['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie','holdConsent','revokeConsent','grantConsent'];
    ttq.setAndDefer = function(t, method) { t[method] = function() { t.push([method].concat(Array.prototype.slice.call(arguments, 0))); }; };
    for (const name of ttq.methods) ttq.setAndDefer(ttq, name);
    ttq.instance = function(id) { const i = ttq._i[id] || []; for (const name of ttq.methods) ttq.setAndDefer(i, name); return i; };
    ttq.load = function(id, options) {
      const url = 'https://analytics.tiktok.com/i18n/pixel/events.js';
      ttq._i = ttq._i || {}; ttq._i[id] = []; ttq._i[id]._u = url;
      ttq._t = ttq._t || {}; ttq._t[id] = +new Date();
      ttq._o = ttq._o || {}; ttq._o[id] = options || {};
      const script = d.createElement('script'); script.async = true; script.src = url + '?sdkid=' + id + '&lib=ttq';
      script.addEventListener('error', () => { failed = true; active = false; }, { once: true });
      d.head.appendChild(script);
    };
    ttq.holdConsent();
    ttq.load(ID);
  }
  function apply(forceOff = false) {
    const yes = !forceOff && permitted() && !failed;
    if (yes && !active) {
      if (!ttq) start();
      ttq.grantConsent(); active = true; ttq.page();
    } else if (!yes && active) {
      active = false;
      ttq.revokeConsent(); ttq.disableCookie();
    }
    return active;
  }
  // A denied or expired choice is never interpreted as permission on another tab.
  d.addEventListener('cerevik:cookies', e => apply(e.detail !== 'yes'));
  d.addEventListener('cerevik:tiktok-consent', e => apply(e.detail === 'no'));
  window.addEventListener('storage', e => { if (e.key === ADS || e.key === ANALYTICS || e.key === null) apply(); });
  window.addEventListener('pageshow', () => apply());
  d.addEventListener('visibilitychange', () => { if (!d.hidden) apply(); });
  d.addEventListener('cerevik:tiktok-lead', () => {
    // This event is dispatched ONLY when the first-party server confirms
    // an accepted new project enquiry (not held as spam or a duplicate).
    if (!permitted()) { apply(true); return; }
    if (!active || leadSent || failed) return;
    leadSent = true; ttq.track('Lead', {});
  });
  apply();
})();
