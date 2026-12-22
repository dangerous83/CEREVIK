/* The NEXO TV films. NEXO TV owns them, CEREVIK made them, and a notice says so before every single film. */
(() => {
  'use strict';
  const dialog = document.querySelector('[data-screening]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const $ = s => dialog.querySelector(s), say = text => window.CEREVIK_AR?.[text] || text;
  const notice = $('[data-screening-notice]'), media = $('[data-screening-media]'), foot = $('[data-screening-foot]'), status = $('[data-screening-status]'), start = $('[data-screening-play]'), poster = $('[data-screening-poster]');
  const films = new URL('../../api/films/watch/', document.currentScript.src);
  let trigger = null;

  function clear() {
    const video = media.querySelector('video');
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
    media.replaceChildren(); media.hidden = foot.hidden = true; status.textContent = '';
  }
  function open(button) {
    trigger = button; clear(); notice.hidden = false;
    dialog.querySelectorAll('[data-screening-film]').forEach(e => { e.textContent = button.dataset.filmTitle; });
    poster.src = button.dataset.poster || button.querySelector('img').currentSrc || button.querySelector('img').src;
    dialog.showModal(); document.documentElement.classList.add('screening-open'); start.focus({ preventScroll: true });
  }
  function play() {
    clear(); notice.hidden = true; media.hidden = foot.hidden = false;
    const video = document.createElement('video');
    video.controls = true; video.playsInline = true; video.preload = 'auto'; video.poster = poster.src;
    video.setAttribute('controlslist', 'nodownload'); video.setAttribute('aria-label', trigger.dataset.filmTitle);
    video.addEventListener('error', () => { status.textContent = say('The film could not load. Please try again, or write to info@cerevik.com.'); }, { once: true });
    video.src = new URL(trigger.dataset.privateFilm, films).href; media.append(video); video.focus({ preventScroll: true });
    video.play().catch(() => { /* The visitor can press play. */ });
  }
  document.querySelectorAll('[data-private-film]').forEach(b => b.addEventListener('click', () => open(b)));
  start.addEventListener('click', play);
  $('[data-screening-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { clear(); document.documentElement.classList.remove('screening-open'); trigger?.focus({ preventScroll: true }); });
})();
