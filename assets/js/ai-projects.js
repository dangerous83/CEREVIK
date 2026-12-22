/* Enhance real project links with an accessible, on-demand video dialog. */
(() => {
  'use strict';
  const dialog = document.querySelector('[data-ai-player]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const media = dialog.querySelector('[data-ai-player-media]');
  const title = dialog.querySelector('[data-ai-player-title]');
  const original = dialog.querySelector('[data-ai-player-original]');
  const status = dialog.querySelector('[data-ai-player-status]');
  let trigger;

  document.querySelectorAll('[data-ai-project]').forEach(link => {
    link.addEventListener('click', event => {
      // Keep new-tab and modified-click behaviour available.
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const url = new URL(link.href);
      const drive = link.dataset.playerType === 'drive' && url.origin === 'https://drive.google.com' && /^\/file\/d\/[\w-]+\/view$/.test(url.pathname);
      const video = link.dataset.playerType === 'video' && url.origin === 'https://www.alvinjampazar.com' && url.pathname.startsWith('/__l5e/assets-v1/') && url.pathname.endsWith('.mp4');
      if (!drive && !video) return;
      event.preventDefault();
      trigger = link;
      title.textContent = link.dataset.title;
      original.href = url.href;
      status.textContent = 'If the player cannot load, open the original video.';
      if (link.dataset.unavailable) {
        const message = document.createElement('p');
        message.className = 'ai-player__unavailable';
        message.textContent = 'This video is currently unavailable. Please check back soon.';
        media.replaceChildren(message);
        status.textContent = 'The original video link is currently unavailable.';
        dialog.showModal();
        return;
      }
      const player = document.createElement(drive ? 'iframe' : 'video');
      player.title = link.dataset.title;
      if (drive) {
        player.src = url.href.replace(/\/view$/, '/preview');
        player.allow = 'autoplay; fullscreen; encrypted-media';
        player.allowFullscreen = true;
      } else {
        player.controls = true;
        player.playsInline = true;
        player.preload = 'metadata';
        player.poster = link.dataset.poster || link.querySelector('img').src;
        player.addEventListener('error', () => {
          status.textContent = 'This video could not load here. Please open the original video.';
        }, { once: true });
        player.src = url.href;
      }
      media.replaceChildren(player);
      dialog.showModal();
      if (video) player.play().catch(() => {});
    });
  });
  dialog.querySelector('[data-ai-player-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    const video = media.querySelector('video');
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
    media.replaceChildren();
    original.removeAttribute('href');
    if (trigger) trigger.focus({ preventScroll: true });
  });
})();
