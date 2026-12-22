// Every email the website sends goes to the studio. The recipient is fixed here; a visitor can never choose it.
export const STUDIO = 'info@cerevik.com';
const FORMSUBMIT = 'https://formsubmit.co/ajax/7d4ed1d15b323d91cdf65005d1ab49a0';
const encoder = new TextEncoder();

export const meta = async (db, key) => (await db.prepare('SELECT value FROM analytics_meta WHERE key = ?').bind(key).first())?.value || '';
export const setMeta = (db, key, value) => db.prepare('INSERT INTO analytics_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value).run();
/** The key of the mail service (Resend): a hosting secret, or the one the owner saved in the panel. */
export const mailKey = async (env, db) => env.RESEND_API_KEY || await meta(db, 'mail:key').catch(() => '');

const refused = message => /activat/i.test(message || '') ? 'activation-required' : 'deferred';
/** What FormSubmit answered, in one word and one sentence. The visitor's browser reports with the same words. */
export function formSubmitResult(status, result) {
  if (status >= 200 && status < 300 && String(result.success) === 'true' && !/activat|check your email/i.test(result.message || '')) return { status: 'accepted', detail: 'FormSubmit accepted the email.' };
  const state = refused(result.message);
  return { status: state, detail: state === 'activation-required' ? 'FormSubmit asks for one activation click: see the email from FormSubmit in info@cerevik.com.' : status === 429 ? 'FormSubmit answered 429: too many emails from this address.' : `FormSubmit answered ${status || 'nothing'}.` };
}

/** Sends one email. Returns { status: 'accepted' | 'deferred' | 'activation-required', detail }. */
export async function sendMail(env, db, { id, subject, fields, html = '', replyTo = '' }) {
  const line = subject.replace(/[\r\n]+/g, ' ').slice(0, 140), text = Object.entries(fields).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n\n'), key = await mailKey(env, db);
  try {
    if (key) {
      const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `cerevik/${id}`.slice(0, 250) },
        body: JSON.stringify({ from: env.EMAIL_FROM || 'CEREVIK website <forms@cerevik.com>', to: [STUDIO], ...(replyTo ? { reply_to: replyTo } : {}), subject: line, text, ...(html ? { html } : {}) }), signal: AbortSignal.timeout(20000) });
      const result = await response.json().catch(() => ({}));
      return response.ok && result.id ? { status: 'accepted', detail: 'Resend accepted the email.' } : { status: 'deferred', detail: `Resend answered ${response.status}: ${String(result.message || 'not accepted').slice(0, 200)}` };
    }
    const response = await fetch(FORMSUBMIT, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://www.cerevik.com', Referer: 'https://www.cerevik.com/' },
      body: new URLSearchParams({ ...fields, ...(replyTo ? { _replyto: replyTo } : {}), _subject: line, _template: 'table', _url: 'https://www.cerevik.com/' }).toString(), signal: AbortSignal.timeout(20000) });
    return formSubmitResult(response.status, await response.json().catch(() => ({})));
  } catch { return { status: 'deferred', detail: 'The mail service timed out or could not be reached.' }; }
}

/** A small proof that a browser really sent this enquiry, so nobody can report about somebody else's. */
export async function ticketFor(db, id) {
  let key = await meta(db, 'relay:key');
  if (!key) {
    await db.prepare("INSERT OR IGNORE INTO analytics_meta (key, value) VALUES ('relay:key', ?)").bind([...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('')).run();
    key = await meta(db, 'relay:key');
  }
  const signed = await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), encoder.encode(id));
  return [...new Uint8Array(signed)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
}
