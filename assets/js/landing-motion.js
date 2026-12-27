/* ==========================================================================
   CEREVIK — /motion-design-video: the name from the form, cut into letters that can move
   assets/js/landing.js says which name and which film (event "ld:name"), assets/css/landing-motion.css moves the letters.
   ========================================================================== */
(() => {
  'use strict';
  const d = document, hero = d.querySelector('.ld-hero--motion'); if (!hero) return;
  const $$ = (s, c = hero) => [...c.querySelectorAll(s)], boxes = $$('[data-lm-name]'), initial = hero.querySelector('[data-lm-initial]');
  // Letters that hold hands (Arabic, Urdu, Hindi …) stay together: the whole word is one part.
  const JOINED = /[\u0590-\u0dff\ufb1d-\ufeff]/, ARABIC = /[\u0600-\u06ff]/, parts = 'Segmenter' in Intl ? t => [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(t)].map(s => s.segment) : t => [...t];
  const span = (cls, text) => { const el = d.createElement('span'); el.className = cls; if (text) el.textContent = text; return el; };

  let shown = '';
  function write(name, own) {
    const same = [...name].findIndex((c, i) => c !== shown[i]), old = same < 0 ? name.length : same, words = name.split(' ');
    for (const box of boxes) {
      let n = 0, at = 0;
      box.firstElementChild.replaceChildren(...words.flatMap((word, i) => {
        const w = span('lm-w');
        for (const p of JOINED.test(word) ? [word] : parts(word)) { const l = span('lm-l', p); l.style.setProperty('--i', n++); if ((at += p.length) > old) l.classList.add('is-new'); w.append(l); }
        at++; return i ? [' ', w] : [w];
      }));
    }
    const first = parts((own ? words[0] : words.at(-1)).replace(/^ال(?=..)/, '')).find(c => /[\p{L}\p{N}]/u.test(c)); if (first) initial.textContent = first.toLocaleUpperCase();
    shown = name; hero.querySelector('.lm-box').classList.toggle('is-arabic', ARABIC.test(name)); fit();
  }
  /** Every film gives the name its own room. A long name gets smaller, a very long one takes two lines. */
  function fit() {
    for (const box of boxes) {
      const line = box.firstElementChild, room = box.closest('.lm-row') ? box.closest('.lm-box').clientWidth : box.clientWidth; if (!room) continue;
      box.classList.remove('is-two'); line.style.maxWidth = ''; box.style.setProperty('--fit', 1);
      const k = room / Math.max(1, line.offsetWidth); if (k >= 1) continue;
      if (k < .58 && shown.includes(' ')) { box.classList.add('is-two'); line.style.maxWidth = `${room}px`; let f = Math.min(.62, k * 1.7); do { box.style.setProperty('--fit', f.toFixed(3)); f -= .04; } while (f > .16 && (line.scrollWidth > room + 1 || line.offsetHeight > room * .5)); } else box.style.setProperty('--fit', (k * .985).toFixed(3));
    }
  }

  let pause = 0;
  const again = () => { const film = $$('.lm-act').find(s => s.classList.contains('is-on')); if (!film) return; film.classList.remove('is-on'); void film.offsetWidth; film.classList.add('is-on'); };
  hero.addEventListener('ld:name', e => {
    const { name, own, typing } = e.detail; if (!name) return;
    if (typing) { hero.classList.add('is-typing'); clearTimeout(pause); pause = setTimeout(() => { hero.classList.remove('is-typing'); again(); }, 900); }
    if (name !== shown) write(name, own);
  });

  write(boxes[0].textContent.trim());
  new ResizeObserver(fit).observe(hero.querySelector('.lm-box')); d.fonts?.ready.then(fit); d.fonts?.addEventListener?.('loadingdone', fit);
})();
