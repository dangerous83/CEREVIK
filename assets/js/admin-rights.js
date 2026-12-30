/* Who can open what (server/rights.mjs): the list in Settings where Alvin gives a page to a member and takes it away, and the line on each of
   those pages that tells him who has it. Only he sees both, and the server gives the list to nobody else. Each switch is saved at once; an open
   panel of that member follows within seconds (allow in admin-pages.js). */
(() => {
  'use strict';
  const ops = document.querySelector('[data-ops]'), spot = ops?.querySelector('[data-rights]'); if (!spot) return;
  const $ = s => spot.querySelector(s), pages = window.CEREVIK.pages;
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat().filter(Boolean)); return n; };
  const list = $('[data-rights-list]'), says = $('[data-rights-say]'), PAGES = list.dataset.pages.split('|').map(p => p.split(':')), TEAM = JSON.parse(document.querySelector('[data-admin-members]').textContent), full = name => TEAM.find(m => m.name === name);
  const say = (text, tone = '') => { says.textContent = text; says.dataset.tone = tone; };
  async function ask(data) {
    const r = await fetch('/api/admin/rights', data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' }).catch(() => { throw new Error('No connection. Please check your internet and try again.'); }), said = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 401 ? 'Your session ended. Please sign in again.' : said.error || 'That did not work. Please try again.'); return said.members;
  }
  /** On each of the four pages: who has it now, and the way to change it. */
  function now(members) {
    for (const line of ops.querySelectorAll('[data-rights-now]')) {
      const names = ['You', ...members.filter(m => m.may.includes(line.dataset.rightsNow)).map(m => m.name)];
      line.replaceChildren(names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)} can open this page.` : 'Only you can open this page.', el('a', { href: '#settings', text: 'Change' })); line.hidden = false;
    }
  }
  function draw(members) {
    now(members);
    list.replaceChildren(...members.map(m => el('li', {}, el('div', { class: 'cr-rights__who' }, window.CEREVIK.people.face(m.name), el('span', {}, el('b', { text: m.name }), el('small', { text: full(m.name)?.role || '' }))), PAGES.map(([id, name]) => {
      const box = el('input', { type: 'checkbox', role: 'switch', checked: m.may.includes(id), 'aria-label': `${name} for ${m.name}`, onchange: async () => {
        const on = box.checked; box.disabled = true; say('Saving…');
        try { now(await ask({ member: m.name, page: id, on })); say(on ? `${m.name} can open ${name} now.` : `${m.name} cannot open ${name} any more.`, 'good'); }
        catch (e) { box.checked = !on; say(e.message, 'bad'); }
        finally { box.disabled = false; box.focus({ preventScroll: true }); }
      } });
      return el('label', { class: 'cr-switch' }, box, el('i'), el('span', { 'aria-hidden': 'true', text: name }));
    }))));
    if (!members.length) list.replaceChildren(el('li', { class: 'ops-empty', text: 'There is no other member yet.' }));
  }
  let last = 0;
  const load = () => { if (Date.now() - last < 1000) return; last = Date.now(); ask().then(draw).catch(e => { if (!list.querySelector('input')) list.replaceChildren(); say(e.message, 'bad'); }); };
  document.addEventListener('cerevik:panel', () => { if (pages.owner()) load(); });
  document.addEventListener('cerevik:page', e => { if (ops.dataset.state === 'open' && pages.owner() && e.detail.page === 'settings' && e.detail.part === 'members') { say(''); load(); } });
  // Nothing of it stays behind a closed door.
  new MutationObserver(() => { if (ops.dataset.state === 'open') return; list.replaceChildren(); say(''); for (const line of ops.querySelectorAll('[data-rights-now]')) { line.replaceChildren(); line.hidden = true; } }).observe(ops, { attributes: true, attributeFilter: ['data-state'] });
})();
