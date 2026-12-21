/* Collections stay separate; the preview only browses within its collection. */
(() => {
  'use strict';
  const portfolio = document.querySelector('[data-photo-portfolio]');
  if (!portfolio) return;
  const groups = [...portfolio.querySelectorAll('[data-photo-collection]')];
  const categories = [...portfolio.querySelectorAll('[data-photo-category]')];
  function showCollection(slug) {
    if (!groups.some(g => g.dataset.photoCollection === slug)) slug = groups[0].dataset.photoCollection;
    groups.forEach(g => { g.hidden = g.dataset.photoCollection !== slug; });
    categories.forEach(a => {
      if (a.dataset.photoCategory === slug) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  function fromHash() { showCollection(location.hash.replace(/^#photos-/, '')); }
  categories.forEach(a => a.addEventListener('click', () => showCollection(a.dataset.photoCategory)));
  window.addEventListener('hashchange', fromHash);
  fromHash();

  const dialog = document.querySelector('[data-photo-dialog]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  let trigger, collection = [], index = 0, collectionName = '';
  const previous = dialog.querySelector('[data-photo-prev]');
  const next = dialog.querySelector('[data-photo-next]');
  function render() {
    const link = collection[index], original = link.querySelector('img');
    const image = dialog.querySelector('[data-photo-image]');
    image.src = link.href; image.alt = original.alt;
    image.width = Number(original.getAttribute('width')); image.height = Number(original.getAttribute('height'));
    dialog.querySelector('#photo-preview-title').textContent = `${collectionName} · Photo ${link.dataset.photoNumber.padStart(2, '0')}`;
    dialog.querySelector('#photo-preview-caption').textContent = original.alt;
    dialog.querySelector('[data-photo-position]').textContent = `${index + 1} / ${collection.length}`;
    previous.disabled = index === 0; next.disabled = index === collection.length - 1;
  }
  portfolio.addEventListener('click', event => {
    const link = event.target.closest('[data-photo-preview]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault(); trigger = link;
    const group = link.closest('[data-photo-collection]');
    collection = [...group.querySelectorAll('[data-photo-preview]')];
    collectionName = group.querySelector('h2').textContent; index = collection.indexOf(link);
    render(); dialog.showModal(); document.documentElement.classList.add('photo-preview-open');
    dialog.querySelector('[data-photo-close]').focus();
  });
  previous.addEventListener('click', () => { if (index > 0) { index--; render(); } });
  next.addEventListener('click', () => { if (index < collection.length - 1) { index++; render(); } });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' && index > 0) { event.preventDefault(); index--; render(); }
    if (event.key === 'ArrowRight' && index < collection.length - 1) { event.preventDefault(); index++; render(); }
  });
  dialog.querySelector('[data-photo-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('photo-preview-open');
    if (trigger && trigger.closest('[data-photo-collection]').hidden === false) trigger.focus({ preventScroll: true });
  });
})();
