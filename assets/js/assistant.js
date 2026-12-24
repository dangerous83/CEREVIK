/* ==========================================================================
   CEREVIK — the button of the assistant in the corner. The chat itself (assistant-chat.js) is
   loaded only when somebody opens the panel, so it costs the other visitors nothing.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.querySelector('[data-assistant]');
  if (!root) return;
  const $ = s => root.querySelector(s);
  const panel = $('[data-assistant-panel]'), fab = $('[data-assistant-toggle]'), closeBtn = $('[data-assistant-close]');
  const form = $('[data-assistant-form]'), input = $('[data-assistant-input]'), teaser = $('[data-assistant-teaser]');
  let opened = false, chat = null;
  function load() {
    if (chat) return;
    chat = document.createElement('script'); chat.src = root.dataset.engine;
    chat.onerror = () => { chat.remove(); chat = null; }; // The next opening tries again.
    document.head.appendChild(chat);
  }

  function setOpen(open) {
    opened = open;
    panel.hidden = !open;
    root.classList.toggle('is-open', open);
    fab.setAttribute('aria-expanded', String(open));
    fab.setAttribute('aria-label', open ? 'Close CEREVIK assistant' : 'Open CEREVIK assistant');
    if (open) {
      document.dispatchEvent(new CustomEvent('cerevik:corner', { detail: 'assistant' }));
      if (teaser) teaser.hidden = true;
      try { sessionStorage.setItem('cerevik-teaser', '1'); } catch (e) { /* ignore */ }
      load();
      setTimeout(() => input.focus({ preventScroll: true }), 60);
    }
  }

  fab.addEventListener('click', () => setOpen(!opened));
  closeBtn.addEventListener('click', () => { setOpen(false); fab.focus(); });
  document.addEventListener('cerevik:corner', e => { if (e.detail !== 'assistant' && opened) setOpen(false); });
  form.addEventListener('submit', e => e.preventDefault());
  fab.addEventListener('pointerenter', load, { once: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && opened) { setOpen(false); fab.focus(); } });
  document.querySelectorAll('[data-assistant-open]').forEach(b => b.addEventListener('click', () => setOpen(true)));

  // Gentle teaser bubble once per session
  let seen = false;
  try { seen = sessionStorage.getItem('cerevik-teaser') === '1'; } catch (e) { seen = true; }
  if (teaser && !seen) {
    setTimeout(() => { if (!opened && !document.querySelector('.wa.is-open')) teaser.hidden = false; }, 14000);
    teaser.addEventListener('click', e => { if (!e.target.closest('[data-assistant-dismiss]')) setOpen(true); });
    $('[data-assistant-dismiss]').addEventListener('click', e => { e.stopPropagation(); teaser.hidden = true; try { sessionStorage.setItem('cerevik-teaser', '1'); } catch (err) { /* ignore */ } });
  }
})();
