/* One address for every page. Pictures, styles and scripts pass by without this step (see _routes.json).
   cerevik.com and the Cloudflare address send visitors and search engines to www.cerevik.com,
   and the workshop files of the repository are not part of the website. */
const HOME = 'www.cerevik.com';
const ALIAS = new Set(['cerevik.com', 'cerevik.pages.dev']);
const WORKSHOP = /^\/(?:src|tools|server|docs|functions|node_modules|\.(?!well-known(?:\/|$))[^/]+)(?:\/|$)|^\/(?:readme\.md|wrangler\.jsonc|_routes\.json|package(?:-lock)?\.json)$/i;

/* The same safety headers as _headers. Cloudflare may leave _headers off answers that pass through this step,
   so any that are missing are added here. Keep the two lists the same. */
const SAFETY = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com; media-src 'self' blob: https://www.alvinjampazar.com; connect-src 'self' https://cloudflareinsights.com https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com https://formspree.io https://api.web3forms.com https://formsubmit.co; frame-src https://www.googletagmanager.com https://www.youtube-nocookie.com https://player.vimeo.com https://drive.google.com; form-action 'self' mailto: https://formspree.io https://api.web3forms.com https://formsubmit.co; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; upgrade-insecure-requests"
};
/* "no-transform" keeps Cloudflare from adding its own old statistics script to the pages. Our own numbers and Google's do not need it. */
function guard(response) {
  const missing = Object.keys(SAFETY).filter(name => !response.headers.has(name)), cache = response.headers.get('Cache-Control') || '', page = /^text\/html/.test(response.headers.get('Content-Type') || '') && !/no-transform/.test(cache);
  if (!missing.length && !page) return response;
  const out = new Response(response.body, response);
  for (const name of missing) out.headers.set(name, SAFETY[name]);
  if (page) out.headers.set('Cache-Control', cache ? `${cache}, no-transform` : 'public, max-age=0, must-revalidate, no-transform');
  return out;
}
/* Tricks such as %73rc or //src must not reach the workshop files either. */
function plain(pathname) {
  let path = pathname;
  for (let i = 0; i < 3; i++) { try { const next = decodeURIComponent(path); if (next === path) break; path = next; } catch { break; } }
  return path.replace(/\\/g, '/').replace(/\/{2,}/g, '/');
}

export async function onRequest(context) {
  const { request } = context, url = new URL(request.url);
  if (ALIAS.has(url.hostname)) {
    // The clean address at once, so nobody is sent on twice.
    const path = url.pathname.replace(/\/index(?:\.html)?$/, '/').replace(/\.html$/, '');
    const safe = request.method === 'GET' || request.method === 'HEAD';
    return new Response(null, { status: safe ? 301 : 308, headers: { Location: `https://${HOME}${path}${url.search}`, 'Cache-Control': 'public, max-age=3600' } });
  }
  if (WORKSHOP.test(url.pathname) || WORKSHOP.test(plain(url.pathname))) {
    const page = await context.env.ASSETS.fetch(new URL('/this-page-is-not-here', url));
    return guard(new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers: page.headers }));
  }
  return guard(await context.next());
}
