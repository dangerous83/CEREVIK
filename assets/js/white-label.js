/* Search, industry filters and image previews. All choices work without JS. */
(() => {
  'use strict';
  const gallery = document.querySelector('[data-wl-gallery]');
  if (!gallery) return;
  const cards = [...gallery.querySelectorAll('[data-wl-card]')];
  const search = gallery.querySelector('#wl-search');
  const category = gallery.querySelector('#wl-category');
  const status = gallery.querySelector('[data-wl-status]');
  const empty = gallery.querySelector('[data-wl-empty]');
  const more = gallery.querySelector('[data-wl-more]');
  const pageSize = 24;
  let limit = pageSize;
  const normalise = value => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  function render() {
    const query = normalise(search.value);
    const matches = cards.filter(card => (category.value === 'all' || card.dataset.category === category.value) && normalise(`${card.dataset.name} ${card.dataset.category} ${card.dataset.id} ${card.querySelector('h3').textContent} ${card.querySelector('.wl-card__category').textContent}`).includes(query));
    const visible = new Set(matches.slice(0, limit));
    cards.forEach(card => { card.hidden = !visible.has(card); });
    status.textContent = `Showing ${visible.size} of ${matches.length} design${matches.length === 1 ? '' : 's'}`;
    empty.hidden = matches.length > 0;
    more.hidden = matches.length <= limit;
    more.textContent = `Explore more designs (${Math.min(pageSize, Math.max(0, matches.length - limit))} more)`;
  }
  function filter() { limit = pageSize; render(); }
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  gallery.querySelectorAll('[data-wl-reset]').forEach(button => button.addEventListener('click', () => {
    search.value = ''; category.value = 'all'; filter(); search.focus();
  }));
  more.addEventListener('click', () => {
    const wasHidden = new Set(cards.filter(card => card.hidden));
    limit += pageSize; render();
    const firstNew = cards.find(card => wasHidden.has(card) && !card.hidden);
    if (firstNew) firstNew.querySelector('[data-wl-preview]').focus({ preventScroll: true });
  });
  gallery.querySelector('[data-wl-tools]').hidden = false;
  render();

  const dialog = document.querySelector('[data-wl-dialog]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  let trigger;
  gallery.addEventListener('click', event => {
    const link = event.target.closest('[data-wl-preview]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const card = link.closest('[data-wl-card]');
    event.preventDefault(); trigger = link;
    dialog.querySelector('#wl-preview-title').textContent = card.dataset.name;
    dialog.querySelector('[data-wl-dialog-category]').textContent = card.dataset.category;
    dialog.querySelector('[data-wl-dialog-id]').textContent = card.dataset.id;
    const image = dialog.querySelector('[data-wl-dialog-image]');
    image.src = link.href; image.alt = `${card.dataset.name} website design reference`;
    dialog.querySelector('[data-wl-dialog-choose]').href = card.querySelector('[data-wl-choose]').href;
    dialog.showModal(); document.documentElement.classList.add('wl-preview-open');
    dialog.querySelector('[data-wl-close]').focus();
  });
  dialog.querySelector('[data-wl-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { document.documentElement.classList.remove('wl-preview-open'); if (trigger) trigger.focus({ preventScroll: true }); });
})();
