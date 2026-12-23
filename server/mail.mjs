// Every email the website sends goes to the studio. The recipient is fixed here; a visitor can never choose it.
export const STUDIO = 'info@cerevik.com';
/* FormSubmit sends nothing until the owner presses ACTIVATE FORM in its email, once for each pair of address and website.
   That was done for this pair in December 2026. Change neither of the two, here or in main.js, or every email stops until the
   button is pressed again. */
export const FORMSUBMIT = 'https://formsubmit.co/ajax/7d4ed1d15b323d91cdf65005d1ab49a0';
const WEBSITE = 'https://www.cerevik.com/';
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
  return { status: state, detail: state === 'activation-required' ? `FormSubmit waits for one click. Open its email in ${STUDIO} and press ACTIVATE FORM, then press Retry email here.` : status === 429 ? 'FormSubmit answered 429: too many emails from this address.' : `FormSubmit answered ${status || 'nothing'}.` };
}

const oneLine = subject => subject.replace(/[\r\n]+/g, ' ').slice(0, 140);
export const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** One email as FormSubmit wants it. It turns the fields into a table with one row for each. */
export const formSubmitBody = ({ subject, fields, replyTo = '' }) => ({ ...fields, ...(replyTo ? { _replyto: replyTo } : {}), _subject: oneLine(subject), _template: 'table', _url: WEBSITE });
/** The same table for Resend, so an enquiry looks the same whichever service brings it. */
function table(fields) {
  const cell = 'padding:11px 14px;border:1px solid #CFE3DB;text-align:left;vertical-align:top;font-size:15px;line-height:1.5';
  const rows = Object.entries(fields).map(([k, v]) => `<tr><th scope="row" style="${cell};width:130px;color:#05916F">${esc(k)}</th><td dir="auto" style="${cell};color:#01140E;white-space:pre-wrap;word-break:break-word">${esc(v)}</td></tr>`);
  return `<div style="font-family:'Open Sans',Arial,sans-serif"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:760px;border-collapse:collapse;background:#FFFFFF">${rows.join('')}</table></div>`;
}

/* Resend sends from cerevik.com only after that domain is verified there. Until then its own address works, but only to the
   inbox the Resend account was opened with. That is why the account has to belong to info@cerevik.com. */
async function sendWithResend(key, from, { id, subject, fields, html, replyTo }) {
  const text = Object.entries(fields).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n\n');
  let status = 0, message = '';
  for (const [spare, sender] of [from || 'CEREVIK website <forms@cerevik.com>', 'CEREVIK website <onboarding@resend.dev>'].entries()) {
    const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `cerevik/${spare ? 'spare/' : ''}${id}`.slice(0, 250) },
      body: JSON.stringify({ from: sender, to: [STUDIO], ...(replyTo ? { reply_to: replyTo } : {}), subject: oneLine(subject), text, html: html || table(fields) }), signal: AbortSignal.timeout(20000) });
    const result = await response.json().catch(() => ({}));
    if (response.ok && result.id) return { status: 'accepted', detail: 'Resend accepted the email.' };
    status = response.status; message = String(result.message || 'not accepted');
    if (!/not verified/i.test(message)) break;
  }
  return { status: 'deferred', detail: /only send testing emails/i.test(message) ? `This Resend account belongs to another email address. Open a free account with ${STUDIO} and use the key from there.` : `Resend answered ${status}: ${message.slice(0, 200)}` };
}

/** Sends one email. Returns { status: 'accepted' | 'deferred' | 'activation-required', detail }. */
export async function sendMail(env, db, mail) {
  const key = await mailKey(env, db);
  try {
    if (key) return await sendWithResend(key, env.EMAIL_FROM, mail);
    const response = await fetch(FORMSUBMIT, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://www.cerevik.com', Referer: WEBSITE },
      body: new URLSearchParams(formSubmitBody(mail)).toString(), signal: AbortSignal.timeout(20000) });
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
