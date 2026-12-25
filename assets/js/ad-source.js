/* Which of our own ads brought this visitor. Loaded only while SITE.adSource is on (src/site.mjs), together with the sentence in the
   privacy notice. The link of an ad ends in a short code (?ad=k3x9ab). It names the ad, never the person.
   Accept: this tab remembers the code until it is closed. No answer yet: nothing is kept, the code only travels along in the links of
   the page. Decline: the code is dropped, also for the brief. */
(() => {
  'use strict';
  const site = window.CEREVIK, KEY = 'cerevik-ad', CODE = /^[a-z0-9]{6}$/; if (!site?.track) return;
  const signal = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  let choice = (() => { try { const [answer, day] = (localStorage.getItem('cerevik-cookies') || '').split(' '); return Date.now() - Date.parse(day) < 31536e6 ? answer : ''; } catch { return ''; } })();
  const off = () => signal || choice === 'no', here = new URLSearchParams(location.search).get('ad') || '';
  const kept = () => { try { return choice === 'yes' ? sessionStorage.getItem(KEY) || '' : ''; } catch { return ''; } };
  let code = CODE.test(here) ? here : kept(), told = false; if (!CODE.test(code)) code = '';
  const keep = () => { try { if (off() || !code) sessionStorage.removeItem(KEY); else if (choice === 'yes') sessionStorage.setItem(KEY, code); } catch { /* Private window. */ } };
  // A robot opens the page and never touches it, so the visit is told with the first real movement.
  let moves = 0; const touch = event => { if (told || !here || !code || off() || !event.isTrusted || event.type === 'pointermove' && ++moves < 4) return; told = true; site.track('ad_visit', code); };
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'touchmove', 'wheel']) addEventListener(type, touch, { passive: true });
  document.addEventListener('cerevik:cookies', event => { choice = event.detail; if (off()) code = ''; keep(); });
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]'); if (!link || !code || off() || choice === 'yes') return;
    let to; try { to = new URL(link.href); } catch { return; }
    if (to.origin !== location.origin || to.pathname === location.pathname || /^\/(admin|api|media|assets)/.test(to.pathname)) return;
    to.searchParams.set('ad', code); link.href = to.href;
  }, true);
  const deliver = site.deliver; if (deliver) site.deliver = (endpoint, data) => deliver(endpoint, code && !off() && data.type === 'project-enquiry' ? { ...data, ad: code } : data);
  keep();
})();
