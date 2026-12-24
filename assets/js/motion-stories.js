/* Our own stories on the Motion Design page: a cover starts to move when the pointer rests on it (or the keyboard reaches it), turns a little towards the pointer,
   and the line under it shows how far the clip is. The clip has no sound and loads only then. A press opens the whole story (ai-projects.js).
   Touch screens, less motion and a wish to save data keep the still cover. */
document.querySelectorAll('[data-mx]').forEach(root => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  const limit = n => Math.max(-1, Math.min(1, n));
  root.querySelectorAll('[data-mx-clip]').forEach(card => {
    const pic = card.querySelector('.mx-card__pic'); let clip = null, wait = 0, frame = 0, wanted = false;
    const line = () => { if (clip?.duration) card.style.setProperty('--at', (clip.currentTime / clip.duration).toFixed(4)); frame = requestAnimationFrame(line); };
    const start = () => {
      if (wanted) return; wanted = true;
      wait = setTimeout(() => {
        if (!clip) {
          clip = document.createElement('video'); clip.muted = clip.loop = clip.playsInline = true; clip.preload = 'auto'; clip.tabIndex = -1; clip.setAttribute('aria-hidden', 'true');
          clip.addEventListener('playing', () => { if (wanted) card.classList.add('is-moving'); });
          clip.src = card.dataset.mxClip; pic.querySelector('img').after(clip);
        }
        clip.play().catch(() => {}); cancelAnimationFrame(frame); line();
      }, 120);
    };
    const stop = () => {
      wanted = false; clearTimeout(wait); cancelAnimationFrame(frame); card.classList.remove('is-moving');
      ['--x', '--y', '--at'].forEach(p => card.style.removeProperty(p));
      if (clip) { clip.pause(); setTimeout(() => { if (!wanted) clip.currentTime = 0; }, 450); }
    };
    card.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') start(); });
    card.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = card.getBoundingClientRect(), h = pic.offsetHeight; card.style.setProperty('--x', limit((e.clientX - b.left) / b.width * 2 - 1).toFixed(3)); card.style.setProperty('--y', limit((e.clientY - b.top) / h * 2 - 1).toFixed(3)); });
    card.addEventListener('pointerleave', stop);
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) start(); });
    card.addEventListener('blur', stop); card.addEventListener('click', stop);
  });
});
