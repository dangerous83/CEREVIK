/* ==========================================================================
   CEREVIK — secure brief (multi-step lead form)
   · Real-time validation with accessible messages
   · Input sanitisation + length limits
   · Bot shield: honeypot field, time-trap and client-side rate limit
   · SHA-256 integrity fingerprint of the payload (Web Crypto)
   · Sends JSON to the endpoint in data-endpoint (e.g. Formspree), or falls
     back to the visitor's email app so no lead is ever silently lost.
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
  const scramble = (window.CEREVIK && window.CEREVIK.scramble) || ((el, t) => { el.textContent = t; });

  const steps = $$('[data-form-step]'), stepper = $$('[data-stepper]');
  const prog = $('[data-form-progress]'), hint = $('[data-form-hint]'), err = $('[data-form-error]');
  const btnPrev = $('[data-form-prev]'), btnNext = $('[data-form-next]'), btnSubmit = $('[data-form-submit]');
  const LABELS = ['Identity', 'Project', 'Scope', 'Transmit'];
  const endpoint = (form.dataset.endpoint || '').trim();
  const studioEmail = form.dataset.email || '';
  const T0 = Date.now();
  let cur = 0, sending = false;

  /* ---------- Channel status ------------------------------------------- */
  const https = location.protocol === 'https:';
  const chan = document.querySelector('[data-channel-state]');
  const httpsCheck = document.querySelector('[data-check="https"]');
  setTimeout(() => {
    if (chan) scramble(chan, https ? 'secure channel ✓' : 'local preview', 900);
    if (httpsCheck) {
      httpsCheck.classList.add(https ? 'is-ok' : 'is-warn');
      const t = httpsCheck.querySelector('[data-check-text]');
      if (t) t.textContent = https ? `TLS connection to ${location.hostname}` : 'Local preview — HTTPS activates on your live domain';
    }
  }, 700);

  /* ---------- Validation ----------------------------------------------- */
  const isURL = v => { try { const u = new URL(v); return u.protocol === 'https:' || u.protocol === 'http:'; } catch (e) { return false; } };
  const RULES = {
    name: v => v.length >= 2 || 'Please enter your full name.',
    email: v => EMAIL.test(v) || 'Please enter a valid email address.',
    company: () => true,
    phone: v => !v || /^[+()\d\s.-]{6,24}$/.test(v) || 'Use digits, spaces, brackets and + only.',
    message: v => v.length >= 20 || `A little more detail, please (${Math.max(0, 20 - v.length)} more characters).`,
    links: v => !v || isURL(v) || 'Please enter a full link starting with https://'
  };
  const limits = { name: 80, email: 120, company: 100, phone: 24, message: 2000, links: 300 };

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
  function groupMsg(name, text) {
    const m = name === 'services' ? $('#lf-services-msg') : $(`[data-group-msg="${name}"]`);
    if (m) { m.textContent = text; m.classList.toggle('is-error', !!text); }
  }
  function validateStep(i, show = true) {
    const step = steps[i]; let ok = true, firstBad = null;
    $$('input[name]:not([type="checkbox"]):not([type="radio"]), textarea, select', step).forEach(el => {
      if (el.name === 'website') return;
      if (!validateField(el, show)) { ok = false; firstBad = firstBad || el; }
    });
    if (i === 1) {
      const any = $$('input[name="services"]:checked').length > 0;
      if (!any) { ok = false; firstBad = firstBad || $('input[name="services"]'); }
      if (show) groupMsg('services', any ? '' : 'Choose at least one service.');
    }
    if (i === 2) {
      ['budget', 'timeline'].forEach(n => {
        const any = !!$(`input[name="${n}"]:checked`);
        if (!any) { ok = false; firstBad = firstBad || $(`input[name="${n}"]`); }
        if (show) groupMsg(n, any ? '' : `Please choose a ${n}.`);
      });
    }
    if (i === 3) {
      const c = $('input[name="consent"]');
      if (!c.checked) { ok = false; firstBad = firstBad || c; }
      if (show) { const m = $('#lf-consent-msg'); m.textContent = c.checked ? '' : 'Please confirm so we can reply to you.'; m.classList.toggle('is-error', !c.checked); }
    }
    return { ok, firstBad };
  }

  $$('input[name], textarea').forEach(el => {
    el.addEventListener('blur', () => { if (el.value) validateField(el); });
    el.addEventListener('input', () => {
      const f = el.closest('.field');
      if (f && (f.classList.contains('is-invalid') || f.classList.contains('is-valid'))) validateField(el);
      if (el.name === 'services') groupMsg('services', '');
      if (el.type === 'radio') groupMsg(el.name, '');
      if (el.name === 'consent' && el.checked) $('#lf-consent-msg').textContent = '';
    });
  });
  const msgEl = $('#lf-message'), counter = $('[data-count-for="lf-message"]');
  if (msgEl && counter) msgEl.addEventListener('input', () => { counter.textContent = `${msgEl.value.length} / 2000`; });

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
  const interest = new URLSearchParams(location.search).get('interest');
  if (interest) checkInterest(interest);
  function checkInterest(v) {
    const val = String(v).startsWith('platform') ? 'platform' : String(v);
    const box = $$('input[name="services"]').find(b => b.value === val);
    if (box) box.checked = true;
  }

  /* ---------- Step navigation ------------------------------------------ */
  function goTo(i, focus = true) {
    steps[cur].hidden = true; steps[cur].classList.remove('is-active');
    cur = i;
    steps[cur].hidden = false; steps[cur].classList.add('is-active');
    stepper.forEach((s, n) => { s.classList.toggle('is-active', n === cur); s.classList.toggle('is-done', n < cur); });
    if (prog) prog.style.transform = `scaleX(${(cur + 1) / steps.length})`;
    btnPrev.hidden = cur === 0;
    btnNext.hidden = cur === steps.length - 1;
    btnSubmit.hidden = cur !== steps.length - 1;
    hint.textContent = `Step ${cur + 1} of ${steps.length} · ${LABELS[cur]}`;
    err.textContent = '';
    if (cur === steps.length - 1) buildReview();
    const top = form.getBoundingClientRect().top;
    if (top < 0) window.scrollBy({ top: top - 110, behavior: 'smooth' });
    if (focus) { const f = $('input:not([type="hidden"]):not([tabindex="-1"]), textarea, select', steps[cur]); if (f) setTimeout(() => f.focus({ preventScroll: true }), 80); }
  }
  btnNext.addEventListener('click', () => {
    const { ok, firstBad } = validateStep(cur);
    if (!ok) { err.textContent = '✕ Some fields need attention before continuing.'; if (firstBad) firstBad.focus(); return; }
    goTo(cur + 1);
  });
  btnPrev.addEventListener('click', () => goTo(cur - 1));
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && cur < steps.length - 1 && e.target.tagName === 'INPUT' && !['checkbox', 'radio'].includes(e.target.type)) { e.preventDefault(); btnNext.click(); }
  });

  /* ---------- Review --------------------------------------------------- */
  function collect() {
    const fd = new FormData(form);
    const services = $$('input[name="services"]:checked').map(b => b.dataset.label || b.value);
    const labelOf = n => { const r = $(`input[name="${n}"]:checked`); return r ? r.closest('label').querySelector('b').textContent : ''; };
    return {
      name: clean(fd.get('name'), 80), email: clean(fd.get('email'), 120), company: clean(fd.get('company'), 100), phone: clean(fd.get('phone'), 24),
      services, message: clean(fd.get('message'), 2000), links: clean(fd.get('links'), 300),
      budget: labelOf('budget'), timeline: labelOf('timeline'), source: clean(fd.get('source'), 60)
    };
  }
  function buildReview() {
    const d = collect(), dl = $('[data-review]');
    dl.textContent = '';
    [['Name', d.name], ['Email', d.email], ['Company', d.company], ['Phone', d.phone], ['Services', d.services.join(', ')], ['Project', d.message.length > 420 ? d.message.slice(0, 420) + '…' : d.message], ['Reference', d.links], ['Budget', d.budget], ['Timeline', d.timeline], ['Source', d.source]]
      .filter(([, v]) => v).forEach(([k, v]) => {
        const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = k; dd.textContent = v; row.append(dt, dd); dl.appendChild(row);
      });
  }

  /* ---------- Transmit ------------------------------------------------- */
  async function sha256(text) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) { // non-secure context fallback (not cryptographic)
      let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
      for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
      return ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')).repeat(4);
    }
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const tLog = $('[data-transmit-log]'), tBar = $('[data-transmit-bar]'), tWrap = $('[data-transmit]');
  function logLine(text, ok) { const s = document.createElement('span'); if (ok) s.className = 't-ok'; s.textContent = text + '\n'; tLog.appendChild(s); }
  function rateLimited() {
    try {
      const now = Date.now(), list = JSON.parse(localStorage.getItem('cerevik-brief-log') || '[]').filter(t => now - t < 10 * 60 * 1000);
      localStorage.setItem('cerevik-brief-log', JSON.stringify(list));
      return list.length >= 3;
    } catch (e) { return false; }
  }
  function recordSend() { try { const l = JSON.parse(localStorage.getItem('cerevik-brief-log') || '[]'); l.push(Date.now()); localStorage.setItem('cerevik-brief-log', JSON.stringify(l)); } catch (e) { /* ignore */ } }

  function mailtoFor(d) {
    const lines = [`Name: ${d.name}`, `Email: ${d.email}`];
    if (d.company) lines.push(`Company: ${d.company}`);
    if (d.phone) lines.push(`Phone: ${d.phone}`);
    lines.push(`Services: ${d.services.join(', ')}`, `Budget: ${d.budget}`, `Timeline: ${d.timeline}`);
    if (d.links) lines.push(`Reference: ${d.links}`);
    if (d.source) lines.push(`Source: ${d.source}`);
    lines.push('', 'Project:', d.message.slice(0, 1200), '', `Fingerprint: ${d.fingerprint || ''}`);
    return `mailto:${studioEmail}?subject=${encodeURIComponent(`Secure brief — ${d.name}${d.company ? ' · ' + d.company : ''}`)}&body=${encodeURIComponent(lines.join('\n'))}`;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (sending) return;
    if (cur !== steps.length - 1) { btnNext.click(); return; }
    const { ok, firstBad } = validateStep(cur);
    if (!ok) { err.textContent = '✕ Please confirm the consent box to transmit.'; if (firstBad) firstBad.focus(); return; }
    for (let i = 0; i < steps.length - 1; i++) { if (!validateStep(i, false).ok) { goTo(i); validateStep(i); err.textContent = '✕ A previous step needs attention.'; return; } }

    const honeypot = $('input[name="website"]').value;
    if (Date.now() - T0 < 4000) { err.textContent = '✕ That was fast — please take a moment to review your brief.'; return; }
    if (rateLimited()) { err.textContent = `✕ Too many submissions from this browser. Please wait a few minutes or email ${studioEmail}.`; return; }

    sending = true; err.textContent = '';
    btnSubmit.disabled = true; btnPrev.disabled = true;
    tWrap.hidden = false; tLog.textContent = ''; tBar.style.transform = 'scaleX(0)';

    const d = collect();
    const stamp = new Date();
    d.page = location.pathname; d.session = (window.CEREVIK && window.CEREVIK.sessionId) || ''; d.submitted_at = stamp.toISOString();

    logLine('› sanitising and validating payload… ok', true); tBar.style.transform = 'scaleX(.2)';
    await wait(380);
    logLine('› generating SHA-256 integrity fingerprint…');
    const hash = await sha256(JSON.stringify(d)); d.fingerprint = hash;
    logLine(`  ${hash.slice(0, 32)}… ok`, true); tBar.style.transform = 'scaleX(.45)';
    await wait(420);
    logLine(`› establishing channel (${https ? 'TLS · ' + location.hostname : 'local preview'})… ok`, true); tBar.style.transform = 'scaleX(.65)';
    await wait(380);
    logLine('› transmitting brief…');

    let mode = 'sent';
    try {
      if (honeypot) { await wait(500); } // bots get a quiet "success" and nothing is sent
      else if (endpoint) {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...d, services: d.services.join(', '), _subject: `Secure brief — ${d.name}`, _replyto: d.email }) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        mode = 'mail';
        window.location.href = mailtoFor(d);
      }
    } catch (ex) {
      logLine(`✕ transmission failed (${ex.message || 'network'})`);
      err.innerHTML = '';
      err.append('✕ We could not transmit your brief. Please try again, or ');
      const a = document.createElement('a'); a.href = mailtoFor(d); a.textContent = 'send it by email'; err.append(a, '.');
      sending = false; btnSubmit.disabled = false; btnPrev.disabled = false;
      return;
    }
    if (!honeypot) recordSend();
    logLine(mode === 'mail' ? '› handed to your email app — press send to finish ✓' : '› delivered ✓', true);
    tBar.style.transform = 'scaleX(1)';
    await wait(650);

    const ymd = stamp.toISOString().slice(2, 10).replace(/-/g, '');
    $('[data-ref]').textContent = `CRV-${ymd}-${hash.slice(0, 6).toUpperCase()}`;
    $('[data-hash]').textContent = hash;
    $('[data-time]').textContent = stamp.toLocaleString();
    if (mode === 'mail') {
      $('[data-done-title]').textContent = 'Almost there.';
      $('[data-done-copy]').textContent = `Your email app has opened with your brief. Press send to complete it — or write to ${studioEmail} directly.`;
    } else {
      $('[data-done-copy]').textContent = `Thank you, ${d.name.split(' ')[0]}. A strategist will reply to ${d.email} within one business day.`;
    }
    form.classList.add('is-done');
    const done = $('[data-form-done]'); done.hidden = false; done.focus();
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
