/* ==========================================================================
   CEREVIK — the lead form of the Start a project page (one step)
   · Real-time validation with friendly, accessible messages
   · Input sanitisation + length limits
   · Spam protection: a hidden field, time-trap and client-side rate limit. The hidden field never drops a brief, because a
     browser that fills in forms by itself can touch it too: the inbox marks it as "Looks like spam" (server/guard.mjs)
   · Files go to our server one by one after the brief is saved (server/files.mjs), so a file
     that fails never holds the brief back
   · Sends through CEREVIK.deliver (main.js): our server, then the mail service.
     If both fail, WhatsApp and the visitor's email app open with the brief.
   Note: client-side checks improve quality, but your form endpoint must still
   validate and rate-limit on the server.
   ========================================================================== */
(() => {
  'use strict';
  const form = document.querySelector('[data-lead-form]');
  if (!form) return;
  const $ = (s, c = form) => c.querySelector(s);
  const $$ = (s, c = form) => Array.from(c.querySelectorAll(s));
  const V = (window.CEREVIK && window.CEREVIK.validate) || {};
  const EMAIL = V.EMAIL || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const clean = V.clean || ((v, m = 2000) => String(v || '').trim().slice(0, m));

  const err = $('[data-form-error]'), btnSubmit = $('[data-form-submit]');
  const endpoint = (form.dataset.endpoint || '').trim();
  const studioEmail = form.dataset.email || '';
  const T0 = Date.now();
  const service = form.elements.namedItem('services');
  let sending = false;

  /* ---------- Validation ----------------------------------------------- */
  const RULES = {
    name: v => v.length >= 2 || 'Please enter your full name.',
    email: v => EMAIL.test(v) || 'Please enter a valid email address.',
    phone: v => !v || /^[+()\d\s.-]{6,24}$/.test(v) || 'Use digits, spaces, brackets and + only.',
    services: v => !!v || 'Please choose a service.'
  };
  const limits = { name: 80, email: 120, phone: 24, services: 40 };

  function validateField(el, show = true) {
    const rule = RULES[el.name];
    if (!rule) return true;
    const v = clean(el.value, limits[el.name]);
    const res = rule(v);
    const ok = res === true;
    const field = el.closest('.field'), msg = field && field.querySelector('.field__msg');
    if (show && field) {
      const filled = v !== '' || el.required;
      field.classList.toggle('is-valid', ok && v !== '');
      field.classList.toggle('is-invalid', !ok && filled);
      if (msg) msg.textContent = ok ? '' : res;
      el.setAttribute('aria-invalid', String(!ok));
    }
    return ok;
  }
  function validateForm() {
    let ok = true, firstBad = null;
    const miss = el => { ok = false; firstBad = firstBad || el; };
    $$('input[name]:not([type="checkbox"]):not([name="website"]), select[name]').forEach(el => { if (!validateField(el)) miss(el); });
    const consent = $('input[name="consent"]'), note = $('#lf-consent-msg');
    if (!consent.checked) miss(consent);
    note.textContent = consent.checked ? '' : 'Please confirm so we can reply to you.'; note.classList.toggle('is-error', !consent.checked);
    return { ok, firstBad };
  }

  $$('input[name], select[name]').forEach(el => {
    el.addEventListener('blur', () => { if (el.value) validateField(el); });
    el.addEventListener('input', () => {
      const f = el.closest('.field');
      if (f && (f.classList.contains('is-invalid') || f.classList.contains('is-valid'))) validateField(el);
      if (el.name === 'consent' && el.checked) $('#lf-consent-msg').textContent = '';
    });
  });

  /* What a visitor made or wrote on another page travels with the form, and the form shows it. The unfinished last line
     of an idea ("I want a film about: ") is left out, because there is nothing to finish it in. */
  const msgEl = $('#lf-message'), carried = $('[data-brief-note]');
  function bring(text, show = true) {
    msgEl.value = clean(text.replace(/[^\n.]*:\s*$/, ''), 1800);
    if (show && carried) { carried.hidden = !msgEl.value; $('[data-brief-note-text]').textContent = msgEl.value; }
  }

  /* ---------- Prefill (quick brief hand-off + ?interest=) -------------- */
  try {
    const qb = JSON.parse(sessionStorage.getItem('cerevik-brief') || 'null');
    if (qb) {
      const fName = form.elements.namedItem('name'), fEmail = form.elements.namedItem('email');
      if (qb.name) fName.value = clean(qb.name, 80);
      if (qb.email) fEmail.value = clean(qb.email, 120);
      if (qb.service) checkInterest(qb.service);
      [fName, fEmail].forEach(el => { if (el.value) validateField(el); });
      sessionStorage.removeItem('cerevik-brief');
    }
  } catch (e) { /* ignore */ }
  // contact#interest=ai-video, and the older contact?interest=ai-video for links that are already out there.
  const params = new URLSearchParams(location.search); if (/^#(?:interest|design|shot|style)=/.test(location.hash)) for (const [k, v] of new URLSearchParams(location.hash.slice(1))) params.set(k, v);
  const interest = params.get('interest');
  if (interest) checkInterest(interest);
  const designOptions = $('[data-wl-options]');
  const chosenDesign = designOptions && [...designOptions.options].find(option => option.value && option.value === params.get('design'));
  if (chosenDesign) {
    checkInterest('white-label');
    const selection = $('[data-wl-selection]');
    selection.hidden = false;
    $('[data-wl-selection-label]').textContent = chosenDesign.textContent;
    bring(document.documentElement.lang === 'ar' ? `أهتم بتصميم الموقع ${chosenDesign.textContent} لتخصيصه لعلامتي التجارية.` : `I'm interested in the ${chosenDesign.textContent} white label website design.`, false);
  }
  // An idea made on a service page waits in this tab until the form opens. It never travels in the link.
  let idea = ''; try { idea = sessionStorage.getItem('cerevik-idea') || ''; sessionStorage.removeItem('cerevik-idea'); } catch { /* Nothing to bring along. */ }
  if (idea) bring(msgEl.value ? `${idea.slice(0, 900)}\n${msgEl.value}` : idea);

  // A shot directed on the AI Video page arrives as world.light.lens.move.format.
  const SHOT = [
    { desert: 'Desert', city: 'City', product: 'Product', ocean: 'Deep sea' }, { emerald: 'Emerald', golden: 'Golden hour', blue: 'Blue hour', neon: 'Neon' },
    { wide: '24 mm', normal: '50 mm', close: '85 mm' }, { push: 'Push in', orbit: 'Orbit', crane: 'Crane up', hand: 'Handheld' }, { '16x9': '16:9', '9x16': '9:16', '1x1': '1:1' }
  ];
  const picked = String(params.get('shot') || '').split('.').map((v, i) => SHOT[i] && Object.hasOwn(SHOT[i], v) ? SHOT[i][v] : '');
  if (picked.length === 5 && picked.every(Boolean) && !msgEl.value) {
    const arabic = document.documentElement.lang === 'ar', names = picked.map(name => arabic ? window.CEREVIK_AR?.[name] || name : name);
    bring(arabic ? `اللقطة التي أخرجتها على موقعكم: ${names.join('، ')}.\n\nأريد فيلماً عن: ` : `The shot I directed on your site: ${names.join(', ')}.\n\nI want a film about: `);
  }
  // A style made in the design playground arrives as hue.corners.size.space.face.theme.
  const style = String(params.get('style') || '').match(/^(\d{1,3})\.(\d{1,2})\.(\d{2,3})\.(\d{2,3})\.(sans|serif|mono)\.(dark|light)$/);
  if (style && !msgEl.value) {
    const arabic = document.documentElement.lang === 'ar', [, hue, corners, size, space, face, theme] = style;
    const look = { sans: ['Sans', 'Sans'], serif: ['Serif', 'Serif'], mono: ['Mono', 'Mono'], dark: ['dark', 'داكن'], light: ['light', 'فاتح'] };
    bring(arabic ? `الأسلوب الذي صممته على موقعكم: لون ${hue}°، زوايا ${corners} px، نص ${size}%، مسافات ${space}%، خط ${look[face][1]}، مظهر ${look[theme][1]}.\n\nموقعي عن: ` : `The style I made on your site: colour ${hue}°, corners ${corners} px, text ${size}%, space ${space}%, ${look[face][0]} type, ${look[theme][0]} theme.\n\nMy website is about: `);
  }
  function checkInterest(v) {
    const val = String(v).startsWith('platform') ? 'platform' : String(v);
    if ([...service.options].some(o => o.value === val)) service.value = val;
  }

  function shake() { form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake'); }

  /* ---------- Collect -------------------------------------------------- */
  // The studio gets the service in English, on the Arabic page too.
  function collect() {
    const fd = new FormData(form);
    return {
      name: clean(fd.get('name'), 80), email: clean(fd.get('email'), 120), phone: clean(fd.get('phone'), 24),
      services: service.selectedOptions[0].dataset.en || '', message: clean(fd.get('message'), 2000), files: fileLine()
    };
  }

  /* ---------- Files ---------------------------------------------------- */
  // The server checks all of this again, by the content of each file (LIMITS in server/files.mjs).
  const MB = 1048576, FILE_MAX = 10 * MB, BRIEF_MAX = 25 * MB, FILES_MAX = 5, TAKEN = /\.(?:pdf|jpe?g|png|webp|gif|hei[cf]|docx|pptx|xlsx)$/i;
  const picker = $('#lf-files'), drop = $('[data-drop]'), fileList = $('[data-files]'), fileMsg = $('[data-files-msg]');
  let files = []; // The picker asks for JPEG, so an iPhone turns its HEIC photos into JPEG by itself.
  const say = window.CEREVIK_TRANSLATE || (text => text);
  const words = (text, values) => Object.entries(values).reduce((t, [k, v]) => t.replace(`{${k}}`, () => v), say(text));
  const sizeOf = n => n >= MB ? `${(n / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
  const shortName = name => { const c = [...clean(name, 200).replace(/[\u0000-\u001f\u007f]/g, ' ')]; return c.length > 60 ? `${c.slice(0, 48).join('')}…${c.slice(-10).join('')}` : c.join(''); };
  /** One line for the emails and the inbox: "2 files: plan.pdf (1.2 MB), shop.jpg (640 KB)". The inbox reads the number at its start. */
  const fileLine = () => files.length ? `${files.length} ${files.length === 1 ? 'file' : 'files'}: ${files.map(f => `${shortName(f.file.name)} (${sizeOf(f.file.size)})`).join(', ')}` : '';
  function showFiles() {
    fileList.textContent = ''; fileList.hidden = !files.length;
    for (const item of files) {
      const li = document.createElement('li'), name = document.createElement('b'), size = document.createElement('small'), out = document.createElement('button');
      name.textContent = shortName(item.file.name); name.dir = 'auto'; name.dataset.noTranslate = ''; size.textContent = sizeOf(item.file.size); size.dir = 'ltr';
      out.type = 'button'; out.textContent = say('Remove'); out.setAttribute('aria-label', words('Remove {name}', { name: item.file.name }));
      out.addEventListener('click', () => { if (sending) return; files = files.filter(f => f !== item); fileMsg.textContent = ''; showFiles(); picker.focus(); });
      li.append(name, size, out); fileList.append(li);
    }
  }
  function addFiles(list) {
    if (sending) return;
    const problems = [];
    for (const file of list) {
      const name = shortName(file.name), kind = TAKEN.test(file.name) || /^image\/(?:jpeg|png|webp|gif|hei[cf])$|^application\/pdf$/.test(file.type);
      if (files.some(f => f.file.name === file.name && f.file.size === file.size && f.file.lastModified === file.lastModified)) continue;
      if (!kind) problems.push(words('{name} is a kind of file we cannot take here.', { name }));
      else if (!file.size) problems.push(words('{name} is empty.', { name }));
      else if (file.size > FILE_MAX) problems.push(words('{name} is larger than 10 MB. Please share it as a link.', { name }));
      else if (files.length >= FILES_MAX) { problems.push(say('Five files are the most we can take here.')); break; }
      else if (files.reduce((n, f) => n + f.file.size, file.size) > BRIEF_MAX) { problems.push(say('Together the files can be 25 MB at most. Please share the rest as a link.')); break; }
      else files.push({ id: window.CEREVIK.uuid(), file });
    }
    fileMsg.textContent = problems.join(' '); showFiles();
  }
  picker.addEventListener('change', () => { addFiles(picker.files); picker.value = ''; });
  let over = 0;
  const carriesFiles = e => Array.from(e.dataTransfer?.types || []).includes('Files');
  drop.addEventListener('dragenter', e => { if (carriesFiles(e)) { over++; drop.classList.add('is-over'); } });
  drop.addEventListener('dragleave', () => { over = Math.max(0, over - 1); if (!over) drop.classList.remove('is-over'); });
  // A file dropped beside the field would open in the tab and take the half-written brief with it.
  form.addEventListener('dragover', e => { if (carriesFiles(e)) e.preventDefault(); });
  form.addEventListener('drop', e => { if (!carriesFiles(e)) return; e.preventDefault(); over = 0; drop.classList.remove('is-over'); addFiles(e.dataTransfer.files); });

  /** Sends the files of a saved brief. Returns the ones that did not arrive. */
  async function sendFiles(enquiry, ticket) {
    if (!ticket) return files;
    const lost = [];
    for (const [n, item] of files.entries()) {
      if (submitLabel) submitLabel.textContent = files.length > 1 ? words('Sending file {n} of {all}…', { n: n + 1, all: files.length }) : say('Sending your file…');
      let ok = false;
      for (let go = 0; go < 2 && !ok; go++) {
        const stop = new AbortController(), clock = setTimeout(() => stop.abort(), 180000);
        try {
          const r = await fetch('/api/files', { method: 'POST', signal: stop.signal, body: item.file, headers: { 'Content-Type': 'application/octet-stream', 'X-Enquiry': enquiry, 'X-Ticket': ticket, 'X-File': item.id, 'X-File-Name': encodeURIComponent(item.file.name.slice(-150)) } });
          ok = r.ok; if (!ok && r.status < 500 && r.status !== 409) break;
        } catch (e) { if (go === 0) await wait(1500); } finally { clearTimeout(clock); }
      }
      if (!ok) lost.push(item);
    }
    return lost;
  }

  /* ---------- Send ----------------------------------------------------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function reference(stamp) {
    const a = new Uint8Array(3);
    try { crypto.getRandomValues(a); } catch (e) { a.forEach((_, n) => { a[n] = Math.floor(Math.random() * 256); }); }
    const ymd = stamp.toISOString().slice(2, 10).replace(/-/g, '');
    return `CRV-${ymd}-${Array.from(a, b => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  }
  function rateLimited() {
    try {
      const now = Date.now(), list = JSON.parse(localStorage.getItem('cerevik-brief-log') || '[]').filter(t => now - t < 10 * 60 * 1000);
      localStorage.setItem('cerevik-brief-log', JSON.stringify(list));
      return list.length >= 3;
    } catch (e) { return false; }
  }
  function recordSend() { try { const l = JSON.parse(localStorage.getItem('cerevik-brief-log') || '[]'); l.push(Date.now()); localStorage.setItem('cerevik-brief-log', JSON.stringify(l)); } catch (e) { /* ignore */ } }

  // The brief as plain lines, for an email or a WhatsApp message.
  function briefLines(d) {
    const lines = [`Name: ${d.name}`, `Email: ${d.email}`];
    if (d.phone) lines.push(`Phone: ${d.phone}`);
    lines.push(`Services: ${d.services}`);
    if (d.files) lines.push(`Files: ${d.files}`);
    if (d.message) lines.push('', 'Project:', d.message.slice(0, 1200));
    lines.push('', `Reference: ${d.ref || ''}`);
    return lines.join('\n');
  }
  const mailtoFor = d => `mailto:${studioEmail}?subject=${encodeURIComponent(`Project brief — ${d.name}`)}&body=${encodeURIComponent(briefLines(d))}`;
  // The number nearest to the visitor's own clock, as in the WhatsApp window.
  function whatsappFor(d, hello = '') {
    const ahead = -new Date().getTimezoneOffset() / 60, uae = ahead >= 0 && ahead < 6, all = Array.from(document.querySelectorAll('a[href*="wa.me/"]'), a => a.href.split('?')[0]);
    const number = all.find(u => /wa\.me\/971/.test(u) === uae) || all[0];
    return number && `${number}?text=${encodeURIComponent((hello ? hello + '\n\n' : '') + briefLines(d))}`;
  }

  // Website statistics read the address of a clicked link. A brief holds a name and an email address, so the link shows
  // only the number or mailbox, and the text joins at the moment of the click.
  function carry(a, full) {
    a.href = full.split('?')[0];
    a.addEventListener('click', e => { e.preventDefault(); if (/^mailto:/.test(full)) location.href = full; else window.open(full, '_blank', 'noopener'); });
    return a;
  }

  const submitLabel = $('[data-submit-label]');
  function busy(on) {
    sending = on;
    btnSubmit.disabled = on;
    btnSubmit.classList.toggle('is-loading', on);
    if (submitLabel) submitLabel.textContent = on ? 'Sending…' : 'Send my project';
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (sending) return;
    const { ok, firstBad } = validateForm();
    if (!ok) { err.textContent = firstBad.name === 'consent' ? 'Please tick the box so we can reply to you.' : 'A few fields need a little attention before you continue.'; shake(); firstBad.focus(); return; }

    const trap = $('input[name="website"]').value;
    if (Date.now() - T0 < 4000) { err.textContent = 'That was quick! Please take a moment to check your brief.'; return; }
    if (rateLimited()) { err.textContent = `You have sent a few briefs already. Please wait a few minutes, or email ${studioEmail}.`; return; }

    busy(true); err.textContent = '';
    const d = collect();
    const stamp = new Date();
    d.requestId = form.dataset.requestId || (form.dataset.requestId = window.CEREVIK.uuid());
    d.page = location.pathname; d.submitted_at = stamp.toISOString(); d.ref = reference(stamp);

    let mode = 'sent', lost = [];
    try {
      if (endpoint) {
        // A question that was left open gets no empty row in the email.
        const brief = Object.fromEntries(Object.entries({ ...d, files: d.files && `${d.files}. Open them in your inbox: https://www.cerevik.com/admin#inbox` }).filter(([, v]) => v));
        const saved = await window.CEREVIK.deliver(endpoint, { ...brief, ...(trap ? { website: trap.slice(0, 80) } : {}), type: 'project-enquiry', consent: form.elements.namedItem('consent').checked });
        if (saved.leadAccepted === true) document.dispatchEvent(new CustomEvent('cerevik:tiktok-lead'));
        // From here on the brief is safe, whatever happens to a file.
        if (files.length) lost = await sendFiles(d.requestId, saved.files).catch(() => files);
      } else {
        await wait(700);
        mode = 'mail';
        window.location.href = mailtoFor(d);
      }
    } catch (ex) {
      document.dispatchEvent(new CustomEvent('cerevik:analytics', { detail: { event: 'form_error', target: `lead:${ex.reason || 'error'}` } }));
      err.textContent = '';
      if (ex.shown) err.append(ex.message, ' You can also '); else err.append('Your brief could not be sent. Please try again, or ');
      const link = (href, text) => carry(Object.assign(document.createElement('a'), { textContent: text }), href), wa = whatsappFor(d);
      if (wa) { const chat = link(wa, 'send it on WhatsApp'); chat.target = '_blank'; chat.rel = 'noopener noreferrer'; err.append(chat, ' or '); }
      err.append(link(mailtoFor(d), 'by email'), '.');
      busy(false);
      return;
    }
    recordSend();
    if (mode === 'sent') document.dispatchEvent(new CustomEvent('cerevik:analytics', { detail: { event: 'form_submit', target: 'lead' } }));

    $('[data-ref]').textContent = d.ref;
    if (mode === 'mail') {
      $('[data-done-title]').textContent = 'Almost there!';
      $('[data-done-copy]').textContent = `Your email app has opened with your brief. Press send to finish, or write to ${studioEmail} directly.`;
    } else {
      $('[data-done-title]').textContent = `Thank you, ${d.name.split(' ')[0]}!`;
      $('[data-done-copy]').textContent = `Your enquiry has been received. A strategist will reply to ${d.email} within one business day.`;
    }
    if (lost.length) {
      const note = $('[data-done-files]'); note.hidden = false; note.dataset.noTranslate = '';
      note.textContent = words('Your brief arrived, but this did not: {names}. Please send it on WhatsApp or by email.', { names: lost.map(f => shortName(f.file.name)).join(', ') });
    }
    const chat = $('[data-done-chat]'), chatLink = whatsappFor(d, (window.CEREVIK_AR || {})['Hello CEREVIK, I have just sent this brief on your website.'] || 'Hello CEREVIK, I have just sent this brief on your website.');
    if (chat && chatLink) carry(chat, chatLink);
    form.classList.add('is-done');
    const done = $('[data-form-done]'); done.hidden = false; done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
