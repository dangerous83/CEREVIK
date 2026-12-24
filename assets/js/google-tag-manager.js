/* CEREVIK web analytics — public production pages only. */
(() => {
  'use strict';
  const script = document.currentScript;
  const container = script?.dataset.gtmId;
  if (!/^GTM-[A-Z0-9]+$/.test(container || '') || !['cerevik.com', 'www.cerevik.com'].includes(location.hostname)) return;
  const optedOut = () => navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || (() => { try { return localStorage.getItem('cerevik-analytics-off') === '1'; } catch { return false; } })();
  // Only the page itself and the names of our own campaigns (utm_…) leave this site, never anything else from an address.
  const safeURL = value => { try { const url = new URL(value), utm = new URLSearchParams([...url.searchParams].filter(([k, v]) => /^utm_(source|medium|campaign|term|content|id)$/.test(k) && !/@/.test(v)).map(([k, v]) => [k, v.slice(0, 80)])).toString(); return url.origin + url.pathname + (utm ? `?${utm}` : ''); } catch { return ''; } };
  let started = false;
  function start() {
    if (started || optedOut()) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    // Analytics is requested; advertising and user-provided-data features are not.
    window.gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('set', {page_location:safeURL(location.href), page_referrer:safeURL(document.referrer), allow_google_signals:false, allow_ad_personalization_signals:false});
    window.gtag('js', new Date());
    window.dataLayer.push({'gtm.start':Date.now(), event:'gtm.js'});
    // The page comes first: the tag itself is fetched after the first sign of a visitor, or after a few seconds. Everything until then waits in the list.
    const signs = ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown', 'pointermove'];
    let fetched = false;
    const fetchTag = () => {
      if (fetched) return;
      fetched = true;
      signs.forEach(type => window.removeEventListener(type, soon, true));
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = `https://www.googletagmanager.com/gtm.js?id=${container}`;
      document.head.appendChild(tag);
    };
    const soon = () => setTimeout(fetchTag, 1200);
    signs.forEach(type => window.addEventListener(type, soon, {capture:true, passive:true, once:true}));
    window.addEventListener('load', () => setTimeout(fetchTag, 9000), {once:true});
  }
  document.addEventListener('cerevik:analytics-preference', () => {
    if (!started) { start(); return; }
    if (optedOut()) { window.gtag('consent', 'update', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'}); }
    // Reload ends any active third-party tag instance after a preference change.
    location.reload();
  });
  start();
})();
