/* Partnerships: the applications of the page /business-partnership (server/partners.mjs). Only the CEO opens this page; the server refuses
   everybody else. The list comes whole, and is counted, filtered and searched here. */
(() => {
  'use strict';
  const room = document.querySelector('[data-partners]'), pages = window.CEREVIK?.pages; if (!room || !pages) return;
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat(3).filter(x => x || x === 0)); return n; };
  const STATES = [['new', 'New'], ['talking', 'In talks'], ['partner', 'Partner'], ['closed', 'Closed']], word = Object.fromEntries(STATES);
  const when = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
  let list = null, only = { state: '', country: '', type: '', words: '' }, told = '', asked = 0;
  const api = async (body) => { const r = await fetch('/api/admin/partnerships', { credentials: 'same-origin', cache: 'no-store', ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) }), done = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(done.error || 'This did not work.'), { status: r.status }); return done; };

  const type = a => a.brief['Partnership type'] || 'Not said', country = a => a.brief.Country || 'Not said', spam = a => a.delivery === 'held';
  const real = () => list.filter(a => !spam(a)), tally = key => { const n = new Map(); for (const a of real()) for (const k of key(a).split(', ')) n.set(k, (n.get(k) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
  const fits = a => (!only.state || a.state === only.state && !spam(a)) && (!only.country || country(a) === only.country) && (!only.type || type(a).split(', ').includes(only.type)) && only.words.toLowerCase().split(/\s+/).every(w => !w || [a.name, a.company, a.email, a.phone, a.message, ...Object.values(a.brief)].join(' ').toLowerCase().includes(w));

  const bars = (title, key, rows) => el('section', { class: 'pt-bars' }, el('h2', { text: title }), rows.length ? el('ul', {}, rows.slice(0, 8).map(([name, n]) => el('li', {}, el('button', { type: 'button', 'aria-pressed': String(only[key] === name), style: `--v:${(n / rows[0][1]).toFixed(3)}`, onclick: () => { only[key] = only[key] === name ? '' : name; draw(); } }, el('span', { text: name }), el('b', { text: n }), el('i'))))) : el('p', { class: 'ops-note', text: 'Nothing yet.' }));
  const link = value => { const href = /^https?:\/\//i.test(value) ? value : `https://${value}`; try { const u = new URL(href); if (u.protocol === 'https:' || u.protocol === 'http:') return el('a', { class: 'ops-link', href: u.href, target: '_blank', rel: 'noopener noreferrer', text: value }); } catch { /* it stays text */ } return value; };
  function card(a, open) {
    const say = el('p', { class: 'pt-say', role: 'status' }), digits = String(a.phone || '').replace(/\D/g, '').replace(/^00/, '');
    const choose = el('select', { 'aria-label': `How far is the talk with ${a.company || a.name}?`, onchange: async event => { const state = event.target.value, before = a.state; choose.disabled = true; try { await api({ id: a.id, state }); a.state = state; draw(); badge(); } catch (e) { event.target.value = before; say.textContent = e.message; } finally { choose.disabled = false; } } }, STATES.map(([id, name]) => el('option', { value: id, text: name, ...(a.state === id ? { selected: true } : {}) })));
    const bin = el('button', { type: 'button', class: 'ops-button', text: 'Move to Trash', onclick: async () => { bin.disabled = true; try { const r = await fetch('/api/admin/enquiry', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: a.id, action: 'trash' }) }); if (!r.ok) throw new Error(); list = list.filter(x => x !== a); draw(); badge(); room.querySelector('[data-pt-say]').textContent = 'Moved to Trash. You can restore it on the page Messages.'; } catch { bin.disabled = false; say.textContent = 'That did not work just now. Please try again.'; } } });
    return el('details', { class: 'ops-mail pt-app', 'data-id': a.id, 'data-state': spam(a) ? 'spam' : a.state, ...(open ? { open: true } : {}) },
      el('summary', {}, el('span', { class: 'ops-mail__who' }, el('b', { text: a.company || a.name, dir: 'auto' }), el('i', { text: [a.company && a.name, a.brief.Position].filter(Boolean).join(', '), dir: 'auto' })), el('span', { class: 'pt-type' }, type(a), el('i', { text: [a.brief.City, a.brief.Country].filter(Boolean).join(', ') })), el('span', { class: 'pt-state', text: spam(a) ? 'Looks like spam' : word[a.state] }), el('time', { text: when.format(a.created) })),
      el('div', { class: 'ops-mail__body' }, el('dl', {}, [['Email', a.email], ['Phone', a.phone], ...Object.entries(a.brief), ['Message', a.message]].filter(([, v]) => v).map(([k, v]) => el('div', { class: ['Message', 'Can contribute', 'Expects from CEREVIK'].includes(k) ? 'is-wide' : '' }, el('dt', { text: k }), el('dd', { dir: 'auto' }, ['Company website', 'LinkedIn'].includes(k) ? link(v) : v)))),
        el('div', { class: 'ops-mail__actions' }, /^[^\s@<>?&]+@[^\s@<>?&]+$/.test(a.email || '') && el('a', { class: 'ops-button ops-button--main', href: `mailto:${a.email}?subject=${encodeURIComponent('Your partnership proposal to CEREVIK')}`, text: 'Reply by email' }), digits.length > 7 && el('a', { class: 'ops-button', href: `https://wa.me/${digits}`, target: '_blank', rel: 'noopener noreferrer', text: 'Reply on WhatsApp' }), !spam(a) && el('label', { class: 'pt-how' }, el('span', { text: 'Status' }), choose), bin), say));
  }
  let search = null;
  function draw() {
    if (!list) return; const all = real(), n = s => all.filter(a => a.state === s).length, open = new Set([...room.querySelectorAll('details[open]')].map(d => d.dataset.id)), shown = list.filter(fits), chosen = [only.country, only.type].filter(Boolean);
    if (!search) search = el('input', { type: 'search', placeholder: 'Search a name, a company, a city …', 'aria-label': 'Search the applications', oninput: () => { only.words = search.value; draw(); } });
    const typing = document.activeElement === search, held = typing ? [search.selectionStart, search.selectionEnd] : null;
    const tabs = el('div', { class: 'pt-tabs', role: 'group', 'aria-label': 'Status' }, [['', 'All', all.length], ...STATES.map(([id, name]) => [id, name, n(id)])].map(([id, name, count]) => el('button', { type: 'button', 'aria-pressed': String(only.state === id), onclick: () => { only.state = id; draw(); } }, el('strong', { text: count }), el('span', { text: id ? name : 'All applications' }))));
    room.replaceChildren(tabs, el('div', { class: 'pt-two' }, bars('By country', 'country', tally(country)), bars('By kind of partnership', 'type', tally(type))),
      el('section', { class: 'pt-list' }, el('div', { class: 'pt-find' }, search, chosen.length > 0 && el('button', { type: 'button', class: 'ops-button', text: `Show all, not only ${chosen.join(' and ')}`, onclick: () => { only.country = only.type = ''; draw(); } })), el('p', { class: 'sr-only', role: 'status', 'data-pt-say': true }),
        shown.length ? shown.map(a => card(a, open.has(a.id))) : el('p', { class: 'ops-empty', text: list.length ? 'No application fits. Try another word or show all.' : 'No application yet. When a company applies on your page Business Partnerships, it stands here.' })),
      el('p', { class: 'ops-note', text: 'Applications are kept for up to 90 days, like every message. They also come to info@cerevik.com by email. Your team does not see them.' }));
    if (typing) { search.focus({ preventScroll: true }); search.setSelectionRange(...held); }
  }
  function badge() {
    const fresh = real().filter(a => a.state === 'new'), b = document.querySelector('[data-partners-badge]'); b.textContent = fresh.length; b.hidden = !fresh.length;
    pages.tell('partners', { todo: fresh.length ? [{ rank: 14, title: fresh.length === 1 ? `${fresh[0].company || fresh[0].name} wants to work with you` : `${fresh.length} new partnership applications`, text: fresh.length === 1 ? [type(fresh[0]), fresh[0].brief.Country].filter(Boolean).join(' · ') : fresh.slice(0, 3).map(a => a.company || a.name).join(', '), button: 'Read it', to: 'partnerships' }] : [] });
  }
  async function load() {
    if (!pages.may('partnerships')) return; const turn = ++asked;
    try { const { applications } = await api(); if (turn !== asked) return; const key = JSON.stringify(applications); if (key === told) return; told = key; list = applications; draw(); badge(); }
    catch (e) { if (!list && e.status !== 401) room.replaceChildren(el('p', { class: 'ops-empty', text: 'The applications cannot be read right now. They are safe.' }), el('button', { type: 'button', class: 'ops-button', text: 'Try again', onclick: load })); }
  }
  let opened = false; const start = () => { load(); if (opened) return; opened = true; setInterval(() => { if (!document.hidden) load(); }, 60000); };
  document.addEventListener('cerevik:panel', start); document.addEventListener('cerevik:may', start);
  document.addEventListener('cerevik:page', e => { if (e.detail.page === 'partnerships') load(); });
})();
