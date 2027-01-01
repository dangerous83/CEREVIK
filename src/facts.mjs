// Everything the assistant may say about CEREVIK, collected from the texts of the website. tools/build.mjs writes it to server/facts.mjs.
// A correction on the website corrects the assistant too. Keep it short: the AI reads all of it for every question.
import { PRICES, LANDING_PRICES, money, inUsd, SITE, PUBLIC_TEAM as TEAM, MARKETS, SERVICES, SERVICE_GROUPS, PLATFORMS, LIVE_PLATFORMS, CLIENT_SITES, BRAND_BOOKS, LOGO_DECKS, INTERACTIVE_PROJECTS } from './site.mjs';
import { FILM_SERVICES } from './film-services.mjs';
import { FILMS } from './films.mjs';

const faq = list => list.map(([q, a]) => `Q: ${q} A: ${a}`).join('\n');
export const teamInArabic = TEAM.map(p => `${p.roleAr}: ${p.name}`).join('\n');
export function assistantFacts(homeFaq) {
  const film = FILM_SERVICES.flatMap(f => f.faqs.filter(([q]) => /cost in|office in Dubai|Arabic and in English|on television|same in every|also film in/i.test(q)));
  return `COMPANY
CEREVIK, ${SITE.descriptor}. Tagline: ${SITE.tagline}. A remote-first studio in the ${SITE.location} that works with clients worldwide. The name joins CERE, from cerebral (thinking, ideas), with VIK, an ending chosen for its sound.
Website in English and Arabic. Email ${SITE.email}. Phone and WhatsApp: ${SITE.phones.map(p => `${p.label} ${p.number}`).join(', ')}. Project brief: the Contact page, about two minutes, answered within one business day.
Prices (the Pricing page, cerevik.com/pricing, shows all of them except motion design). ${[...PRICES, ...LANDING_PRICES].map(g => `${g.title}: ${g.plans.map(p => `${p.name}${p.size ? ` (${p.size})` : ''} AED ${money(p.aed)}${p.per ? ` ${p.per}` : ''} (about USD ${inUsd(p.aed)}): ${[...p.gives, ...(p.not || [])].join(', ')}`).join('; ')}.`).join(' ')} Extra languages are quoted separately. The written proposal confirms scope, price and delivery date.
Timing: first AI concepts often arrive within days; campaigns, identities and websites run over a few weeks; the proposal confirms the schedule.
An NDA can be agreed before confidential details are shared. This website lists no job openings and does not ask for CVs or portfolios.

TEAM
${TEAM.map(p => `${p.name}: ${p.role}`).join('\n')}

SERVICES
${SERVICE_GROUPS.map(g => `${g.title}:\n${SERVICES.filter(s => s.group === g.id).map(s => `- ${s.title}: ${s.intro} Includes: ${s.deliverables.map(d => d[0]).join(', ')}.`).join('\n')}`).join('\n')}
- The Photography page shows albums of weddings, families, food, beverages and products.
- Also: AI brand films, AI commercials, logo branding, interactive touch screens for events and showrooms.

QUESTIONS AND ANSWERS
${faq([...homeFaq, ...film])}

FILMS ON THE FILMS PAGE
${FILMS.map(f => `${f.title} (${f.type}${f.client ? `, for ${f.client}` : ', self-initiated'}): ${f.line}`).join('\n')}
The AI Video page also shows ten films made for and owned by NEXO TV.

PLATFORMS WE BUILT
${LIVE_PLATFORMS.map(p => `${p.name}: ${p.tagline}`).join('; ')}
CEREVIK SUITE
${PLATFORMS.map(p => `${p.title} (${p.status}): ${p.menu}`).join('\n')}

CLIENT WEBSITES: ${CLIENT_SITES.map(c => `${c.name} (${c.tags[0]})`).join(', ')}
BRAND IDENTITIES AND LOGOS: ${[...BRAND_BOOKS, ...LOGO_DECKS].map(b => `${b.name} (${b.sector})`).join(', ')}
INTERACTIVE SCREENS: ${INTERACTIVE_PROJECTS.map(p => p.name).join(', ')}

WHERE WE WORK (remotely): ${MARKETS.map(m => m.name).join(', ')}`;
}

const CODES = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };
const words = html => html.replace(/<[^>]+>/g, ' ').replace(/&(?:#(\d+)|(\w+));/g, (m, n, name) => n ? String.fromCodePoint(n) : CODES[name] ?? m).replace(/\s+/g, ' ').replace(/ ([.,:;!?])/g, '$1').trim();
/** Every page in short passages: [page, language, text]. The assistant reads the few that fit a question. */
export function passages(pages) {
  const seen = new Set(), out = [];
  for (const [path, html] of pages) {
    const main = (html.match(/<main\b[\s\S]*<\/main>/)?.[0] || '').replace(/<(script|style|svg|form|dialog|template)\b[\s\S]*?<\/\1>/g, ' ');
    const arabic = path.startsWith('ar/') ? 1 : 0, name = path.replace(/^ar\//, '').replace(/\.html$/, '').replace(/(^|\/)index$/, '') || 'home';
    let heading = '', text = '';
    const close = () => { if (text.length > 60 && !/^(?:Keep reading|Where next|تابع القراءة)/.test(heading)) out.push([name, arabic, `${heading ? `${heading}: ` : ''}${text}`.slice(0, 700)]); text = ''; };
    for (const [, tag, inner] of main.matchAll(/<(h[1-4]|p|li|dd|summary|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
      const line = words(inner);
      if (tag[0] === 'h' || tag === 'summary') { if (/^h[12]$/.test(tag) || text.length > 350) { close(); heading = line; } else if (line) text += ` ${line}:`; continue; }
      if (line.length < 25 || seen.has(line) || /<s\b/.test(inner)) continue; // a crossed-out price is history; FACTS holds the prices of today
      seen.add(line); text = `${text} ${line}`.trim();
      if (text.length > 500) close();
    }
    close();
  }
  return out;
}
