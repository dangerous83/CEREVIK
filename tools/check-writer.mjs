// node tools/check-writer.mjs • Node 22+ • no live AI: a stand-in answers, so this checks what the writer is told and what is refused, not how well the real AI writes.
import assert from 'node:assert/strict';
import { SERVICES } from '../src/site.mjs';
import { OFFERS, flaws, safeWords, watch, write } from '../server/words.mjs';

const asked = []; let answers = [];
const AI = { run: async (_, { messages }) => { asked.push(messages); const a = answers.length > 1 ? answers.shift() : answers[0]; return { response: JSON.stringify(a) }; } };
const told = n => asked.at(-1)[n].content, tagged = (r, tag) => new RegExp(`#${tag}(?!\\w)`).test(r.idea.tags);

// The safe text of every service, in every language, passes the writer's own rules.
for (const offer of Object.keys(OFFERS)) for (const lang of ['en', 'tl', 'ar']) { const w = safeWords(offer, lang); for (const part of ['hook', 'body', 'cta']) assert.deepEqual(flaws(w[part], { offer, lang }), [], `${offer} ${lang} ${part}`); }

// What a line of the owner is about. The words of that service go to the AI, and its hashtags under the post.
const good = { hook: '🔍 Your customers are searching. Do they find you?', body: ['People type what they need every day, and your page should be the answer.', 'CEREVIK improves the titles, the content and the speed of your website, so search engines understand what you offer.'], cta: 'Let’s look at your website together. 🚀', tags: ['One', 'Two'] };
answers = [good]; const about = async line => { const r = await write(AI, { told: line }), k = Object.keys(OFFERS).find(k => told(1).includes(`What CEREVIK does here: ${OFFERS[k].en[1]}`)); return { ...r, k }; };
for (const [line, service] of Object.entries({
  "Promo for CEREVIK's SEO and web optimization services for business owners and marketing teams": 'seo', 'Promo for our SEO service': 'seo', 'SEO for your website': 'seo', 'Get found on Google': 'seo', 'search engine optimisation for shops': 'seo',
  'Para mahanap ka ng customers sa Google': 'seo', 'خدمة تحسين محركات البحث': 'seo', 'هل تظهر في جوجل؟': 'seo',
  'Promo for our website service': 'web', 'Promo for our SEO-ready websites': 'web', 'Promo for our social media service': 'social', 'Promo for our logo design': 'brand', 'Promo for our AI film service': 'film', 'Promo for our Google ads videos': 'film'
})) assert.equal((await about(line)).k, service, line);
let r = await about('Promo for our SEO service'); assert.equal(r.safe, false); assert.equal(r.idea.hook, good.hook); assert(tagged(r, 'SEO') && tagged(r, 'SearchEngineOptimization') && !tagged(r, 'SocialMediaMarketing')); assert.match(told(0), /Never promise a place on Google/);
await about('Promo for our website service'); assert.doesNotMatch(told(0), /Never promise a place on Google/);

// The look at the post. The post of 30 December 2026: the purpose said SEO, the service said social media, and the words came out about social media.
const seen = { read: ['Get found on Google.', 'SEO BY CEREVIK', 'Performance', '99'], subject: 'website SEO', service: 'social', purpose: "Promo for CEREVIK's SEO and web optimization services", message: 'Be easy to find.', audience: 'business owners', gain: 'More people find them.', props: ['lighthouse', 'google', 'search'], clear: true };
const brief = async more => { answers = [{ ...seen, ...more }]; return (await watch(AI, { pictures: ['data:image/jpeg;base64,AA=='], video: true })).brief; };
let b = await brief(); assert.equal(b.offer, 'seo'); assert.match(b.says, /Get found on Google/); assert.match(told(0), /\n {2}seo = CEREVIK's SEO service: search engine optimisation/); assert.match(told(0), /\n {2}studio = CEREVIK's creative studio as a whole/);
answers = [good]; r = await write(AI, { brief: b }); assert.equal(r.safe, false); assert(told(1).includes(OFFERS.seo.en[1])); assert(!told(1).includes(OFFERS.social.en[1])); assert(tagged(r, 'SEO') && !tagged(r, 'SocialMediaMarketing'));
assert.equal((await brief({ service: 'seo' })).offer, 'seo'); assert.equal((await brief({ purpose: "Promo for CEREVIK's social media service" })).offer, 'social'); assert.equal((await brief({ service: 'web', purpose: "Promo for CEREVIK's website service with SEO" })).offer, 'web'); assert.equal((await brief({ service: 'other', purpose: 'Promo for an SEO course of a school' })).offer, '');

// Nobody can promise a place on Google. Ordinary words about search are fine.
const place = (t, lang = 'en') => flaws(t, { offer: 'seo', lang }).some(f => /place on Google/.test(f));
for (const t of ['We bring you to the first page.', 'Be first on Google.', 'Get to the top of the results.', 'Rank higher this month.', 'See it work overnight.', 'Reach the top spot.', 'Your business on page one.']) assert(place(t), t);
assert(place('Mapupunta ka sa unang page.', 'tl')); assert(place('Maging top sa Google.', 'tl')); assert(place('نضعك في المركز الأول.', 'ar')); assert(place('اجعل موقعك يتصدر النتائج.', 'ar'));
for (const t of ['Do you appear on Google when people search?', 'We find the words your customers really type.', 'Your address is the same on your site and on the map.', 'People leave a slow page before they read it.', 'Search engines read your titles first.']) assert.deepEqual(flaws(t, { offer: 'seo', lang: 'en' }), [], t);
assert.match(flaws('The words appear on a green background.', { offer: 'seo' }).join(), /looks like/); assert(!flaws('From the first page of the script to the final edit.', { offer: 'film' }).length);
// An AI that keeps promising is not shown: the safe text about SEO takes its place, in the language that was asked for.
answers = [{ ...good, hook: '🔍 Be first on Google.', body: ['CEREVIK brings your website to the first page and keeps it there for you, so that customers find you before anybody else.'] }];
for (const lang of ['en', 'tl', 'ar']) { r = await write(AI, { told: 'Promo for our SEO service', lang }); assert.equal(r.safe, true); assert.equal(r.idea.hook, `🔍 ${OFFERS.seo[lang][0]}`); assert.equal(r.idea.body, `${OFFERS.seo[lang][1]}\n\n${OFFERS.seo[lang][2]}`); }
assert.match(told(1), /refused because .*promises a place on Google/);

// Every service that has its own page on the website is known to the writer.
const KNOWN = { 'brand-identity': 'brand', 'web-ui-ux-design': 'web', seo: 'seo', 'graphic-design': 'design', 'white-label': 'label', 'motion-design': 'motion', '2d-animation': 'motion', '3d-animation': 'motion', 'ai-video': 'film', 'social-media': 'social', videography: 'camera', photography: 'photo', 'video-editing': 'camera', 'weekend-tutorials': 'learn' };
for (const { slug } of SERVICES) assert(OFFERS[KNOWN[slug]], `the writer does not know the service ${slug} (server/words.mjs, OFFERS)`);
console.log('PASS: the writer knows every service, SEO gets words about SEO, and nobody is promised a place on Google.');
