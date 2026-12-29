/* The button on Social media where Alvin ticks who else may use that page (server/rights.mjs). Only he sees it, and the server gives the
   list to nobody else. Each tick is saved at once; an open panel of that member follows within seconds (allow in admin-pages.js). */
(() => {
  'use strict';
  const spot = document.querySelector('[data-rights]'); if (!spot) return;
  const $ = s => spot.querySelector(s), pages = window.CEREVIK.pages;
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat().filter(Boolean)); return n; };
  const box = $('dialog'), list = $('[data-rights-list]'), says = $('[data-rights-say]'), TEAM = JSON.parse(document.querySelector('[data-admin-members]').textContent), full = name => TEAM.find(m => m.name === name);
  const say = (text, tone = '') => { says.textContent = text; says.dataset.tone = tone; };
  async function ask(data) {
    const r = await fetch('/api/admin/rights', data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }).catch(() => { throw new Error('No connection. Please check your internet and try again.'); }), said = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 401 ? 'Your session ended. Please sign in again.' : said.error || 'That did not work. Please try again.'); return said;
  }
  /** Beside the button: who has it now. */
  function now(members) {
    const names = members.filter(m => m.social).map(m => m.name);
    $('[data-rights-now]').textContent = names.length ? `You and ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ` : ''}${names.at(-1)}` : 'Only you';
  }
  function draw(members) {
    now(members);
    list.replaceChildren(...members.map(m => {
      const tick = el('input', { type: 'checkbox', checked: m.social, onchange: async () => {
        const on = tick.checked; tick.disabled = true; say('Saving…');
        try { now((await ask({ member: m.name, social: on })).members); say(on ? `${m.name} can use Social media now.` : `${m.name} cannot open Social media any more.`, 'good'); }
        catch (e) { tick.checked = !on; say(e.message, 'bad'); }
        finally { tick.disabled = false; tick.focus(); }
      } });
      return el('li', {}, el('label', {}, window.CEREVIK.people.face(m.name), el('span', {}, el('b', { text: m.name }), el('small', { text: full(m.name)?.role || '' })), tick));
    }));
    if (!members.length) list.replaceChildren(el('li', { class: 'ops-empty', text: 'There is no other member yet.' }));
  }
  const load = async () => draw((await ask()).members);
  $('[data-rights-open]').addEventListener('click', () => { say(''); list.replaceChildren(el('li', { class: 'cr-wait' }, el('span'), 'Opening the team')); box.showModal(); load().catch(e => { list.replaceChildren(); say(e.message, 'bad'); }); });
  $('[data-rights-close]').addEventListener('click', () => box.close());
  // Settings is for him alone, so whoever may open it is him.
  document.addEventListener('cerevik:panel', () => { spot.hidden = !pages.may('settings'); if (!spot.hidden) ask().then(r => now(r.members)).catch(() => {}); });
  new MutationObserver(() => { if (document.querySelector('[data-ops]').dataset.state !== 'open' && box.open) box.close(); }).observe(document.querySelector('[data-ops]'), { attributes: true, attributeFilter: ['data-state'] });
})();
