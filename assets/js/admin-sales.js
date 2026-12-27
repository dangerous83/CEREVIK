/* The entry for the sales team, a box on the first page of the handbook in the panel: the link to /sales, its password, and how many are signed
   in. The password goes to the server once and is never shown again (server/sales.mjs). */
(() => {
  'use strict';
  const box = document.querySelector('[data-entry]'); if (!box) return;
  const $ = s => box.querySelector(s), form = $('[data-entry-form]'), field = form.elements.password, eye = $('[data-entry-show]'), more = $('[data-entry-more]'), shutter = $('[data-entry-close]'), copy = $('[data-entry-copy]');
  const SHOWN = box.dataset.link, LINK = `https://${SHOWN}`, day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Manila' });
  let state = null, here = false, fresh = ''; // `fresh`: the password that was just saved, for the button that copies it. It is forgotten with the page.

  async function ask(data) {
    const r = await fetch(data ? '/api/sales' : '/api/sales?as=owner', data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }), said = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(said.error || 'That did not work. Please try again.'); return said;
  }
  const say = (text, tone = '') => { const n = $('[data-entry-say]'); n.textContent = text; n.dataset.tone = tone; };
  const reveal = on => { field.type = on ? 'text' : 'password'; eye.textContent = on ? 'Hide' : 'Show'; eye.setAttribute('aria-pressed', String(on)); };
  const unfold = on => { form.hidden = !on; more.setAttribute('aria-expanded', String(on)); };
  function draw() {
    const { lock, before } = state, n = lock?.devices;
    $('[data-entry-title]').textContent = lock ? `Your sales team opens this handbook at ${SHOWN}` : before ? 'The entry of your sales team is closed' : 'Give your sales team their own entry';
    $('[data-entry-state]').textContent = lock ? `They see only the handbook. Password set on ${day.format(lock.since)}. ${n ? `Signed in now: ${n} ${n === 1 ? 'device' : 'devices'}.` : 'Nobody is signed in yet.'}` : before ? `Nobody but you can open the handbook now. A new password opens ${SHOWN} again.` : `They open ${SHOWN} with a password that you choose here. They see only this handbook, not your messages, ads or numbers.`;
    $('[data-entry-label]').textContent = lock ? 'New password for your sales team' : 'Choose a password for your sales team';
    $('[data-entry-acts]').hidden = !lock; $('[data-entry-out]').hidden = !lock; shutter.hidden = !lock; if (!lock) unfold(true); copy.querySelector('span').textContent = fresh ? 'Copy link and password' : 'Copy link';
    box.dataset.open = String(Boolean(lock)); box.hidden = !here;
    window.CEREVIK.pages.tell('sales', { todo: lock || before ? [] : [{ rank: 35, title: 'Give your sales team their own entry', text: 'Choose a password and send them the link. They see only the handbook.', button: 'Choose a password', to: 'handbook' }] });
  }
  const load = async () => { state = await ask(); draw(); };

  more.addEventListener('click', () => { const on = form.hidden; unfold(on); say(''); if (on) field.focus(); });
  eye.addEventListener('click', () => reveal(field.type === 'password'));
  form.addEventListener('submit', async event => {
    event.preventDefault(); const go = form.querySelector('[type="submit"]'), password = field.value.trim(); go.disabled = true;
    try { await ask({ action: 'password', password }); fresh = password; field.value = ''; reveal(false); unfold(false); await load(); say('Saved. Send your team the link and this password.', 'good'); copy.focus({ preventScroll: true }); } catch (e) { say(e.message, 'bad'); } finally { go.disabled = false; }
  });
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(fresh ? `CEREVIK sales handbook\n${LINK}\nPassword: ${fresh}` : LINK); say(fresh ? 'Link and password copied. Paste them into a message to your team.' : 'Link copied.', 'good'); } catch { say(`Please copy it by hand: ${LINK}`, 'bad'); }
  });
  // Closing asks once more, on the button itself.
  let sure = 0;
  shutter.addEventListener('click', async () => {
    if (!sure) { shutter.textContent = 'Press again to close it. Everybody is signed out.'; sure = setTimeout(() => { sure = 0; shutter.textContent = 'Close the entry'; }, 5000); return; }
    clearTimeout(sure); sure = 0; shutter.textContent = 'Close the entry'; try { await ask({ action: 'close' }); fresh = ''; await load(); say('Closed. Everybody is signed out.', 'good'); } catch (e) { say(e.message, 'bad'); }
  });

  document.addEventListener('cerevik:page', ({ detail: { page, part, more: inside = '' } }) => { const now = page === 'handbook' && part === 'services' && !inside; if (now && !here && state) { say(''); load().catch(() => {}); } here = now; box.hidden = !here || !state; });
  document.addEventListener('cerevik:panel', () => { load().catch(() => {}); });
})();
