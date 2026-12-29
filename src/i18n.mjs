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
    [/^(\d+) pages$/, '$1 صفحة'], [/^2 films$/, 'فيلمان'], [/^(\d+) films$/, '$1 أفلام'], [/^Client logo (\d+)$/, 'شعار عميل $1'], [/^(\d+) more$/, '$1 روابط إضافية'], [/^(\d+) images$/, '$1 صورة'], [/^(\d+) photographs$/, '$1 صورة'], [/^(\d+) posts$/, '$1 منشوراً'], [/^Open post (\d+): (.+)$/, 'افتح المنشور $1: $2'], [/^Open (.+) \(opens in a new tab\)$/, 'افتح $1 (في تبويب جديد)'], [/^(.+) interactive screen$/, 'شاشة $1 التفاعلية'],
    [/^Explore (\d+) images$/, 'استكشف $1 صورة'], [/^\((\d+) more images\)$/, '($1 صورة إضافية)'],
    [/^Everything included in our .+ service, scoped to your goals\.$/, 'خدمات ومخرجات نحدد نطاقها بما يناسب أهداف مشروعك.'],
    [/^Ready for (.+)\?$/, 'هل أنت مستعد لبدء مشروعك؟'], [/^(.+), answered\.$/, 'إجابات عن أسئلتك.'],
    [/^Explore (CEREVIK .+|AI Creative Lab|Brand Hub|Campaign Intelligence)$/, 'استكشف $1'],
    [/^Get access to (.+)\.$/, 'اطلب الدخول إلى $1.'], [/^Option (\d+)$/, 'خيار $1'], [/^Step (\d) of 4$/, 'الخطوة $1 من 4'], [/^(\d+) designs to explore$/, '$1 تصميماً للاستكشاف'],
    [/^Homepage of the (.+) website$/, 'الصفحة الرئيسية لموقع $1'], [/^Visit (.+) \(opens in a new tab\)$/, 'زيارة $1 (يفتح في تبويب جديد)'],
    [/^The CEREVIK symbol, made of (\d+) pictures from our real work$/, 'رمز CEREVIK مؤلّف من $1 صورة من أعمالنا الحقيقية'], [/^Watch (.+)$/, 'شاهد $1'], [/^(.+) — video cover$/, '$1 — غلاف الفيديو'], [/^(.+) — scene from the film$/, '$1 — مشهد من الفيلم'], [/^View the (.+) brand identity guidelines$/, 'عرض دليل الهوية: $1'], [/^Unlock (.+)$/, 'افتح عرض $1']
  ];
  // The Work page: "Play Koll, Website, Regulatory advisory, UAE", "Koll: Website", "Show 26 more".
  const KIND = 'AI film|AI short film|Website|Brand book|Logo & identity|Logo & 3D brand film|Interactive screen|Photography|Arabic Menu|Social media proposal|Social media post|Brand', word = x => AR[x] || (/^\d+ (photographs|posts)$/.test(x) ? x.replace(/^(\d+) photographs$/, '$1 صورة').replace(/^(\d+) posts$/, '$1 منشوراً') : x.includes(' · ') ? x.split(' · ').map(y => AR[y] || y).join(' · ') : x);
  // The words on pictures: designs to choose from, logo presentations, and the photographs that open large.
  let picture = text.match(/^(.+) website design reference$/); if (picture) return `تصميم مرجعي لموقع: ${word(picture[1])}`;
  picture = text.match(/^Preview (.+) website design$/); if (picture) return `معاينة تصميم موقع: ${word(picture[1])}`;
  picture = text.match(/^(.+) logo and identity presentation$/); if (picture) return `عرض شعار وهوية ${picture[1]}`;
  picture = text.match(/^Open (.+) photo (\d+): (.+)$/); if (picture && AR[picture[3]]) return `افتح الصورة ${picture[2]} من ${word(picture[1])}: ${AR[picture[3]]}`;
  let piece = text.match(new RegExp(`^(Play|Watch|Page through|Open|See) (.+?), (${KIND})(?:, (.+))?$`));
  if (piece) return `${{ Play: 'شغّل', Watch: 'شاهد', 'Page through': 'تصفّح', Open: 'افتح', See: 'استعرض' }[piece[1]]} ${word(piece[2])}، ${word(piece[3])}${piece[4] ? `، ${word(piece[4])}` : ''}`;
  piece = text.match(new RegExp(`^(.+): (${KIND})$`)) || text.match(new RegExp(`^(${KIND}): (.+)$`));
  if (piece) return `${word(piece[1])}: ${word(piece[2])}`;
  piece = text.match(/^Show (\d+) more$/); if (piece) return +piece[1] > 10 ? `عرض ${piece[1]} عملاً إضافياً` : `عرض ${piece[1]} أعمال إضافية`;
  piece = text.match(/^Play (.+)$/); if (piece && AR[piece[1]]) return `شغّل: ${AR[piece[1]]}`;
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
