/* One address for every page. Pictures, styles and scripts pass by without this step (see _routes.json).
   cerevik.com and the Cloudflare address send visitors and search engines to www.cerevik.com,
   and the workshop files of the repository are not part of the website. */
import { reachPublic, filmLinks } from '../server/reach-public.mjs';
import { handleAnalytics } from '../server/analytics.mjs';
import { isGoogle, noteGoogle } from '../server/crawlers.mjs';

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
/* The AI agent of the panel listens to a spoken question, so the panel alone may ask for the microphone. The browser still asks the person. */
const PANEL = /^\/admin(?:\.html)?\/?$/, LISTENS = SAFETY['Permissions-Policy'].replace('microphone=()', 'microphone=(self)');
/* The panel alone may play a video in Instagram's own player (Social media, Your Instagram), and it shows the small pictures of YouTube videos beside the Team pages. */
const PICTURES = SAFETY['Content-Security-Policy'].replace("img-src 'self' ", "img-src 'self' https://i.ytimg.com "), SHOWS = PICTURES.replace('frame-src ', 'frame-src https://www.instagram.com ');
/* The page Trends of the team shows the small pictures of YouTube videos too, and nothing else of this. */
const TRENDS = /^\/trends(?:\.html)?\/?$/;
const ownRules = path => PANEL.test(path) ? { 'Permissions-Policy': LISTENS, 'Content-Security-Policy': SHOWS } : TRENDS.test(path) ? { 'Content-Security-Policy': PICTURES } : null;
function guard(response, own = null) {
  const missing = Object.keys(SAFETY).filter(name => !response.headers.has(name));
  if (!missing.length && !own) return response;
  const out = new Response(response.body, response);
  for (const name of missing) out.headers.set(name, SAFETY[name]);
  for (const [name, value] of Object.entries(own || {})) out.headers.set(name, value);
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
  // A Pages branch may inherit the project's D1/R2 bindings. Never use them for a Cyber preview.
  const preview = url.hostname.endsWith('.cerevik.pages.dev') || /(^|\.)cerevik-cyber-preview\.pages\.dev$/.test(url.hostname);
  if (preview && /^\/(?:api|media)(?:\/|$)/i.test(plain(url.pathname))) {
    const binding = context.env.CYBER_PREVIEW_DB;
    if (!binding || !/^\/api\/admin\/(?:lock|door|login|session|summary|enquiries|live|day|logout|cyber|reach)$/.test(url.pathname)) {
      return guard(Response.json({ error: binding ? 'Unavailable in preview.' : 'Isolated preview database required.' },
        { status: binding ? 404 : 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }));
    }
    const env = { ANALYTICS_DB: binding, REACH_PREVIEW: true, FILM_BUCKET: context.env.REACH_PREVIEW_BUCKET, CYBER_CF_ZONE_ID: context.env.CYBER_PREVIEW_CF_ZONE_ID,
      CYBER_CF_READ_TOKEN: context.env.CYBER_PREVIEW_CF_READ_TOKEN };
    return guard(await handleAnalytics({ request, env, waitUntil: promise => context.waitUntil(promise) }));
  }
  const reachEnv = preview ? { ANALYTICS_DB: context.env.CYBER_PREVIEW_DB, FILM_BUCKET: context.env.REACH_PREVIEW_BUCKET } : context.env;
  const watch = await reachPublic(request, reachEnv);
  if (watch) return guard(watch, preview ? { 'X-Robots-Tag': 'noindex' } : null);
  let page = guard(await context.next(), ownRules(url.pathname));
  if (page.ok && request.method === 'GET' && /^\/(ar\/)?films\/?$/.test(url.pathname) && reachEnv.ANALYTICS_DB)
    page = await filmLinks(page, reachEnv.ANALYTICS_DB, url.pathname.startsWith('/ar/'));
  // Google on a landing page: the panel shows when it was there. Whatever goes wrong here, the page itself is already on its way.
  if (!preview && context.env.ANALYTICS_DB && page.status < 400 && isGoogle(request, url.pathname)) context.waitUntil(noteGoogle(context.env.ANALYTICS_DB, url.pathname, Date.now()).catch(() => {}));
  return page;
}
