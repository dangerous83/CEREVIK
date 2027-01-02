/* The WhatsApp agent in the panel: a test chat, the connection of the number, and the chat behind a message in the inbox (server/whatsapp.mjs).
   Everything a client wrote is set as plain text, never as HTML. */
(() => {
  'use strict';
  const box = document.querySelector('[data-wag]'); if (!box) return;
  const $ = (s, c = box) => c.querySelector(s);
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v); } n.append(...kids.flat().filter(Boolean)); return n; };
  const ask = async (data, query = '') => { const r = await fetch(`/api/admin/whatsapp${query}`, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}), result = await r.json().catch(() => ({})); if (!r.ok) throw new Error(result.error || 'Please try again.'); return result; };
  const when = ts => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Manila' }).format(ts);
  const say = (text, tone = '') => { const line = $('[data-wag-say]'); line.textContent = text; line.dataset.tone = tone; };
  const bubble = (who, text) => el('li', { 'data-who': who }, el('p', { dir: 'auto', text }));

  // ── Try it ──
  let talk = [], lead = {}, lang = 'en', busy = false;
  const list = $('[data-wag-talk]'), form = $('[data-wag-form]'), again = $('[data-wag-again]');
  const noted = person => { const lines = [person && 'Asked for a person', lead.name && `Name: ${lead.name}`, lead.need && `Wants: ${lead.need}`, lead.details && `Details: ${lead.details}`].filter(Boolean); $('[data-wag-note]').textContent = lines.join('\n') || 'Nothing yet.'; };
  form.addEventListener('submit', async event => {
    event.preventDefault(); const input = $('input', form), text = input.value.trim(); if (!text || busy) return;
    busy = true; input.value = ''; talk.push({ role: 'user', content: text }); list.append(bubble('client', text)); const wait = el('li', { 'data-who': 'agent', class: 'is-writing' }, el('p', { text: 'Writing…' })); list.append(wait); list.scrollTop = list.scrollHeight;
    try { const r = await ask({ action: 'try', messages: talk.slice(-11).map(m => ({ role: m.role, content: m.content.slice(0, 700) })), lead, lang }); lead = r.lead; lang = r.lang; talk.push({ role: 'assistant', content: r.reply }); wait.replaceWith(bubble('agent', r.reply)); noted(r.person); }
    catch (e) { talk.pop(); wait.replaceWith(el('li', { 'data-who': 'info' }, el('p', { text: e.message }))); }
    busy = false; again.hidden = false; list.scrollTop = list.scrollHeight; input.focus();
  });
  again.addEventListener('click', () => { talk = []; lead = {}; lang = 'en'; list.replaceChildren(); noted(); again.hidden = true; $('input', form).focus(); });

  // ── The number ──
  let state = null, door = 'meta';
  const FIELDS = { meta: [['phone', 'Phone number ID', 'text'], ['waba', 'WhatsApp account ID', 'text'], ['token', 'Access key', 'password'], ['secret', 'App secret', 'password']], kapso: [['token', 'API key from Kapso', 'password']] };
  const copy = (label, value) => el('div', { class: 'wag__copy' }, el('span', { text: label }), el('code', { text: value }), el('button', { type: 'button', class: 'ops-button', text: 'Copy', 'aria-label': `Copy ${label}`, onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(value); b.textContent = 'Copied'; } catch { b.textContent = 'Select it'; } setTimeout(() => { b.textContent = 'Copy'; }, 1800); } }));
  /** On his own number the contacts are read first, so that the agent knows whom to leave alone. */
  const turn = async (on, action = 'switch') => {
    const a = state.account; say('');
    try {
      if (on && (a.who === 'new' || action === 'crm')) { let r = { done: false }; for (let i = 0; !r.done && i < 60; i++) { r = await ask({ action: 'learn', begin: i === 0 }); say(`Reading your contacts first: ${r.known} people will be left alone.`); } }
      await ask({ action, on }); say(action === 'crm' ? on ? 'New clients go into your CRM from now on.' : 'Nothing new goes into the CRM now.' : on ? 'It is on.' : 'It is off. Nobody gets an answer from it now.', 'good'); await load();
    } catch (e) { say(e.message, 'bad'); }
  };
  const act = async (data, text) => { say(''); try { await ask(data); say(text, 'good'); await load(); } catch (e) { say(e.message, 'bad'); } };
  function render() {
    const a = state.account, view = $('[data-wag-link]'), name = $('[data-wag-state]', document);
    name.textContent = !a ? 'Not connected yet' : a.broken ? 'Needs you' : a.on ? 'Answering' : 'Connected, switched off';
    if (!a) {
      const fields = FIELDS[door].map(([key, label, type]) => el('label', {}, el('span', { text: label }), el('input', { name: key, type, autocomplete: 'off', spellcheck: 'false', maxlength: '600', required: '' })));
      view.replaceChildren(
        el('div', { class: 'ops-seg', role: 'group', 'aria-label': 'How the number is connected' }, [['meta', 'A separate number'], ['kapso', 'Your current number']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(door === k), text: t, onclick: () => { door = k; render(); } }))),
        el('p', { text: door === 'meta' ? 'A new number, connected directly to Meta. Your own WhatsApp stays as it is.' : 'Your number stays in the WhatsApp Business app and is connected through Kapso, a partner of Meta. It starts with the safest setting: only at night, and only people who are new to you.' }),
        ...(door === 'meta' ? [copy('Address for messages', state.address), copy('Verify word', state.verify)] : []),
        el('form', { class: 'wag__keys', onsubmit: async e => { e.preventDefault(); const f = e.currentTarget, b = f.querySelector('button'); b.disabled = true; await act({ action: 'connect', door, ...Object.fromEntries(new FormData(f)) }, 'Connected. It is still switched off.'); b.disabled = false; } }, fields, el('button', { type: 'submit', class: 'ops-button ops-button--main', text: 'Connect' })),
        el('p', { class: 'ops-note', text: door === 'meta' ? 'The keys are kept on your server and never shown again.' : 'You find it at Kapso under Integrations, API keys. Everything else is set up by itself. The key is kept on your server and never shown again.' }));
      return;
    }
    view.replaceChildren(...[
      el('p', { class: 'wag__number' }, el('b', { text: a.number || a.phone }), a.name && el('span', { text: a.name })),
      a.broken && el('p', { class: 'wag__bad', text: `${a.broken} Disconnect it and connect it again with a new key.` }),
      state.refused && el('p', { class: 'wag__bad', text: 'Messages arrive, but the secret does not fit. Disconnect and copy the secret again.' }),
      !state.heard && !state.refused && el('p', { class: 'ops-note', text: 'No message has arrived yet. Write to this number from another phone to test it.' }),
      state.heard > 0 && el('p', { class: 'ops-note', text: `Last sign from WhatsApp: ${when(state.heard)}.` }),
      el('button', { type: 'button', class: `ops-button${a.on ? '' : ' ops-button--main'}`, text: a.on ? 'Switch it off' : 'Switch it on', onclick: e => { e.currentTarget.disabled = true; turn(!a.on).finally(() => render()); } }),
      !state.allowed && el('p', { class: 'ops-note', text: 'Before it can go on, the privacy page needs one new sentence that you approve.' }),
      ...(a.who ? [
        el('h4', { text: 'Who it answers' }), el('div', { class: 'ops-seg', role: 'group', 'aria-label': 'Who it answers' }, [['new', 'Only new people'], ['all', 'Everyone']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(a.who === k), text: t, onclick: () => { if (a.who !== k) act({ action: 'who', who: k }, k === 'new' ? 'Saved. Switch it on again when you are ready.' : 'Saved.'); } }))),
        el('p', { class: 'ops-note', text: a.who === 'new' ? `Your contacts, your older chats, everyone you write to yourself and anyone who hides the number never get an answer from it, and their messages are not read or kept. ${a.known ? `That is ${a.known} people now. ` : ''}To take over a chat, just write there in WhatsApp.` : 'Careful: friends and family who write in these hours get an answer from it too. It is quiet for three hours after you write to somebody yourself.' })
      ] : []),
      el('h4', { text: 'When it answers' }), el('div', { class: 'ops-seg', role: 'group', 'aria-label': 'When it answers' }, [['always', 'Day and night'], ['night', '22:00 to 8:00']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(a.hours === k), text: t, onclick: () => act({ action: 'hours', hours: k }, 'Saved.') }))),
      ...(a.crm ? [
        el('h4', { text: 'New clients in the CRM' }),
        el('p', { class: 'ops-note', text: a.crm.on ? 'On, day and night. Only people who are new to you go in, and what you answer on your phone. Your contacts, older chats and people you wrote to first are never stored.' : 'Off. Nothing from this number goes into the CRM.' }),
        el('button', { type: 'button', class: 'ops-button', text: a.crm.on ? 'Stop saving to the CRM' : 'Save new clients in the CRM', onclick: e => { e.currentTarget.disabled = true; turn(!a.crm.on, 'crm').finally(() => render()); } }),
        !a.crm.allowed && el('p', { class: 'ops-note', text: 'Before it can go on, the privacy page needs one new paragraph that you approve.' })
      ] : []),
      el('button', { type: 'button', class: 'ops-link', text: 'Disconnect', onclick: e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Press again to disconnect'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Disconnect'; }, 5000); return; } act({ action: 'disconnect' }, 'Disconnected.'); } })
    ].filter(Boolean));
  }
  async function load() { try { state = await ask(); render(); } catch (e) { say(e.message, 'bad'); } }
  document.addEventListener('cerevik:page', e => { if (e.detail.page === 'settings' && e.detail.part === 'whatsapp') load(); });

  // ── The chat behind a message in the inbox ──
  const WHO = { client: 'Client', agent: 'AI assistant', owner: 'You' };
  (window.CEREVIK = window.CEREVIK || {}).whatsappChat = item => {
    const talkBox = el('ol', { class: 'wag__talk' }), acts = el('div', { class: 'ops-mail__actions' }), number = String(item.payload.phone || '').replace(/\D/g, '');
    const quiet = async on => { try { await ask({ action: 'quiet', id: item.id, on }); await fill(); } catch (e) { acts.append(el('p', { class: 'ops-note', text: e.message })); } };
    async function fill() {
      const { chat, messages } = await ask(null, `?chat=${item.id}`);
      talkBox.replaceChildren(...messages.map(m => el('li', { 'data-who': m.who }, el('small', { text: `${WHO[m.who] || ''}, ${when(m.ts)}${m.failed ? ', not delivered' : ''}` }), el('p', { dir: 'auto', text: m.text }))));
      if (!messages.length) talkBox.append(el('li', { 'data-who': 'info' }, el('p', { text: 'The chat is not here any more.' })));
      acts.replaceChildren(...[number && el('a', { class: 'ops-button ops-button--main', href: `https://wa.me/${number}`, target: '_blank', rel: 'noopener noreferrer', text: 'Answer on WhatsApp', onclick: () => { if (chat && !chat.quiet) quiet(true); } }), chat && el('button', { type: 'button', class: 'ops-button', text: chat.quiet ? 'Let the assistant answer again' : 'Stop the assistant in this chat', onclick: () => quiet(!chat.quiet) }), chat?.his && el('button', { type: 'button', class: 'ops-button', text: 'This is private, delete it', onclick: async e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Press again to delete it'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'This is private, delete it'; }, 5000); return; } try { await ask({ action: 'private', id: item.id }); talkBox.replaceChildren(); acts.replaceChildren(el('p', { class: 'ops-note', text: 'Deleted. The assistant never writes to this person again.' })); } catch (x) { acts.append(el('p', { class: 'ops-note', text: x.message })); } } }), chat?.quiet && el('p', { class: 'ops-note', text: chat.own ? 'This chat is yours. The assistant stays out until you let it back in.' : 'The assistant is quiet here for a day.' })].filter(Boolean));
    }
    const more = el('details', { class: 'wag__chat', ontoggle: () => { if (more.open) { more.open && fill().catch(e => talkBox.replaceChildren(el('li', { 'data-who': 'info' }, el('p', { text: e.message })))); } } }, el('summary', { text: 'Read the chat and answer' }), talkBox, acts);
    return more;
  };
})();
