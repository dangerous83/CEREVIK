/* ==========================================================================
   CEREVIK — WhatsApp
   The visitor picks or writes a message, then picks a number by its flag.
   The message joins at the moment of the click, so website statistics never see it in the link.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.querySelector('[data-wa]');
  if (!root) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const fab = $('[data-wa-toggle]'), panel = $('[data-wa-panel]'), text = $('[data-wa-text]');
  const lines = $$('[data-wa-line]'), ideas = $$('[data-wa-say]'), clocks = $$('[data-wa-time]');
  const arabic = document.documentElement.lang === 'ar', tr = s => window.CEREVIK_TRANSLATE ? window.CEREVIK_TRANSLATE(s) : s;

  // On a service page the first message already names that service.
  const topic = /\/services\/|\/(logo-branding|interactive-screens)/.test(location.pathname) && document.querySelector('main .crumbs [aria-current]')?.textContent.trim();
  if (topic) text.value = arabic ? `مرحباً CEREVIK، أود التحدث معكم عن: ${topic}.` : `Hi CEREVIK, I would like to talk about ${topic}.`;
  const hello = text.value;

  const plain = n => `https://wa.me/${n}`;
  lines.forEach(a => a.addEventListener('click', e => { e.preventDefault(); window.open(`${plain(a.dataset.waLine)}?text=${encodeURIComponent(text.value.trim() || hello)}`, '_blank', 'noopener'); }));
  function write() {
    lines.forEach(a => { a.href = plain(a.dataset.waLine); });
    ideas.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.line === text.value)));
    text.style.height = 'auto'; if (text.scrollHeight) text.style.height = `${text.scrollHeight + 2}px`;
  }
  ideas.forEach(b => b.addEventListener('click', () => { text.value = b.dataset.line; write(); }));
  text.addEventListener('input', write);

  // The number nearest to the visitor's own clock gets a small note.
  const ahead = -new Date().getTimezoneOffset() / 60, near = ahead >= 0 && ahead < 6 ? 'AE' : ahead >= 6 ? 'PH' : '';
  lines.forEach(a => { a.querySelector('[data-wa-near]').hidden = a.dataset.region !== near; });
  const tell = () => clocks.forEach(c => { try { c.textContent = `${tr('Time there:')} ` + new Intl.DateTimeFormat('en-GB', { timeZone: c.dataset.waTime, hour: '2-digit', minute: '2-digit' }).format(new Date()); } catch { c.textContent = ''; } });

  let open = false, tick = 0;
  function setOpen(next, back) {
    if (open === next) return;
    open = next; panel.hidden = !open; root.classList.toggle('is-open', open); clearInterval(tick);
    fab.setAttribute('aria-expanded', String(open)); fab.setAttribute('aria-label', tr(open ? 'Close WhatsApp chat' : 'Open WhatsApp chat'));
    if (open) { document.dispatchEvent(new CustomEvent('cerevik:corner', { detail: 'whatsapp' })); tell(); tick = setInterval(tell, 15000); write(); ideas[0].focus({ preventScroll: true }); }
    else if (back) fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', () => setOpen(!open, true));
  $('[data-wa-close]').addEventListener('click', () => setOpen(false, true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false, true); });
  document.addEventListener('pointerdown', e => { if (open && !root.contains(e.target) && !e.target.closest('[data-wa-open]')) setOpen(false); });
  document.addEventListener('cerevik:corner', e => { if (e.detail !== 'whatsapp') setOpen(false); });
  document.querySelectorAll('[data-wa-open]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); setOpen(true); }));
  write();
})();
