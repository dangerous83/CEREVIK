// Short-lived test door for the caption work, on a preview branch only. Closes by itself.
import { watch, write } from '../../server/words.mjs';
export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams, say = v => new Response(typeof v === 'string' ? v : JSON.stringify(v, null, 1), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  if (Date.now() > 1798165167000) return say('closed');
  const d = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(q.get('k') || '')))].map(b => b.toString(16).padStart(2, '0')).join('');
  if (d !== '8565729153832c1c4373cae4457795accb0d7fcba7805270b87e8aaff0a9df27') return new Response('no', { status: 404 });
  const alt = q.get('m'), used = [], AI = { run: async (m, i) => { if (alt && typeof i.messages?.[1]?.content === 'string') { m = alt; i = { messages: i.messages, max_completion_tokens: 1600, temperature: i.temperature, ...(alt.includes('oss') ? { reasoning_effort: 'low' } : {}), ...(alt.includes('glm') ? { chat_template_kwargs: { enable_thinking: false } } : {}) }; } const r = await env.AI.run(m, i); if (r?.usage) used.push(m.split('/').pop() + ' ' + r.usage.prompt_tokens + '/' + r.usage.completion_tokens); return r; } };
  const BRIEFS = { film: { offer: 'film', about: "Promo for CEREVIK's AI film service for brand managers and marketing directors", says: 'One idea. Intelligence connects it. This is AI film directed by people. Cinematic. Realistic. Unforgettable. Intelligent brand experiences.', message: 'CEREVIK combines artificial intelligence with human direction to create realistic and cinematic brand stories.', audience: 'Brand managers and marketing directors', gain: 'Cinematic AI films that tell the story of the brand.' }, sharper: { offer: 'studio', about: "Promo for CEREVIK's creative studio for business owners and brand managers", says: "Your brand doesn't need more noise. It needs a sharper idea. CEREVIK turns intelligent thinking into brand experiences people remember. Brand thinking. Creative design. Intelligent production. Human judgment, amplified by intelligence. Ideas with intention. Experiences with impact.", message: 'Brands need a sharper idea, not more noise.', audience: 'business owners and brand managers', gain: 'Brand experiences people remember.' } };
  if (q.get('b')) { const langs = (q.get('lang') || 'en').split(','), n = Math.min(4, Number(q.get('n')) || 1), res = await Promise.all(q.get('b').split(',').flatMap(b => langs.flatMap(lang => Array.from({ length: n }, async () => { const t = [], a = await write(AI, { brief: BRIEFS[b], told: q.get('told') || '', only: q.get('only') || '', lang, log: v => t.push(v) }).catch(e => ({ failed: String(e.message || e).slice(0, 300) })); return '### ' + b + ' ' + lang + (a.safe ? ' SAFE' : '') + t.filter(x => x.bad.length).map(x => ' <refused: ' + x.bad.join('; ') + '>').join('') + '\n' + (a.idea ? Object.values(a.idea).join('\n') : JSON.stringify(a)); })))); return say(res.join('\n\n') + '\n\n' + used.join(', ')); }
  const out = await Promise.all((q.get('case') || 'film').split(',').map(async name => {
    const c = await (await env.ASSETS.fetch(new URL('/assets/try/' + name.replace(/[^a-z0-9-]/g, '') + '.json', request.url))).json(), n = Math.min(5, Number(q.get('n')) || 1), lines = ['##### ' + name];
    if (q.get('mute')) c.sound = '';
    await Promise.all(Array.from({ length: n }, async (_, i) => {
      const seen = []; let r;
      try { r = await watch(AI, { ...c, log: v => seen.push(v) }); } catch (e) { lines.push('watch failed: ' + String(e.message || e).slice(0, 300)); return; }
      const w = seen.at(-1); let t = '--- ' + (i + 1) + (w?.voice ? '\nVOICE ' + w.voice.slice(0, 300) : '') + '\nREAD ' + JSON.stringify(w?.v?.read) + '\nRAW ' + JSON.stringify([w?.v?.service, w?.v?.purpose, w?.v?.clear]) + '\nBRIEF ' + JSON.stringify(r);
      if (r.brief) for (const lang of (q.get('lang') || 'en').split(',')) { const tries = [], a = await write(AI, { brief: r.brief, lang, told: q.get('told') || '', only: q.get('only') || '', log: v => tries.push(v) }).catch(e => ({ failed: String(e.message || e).slice(0, 300) })); t += '\n[' + lang + '] tries ' + tries.length + (a.safe ? ' SAFE TEXT USED' : '') + tries.filter(x => x.bad.length).map(x => '\n  refused: ' + x.bad.join('; ')).join('') + '\n' + (a.idea ? [a.idea.hook, a.idea.body, a.idea.cta, a.idea.tags].filter(Boolean).join('\n\n') : JSON.stringify(a)); }
      lines.push(t);
    }));
    return lines.join('\n');
  }));
  return say(out.join('\n\n') + '\n' + used.join(', '));
}
