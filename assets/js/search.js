/* ==========================================================================
   CEREVIK — the search in the top bar, the part every page carries.
   It opens the window at once, so the first letters are never lost. The search itself (search-panel.js), its styles and the
   list of the whole website (search/en.json, search/ar.json, written by every build) are fetched only when somebody opens it.
   What a visitor types is searched in this browser. It is never sent, counted or stored.
   It also brings a visitor to the exact place of a result: a question opens, a film stands ready in its window.
   ========================================================================== */
(() => {
  'use strict';
  const d = document, root = d.documentElement, box = d.querySelector('[data-find]');

  /* ---------- Arriving at a result ---------- */
  const key = address => (address || '').replace(/\/(?:view)?$/, '').replace(/\?.*$/, '').split('/').pop().replace(/\.\w+$/, '');
  const OPENS = [['[data-private-film]', 'privateFilm'], ['[data-op-src]', 'opSrc'], ['[data-book]', 'book'], ['[data-film][data-film-title]:not(video)', 'film'], ['[data-photo-preview], [data-wl-preview]', 'href']];
  function arrive() {
    let hash; try { hash = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const main = d.getElementById('main'); if (!hash || !main) return;
    const opens = /^(show|watch)-/.exec(hash);
    if (opens) {
      const name = hash.slice(opens[0].length); let hit = null;
      if (opens[1] === 'watch') hit = [...main.querySelectorAll('[data-ai-project]')].find(a => a.getAttribute('href') === `#${hash}`);
      else if (name === 'showreel') hit = d.querySelector('[data-reel-open]');
      else for (const [what, field] of OPENS) { hit = [...main.querySelectorAll(what)].find(e => key(field === 'href' ? e.getAttribute('href') : e.dataset[field]) === name); if (hit) break; }
      if (!hit) return;
      history.replaceState(null, '', location.pathname + location.search); // so the same result works twice
      const group = hit.closest('[data-photo-collection][hidden]');
      if (group) { d.querySelector(`[data-photo-category="${group.dataset.photoCollection}"]`)?.click(); history.replaceState(null, '', location.pathname + location.search); }
      const more = hit.closest('details:not([open])'); if (more) more.open = true;
      if (name !== 'showreel') (hit.closest('article, li, figure') || hit).scrollIntoView({ block: 'center', behavior: 'instant' });
      hit.click(); return;
    }
    const goal = d.getElementById(hash); if (!goal || !main.contains(goal)) return;
    let closed = false; for (let e = goal; e && e !== main; e = e.parentElement) if (e.tagName === 'DETAILS' && !e.open) { e.open = true; closed = true; }
    if (closed) requestAnimationFrame(() => goal.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }
  addEventListener('hashchange', arrive);
  // The players of the page listen first, then the result opens.
  if (location.hash) { const go = () => setTimeout(arrive, 60); if (d.readyState === 'complete') go(); else addEventListener('load', go, { once: true }); }

  /* ---------- Opening the window ---------- */
  if (!box || typeof box.showModal !== 'function') { d.querySelectorAll('[data-find-open]').forEach(b => { b.hidden = true; }); return; }
  const input = box.querySelector('[data-find-input]'); let asked = false, from = null;
  function load() {
    if (asked) return; asked = true;
    const style = d.createElement('link'), script = d.createElement('script');
    style.rel = 'stylesheet'; style.href = box.dataset.style; script.src = box.dataset.engine;
    script.onerror = () => { asked = false; style.remove(); script.remove(); };
    d.head.append(style, script);
  }
  function open(by) {
    if (box.open || d.querySelector('dialog[open]')) return;
    from = by || d.activeElement; load();
    d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); // an open menu closes first
    d.dispatchEvent(new CustomEvent('cerevik:corner', { detail: 'search' }));
    box.showModal(); root.classList.add('find-open'); input.focus({ preventScroll: true }); input.select();
  }
  d.querySelectorAll('[data-find-open]').forEach(b => {
    b.addEventListener('click', () => open(b));
    ['pointerenter', 'focus'].forEach(type => b.addEventListener(type, load, { once: true }));
  });
  box.querySelector('[data-find-close]').addEventListener('click', () => box.close());
  box.querySelector('form').addEventListener('submit', e => e.preventDefault());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { root.classList.remove('find-open'); if (from?.isConnected && !box.dataset.leaving) from.focus?.({ preventScroll: true }); delete box.dataset.leaving; });
  d.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || root.classList.contains('logo-only')) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    e.preventDefault(); open();
  });
})();
