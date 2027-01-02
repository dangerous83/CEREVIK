/* The WhatsApp agent: answers clients on a WhatsApp number of the studio, day and night, and leaves one message per client in the inbox.
   It uses only Meta's official service, directly ("meta") or through Kapso, a partner of Meta that can connect a number which stays in
   the WhatsApp Business app ("kapso"). What it says is in wa-brain.mjs. Details: docs/whatsapp-agent.md.
   Off until the owner has saved his keys in the panel, switched it on, and SITE.whatsappAgent is true (the sentence on the privacy page). */
import { count, limit } from './guard.mjs';
import { ensureEnquiries } from './enquiries.mjs';
import { keepCopy, removeForever } from './care.mjs';
import { meta, setMeta } from './mail.mjs';
import { raise } from './alerts.mjs';
import { CRM_PHILIPPINES, WHATSAPP_AGENT } from './catalogue.mjs';
import { CEO } from './lock.mjs';
import { crmAnswer, crmDrop, crmShared } from './crm.mjs';
import { LANGUAGE, TURNS, say, think, wantsStart, wantsStop } from './wa-brain.mjs';

const MINUTE = 60000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
const LIMITS = { ten: 12, day: 40, everyone: 280, newChats: 200, stored: 200 }, PAUSE = 5000; // everyone: together with the assistant (chat.mjs)
const DOORS = { meta: { base: 'https://graph.facebook.com/v26.0', name: 'Meta' }, kapso: { base: 'https://api.kapso.ai/meta/whatsapp/v24.0', name: 'Kapso' } };
const SCHEMA = [
  // state: '' the agent answers, 'person' the client asked for a person, 'owner' the owner took over, 'stop' the client wants no more messages.
  `CREATE TABLE IF NOT EXISTS wa_chats (id TEXT PRIMARY KEY, user TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', name TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL DEFAULT 'en', created INTEGER NOT NULL, last INTEGER NOT NULL, state TEXT NOT NULL DEFAULT '', since INTEGER NOT NULL DEFAULT 0, waiting INTEGER NOT NULL DEFAULT 0, lead TEXT NOT NULL DEFAULT '{}', enquiry TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS wa_messages (id TEXT PRIMARY KEY, chat TEXT NOT NULL, ts INTEGER NOT NULL, who TEXT NOT NULL, text TEXT NOT NULL, failed INTEGER NOT NULL DEFAULT 0)`,
  // People the agent never writes to on the owner's own number. Only a scrambled form of the number is kept, never the number.
  'CREATE TABLE IF NOT EXISTS wa_known (key TEXT NOT NULL, why TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (key, why))',
  'CREATE INDEX IF NOT EXISTS wa_messages_chat ON wa_messages(chat, ts)', 'CREATE INDEX IF NOT EXISTS wa_chats_enquiry ON wa_chats(enquiry)',
  'CREATE TABLE IF NOT EXISTS analytics_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)', 'CREATE TABLE IF NOT EXISTS analytics_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)'
];
const ready = new WeakMap(), encoder = new TextEncoder();
async function open(db) { if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).then(() => ensureEnquiries(db)).catch(error => { ready.delete(db); throw error; })); await ready.get(db); }
const clean = (value, max) => String(value ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max);
const random = (bytes = 24) => [...crypto.getRandomValues(new Uint8Array(bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
const settings = async db => { try { return JSON.parse(await meta(db, 'whatsapp:account') || 'null'); } catch { return null; } };
const save = (db, mine) => setMeta(db, 'whatsapp:account', JSON.stringify(mine));
/** A pop-up that fails must never cost an answer. */
const tell = (...alert) => raise(...alert).catch(() => false);
const today = now => new Date(now).toISOString().slice(0, 10);

// ── Is it really from Meta? ──
/** Compares without telling, by the time it takes, how much was right. */
async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map(v => crypto.subtle.digest('SHA-256', encoder.encode(String(v))))), one = new Uint8Array(x), two = new Uint8Array(y);
  let off = 0; for (let i = 0; i < one.length; i++) off |= one[i] ^ two[i]; return off === 0;
}
export async function signed(raw, secret, header) {
  if (!secret || !/^[a-f0-9]{64}$/.test(header || '')) return false;
  const mac = await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), raw);
  return same([...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, '0')).join(''), header);
}
const signature = (request, door) => door === 'kapso' ? (request.headers.get('X-Webhook-Signature') || '').toLowerCase() : (request.headers.get('X-Hub-Signature-256') || '').replace(/^sha256=/, '').toLowerCase();

// ── The owner's own chats ──
/* On his own number friends write too. With 'new' (the start for that number) the agent answers only people it has never seen there: nobody from
   his contacts, nobody he has a chat with, nobody he ever wrote to himself, nobody who first wrote in the hours he answers himself.
   Their messages are not read, not kept and not sent to the AI. */
const careful = mine => mine.door === 'kapso' && mine.who !== 'all';
/** Does the CRM keep new clients of this number? It listens all day; the hours above are only the agent's. */
export const keeps = mine => CRM_PHILIPPINES && mine?.door === 'kapso' && mine.crm === true;
/** The CRM sends through the same connection (crm.mjs). */
export async function sharedLine(db) { const mine = await settings(db); return keeps(mine) && !mine.broken ? { phone: mine.phone, token: mine.token, base: DOORS.kapso.base, shared: true } : null; }
const bare = id => /^[+\d\s()-]+$/.test(id) ? id.replace(/\D/g, '') : id;
async function scrambled(db, ids) {
  let salt = await meta(db, 'whatsapp:salt'); if (!salt) { await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('whatsapp:salt', ?)").bind(random(32)).run(); salt = await meta(db, 'whatsapp:salt'); }
  const key = await crypto.subtle.importKey('raw', encoder.encode(salt), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return Promise.all([...new Set(ids.filter(Boolean).map(id => bare(String(id))))].map(async id => [...new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(id)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('')));
}
/** Leaves these people alone from now on. Clients the agent is already talking to stay with it, unless the owner himself decides (mine). */
export async function leaveAlone(db, now, ids, why, { mine = false } = {}) {
  await open(db); let list = [...new Set(ids.filter(Boolean).map(id => bare(String(id))))]; if (!list.length) return;
  if (!mine) { const ours = new Set((await db.prepare('SELECT id, user FROM wa_chats WHERE id IN (SELECT value FROM json_each(?1)) OR user IN (SELECT value FROM json_each(?1))').bind(JSON.stringify(list)).all()).results.flatMap(c => [c.id, c.user])); list = list.filter(id => !ours.has(id)); }
  await db.prepare('INSERT OR IGNORE INTO wa_known (key, why, ts) SELECT value, ?, ? FROM json_each(?)').bind(why, now, JSON.stringify(await scrambled(db, list))).run();
}
const alone = async (db, ...ids) => Boolean(await db.prepare('SELECT 1 AS yes FROM wa_known WHERE key IN (SELECT value FROM json_each(?)) LIMIT 1').bind(JSON.stringify(await scrambled(db, ids))).first());
/** For the CRM: somebody who first wrote by day is a new client like any other. */
const personal = async (db, ...ids) => Boolean(await db.prepare("SELECT 1 AS yes FROM wa_known WHERE why <> 'day' AND key IN (SELECT value FROM json_each(?)) LIMIT 1").bind(JSON.stringify(await scrambled(db, ids))).first());
/** Removes what the agent kept about one person, and never answers there again. */
export async function forgetPerson(env, db, now, ids) {
  await open(db); await leaveAlone(db, now, ids, 'you', { mine: true });
  const list = JSON.stringify(ids.filter(Boolean)), chats = (await db.prepare('SELECT id, enquiry FROM wa_chats WHERE id IN (SELECT value FROM json_each(?1)) OR user IN (SELECT value FROM json_each(?1))').bind(list).all()).results;
  for (const { id, enquiry } of chats) {
    if (enquiry) { await db.prepare('UPDATE enquiries SET trashed = ? WHERE id = ?').bind(now, enquiry).run(); await removeForever(env, db, { ids: [enquiry] }); }
    await db.batch([db.prepare('DELETE FROM wa_messages WHERE chat = ?').bind(id), db.prepare('DELETE FROM wa_chats WHERE id = ?').bind(id)]);
  }
}
/** His contacts and his older chats, as Kapso passes them on after connecting and whenever he changes a contact. */
export function known(payload, phone) {
  const add = [], before = [], gone = [];
  for (const entry of [payload?.entry].flat().slice(0, 20)) for (const change of [entry?.changes].flat().slice(0, 50)) {
    const v = change?.value; if (!v || v.metadata?.phone_number_id !== phone) continue;
    if (change.field === 'smb_app_state_sync') for (const c of [v.state_sync].flat().slice(0, 5000)) { const id = clean(c?.contact?.phone_number || c?.contact?.user_id, 80); if (id) (c.action === 'remove' ? gone : add).push(id); }
    if (change.field === 'history') for (const h of [v.history].flat().slice(0, 50)) for (const t of [h?.threads].flat().slice(0, 5000)) { const id = clean(t?.id, 80); if (id) before.push(id); }
  }
  return { add, before, gone };
}
/** Reads his contacts and chats at Kapso before the agent is switched on, a few hundred people at a time. The panel asks until it is done. */
async function learn(db, now, mine, begin) {
  let step = begin || !mine.step ? { list: 'contacts', after: '' } : mine.step;
  for (let page = 0; page < 3 && step; page++) {
    const found = await call(mine, `${mine.phone}/${step.list}?limit=100${step.after ? `&after=${encodeURIComponent(step.after)}` : ''}`), rows = [found.data].flat().filter(Boolean), after = String(found.paging?.cursors?.after || '');
    await leaveAlone(db, now, rows.flatMap(r => [r.wa_id || r.phone_number, r.business_scoped_user_id]), step.list === 'contacts' ? 'contact' : 'before');
    step = rows.length === 100 && after && after !== step.after ? { list: step.list, after } : step.list === 'contacts' ? { list: 'conversations', after: '' } : null;
  }
  await save(db, { ...await settings(db), step, learned: step ? 0 : now });
  return { ok: true, done: !step, known: await countAlone(db) };
}
/** Why it cannot start yet: without his contacts nobody can tell a friend from a new client. */
const unread = async (db, now, mine) => !(now - mine.learned < 10 * MINUTE) ? 'Your contacts were not read yet. Press the switch once more.' : !await countAlone(db) ? 'Kapso has not passed on your contacts yet, so I could not tell your friends from new clients. Please try again in an hour.' : '';
const countAlone = async db => Number((await db.prepare('SELECT COUNT(DISTINCT key) AS n FROM wa_known').first()).n);

// ── Sending ──
const hide = (text, mine) => [mine.token, mine.secret].filter(Boolean).reduce((t, key) => t.split(key).join('…'), String(text)).slice(0, 200);
async function call(mine, path, body) {
  const door = DOORS[mine.door], response = await fetch(`${door.base}/${path}`, { method: body ? 'POST' : 'GET', headers: { ...(mine.door === 'kapso' ? { 'X-API-Key': mine.token } : { Authorization: `Bearer ${mine.token}` }), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(12000) });
  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;
  const error = new Error(hide(data.error?.message || (typeof data.error === 'string' ? data.error : '') || `${door.name} answered ${response.status}.`, mine)); error.out = response.status === 401 || data.error?.code === 190; error.code = data.error?.code || 0; throw error;
}
const to = chat => /^\d{6,20}$/.test(chat.id) ? { to: chat.id } : { recipient: chat.id }; // Somebody with a username may hide the number.
async function send(env, db, now, mine, chat, text) {
  try {
    const sent = await call(mine, `${mine.phone}/messages`, { messaging_product: 'whatsapp', recipient_type: 'individual', ...to(chat), type: 'text', text: { preview_url: false, body: text } });
    await db.prepare("INSERT OR IGNORE INTO wa_messages (id, chat, ts, who, text) VALUES (?, ?, ?, 'agent', ?)").bind(sent.messages?.[0]?.id || `own-${random(8)}`, chat.id, Date.now(), text).run();
    if (keeps(mine)) await crmAnswer(db, Date.now(), chat.id, sent.messages?.[0]?.id, text).catch(() => {});
    return true;
  } catch (error) {
    await db.prepare("INSERT INTO wa_messages (id, chat, ts, who, text, failed) VALUES (?, ?, ?, 'agent', ?, 1)").bind(`own-${random(8)}`, chat.id, Date.now(), text).run();
    if (error.out) await save(db, { ...await settings(db), broken: `${DOORS[mine.door].name} does not accept the key any more.` });
    await tell(env, db, now, { id: `whatsapp:send:${today(now)}`, kind: 'problem', title: 'Your WhatsApp agent could not answer', body: `${error.message} The client's message is in your inbox.`, url: '/admin#settings/whatsapp', urgent: true });
    return false;
  }
}

// ── Reading what came in ──
const WORDLESS = { image: 'picture', video: 'video', document: 'file', audio: 'voice message', sticker: 'sticker', location: 'location', contacts: 'contact card' };
/** The messages of clients and, from the WhatsApp Business app, the owner's own ones. Everything else (delivery notes, groups, reactions) is left out. */
export function parse(payload, phone) {
  const messages = [], echoes = [];
  if (payload?.object && payload.object !== 'whatsapp_business_account') return { messages, echoes };
  for (const entry of [payload?.entry].flat().slice(0, 20)) for (const change of [entry?.changes].flat().slice(0, 50)) {
    const v = change?.value; if (!v || v.metadata?.phone_number_id !== phone) continue;
    for (const m of [v.messages].flat().slice(0, 50)) {
      const id = clean(m?.id, 200), chat = clean(m?.from || m?.from_user_id, 80); if (!id || !/^[\w.:-]{4,80}$/.test(chat) || m.group_id || ['reaction', 'system'].includes(m.type)) continue;
      const card = [v.contacts].flat().find(c => c && (c.wa_id && c.wa_id === m.from || c.user_id && c.user_id === m.from_user_id));
      const words = m.type === 'text' ? m.text?.body : m.type === 'button' ? m.button?.text : m.type === 'interactive' ? (m.interactive?.button_reply || m.interactive?.list_reply)?.title : m[m.type]?.caption;
      const thing = WORDLESS[m.type] || (words ? '' : 'message of another kind'), text = clean(words, 2000);
      messages.push({ id, chat, user: clean(m.from_user_id || card?.user_id, 80), phone: /^\d{6,20}$/.test(m.from || '') ? m.from : '', name: clean(card?.profile?.name, 80), ts: Number(m.timestamp) * 1000 || Date.now(), text, thing });
    }
    if (change.field === 'smb_message_echoes') for (const m of [v.message_echoes].flat().slice(0, 50)) { const chat = clean(m?.to || m?.to_user_id, 80); if (m?.id && chat) echoes.push({ id: clean(m.id, 200), chat, text: clean(m.text?.body || m[m.type]?.caption || (WORDLESS[m.type] ? `[${WORDLESS[m.type]}]` : ''), 2000), ts: Number(m.timestamp) * 1000 || Date.now() }); }
  }
  return { messages, echoes };
}
const hourInManila = now => new Date(now + 8 * HOUR).getUTCHours();
/** 'night' is 10 in the evening to 8 in the morning, Philippine time. */
export const awake = (mine, now) => mine.hours !== 'night' || hourInManila(now) >= 22 || hourInManila(now) < 8;

/** Keeps one new message. False when it was here already: Meta sends a message again when it is not sure that we got it. */
async function keep(db, now, m) {
  if (!await limit(db, `wa:in:${m.chat}:${today(now)}`, LIMITS.stored, now + DAY)) return null;
  let chat = await db.prepare("SELECT * FROM wa_chats WHERE id = ?1 OR (?2 <> '' AND user = ?2) LIMIT 1").bind(m.chat, m.user).first();
  if (!chat) {
    if (!await limit(db, `wa:new:${today(now)}`, LIMITS.newChats, now + DAY)) return null;
    await db.prepare('INSERT OR IGNORE INTO wa_chats (id, user, phone, name, created, last) VALUES (?, ?, ?, ?, ?, ?)').bind(m.chat, m.user, m.phone, m.name, now, now).run();
    chat = { id: m.chat };
  }
  const text = [m.thing && `[${m.thing}]`, m.text].filter(Boolean).join(' ');
  const fresh = await db.prepare("INSERT OR IGNORE INTO wa_messages (id, chat, ts, who, text) VALUES (?, ?, ?, 'client', ?) RETURNING id").bind(m.id, chat.id, now, text).first();
  if (!fresh) return null;
  await db.prepare("UPDATE wa_chats SET last = ?2, waiting = ?2, name = CASE WHEN ?3 <> '' THEN ?3 ELSE name END, phone = CASE WHEN ?4 <> '' THEN ?4 ELSE phone END, user = CASE WHEN ?5 <> '' THEN ?5 ELSE user END WHERE id = ?1").bind(chat.id, now, m.name, m.phone, m.user).run();
  return chat.id;
}

// ── The message in the inbox ──
const clock = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Manila' });
export function summary(chat, lead, last, total) {
  const lines = [chat.state === 'person' && 'ASKED FOR A PERSON', chat.state === 'stop' && 'ASKED FOR NO MORE MESSAGES', `Wants: ${lead.need || 'not said yet'}`, lead.details && `Details: ${lead.details}`, `Last message: "${clean(last.text, 400)}"`, `${total} ${total === 1 ? 'message' : 'messages'} from the client, the last one on ${clock.format(last.ts)}, Philippine time. Language: ${LANGUAGE[chat.lang] || 'English'}.`];
  return lines.filter(Boolean).join('\n');
}
/** One message per client in the inbox. It grows with the chat. After a week of silence, or when the owner moved it to Trash, a new one begins. */
async function note(env, db, now, chat, lead) {
  const last = await db.prepare("SELECT text, ts FROM wa_messages WHERE chat = ? AND who = 'client' ORDER BY ts DESC, rowid DESC LIMIT 1").bind(chat.id).first(); if (!last) return;
  const { n } = await db.prepare("SELECT COUNT(*) AS n FROM wa_messages WHERE chat = ? AND who = 'client'").bind(chat.id).first();
  const payload = JSON.stringify({ type: 'project-enquiry', name: lead.name || chat.name || 'WhatsApp client', phone: chat.phone ? `+${chat.phone}` : '', message: summary(chat, lead, last, Number(n)), source: 'WhatsApp. Your AI assistant answered.' });
  let row = chat.enquiry && await db.prepare('SELECT id, created FROM enquiries WHERE id = ? AND trashed = 0').bind(chat.enquiry).first();
  if (row) await db.prepare('UPDATE enquiries SET payload = ? WHERE id = ?').bind(payload, row.id).run();
  else {
    row = { id: crypto.randomUUID(), created: now };
    await db.prepare("INSERT INTO enquiries (id, created, kind, payload, delivery) VALUES (?, ?, 'project-enquiry', ?, 'whatsapp')").bind(row.id, now, payload).run();
    await db.prepare('UPDATE wa_chats SET enquiry = ? WHERE id = ?').bind(row.id, chat.id).run(); chat.enquiry = row.id;
    await tell(env, db, now, { id: `enquiry:${row.id}`, kind: 'enquiry', title: `New on WhatsApp: ${lead.name || chat.name || 'a client'}`, body: `${clean(last.text, 180)}\nYour AI assistant is answering.`, url: '/admin#messages', urgent: chat.state === 'person' });
  }
  await keepCopy(env, { id: row.id, created: row.created, kind: 'project-enquiry', payload, delivery: 'whatsapp' });
}

// ── One answer ──
const ROLE = { client: 'user', agent: 'assistant', owner: 'assistant' };
async function answer(env, db, mine, id, { wait = PAUSE } = {}) {
  // People write in several short messages. Only the last one is answered, for all of them.
  const mark = (await db.prepare('SELECT waiting FROM wa_chats WHERE id = ?').bind(id).first())?.waiting; if (!mark) return;
  if (wait) await new Promise(done => setTimeout(done, wait));
  const now = Date.now(), chat = await db.prepare('UPDATE wa_chats SET waiting = 0 WHERE id = ? AND waiting = ? RETURNING *').bind(id, mark).first(); if (!chat) return;
  if (careful(mine) && await alone(db, chat.id, chat.user)) return;
  const rows = (await db.prepare('SELECT id, who, text, ts FROM wa_messages WHERE chat = ? AND failed = 0 ORDER BY ts DESC, rowid DESC LIMIT ?').bind(id, TURNS + 8).all()).results.reverse();
  const last = rows.findLast(r => r.who === 'client'); if (!last) return;
  let lead = {}; try { lead = JSON.parse(chat.lead); } catch { /* Begins again. */ }
  // A week of silence: a new chat, for the client and in the inbox. The name stays.
  const before = rows.filter(r => r.ts < now - 7 * DAY); if (before.length && !rows.some(r => r.ts >= now - 7 * DAY && r.who !== 'client')) { lead = { name: lead.name || '' }; chat.enquiry = ''; chat.state = chat.state === 'stop' ? 'stop' : ''; }
  const talk = rows.filter(r => r.ts >= now - 7 * DAY), set = (state, since = now) => { chat.state = state; chat.since = since; };
  const quiet = Boolean(await db.prepare('SELECT 1 AS yes FROM analytics_limits WHERE key = ? AND expires > ?').bind(`wa:quiet:${id}`, now).first());
  const store = async () => { await db.prepare('UPDATE wa_chats SET state = ?, since = ?, lang = ?, lead = ?, enquiry = ? WHERE id = ?').bind(chat.state, chat.since, chat.lang, JSON.stringify(lead), chat.enquiry, id).run(); await note(env, db, now, chat, lead); };
  const mute = chat.state === 'owner' && now - chat.since < DAY;
  if (chat.state === 'owner' && !mute) set('');
  if (chat.state === 'stop') { if (!wantsStart(last.text)) return store(); set(''); }
  if (wantsStop(last.text)) { set('stop'); await send(env, db, now, mine, chat, say(chat.lang, 'stop')); return store(); }
  if (quiet && !mute) { if (chat.enquiry) await store(); return; } // He is writing with this person right now, perhaps a friend.
  if (mute) {
    await store();
    await tell(env, db, now, { id: `whatsapp:more:${id}:${Math.floor(now / HOUR)}`, kind: 'enquiry', title: `${lead.name || chat.name || 'A client'} wrote again on WhatsApp`, body: clean(last.text, 180), url: '/admin#messages', urgent: true });
    return;
  }
  if (!await limit(db, `wa:ten:${id}:${Math.floor(now / 600000)}`, LIMITS.ten, now + 600000) || !await limit(db, `wa:day:${id}:${today(now)}`, LIMITS.day, now + DAY)) return store();
  // After "I want a person" the agent steps back: it notes what comes, and says so once in a while.
  if (chat.state === 'person' && now - chat.since < DAY) {
    if (await limit(db, `wa:more:${id}:${Math.floor(now / (6 * HOUR))}`, 1, now + 6 * HOUR)) await send(env, db, now, mine, chat, say(chat.lang, 'more'));
    return store();
  }
  if (chat.state === 'person') set('');
  if (mine.door === 'meta') await call(mine, `${mine.phone}/messages`, { messaging_product: 'whatsapp', status: 'read', message_id: last.id, typing_indicator: { type: 'text' } }).catch(() => {}); // In the shared app the message stays unread for the owner.
  const fresh = talk.slice(talk.findLastIndex(r => r.who !== 'client') + 1), wordless = fresh.every(r => /^\[[a-z ]+\]$/.test(r.text));
  if (wordless) {
    const first = !talk.some(r => r.who !== 'client'); await send(env, db, now, mine, chat, `${first ? `${say(chat.lang, 'hello')} ` : ''}${say(chat.lang, 'media')}`);
    lead.details = clean([lead.details, `Sent: ${fresh.map(r => r.text.slice(1, -1)).join(', ')}`].filter(Boolean).join('; '), 600); return store();
  }
  // Messages in a row become one.
  const chatText = []; for (const r of talk) { const role = ROLE[r.who], end = chatText.at(-1); if (end?.role === role) end.content += `\n${r.text}`; else chatText.push({ role, content: r.text }); }
  const free = () => limit(db, `chat:everyone:${today(now)}`, LIMITS.everyone, now + DAY);
  const said = await think(env, { chat: chatText, lead, ai: await free(), again: free, lang: chat.lang });
  lead = said.lead; chat.lang = said.lang; if (said.person) set('person');
  // The owner may have taken over while the AI was thinking.
  const still = await db.prepare('SELECT state FROM wa_chats WHERE id = ?').bind(id).first(), late = await db.prepare('SELECT 1 AS yes FROM analytics_limits WHERE key = ? AND expires > ?').bind(`wa:quiet:${id}`, Date.now()).first();
  if (!still || careful(mine) && await alone(db, chat.id, chat.user)) return;
  if (still.state === 'owner') { chat.state = 'owner'; chat.since = now; return store(); }
  if (!late) await send(env, db, now, mine, chat, said.reply);
  await store();
  if (said.person) await tell(env, db, now, { id: `enquiry:${chat.enquiry}:person`, kind: 'enquiry', title: `${lead.name || chat.name || 'A client'} asks for a person`, body: clean(last.text, 180), url: '/admin#messages', urgent: true });
}

/** Answers that were lost on the way (a stopped server, a slow AI). Called by the pulse. */
export async function whatsappDue(env, db, now) {
  if (!WHATSAPP_AGENT) return; const mine = await settings(db); if (!mine?.on) return; await open(db);
  for (const { id } of (await db.prepare('SELECT id FROM wa_chats WHERE waiting > ? AND waiting < ? LIMIT 3').bind(now - 12 * HOUR, now - 90000).all()).results) await answer(env, db, mine, id, { wait: 0 });
}
/** Chats leave after 90 days, like the messages of the forms. */
export async function whatsappCare(db, now) {
  await open(db);
  await db.batch([db.prepare('DELETE FROM wa_messages WHERE ts < ? OR chat IN (SELECT id FROM wa_chats WHERE last < ?)').bind(now - 90 * DAY, now - 90 * DAY), db.prepare('DELETE FROM wa_chats WHERE last < ?').bind(now - 90 * DAY)]);
}
/** When the owner deletes a message for good, its chat goes too. */
export async function dropChats(db, enquiries) {
  await open(db); const list = JSON.stringify(enquiries);
  await db.batch([db.prepare('DELETE FROM wa_messages WHERE chat IN (SELECT id FROM wa_chats WHERE enquiry IN (SELECT value FROM json_each(?)))').bind(list), db.prepare('DELETE FROM wa_chats WHERE enquiry IN (SELECT value FROM json_each(?))').bind(list), db.prepare("DELETE FROM alerts WHERE id IN (SELECT 'enquiry:' || value || ':person' FROM json_each(?))").bind(list)]);
}

// ── The address Meta calls: /api/whatsapp ──
const plain = (text, status = 200) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });
export async function handleWhatsApp({ request, env, waitUntil }) {
  const db = env.ANALYTICS_DB, url = new URL(request.url); if (!db) return plain('Not available', 503);
  try {
    await open(db);
    if (request.method === 'GET') {
      // Meta checks once that the address is ours, with the word the panel shows.
      const word = await meta(db, 'whatsapp:verify'), challenge = url.searchParams.get('hub.challenge') || '';
      return word && url.searchParams.get('hub.mode') === 'subscribe' && /^[\w-]{1,200}$/.test(challenge) && await same(word, url.searchParams.get('hub.verify_token') || '') ? plain(challenge) : plain('Not found', 404);
    }
    if (request.method !== 'POST') return plain('Not found', 404);
    const mine = await settings(db); if (!mine) return plain('Not found', 404);
    if (Number(request.headers.get('Content-Length')) > 3000000) return plain('Too large', 413);
    const raw = await request.arrayBuffer(); if (raw.byteLength > 3000000) return plain('Too large', 413);
    const now = Date.now();
    if (!await signed(raw, mine.secret, signature(request, mine.door))) { if (await limit(db, `wa:refused:${Math.floor(now / 600000)}`, 1, now + 600000)) await setMeta(db, 'whatsapp:refused', String(now)); return plain('Not signed', 401); }
    if (!(now - Number(await meta(db, 'whatsapp:heard') || 0) < 10 * MINUTE)) await setMeta(db, 'whatsapp:heard', String(now));
    const agent = WHATSAPP_AGENT && mine.on, crm = keeps(mine) && url.hostname === 'www.cerevik.com', shy = careful(mine) || crm;
    if (!agent && !crm) return plain('OK');
    let payload; try { payload = JSON.parse(new TextDecoder().decode(raw)); } catch { return plain('Not readable', 400); }
    const { messages, echoes } = parse(payload, mine.phone);
    if (shy) {
      const { add, before, gone } = known(payload, mine.phone);
      await leaveAlone(db, now, add, 'contact', { mine: true }); await leaveAlone(db, now, before, 'before');
      if (gone.length) await db.prepare("DELETE FROM wa_known WHERE why = 'contact' AND key IN (SELECT value FROM json_each(?))").bind(JSON.stringify(await scrambled(db, gone))).run();
    }
    // One address takes the messages of the number, because Kapso sends them to one place only. The CRM keeps its part first.
    if (crm) await crmShared(db, now, payload, mine.phone, (...ids) => personal(db, ...ids));
    for (const e of echoes) {
      if (await db.prepare('SELECT 1 AS yes FROM wa_messages WHERE id = ?').bind(e.id).first()) continue; // Our own answer coming back.
      if (shy) await leaveAlone(db, now, [e.chat], 'wrote', { mine: true });
      if (careful(mine)) { await db.prepare('UPDATE wa_chats SET waiting = 0 WHERE id = ?1 OR user = ?1').bind(e.chat).run(); continue; } // He writes there himself: from now on it is his chat.
      await db.prepare('INSERT INTO analytics_limits (key, count, expires) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET expires = excluded.expires').bind(`wa:quiet:${e.chat}`, now + 3 * HOUR).run();
      const chat = await db.prepare('UPDATE wa_chats SET waiting = 0 WHERE id = ? RETURNING id').bind(e.chat).first();
      if (chat && e.text) await db.prepare("INSERT OR IGNORE INTO wa_messages (id, chat, ts, who, text) VALUES (?, ?, ?, 'owner', ?)").bind(e.id, chat.id, now, e.text).run();
    }
    if (!agent) return plain('OK');
    // In these hours the owner answers himself, and nothing is kept. Who writes for the first time then is his, also at night.
    if (!awake(mine, now)) { if (careful(mine)) await leaveAlone(db, now, messages.flatMap(m => [m.chat, m.user]), 'day'); return plain('OK'); }
    const chats = new Set();
    // Somebody who hides the number could be a friend: the agent cannot tell, so it leaves that chat to the owner.
    // Saved first, answered after. If saving fails, Meta gets an error and brings the message again.
    for (const m of messages) if (m.ts > now - 12 * HOUR && !(careful(mine) && (!m.phone || await alone(db, m.chat, m.user)))) { const id = await keep(db, now, m); if (id) chats.add(id); }
    for (const id of chats) waitUntil(answer(env, db, mine, id).catch(() => {}));
    return plain('OK');
  } catch { return plain('Please try again', 503); }
}

// ── The panel: Settings, WhatsApp agent ──
async function body(request) { const raw = await request.text(); if (raw.length > 14000) throw new Error('Invalid request'); return JSON.parse(raw); }
async function state(db, origin) {
  let verify = await meta(db, 'whatsapp:verify'); if (!verify) { await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('whatsapp:verify', ?)").bind(random(20)).run(); verify = await meta(db, 'whatsapp:verify'); }
  const mine = await settings(db), heard = Number(await meta(db, 'whatsapp:heard') || 0), refused = Number(await meta(db, 'whatsapp:refused') || 0);
  return { allowed: WHATSAPP_AGENT, address: `${origin}/api/whatsapp`, verify, heard, refused: refused > heard ? refused : 0, account: mine ? { door: mine.door, number: mine.number, name: mine.name, phone: mine.phone, on: Boolean(mine.on), hours: mine.hours, who: mine.door === 'kapso' ? careful(mine) ? 'new' : 'all' : '', known: mine.door === 'kapso' ? await countAlone(db) : 0, crm: mine.door === 'kapso' ? { allowed: CRM_PHILIPPINES, on: keeps(mine) } : null, broken: mine.broken || '', since: mine.since } : null };
}
/* At Kapso the owner copies one key. The number, the address for its messages and the secret that proves they are real are set from here. */
const DESK = 'https://api.kapso.ai/platform/v1/whatsapp/phone_numbers';
async function desk(token, path = '', body, method = body ? 'POST' : 'GET') {
  const response = await fetch(`${DESK}${path}`, { method, headers: { 'X-API-Key': token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(12000) }), data = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(clean(hide(typeof data.error === 'string' ? data.error : data.error?.message || `answered ${response.status}.`, { token }), 200)); error.out = response.status === 401; throw error; }
  return data;
}
async function connectKapso(db, now, data, address) {
  const token = String(data.token || '').trim(); if (!/^[\x21-\x7e]{16,600}$/.test(token)) return { error: 'The key does not look complete. Please copy all of it.' };
  try {
    // Only the number that stays in the phone app. A test number of Kapso must never be taken for it.
    const numbers = [(await desk(token, '?per_page=50')).data].flat().filter(n => n?.is_coexistence === true && /^\d{6,25}$/.test(n.phone_number_id || ''));
    if (!numbers.length) return { error: 'The key works, but Kapso shows no number from your WhatsApp Business app yet. Connect the number there first.' };
    if (numbers.length > 1) return { error: 'Kapso shows more than one number from the WhatsApp Business app. Please keep only the one for this website there.' };
    const [n] = numbers, phone = n.phone_number_id, secret = random(32), old = await settings(db);
    const there = [(await desk(token, `/${phone}/webhooks?kind=meta&per_page=20`)).data].flat().filter(h => h?.kind === 'meta');
    if (there.some(h => h.url !== address)) return { error: 'This number already sends its messages to another address at Kapso. Remove that address there first.' };
    await call({ door: 'kapso', token }, `${phone}/contacts?limit=1`);
    const whatsapp_webhook = { kind: 'meta', url: address, secret_key: secret, active: true };
    await (there.length ? desk(token, `/${phone}/webhooks/${encodeURIComponent(there[0].id)}`, { whatsapp_webhook }, 'PATCH') : desk(token, `/${phone}/webhooks`, { whatsapp_webhook }));
    await save(db, { door: 'kapso', phone, waba: clean(n.business_account_id, 40), token, secret, on: false, hours: old?.door === 'kapso' ? old.hours : 'night', who: 'new', since: now, number: clean(n.display_phone_number, 30), name: clean(n.verified_name, 80) });
  } catch (error) { return { error: error.out ? 'Kapso does not accept this key.' : `Kapso said: ${error.message}` }; }
  await db.prepare("DELETE FROM analytics_meta WHERE key IN ('whatsapp:heard', 'whatsapp:refused')").run(); return { ok: true };
}
async function connect(db, now, data) {
  const door = 'meta', phone = clean(data.phone, 40), waba = clean(data.waba, 40), token = String(data.token || '').trim(), secret = String(data.secret || '').trim();
  if (!/^\d{6,25}$/.test(phone)) return { error: 'The phone number ID is a long number without spaces. It is not the phone number itself.' };
  if (!/^\d{6,25}$/.test(waba)) return { error: 'The account ID is a long number without spaces. It stands next to the phone number ID.' };
  if (!/^[\x21-\x7e]{16,600}$/.test(token)) return { error: 'The access key does not look complete. Please copy all of it.' };
  if (!/^[\x21-\x7e]{16,200}$/.test(secret)) return { error: 'The secret does not look complete. Please copy all of it.' };
  const old = await settings(db), mine = { door, phone, waba, token, secret, on: false, hours: old?.door === door ? old.hours : 'always', who: 'all', since: now };
  try {
    const found = await call(mine, `${phone}?fields=display_phone_number,verified_name`);
    mine.number = clean(found.display_phone_number, 30); mine.name = clean(found.verified_name, 80);
    // Without this Meta checks the address but never sends a message to it.
    await call(mine, `${waba}/subscribed_apps`, {});
  } catch (error) { return { error: error.out ? `${DOORS[door].name} does not accept this key.` : `${DOORS[door].name} said: ${error.message}` }; }
  await save(db, mine); await db.prepare("DELETE FROM analytics_meta WHERE key IN ('whatsapp:heard', 'whatsapp:refused')").run();
  return { ok: true };
}
/** Called only after the sign-in (server/analytics.mjs). */
export async function handleWhatsAppPanel({ request, env, member = '' }, db, now) {
  await open(db); const url = new URL(request.url);
  if (request.method === 'GET') {
    const id = url.searchParams.get('chat'); if (!id) return state(db, url.origin);
    const chat = /^[a-f0-9-]{36}$/.test(id) && await db.prepare('SELECT id, user, phone, state, since FROM wa_chats WHERE enquiry = ?').bind(id).first(); if (!chat) return { chat: null, messages: [] };
    const messages = (await db.prepare('SELECT ts, who, text, failed FROM wa_messages WHERE chat = ? ORDER BY ts DESC, rowid DESC LIMIT 60').bind(chat.id).all()).results.reverse();
    const own = await settings(db), his = Boolean(own && careful(own)); if (his && await alone(db, chat.id, chat.user)) return { chat: { phone: chat.phone, quiet: true, own: true, his }, messages };
    return { chat: { phone: chat.phone, his, quiet: chat.state === 'owner' && now - chat.since < DAY, person: chat.state === 'person' }, messages };
  }
  const data = await body(request), mine = await settings(db);
  if (data.action === 'connect') return data.door === 'kapso' ? connectKapso(db, now, data, 'https://www.cerevik.com/api/whatsapp') : connect(db, now, data);
  if (data.action === 'disconnect') { await db.prepare("DELETE FROM analytics_meta WHERE key IN ('whatsapp:account', 'whatsapp:heard', 'whatsapp:refused', 'whatsapp:verify', 'whatsapp:salt')").run(); await db.prepare('DELETE FROM wa_known').run(); return { ok: true }; }
  if (data.action === 'quiet') {
    const chat = /^[a-f0-9-]{36}$/.test(data.id || '') && await db.prepare('UPDATE wa_chats SET state = ?, since = ?, waiting = 0 WHERE enquiry = ? RETURNING id, user').bind(data.on ? 'owner' : '', now, data.id).first();
    if (chat && mine && careful(mine)) { if (data.on) await leaveAlone(db, now, [chat.id, chat.user], 'you', { mine: true }); else await db.prepare('DELETE FROM wa_known WHERE key IN (SELECT value FROM json_each(?))').bind(JSON.stringify(await scrambled(db, [chat.id, chat.user]))).run(); }
    return chat ? { ok: true } : { error: 'This chat is not here any more.' };
  }
  if (data.action === 'private') {
    // Somebody he knows got through: never again, and what was kept is deleted.
    const chat = /^[a-f0-9-]{36}$/.test(data.id || '') && await db.prepare('SELECT id, user FROM wa_chats WHERE enquiry = ?').bind(data.id).first(); if (!chat) return { error: 'This chat is not here any more.' };
    await crmDrop(db, chat.id, { untouched: true }); await forgetPerson(env, db, now, [chat.id, chat.user]); return { ok: true };
  }
  if (data.action === 'try') {
    // Talks like the real one, and nothing is saved or sent.
    if (await count(db, `wa:try:${today(now)}`, now + DAY, 60) > 60) return { error: 'That was a lot of testing for one day. It goes on tomorrow after 8:00.' };
    const chat = [data.messages].flat().filter(m => m && typeof m.content === 'string').slice(-TURNS); if (chat.at(-1)?.role !== 'user') return { error: 'Please write something first.' };
    const lead = Object.fromEntries(['name', 'need', 'details', 'asked'].map(k => [k, clean(data.lead?.[k], 600)])), lang = LANGUAGE[data.lang] ? data.lang : 'en';
    const said = await think(env, { chat, lead, lang, ai: await limit(db, `chat:everyone:${today(now)}`, LIMITS.everyone, now + DAY) });
    return { ok: true, reply: said.reply, lead: said.lead, lang: said.lang, person: said.person, by: said.by };
  }
  if (!mine) return { error: 'Connect a number first.' };
  if (data.action === 'switch') {
    if (data.on && !WHATSAPP_AGENT) return { error: 'The privacy page needs one new sentence first. Say yes to it in your chat with Claude, then this switch works.' };
    const no = data.on && careful(mine) && await unread(db, now, mine); if (no) return { error: no };
    await save(db, { ...mine, learned: 0, on: data.on === true, broken: data.on ? '' : mine.broken }); return { ok: true };
  }
  if (data.action === 'crm') {
    if (mine.door !== 'kapso') return { error: 'This is for your current number only.' };
    if (data.on) {
      if (member !== CEO) return { error: 'Only the CEO switches this on.' };
      if (!CRM_PHILIPPINES) return { error: 'The privacy page needs one new paragraph first. Say yes to it in your chat with Claude, then this switch works.' };
      const no = await unread(db, now, mine); if (no) return { error: no };
    }
    await save(db, { ...mine, learned: 0, crm: data.on === true }); return { ok: true };
  }
  if (data.action === 'learn') { if (mine.door !== 'kapso') return { ok: true, done: true, known: 0 }; try { return await learn(db, now, mine, data.begin === true); } catch (error) { return { error: `Your contacts could not be read, so it stays off. Kapso said: ${error.message}` }; } }
  if (data.action === 'who') {
    if (mine.door !== 'kapso' || !['new', 'all'].includes(data.who)) return { error: 'Choose only new people or everyone.' };
    await save(db, { ...mine, who: data.who, on: data.who === 'new' && !careful(mine) ? false : mine.on }); return { ok: true }; // Back to 'new': his contacts are read again at the switch.
  }
  if (data.action === 'hours') { if (!['always', 'night'].includes(data.hours)) return { error: 'Choose all day or only at night.' }; await save(db, { ...mine, hours: data.hours }); return { ok: true }; }
  return { error: 'Unknown action.' };
}
