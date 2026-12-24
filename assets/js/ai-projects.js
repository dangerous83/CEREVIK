/* Our films play in a window on the page itself. Nothing here opens another tab. */
(() => {
  'use strict';
  const dialog = document.querySelector('[data-ai-player]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const media = dialog.querySelector('[data-ai-player-media]');
  const title = dialog.querySelector('[data-ai-player-title]');
  const status = dialog.querySelector('[data-ai-player-status]');
  const closeButton = dialog.querySelector('[data-ai-player-close]');
  const say = text => window.CEREVIK_AR && document.documentElement.lang === 'ar' && window.CEREVIK_AR[text] || text;
  let trigger;

  /* The three places our films come from. Any other address is refused. */
  const KNOWN = {
    drive: url => url.origin === 'https://drive.google.com' && /^\/file\/d\/[\w-]+\/view$/.test(url.pathname),
    video: url => url.origin === 'https://www.alvinjampazar.com' && url.pathname.startsWith('/__l5e/assets-v1/') && url.pathname.endsWith('.mp4'),
    site: url => url.origin === location.origin && /^\/media\/[a-z0-9-]+\.mp4$/.test(url.pathname)
  };

  function frame(url) {
    const player = document.createElement('iframe');
    // Without "allow-popups" Drive's own corner button cannot open another tab.
    player.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    player.allow = 'autoplay; fullscreen; encrypted-media';
    player.allowFullscreen = true;
    player.src = url.href.replace(/\/view$/, '/preview');
    return player;
  }
  function screen(url, link) {
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.preload = 'auto';
    player.poster = link.dataset.poster || link.querySelector('img')?.src || '';
    player.addEventListener('error', () => { if (dialog.open) status.textContent = say('This film could not load. Please try again in a moment.'); }, { once: true });
    player.src = url.href;
    return player;
  }

  function open(link) {
    let url; try { url = new URL(link.dataset.filmUrl, location.href); } catch { return false; }
    const type = link.dataset.playerType;
    if (!Object.hasOwn(KNOWN, type) || !KNOWN[type](url)) return false;
    trigger = link;
    title.textContent = link.dataset.title;
    status.textContent = '';
    dialog.dataset.shape = link.dataset.filmShape || 'wide';
    const player = type === 'drive' ? frame(url) : screen(url, link);
    player.title = link.dataset.title;
    media.replaceChildren(player);
    dialog.showModal();
    if (type !== 'drive') player.play().catch(() => {});
    return true;
  }

  const links = [...document.querySelectorAll('[data-ai-project]')];
  links.forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (open(link)) event.preventDefault();
  }));
  // A press before this script was ready, or a shared address, still opens the film.
  if (location.hash.startsWith('#watch-')) {
    const link = links.find(a => a.getAttribute('href') === location.hash);
    if (link) { history.replaceState(null, '', location.pathname + location.search); open(link); }
  }

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  // After a press inside Drive's player the keys belong to Drive. When the hand leaves the film they come back, so Esc closes the window.
  media.addEventListener('pointerleave', () => { if (dialog.open && !document.fullscreenElement && document.activeElement?.tagName === 'IFRAME') closeButton.focus({ preventScroll: true }); });
  dialog.addEventListener('close', () => {
    const video = media.querySelector('video');
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
    media.replaceChildren();
    if (trigger) trigger.focus({ preventScroll: true });
  });
})();
