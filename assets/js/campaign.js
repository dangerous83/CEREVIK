/* ==========================================================================
   CEREVIK — the landing pages with a tailored quote (src/pages/campaigns/)
   · A name written on the first screen or in the form stands in the pictures, in the form and in the WhatsApp message at once
   · The choice of the first screen and the choice in the form are always the same
   · The first screen of each page has a small script of its own. It hears "ld:name" and "ld:show" on [data-ld-hero]
   · The form goes through CEREVIK.deliver (main.js) to our server, like every other form. Nothing written here goes to statistics
   ========================================================================== */
(() => {
  'use strict';
  const d = document, html = d.documentElement, form = d.querySelector('[data-ld-form]'); if (!form) return;
  const C = window.CEREVIK, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 860px)'), arabic = html.lang === 'ar', EASE = 'cubic-bezier(.16, 1, .3, 1)';
  const say = text => window.CEREVIK_AR?.[text] || text, { EMAIL, clean } = C.validate, T0 = Date.now();
  const hero = $('[data-ld-hero]'), tell = (event, target) => d.dispatchEvent(new CustomEvent('cerevik:analytics', { detail: { event, target } }));

  /* ---------- The name ---------- */
  const inputs = $$('[data-ld-type]'), brands = $$('[data-ld-brand]'); let typed = '';
  brands.forEach(el => { el.dataset.own = el.textContent; });
  /** A name is as large as its place allows. A very long one of several words takes two lines, as on a real sign. */
  function fit() {
    for (const word of $$('[data-ld-fit]')) {
      const box = word.closest('[data-ld-fitbox]'); if (!box?.clientWidth) continue;
      const look = getComputedStyle(box), room = box.clientWidth - parseFloat(look.paddingLeft) - parseFloat(look.paddingRight);
      word.classList.remove('is-two'); word.style.setProperty('--fit', 1); const k = room / Math.max(1, word.offsetWidth); if (k >= 1) continue;
      if (k < .6 && /\S\s+\S/.test(word.textContent)) { word.classList.add('is-two'); word.style.setProperty('--fit', Math.max(.3, Math.min(.72, k * 1.6)).toFixed(3)); } else word.style.setProperty('--fit', Math.max(.2, k * .98).toFixed(3));
    }
  }
  function name(from) {
    typed = clean(from.value, 60).replace(/\s+/g, ' ');
    inputs.forEach(el => { if (el !== from) el.value = from.value; });
    brands.forEach(el => { el.textContent = typed || el.dataset.own; el.classList.toggle('is-arabic', /[\u0600-\u06ff]/.test(el.textContent)); });
    fit(); hero.dispatchEvent(new CustomEvent('ld:name', { detail: { name: typed } }));
  }
  inputs.forEach(el => el.addEventListener('input', () => name(el)));

  /* ---------- The choice ---------- */
  const picks = $$('[data-ld-pick]'), scenes = $$('[data-ld-scene]'), choices = $$('input[name="choice"]', form); let at = 0, chosen = '';
  const load = box => $$('img[data-src]', box).forEach(img => { if (img.dataset.srcset) img.srcset = img.dataset.srcset; img.src = img.dataset.src; delete img.dataset.src; delete img.dataset.srcset; });
  function show(i, { mine = false } = {}) {
    if (!picks[i]) return; const turned = i !== at; at = i;
    picks.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    scenes.forEach((s, k) => { if (k === i) load(s); s.classList.toggle('is-on', k === i); });
    if (choices[i]) choices[i].checked = true;
    $$('[data-cp-say]').forEach(el => {
      const text = say(picks[i].dataset[el.dataset.cpSay] || ''); if (el.textContent === text) return; el.textContent = text;
      if (!calm) el.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 560, easing: EASE });
    });
    const row = picks[i].parentElement; if (row.scrollWidth > row.clientWidth + 2) { const R = row.getBoundingClientRect(), b = picks[i].getBoundingClientRect(); row.scrollBy({ left: b.left - R.left - (R.width - b.width) / 2, behavior: calm ? 'auto' : 'smooth' }); }
    if (mine) { chosen = picks[i].dataset.en; if (turned) tell('design_select', `${form.dataset.ldForm}:${chosen.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`); }
    fit(); hero.dispatchEvent(new CustomEvent('ld:show', { detail: { i, mine } }));
  }
  picks.forEach((b, i) => b.addEventListener('click', () => show(i, { mine: true })));
  choices.forEach((r, i) => r.addEventListener('change', () => show(i, { mine: true })));
  hero.addEventListener('ld:turn', e => show((e.detail.i + picks.length) % picks.length, { mine: !!e.detail.mine }));

  /* ---------- What we make, with a quote ---------- */
  const radios = $$('input[name="package"]', form), cards = $$('[data-ld-card]'), plan = () => radios.find(r => r.checked) || radios[0];
  const scope = () => cards.forEach(c => c.classList.toggle('is-on', c.dataset.ldCard === plan()?.value));
  radios.forEach(r => r.addEventListener('change', () => { scope(); tell('design_select', `${form.dataset.ldForm}:scope-${+plan().value + 1}`); }));
  let wanted = false;
  d.addEventListener('click', e => {
    const link = e.target.closest('[data-ld-choose], [data-ld-go], [data-cp-model]'); if (!link) return;
    if (link.dataset.ldChoose && radios[link.dataset.ldChoose]) { radios[link.dataset.ldChoose].checked = true; scope(); tell('design_select', `${form.dataset.ldForm}:scope-${+link.dataset.ldChoose + 1}`); }
    if (link.dataset.cpModel) show(Number(link.dataset.cpModel), { mine: true });
    wanted = !phone.matches;
  });
  form.addEventListener('focus', () => { if (!wanted) return; wanted = false; $$('.ld-f :is(input, select)', form).find(i => i.required && !i.value && i.offsetParent)?.focus({ preventScroll: true }); });

  /* ---------- WhatsApp ----------
     Website statistics read the address of a clicked link, so the link shows only the number. The words join at the click. */
  const ahead = -new Date().getTimezoneOffset() / 60, number = form.dataset.wa.split(' ')[ahead >= 0 && ahead < 6 ? 0 : 1]; let sent = null;
  function hello() {
    if (sent) return arabic ? `مرحباً CEREVIK، أرسلت النموذج قبل قليل. رقمي ${sent.ref}. ${sent.name}` : `Hello CEREVIK, I have just sent the form. My number is ${sent.ref}. ${sent.name}`;
    const what = [plan()?.dataset.en, choices[at]?.value].filter(Boolean).map(say).join(arabic ? '، ' : ', '), end = say(form.dataset.end || 'Please send me a tailored quote.');
    return arabic ? `مرحباً CEREVIK، ${say(form.dataset.ask)}${typed ? ` لـ \u2068${typed}\u2069` : ''}.${what ? ` ${what}.` : ''} ${end}` : `Hi CEREVIK, ${form.dataset.ask}${typed ? ` for ${typed}` : ''}.${what ? ` ${what}.` : ''} ${end}`;
  }
  $$('[data-ld-wa]').forEach(a => { a.href = `https://wa.me/${number}`; a.addEventListener('click', e => { e.preventDefault(); window.open(`https://wa.me/${number}?text=${encodeURIComponent(hello())}`, '_blank', 'noopener'); }); });

  /* ---------- The bars ---------- */
  const top = $('[data-ld-top]'), bar = $('[data-ld-bar]'), calls = $('.cp-calls'); let formThere = false, callsThere = true;
  const bars = () => { const y = scrollY; top.classList.toggle('is-down', y > 24); const go = !formThere && !callsThere && !sent; top.classList.toggle('has-go', go); $('[data-ld-go]', top).tabIndex = go ? 0 : -1; bar.classList.toggle('is-on', go); };
  addEventListener('scroll', bars, { passive: true });
  new IntersectionObserver(([e]) => { formThere = e.isIntersecting; bars(); }, { rootMargin: '-90px 0px -90px' }).observe(form);
  if (calls) new IntersectionObserver(([e]) => { callsThere = e.isIntersecting; bars(); }).observe(calls);

  /* ---------- Sheets over a picture (src/pages/campaigns/onto.mjs) ---------- */
  const sheets = $$('[data-cp-sheet]'), size = new ResizeObserver(list => list.forEach(({ target }) => $$(':scope > [data-cp-sheet]', target).forEach(s => { s.style.setProperty('--k', target.clientWidth / 1600); })));
  new Set(sheets.map(s => s.parentElement)).forEach(box => size.observe(box));

  /* ---------- Real films, played large ---------- */
  let player = null;
  $$('[data-ld-film]').forEach(b => b.addEventListener('click', () => {
    if (!player) {
      player = Object.assign(d.createElement('dialog'), { className: 'ld-player', innerHTML: '<button type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' }); d.body.append(player); $('button', player).setAttribute('aria-label', say('Close'));
      player.addEventListener('click', e => { if (e.target === player || e.target.closest('button')) player.close(); });
      player.addEventListener('close', () => { $$('video, p', player).forEach(el => { el.pause?.(); el.removeAttribute('src'); el.remove(); }); html.style.overflow = ''; });
    }
    const v = Object.assign(d.createElement('video'), { controls: true, playsInline: true, autoplay: true, src: b.dataset.ldFilm }), title = $('b', b).textContent; v.style.setProperty('--r', b.dataset.w / b.dataset.h); player.setAttribute('aria-label', title);
    v.addEventListener('error', () => { if (v.isConnected) v.replaceWith(Object.assign(d.createElement('p'), { textContent: say('This film cannot be loaded right now. Please try again later.') })); }, { once: true });
    player.prepend(v); player.showModal(); html.style.overflow = 'hidden'; v.focus({ preventScroll: true });
    d.dispatchEvent(new CustomEvent('cerevik:film', { detail: { action: 'start', film: b.dataset.ldFilm.split('/').pop().replace('.mp4', ''), title } }));
  }));

  /* ---------- The form ---------- */
  const err = $('[data-form-error]'), go = $('[data-form-submit]'), label = $('[data-submit-label]'), ACT = label.textContent;
  const fields = $$('.ld-f :is(input, select, textarea)', form), consent = form.elements.namedItem('consent');
  const RULES = { email: v => EMAIL.test(v) || 'Please enter a valid email address.', name: v => v.length >= 2 || 'Please enter your name.', tel: v => /^[+()\d\s.-]{6,24}$/.test(v) || 'Digits, spaces and + only.', url: v => /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(v) || 'Please check this address.' };
  function check(el) {
    const v = clean(el.value, 2000), rule = RULES[el.name] || RULES[el.type], least = +el.dataset.least || 0;
    const res = !v ? !el.required || (el.name === 'name' ? 'Please enter your name.' : el.type === 'email' ? 'Please enter a valid email address.' : el.tagName === 'SELECT' ? 'Please choose one.' : 'Please fill this in.') : rule ? rule(v) : v.length >= least || 'Please write a little more.', ok = res === true, box = el.closest('[data-ld-field]');
    box.classList.toggle('is-invalid', !ok); box.classList.toggle('is-valid', ok && !!v); el.setAttribute('aria-invalid', String(!ok)); $('.ld-f__say', box).textContent = ok ? '' : say(res); return ok;
  }
  fields.forEach(el => { el.addEventListener('blur', () => { if (el.value) check(el); }); el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { if (el.tagName === 'SELECT' || el.closest('.is-invalid, .is-valid')) check(el); }); });
  consent.addEventListener('change', () => { consent.closest('.ld-ok').classList.toggle('is-invalid', !consent.checked); if (consent.checked) err.textContent = ''; });

  /* Some forms come in steps (business partnership). Each step is checked before the next one opens. */
  const steps = $$('[data-cp-step]', form), marks = $$('[data-cp-mark]', form); let step = 0;
  function open(i, focus = true) {
    step = i; steps.forEach((s, k) => { s.hidden = k !== i; }); marks.forEach((m, k) => { m.classList.toggle('is-on', k === i); m.classList.toggle('is-done', k < i); if (k === i) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); });
    err.textContent = ''; if (i === steps.length - 1) review();
    if (focus) { const h = $('h3', steps[i]); h?.focus({ preventScroll: true }); if (form.getBoundingClientRect().top < 70) form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
  }
  const wrong = box => $$('.ld-f :is(input, select, textarea)', box).filter(el => !check(el))[0];
  form.addEventListener('click', e => {
    const b = e.target.closest('[data-cp-next], [data-cp-back], [data-cp-mark]'); if (!b) return;
    if (b.matches('[data-cp-back]')) return open(step - 1);
    if (b.matches('[data-cp-mark]')) { const to = marks.indexOf(b); if (to < step) open(to); return; }
    const bad = wrong(steps[step]); if (bad) return refuse('Please look at the marked fields.', bad);
    tell('form_step', String(step + 2)); open(step + 1);
  });
  /** The answers of all steps, once more before they are sent. */
  function review() {
    const list = $('[data-cp-review]', form); if (!list) return;
    const rows = [...fields.filter(el => el.value && !['consent'].includes(el.name)).map(el => [$(`label[for="${el.id}"]`, form).firstChild.textContent, el.tagName === 'SELECT' ? el.selectedOptions[0].textContent : clean(el.value, 400)]), ...sets().map(([box, list]) => [$('legend', box).firstChild.textContent, list.map(i => i.nextElementSibling.textContent).join(arabic ? '، ' : ', ')])];
    list.replaceChildren(...rows.map(([k, v]) => { const row = d.createElement('div'), dt = d.createElement('dt'), dd = d.createElement('dd'); dt.textContent = k.trim(); dd.textContent = v; dd.dir = 'auto'; row.append(dt, dd); return row; }));
  }
  const sets = () => $$('[data-brief-set]', form).map(box => [box, $$('input:checked', box)]).filter(([, list]) => list.length);
  /** The extra answers with the names the server knows (server/brief.mjs), always in English. */
  const brief = () => Object.fromEntries([...$$('[data-brief]', form).map(el => [el.dataset.brief, clean(el.value, el.maxLength > 0 ? el.maxLength : 300)]), ...sets().map(([box, list]) => [box.dataset.briefSet, list.map(i => i.value).join(', ')])].filter(([, v]) => v));

  let sending = false;
  const busy = on => { sending = on; go.disabled = on; label.textContent = on ? say('Sending…') : ACT; };
  function refuse(text, el) { err.textContent = say(text); form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake'); el?.focus(); }
  const LOG = 'cerevik-brief-log', recent = () => { try { return JSON.parse(localStorage.getItem(LOG) || '[]').filter(t => Date.now() - t < 6e5); } catch { return []; } };
  function reference(stamp) { const a = crypto.getRandomValues(new Uint8Array(3)); return `CRV-${stamp.toISOString().slice(2, 10).replace(/-/g, '')}-${Array.from(a, b => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`; }
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (sending) return;
    if (steps.length && step < steps.length - 1) { $('[data-cp-next]', steps[step]).click(); return; }
    const bad = wrong(form); consent.closest('.ld-ok').classList.toggle('is-invalid', !consent.checked);
    if (bad) { if (steps.length) open(steps.indexOf(bad.closest('[data-cp-step]')), false); refuse('Please look at the marked fields.', bad); return; }
    if (!consent.checked) { refuse('Please tick the box so we can reply to you.', consent); return; }
    if (Date.now() - T0 < 3000) { refuse('That was quick! Please check your details and send again.'); return; }
    if (recent().length >= 3) { refuse('You have sent a few requests already. Please wait a few minutes.'); return; }
    busy(true); err.textContent = '';
    const of = (n, max) => clean(form.elements.namedItem(n)?.value, max), stamp = new Date(), trap = of('website', 80);
    // The studio gets the request in English, on the Arabic page too.
    const data = { name: of('name', 80), email: of('email', 120), phone: of('phone', 24), company: of('company', 100), services: [form.dataset.what, plan()?.dataset.en || choices[at]?.value].filter(Boolean).join(': '), message: of('message', 1800), source: form.dataset.source, brief: brief() };
    data.requestId = form.dataset.requestId ||= C.uuid(); data.page = location.pathname; data.submitted_at = stamp.toISOString(); data.ref = form.dataset.number ||= reference(stamp);
    try {
      const saved = await C.deliver(form.dataset.endpoint, { ...Object.fromEntries(Object.entries(data).filter(([, v]) => v)), ...(trap ? { website: trap } : {}), type: 'project-enquiry', consent: true });
      if (saved.leadAccepted === true) d.dispatchEvent(new CustomEvent('cerevik:tiktok-lead'));
    } catch (ex) {
      tell('form_error', `lead:${ex.reason || 'error'}`); refuse(ex.shown ? ex.message : 'Your request could not be sent. Please try again or write to us on WhatsApp.'); busy(false); return;
    }
    try { localStorage.setItem(LOG, JSON.stringify([...recent(), Date.now()])); } catch { /* Private window. */ }
    tell('form_submit', 'lead');
    sent = { ref: data.ref, name: data.name }; const first = data.name.split(' ')[0];
    $('[data-ref]').textContent = data.ref; $('[data-done-title]').textContent = arabic ? `شكراً لك، ${first}!` : `Thank you, ${first}!`;
    $('[data-done-copy]').textContent = form.dataset.done ? say(form.dataset.done) : arabic ? `وصلنا طلبك. سنرد على \u2066${data.email}\u2069 خلال يوم عمل واحد.` : `Your request is here. We answer to ${data.email} within one business day.`;
    const room = form.offsetHeight; $('[data-ld-open]').hidden = true; const done = $('[data-form-done]'); done.hidden = false; done.style.minHeight = `${Math.min(room, 560)}px`; done.style.alignContent = 'center'; done.focus({ preventScroll: true }); busy(false); bars();
    if (form.getBoundingClientRect().top < 60 || form.getBoundingClientRect().top > innerHeight * .5) form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  });

  /* ---------- Start ---------- */
  C.campaign = { say, calm, phone, arabic, load, show, fit, at: () => at, typed: () => typed, picks, scenes, stay: () => { chosen ||= picks[at]?.dataset.en || ''; } };
  if (steps.length) open(0, false);
  scope(); const first = inputs.find(i => i.value); if (first) name(first); else fit(); bars();
  // A list that slides sideways can be moved with the arrow keys too.
  const slides = () => $$('main :is(ul, ol)').forEach(list => { if (list.scrollWidth > list.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(list).overflowX)) list.tabIndex = 0; else if (list.hasAttribute('tabindex')) list.removeAttribute('tabindex'); });
  slides(); addEventListener('resize', slides);
  new ResizeObserver(fit).observe(hero); d.fonts?.ready.then(fit); d.fonts?.addEventListener?.('loadingdone', fit);
})();
