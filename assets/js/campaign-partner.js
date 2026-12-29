/* Business partnership: the line on the map goes to the chosen country, and the clocks and working hours of both places come from the
   browser's own time zones. Nothing is looked up and nothing about the visitor is stored. */
(() => {
  'use strict';
  const C = window.CEREVIK?.campaign, where = document.querySelector('[data-pt-where]'); if (!C || !where) return;
  const $ = s => document.querySelector(s), lands = [...document.querySelectorAll('[data-pt-land]')], clock = $('[data-pt-clock]'), say = $('[data-pt-say]'), city = $('[data-pt-city]'), HOME = 'Asia/Manila', lang = C.arabic ? 'ar-AE-u-nu-latn' : 'en-GB';
  const time = zone => new Intl.DateTimeFormat(lang, { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
  const minutes = zone => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: zone, day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value])); return p.day * 1440 + p.hour * 60 + p.minute; };
  /** Hours our clock is ahead of theirs. */
  const ahead = zone => { let d = (minutes(HOME) - minutes(zone)) / 60; while (d > 14) d -= 24 * Math.round(d / 24) || 24; while (d < -14) d += 24; return d; };
  const clean = h => `${String(Math.floor(((h % 24) + 24) % 24)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
  function draw() {
    const o = where.selectedOptions[0], town = C.say(o.dataset.city), zone = o.dataset.zone, d = ahead(zone);
    lands.forEach(g => g.classList.toggle('is-on', g.dataset.ptLand === o.value));
    clock.textContent = zone === HOME ? `${C.say('Pangasinan')} ${time(HOME)}` : `${town} ${time(zone)} · ${C.say('Pangasinan')} ${time(HOME)}`;
    // On their clock we work from 9 − d to 18 − d.
    const from = 9 - d, bar = (el, a, b) => { el.style.setProperty('--a', a / 24); el.style.setProperty('--b', b / 24); };
    city.textContent = town; bar($('[data-pt-bar="you"]'), 9, 18); const we = $('[data-pt-bar="we"]'); let start = ((from % 24) + 24) % 24; bar(we, start, start + 9); we.classList.toggle('is-over', start + 9 > 24);
    let shared = 0; for (let h = 9; h < 18; h += .5) { const ours = ((h + d) % 24 + 24) % 24; if (ours >= 9 && ours < 18) shared += .5; }
    const nine = clean(9 + d), hours = Math.floor(shared);
    say.textContent = C.arabic
      ? zone === HOME ? 'نعمل في التوقيت نفسه.' : `الساعة 9:00 في ${town} هي ${nine} لدينا. ${hours ? `نتشارك ${hours === 1 ? 'ساعة عمل واحدة' : hours === 2 ? 'ساعتي عمل' : `${hours} ساعات عمل`} كل يوم.` : 'نتفق معكم على وقت مناسب للاجتماعات في الصباح أو المساء.'}`
      : zone === HOME ? 'We work on the same clock.' : `9:00 in ${town} is ${nine} at our studio. ${hours ? `We share ${hours} working ${hours === 1 ? 'hour' : 'hours'} every day.` : 'We agree with you on a good time for meetings, early or late in the day.'}`;
  }
  where.addEventListener('change', () => { draw(); const own = document.querySelector('#ld-country'), name = where.selectedOptions[0]; if (own && !own.dataset.mine) { const o = [...own.options].find(x => x.textContent === name.textContent); if (o) own.value = o.value; } });
  document.querySelector('#ld-country')?.addEventListener('change', e => { e.target.dataset.mine = '1'; });
  // Start in the country of the visitor's own clock, when it is one of ours.
  const here = Intl.DateTimeFormat().resolvedOptions().timeZone, near = [...where.options].find(o => o.dataset.zone === here); if (near) where.value = near.value;
  draw(); setInterval(() => { if (!document.hidden) draw(); }, 20000);
})();
