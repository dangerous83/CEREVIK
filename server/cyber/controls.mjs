import { check, date, day, one, clean, iso, fields, uid } from './store.mjs';

export const categories = {
  web:['Website security','أمان الموقع',20], access:['Account & access','الحسابات والوصول',15],
  tls:['SSL & TLS','الشهادات والتشفير',10], dns:['DNS & email','النطاق والبريد',10],
  cloud:['Firewall & cloud','الجدار الناري والسحابة',15], app:['Application security','أمان التطبيق',10],
  backup:['Backup & data','النسخ الاحتياطي والبيانات',10], monitor:['Monitoring & response','المراقبة والاستجابة',10]
};
export const keys=Object.keys(categories);
export const weights=Object.fromEntries(keys.map(k=>[k,categories[k][2]]));
export const risks=['Critical','High','Medium','Low','Informational'];
export const states=['Open','Under Review','In Progress','Awaiting Verification','Resolved','Accepted Risk','False Positive'];
export const packages=['CYBER ESSENTIAL','CYBER PROTECT','CYBER ADVANCED','CYBER ENTERPRISE','BRAND SHIELD'];
export const reportTypes=['executive','website','cloudflare','email','monthly','remediation','incident','plan'];
export const outcomes=['pass','attention','failed','na'];
export const details={
 certificate:['issuer','validFrom','expires','renewal'],https:['enforcement'],tls:['minimum'],ssl:['encryption'],
 dnssec:['provider'],registrar:['registrar','expires','lock'],spf:['senders'],dkim:['selectors'],dmarc:['policy'],
 backups:['provider','frequency','success','failure','retention','encryption','next'],restore:['tested','nextTest','recovery'],
 accounts:['inventory','inactive'],connections:['applications'],sessions:['active'],updates:['updated'],logging:['provider']
};
export const controls={};
function add(cat,id,severity,en,ar,impact,impactAr,action,actionAr) {
  controls[id]={id,cat,severity:risks[severity],name:[en,ar],impact:[impact,impactAr],action:[action,actionAr],fields:details[id]||[]};
}
add('web','https',1,'HTTPS enforcement','فرض HTTPS','Visitors may use an unencrypted connection.','قد يستخدم الزوار اتصالاً غير مشفر.','Require HTTPS on every route and confirm the redirect policy.','افرض HTTPS على جميع المسارات وتحقق من سياسة التوجيه.');
add('web','headers',2,'Security headers','ترويسات الأمان','Browsers may lack content and frame restrictions.','قد تنقص المتصفح قيود المحتوى والإطارات.','Confirm HSTS, frame and content-type policies in deployment records.','راجع سياسات HSTS والإطارات ونوع المحتوى في سجلات النشر.');
add('web','cookies',1,'Cookie flags','حماية ملفات الارتباط','Login cookies may be exposed.','قد تنكشف ملفات تسجيل الدخول.','Verify Secure, HttpOnly and an appropriate SameSite policy.','تحقق من Secure وHttpOnly وسياسة SameSite.');
add('web','csp',2,'Content security policy','سياسة أمان المحتوى','Unapproved scripts may affect customers.','قد تؤثر نصوص غير معتمدة على العملاء.','Review allowed sources and document all exceptions.','راجع المصادر المسموحة ووثق الاستثناءات.');
add('web','admin',0,'Admin access protection','حماية وصول الإدارة','Unauthorized changes could interrupt operations.','قد تتعطل الأعمال بسبب تغييرات غير مصرح بها.','Confirm server-side authorization for each privileged action.','تحقق من صلاحية كل إجراء إداري على الخادم.');
add('access','mfa',0,'Multi-factor authentication','المصادقة متعددة العوامل','A compromised login could expose accounts.','قد يعرض تسرب كلمة مرور الحسابات للخطر.','Verify enforced MFA for every privileged account.','تحقق من فرض المصادقة متعددة العوامل لكل حساب إداري.');
add('access','accounts',1,'Accounts & inactive users','الحسابات والمستخدمون غير النشطين','Unused accounts may retain access.','قد تحتفظ حسابات غير مستخدمة بإمكانية الوصول.','Reconcile the admin inventory and review inactive accounts.','طابق قائمة المسؤولين وراجع الحسابات غير النشطة.');
add('access','roles',1,'Roles & permissions','الأدوار والصلاحيات','Excess privileges expose client information.','قد تكشف الصلاحيات الزائدة بيانات العملاء.','Review least privilege and sign off access changes.','راجع الحد الأدنى من الصلاحيات واعتمد تغييرات الوصول.');
add('access','sessions',1,'Session policy','سياسة الجلسات','Old sign-ins can remain usable.','قد تظل الجلسات القديمة متاحة.','Document expiry, revocation and current session counts.','وثق انتهاء الجلسات وإلغاءها وعددها الحالي.');
add('access','recovery',1,'Account recovery','استرداد الحساب','Owners could lose access.','قد يفقد المالك إمكانية الدخول.','Confirm protected recovery options without recording secrets.','تحقق من خيارات الاسترداد دون تسجيل أسرار.');
add('access','connections',2,'Authorized applications','التطبيقات المصرح بها','Stale integrations can retain data access.','قد تستمر صلاحيات تكاملات قديمة.','Record approved applications and review their scopes.','وثق التطبيقات المعتمدة وراجع صلاحياتها.');
add('access','offboarding',1,'Employee offboarding','مغادرة الموظفين','Former staff may retain access.','قد يستمر وصول موظفين سابقين.','Check account removal, device return and session revocation.','تحقق من إلغاء الحسابات والجلسات وإعادة الأجهزة.');
add('access','password',2,'Authentication & password policy','سياسة المصادقة وكلمات المرور','Weak authentication increases account risk.','تزيد المصادقة الضعيفة مخاطر الحساب.','Review password policy and sign-in limits. Record only a policy reference.','راجع سياسة كلمات المرور وحدود الدخول وسجل مرجع السياسة فقط.');
add('access','social',2,'Social account protection','حماية حسابات التواصل','Impersonation can damage trust.','قد يضر انتحال الهوية بالثقة.','Confirm account ownership, recovery and executive awareness training.','راجع ملكية الحساب والاسترداد وتوعية الإدارة.');
add('tls','certificate',0,'Certificate validity','صلاحية الشهادة','An expired certificate can interrupt service.','قد تتوقف الخدمة عند انتهاء الشهادة.','Verify hostname coverage, expiry and renewal arrangements.','راجع النطاقات المشمولة والانتهاء والتجديد.');
add('tls','tls',1,'Minimum TLS','الحد الأدنى لبروتوكول TLS','Older protocols may expose sensitive traffic.','قد تعرض البروتوكولات القديمة البيانات للخطر.','Review support for TLS 1.2 or later.','راجع دعم TLS 1.2 أو أحدث.');
add('tls','ssl',1,'Origin encryption','تشفير الاتصال بالخادم','Origin traffic may lack certificate verification.','قد لا يتم التحقق من شهادة الخادم.','Confirm verified end-to-end encryption, such as Full (strict).','تحقق من التشفير الكامل والتحقق من الشهادة.');
add('dns','dnssec',2,'DNSSEC','توقيع DNS','Visitors may receive unverified DNS answers.','قد تصل إجابات DNS غير موثقة.','Confirm the DNSSEC chain with the provider and registrar.','تحقق من سلسلة DNSSEC مع المزود والمسجل.');
add('dns','registrar',1,'Domain expiry & registrar lock','انتهاء النطاق وقفل المسجل','A lapse may interrupt web and email services.','قد يعطل انتهاء النطاق الموقع والبريد.','Verify the renewal date, transfer lock and owner contact.','راجع تاريخ التجديد وقفل النقل ومالك النطاق.');
add('dns','spf',2,'SPF & sender inventory','سجل SPF والمرسلون','Mail may be forged or rejected.','قد ترفض الرسائل أو يتم تزويرها.','Compare authorized senders with the approved SPF policy.','طابق المرسلين مع سياسة SPF المعتمدة.');
add('dns','dkim',2,'DKIM signing','توقيع DKIM','Recipients may not verify mail integrity.','قد يتعذر التحقق من سلامة الرسائل.','Check active selectors against sender signing records.','طابق المحددات النشطة مع سجلات توقيع المرسل.');
add('dns','dmarc',1,'DMARC policy','سياسة DMARC','Fraudulent messages may harm the brand.','قد تضر الرسائل الاحتيالية بالعلامة.','Review alignment and approved enforcement across sender domains.','راجع المحاذاة وسياسة التطبيق للنطاقات المرسلة.');
add('cloud','waf',1,'Firewall controls','ضوابط الجدار الناري','Unreviewed rules may leave gaps in coverage.','قد تترك القواعد غير المراجعة ثغرات في التغطية.','Verify enabled rules, exceptions and approved scope.','تحقق من القواعد المفعلة والاستثناءات والنطاق المعتمد.');
add('cloud','bots',3,'Bot management','إدارة الروبوتات','Automation may degrade customer experience.','قد يؤثر النشاط الآلي على تجربة العميل.','Review bot settings against the service plan.','راجع إعدادات الروبوتات وفق خطة الخدمة.');
add('cloud','cloud',1,'Cloud configuration','إعدادات السحابة','Unreviewed changes may affect availability.','قد تؤثر التغييرات في توفر الخدمة.','Review zone ownership, cloud roles and change approvals.','راجع ملكية النطاق والأدوار واعتمادات التغييرات.');
add('app','software',1,'Software maintenance','صيانة البرمجيات','Unsupported software may disrupt operations.','قد تؤدي البرمجيات غير المدعومة إلى تعطيل العمل.','Verify maintenance ownership and support dates.','تحقق من مسؤول الصيانة وتواريخ الدعم.');
add('app','dependencies',1,'Dependency maintenance','صيانة المكتبات','Outdated components can affect reliability.','قد تؤثر المكونات القديمة على الاستقرار.','Review the approved dependency inventory and update schedule.','راجع قائمة المكتبات وجدول التحديث.');
add('app','updates',2,'Security updates','التحديثات الأمنية','Delayed changes increase exposure.','يزيد التأخير من المخاطر.','Record the latest approved update and verification.','وثق آخر تحديث معتمد والتحقق منه.');
add('backup','backups',1,'Backup health','حالة النسخ الاحتياطية','Lost records may interrupt operations.','قد يعرقل فقد السجلات العمل.','Confirm schedule, retention, encryption and last successful job.','تحقق من الجدول والاحتفاظ والتشفير وآخر نجاح.');
add('backup','restore',0,'Restoration testing','اختبار الاستعادة','Restoration may fail during an incident.','قد تفشل الاستعادة أثناء حادث.','Document a successful restore test and schedule the next one.','وثق اختبار استعادة ناجحاً وحدد الاختبار التالي.');
add('backup','privacy',1,'Data protection policy','سياسة حماية البيانات','Excess retention increases privacy risk.','يزيد الاحتفاظ الزائد من مخاطر الخصوصية.','Review collection, encryption, access and deletion rules.','راجع الجمع والتشفير والوصول والحذف.');
add('monitor','logging',2,'Logging availability','توفر السجلات','Investigations may lack an evidence trail.','قد تفتقر التحقيقات إلى أدلة.','Confirm log retention, restricted access and alert delivery.','راجع حفظ السجلات وضبط الوصول وتسليم التنبيهات.');
add('monitor','response',2,'Response readiness','الاستعداد للاستجابة','Delayed escalation can increase disruption.','قد يزيد تأخير التصعيد من التعطيل.','Confirm escalation contacts and the last response exercise.','تحقق من جهات التصعيد وآخر تمرين استجابة.');
export const ids=Object.keys(controls);
export function attestation(d,now) {
  const id=one(d.control,ids), result=one(d.result,outcomes);
  const verified=iso(d.verified), until=iso(d.until);
  check(verified<=date(now)&&until>=verified&&Date.parse(until)-Date.parse(verified)<=366*day);
  const meta=fields(d.meta||{},details[id]||[]);
  for(const k of ['validFrom','expires','success','failure','next','tested','nextTest','updated'])if(meta[k])iso(meta[k]);
  for(const k of ['success','failure','tested','updated'])if(meta[k])check(meta[k]<=date(now));
  if (result==='pass'){
    if(id==='certificate')check(meta.issuer&&meta.expires&&meta.validFrom&&meta.validFrom<=date(now)&&meta.expires>date(now));
    if(id==='backups')check(meta.success&&meta.success>=meta.failure&&meta.retention&&meta.encryption&&meta.frequency);
    if(id==='restore')check(meta.tested&&meta.nextTest>date(now)&&meta.recovery);
  }
  check(d.confirm===true,'EVIDENCE');
  return {control:id,result,verified,until,source:clean(d.source,150,true),kind:one(d.kind,['owner','report','export','admin']),
    responsible:clean(d.responsible,100,true),meta,at:now,id:uid()};
}
export function evaluate(e,now){
  if(!e)return 'unknown';
  if(e.until<date(now))return 'expired';
  if(e.result!=='na'){
    if(['certificate','registrar'].includes(e.control)&&e.meta.expires&&e.meta.expires<=date(now))return 'failed';
    if(e.control==='restore'&&e.meta.nextTest&&e.meta.nextTest<=date(now))return 'attention';
    if(e.control==='backups'&&e.meta.failure>e.meta.success)return 'failed';
  }
  return e.result;
}
export function assess(evidence,allowed,weights,now,evaluated=()=>{}){
  const list=ids.filter(k=>allowed.includes(controls[k].cat)).map(id=>{
    const e=evidence.find(v=>v.control===id);
    return {id,result:evaluate(e,now),e:e||null};
  });
  evaluated();
  let points=0,mass=0,total=0;
  const breakdown=allowed.map(cat=>{
    const applicable=list.filter(c=>controls[c.id].cat===cat&&c.result!=='na');
    const n=applicable.length, seen=applicable.filter(c=>['pass','attention','failed'].includes(c.result));
    const earned=seen.reduce((v,c)=>v+(c.result==='pass'?1:c.result==='attention'?0.5:0),0);
    if(n){total+=weights[cat];mass+=weights[cat]*seen.length/n;points+=weights[cat]*earned/n;}
    return {cat,n,assessed:seen.length,earned,weight:weights[cat]};
  });
  const coverage=total?Math.floor(100*mass/total+1e-7):0;
  const score=coverage>=60&&mass?Math.round(100*points/mass):null;
  return {score,coverage,breakdown,list,assessed:list.filter(c=>['pass','failed','attention'].includes(c.result)).length};
}
