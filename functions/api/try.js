// Short-lived test door for the caption work, on a preview branch only. Closes by itself.
import { watch, write } from '../../server/words.mjs';
export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams, say = v => new Response(typeof v === 'string' ? v : JSON.stringify(v, null, 1), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  if (Date.now() > 1798165167000) return say('closed');
  const d = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(q.get('k') || '')))].map(b => b.toString(16).padStart(2, '0')).join('');
  if (d !== '8565729153832c1c4373cae4457795accb0d7fcba7805270b87e8aaff0a9df27') return new Response('no', { status: 404 });
  const out = await Promise.all((q.get('case') || 'film').split(',').map(async name => {
    const c = await (await env.ASSETS.fetch(new URL('/assets/try/' + name.replace(/[^a-z0-9-]/g, '') + '.json', request.url))).json(), n = Math.min(5, Number(q.get('n')) || 1), lines = ['##### ' + name];
    if (q.get('mute')) c.sound = '';
    await Promise.all(Array.from({ length: n }, async (_, i) => {
      const seen = []; let r;
      try { r = await watch(env.AI, { ...c, log: v => seen.push(v) }); } catch (e) { lines.push('watch failed: ' + String(e.message || e).slice(0, 300)); return; }
      const w = seen.at(-1); let t = '--- ' + (i + 1) + (w?.voice ? '\nVOICE ' + w.voice.slice(0, 300) : '') + '\nREAD ' + JSON.stringify(w?.v?.read) + '\nRAW ' + JSON.stringify([w?.v?.service, w?.v?.purpose, w?.v?.clear]) + '\nBRIEF ' + JSON.stringify(r);
      if (r.brief) for (const lang of (q.get('lang') || 'en').split(',')) { const tries = [], a = await write(env.AI, { brief: r.brief, lang, told: q.get('told') || '', only: q.get('only') || '', log: v => tries.push(v) }).catch(e => ({ failed: String(e.message || e).slice(0, 300) })); t += '\n[' + lang + '] tries ' + tries.length + (a.safe ? ' SAFE TEXT USED' : '') + tries.filter(x => x.bad.length).map(x => '\n  refused: ' + x.bad.join('; ')).join('') + '\n' + (a.idea ? [a.idea.hook, a.idea.body, a.idea.cta, a.idea.tags].filter(Boolean).join('\n\n') : JSON.stringify(a)); }
      lines.push(t);
    }));
    return lines.join('\n');
  }));
  return say(out.join('\n\n'));
}
