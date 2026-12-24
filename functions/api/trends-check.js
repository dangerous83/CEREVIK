// Test copy only: asks the sources and shows which public headlines came back. Not part of the website.
import { trendsDue } from '../../server/trends.mjs';
import { initialise } from '../../server/analytics.mjs';
export async function onRequestGet({ request, env }) {
  if (new URL(request.url).hostname.endsWith('cerevik.com')) return new Response('', { status: 404 });
  const db = env.ANALYTICS_DB; await initialise(db); const t = Date.now(); if (new URL(request.url).search === '?again' && t < Date.parse('2026-12-24T16:30:00Z')) await db.batch([db.prepare('DELETE FROM trend_news'), db.prepare('UPDATE trend_sources SET next = 0')]); let error = ''; try { await trendsDue(db, t); } catch (e) { error = e.message; }
  return Response.json({ ms: Date.now() - t, error, now: t, sources: (await db.prepare('SELECT * FROM trend_sources').all()).results, news: (await db.prepare('SELECT url, title, source, topic, published FROM trend_news ORDER BY published DESC LIMIT 150').all()).results }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
