/* The page of the sales team (/sales): the sign-in with the password of the team, and the addresses inside (/sales#/pro/welcome). The handbook
   itself is drawn by admin-handbook.js, the same as in the panel, and its texts come from the server only after the sign-in
   (server/sales.mjs). */
(() => {
  'use strict';
  const page = document.querySelector('[data-sales]'); if (!page) return;
  const $ = s => page.querySelector(s), gate = $('[data-sales-gate]'), room = $('[data-sales-room]'), form = $('[data-sales-login]'), field = form.elements.password, message = $('[data-sales-message]');
  const parts = $('[data-sheet]').dataset.parts.split(' '), SAID = 'cerevik-sales-said';

  async function ask(path = '', data) {
    const r = await fetch(`/api/sales${path}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }).catch(() => { throw new Error('No connection. Please check your internet and try again.'); });
    const said = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(said.error || 'That did not work. Please try again.'), { status: r.status, shut: said.open === false }); return said;
  }

  // ── Every page of the handbook has an address, so a refresh, the back button and a link to a colleague lead to the same place ──
  let part = '', more = '', open = false, clicked = false, seen = 0; const spots = new Map();
  /** '#/services/seo/offer' → ['services', 'seo/offer']. An address of the panel (#handbook/services/seo) works too. */
  const find = address => { const [name, ...rest] = address.replace(/^#?\/?(?:handbook(?:\/|$))?/, '').split('/'), inside = rest.join('/'), known = parts.includes(name); return [known ? name : parts[0], known && /^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(inside) ? inside : '']; };
  const write = (name, inside) => inside ? `#/${name}/${inside}` : name === parts[0] ? '' : `#/${name}`;
  function show(name, inside) {
    const back = Boolean(part) && !clicked; clicked = false; if (part) spots.set(write(part, more), seen); part = name; more = inside;
    for (const a of page.querySelectorAll('[data-part]')) if (a.dataset.part === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    const go = top => scrollTo({ top, behavior: 'instant' }); go(0); document.dispatchEvent(new CustomEvent('cerevik:page', { detail: { page: 'handbook', part, more } })); if (back) go(spots.get(write(part, more)) || 0);
  }
  function route() { if (!open) return; const [name, inside] = find(location.hash), clean = write(name, inside); if (location.hash !== clean || location.href.endsWith('#')) history.replaceState(null, '', location.pathname + clean); if (name !== part || inside !== more) show(name, inside); }
  // The back button leads to the same card again. A click on a link begins at the top.
  addEventListener('click', event => { clicked = Boolean(event.target.closest('a[href^="#"]')); if (clicked) { seen = scrollY; setTimeout(() => { clicked = false; }, 400); } }, true);
  addEventListener('scroll', () => { seen = scrollY; }, { passive: true }); addEventListener('hashchange', route);
  (window.CEREVIK = window.CEREVIK || {}).pages = { open(address) { const [name, inside] = find(address); history.pushState(null, '', location.pathname + write(name, inside)); clicked = true; show(name, inside); } };

  // ── The door ──
  function shut(text) { page.dataset.state = 'gate'; message.textContent = text; if (matchMedia('(hover: hover) and (pointer: fine)').matches) field.focus({ preventScroll: true }); }
  async function enter() {
    const { who } = await ask(); $('[data-sales-owner]').hidden = who !== 'owner'; $('[data-sales-out]').hidden = who === 'owner';
    open = true; page.dataset.state = 'open'; gate.hidden = true; room.hidden = false; route();
  }
  /** Out again. The page is loaded anew, so that nothing of the handbook stays in the window. `stay`: after the next sign-in the same page opens. */
  function leave(text, stay) { open = false; try { sessionStorage.setItem(SAID, text); } catch { /* a private window */ } if (stay) location.reload(); else location.replace(location.pathname); }
  form.addEventListener('submit', async event => {
    event.preventDefault(); const go = $('.ops-gate__go'); if (go.disabled) return; go.disabled = true; gate.classList.remove('is-refused'); gate.classList.add('is-working'); message.textContent = 'Checking…';
    try { await ask('/login', { password: field.value }); await enter().catch(e => { throw e.status === 401 ? new Error('This browser did not keep your sign-in. Please allow cookies for this website and try again.') : e; }); field.value = ''; message.textContent = ''; $('h1[tabindex]').focus({ preventScroll: true }); }
    catch (e) { message.textContent = e.message; gate.classList.add('is-refused'); field.select(); }
    finally { go.disabled = false; gate.classList.remove('is-working'); }
  });
  $('[data-sales-show]').addEventListener('click', event => { const b = event.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); field.type = on ? 'text' : 'password'; });
  $('[data-sales-out]').addEventListener('click', async event => { const b = event.currentTarget; b.disabled = true; try { await ask('/logout', {}); leave('You are signed out.'); } catch (e) { b.disabled = false; $('[data-hb-say]').textContent = e.message; } });

  // The owner can change or close the password at any time. An open page notices it as soon as somebody comes back to it.
  let looked = Date.now();
  async function look() { if (!open || document.hidden || Date.now() - looked < 60000) return; looked = Date.now(); try { await ask(); } catch (e) { if (e.status === 401) leave('Please sign in again.', true); } }
  document.addEventListener('visibilitychange', look); setInterval(look, 300000);
  addEventListener('pageshow', event => { if (event.persisted) location.reload(); }); // The back button must not bring a page back that was open before the sign-out.
  document.addEventListener('cerevik:out', () => { if (open) leave('Please sign in again.', true); });

  enter().catch(e => { let said = ''; try { said = sessionStorage.getItem(SAID) || ''; sessionStorage.removeItem(SAID); } catch { /* a private window */ } shut(e.status !== 401 ? e.message : e.shut ? 'This page is not open yet. Ask Alvin for the password.' : said); });
})();
