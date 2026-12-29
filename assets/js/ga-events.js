/* ==========================================================================
   CEREVIK — what visitors do, for Google Analytics (property G-6XSGN1K43Z)
   A lead counts only after our server has accepted the brief. A click on WhatsApp, email or phone is a sign of
   interest, not a lead. Names, addresses, numbers and written texts are never sent.
   ========================================================================== */
(() => {
  'use strict';
  const PROPERTY = 'G-6XSGN1K43Z', d = document, base = { send_to: PROPERTY, page_language: d.documentElement.lang === 'ar' ? 'ar' : 'en' };
  // window.gtag exists only on the live site and only for visitors who allow statistics.
  const send = (name, data = {}) => { if (typeof window.gtag === 'function') window.gtag('event', name, { ...base, ...data }); };
  // On a landing page the service is the page itself: the short name of its form, for example `estate`.
  const chosen = () => d.querySelector('[data-lead-form] #lf-service')?.value || d.querySelector('[data-ld-form]')?.dataset.ldForm || '';

  d.addEventListener('cerevik:analytics', ({ detail: { event, target = '' } = {} }) => {
    if (event === 'form_submit' && target === 'lead') send('generate_lead', { lead_source: 'project_brief', service_interest: chosen() });
    if (event === 'form_step') send('brief_step', { step: +target || 0 });
    if (event === 'form_error') send('brief_error', { reason: String(target).slice(0, 40) });
    if (event === 'newsletter_submit') send('newsletter_signup');
  });
  let begun = false;
  d.addEventListener('focusin', e => { if (!begun && e.target.matches('[data-lead-form] input:not(.hp input), [data-lead-form] textarea, [data-lead-form] select')) { begun = true; send('brief_start'); } });
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const href = a.getAttribute('href'), place = a.closest('[data-wa]') ? 'whatsapp_window' : a.closest('footer') ? 'footer' : a.closest('header, .drawer') ? 'menu' : a.closest('[data-lead-form]') ? 'form' : 'page';
    if (/^mailto:/.test(href)) send('email_click', { place });
    else if (/^tel:/.test(href)) send('phone_click', { place });
    else if (/^https:\/\/wa\.me\//.test(href)) send('whatsapp_click', { place });
    else if (a.matches('[data-film-card]')) send('select_content', { content_type: 'film', content_id: a.hash.startsWith('#watch-') ? a.hash.slice(7) : a.pathname.split('/').pop().replace('.html', '') });
  }, true);
  // Films on their own pages. The names are those Google uses for videos.
  const STEP = { start: 'video_start', 'progress-25': 'video_progress', 'progress-50': 'video_progress', 'progress-75': 'video_progress', complete: 'video_complete' };
  d.addEventListener('cerevik:film', ({ detail: { action, film, title } }) => { if (STEP[action]) send(STEP[action], { video_title: title, video_provider: 'cerevik.com', video_url: `https://www.cerevik.com/media/${film}.mp4`, video_percent: action === 'start' ? 0 : action === 'complete' ? 100 : +action.slice(9) }); });
})();
