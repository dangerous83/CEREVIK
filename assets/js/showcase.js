/* CEREVIK showcase: in-page brand book viewer and brand film player.
   Brand books are shown as page images (no PDF is published), so they stay on the page
   and there is no file to download. Films play from Google Drive in a dialog. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const pad = n => String(n).padStart(2, '0');
  const svg = d => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICO = {
    close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    prev: svg('<path d="m15 18-6-6 6-6"/>'),
    next: svg('<path d="m9 18 6-6-6-6"/>'),
    grid: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    full: svg('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>')
  };
  const block = e => e.preventDefault();
  let lastTrigger = null;

  /* ---------- Brand book viewer ---------- */
  let book = null;
  const viewer = document.createElement('dialog');
  viewer.className = 'bookview';
  viewer.setAttribute('aria-labelledby', 'bookview-title');
  viewer.innerHTML = `
    <div class="bookview__top">
      <div class="bookview__heading"><span class="bookview__kind" data-bv-kind></span><h2 class="bookview__title" id="bookview-title" data-bv-title></h2></div>
      <p class="bookview__count" data-bv-count aria-live="polite"></p>
      <div class="bookview__tools">
        <button class="bookview__btn" type="button" data-bv-grid aria-pressed="true" aria-label="Show or hide page thumbnails">${ICO.grid}</button>
        <button class="bookview__btn bookview__btn--full" type="button" data-bv-full aria-label="Full screen">${ICO.full}</button>
        <button class="bookview__btn" type="button" data-bv-close aria-label="Close">${ICO.close}</button>
      </div>
    </div>
    <div class="bookview__stage" data-bv-stage>
      <button class="bookview__nav bookview__nav--prev" type="button" data-bv-prev aria-label="Previous page">${ICO.prev}</button>
      <figure class="bookview__page" data-bv-page><img alt="" data-bv-img draggable="false"><span class="bookview__shield" aria-hidden="true"></span><span class="bookview__spin" aria-hidden="true"></span></figure>
      <button class="bookview__nav bookview__nav--next" type="button" data-bv-next aria-label="Next page" autofocus>${ICO.next}</button>
    </div>
    <div class="bookview__strip" data-bv-strip role="list" aria-label="Pages"></div>
    <div class="bookview__progress" aria-hidden="true"><span data-bv-bar></span></div>`;
  const el = {
    title: $('[data-bv-title]', viewer), kind: $('[data-bv-kind]', viewer), count: $('[data-bv-count]', viewer),
    page: $('[data-bv-page]', viewer), img: $('[data-bv-img]', viewer), strip: $('[data-bv-strip]', viewer),
    bar: $('[data-bv-bar]', viewer), prev: $('[data-bv-prev]', viewer), next: $('[data-bv-next]', viewer),
    grid: $('[data-bv-grid]', viewer), full: $('[data-bv-full]', viewer)
  };
  viewer.addEventListener('contextmenu', block);
  viewer.addEventListener('dragstart', block);

  const src = (i, thumb) => `${book.base}${thumb ? 't/' : ''}${pad(i)}.webp`;
  const preload = i => { if (i >= 1 && i <= book.pages) { const im = new Image(); im.src = src(i); } };

  function show(i) {
    if (!book) return;
    i = Math.max(1, Math.min(book.pages, i));
    const dir = i >= book.current ? 1 : -1;
    book.current = i;
    el.page.classList.add('is-loading');
    el.page.style.setProperty('--dir', dir);
    const target = src(i);
    const done = () => { if (book && book.current === i) { el.page.classList.remove('is-loading'); el.page.classList.remove('is-turn'); void el.page.offsetWidth; el.page.classList.add('is-turn'); } };
    el.img.onload = done; el.img.onerror = done;
    el.img.src = target;
    if (el.img.complete && el.img.naturalWidth) done();
    el.img.alt = `${book.title}, page ${i} of ${book.pages}`;
    el.count.textContent = `${pad(i)} / ${pad(book.pages)}`;
    spots();
    el.bar.style.width = `${(i / book.pages) * 100}%`;
    el.prev.disabled = i === 1; el.next.disabled = i === book.pages;
    el.strip.querySelectorAll('.is-current').forEach(b => { b.classList.remove('is-current'); b.removeAttribute('aria-current'); });
    const t = el.strip.children[i - 1];
    if (t) { t.classList.add('is-current'); t.setAttribute('aria-current', 'page'); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: book.ready ? 'smooth' : 'auto' }); }
    preload(i + 1); preload(i + 2); preload(i - 1);
  }

  // Places to tap on a page: a book with data-book-links has a list per page of [x, y, width, height, page or address, text], in thousandths
  function spots() {
    el.page.querySelectorAll('.bookview__spot').forEach(a => a.remove());
    ((book.links || [])[book.current - 1] || []).forEach(([x, y, w, h, to, text]) => {
      const a = document.createElement('a'), inside = typeof to === 'number';
      a.className = 'bookview__spot'; a.href = inside ? '#' : to; a.draggable = false;
      a.setAttribute('aria-label', text || (inside ? `Page ${to}` : to.replace(/^\w+:(\/\/)?/, '')));
      a.style.cssText = `left:${x / 10}%;top:${y / 10}%;width:${w / 10}%;height:${h / 10}%`;
      if (inside) a.addEventListener('click', e => { e.preventDefault(); show(to); });
      else if (/^http/.test(to) && new URL(to).hostname.replace('www.', '') !== location.hostname.replace('www.', '')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      el.page.append(a);
    });
  }
  function openBook(trigger) {
    const d = trigger.dataset;
    book = { links: null, base: d.book, pages: +d.bookPages, title: d.bookTitle || 'Brand book', current: 1, ready: false, ratio: +(d.bookRatio || 1.414) };
    el.title.textContent = book.title;
    el.kind.textContent = d.bookKind || 'Brand book';
    viewer.style.setProperty('--ratio', book.ratio);
    viewer.classList.toggle('is-landscape', book.ratio > 1);
    el.strip.innerHTML = Array.from({ length: book.pages }, (_, k) => `<button type="button" class="bookview__thumb" role="listitem" data-bv-go="${k + 1}" aria-label="Page ${k + 1}"><img src="${src(k + 1, true)}" alt="" loading="lazy" decoding="async" draggable="false"><span>${pad(k + 1)}</span></button>`).join('');
    lastTrigger = trigger;
    viewer.showModal();
    document.documentElement.classList.add('has-bookview');
    show(+(d.bookStart || 1));
    book.ready = true;
    if (d.bookLinks) { const mine = book; fetch(d.bookLinks).then(r => r.json()).then(list => { mine.links = list; if (book === mine) spots(); }).catch(() => {}); }
  }

  function closeBook() { if (viewer.open) viewer.close(); }
  viewer.addEventListener('close', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    document.documentElement.classList.remove('has-bookview');
    el.img.removeAttribute('src'); el.strip.innerHTML = ''; book = null;
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  });
  $('[data-bv-close]', viewer).addEventListener('click', closeBook);
  el.prev.addEventListener('click', () => show(book.current - 1));
  el.next.addEventListener('click', () => show(book.current + 1));
  el.strip.addEventListener('click', e => { const b = e.target.closest('[data-bv-go]'); if (b) show(+b.dataset.bvGo); });
  el.grid.addEventListener('click', () => { const off = viewer.classList.toggle('is-strip-off'); el.grid.setAttribute('aria-pressed', String(!off)); });
  if (!document.fullscreenEnabled) el.full.hidden = true;
  el.full.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else viewer.requestFullscreen().catch(() => {}); });
  // click on the dimmed area closes; click on the page turns forward
  viewer.addEventListener('click', e => { if (e.target === viewer || e.target.matches('[data-bv-stage]')) closeBook(); });
  el.page.addEventListener('click', e => { if (e.target.closest('.bookview__spot')) return; const r = el.page.getBoundingClientRect(); show(book.current + (e.clientX - r.left < r.width * 0.3 ? -1 : 1)); });
  viewer.addEventListener('keydown', e => {
    if (!book) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); show(book.current + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); show(book.current - 1); }
    else if (e.key === 'Home') { e.preventDefault(); show(1); }
    else if (e.key === 'End') { e.preventDefault(); show(book.pages); }
  });
  // swipe on touch screens
  let sx = 0, sy = 0;
  el.page.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  el.page.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); show(book.current + (dx < 0 ? 1 : -1)); }
  });

  /* ---------- Brand film player ---------- */
  const film = document.createElement('dialog');
  film.className = 'filmview';
  film.setAttribute('aria-labelledby', 'filmview-title');
  film.innerHTML = `
    <div class="bookview__top">
      <div class="bookview__heading"><span class="bookview__kind" data-fv-kind></span><h2 class="bookview__title" id="filmview-title" data-fv-title></h2></div>
      <div class="bookview__tools"><button class="bookview__btn" type="button" data-fv-close aria-label="Close video">${ICO.close}</button></div>
    </div>
    <div class="filmview__frame" data-fv-frame></div>`;
  const fFrame = $('[data-fv-frame]', film);
  function openFilm(trigger) {
    let url;
    try { url = new URL(trigger.dataset.film); } catch { return; }
    if (url.origin !== 'https://drive.google.com' || !/^\/file\/d\/[\w-]+\/(view|preview)$/.test(url.pathname)) return;
    $('[data-fv-title]', film).textContent = trigger.dataset.filmTitle || 'Brand film';
    $('[data-fv-kind]', film).textContent = trigger.dataset.filmKind || 'Brand film';
    const f = document.createElement('iframe');
    f.src = url.origin + url.pathname.replace(/\/view$/, '/preview');
    f.title = trigger.dataset.filmTitle || 'Brand film';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation'); // Drive's own button cannot open another tab
    f.allow = 'autoplay; fullscreen; encrypted-media';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    fFrame.replaceChildren(f);
    lastTrigger = trigger;
    film.showModal();
  }
  $('[data-fv-close]', film).addEventListener('click', () => film.close());
  film.addEventListener('click', e => { if (e.target === film) film.close(); });
  film.addEventListener('close', () => { fFrame.replaceChildren(); if (lastTrigger) lastTrigger.focus({ preventScroll: true }); });

  /* ---------- Triggers ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-book], [data-film]');
    if (!t) return;
    e.preventDefault();
    if (!viewer.isConnected) document.body.append(viewer, film);
    // close an open mega menu or drawer first so the dialog sits on a clean page
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    if (t.matches('[data-book]')) openBook(t); else openFilm(t);
  });
})();
