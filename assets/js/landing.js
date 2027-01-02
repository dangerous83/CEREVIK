/* ==========================================================================
   CEREVIK — the landing pages (src/pages/landing.mjs)
   · The name of the business, written into the form, stands in the headline, on the website and on the logo at once
   · The pictures change by themselves until somebody chooses one, stops them or asks the device for less movement
   · Two pages have a stage of their own (landing-motion.js, landing-screen.js). They hear the name with "ld:name" and the picture with "ld:show"
   · The form sends like the one on the contact page: through CEREVIK.deliver (main.js) to our server, then the mail service
   ========================================================================== */
(() => {
  'use strict';
  const d = document, html = d.documentElement, form = d.querySelector('[data-ld-form]'); if (!form) return;
  const C = window.CEREVIK, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 860px)'), arabic = html.lang === 'ar', EASE = 'cubic-bezier(.16, 1, .3, 1)';
  const say = text => window.CEREVIK_AR?.[text] || text, { EMAIL, clean } = C.validate, T0 = Date.now();
  const kind = form.dataset.ldForm, hero = $('[data-ld-hero]'), picks = $$('[data-ld-pick]'), scenes = $$('[data-ld-scene]'), COUNT = picks.length;

  /* ---------- The name ---------- */
  const names = $$('[data-ld-name]'), brands = $$('[data-ld-brand]'), stage = $('[data-ld-style]'), typing = $('[data-ld-type]'), address = $('[data-ld-address]');
  brands.forEach(el => { el.dataset.own = el.textContent; });
  let typed = '';
  const ARABIC = /[\u0600-\u06ff]/;
  /** The letter for the sign: the first one of a real name, or the last word of "Your restaurant". Arabic names leave out their article. */
  function letter(name, own) {
    const words = name.trim().split(/\s+/), word = (own ? words[0] : words.at(-1)).replace(/^ال(?=..)/, '');
    return ([...word].find(c => /[\p{L}\p{N}]/u.test(c)) || '•').toLocaleUpperCase();
  }
  /** A name is as large as its place allows. In the headline a very long one takes two lines before it gets too small. */
  function fit() {
    for (const el of names) {
      el.classList.remove('is-long'); el.style.setProperty('--fit', 1);
      const k = el.clientWidth / Math.max(1, el.firstElementChild.offsetWidth); if (k >= 1 || !el.clientWidth) continue;
      if (k < .52) { el.classList.add('is-long'); el.style.setProperty('--fit', Math.max(.5, Math.min(.66, k * 1.7)).toFixed(3)); } else el.style.setProperty('--fit', (k * .995).toFixed(3));
    }
    for (const word of $$('[data-ld-fit]')) {
      const box = word.closest('[data-ld-fitbox]'), sign = $('.lg-m', box), look = getComputedStyle(box); if (!box.clientWidth) continue;
      word.style.setProperty('--fit', 1); word.classList.remove('is-two');
      const beside = look.flexDirection === 'row' && sign?.offsetWidth ? sign.offsetWidth + parseFloat(look.columnGap || 0) : 0;
      const room = box.clientWidth - parseFloat(look.paddingLeft) - parseFloat(look.paddingRight) - beside, k = room / Math.max(1, word.offsetWidth); if (k >= 1) continue;
      // A long name of several words stands in two lines, as on a real sign.
      if (k < .6 && /\S\s+\S/.test(word.textContent)) { word.classList.add('is-two'); word.style.setProperty('--room', `${room}px`); word.style.setProperty('--fit', Math.max(.3, Math.min(.8, k * 1.72)).toFixed(3)); } else word.style.setProperty('--fit', Math.max(.24, k * .98).toFixed(3));
    }
  }
  const inHeadline = name => arabic && typed ? `لـ \u2068${name}\u2069` : name;
  let turn = 0;
  function headline(name, moving) {
    const text = inHeadline(name), mine = ++turn, [first, ...others] = names; others.forEach(el => { el.firstElementChild.textContent = text; });
    const word = first.firstElementChild; if (word.textContent === text) { fit(); return; }
    if (!moving || calm || d.hidden) { word.getAnimations().forEach(a => a.cancel()); word.textContent = text; fit(); return; }
    word.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -.22em' }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).finished.then(out => {
      if (mine !== turn) { out.cancel(); return; }
      word.textContent = text; fit(); out.cancel(); word.animate([{ opacity: 0, translate: '0 .26em' }, { opacity: 1, translate: '0 0' }], { duration: 620, easing: EASE });
    }).catch(() => {});
  }
  function brand(name) {
    for (const el of brands) { el.textContent = name || el.dataset.own; const box = el.closest('.lg, .ws, .lk-app'), sign = box && $('[data-ld-initial]', box); if (sign) sign.textContent = letter(el.textContent, !!name && !!typed); if (box) box.classList.toggle('is-arabic', ARABIC.test(el.textContent)); }
    if (address) address.textContent = `${typed.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '').slice(0, 26) || 'yourname'}.com`;
  }
  function type() {
    typed = clean(typing.value, 60).replace(/\s+/g, ' ');
    $('[data-ld-hint]').style.opacity = typed ? 0 : '';
    const p = picks[at].dataset; headline(typed || say(p.word), false); brand(typed || (['logo','platform'].includes(kind) ? say(p.brand) : '')); fit(); tell(true);
  }
  /** The stage of a page with its own film hears which name is on it. */
  const tell = typing => hero.dispatchEvent(new CustomEvent('ld:name', { detail: { name: typed || say(picks[at].dataset.brand || ''), own: !!typed, typing } }));

  /* ---------- The pictures ---------- */
  let at = 0, place = $('[data-ld-place].is-on')?.dataset.ldPlace, chosen = false, liked = '', stopped = calm;
  const line = $('[data-ld-line]'), chat = $('[data-ld-chat]'), lead = $('[data-ld-lead]'), hold = $('[data-ld-hold]'), places = $$('[data-ld-place]');
  const load = box => $$('img[data-src]', box).forEach(img => { if (img.dataset.srcset) img.srcset = img.dataset.srcset; img.src = img.dataset.src; delete img.dataset.src; delete img.dataset.srcset; });
  const moving = !calm && !navigator.connection?.saveData;
  /** Scenes of the film page: a picture first, the moving one over it as soon as it plays. Only the scene on stage plays. */
  function film(i) {
    if (kind !== 'film' || !moving || d.readyState !== 'complete') return;
    scenes.forEach((s, k) => {
      let v = $('video', s);
      if (k === i) {
        if (!v) { v = d.createElement('video'); Object.assign(v, { muted: true, defaultMuted: true, loop: true, playsInline: true, preload: 'auto', tabIndex: -1, src: phone.matches ? s.dataset.filmSmall : s.dataset.film }); v.addEventListener('playing', () => s.classList.add('is-live')); s.append(v); }
        if (!stopped || !s.classList.contains('is-live')) v.play().then(() => { if (stopped) v.pause(); }).catch(() => {});
      } else if (v) setTimeout(() => { if (at !== k) v.pause(); }, 1100);
    });
  }
  const swap = (el, text) => { if (!el || el.textContent === text) return; el.textContent = text; if (!calm) el.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 520, easing: EASE }); };
  let notice = 0;
  function show(i) {
    const before = at; at = i; hero.dataset.ldAt = i; const p = picks[i].dataset, next = (i + 1) % COUNT;
    picks.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    scenes.forEach((s, k) => { if (k % COUNT === i) load(s); s.classList.toggle('is-on', k % COUNT === i); });
    if (stage) stage.dataset.ldStyle = p.style;
    if (p.place) put(p.place);
    if (!typed) { headline(say(p.word), i !== before); if (['logo','platform'].includes(kind)) brand(say(p.brand)); }
    swap(line, say(p.line || '')); swap(chat, say(p.chat || ''));
    if (lead) { const card = lead.closest('.lw-lead'); clearTimeout(notice); card.classList.remove('is-on'); notice = setTimeout(() => { lead.textContent = say(p.lead); card.classList.add('is-on'); }, 900); }
    const row = picks[i].parentElement, R = row.getBoundingClientRect(), b = picks[i].getBoundingClientRect(); if (row.scrollWidth > row.clientWidth + 2) row.scrollBy({ left: b.left - R.left - (R.width - b.width) / 2, behavior: calm ? 'auto' : 'smooth' });
    film(i); fit(); time(); tell(false); hero.dispatchEvent(new CustomEvent('ld:show', { detail: { i, chosen } }));
    setTimeout(() => { scenes.forEach((s, k) => { if (k % COUNT === next) load(s); }); places.forEach(load); }, 900);
  }
  function put(name) { place = name; places.forEach(s => { if (s.dataset.ldPlace === name) load(s); s.classList.toggle('is-on', s.dataset.ldPlace === name); }); }
  /** The thin line on the chosen button is the clock. When it is full, the next picture comes. */
  function time() { picks.forEach(b => b.classList.remove('is-timed')); if (stopped || chosen && kind !== 'logo') return; void picks[at].offsetWidth; picks[at].classList.add('is-timed'); }
  picks.forEach((b, i) => {
    b.addEventListener('click', () => { if (kind === 'platform') { radios[i].checked = true; price(false); } chosen = true; liked = b.dataset.en; stopped = kind === 'logo' ? stopped : false; show(i); });
    b.addEventListener('animationend', e => { if (e.animationName !== 'ldTime') return; if (chosen) { put(places[(places.findIndex(s => s.dataset.ldPlace === place) + 1) % places.length].dataset.ldPlace); time(); } else show((at + 1) % COUNT); });
  });
  const holding = () => { hold.setAttribute('aria-pressed', String(stopped)); hold.setAttribute('aria-label', say(stopped ? 'Move the pictures' : 'Pause the pictures')); hero.style.setProperty('--ld-run', stopped || away ? 'paused' : 'running'); };
  let away = false;
  hold.addEventListener('click', () => { stopped = !stopped; if (!stopped) { chosen = false; film(at); time(); } else scenes.forEach(s => $('video', s)?.pause()); holding(); });
  // Somebody uses the stage itself: this picture stays.
  hero.addEventListener('ld:stay', () => { chosen = true; liked = picks[at].dataset.en; time(); });
  if (calm) hold.hidden = true;
  new IntersectionObserver(([e]) => { away = !e.isIntersecting; holding(); const v = kind === 'film' && $('video', scenes[at]); if (v) { if (away || stopped) v.pause(); else v.play().catch(() => {}); } }).observe(hero);

  /* ---------- The price ---------- */
  const radios = $$('input[name="package"]', form), cards = $$('[data-ld-card]'), was = $('[data-ld-was]'), aed = $('[data-ld-aed]'), money = n => Number(n).toLocaleString('en-US');
  const plan = () => radios.find(r => r.checked) || radios[0];
  function price(roll) {
    const p = plan().dataset; if (was && aed) { was.hidden = !p.was; $('[data-ld-was-n]').textContent = p.was ? money(p.was) : ''; aed.textContent = money(p.aed); $$('[data-ld-bar-price]').forEach(el => { el.textContent = money(p.aed); }); }
    if (aed && roll && !calm) aed.parentElement.animate([{ opacity: 0, translate: '0 .35em' }, { opacity: 1, translate: '0 0' }], { duration: 480, easing: EASE });
    cards.forEach(c => c.classList.toggle('is-on', c.dataset.ldCard === plan().value));
  }
  radios.forEach((r, i) => r.addEventListener('change', () => { price(true); if (kind === 'platform') { chosen = true; liked = picks[i].dataset.en; show(i); } }));
  // "Choose" fills the form. The glide to it is the one of every link inside a page (smooth.js).
  d.addEventListener('click', e => {
    const link = e.target.closest('[data-ld-choose], [data-ld-go]'); if (!link) return;
    if (link.dataset.ldChoose) { radios[link.dataset.ldChoose].checked = true; price(true); if (kind === 'platform') { chosen = true; liked = picks[link.dataset.ldChoose].dataset.en; show(Number(link.dataset.ldChoose)); } }
    wanted = !phone.matches;
  });
  let wanted = false;
  form.addEventListener('focus', () => { if (!wanted) return; wanted = false; ['company', 'name', 'email'].map(n => form.elements.namedItem(n)).find(i => !i.value)?.focus({ preventScroll: true }); });

  /* ---------- WhatsApp ----------
     Website statistics read the address of a clicked link, so the link shows only the number. The words join at the click. */
  const ahead = -new Date().getTimezoneOffset() / 60, number = form.dataset.wa.split(' ')[ahead >= 0 && ahead < 6 ? 0 : 1];
  let sent = null;
  function hello() {
    const p = plan().dataset, pack = p.en.split(', ').map(say).join(arabic ? '، ' : ', '), name = typed && `\u2068${typed}\u2069`;
    if (sent) return arabic ? `مرحباً CEREVIK، أرسلت النموذج قبل قليل. رقمي ${sent.ref}. ${sent.name}` : `Hello CEREVIK, I have just sent the form. My number is ${sent.ref}. ${sent.name}`;
    if (kind === 'platform') return arabic ? `مرحباً CEREVIK، ${say(form.dataset.ask)}${name ? ` لـ ${name}` : ''}. نوع المشروع: ${pack}.` : `Hi CEREVIK, ${form.dataset.ask}${name ? ` for ${typed}` : ''}. Project type: ${pack}. Please send a tailored quote.`;
    return arabic ? `مرحباً CEREVIK، ${say(form.dataset.ask)}${name ? ` لـ ${name}` : ''}. الباقة: ${pack}، ${money(p.aed)} درهم.` : `Hi CEREVIK, ${form.dataset.ask}${name ? ` for ${typed}` : ''}. Package: ${pack}, AED ${money(p.aed)}.`;
  }
  $$('[data-ld-wa]').forEach(a => { a.href = `https://wa.me/${number}`; a.addEventListener('click', e => { e.preventDefault(); window.open(`https://wa.me/${number}?text=${encodeURIComponent(hello())}`, '_blank', 'noopener'); }); });

  /* ---------- The bars ---------- */
  const top = $('[data-ld-top]'), bar = $('[data-ld-bar]');
  let formThere = true, lastThere = false;
  const bars = () => { const y = scrollY, down = y > 24; top.classList.toggle('is-down', down); top.classList.toggle('is-light', down || kind === 'site'); top.classList.toggle('has-go', !formThere && y > 300 && !sent); $('[data-ld-go]', top).tabIndex = !formThere && y > 300 ? 0 : -1; bar.classList.toggle('is-on', !formThere && !lastThere && y > 140 && !sent); };
  if (C.scroll?.on) C.scroll.on(bars); addEventListener('scroll', bars, { passive: true });
  new IntersectionObserver(([e]) => { formThere = e.isIntersecting; bars(); }, { rootMargin: '-90px 0px -90px' }).observe(form);
  new IntersectionObserver(([e]) => { lastThere = e.isIntersecting; bars(); }, { rootMargin: '0px 0px -120px' }).observe($('.ld-last .ld-btn'));

  /* ---------- Real films, played large ---------- */
  let player = null;
  function play(b) {
    const v = d.createElement('video'), CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
    if (!player) {
      player = Object.assign(d.createElement('dialog'), { className: 'ld-player', innerHTML: `<button type="button">${CLOSE}</button>` }); d.body.append(player); $('button', player).setAttribute('aria-label', say('Close'));
      player.addEventListener('click', e => { if (e.target === player || e.target.closest('button')) player.close(); });
      player.addEventListener('close', () => { $$('video, p', player).forEach(el => { el.pause?.(); el.removeAttribute('src'); el.remove(); }); html.style.overflow = ''; });
    }
    Object.assign(v, { controls: true, playsInline: true, autoplay: true, src: b.dataset.ldFilm }); v.style.setProperty('--r', b.dataset.w / b.dataset.h); player.setAttribute('aria-label', $('b', b).textContent);
    v.addEventListener('error', () => { if (v.isConnected) v.replaceWith(Object.assign(d.createElement('p'), { textContent: say('This film cannot be loaded right now. Please try again later.') })); }, { once: true });
    player.prepend(v); player.showModal(); html.style.overflow = 'hidden'; v.focus({ preventScroll: true });
    d.dispatchEvent(new CustomEvent('cerevik:film', { detail: { action: 'start', film: b.dataset.ldFilm.split('/').pop().replace('.mp4', ''), title: $('b', b).textContent } }));
  }
  $$('[data-ld-film]').forEach(b => b.addEventListener('click', () => play(b)));

  /* ---------- Real work: the name under the pointer shows its large picture ---------- */
  $$('[data-ld-show]').forEach(box => {
    const rows = $$('li', box), pick = li => rows.forEach(r => r.classList.toggle('is-on', r === li));
    rows.forEach(li => { li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(li); }); li.addEventListener('focusin', () => pick(li)); li.addEventListener('click', () => pick(li)); });
  });

  /* ---------- The form ---------- */
  const err = $('[data-form-error]'), go = $('[data-form-submit]'), label = $('[data-submit-label]'), mailbox = form.dataset.email, endpoint = form.dataset.endpoint, ACT = label.textContent;
  const RULES = { name: v => v.length >= 2 || 'Please enter your name.', email: v => EMAIL.test(v) || 'Please enter a valid email address.', phone: v => !v || /^[+()\d\s.-]{6,24}$/.test(v) || 'Digits, spaces and + only.' };
  function check(el) {
    const box = el.closest('[data-ld-field]'), v = clean(el.value, 200), res = RULES[el.name] ? RULES[el.name](v) : true, ok = res === true;
    box.classList.toggle('is-invalid', !ok); box.classList.toggle('is-valid', ok && v !== '' && !!RULES[el.name]); el.setAttribute('aria-invalid', String(!ok)); $('.ld-f__say', box).textContent = ok ? '' : say(res);
    return ok;
  }
  const fields = $$('.ld-f input', form), consent = form.elements.namedItem('consent');
  fields.forEach(el => { el.addEventListener('blur', () => { if (el.value) check(el); }); el.addEventListener('input', () => { if (el.closest('.is-invalid, .is-valid')) check(el); }); });
  consent.addEventListener('change', () => { consent.closest('.ld-ok').classList.toggle('is-invalid', !consent.checked); if (consent.checked) err.textContent = ''; });
  typing.addEventListener('input', type);

  let sending = false;
  const busy = on => { sending = on; go.disabled = on; label.textContent = on ? say('Sending…') : ACT; };
  const refuse = (text, el) => { err.textContent = say(text); form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake'); el?.focus(); };
  const LOG = 'cerevik-brief-log', recent = () => { try { return JSON.parse(localStorage.getItem(LOG) || '[]').filter(t => Date.now() - t < 6e5); } catch { return []; } };
  function reference(stamp) { const a = crypto.getRandomValues(new Uint8Array(3)); return `CRV-${stamp.toISOString().slice(2, 10).replace(/-/g, '')}-${Array.from(a, b => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`; }

  form.addEventListener('submit', async e => {
    e.preventDefault(); if (sending) return;
    const bad = fields.filter(el => !check(el))[0]; consent.closest('.ld-ok').classList.toggle('is-invalid', !consent.checked);
    if (bad) { refuse('Please look at the marked fields.', bad); return; }
    if (!consent.checked) { refuse('Please tick the box so we can reply to you.', consent); return; }
    if (Date.now() - T0 < 3000) { refuse('That was quick! Please check your details and send again.'); return; }
    if (recent().length >= 3) { refuse('You have sent a few requests already. Please wait a few minutes.'); return; }
    busy(true); err.textContent = '';
    const of = (n, max) => clean(form.elements.namedItem(n).value, max), p = plan().dataset, stamp = new Date(), trap = form.elements.namedItem('website').value;
    // The studio gets the request in English, on the Arabic page too. A picture the visitor pressed says a little about the business or the taste.
    const data = { name: of('name', 80), email: of('email', 120), phone: of('phone', 24), company: of('company', 100), services: `${form.dataset.what}: ${p.en}${liked ? ` · ${liked}` : ''}`, budget: p.aed ? `AED ${money(p.aed)}` : '', ...(kind === 'platform' ? { message: of('message', 180) } : {}), source: form.dataset.source };
    data.requestId = form.dataset.requestId ||= C.uuid(); data.page = location.pathname; data.submitted_at = stamp.toISOString(); data.ref = reference(stamp);
    try {
      const saved = await C.deliver(endpoint, { ...Object.fromEntries(Object.entries(data).filter(([, v]) => v)), ...(trap ? { website: trap.slice(0, 80) } : {}), type: 'project-enquiry', consent: true });
      if (saved.leadAccepted === true) d.dispatchEvent(new CustomEvent('cerevik:tiktok-lead'));
    } catch (ex) {
      d.dispatchEvent(new CustomEvent('cerevik:analytics', { detail: { event: 'form_error', target: `lead:${ex.reason || 'error'}` } }));
      refuse(ex.shown ? ex.message : 'Your request could not be sent. Please try again or write to us on WhatsApp.'); busy(false); return;
    }
    try { localStorage.setItem(LOG, JSON.stringify([...recent(), Date.now()])); } catch { /* Private window. */ }
    d.dispatchEvent(new CustomEvent('cerevik:analytics', { detail: { event: 'form_submit', target: 'lead' } }));
    sent = { ref: data.ref, name: data.name }; const first = data.name.split(' ')[0];
    $('[data-ref]').textContent = data.ref; $('[data-done-title]').textContent = arabic ? `شكراً لك، ${first}!` : `Thank you, ${first}!`;
    $('[data-done-copy]').textContent = arabic ? `وصلنا طلبك. سنرد على \u2066${data.email}\u2069 خلال يوم عمل واحد.` : `Your request is here. We answer to ${data.email} within one business day.`;
    const room = form.offsetHeight; $('[data-ld-open]').hidden = true; const done = $('[data-form-done]'); done.hidden = false; done.style.minHeight = `${Math.min(room, 560)}px`; done.style.alignContent = 'center'; done.focus({ preventScroll: true }); busy(false); bars();
    if (form.getBoundingClientRect().top < 60 || form.getBoundingClientRect().top > innerHeight * .5) form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  });

  /* ---------- Start ---------- */
  price(); brand(''); if (typing.value) type(); else fit(); bars(); holding();
  new ResizeObserver(fit).observe(hero); d.fonts?.ready.then(fit); d.fonts?.addEventListener?.('loadingdone', fit);
  const begin = () => setTimeout(() => { film(at); show(at); }, 250); if (d.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
})();
