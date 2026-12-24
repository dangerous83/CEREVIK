// Short-lived test door for the caption work, on a preview branch only. Closes by itself.
const OPEN = ['@cf/google/gemma-4-26b-a4b-it', '@cf/openai/whisper-large-v3-turbo', '@cf/openai/gpt-oss-120b', '@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/zai-org/glm-4.7-flash'];
export async function onRequestPost({ request, env }) {
  if (Date.now() > 1798161282000) return new Response('closed', { status: 410 });
  const d = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(request.headers.get('X-Try') || '')))].map(b => b.toString(16).padStart(2, '0')).join('');
  if (d !== '8565729153832c1c4373cae4457795accb0d7fcba7805270b87e8aaff0a9df27') return new Response('no', { status: 404 });
  const { model, input } = await request.json(); if (!OPEN.includes(model)) return new Response('no', { status: 400 });
  try { return Response.json(await env.AI.run(model, input)); } catch (e) { return Response.json({ failed: String(e.message || e).slice(0, 300) }, { status: 502 }); }
}
