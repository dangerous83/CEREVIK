import { AR } from './locales/ar.mjs';
import { SITE } from './site.mjs';
const normalize = s => s.replace(/\s+/g, ' ').trim();
const decode = s => s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const translations = AR;
export function translate(value) {
  const text = normalize(decode(String(value)));
  if (Object.hasOwn(AR, text)) return AR[text];
  const patterns = [
    [/^(\d+) pages$/, '$1 صفحة'], [/^Client logo (\d+)$/, 'شعار عميل $1'], [/^(\d+) more$/, '$1 روابط إضافية'], [/^(\d+) images$/, '$1 صورة'], [/^(\d+) photographs$/, '$1 صورة'],
    [/^Explore (\d+) images$/, 'استكشف $1 صورة'], [/^\((\d+) more images\)$/, '($1 صورة إضافية)'],
    [/^Everything included in our .+ service, scoped to your goals\.$/, 'خدمات ومخرجات نحدد نطاقها بما يناسب أهداف مشروعك.'],
    [/^Ready for (.+)\?$/, 'هل أنت مستعد لبدء مشروعك؟'], [/^(.+), answered\.$/, 'إجابات عن أسئلتك.'],
    [/^Explore (CEREVIK .+|AI Creative Lab|Brand Hub|Campaign Intelligence)$/, 'استكشف $1'],
    [/^Get access to (.+)\.$/, 'اطلب الدخول إلى $1.'], [/^Option (\d+)$/, 'خيار $1'], [/^Step (\d) of 4$/, 'الخطوة $1 من 4'], [/^(\d+) designs to explore$/, '$1 تصميماً للاستكشاف'],
    [/^Homepage of the (.+) website$/, 'الصفحة الرئيسية لموقع $1'], [/^Visit (.+) \(opens in a new tab\)$/, 'زيارة $1 (يفتح في تبويب جديد)'],
    [/^Watch (.+)$/, 'شاهد $1'], [/^(.+) — video cover$/, '$1 — غلاف الفيديو'], [/^(.+) — scene from the film$/, '$1 — مشهد من الفيلم'], [/^View the (.+) brand identity guidelines$/, 'عرض دليل الهوية: $1'], [/^Unlock (.+)$/, 'افتح عرض $1']
  ];
  for (const [pattern, replacement] of patterns) if (pattern.test(text)) return text.replace(pattern, replacement);
  if (text.includes(' · ')) { const parts=text.split(' · '); const values=parts.map(x=>AR[x]||x); if(values.some((x,i)=>x!==parts[i])) return values.join(' · '); }
  if (text.includes(' · WL-')) { const [name,code]=text.split(' · '); if (AR[name]) return `${AR[name]} · ${code}`; }
  return String(value);
}
let paths = new Set();
export const setLocalizedPaths = values => { paths = new Set(values); };
export const hasArabic = page => paths.has(page.sourcePath || page.path);
export const pageURL = (path, lang = 'en') => `${SITE.url}/${lang === 'ar' ? 'ar/' : ''}${path === 'index.html' ? '' : path.replace(/\.html$/, '')}`;
export function localizeHTML(html, page) {
  if (page.lang !== 'ar') return html;
  // Preserve scripts/styles/SVG byte-for-byte. Translate copy and selected human-facing attributes only.
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<svg\b[^>]*>[\s\S]*?<\/svg>|<!--[\s\S]*?-->|<[^>]+>|[^<]+/gi, token => {
    if (/^<(script|style|svg)\b|^<!--/i.test(token)) return token;
    if (token[0] !== '<') {
      const result = translate(token);
      return result === token ? token : token.replace(/\S[\s\S]*\S|\S/, escape(result));
    }
    let tag = token.replace(/\b(aria-label|title|placeholder|alt|data-label|data-line|data-typer|data-photo-set-title)="([^"]*)"/g, (match, attr, text) => {
      const translated = translate(text);
      return translated === text ? match : `${attr}="${escape(translated)}"`;
    });
    if (!/data-language-switch/.test(tag)) tag = tag.replace(/\bhref="([^"]*)"/, (match, href) => {
      if (!href || /^(#|mailto:|tel:|https?:|\/\/)/.test(href)) return match;
      const url = new URL(decode(href), `${SITE.url}/${page.path}`);
      const target = url.pathname.replace(/^\//, '');
      if (!paths.has(target)) return match;
      const root = '../'.repeat(page.path.split('/').length - 1);
      return `href="${root}ar/${target}${escape(url.search)}${url.hash}"`;
    });
    return tag;
  });
}
