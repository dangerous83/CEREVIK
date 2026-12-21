import { SERVICE_AR, SERVICE_DETAILS } from './locales/ar.mjs';
import { SERVICES } from './site.mjs';
import { servicePage } from './pages/services.mjs';
const process = [
 ['نتعرف على مشروعك','نراجع أهدافك وجمهورك ومراجعك ونحدد نطاق العمل قبل البدء.'],
 ['نطور الفكرة','نقترح اتجاهاً إبداعياً واضحاً ونراجعه معك.'],
 ['ننفذ ونراجع','ننتج العمل ونصقل التفاصيل وفق جولات المراجعة المتفق عليها.'],
 ['نسلم ونطلق','نسلم الملفات والمخرجات النهائية بالصيغ المناسبة للاستخدام.']
];
export function arabicPage(page) {
 let body = page.body;
 if (page.path.startsWith('services/')) {
  const original = SERVICES.find(s => page.path === `services/${s.slug}.html`);
  const [title,h1,intro,titles] = SERVICE_AR[original.slug];
  const service = {...original,title,h1,intro,process,
   deliverables: titles.map((t,i)=>[t,SERVICE_DETAILS[original.slug][i]]),
   formats: ['ملفات رقمية','صيغ تناسب منصات النشر','نسخ حسب متطلبات المشروع','تسليم منظم'],
   faqs: [
    ['كيف نبدأ المشروع؟','أرسل لنا موجزاً يتضمن أهدافك والخدمة المطلوبة والمراجع والموعد المناسب. سيرد عليك الفريق خلال يوم عمل واحد.'],
    ['ما مدة التنفيذ والتكلفة؟','تختلف المدة والتكلفة بحسب نطاق المشروع ومخرجاته. نوضح الجدول الزمني والرسوم والمراجعات في عرض مكتوب قبل البدء.'],
    ['هل تخدمون عملاء في دبي والإمارات؟','نعم، نعمل مع العلامات والوكالات عن بُعد في دبي والإمارات والفلبين وخارجها. نتفق على تفاصيل الإنتاج والتسليم بحسب كل مشروع.']
   ]};
  body=servicePage(service).body;
 }
 return {...page,lang:'ar',sourcePath:page.path,path:`ar/${page.path}`,body};
}
