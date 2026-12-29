import { readFileSync } from 'node:fs';
import campaigns from './ar-campaigns.mjs';

/* What stands on our pictures, in Arabic: people who cannot see them hear it, and Google Images finds them with it.
   The food and the drinks have their Arabic words from the page Food Photography (ar-campaigns.mjs). ar.mjs takes these lines in at its end. */
const written = {
  'The CEREVIK symbol: three tapered surfaces converging on one point': 'رمز CEREVIK: ثلاثة أسطح مدببة تلتقي في نقطة واحدة',
  'Brand identity stationery in emerald and mint': 'مطبوعات هوية بصرية باللونين الزمردي والنعناعي',
  'Bride wearing a tiara outdoors': 'عروس تضع تاجاً في الهواء الطلق',
  'Side portrait of a bride with long dark hair': 'صورة جانبية لعروس بشعر داكن طويل',
  'Close-up of an engagement ring with I said Yes lettering': 'لقطة قريبة لخاتم خطوبة مع عبارة I said Yes',
  'Bride in a long white gown beside modern buildings': 'عروس بفستان أبيض طويل بجانب مبانٍ حديثة',
  'Wedding couple smiling together': 'عروسان يبتسمان معاً',
  'Bride in a veil holding a colourful bouquet': 'عروس بالطرحة تحمل باقة زهور ملونة',
  'Wedding couple leaning toward each other': 'عروسان يميل كل منهما نحو الآخر',
  'Clear perfume bottle with a gold cap': 'زجاجة عطر شفافة بغطاء ذهبي',
  'Black bottle with a paper label and a raffia bow': 'زجاجة سوداء بملصق ورقي وربطة من الرافيا',
  'Hands holding a small perfume bottle': 'يدان تحملان زجاجة عطر صغيرة',
  'Small perfume oil bottles with gold caps arranged on stones': 'زجاجات صغيرة من زيت العطر بأغطية ذهبية مرتبة على أحجار',
  'Red perfume bottle photographed on a pale background': 'زجاجة عطر حمراء على خلفية فاتحة',
  'Open jar of oud incense with drifting smoke': 'وعاء بخور عود مفتوح يتصاعد منه الدخان',
  'Sleeping baby with a blue pacifier': 'رضيع نائم مع لهّاية زرقاء',
  'Parent smiling beside a baby': 'أحد الوالدين يبتسم بجانب رضيع',
  'Two parents leaning toward their baby': 'والدان يميلان نحو رضيعهما',
  'Sleeping baby beside a blue knitted toy': 'رضيع نائم بجانب دمية زرقاء محبوكة',
  'Baby smiling toward the camera': 'رضيع يبتسم للكاميرا',
  'Parent and baby smiling in a seated portrait': 'صورة لأحد الوالدين جالساً مع رضيعه وهما يبتسمان',
  'Two parents holding their baby together': 'والدان يحملان رضيعهما معاً',
  'Explore the HFGC Expo 2026 hospitality kiosk.': 'استكشف شاشة الضيافة التفاعلية في HFGC Expo 2026.',
  'United Kingdom': 'المملكة المتحدة'
};
const photographs = JSON.parse(readFileSync(new URL('../photography.json', import.meta.url), 'utf8')).flatMap(g => [...g.photos, ...(g.projects || []).flatMap(p => p.photos)]).map(p => p.alt);
export default { ...Object.fromEntries(photographs.filter(alt => campaigns[alt]).map(alt => [alt, campaigns[alt]])), ...written };
