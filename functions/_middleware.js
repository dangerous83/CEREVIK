/* One address for every page. Pictures, styles and scripts pass by without this step (see _routes.json).
   cerevik.com and the Cloudflare address send visitors and search engines to www.cerevik.com,
   and the workshop files of the repository are not part of the website. */
const HOME = 'www.cerevik.com';
const ALIAS = new Set(['cerevik.com', 'cerevik.pages.dev']);
const WORKSHOP = /^\/(?:src|tools|server|docs|functions|node_modules|\.(?!well-known(?:\/|$))[^/]+)(?:\/|$)|^\/(?:readme\.md|wrangler\.jsonc|_routes\.json|package(?:-lock)?\.json)$/i;

export async function onRequest(context) {
  const { request } = context, url = new URL(request.url);
  if (ALIAS.has(url.hostname)) {
    // The clean address at once, so nobody is sent on twice.
    const path = url.pathname.replace(/\/index(?:\.html)?$/, '/').replace(/\.html$/, '');
    const safe = request.method === 'GET' || request.method === 'HEAD';
    return new Response(null, { status: safe ? 301 : 308, headers: { Location: `https://${HOME}${path}${url.search}`, 'Cache-Control': 'public, max-age=3600' } });
  }
  if (WORKSHOP.test(url.pathname)) {
    const page = await context.env.ASSETS.fetch(new URL('/this-page-is-not-here', url));
    return new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers: page.headers });
  }
  return context.next();
}
