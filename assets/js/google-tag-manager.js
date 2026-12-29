/* CEREVIK web analytics — public production pages only. */
(() => {
  'use strict';
  const script = document.currentScript;
  const container = script?.dataset.gtmId;
  if (!/^GTM-[A-Z0-9]+$/.test(container || '') || !['cerevik.com', 'www.cerevik.com'].includes(location.hostname)) return;
  // Nothing of Google is loaded before the visitor says yes (cookies.js asks; the answer holds for a year), and never against the browser's own signal.
  const OFF = 'ga-disable-G-6XSGN1K43Z', DENIED = {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  const signal = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const kept = () => { try { const [answer, day] = (localStorage.getItem('cerevik-cookies') || '').split(' '); return answer === 'yes' && Date.now() - Date.parse(day) < 31536e6; } catch { return false; } };
  let allowed = !signal && kept(), started = false, fetched = false, tagged;
  /** Google's cookies from earlier visits, or from before a change of mind. */
  const wipe = () => document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(name => /^(_ga|_gid|_gat|_gcl)/.test(name)).forEach(name => { for (const domain of ['', ...location.hostname.split('.').map((_, i, parts) => `; Domain=.${parts.slice(i).join('.')}`)]) document.cookie = `${name}=; Path=/; Max-Age=0${domain}`; });
  // Only the page itself and the names of our own campaigns (utm_…) leave this site, never anything else from an address.
  const safeURL = value => { try { const url = new URL(value), utm = new URLSearchParams([...url.searchParams].filter(([k, v]) => /^utm_(source|medium|campaign|term|content|id)$/.test(k) && !/@/.test(v)).map(([k, v]) => [k, v.slice(0, 80)])).toString(); return url.origin + url.pathname + (utm ? `?${utm}` : ''); } catch { return ''; } };
  function start() {
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    tagged = window.gtag; // Keep the original tag for repeated Accept and a later change of mind.
    // Everything starts denied. The visitor's yes opens analytics; advertising and user-provided-data features stay closed.
    window.gtag('consent', 'default', DENIED);
    window.gtag('consent', 'update', {analytics_storage:'granted'});
    window.gtag('set', {page_location:safeURL(location.href), page_referrer:safeURL(document.referrer), allow_google_signals:false, allow_ad_personalization_signals:false});
    window.gtag('js', new Date());
    window.dataLayer.push({'gtm.start':Date.now(), event:'gtm.js'});
    // The page comes first: the tag itself is fetched after the first sign of a visitor, or after a few seconds. Everything until then waits in the list.
    const signs = ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown', 'pointermove'];
    const fetchTag = () => {
      if (fetched || !allowed) return;
      fetched = true;
      signs.forEach(type => window.removeEventListener(type, soon, true));
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = `https://www.googletagmanager.com/gtm.js?id=${container}`;
      document.head.appendChild(tag);
    };
    const soon = () => setTimeout(fetchTag, 1200);
    signs.forEach(type => window.addEventListener(type, soon, {capture:true, passive:true, once:true}));
    if (document.readyState === 'complete') setTimeout(fetchTag, 9000); else window.addEventListener('load', () => setTimeout(fetchTag, 9000), {once:true});
    again = soon;
  }
  let again = () => {};
  function apply(yes) {
    allowed = yes && !signal;
    window[OFF] = !allowed; // Google's own switch: while it is on, a tag that is already loaded sends nothing and sets nothing.
    if (allowed) {
      if (!started) start(); else { window.gtag = window.gtag || tagged; window.gtag('consent', 'update', {analytics_storage:'granted'}); }
      return true;
    }
    if (started && window.gtag) { window.gtag('consent', 'update', DENIED); tagged = window.gtag; window.gtag = undefined; }
    wipe(); return false;
  }
  document.addEventListener('cerevik:cookies', event => { if (apply(event.detail === 'yes')) again(); else setTimeout(() => { if (!allowed) wipe(); }, 1500); });
  apply(allowed);
})();
