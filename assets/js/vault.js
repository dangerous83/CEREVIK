/* CEREVIK — private "Realistic AI" access.
   The trailer list is encrypted (assets/js/vault-data.js). The password the visitor types
   is the decryption key, so the Drive links are never in the page source. */
(() => {
  'use strict';
  const V = window.__CEREVIK_VAULT;
  if (!V) return;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const R = document.documentElement.dataset.root || '';
  const SKEY = 'cerevik-vault-key';
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const toB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const subtle = window.crypto && window.crypto.subtle;

  async function deriveKey(pw) {
    const base = await subtle.importKey('raw', new TextEncoder().encode(pw.trim()), 'PBKDF2', false, ['deriveKey']);
    return subtle.deriveKey({ name: 'PBKDF2', salt: b64(V.salt), iterations: V.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
  }
  async function decrypt(key) {
    const buf = await subtle.decrypt({ name: 'AES-GCM', iv: b64(V.iv) }, key, b64(V.ct));
    return JSON.parse(new TextDecoder().decode(buf));
  }
  async function keyFromSession() {
    const raw = sessionStorage.getItem(SKEY); if (!raw) return null;
    try { return await subtle.importKey('raw', b64(raw), 'AES-GCM', false, ['decrypt']); } catch { return null; }
  }
  async function tryPassword(pw) {
    const key = await deriveKey(pw);
    const list = await decrypt(key);                       // throws on a wrong password
    sessionStorage.setItem(SKEY, toB64(await subtle.exportKey('raw', key)));
    return list;
  }

  // ── password forms (dialog on the home page, panel on the private page) ──
  let fails = 0;
  function wireForm(form, onSuccess) {
    const input = $('[data-vault-input]', form), err = $('[data-vault-error]', form), btn = $('button[type=submit]', form);
    const show = $('[data-vault-show]', form);
    if (show) show.addEventListener('click', () => { const on = input.type === 'password'; input.type = on ? 'text' : 'password'; show.setAttribute('aria-pressed', on); show.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!subtle) { err.textContent = 'This browser cannot unlock the page here. Please open the site over https.'; return; }
      const pw = input.value; if (!pw.trim()) { err.textContent = 'Please enter the password.'; input.focus(); return; }
      btn.disabled = true; btn.classList.add('is-busy'); err.textContent = '';
      try {
        const list = await tryPassword(pw);
        fails = 0; onSuccess(list);
      } catch {
        fails++;
        err.textContent = fails > 2 ? 'Still not right. Please ask the admin for the password.' : 'That password is not right. Please try again.';
        form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake');
        input.select();
        await new Promise(r => setTimeout(r, Math.min(fails, 4) * 400));
      }
      btn.disabled = false; btn.classList.remove('is-busy');
    });
  }

  // ── home page dialog ──
  const dlg = $('[data-vault-dialog]');
  if (dlg) {
    const form = $('[data-vault-form]', dlg);
    $$('[data-vault-open]').forEach(b => b.addEventListener('click', async () => {
      if (await keyFromSession()) { try { const k = await keyFromSession(); await decrypt(k); location.href = R + 'realistic-ai.html'; return; } catch { sessionStorage.removeItem(SKEY); } }
      form.reset(); $('[data-vault-error]', form).textContent = '';
      dlg.showModal(); setTimeout(() => $('[data-vault-input]', form).focus(), 60);
    }));
    $$('[data-vault-close]', dlg).forEach(b => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    wireForm(form, () => { location.href = R + 'realistic-ai.html'; });
  }

  // ── the private page ──
  const page = $('[data-vault-page]');
  if (page) {
    const gate = $('[data-vault-gate]'), grid = $('[data-vault-grid]'), player = $('[data-vault-player]');
    const frame = $('[data-vault-frame]', player), pTitle = $('[data-vault-title]', player), pOpen = $('[data-vault-drive]', player);
    let list = [];
    const unlock = l => {
      list = l; gate.hidden = true; grid.hidden = false;
      $$('[data-vault-card]', grid).forEach((c, i) => { if (!l[i]) c.hidden = true; });
      page.classList.add('is-unlocked');
      grid.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };
    wireForm($('[data-vault-form]', gate), unlock);
    (async () => { const k = await keyFromSession(); if (k) { try { unlock(await decrypt(k)); } catch { sessionStorage.removeItem(SKEY); } } })();

    grid.addEventListener('click', e => {
      const card = e.target.closest('[data-vault-card]'); if (!card) return;
      const v = list[+card.dataset.vaultCard]; if (!v) return;
      pTitle.textContent = v.title;
      frame.src = `https://drive.google.com/file/d/${encodeURIComponent(v.id)}/preview`;
      pOpen.href = `https://drive.google.com/file/d/${encodeURIComponent(v.id)}/view`;
      player.showModal();
    });
    const stop = () => { frame.src = 'about:blank'; };
    player.addEventListener('close', stop);
    $$('[data-vault-player-close]', player).forEach(b => b.addEventListener('click', () => player.close()));
    player.addEventListener('click', e => { if (e.target === player) player.close(); });
    const lock = $('[data-vault-lock]');
    if (lock) lock.addEventListener('click', () => { sessionStorage.removeItem(SKEY); location.reload(); });
  }
})();
