/* The "Alerts" part of the panel: pop-ups on this device, the morning report, the mail service, and what was sent lately. */
(() => {
  'use strict';
  const box = document.querySelector('[data-notify]'); if (!box) return;
  const $ = (s, c = box) => c.querySelector(s), $$ = (s, c = box) => [...c.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) k === 'text' ? n.textContent = v : k === 'class' ? n.className = v : k.startsWith('on') ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v); n.append(...kids.filter(Boolean)); return n; };
  const ask = async data => { const r = await fetch('/api/admin/alerts', data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}), result = await r.json().catch(() => ({})); if (!r.ok) throw new Error(result.error || 'Please try again.'); return result; };
  const say = (text, tone = '') => { const line = $('[data-notify-say]'); line.textContent = text; line.dataset.tone = tone; };
  const when = ts => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Manila' }).format(ts);
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const possible = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const thisDevice = () => { const ua = navigator.userAgent, app = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : 'Safari', on = apple ? (/iPad/.test(ua) ? 'iPad' : 'iPhone') : /Android/.test(ua) ? 'Android phone' : /Windows/.test(ua) ? 'Windows computer' : /Mac/.test(ua) ? 'Mac' : 'computer'; return `${app} on ${on}`; };
  const raw = key => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  let state = null, mine = '';

  const subscription = async () => { if (!possible) return null; const worker = await navigator.serviceWorker.getRegistration('/admin'); return worker ? worker.pushManager.getSubscription() : null; };
  async function turnOn() {
    const button = $('[data-notify-on]'); button.disabled = true;
    try {
      // The question of the browser has to come first, straight from the tap.
      if (await Notification.requestPermission() !== 'granted') { say('Your browser blocks pop-ups for this site. Tap the lock next to the address, allow notifications, and try again.', 'bad'); return; }
      const worker = await navigator.serviceWorker.register('/sw.js', { scope: '/admin' }); await navigator.serviceWorker.ready.catch(() => {});
      let sub = await worker.pushManager.getSubscription();
      if (!sub) { for (let i = 0; i < 20 && !worker.active; i++) await new Promise(r => setTimeout(r, 150)); sub = await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(state.key) }); }
      const { reached } = await ask({ action: 'subscribe', subscription: sub.toJSON(), name: thisDevice() });
      say(reached ? 'Alerts are on. You should see a first pop-up now.' : 'This device is saved, but its first pop-up was not accepted. Try the test button.', reached ? 'good' : 'bad');
    } catch (e) { say(`Alerts could not be switched on here: ${e.message}`, 'bad'); }
    finally { button.disabled = false; await load(); }
  }
  async function turnOff(endpoint) {
    if (endpoint === mine) { const sub = await subscription(); await sub?.unsubscribe(); }
    await ask({ action: 'unsubscribe', endpoint }); say('Removed. This device gets no more pop-ups.'); await load();
  }

  function render() {
    const on = state.devices.some(d => d.endpoint === mine), button = $('[data-notify-on]'), note = $('[data-notify-note]');
    box.dataset.on = String(on); $('[data-notify-state]').textContent = on ? 'Alerts are on for this device' : 'Alerts are off on this device';
    button.hidden = on || !possible; note.textContent = on ? 'New enquiries, problems and interested visitors reach you here, even when this page is closed.' : possible ? 'Switch them on once on your computer and once on your phone.' : apple && !installed ? 'On an iPhone: tap Share, then "Add to Home Screen", open CEREVIK Admin from there and switch alerts on.' : 'This browser cannot show pop-ups. Please use Chrome, Edge, Firefox or Safari.';
    $('[data-notify-devices]').replaceChildren(...state.devices.map(d => el('li', {}, el('span', {}, el('b', { text: d.name }), el('small', { text: `${d.endpoint === mine ? 'This device · ' : ''}since ${when(d.created)}` })), el('button', { type: 'button', class: 'ops-link', text: 'Remove', onclick: () => turnOff(d.endpoint).catch(e => say(e.message, 'bad')) }))));
    $$('[data-notify-report]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.notifyReport === state.settings.report)));
    const linked = state.mail.service === 'resend'; $('[data-notify-mail]').textContent = linked ? `Connected. Enquiries and the report go to ${state.mail.to}.` : `Enquiries reach ${state.mail.to} through FormSubmit. It is free, but it is sometimes busy, and it does not bring the report. For a safer way, open a free account at Resend with ${state.mail.to}, create a key there and paste it here once.`;
    $('[data-notify-key]').hidden = linked; $('[data-notify-unlink]').hidden = !linked || state.mail.fixed;
    const call = document.querySelector('[data-notify-call]'); call.hidden = on || !(possible || apple);
    const KIND = { enquiry: 'good', problem: 'bad', security: 'bad', report: 'info', visitor: 'info', fan: 'good' };
    $('[data-notify-log]').replaceChildren(...(state.log.length ? state.log.map(a => el('li', { 'data-tone': KIND[a.kind] || 'info' }, el('time', { text: when(a.created) }), el('div', {}, el('b', { text: a.title }), a.body && el('p', { text: a.body }), el('small', { text: `${a.devices ? `${a.devices} ${a.devices === 1 ? 'device' : 'devices'}` : 'No device was on'}${a.mail ? a.mail === 'accepted' ? ' · email sent' : ' · email not sent yet' : ''}` })))) : [el('li', { class: 'ops-empty', text: 'Nothing sent yet.' })]));
  }
  async function load() { try { state = await ask(); mine = (await subscription())?.endpoint || ''; render(); } catch (e) { say(e.message, 'bad'); } }

  $('[data-notify-on]').addEventListener('click', turnOn);
  $$('[data-notify-report]').forEach(b => b.addEventListener('click', async () => { try { await ask({ action: 'settings', report: b.dataset.notifyReport }); say(b.dataset.notifyReport === 'off' ? 'No report. You still hear about new enquiries at once.' : 'Saved.', 'good'); await load(); } catch (e) { say(e.message, 'bad'); } }));
  $('[data-notify-key]').addEventListener('submit', async event => { event.preventDefault(); const input = $('input', event.currentTarget), button = $('button', event.currentTarget); button.disabled = true; say('Checking the key with a first email…'); try { await ask({ action: 'mail-key', key: input.value }); input.value = ''; say(`Connected. Look for "Your website can email you now" in ${state.mail.to}.`, 'good'); document.dispatchEvent(new CustomEvent('cerevik:mail')); await load(); } catch (e) { say(e.message, 'bad'); } finally { button.disabled = false; } });
  $('[data-notify-unlink]').addEventListener('click', async () => { try { await ask({ action: 'mail-remove' }); say('Resend is disconnected.'); await load(); } catch (e) { say(e.message, 'bad'); } });
  $('[data-notify-test]', document).addEventListener('click', async event => { const b = event.currentTarget; b.disabled = true; say('Sending a test…'); try { const r = await ask({ action: 'test', mail: state?.mail.service === 'resend' }); say(`${r.reached ? `Pop-up sent to ${r.reached} ${r.reached === 1 ? 'device' : 'devices'}.` : 'No device has alerts switched on yet.'}${r.mail ? r.mail.status === 'accepted' ? ` Email sent to ${state.mail.to}.` : ` Email: ${r.mail.detail}` : ''}`, r.reached ? 'good' : 'bad'); } catch (e) { say(e.message, 'bad'); } finally { b.disabled = false; } });
  navigator.serviceWorker?.addEventListener('message', event => { if (/^#[a-z]+$/.test(event.data?.go || '')) document.querySelector(event.data.go)?.scrollIntoView({ behavior: 'smooth' }); });
  let opened = false; document.addEventListener('cerevik:panel', () => { if (!opened) { opened = true; load().then(() => { if (/^#(alerts|inbox|activity|pages)$/.test(location.hash)) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }), 900); }); setInterval(() => { if (!document.hidden) load(); }, 120000); } });
})();
