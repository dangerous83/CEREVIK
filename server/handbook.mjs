/* The sales handbook for the team, behind the login of the panel. The build writes the texts (src/handbook.mjs), tools/handbook-pdf.mjs the
   PDFs. Both lie in server/handbook, an address no visitor reaches (functions/_middleware.js answers it with "not found"). Only the two
   functions here hand them out, and server/analytics.mjs calls them for somebody who is signed in. */
const SAFE = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow' };
const missing = () => new Response(JSON.stringify({ error: 'This part of the handbook is not here.' }), { status: 404, headers: { ...SAFE, 'Content-Type': 'application/json; charset=utf-8' } });

/** /api/admin/handbook?lang=en|tl: all texts in one language. */
export async function handbookText(env, url) {
  const page = await env.ASSETS.fetch(new URL(`/server/handbook/${url.searchParams.get('lang') === 'tl' ? 'tl' : 'en'}.json`, url));
  return page.ok ? new Response(page.body, { headers: { ...SAFE, 'Content-Type': 'application/json; charset=utf-8' } }) : missing();
}

/** /api/admin/handbook/file?name=cerevik-guide-en.pdf: one PDF. Only a plain file name gets through, never a path. */
export async function handbookFile(env, url) {
  const name = url.searchParams.get('name') || ''; if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/.test(name) || name.length > 80) return missing();
  const file = await env.ASSETS.fetch(new URL(`/server/handbook/pdf/${name}`, url)); if (!file.ok) return missing();
  return new Response(file.body, { headers: { ...SAFE, 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${name}"` } });
}
