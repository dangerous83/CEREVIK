/* Prices in dirham, dollar or peso, on the Pricing page and the landing pages (src/currency.mjs). The dirham is the price; the rates stand
   on the buttons. The choice is remembered in this browser, so every page with prices opens in the same currency. */
(() => {
  'use strict';
  const d = document, html = d.documentElement, C = window.CEREVIK, radios = [...d.querySelectorAll('[data-cur-switch] input')]; if (!C || !radios.length) return;
  const KEY = 'cerevik-currency', arabic = html.lang === 'ar', say = t => window.CEREVIK_AR?.[t] || t, picks = [...d.querySelectorAll('[data-cur-pick]')];
  const RATES = Object.fromEntries(radios.map(r => [r.value, { rate: +r.dataset.rate, step: +r.dataset.step }]));
  let code = 'AED'; try { const kept = localStorage.getItem(KEY); if (RATES[kept]) code = kept; } catch { /* Private window. */ }

  const convert = (aed, c = code) => Math.round(aed * RATES[c].rate / RATES[c].step) * RATES[c].step, money = n => n.toLocaleString('en-US');
  /** "PHP 7,890", in Arabic "7,890 بيزو". */
  const amount = (aed, c, ar = arabic) => ar ? `${money(convert(aed, c))} ${say(c)}` : `${c} ${money(convert(aed, c))}`;
  function paint(root = d) {
    for (const el of root.querySelectorAll('[data-sum]')) { const { sum, less } = el.dataset; el.querySelector('i').textContent = say(code); el.querySelector('[data-sum-n]').textContent = money(convert(sum) - (less ? convert(less) : 0)); }
  }
  function all() {
    html.dataset.cur = code; paint();
    for (const el of d.querySelectorAll('[data-others]')) {
      const part = c => `<span class="cur-sum"><i>${say(c)}</i> <span>${money(convert(el.dataset.others, c))}</span></span>`, about = `<span>${say('about')}</span> `, rest = Object.keys(RATES).filter(c => c !== code && c !== 'AED').map(part).join(' · ');
      el.innerHTML = code === 'AED' ? about + rest : `${part('AED')} · ${about}${rest}`;
    }
    radios.forEach(r => { r.checked = r.value === code; }); picks.forEach(p => { p.value = code; });
  }
  function choose(c) { code = c; try { localStorage.setItem(KEY, c); } catch { /* It holds for this page only. */ } all(); }
  radios.forEach(r => r.addEventListener('change', () => choose(r.value))); picks.forEach(p => p.addEventListener('change', () => choose(p.value)));

  C.currency = {
    paint,
    /** For a message to the studio: the dirham price, and what the visitor saw. */
    words: (aed, ar = arabic) => code === 'AED' ? amount(aed, 'AED', ar) : `${amount(aed, 'AED', ar)} (${ar ? 'نحو' : 'about'} ${amount(aed, code, ar)})`
  };
  all();
})();
