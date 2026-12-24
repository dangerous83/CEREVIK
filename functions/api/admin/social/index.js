// Preview only: the real AI steps behind a stand-in database. Closes by itself.
import { handleSocial, captionOf } from '../../../../server/social.mjs';
const db = { prepare: () => ({ bind() { return this; }, first: async () => ({ count: 1 }), run: async () => ({}), all: async () => ({ results: [] }) }) };
export async function onRequest({ request, env }) {
  if (Date.now() > 1798165733000) return new Response('closed', { status: 410 });
  const url = new URL(request.url), key = url.searchParams.get('k') || /try=([a-f0-9]+)/.exec(request.headers.get('Cookie') || '')?.[1] || '', d = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].map(b => b.toString(16).padStart(2, '0')).join('');
  if (d !== '8565729153832c1c4373cae4457795accb0d7fcba7805270b87e8aaff0a9df27') return new Response('no', { status: 404 });
  if (url.searchParams.has('k')) return new Response(null, { status: 302, headers: { Location: '/planner-test', 'Set-Cookie': 'try=' + key + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=14400' } });
  const now = Date.now();
  if (request.method === 'GET') return Response.json({ now, account: { broken: '', owner: 'test', channels: [{ id: 'c1', service: 'instagram', name: 'cerevik.art' }, { id: 'c2', service: 'facebook', name: 'cerevik' }] }, ai: true, left: 30, posts: [{ id: 'old1', created: now, due: 0, state: 'draft', hook: '', body: '', cta: '', tags: '', media: [], thumb: '', ai: false, contact: false, error: '', link: '', published: 0, shape: '', to: [] }] });
  const copy = await request.clone().json(); if (copy.action === 'save') return Response.json({ error: 'WOULD SEND: ' + captionOf({ ...copy }) });
  const t = Date.now(), r = await handleSocial({ request, env, waitUntil() {} }, db, now, '/api/admin/social'); return Response.json({ ...r, ms: Date.now() - t, sent: JSON.stringify(copy).length, shots: copy.pictures?.length, sound: copy.sound?.length }, { status: r.error ? 400 : 200 });
}
