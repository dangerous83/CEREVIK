/* CEREVIK — the posts of our Instagram on the Blog page. /api/blog names them (server/blog-feed.mjs); each opens in a window of this page. */
(() => {
  'use strict';
  const d = document, room = d.querySelector('[data-insta]'); if (!room) return;
  const $ = (s, c = room) => c.querySelector(s), list = $('[data-insta-list]'), card = $('[data-insta-card]'), box = $('[data-insta-box]'), media = $('[data-insta-media]'), arabic = d.documentElement.lang === 'ar';
  const day = new Intl.DateTimeFormat(arabic ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), song = on => window.CEREVIK?.song?.guest?.('film', on);
  const stamp = (el, at) => { el.textContent = day.format(at); el.dateTime = new Date(at).toISOString(); };
  const isFilm = f => f.endsWith('.mp4');

  function open(post) {
    // A video stands after its own still picture in the list. The still becomes its cover.
    const parts = post.files.map((f, i) => ({ f, cover: isFilm(f) ? post.files[i - 1] : '' })).filter(({ f }, i) => f && !(post.files[i + 1] && isFilm(post.files[i + 1])));
    media.replaceChildren(...parts.map(({ f, cover }) => {
      if (!isFilm(f)) return Object.assign(d.createElement('img'), { src: f, alt: '', decoding: 'async' });
      const v = Object.assign(d.createElement('video'), { src: f, poster: cover, controls: true, playsInline: true, preload: 'metadata' });
      v.addEventListener('play', () => { song(true); media.querySelectorAll('video').forEach(o => o !== v && o.pause()); }); ['pause', 'ended'].forEach(n => v.addEventListener(n, () => song(false))); return v;
    }));
    const text = $('.insta-box__text'), link = $('a', text), words = $('p', text);
    stamp($('time', text), post.at); words.textContent = post.text; words.hidden = !post.text; link.hidden = !post.link; if (post.link) link.href = post.link;
    box.showModal(); d.documentElement.classList.add('has-insta'); media.scrollLeft = 0; box.scrollTop = 0; $('video', media)?.play().catch(() => {});
  }
  box.addEventListener('close', () => { media.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); media.replaceChildren(); song(false); d.documentElement.classList.remove('has-insta'); });
  box.addEventListener('click', e => { if (e.target === box) box.close(); }); $('[data-insta-close]').addEventListener('click', () => box.close());

  fetch('/api/blog', { headers: { Accept: 'application/json' } }).then(r => r.ok ? r.json() : null).then(said => {
    const posts = (said?.posts || []).filter(p => /^\/media\/blog\//.test(p.files?.[0] || '')); if (!posts.length) return;
    list.append(...posts.map(post => {
      const item = card.content.cloneNode(true), button = $('button', item), first = post.text.split('\n').find(l => l.trim()) || 'CEREVIK';
      $('img', item).src = post.files[0]; $('.insta-card__play', item).hidden = !post.files.some(isFilm); stamp($('time', item), post.at); $('b', item).textContent = first;
      button.addEventListener('click', () => open(post)); return item;
    })); list.hidden = false;
  }).catch(() => {});
})();
