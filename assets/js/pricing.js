/* The Pricing page: the five buttons show one service at a time, the address remembers which one, and the chosen package
   travels to the contact form. Without this script the services simply follow each other. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, page = document.querySelector('[data-pr]'); if (!K || !page) return;
  const { $, $$ } = K, list = $('[data-pr-tabs]', page), tabs = $$('[data-pr-tab]', list), ids = tabs.map(t => t.dataset.prTab), panels = ids.map(id => document.getElementById(id));

  list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', list.parentElement.getAttribute('aria-label'));
  tabs.forEach((t, i) => { t.id = `${ids[i]}-tab`; t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', ids[i]); panels[i].setAttribute('role', 'tabpanel'); panels[i].setAttribute('aria-labelledby', t.id); });

  function show(i) {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.hidden = k !== i; });
  }
  /** The address and the language button keep the service, so a link can point at it and Arabic opens the same one. */
  function keep(i) {
    history.replaceState(history.state, '', `#${ids[i]}`);
    const other = $('[data-language-switch]'); if (other) { const u = new URL(other.href); u.hash = ids[i]; other.href = u.href; }
  }
  const asked = () => ids.indexOf(location.hash.slice(1));
  /** A link to one service arrives with the five buttons in view: at the top of the page, on a phone right above the packages. */
  function arrive(i) { page.style.setProperty('--pr-back', `${Math.round(panels[i].getBoundingClientRect().top - list.getBoundingClientRect().top)}px`); panels[i].scrollIntoView(); }

  tabs.forEach((t, i) => {
    t.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); show(i); keep(i); });
    t.addEventListener('keydown', e => {
      const step = { ArrowRight: K.rtl ? -1 : 1, ArrowLeft: K.rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[e.key], n = tabs.length;
      const to = step ? (i + step + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : e.key === ' ' ? i : -1; if (to < 0) return;
      e.preventDefault(); show(to); keep(to); tabs[to].focus();
    });
  });
  addEventListener('hashchange', () => { const i = asked(); if (i >= 0) { show(i); arrive(i); } });
  show(Math.max(0, asked())); page.classList.add('is-live'); if (asked() >= 0) arrive(asked());

  // The choice travels to the contact form in this tab.
  for (const a of $$('[data-pr-pick]', page)) a.addEventListener('click', () => {
    const card = a.closest('.pr-card'), of = s => $(s, card)?.textContent.replace(/\s+/g, ' ').trim(), size = of('[data-pr-size]'), sum = [of('.pr-card__now i'), of('.pr-card__now b')];
    if (K.arabic) sum.reverse(); // 2,400 درهم
    const what = `${$('h2', a.closest('[data-pr-panel]')).textContent}: ${of('[data-pr-name]')}${size ? ` (${size})` : ''}${K.arabic ? '،' : ','} ${[...sum, of('.pr-card__per')].filter(Boolean).join(' ')}.`;
    K.idea(K.arabic ? `اخترت من صفحة الأسعار:\n${what}\n` : `I chose this on your Pricing page:\n${what}\n`);
  });
})();
