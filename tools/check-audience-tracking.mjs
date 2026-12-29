#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { randomUUID } from 'node:crypto';

const code = readFileSync('assets/js/analytics.js', 'utf8');
const flush = async () => { await new Promise(setImmediate); };
const today = new Date().toISOString().slice(0, 10);
function boot({ answer = '', dnt = '0', gpc = false, href = 'https://www.cerevik.com/' } = {}) {
  const sent = [], timers = [], listeners = new Map(), docListeners = new Map(), storage = new Map();
  const add = (map, type, fn) => map.set(type, [...(map.get(type) || []), fn]);
  const fire = (map, type, event) => (map.get(type) || []).forEach(fn => fn(event));
  const document = { hidden: false, referrer: '', cookie: '', documentElement: { dataset: { root: '' }, scrollHeight: 1000 }, querySelectorAll: () => [], addEventListener: (type, fn) => add(docListeners, type, fn) };
  const context = { location: { hostname: 'www.cerevik.com', pathname: new URL(href).pathname, href }, navigator: { doNotTrack: dnt, globalPrivacyControl: gpc }, document, window: {}, crypto: { randomUUID }, URL, Blob, Date, scrollY: 0, innerHeight: 800,
    localStorage: { getItem: () => answer ? `${answer} ${today}` : '' }, sessionStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) },
    fetch: (url, options) => new Promise((resolve, reject) => sent.push({ url, payload: JSON.parse(options.body), resolve, reject })),
    setTimeout: fn => timers.push(fn), setInterval: () => {}, addEventListener: (type, fn) => add(listeners, type, fn) };
  runInNewContext(code, context);
  return { sent, timers, touch: () => fire(listeners, 'pointerdown', { isTrusted: true }), say: detail => fire(docListeners, 'cerevik:cookies', { detail }), corner: detail => fire(docListeners, 'cerevik:corner', { detail }), hide: () => { document.hidden = true; fire(docListeners, 'visibilitychange', {}); } };
}
const successful = (call, session) => call.resolve({ ok: true, status: 200, json: async () => ({ ok: true, ...(session ? { session } : {}) }) });
const early = boot();
assert.equal(early.sent.length, 1); assert.equal(early.sent[0].payload.event, 'page_view');
early.touch(); assert.equal(early.sent.length, 1, 'Do not send a check-in before the opening record exists');
const session = randomUUID(); successful(early.sent[0], session); await flush();
assert.equal(early.sent.length, 2); assert.equal(early.sent[1].payload.event, 'page_ping'); assert.equal(early.sent[1].payload.human, 1); assert.equal(early.sent[1].payload.session, session); assert.equal(early.sent[1].payload.id, early.sent[0].payload.id);
const later = boot(); successful(later.sent[0], randomUUID()); await flush(); assert.equal(later.sent.length, 1, 'No interaction: still no human check-in'); later.touch(); assert.equal(later.sent.length, 2);
const retry = boot({ answer: 'yes' }); retry.sent[0].resolve({ status: 503, ok: false }); await flush(); assert.equal(retry.timers.length, 1); retry.timers.shift()(); assert.equal(retry.sent[1].payload.id, retry.sent[0].payload.id); assert.equal(retry.sent[1].payload.event, 'page_view'); retry.sent[1].reject(new Error('offline')); await flush(); assert.equal(retry.timers.length, 0, 'At most one retry');
const declined = boot(); declined.sent[0].reject(new Error('offline')); await flush(); declined.say('no'); declined.timers.shift()(); assert.equal(declined.sent.length, 1, 'Never retry a declined visit');
const changed = boot(); changed.touch(); changed.say('no'); successful(changed.sent[0], randomUUID()); await flush(); assert.equal(changed.sent.length, 1, 'Do not send a queued interaction after withdrawal');
for (const opts of [{ answer: 'no' }, { dnt: '1' }, { gpc: true }]) { const b = boot(opts); b.touch(); b.corner('assistant'); assert.equal(b.sent.length, 0); }
// Opening the AI agent or the WhatsApp window is one event each. The search opens in the same place and is not counted.
const corner = boot({ answer: 'yes' }); successful(corner.sent[0]); await flush(); const before = corner.sent.length; for (const window of ['assistant', 'search', 'whatsapp']) corner.corner(window);
assert.deepEqual(corner.sent.slice(before).filter(c => c.payload.event === 'widget_open').map(c => c.payload.target), ['assistant', 'whatsapp']); corner.say('no'); const after = corner.sent.length; corner.corner('assistant'); assert.equal(corner.sent.length, after, 'Nothing is counted after a no');
const campaign = 'https://www.cerevik.com/ar/platform-development?utm_source=linkedin&utm_medium=organic_social&utm_campaign=platform-development&utm_content=ar&email=ignore@example.com';
const tagged = boot({href:campaign}); assert.equal(tagged.sent[0].payload.target,'campaign:linkedin'); assert(!JSON.stringify(tagged.sent[0].payload).includes('ignore@example.com'));
for(const href of [campaign.replace('linkedin','someone@example.com'),campaign.replace('organic_social','cpc'),campaign.replace('utm_content=ar','utm_content=en'),campaign.replace('utm_campaign=platform-development','utm_campaign=other'),campaign.replace('/ar/platform-development','/ar/contact')]) assert.equal(boot({href}).sent[0].payload.target,'');
assert.equal(boot({href:campaign,answer:'no'}).sent.length,0);
console.log('PASS: early real interactions, session reconciliation, no synthetic humans, one idempotent retry, chat windows, campaign tags and opt-outs.');
