/* Private films are streamed only after the server authorises an HttpOnly session. */
(() => {
  'use strict';
  const dialog = document.querySelector('[data-screening]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const form = dialog.querySelector('[data-screening-form]');
  const password = form.querySelector('input');
  const gate = dialog.querySelector('[data-screening-gate]');
  const media = dialog.querySelector('[data-screening-media]');
  const status = dialog.querySelector('[data-screening-status]');
  const error = dialog.querySelector('[data-screening-error]');
  const submit = dialog.querySelector('[data-screening-submit]');
  const lock = dialog.querySelector('[data-screening-lock]');
  let trigger, film, poster, title, generation = 0;
  const apiRoot = new URL('../../api/films/', document.currentScript.src);

  async function api(path, data) {
    const response = await fetch(new URL(path, apiRoot), { credentials: 'same-origin', cache: 'no-store', ...(data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'The screening could not be opened. Please try again.');
    return result;
  }
  function clearVideo() {
    const video = media.querySelector('video');
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
    media.replaceChildren(); media.hidden = true;
  }
  function showGate(message = '') {
    clearVideo(); gate.hidden = false; lock.hidden = true;
    error.textContent = message; error.hidden = !message;
    status.textContent = ''; password.value = ''; password.focus();
  }
  function play() {
    clearVideo(); gate.hidden = true; media.hidden = false; lock.hidden = false;
    const video = document.createElement('video');
    video.controls = true; video.playsInline = true; video.preload = 'metadata'; video.poster = poster;
    video.setAttribute('controlslist', 'nodownload'); video.setAttribute('aria-label', title);
    video.addEventListener('error', () => { status.textContent = 'The film could not load. Lock screenings and unlock again, or contact info@cerevik.com.'; }, { once: true });
    video.src = new URL(`watch/${film}`, apiRoot).href;
    media.append(video); status.textContent = 'Private screening unlocked for this browser session.';
    video.play().catch(() => { status.textContent = 'Press play to begin your private screening.'; });
  }
  document.querySelectorAll('[data-private-film]').forEach(button => button.addEventListener('click', async () => {
    trigger = button; film = button.dataset.privateFilm; title = button.dataset.filmTitle; poster = button.querySelector('img').src;
    const current = ++generation;
    dialog.querySelector('[data-screening-title]').textContent = title;
    error.hidden = true; password.value = ''; submit.disabled = true;
    gate.hidden = true; clearVideo(); lock.hidden = true; status.textContent = 'Opening private screening…';
    dialog.showModal(); document.documentElement.classList.add('screening-open');
    dialog.querySelector('[data-screening-close]').focus();
    try {
      const session = await api('session');
      if (current !== generation || !dialog.open) return;
      if (session.authenticated) play(); else showGate();
    } catch (e) { if (current === generation && dialog.open) showGate(e.message); }
    finally { if (current === generation) submit.disabled = false; }
  }));
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (submit.disabled) return;
    const current = generation, value = password.value;
    password.value = ''; submit.disabled = true; error.hidden = true; status.textContent = 'Checking screening access…';
    try { await api('login', { password: value }); if (current === generation && dialog.open) play(); }
    catch (e) { if (current === generation && dialog.open) showGate(e.message); }
    finally { if (current === generation) submit.disabled = false; }
  });
  lock.addEventListener('click', async () => {
    lock.disabled = true;
    try { await api('logout', {}); showGate(); status.textContent = 'Screenings locked.'; }
    catch (e) { status.textContent = e.message; }
    finally { lock.disabled = false; }
  });
  dialog.querySelector('[data-screening-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    generation++; clearVideo(); password.value = ''; document.documentElement.classList.remove('screening-open');
    if (trigger) trigger.focus({ preventScroll: true });
  });
})();
