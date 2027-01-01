// CEREVIK Cyber Intelligence. Session data lives in memory and is cleared on exit.
(() => {
'use strict';
const ops=document.querySelector('[data-ops]'), host=ops?.querySelector('[data-cyber]'),router=window.CEREVIK?.pages;
if(!host||!router)return;
const $=s=>host.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 shield:'M12 2 3.5 5v6c0 6 5 9.5 8.5 11 3.5-1.5 8.5-5 8.5-11V5L12 2ZM8 12l2.7 2.7L16 9',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 activity:'M2 12h5l3-8 4 16 3-8h5',bell:'M5 10a7 7 0 0114 0v5l2 3H3l2-3zM10 21h4',
 globe:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M2 12h20M12 2Q4 12 12 22Q20 12 12 2Z',
 user:'M16 7a4 4 0 11-8 0 4 4 0 018 0M4 21v-2a6 6 0 016-6h4a6 6 0 016 6v2',
 key:'M14 4a6 6 0 11-1 11l-5 5H3v-5l6-6a6 6 0 015-5Zm2 4h.1',lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 14v3',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',server:'M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1M7 17.5h1',
 file:'M5 2h10l4 4v16H5zM9 10h6M9 14h6M9 18h4',flag:'M5 22V3l14 1v9L5 12',
 menu:'M3 5h18M3 12h18M3 19h18',chart:'M4 20v-7m8 7V4m8 16V9',go:'m9 6 6 6-6 6',
 back:'M20 12H4m6-6-6 6 6 6',plus:'M12 4v16M4 12h16',close:'m6 6 12 12M6 18 18 6',
 refresh:'M20 10a8 8 0 10-1 7M20 4v6h-6',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 gear:'M4 6h5M13 6h7M4 18h8M16 18h4M9 4v4h4V4zM12 16v4h4v-4z',time:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M12 6v6l4 2',
 check:'M4 12l5 5L20 6',alert:'M12 3 2 21h20L12 3ZM12 10v4m0 3v.2',list:'M8 6h13M8 12h13M8 18h13M3 6h.3M3 12h.3M3 18h.3',
 cloud:'M6 18a4 4 0 010-8 6 6 0 0112 0 4 4 0 010 8Z'
};
const icon=k=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]||paths.shield}"/></svg>`;
let ar=false,mode='demo',pick={},page='home',range=30,C,S,busy=false,epoch=0,controller,collapsed=false,drawer=false,
  selectedCat='',filter={},offset=0,order='severity',desc=false,notice='',activeReport;
const t=(en,arabic)=>ar?arabic:en, local=a=>a[ar?1:0], date=n=>n?new Date(n).toLocaleDateString(ar?'ar-AE':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'—',
 stamp=n=>n?date(n)+' · '+new Date(n).toISOString().slice(11,16)+' UTC':'—',iso=n=>new Date(n).toISOString().slice(0,10),day=86400000;
const nav=[
 ['Overview','نظرة عامة',[
 ['home','Security Dashboard','لوحة الأمان','grid'],['activity','Security Activity','النشاط الأمني','activity'],['alerts','Notifications','الإشعارات','bell']]],
 ['Asset management','إدارة الأصول',[
 ['mine','My Websites','مواقعي','globe'],['clients','Client Websites','مواقع العملاء','user'],['domains','Authorized Domains','النطاقات المعتمدة','key'],['accounts','Connected Accounts','الحسابات المتصلة','lock']]],
 ['Security management','إدارة الأمان',[
 ['web','Website Security','أمان الموقع','globe'],['tls','SSL & TLS Security','الشهادات والتشفير','lock'],['dns','DNS Protection','حماية النطاق','server'],['email','Email Security','أمان البريد','mail'],
 ['firewall','Firewall Management','إدارة الجدار الناري','shield'],['cloud','Cloud Security','أمان السحابة','cloud'],['access','Account Security','أمان الحسابات','user'],['app','Application Security','أمان التطبيقات','grid'],
 ['headers','Security Headers','ترويسات الأمان','list'],['data','Data Protection','حماية البيانات','lock'],['backup','Backup & Recovery','النسخ والاستعادة','server']]],
 ['Monitoring','المراقبة',[
 ['events','Security Events','الأحداث الأمنية','activity'],['traffic','Firewall Analytics','تحليلات الجدار الناري','chart'],['history','Protection History','سجل الحماية','time'],['changes','Configuration Changes','تغييرات الإعدادات','gear'],['incidents','Incident Management','إدارة الحوادث','flag']]],
 ['Operations','العمليات',[
 ['findings','Security Findings','النتائج الأمنية','alert'],['tasks','Remediation Center','مركز المعالجة','check'],['checklist','Security Checklist','قائمة الأمان','list'],['manage','Client Management','إدارة العملاء','user'],['reports','Security Reports','تقارير الأمان','file'],['audit','Audit Logs','سجلات التدقيق','time']]],
 ['System','النظام',[
 ['integrations','Integrations','التكاملات','cloud'],['preferences','Notification Settings','إعدادات التنبيهات','bell'],['permissions','Access Management','إدارة الوصول','key'],['packages','Service Packages','باقات الخدمات','file'],['settings','Platform Settings','إعدادات المنصة','gear']]]
];
const pages=nav.flatMap(g=>g[2]),title=id=>pages.find(p=>p[0]===id)?.[ar?2:1]||id;
const words={
 pass:['Passed','اجتاز'],attention:['Needs attention','يحتاج انتباهاً'],failed:['Failed','فشل'],unknown:['Not assessed','لم يقيّم'],expired:['Evidence expired','دليل منتهي'],na:['Not applicable','لا ينطبق'],
 insufficient:['Insufficient data','بيانات غير كافية'],Critical:['Critical','حرج'],High:['High','مرتفع'],Medium:['Medium','متوسط'],Low:['Low','منخفض'],Informational:['Informational','معلوماتي'],
 Open:['Open','مفتوح'],'Under Review':['Under review','قيد المراجعة'],'In Progress':['In progress','قيد العمل'],'Awaiting Verification':['Awaiting verification','بانتظار التحقق'],
 Resolved:['Resolved','تم الحل'],'Accepted Risk':['Accepted risk','خطر مقبول'],'False Positive':['False positive','إنذار خاطئ'],
 connected:['Connected','متصل'],disconnected:['Not connected','غير متصل'],unavailable:['Data unavailable','البيانات غير متاحة'],denied:['Insufficient permissions','صلاحيات غير كافية'],subscription:['Subscription required','يتطلب اشتراكاً'],
 pending:['Pending authorization','بانتظار التفويض'],archived:['Archived','مؤرشف'],paused:['Disconnected','مفصول'],lapsed:['Authorization expired','انتهى التفويض'],authorized:['Authorized','مصرح'],active:['Monitoring active','المراقبة نشطة'],
 owner:['Owner attestation','إقرار المالك'],admin:['Admin record','سجل الإدارة'],export:['Configuration export','تصدير الإعدادات'],report:['Approved report','تقرير معتمد'],provider:['Provider','المزود'],demo:['Demo data','بيانات تجريبية'],
 quick:['Quick review','مراجعة سريعة'],full:['Full configuration review','مراجعة الإعدادات الشاملة'],custom:['Custom review','مراجعة مخصصة'],
 authorization:['Authorization','التفويض'],providers:['Provider data','بيانات المزود'],evidence:['Evidence','الأدلة'],controls:['Controls','الضوابط'],saved:['Saved evidence','الأدلة المحفوظة'],coverage:['Evidence coverage','تغطية الأدلة'],recommendations:['Recommendations','التوصيات'],summary:['Review summary','ملخص المراجعة'],
 executive:['Executive security summary','ملخص الأمان التنفيذي'],website:['Website security review','مراجعة أمان الموقع'],cloudflare:['Cloudflare configuration report','تقرير إعدادات Cloudflare'],email:['Email security report','تقرير أمان البريد'],monthly:['Monthly protection report','تقرير الحماية الشهري'],remediation:['Remediation progress report','تقرير تقدم المعالجة'],incident:['Incident summary report','تقرير ملخص الحوادث'],plan:['Client security improvement plan','خطة تحسين أمان العميل'],
 certificate:['Certificate expiry','انتهاء الشهادة'],backup:['Backup failure','فشل النسخ الاحتياطي'],restore:['Restore test due','حان اختبار الاستعادة'],overdue:['Overdue task','مهمة متأخرة'],sync:['Sync failed','فشلت المزامنة'],activity:['Provider activity','نشاط المزود'],configuration:['Configuration changed','تغيرت الإعدادات'],score:['Score changed','تغير التقييم'],finding:['New finding','نتيجة جديدة'],review:['Review due','حان موعد المراجعة'],
 draft:['Draft','مسودة'],requested:['Approval requested','طلب موافقة'],approved:['Approved','معتمد'],request:['Request approval','طلب الموافقة'],approve:['Approve task','اعتماد المهمة'],start:['Mark in progress','بدء التنفيذ'],submit:['Submit evidence','تقديم الدليل'],verify:['Verify resolution','تأكيد الحل'],reopen:['Reopen finding','إعادة الفتح'],note:['Add note','إضافة ملاحظة'],createTask:['Create task','إنشاء مهمة'],
 investigating:['Investigating','قيد التحقيق'],contained:['Contained','تم الاحتواء'],monitoring:['Monitoring','مراقبة'],recovering:['Recovering','قيد الاستعادة'],recovered:['Recovered','تم الاسترداد'],closed:['Closed','مغلق'],triage:['Triage','التقييم الأولي'],contain:['Contain','الاحتواء'],notify:['Escalate','التصعيد'],learn:['Document lessons','توثيق الدروس'],
 METHOD:['Request not supported.','طلب غير مدعوم.'],SESSION:['Sign in again with the owner account.','سجّل الدخول مجدداً بحساب المالك.'],ORIGIN:['Open this panel from the same website.','افتح اللوحة من الموقع نفسه.'],
 STORAGE:['Storage unavailable. Check the preview D1 binding.','التخزين غير متاح. تحقق من ربط D1.'],MIGRATION:['Apply the Cyber Intelligence migration to the preview database.','طبّق ترحيل قاعدة بيانات المعاينة.'],
 INVALID:['Check the required fields, dates and evidence details.','راجع الحقول المطلوبة والتواريخ والأدلة.'],LIMIT:['Too many requests. Try again in a minute.','طلبات كثيرة. حاول بعد دقيقة.'],DOMAIN:['Enter a domain without a path or protocol.','أدخل اسم النطاق فقط.'],DEMO_DOMAIN:['Use a fictional domain ending in .example or .test.','استخدم نطاقاً تجريبياً ينتهي بـ .example أو .test.'],
 SENSITIVE:['Remove private credentials. Use a short evidence reference only.','أزل بيانات الاعتماد واستخدم مرجعاً مختصراً.'],AUTHORIZATION:['Verify ownership, service scope and expiry first.','تحقق من الملكية والنطاق والتاريخ أولاً.'],PROVIDER_SCOPE:['Provider access requires an explicit authorization.','يلزم تفويض للمزود.'],WEIGHTS:['Use whole percentages totaling 100.','استخدم نسباً صحيحة مجموعها 100.'],CONFLICT:['Duplicate or concurrent update. Refresh the workspace.','تحديث متزامن أو مكرر. حدّث المساحة.'],EVIDENCE:['Record fresh passing evidence after starting the task, then submit and verify it.','أضف دليلاً ناجحاً بعد بدء المهمة ثم أرسله للتحقق.'],RESOLUTION:['Document the decision first.','وثّق القرار أولاً.'],MISSING:['Record unavailable for this workspace.','السجل غير متاح لهذه المساحة.']
};
const label=k=>words[k]?local(words[k]):k;
const cn=id=>local(C.controls[id].name),cat=k=>local(C.categories[k]),today=()=>iso(S.now),recent=z=>z.filter(i=>i.at>=S.now-range*day);
const b=(action,text,id='',cls='',ic='',disabled=false)=>`<button type="button" class="cy-btn ${cls}" data-act="${action}" data-key="${esc(id)}" ${disabled?'disabled':''}>${ic?icon(ic):''}${esc(text)}</button>`;
const go=(id,text=title(id))=>b('go',text,id,'cy-link');
const pill=(v,caption=label(v))=>`<span class="cy-pill" data-tone="${esc(v)}">${esc(caption)}</span>`;
const note=v=>`<p class="cy-note">${esc(v)}</p>`, empty=()=>note(t('No records in this period.','لا توجد سجلات لهذه الفترة.'));
const box=(heading,body,tools='',extra='')=>`<section class="cy-box ${extra}"><div class="cy-row"><h3>${esc(heading)}</h3>${tools}</div>${body}</section>`;
const pair=(k,v)=>`<div class="cy-pair"><span>${esc(k)}</span><b dir="auto">${esc(v===''||v==null?'—':v)}</b></div>`;
const table=(headers,rows,msg=empty())=>rows.length?`<div class="cy-table" tabindex="0"><table><thead><tr>${headers.map(x=>'<th>'+esc(x)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`:msg;
const field=(k,text,v='',type='text',required=false,attrs='')=>`<label>${esc(text)}${type==='area'?`<textarea rows="3" maxlength="600" name="${k}" ${required?'required':''}>${esc(v)}</textarea>`:`<input name="${k}" type="${type}" value="${esc(v)}" maxlength="160" ${required?'required':''} ${attrs}>`}</label>`;
const options=(items,current)=>items.map(it=>{const [value,text]=Array.isArray(it)?it:[it,label(it)];return `<option value="${esc(value)}" ${String(current)===String(value)?'selected':''}>${esc(text)}</option>`;}).join('');
const select=(name,text,items,current,auto=false)=>`<label>${esc(text)}<select name="${name}" ${auto?'data-auto':''}>${options(items,current)}</select></label>`;
const check=(k,v,text,on=false,req=false)=>`<label class="cy-check"><input type="checkbox" name="${k}" value="${esc(v)}" ${on?'checked':''} ${req?'required':''}>${esc(text)}</label>`;
const form=(act,body,submit=t('Save','حفظ'),id='')=>`<form class="cy-form" data-form="${act}" data-key="${esc(id)}" autocomplete="off">${body}<div class="cy-actions"><button class="cy-btn cy-primary" type="submit">${esc(submit)}</button></div></form>`;
const split=body=>'<div class="cy-split">'+body+'</div>';
const modal=(name,body)=>{
 const dialog=$('dialog');dialog.innerHTML=`<header class="cy-row"><h3 id="cy-dialog-title">${mode==='demo'?'<small>DEMO DATA</small>':''}${esc(name)}</h3><button type="button" aria-label="${t('Close','إغلاق')}" data-act="close" class="cy-btn">${icon('close')}</button></header><div class="cy-dialog-body">${body}</div><p data-error role="alert"></p>`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.cy-dialog-body').scrollTop=0;
};
const latest=id=>S.rows.evidence.find(e=>e.control===id);
const active=()=>ops.dataset.state==='open'&&router.may('cyber')&&router.at()==='cyber';
const api=async(action,extra={},binary=false)=>{
 const signal=controller.signal;
 const r=await fetch('/api/admin/cyber',{method:'POST',credentials:'same-origin',cache:'no-store',signal,headers:{'Content-Type':'application/json','X-Cerevik-Cyber':'1',Accept:action==='review'?'application/x-ndjson':binary?'text/csv':'application/json'},body:JSON.stringify({...pick,...extra,mode,action})});
 if(!r.ok){const error=await r.json().catch(()=>({}));if(error.error==='SESSION')clear();throw Error(error.error||'STORAGE');}
 if(action==='review'&&r.headers.get('Content-Type')?.includes('ndjson')){
   const reader=r.body.getReader(),decoder=new TextDecoder();let buffer='',count=0;
   for(;;){
     const {value,done}=await reader.read();if(done)throw Error('STORAGE');
     const lines=(buffer+decoder.decode(value,{stream:true})).split('\n');buffer=lines.pop();
     for(const line of lines){
       const packet=JSON.parse(line);
       if(packet.error){if(packet.error==='SESSION')clear();throw Error(packet.error);}
       if(packet.result)return packet.result;
       const node=$('dialog[open] [data-error]');
       if(packet.stage&&node)node.textContent=++count+' / 7 · '+label(packet.stage.name)+(packet.stage.state?' · '+label(packet.stage.state):'');
     }
   }
 }
 return binary?r.blob():r.json();
};
function clear(){epoch++;controller?.abort();$('dialog')?.close();host.replaceChildren();host.removeAttribute('aria-busy');S=C=activeReport=null;pick={};busy=false;drawer=false;filter={};page='home';mode='demo';notice='';}
async function run(fn,msg=''){
 if(busy||!active())return;
 busy=true;const ticket=epoch;
 host.setAttribute('aria-busy','true');
 const status=$('dialog[open] [data-error]')||$('[data-status]');
 if(status)status.textContent=msg||t('Working…','جارٍ التنفيذ…');
 try{await fn();if(ticket===epoch&&status?.isConnected)status.textContent='';}
 catch(e){if(e.name==='AbortError'||!active())return;
 const message=words[e.message]?label(e.message):t('Could not complete this request. Refresh and try again.','تعذر إكمال الطلب. حدّث وحاول مجدداً.');
 const target=$('dialog[open] [data-error]')||$('[data-status]');
 if(target&&(S||$('dialog[open]')))target.textContent=message;else host.innerHTML=box(t('Cyber Intelligence','الأمن السيبراني'),note(message)+b('retry',t('Retry','إعادة المحاولة')));
 }finally{if(ticket===epoch){busy=false;host.removeAttribute('aria-busy');}}
}
async function load(reselect=false){
 const ticket=epoch;
 if(!C||reselect){
   const data=await api('directory');if(ticket!==epoch)return;C=data.catalog;
   const found=data.sites.find(x=>x.site===pick.site&&x.client===pick.client)||data.sites[0];
   pick={client:found.client,site:found.site};
 }
 const res=await api('view');if(ticket!==epoch)return;S=res;render();
}
function enter(){
 if(!active()||S||busy)return;
 controller=new AbortController();host.innerHTML='<p data-status role="status"></p>';run(()=>load(true),t('Loading security records…','تحميل سجلات الأمان…'));
}
document.addEventListener('cerevik:panel',enter);
document.addEventListener('cerevik:page',()=>{if(active())enter();else clear();});
new MutationObserver(()=>{if(!active())clear();else enter();}).observe(ops,{attributes:true,attributeFilter:['data-state','data-owner']});
matchMedia('(max-width:1000px)').addEventListener('change',()=>{if(active()&&S&&drawer){drawer=false;render();}});
addEventListener('pagehide',clear);addEventListener('pageshow',enter);
const pending=f=>!['Resolved','False Positive','Accepted Risk'].includes(f.status);
const statusOf=s=>s.archived?'archived':s.paused?'paused':!(s.authorized||s.grant)?'pending':(s.expires||s.grant?.expires||'9999')<today()?'lapsed':s.issueCount||['denied','failed','subscription','unavailable'].includes(s.connection||s.sync?.state)?'attention':s.watch&&['demo','connected'].includes(s.connection||s.sync?.state)?'active':(s.connection||s.sync?.state)==='connected'?'connected':'authorized';
const connection=()=>mode==='demo'?'demo':S.connected?S.w.sync?.state||'unavailable':'disconnected';
const unread=()=>S.rows.notifications.filter(n=>!n.read).length;
function shell(body){
 const clients=Array.from(new Map(S.sites.map(s=>[s.client,s.company])));
 const side=nav.map(g=>`<section><h4>${local(g)}</h4>${g[2].map(([id,en,arab,ic])=>`<button data-act="go" data-key="${id}" title="${esc(t(en,arab))}" ${id===page?'aria-current="page"':''}>${icon(ic)}<span>${t(en,arab)}</span>${id==='alerts'&&unread()?'<b>'+unread()+'</b>':''}</button>`).join('')}</section>`).join('');
 const w=S.w;
 return `<div class="cy-layout ${collapsed?'cy-collapsed':''} ${drawer?'cy-open':''}">
 <aside class="cy-side"><a href="#home">${icon('back')}<span>${t('Back to admin','العودة إلى الإدارة')}</span></a><nav aria-label="${t('Cyber Intelligence','الأمن السيبراني')}">${side}</nav></aside>
 ${drawer?'<button class="cy-shade" data-act="menu" aria-label="Close"></button>':''}
 <main class="cy-main" ${drawer?'inert':''}><header class="cy-head"><button class="cy-btn" aria-label="${t('Toggle navigation','القائمة')}" data-act="menu" aria-expanded="${matchMedia('(max-width:1000px)').matches?drawer:!collapsed}">${icon('menu')}</button>
 <div class="cy-brand">${icon('shield')}<div><strong>CEREVIK <span>Cyber Intelligence</span></strong><small>${t('Cybersecurity & Digital Protection','الأمن السيبراني والحماية الرقمية')}</small></div></div>
 <div class="cy-utils"><button data-act="mode" class="cy-mode ${mode}" title="${t('Switch data mode','تبديل وضع البيانات')}">${mode==='demo'?'DEMO DATA':t('Real data','بيانات حقيقية')} ${icon('go')}</button>
 ${b('lang',ar?'EN':'عربي')}<button class="cy-btn" data-act="go" data-key="alerts" aria-label="${title('alerts')}">${icon('bell')}${unread()||''}</button>
 <span class="cy-profile" title="CEO · Alvin Jampazar">AJ</span></div></header>
 <div class="cy-content"><div class="cy-row cy-title"><div><small>${esc(w.company)} <i> / </i> ${esc(w.domain)}</small><h2>${title(page)}</h2></div><div class="cy-actions">
 ${b('report',t('Generate report','إنشاء تقرير'),'','','file',!S.authorized)}${b('review',t('Run security review','تشغيل مراجعة الأمان'),'','cy-primary','shield',!S.authorized)}</div></div>
 <div class="cy-scope">${select('client',t('Client','العميل'),clients,pick.client,true)}
 ${select('site',t('Website','الموقع'),S.sites.filter(s=>s.client===pick.client).map(s=>[s.site,s.domain]),pick.site,true)}
 ${select('days',t('Activity range','مدة النشاط'),[7,30,90,365].map(n=>[n,t('Last '+n+' days','آخر '+n+' يوماً')]),range,true)}
 <div class="cy-sync"><small>${t('Last synchronization','آخر مزامنة')}</small><strong>${w.sync?.success?stamp(w.sync.success):label('disconnected')}</strong></div>${b('refresh',t('Refresh','تحديث'),'','','refresh')}</div>
 ${S.local&&mode==='real'?note(t('Local preview. No live account or provider is connected. Use test records only.','معاينة محلية دون ربط بحساب أو مزوّد فعلي. استخدم سجلات تجريبية فقط.')):''}
 <p role="status" data-status>${esc(notice)}</p>
 ${!S.authorized?`<div class="cy-banner">${pill(statusOf(w))}${go('domains',t('Manage authorization','إدارة التفويض'))}</div>`:''}
 ${body}</div></main></div><dialog aria-labelledby="cy-dialog-title"></dialog>`;
}

const colors=['#ff838b','#f6aa72','#efce77','#8ab9ff','#93a4b6'];
const grade=v=>v==null?label('insufficient'):v>=90?t('Strong','قوي'):v>=75?t('Good','جيد'):v>=60?t('Needs improvement','يحتاج تحسيناً'):v>=40?t('Weak','ضعيف'):t('Urgent review','مراجعة عاجلة');
const metrics=()=>S.summary;
function scoreCard(){
 const {score,coverage,assessed}=metrics();
 return box(t('Security configuration score','تقييم إعدادات الأمان'),`<button class="cy-meter" data-act="score"><svg viewBox="0 0 164 164" aria-hidden="true"><circle cx="82" cy="82" r="70"/><circle cx="82" cy="82" r="70" pathLength="100" stroke-dasharray="${score||0} 100" transform="rotate(-90 82 82)"/></svg><span><strong>${score??'—'}</strong> / 100</span></button>
 <div class="cy-center"><b>${grade(score)}</b><p>${assessed} ${t('controls assessed','ضابطاً تم تقييمه')}</p></div><div class="cy-row cy-coverage"><span>${label('coverage')}</span><b>${coverage}%</b></div><progress value="${coverage}" max="100"></progress>`,b('score',t('Details','التفاصيل'),'','cy-link'),'cy-score');
}
function timeline(series,metric='score'){
 const data=recent(series).filter(r=>r[metric]!=null).sort((a,b)=>a.at-b.at);
 if(!data.length)return empty();
 const span=range*day,points=data.map(r=>[Math.round(36+499*(r.at-S.now+span)/span),160-1.4*r[metric]]);
 const d=points.map(([x,y])=>x+','+y).join(' '),mx=points.at(-1)[0];
 return `<svg class="cy-line" viewBox="0 0 550 182" role="img" aria-label="${esc(data.map(r=>date(r.at)+' '+r[metric]).join(', '))}" dir="ltr">
 <defs><linearGradient id="cy-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#54dbb3" stop-opacity=".22"/><stop offset="1" stop-color="#54dbb3" stop-opacity=".01"/></linearGradient></defs>
 ${[0,25,50,75,100].map(n=>`<text x="2" y="${164-1.4*n}">${n}</text><path stroke="#2a373b" stroke-dasharray="3 5" d="M36 ${160-1.4*n}H539"/>`).join('')}
 <polygon points="${points[0][0]},160 ${d} ${mx},160" fill="url(#cy-fill)"/><polyline fill="none" stroke="#52dfb3" stroke-width="2.8" stroke-linejoin="round" points="${d}"/>
 ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4.2" fill="#131d20" stroke="#68e1bd" stroke-width="2"><title>${date(data[i].at)} · ${data[i][metric]}</title></circle>`).join('')}</svg>
 <div class="cy-row cy-axis" dir="ltr"><span>${date(S.now-span)}</span><span>${date(S.now-span/2)}</span><span>${date(S.now)}</span></div>`;
}
function coverageRows(){
 return metrics().breakdown.map(c=>`<button data-act="category" data-key="${c.cat}" class="cy-bar"><span>${cat(c.cat)}</span><progress value="${c.assessed}" max="${c.n||1}"></progress><b>${c.assessed}/${c.n}</b></button>`).join('')||empty();
}
function scoreDetails(){
 const m=metrics();
 modal(t('How the score works','طريقة الحساب'),note(t('A pass earns 1, attention earns ½ and failure earns 0. Each category weight is divided equally among applicable controls. The score is earned weight divided by assessed weight, × 100. Unknown and expired evidence only reduce coverage. Not applicable controls are excluded.','النجاح نقطة، والانتباه نصف نقطة، والفشل صفر. يوزع وزن الفئة بالتساوي على الضوابط المنطبقة. الدرجة هي الوزن المكتسب مقسوماً على الوزن المقيّم × ١٠٠. الأدلة المجهولة والمنتهية تقلل التغطية فقط. تُستبعد الضوابط غير المنطبقة.'))+
 table([t('Category','الفئة'),t('Weight','الوزن'),t('Assessed / eligible','المقيّم / المنطبق'),t('Points','النقاط')],m.breakdown.map(c=>[b('category',cat(c.cat),c.cat,'cy-link'),c.weight+'%',c.assessed+'/'+c.n,c.earned]))+
 pair(label('coverage'),m.coverage+'%')+pair(t('Score','الدرجة'),m.score??label('insufficient'))+note(t('Coverage is assessed weight ÷ eligible weight. At least 60% is required. This is configuration evidence, not a guarantee, penetration test or certification.','التغطية هي نسبة الوزن المقيّم من المنطبق. الحد الأدنى ٦٠٪. التقييم خاص بالإعدادات ولا يمثل ضماناً أو اختبار اختراق أو شهادة.')));
}
function eventsBox(firewall=false){
 const ev=recent(S.rows.events),available=mode==='demo'||S.w.sync?.data?.analytics;
 const series=new Map();
 for(const e of ev){
  const key=firewall?e.action:iso(e.at);
  series.set(key,(series.get(key)||0)+e.count);
 }
 const max=Math.max(...series.values(),1);
 return box(title(firewall?'traffic':'events'),(series.size?`<div class="cy-bars">${[...series].slice(0,14).map(([k,v])=>`<div class="cy-bar"><span>${esc(firewall?k:date(k))}</span><progress value="${v}" max="${max}"></progress><b>${v}</b></div>`).join('')}</div>`:note(available?t('No events returned.','لم ترد أحداث.'):label('unavailable')))+note(t('Sampled activity by observed day and action. Up to 100 rows per sync, not a total attack count.','عينة من النشاط حسب اليوم والإجراء، حتى ١٠٠ سجل في المزامنة، ولا تمثل إجمالي الهجمات.')),go(firewall?'events':'traffic'));
}
const tiny=(title,value,key,ic,tone='')=>`<button class="cy-tile" data-act="metric" data-key="${key}"><span>${title}</span>${icon(ic)}<strong data-tone="${tone}">${esc(value)}</strong></button>`;
const resolution=()=>S.rows.findings.filter(f=>f.status==='Resolved').length;
function dashboard(){
 const all=S.rows.findings,open=all.filter(pending),r=S.rows,s=S.summary;
 const sev=C.risks.slice(0,4).map(k=>open.filter(f=>f.severity===k).length);
 const activeSites=S.sites.filter(w=>w.client===pick.client&&w.authorized&&!w.paused&&!w.archived&&(!w.expires||w.expires>=today())&&w.lastScore?.assessed&&(!w.lastScore.until||w.lastScore.until>=today()));
 const stat=k=>label(s.list.find(x=>x.id===k)?.result||'unknown');
 const evt=mode==='demo'||S.w.sync?.data?.analytics?recent(r.events).reduce((v,e)=>v+e.count,0):'—';
 const tasks=r.remediation_tasks.filter(x=>!x.completed).length;
 return `<div class="cy-tiles">${tiny(t('Protected websites¹','المواقع المشمولة¹'),activeSites.length,'manage','globe')}
 ${tiny(t('Critical findings','نتائج حرجة'),sev[0],'Critical','alert','Critical')}
 ${tiny(t('High priority','أولوية مرتفعة'),sev[1],'High','flag','High')}
 ${tiny(t('Pending actions','الإجراءات المعلقة'),tasks,'tasks','list')}</div>
 <div class="cy-feature">${scoreCard()}${box(t('Security posture history','تطور حالة الأمان'),timeline(r.scores)+`<div class="cy-legend"><i></i>${t('Recorded scores · full scope','درجات مسجلة · نطاق كامل')}</div>`,go('history',t('View reviews','عرض المراجعات')))}</div>
 <div class="cy-two">${box(t('Open findings by severity','النتائج المفتوحة حسب الخطورة'),`<div class="cy-stack">${sev.map((v,i)=>v?`<span style="background:${colors[i]};flex:${v}"></span>`:'').join('')}</div>`+sev.map((v,i)=>`<button class="cy-severity" data-act="metric" data-key="${C.risks[i]}"><i style="background:${colors[i]}"></i>${label(C.risks[i])}<b>${v}</b>${icon('go')}</button>`).join('')+pair(t('Resolved / unresolved','محلول / غير محلول'),resolution()+' / '+(all.length-resolution())),go('findings',t('All findings','كل النتائج')))}
 ${box(t('Protection coverage','تغطية الحماية'),coverageRows(),go('checklist',t('View controls','عرض الضوابط')))}</div>
 <div class="cy-tiles cy-more">${tiny(label('Medium'),sev[2],'Medium','flag','Medium')}${tiny(label('Low'),sev[3],'Low','flag','Low')}${tiny(label('Resolved'),resolution(),'Resolved','check','pass')}${tiny(title('events'),evt,'events','activity')}
 ${tiny(t('Certificate','الشهادة'),stat('certificate'),'tls','lock')}${tiny(t('Firewall','الجدار الناري'),stat('waf'),'firewall','shield')}${tiny(t('Backups','النسخ الاحتياطية'),stat('backups'),'backup','server')}${tiny(title('alerts'),unread(),'alerts','bell')}</div>
 <div class="cy-two">${eventsBox()}${eventsBox(true)}${notificationBox(4)}${changeBox()}</div>
 ${comparison()}${note(t('¹ Sites with a current authorized review and assessed controls for this client. Coverage describes available evidence. Counts of findings show current work. The date filter applies to history and activity.','¹ مواقع للعميل بمراجعة مصرح بها وضوابط مقيّمة. التغطية تخص الأدلة المتاحة. النتائج تعكس العمل الحالي. مرشح التاريخ مخصص للسجل والنشاط.'))}`;
}
const comparison=()=>box(t('Client security comparison','مقارنة أمان العملاء'),table([t('Client','العميل'),t('Website','الموقع'),t('Last review','آخر مراجعة'),t('Score','الدرجة'),label('coverage')],S.sites.map(s=>{
 const fresh=s.lastScore&&(!s.lastScore.until||s.lastScore.until>=today())&&(!s.expires||s.expires>=today())&&!s.paused;
 return [esc(s.company),b('site',s.domain,s.site,'cy-link'),date(s.lastScore?.at),fresh?s.lastScore.score??'—':'—',fresh?s.lastScore.coverage+'%':'—'];
})),go('manage'));
function notificationBox(n=300){
 const items=recent(S.rows.notifications).slice(0,n);
 return box(title('alerts'),items.map(i=>`<div class="cy-item">${icon('bell')}<div><b>${esc(label(i.kind))}</b><small>${esc(C.controls[i.ref]?cn(i.ref):i.ref)} · ${date(i.at)}</small></div>${i.read?icon('check'):b('read',t('Mark read','قرأت'),i.id,'cy-link')}</div>`).join('')||empty(),go(n===4?'alerts':'preferences'));
}
function changeBox(){
 const history=recent(S.rows.integrations).filter(i=>i.changed?.length).map(i=>[i.at,i.changed.map(k=>C.controls[k]?cn(k):k).join(', ')]);
 for(const row of recent(S.rows.evidence))if(row.kind!=='provider')history.push([row.at,cn(row.control)+' · '+label(row.result)]);
 return box(title('changes'),table([t('Date','التاريخ'),t('Configuration record','سجل الإعداد')],history.sort((a,b)=>b[0]-a[0]).slice(0,page==='home'?5:100).map(([at,name])=>[date(at),esc(name)])),go('history'));
}
function history(){
 return box(title('history'),table([t('Date','التاريخ'),t('Mode','النمط'),t('Score','الدرجة'),label('coverage'),label('controls')],recent(S.rows.reviews).map(v=>[stamp(v.at),b('past',label(v.kind),v.id,'cy-link'),v.score??'—',v.coverage+'%',v.assessed])))+box(t('Review trend','اتجاه المراجعات'),timeline(S.rows.scores));
}
function reviewModal(){
 const scope=S.w.grant.scope;
 modal(t('Run security review','تشغيل مراجعة الأمان'),form('review',select('kind',t('Review mode','نمط المراجعة'),['quick','full','custom'],'quick',true)+note(t('Quick uses saved evidence. Full refreshes approved connections and evaluates the entire authorized scope. Custom uses selected categories from saved records.','السريعة تستخدم الأدلة المحفوظة، والشاملة تحدّث الاتصالات المعتمدة وتقيّم النطاق المصرح به، والمخصصة تستخدم الفئات المحددة من السجل.'))+
 `<fieldset data-custom hidden>${scope.map(k=>check('categories',k,cat(k))).join('')}</fieldset>`+pair(t('Source','المصدر'),mode==='demo'?'DEMO DATA':label(connection()))+note(t('Reviews never probe a website or modify settings.','لا تنفذ المراجعات فحوصات خارجية ولا تغير الإعدادات.')),t('Run security review','تشغيل المراجعة')));
}
function reviewResult(r){
 const snapshot=S.rows.reviews.find(x=>x.id===r.id)||r;
 modal(label('summary'),pill(r.score==null?'attention':'pass',grade(r.score))+
 pair(t('Score','الدرجة'),r.score??'—')+pair(label('coverage'),r.coverage+'%')+pair(label('controls'),r.assessed)+pair(t('Data source','مصدر البيانات'),label(connection()))+
 (snapshot.stages||[]).map(s=>pair(label(s.name),(s.state?label(s.state)+' · ':'')+stamp(s.at))).join('')+
 table([label('controls'),t('Result','النتيجة')],(snapshot.results||[]).map(([id,result])=>[cn(id),pill(result)]))+go('findings'));
}
const labels={
 company:['Company name','اسم الشركة'],name:['Website name','اسم الموقع'],domain:['Domain','النطاق'],ref:['Client reference','مرجع العميل'],industry:['Industry','القطاع'],country:['Country','الدولة'],contact:['Contact person','جهة الاتصال'],email:['Contact email','بريد التواصل'],hosting:['Hosting provider','مقدم الاستضافة'],provider:['Provider','المزود'],package:['Service package','باقة الخدمة'],notes:['Internal notes','ملاحظات داخلية'],requestedExpiry:['Requested authorization expiry','انتهاء التفويض المطلوب'],frequency:['Frequency','التكرار'],
 scope:['Approved scope','النطاق المعتمد'],source:['Evidence reference','مرجع الدليل'],responsible:['Responsible person','المسؤول'],until:['Next review','المراجعة القادمة'],verified:['Last verified','آخر تحقق'],result:['Status','الحالة'],issuer:['Certificate issuer','جهة إصدار الشهادة'],validFrom:['Valid from','صالح من'],expires:['Expiration date','تاريخ الانتهاء'],renewal:['Automatic renewal','التجديد التلقائي'],enforcement:['Enforcement','الفرض'],minimum:['Minimum TLS','الحد الأدنى لـ TLS'],encryption:['Encryption','التشفير'],registrar:['Registrar','المسجل'],lock:['Transfer lock','قفل النقل'],senders:['Authorized senders','المرسلون المعتمدون'],selectors:['DKIM selectors','محددات DKIM'],policy:['Policy','السياسة'],success:['Last success','آخر نجاح'],failure:['Last failure','آخر إخفاق'],retention:['Retention','الاحتفاظ'],next:['Next backup','النسخة القادمة'],tested:['Last restore test','آخر اختبار استعادة'],nextTest:['Next test','الاختبار القادم'],recovery:['Recovery documentation','وثائق الاستعادة'],inventory:['Account inventory reference','مرجع جرد الحسابات'],inactive:['Inactive accounts','الحسابات غير النشطة'],applications:['Approved applications','التطبيقات المعتمدة'],active:['Active sessions','الجلسات النشطة'],updated:['Last update','آخر تحديث'],
 description:['Description','الوصف'],improvement:['Recommended improvement','التحسين المقترح'],benefit:['Business benefit','الفائدة'],assigned:['Assigned person','المكلّف'],effort:['Estimated effort','الجهد المتوقع'],verification:['Verification requirements','متطلبات التحقق'],due:['Due date','الاستحقاق'],impact:['Business impact','الأثر على الأعمال'],category:['Category','الفئة'],severity:['Severity','الخطورة'],priority:['Priority','الأولوية'],summary:['Resolution summary','ملخص الحل'],lessons:['Lessons learned','الدروس المستفادة'],escalation:['Authorized escalation contact','جهة التصعيد المخولة'],ownership:['Ownership verification reference','مرجع التحقق من الملكية'],reference:['Service authorization reference','مرجع تفويض الخدمة'],zone:['Zone','النطاق'],analytics:['Analytics','الإحصائيات'],dns:['DNS records','سجلات النطاق'],enabled:['Enabled rules','قواعد مفعلة'],total:['Total rules','إجمالي القواعد'],txtSample:['TXT records sampled','عينة سجلات TXT'],spfRecords:['SPF records','سجلات SPF'],dkimRecords:['DKIM TXT records','سجلات DKIM النصية'],dmarcRecords:['DMARC records','سجلات DMARC'],since:['Since','منذ'],sampledRows:['Activity samples','عيّنات النشاط'],limit:['Sample limit','حد العينة']
};
const txt=k=>labels[k]?local(labels[k]):label(k);
const input=(k,v='',type='text',required=false,attrs='')=>field(k,txt(k),v,type,required,attrs);
function websiteModal(edit=false){
 const w=edit?S.w:{frequency:30,requestedExpiry:''},current=S.w;
 modal(edit?t('Edit website','تعديل الموقع'):t('Add website','إضافة موقع'),form(edit?'profile':'add',
 (edit?pair(txt('domain'),w.domain):select('clientChoice',t('Workspace','المساحة'),[['',t('New client','عميل جديد')],[current.client,current.company]],'',true)+
 split(input('company','','text',true)+input('ref','','text',true)+input('domain','','text',true)+check('internal','1',t('My website','موقعي')))+
 note(mode==='demo'?t('Use fictional details and a .example domain.','استخدم بيانات تجريبية ونطاق .example.'):t('New sites require separate ownership and scope verification.','تتطلب المواقع الجديدة تحققاً منفصلاً من الملكية والنطاق.')))+
 split(['name','industry','country','contact','email','hosting','provider'].map(k=>input(k,w[k],k==='email'?'email':'text',k==='name')).join('')+
 select('package',txt('package'),[['',t('Unassigned','غير معين')],...C.packages],w.package)+
 select('frequency',t('Review frequency','تكرار المراجعة'),[7,14,30,60,90,180,365].map(n=>[n,n+t(' days',' يوماً')]),w.frequency)+input('requestedExpiry',w.requestedExpiry,'date'))+
 pair(t('Authorization','التفويض'),edit?label(statusOf(w)):label('pending'))+input('notes',w.notes,'area')));
}
function authorizeModal(){
 const w=S.w,g=w.grant||{};
 modal(t('Document authorization','توثيق التفويض'),form('authorize',pair(txt('domain'),w.domain)+input('ownership',g.ownership,'text',true)+input('reference',g.reference,'text',true)+
 input('expires',g.expires||w.requestedExpiry,'date',true,'min="'+today()+'"')+'<fieldset><legend>'+txt('scope')+'</legend>'+C.keys.map(k=>check('scope',k,cat(k),g.scope?.includes(k))).join('')+'</fieldset>'+
 check('provider','1',t('Explicit permission to read the approved Cloudflare zone and its domain records','تفويض صريح لقراءة منطقة Cloudflare المعتمدة وسجلاتها'),g.provider)+
 check('confirm','1',t('I verified ownership and the documented scope.','تحققت من الملكية والنطاق الموثق.'),false,true),t('Record authorization','حفظ التفويض')));
}
function websites(){
 const list=S.sites.filter(s=>page==='mine'?s.internal:page==='clients'?!s.internal:true);
 const w=S.w;
 return box(title(page),table([txt('company'),txt('domain'),txt('result'),txt('expires')],list.map(s=>[esc(s.company),b('site',s.domain,s.site,'cy-link'),pill(statusOf(s)),date(s.expires)])),b('add',t('Add website','إضافة موقع'),'','cy-primary','plus'))+
 split(box(w.name,pair(txt('domain'),w.domain)+['ref','country','industry','hosting','provider','package','contact','email','notes'].map(k=>pair(txt(k),w[k])).join('')+pair(txt('frequency'),w.frequency+t(' days',' يوماً')),b('profile',t('Edit website','تعديل الموقع'),'','cy-link'))+
 box(t('Authorization record','سجل التفويض'),pill(statusOf(w))+pair(txt('ownership'),w.grant?.ownership)+pair(txt('reference'),w.grant?.reference)+pair(txt('scope'),w.grant?.scope.map(cat).join(', '))+pair(txt('expires'),date(w.grant?.expires))+
 `<div class="cy-actions">${b('authorize',t('Verify & authorize','تحقق وفوّض'))}${w.grant?b('disconnect',t('Disconnect','فصل')):''}${!w.archived?b('archive',t('Archive','أرشفة')):''}</div>`))+
 box(t('Authorization history','تاريخ التفويض'),table([t('Date','التاريخ'),txt('reference'),txt('expires')],S.rows.authorizations.map(a=>[date(a.at),esc(a.reference||a.action),date(a.expires)])));
}
const sectionIds={email:['spf','dkim','dmarc'],dns:['dnssec','registrar'],headers:['headers','csp','cookies'],data:['privacy'],firewall:['waf','bots'],accounts:['connections','accounts']};
const categoryKey=()=>({email:'dns',data:'backup',firewall:'cloud',headers:'web',accounts:'access'}[page]||page);
const datum=v=>typeof v==='boolean'?t(v?'Yes':'No',v?'نعم':'لا'):typeof v==='number'&&v>1e11?stamp(v):v;
function evidenceModal(id){
 const c=C.controls[id];
 modal(cn(id),form('evidence',note(t('Use a dated, approved record. Enter a reference and configuration facts only. Do not enter passwords, tokens or raw logs.','استخدم سجلاً معتمداً ومؤرخاً. أدخل مرجعاً وحقائق الإعداد فقط دون كلمات مرور أو مفاتيح أو سجلات خام.'))+
 split(select('kind',t('Source type','نوع المصدر'),['owner','export','report','admin'])+select('result',txt('result'),['attention','failed','pass','na']))+
 split(input('source','','text',true)+input('responsible','','text',true)+input('verified',today(),'date',true,'max="'+today()+'"')+input('until',iso(S.now+S.w.frequency*day),'date',true))+
 split(c.fields.map(k=>input(k,'',['validFrom','expires','success','failure','next','tested','nextTest','updated'].includes(k)?'date':'text')).join(''))+
 check('confirm','1',t('I verified this result and its supporting evidence.','تحققت من هذه النتيجة وأدلتها.'),false,true),t('Save evidence','حفظ الدليل'),id));
}
function detail(id){
 const c=C.controls[id],r=S.summary.list.find(x=>x.id===id),e=r?.e;
 modal(cn(id),pill(r?.result||'unknown')+pill(c.severity)+pair(txt('category'),cat(c.cat))+pair(txt('impact'),local(c.impact))+pair(t('Recommended control','الضابط الموصى به'),local(c.action))+
 pair(t('Evidence source','مصدر الدليل'),e?label(e.kind)+' · '+e.source:'—')+pair(txt('responsible'),e?.responsible)+pair(txt('verified'),date(e?.verified))+pair(txt('until'),date(e?.until))+
 c.fields.map(k=>pair(txt(k),e?.meta?.[k])).join('')+
 b('evidence',t('Record evidence','إضافة دليل'),id,'cy-primary','plus',!S.authorized||!r)+
 box(t('Evidence history','سجل الأدلة'),table([txt('verified'),txt('result'),txt('source')],S.rows.evidence.filter(v=>v.control===id).map(v=>[date(v.verified),pill(v.result),esc(v.source)]))));
}
function allControls(){
 const k=page==='checklist'?selectedCat:categoryKey();
 const ids=sectionIds[page]||Object.keys(C.controls).filter(i=>!k||C.controls[i].cat===k);
 const body=ids.map(id=>{
  const r=S.summary.list.find(x=>x.id===id),c=C.controls[id];
  return [b('detail',cn(id),id,'cy-link'),r?pill(r.result):t('Out of scope','خارج النطاق'),pill(c.severity),esc(r?.e?.source||'—'),date(r?.e?.verified),date(r?.e?.until),b('evidence',t('Add evidence','إضافة دليل'),id,'cy-link','',!r||!S.authorized)];
 });
 const pairs=ids.flatMap(id=>C.controls[id].fields.map(key=>pair(txt(key),latest(id)?.meta[key])));
 const cert=latest('certificate')?.meta.expires;
 if(page==='tls'&&cert)pairs.push(pair(t('Days remaining','الأيام المتبقية'),Math.round((Date.parse(cert)-Date.parse(today()))/day)));
 const account=S.accounts;
 const extra=['access','accounts'].includes(page)&&account?box(t('CEREVIK access records','سجلات الدخول'),pair(t('MFA required at sign-in','المصادقة المتعددة عند الدخول'),datum(account.mfa))+pair(txt('active'),account.sessions)+pair(t('Admin inventory','حسابات الإدارة'),account.members.join(', '))):'';
 const info=Object.entries(S.w.sync?.data||{}).filter(([id])=>ids.includes(id)||id==='dns'&&k==='dns').flatMap(([id,v])=>typeof v==='object'?Object.entries(v).map(([key,val])=>pair(txt(key),datum(val))):[pair(cn(id),v)]);
 const log=S.rows.evidence.filter(e=>ids.includes(e.control));
 const categorySelect=page==='checklist'?select('cat',txt('category'),[['',t('All categories','كل الفئات')],...C.keys.map(k=>[k,cat(k)])],k,true):'';
 return extra+box(title(page),table([label('controls'),txt('result'),txt('severity'),txt('source'),txt('verified'),txt('until'),''],body)+note(t('Select a control for impact, recommended action and evidence history. A dash means no available record.','اختر ضابطاً لعرض الأثر والتوصية وسجل الأدلة. الشرطة تعني عدم توفر سجل.')),categorySelect)+
 (pairs.length?box(t('Configuration records','سجلات الإعدادات'),split(pairs.join(''))):'')+
 (info.length?box(t('Provider observations','ملاحظات المزود'),split(info.join(''))+note(t('Record counts and enabled features alone do not demonstrate protection.','أعداد السجلات والخصائص المفعلة وحدها لا تثبت فعالية الحماية.'))):'')+
 (page==='email'?box(t('Mail authentication coverage','تغطية مصادقة البريد'),pair(label('coverage'),S.summary.list.filter(x=>ids.includes(x.id)&&['pass','attention','failed'].includes(x.result)).length+' / 3')+note(t('SPF lists senders, DKIM signs messages and DMARC tells recipients how to handle mismatches.','يحدد SPF المرسلين ويوقع DKIM الرسائل وتحدد DMARC كيفية التعامل مع عدم التطابق.'))):'')+
 box(t('Verification history','سجل التحقق'),table([txt('verified'),label('controls'),txt('result'),txt('source')],recent(log).map(e=>[date(e.verified),cn(e.control),pill(e.result),esc(e.source)])));
}
function integrations(){
 const w=S.w,sync=w.sync||{},services=sync.services||{};
 const watcher=b('watch',w.watch?t('Pause monitoring','إيقاف المراقبة'):t('Monitor on open','راقب عند الفتح'),'','','activity',!S.authorized||!w.watch&&mode==='real'&&connection()!=='connected');
 return box('Cloudflare',pill(connection(),connection()==='failed'?label('sync'):label(connection()))+
 pair(txt('domain'),w.domain)+pair(t('Client ID','معرّف العميل'),w.client)+pair(t('Website ID','معرّف الموقع'),w.site)+
 pair(t('Last successful zone sync','آخر مزامنة ناجحة للنطاق'),stamp(sync.success))+
 note(t('Read only. The server must have an approved zone ID and a scoped token. Results are cached for five minutes. Monitoring runs on demand.','للقراءة فقط. يلزم معرّف المنطقة ورمز مصرح به على الخادم. تخزن النتائج مؤقتاً لخمس دقائق. المراقبة عند الطلب.'))+
 table([t('Service','الخدمة'),txt('result')],Object.entries(services).map(([k,v])=>[esc(C.controls[k]?cn(k):txt(k)),pill(v,v==='failed'?label('sync'):label(v))]),note(mode==='demo'?t('Fictional records only.','سجلات تجريبية فقط.'):label('unavailable'))),
 b('sync',t('Sync now','مزامنة الآن'),'','cy-primary','refresh',!S.authorized||mode==='real'&&!w.grant?.provider))+
 box(t('Monitoring','المراقبة'),(w.watch?pill('active'):'')+note(t('After a successful connection, enable read-only checks when opening this workspace, at most once per hour. There is no background service.','بعد نجاح الاتصال فعّل فحوصات القراءة عند فتح مساحة العمل مرة واحدة كل ساعة على الأكثر. لا توجد خدمة في الخلفية.'))+watcher)+
 box(t('Sync history','سجل المزامنة'),table([t('Date','التاريخ'),txt('result'),t('Changes','التغييرات')],S.rows.integrations.map(r=>[stamp(r.at),pill(r.state),esc(r.changed.join(', ')||'—')])));
}
function filtered(){
 const rows=S.rows.findings.filter(f=>(!filter.status||f.status===filter.status)&&(!filter.severity||f.severity===filter.severity)&&(!filter.cat||f.category===filter.cat)&&(!filter.open||pending(f))&&(!filter.q||[cn(f.control),f.id,f.source,f.assigned,cat(f.category)].join(' ').toLowerCase().includes(filter.q.toLowerCase())));
 const val=r=>order==='severity'?C.risks.indexOf(r.severity):order==='finding'?cn(r.control):r[order];
 return rows.sort((a,b)=>(desc?-1:1)*String(val(a)).localeCompare(String(val(b)),undefined,{numeric:true}));
}
const ref=id=>id.slice(0,8).toUpperCase();
function findings(){
 const rows=filtered(),count=rows.length,all=[['',t('All','الكل')]];
 const controls=`<form class="cy-actions cy-filters" data-form="filter">${field('q',t('Search','بحث'),filter.q)}${select('severity',txt('severity'),[...all,...C.risks],filter.severity)}${select('status',txt('result'),[...all,...C.states],filter.status)}${select('cat',txt('category'),[...all,...C.keys.map(k=>[k,cat(k)])],filter.cat)}${check('open','1',t('Open only','المفتوحة فقط'),filter.open)}<button class="cy-btn cy-primary">${t('Filter','تصفية')}</button>${b('reset',t('Clear','مسح'))}</form>`;
 return box(title('findings'),controls+`<div class="cy-actions">${select('order',t('Sort by','الترتيب'),['severity','finding','identified','due','assigned','status'].map(k=>[k,k==='status'?txt('result'):k==='identified'?t('Date','التاريخ'):txt(k)]),order,true)}${b('direction',desc?'↓':'↑')}${note(count+' '+t('findings','نتائج'))}</div>`+
 table([t('Finding','النتيجة'),txt('severity'),txt('result'),txt('assigned'),txt('due'),'ID',t('Client','العميل'),txt('domain'),txt('category'),txt('impact'),txt('source'),t('Identified','الاكتشاف'),t('Actions','إجراءات')],
 rows.slice(offset,offset+10).map(f=>[b('finding',cn(f.control),f.id,'cy-link'),pill(f.severity),pill(f.status),esc(f.assigned),date(f.due),ref(f.id),esc(S.w.company),esc(S.w.domain),cat(f.category),local(C.controls[f.control].impact),esc(f.source),date(f.identified),b('finding',t('Manage','إدارة'),f.id)]))+
 `<div class="cy-actions">${b('prev',t('Previous','السابق'),'','','',!offset)} ${1+offset/10} / ${Math.max(1,Math.ceil(count/10))} ${b('next',t('Next','التالي'),'','','',offset+10>=count)}</div>`,b('csv','CSV','','','download',!count||!S.authorized));
}
const taskFor=id=>S.rows.remediation_tasks.find(t=>t.finding===id);
function findingModal(id,taskOnly=false){
 const f=S.rows.findings.find(f=>f.id===id),c=C.controls[f.control],task=taskFor(id);
 const authorized=S.authorized&&S.w.grant.scope.includes(c.cat);
 const change=f.status!=='Resolved'&&authorized?form('finding',split(input('assigned',f.assigned,'text',true)+input('due',f.due,'date',true))+
 select('status',txt('result'),[['',t('Keep status','إبقاء الحالة')],'Open','Under Review','Accepted Risk','False Positive'],'')+field('note',t('Decision notes','ملاحظات القرار'),'','area'),t('Save assignment','حفظ الإسناد'),id):'';
 const next=!task?'':f.status==='Resolved'||['False Positive','Accepted Risk'].includes(f.status)?'reopen':
 task.approval==='draft'?'request':task.approval==='requested'?'approve':f.status==='In Progress'?'submit':f.status==='Awaiting Verification'?'verify':'start';
 const steps=task?box(title('tasks'),pill(task.approval)+['description','improvement','benefit','priority','assigned','effort','due','verification'].map(k=>pair(txt(k),task[k])).join('')+
 (authorized?`<div class="cy-actions">${next==='submit'?b('evidence',t('Record new evidence','إضافة دليل جديد'),c.id):''}${b('step',label(next),id,'cy-primary')}${next==='verify'?b('reopen',label('reopen'),id):''}</div>`+
 form('taskNote',field('note',t('Notes','ملاحظات'),'','area',true),label('note'),id):'')+
 table([t('Time','الوقت'),t('Action','الإجراء'),txt('notes')],task.history.map(h=>[stamp(h.at),esc(label(h.action)),esc(h.note)]))):authorized&&f.status!=='Resolved'?b('newTask',label('createTask'),id,'cy-primary','plus'):'';
 modal(cn(c.id)+' · '+ref(id),pill(f.severity)+pill(f.status)+pair(txt('impact'),local(c.impact))+pair(txt('improvement'),local(c.action))+pair(txt('source'),f.source)+
 b('detail',t('Review evidence','عرض الدليل'),c.id,'cy-link')+(taskOnly?steps+change:change+steps)+
 (f.history?.length?table([t('Time','الوقت'),txt('result'),txt('notes')],f.history.map(h=>[stamp(h.at),pill(h.status),esc(h.note)])):''));
 const nextButton=$('[data-act="step"]');if(nextButton)nextButton.dataset.op=next;
}
function taskForm(id){
 const f=S.rows.findings.find(f=>f.id===id),c=C.controls[f.control];
 modal(label('createTask'),form('createTask',input('description',cn(c.id),'text',true)+input('improvement',local(c.action),'area',true)+input('benefit',local(c.impact),'text',true)+
 split(select('priority',txt('priority'),C.risks,f.severity)+input('assigned',f.assigned,'text',true)+input('effort','','text',true)+input('due',f.due,'date',true))+
 input('verification',t('A new approved passing record after work begins','دليل نجاح جديد ومعتمد بعد بدء العمل'),'area',true),label('createTask'),id));
}
function tasks(){
 const fs=S.rows.findings;
 return box(title('tasks'),note(t('Choose a finding, request approval, record the work and submit new evidence for verification.','حدد نتيجة واطلب الموافقة ووثّق العمل وقدم دليلاً جديداً للتحقق.'))+
 table([label('finding'),txt('priority'),txt('assigned'),txt('due'),t('Approval','الموافقة'),txt('result'),t('Action','الإجراء')],fs.map(f=>{
 const task=taskFor(f.id);return [cn(f.control),pill(task?.priority||f.severity),esc(f.assigned),date(f.due),task?pill(task.approval):'—',pill(f.status),b(task?'task':'newTask',task?t('Open task','فتح المهمة'):label('createTask'),f.id,'cy-link','',!S.authorized||!task&&f.status==='Resolved')];
 })));
}
function incidentForm(id){
 const i=S.rows.incidents.find(r=>r.id===id)||{};
 modal(id?ref(id):t('New incident','حادثة جديدة'),form('incident',
 pair(txt('company'),S.w.company+' · '+S.w.domain)+split(input('category',i.category,'text',true)+field('source',t('Detection source','مصدر الاكتشاف'),i.source,'text',true)+select('severity',txt('severity'),C.risks,i.severity||'Medium')+input('assigned',i.assigned,'text',true)+
 select('containment',t('Containment','الاحتواء'),['investigating','contained','monitoring'],i.containment)+select('recovery',t('Recovery','الاسترداد'),[['pending',t('Pending','معلق')],'recovering','recovered','closed'],i.recovery))+
 input('impact',i.impact,'area',true)+input('escalation',i.escalation)+
 split(input('notes','','area')+input('summary',i.summary,'area')+input('lessons',i.lessons,'area'))+
 split(['triage','contain','restore','notify','learn'].map(k=>check('steps',k,k==='restore'?t('Restore','استعادة'):label(k),i.steps?.includes(k))).join('')),t('Save incident','حفظ الحادثة'),id)+
 (i.timeline?table([t('Time','الوقت'),txt('result'),txt('notes')],i.timeline.map(h=>[stamp(h.at),label(h.state),esc(h.note)])):''));
}
function incidents(){
 return box(title('incidents'),table(['ID',txt('category'),txt('source'),txt('severity'),txt('assigned'),t('Recovery','الاسترداد'),t('Detected','الاكتشاف')],S.rows.incidents.map(i=>[b('incident',ref(i.id),i.id,'cy-link'),esc(i.category),esc(i.source),pill(i.severity),esc(i.assigned),pill(i.recovery),date(i.detected)])),b('incident',t('Record incident','تسجيل حادثة'),'','cy-primary','plus',!S.authorized||!S.w.grant.scope.includes('monitor')));
}
function settings(){
 if(page==='preferences')return box(title(page),form('preferences',note(t('Select alerts to show in this workspace. Reminders are evaluated when the workspace opens or refreshes.','حدد التنبيهات التي تريد عرضها. تُفحص التذكيرات عند فتح المساحة أو تحديثها.'))+
 split(C.alerts.map(k=>check('alerts',k,label(k),!S.settings.muted.includes(k))).join(''))+note(t('Email, browser and mobile delivery are not configured. Alerts stay here.','تنبيهات البريد والمتصفح والجوال غير مهيأة. التنبيهات داخلية فقط.'))));
 if(page==='permissions')return box(title(page),pair(t('Owner','المالك'),'Alvin Jampazar · CEO')+pair(t('Access','الوصول'),t('Owner login only','دخول المالك فقط'))+pair(txt('scope'),S.w.grant?.scope.map(cat).join(', '))+note(t('Team delegation is unavailable for Cyber Intelligence.','تفويض الفريق غير متاح في هذه المنصة.'))+go('domains'));
 return split(box(t('Scoring weights','أوزان التقييم'),form('weights',split(C.keys.map(k=>field(k,cat(k)+' %',S.settings.weights[k],'number',true,'min="1" max="100"')).join(''))+note(label('WEIGHTS'))))+
 box(t('Retention','الاحتفاظ بالبيانات'),form('retention',select('retention',t('History retention','الاحتفاظ بالسجل'),[90,180,365,730].map(n=>[n,n+t(' days',' يوماً')]),S.settings.retention))+
 note(t('Manual cleanup removes older reviews, reports, notifications, evidence, events, sync and audit history for this website only. Keep records required for ongoing work.','يزيل التنظيف اليدوي السجلات والأدلة والتقارير القديمة لهذا الموقع فقط. احتفظ بما يلزم للعمل الجاري.'))+b('purge',t('Review cleanup','مراجعة التنظيف'))));
}
function services(){
 const lists=[t('Website review · certificates · checklist · executive report','مراجعة الموقع والشهادات وقائمة الأمان والتقرير التنفيذي'),t('Essential + Cloudflare monitoring · DNS & email · monthly reports · remediation','الأساسية ومراقبة Cloudflare والنطاق والبريد والتقارير الشهرية والمعالجة'),t('Protect + multiple sites · cloud and access reviews · incidents · improvements','الحماية وعدة مواقع ومراجعة السحابة والوصول والحوادث والتحسينات'),t('Custom management · integrations · reports · partners · governance','إدارة مخصصة وتكاملات وتقارير وشركاء وحوكمة'),t('Digital accounts · social checklist · impersonation cases · executive awareness','الحسابات الرقمية والتواصل وحالات الانتحال وتوعية الإدارة')];
 return box(title('packages'),note(t('Workspace price list only. No billing or subscriptions.','قائمة أسعار فقط دون فوترة أو اشتراكات.'))+
 C.packages.map((p,i)=>`<div class="cy-item"><div><b>CEREVIK ${p}</b><small>${lists[i]}</small></div><strong>${esc(S.rows.service_packages.filter(v=>v.name===p).map(v=>v.price+' '+v.currency).join(' · ')||'—')}</strong></div>`).join('')+
 form('price',split(select('package',txt('package'),C.packages)+select('currency',t('Currency','العملة'),C.currencies)+field('price',t('Price','السعر'),'','number',true,'min="0" step=".01"'))));
}
function reports(){
 return box(title('reports'),note(t('Each snapshot is saved privately. Open in English or Arabic for print, PDF or CSV.','تُحفظ كل لقطة بشكل خاص. افتحها بالعربية أو الإنجليزية للطباعة أو تنزيل PDF أو CSV.'))+
 table([t('Reference','المرجع'),t('Report','التقرير'),t('Date','التاريخ'),''],S.reports.map(r=>[ref(r.id),label(r.type),stamp(r.at),b('download',t('Preview','معاينة'),r.id,'cy-link','file',!S.authorized)])));
}
function reportLines(r){
 const unresolved=r.findings.filter(pending).sort((a,b)=>C.risks.indexOf(a.severity)-C.risks.indexOf(b.severity)),completed=r.findings.filter(f=>f.status==='Resolved'),titles=[];
 const heading=value=>titles.push(['#',value]),line=(key,value)=>titles.push([key,value]);
 heading(label(r.type));line(txt('company'),r.company+' · '+r.site);line(txt('domain'),r.domain);
 line(t('Reference','المرجع'),r.id);line(t('Reporting period','فترة التقرير'),date(r.from)+' – '+date(r.at));
 line(t('Report date','تاريخ التقرير'),stamp(r.at));line(txt('scope'),r.scope.map(cat).join(' · '));
 heading(t('Executive summary','الملخص التنفيذي'));
 line(t('Configuration score','تقييم الإعدادات'),(r.score??'—')+' · '+grade(r.score));
 line(label('coverage'),r.coverage+'% · '+r.assessed+' '+label('controls'));
 line(t('Open findings','نتائج مفتوحة'),unresolved.length);
 for(const k of C.risks)line(label(k),r.findings.filter(f=>f.severity===k).length);
 if(['executive','plan','monthly'].includes(r.type)){
   heading(t('Evidence by category','الأدلة حسب الفئة'));
   for(const c of r.breakdown)line(cat(c.cat),c.assessed+' / '+c.n+' · '+c.weight+'% '+t('weight','الوزن'));
 }
 if(r.type==='cloudflare'||r.type==='monthly'){line('Cloudflare',label(r.state));line(t('Synchronized','آخر مزامنة'),stamp(r.synced));line(t('Sampled events','عينة الأحداث'),r.events??label('unavailable'));}
 if(['website','cloudflare','email','monthly'].includes(r.type)){
  heading(label('controls'));for(const f of r.controls)line(cn(f.control),label(f.result));
 }
 if(['incident','monthly'].includes(r.type)){
  heading(title('incidents'));line(t('Recorded incidents','الحوادث المسجلة'),r.incidents.length);
  for(const i of r.incidents)line(ref(i.id),label(i.severity)+' · '+label(i.recovery));
 }
 if(['remediation','plan'].includes(r.type)){
  heading(title('tasks'));line(t('Tasks','المهام'),r.progress.length);
  for(const i of r.progress)line(ref(i.id),label(i.approval)+' · '+date(i.completed||i.due));
 }
 heading(t('Outstanding actions & recommendations','الإجراءات المطلوبة والتوصيات'));
 for(const f of r.controls.filter(f=>['failed','attention','expired'].includes(f.result)&&!r.findings.some(i=>i.control===f.control&&i.status!=='Resolved')))line(cn(f.control),label(f.result)+' · '+local(C.controls[f.control].action));
 for(const f of unresolved)line(label(f.severity)+' · '+cn(f.control),local(C.controls[f.control].action)+' · '+date(f.due));
 if(!unresolved.length)line(t('Next step','الخطوة التالية'),t('Confirm missing evidence and review changes.','راجع التغييرات والأدلة الناقصة.'));
 for(const f of r.findings.filter(f=>['False Positive','Accepted Risk'].includes(f.status)))line(cn(f.control),label(f.status));
 heading(t('Completed improvements','التحسينات المكتملة'));line(label('Resolved'),completed.map(f=>cn(f.control)).join(' · ')||'0');
 line(txt('until'),date(r.next));
 if(!r.complete)line(t('History limit','حد السجلات'),t('Only the latest records in this workspace are included. Historical totals may be incomplete.','أُدرجت أحدث السجلات فقط وقد لا تكون المجاميع التاريخية كاملة.'));
 line(t('Limitations','القيود'),t('Only approved evidence available at the report date is evaluated. Unknown or expired evidence reduces coverage. This is not a guarantee, penetration test or certification.','يشمل التقييم الأدلة المعتمدة المتاحة في تاريخ التقرير. يقلل نقص الأدلة أو انتهاؤها التغطية. لا يمثل ضماناً أو اختبار اختراق أو شهادة.'));
 return titles;
}
const watermark=r=>(r.mode==='demo'?'DEMO DATA · ':'')+t('CONFIDENTIAL','سري');
function showReport(r){
 activeReport=r;
 modal(label(r.type),`<div class="cy-actions">${b('pdf','PDF','','cy-primary','download')}${b('reportCsv','CSV','','','download')}${b('print',t('Print','طباعة'))}${b('reportLang',ar?'English':'العربية')}</div>
 <article class="cy-paper"><img width="155" alt="CEREVIK" src="/assets/brand/cerevik-logo-horizontal-dark.webp"><b>${watermark(r)}</b>
 ${reportLines(r).map(([name,v])=>name==='#'?'<h3>'+esc(v)+'</h3>':pair(name,v)).join('')}</article>`);
}
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
// Paginated A4 snapshots use the browser's shaped Arabic glyphs. Print view keeps selectable text.
async function makePDF(r){
 const logo=new Image();logo.src='/assets/brand/cerevik-logo-horizontal-dark.webp';await logo.decode();await document.fonts.ready;
 const images=[],canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754;
 const g=canvas.getContext('2d'),start=ar?1150:90;
 let y=0;
 const align=()=>{g.direction=ar?'rtl':'ltr';g.textAlign=ar?'right':'left';};
 function newPage(){
  g.fillStyle='#fff';g.fillRect(0,0,1240,1754);g.fillStyle='#051d19';g.fillRect(90,40,286,88);g.drawImage(logo,111,52,245,65);g.fillStyle='#0b6852';g.textAlign='right';g.direction='ltr';g.font='bold 24px sans-serif';g.fillText(watermark(r),1150,99);
  g.fillRect(90,146,1060,3);g.fillRect(90,1640,1060,2);g.font='22px sans-serif';g.fillText('CEREVIK   /   '+ref(r.id)+'   /   '+(images.length+1),1150,1690);
  g.save();g.translate(620,900);g.rotate(-.6);g.textAlign='center';g.fillStyle='rgba(0,85,67,.055)';g.font='bold 88px sans-serif';g.fillText(watermark(r),0,0);g.restore();align();y=184;
 }
 function save(){images.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.92).split(',')[1]),c=>c.charCodeAt(0)));}
 newPage();
 for(const [k,v] of reportLines(r)){
  if(k==='#'&&v===t('Outstanding actions & recommendations','الإجراءات المطلوبة والتوصيات')&&y>900){save();newPage();}
  const h=k==='#',font=h?'bold 33px Arial, sans-serif':'25px Arial, sans-serif';
  g.font=font;let line='';const lines=[];
  for(const w of (h?v:k+'   ·   '+v).split(/\s+/).flatMap(word=>word.match(/.{1,45}/gu)||[])){
   if(g.measureText(line+' '+w).width>1054&&line){lines.push(line);line='';}line+=(line?' ':'')+w;
  }
  lines.push(line);if(y+lines.length*40+(h?92:15)>1620){save();newPage();}
  if(h)y+=18;g.font=font;g.fillStyle=h?'#086449':'#162727';
  for(const value of lines){y+=39;g.fillText(value,start,y,1060);}y+=10;
 }
 save();
 const parts=[],offsets=[0],enc=new TextEncoder();let length=0;
 const push=v=>{const part=typeof v==='string'?enc.encode(v):v;length+=part.length;parts.push(part);};
 function obj(n,...body){offsets[n]=length;push(n+' 0 obj\n');body.forEach(push);push('\nendobj\n');}
 push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 images.forEach((jpg,i)=>{
   const id=3+i*3,cmd='q 595 0 0 842 0 0 cm /P Do Q';
   obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /P '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>');
   obj(id+1,'<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream');
   obj(id+2,'<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream');
 });
 const xref=length,eol=String.fromCharCode(10);push('xref\n0 '+offsets.length+'\n0000000000 65535 f '+eol);
 for(const pos of offsets.slice(1))push(String(pos).padStart(10,'0')+' 00000 n '+eol);
 push('trailer\n<< /Root 1 0 R /Size '+offsets.length+' >>\nstartxref\n'+xref+'\n%%EOF');
 return new Blob(parts,{type:'application/pdf'});
}
function render(){
 if(!S||!active())return;
 let content;
 switch(page){
 case 'home':content=dashboard();break;
 case 'mine':case 'clients':case 'manage':case 'domains':content=websites();break;
 case 'integrations':content=integrations();break;
 case 'alerts':content=notificationBox();break;
 case 'findings':content=findings();break;
 case 'tasks':content=tasks();break;
 case 'incidents':content=incidents();break;
 case 'reports':content=reports();break;
 case 'history':content=history();break;
 case 'changes':content=changeBox();break;
 case 'packages':content=services();break;
 case 'settings':case 'preferences':case 'permissions':content=settings();break;
 case 'events':case 'traffic':content=eventsBox(page==='traffic')+box(t('Provider observations','ملاحظات المزود'),table([t('Hour','الساعة'),txt('source'),t('Action','الإجراء'),t('Count','العدد')],recent(S.rows.events).map(e=>[stamp(e.at),esc(e.source),esc(e.action),e.count])));break;
 case 'activity':case 'audit':content=box(title(page),table([t('Time','الوقت'),t('Account','الحساب'),t('Action','الإجراء')],recent(S.rows.audit_logs).map(x=>[stamp(x.at),'CEO',esc(x.action)])))+(page==='activity'?changeBox()+eventsBox():'');break;
 default:content=allControls();
 }
 $('dialog')?.close();host.dir=ar?'rtl':'ltr';host.lang=ar?'ar':'en';host.innerHTML=shell(content);
 const current=$('.cy-side [aria-current]');if(current&&current.offsetTop>innerHeight-80)$('.cy-side').scrollTop=current.offsetTop-innerHeight/2;
}
function navigate(id){
 page=id;drawer=false;filter={};offset=0;selectedCat='';notice='';render();scrollTo(0,0);
}
async function submit(action,data,follow){
 const result=await api(action,data);
 if(action==='add'){pick=result;page='domains';}
 notice=t('Saved','تم الحفظ');
 await load(action==='add');
 if(action==='review')reviewResult(result.review);
 if(action==='report'){const {report}=await api('download',{id:result.id});showReport(report);}
 if(follow)follow(result);
}
function switchSite(id){
 const s=S.sites.find(w=>w.site===id);pick={site:s.site,client:s.client};
 page='home';filter={};offset=0;selectedCat='';drawer=false;notice='';activeReport=null;
 host.innerHTML='<p data-status role="status"></p>';S=null;
 return run(()=>load());
}
host.addEventListener('change',e=>{
 const el=e.target;if(!el.hasAttribute('data-auto')||busy)return;
 const v=el.value;
 if(el.name==='client')return switchSite(S.sites.find(s=>s.client===v).site);
 if(el.name==='site')return switchSite(v);
 if(el.name==='clientChoice'){
  for(const key of ['company','ref']){const f=$('[name="'+key+'"]');f.value=v?S.w[key]:'';f.readOnly=!!v;}return;
 }
 if(el.name==='kind'){$('[data-custom]').hidden=v!=='custom';return;}
 if(el.name==='cat')selectedCat=v;
 if(el.name==='order')order=v;
 if(el.name==='days')range=Number(v);
 render();
});
host.addEventListener('submit',event=>{
 event.preventDefault();if(busy)return;
 const f=event.target,act=f.dataset.form,key=f.dataset.key,fd=new FormData(f),data=Object.fromEntries(fd);
 for(const k of ['internal','provider','confirm'])if(f.querySelector('input[type=checkbox][name="'+k+'"]'))data[k]=fd.has(k);
 for(const k of ['scope','categories','steps'])if(f.querySelector('[name="'+k+'"]'))data[k]=fd.getAll(k);
 if(act==='filter'){filter=data;offset=0;render();return;}
 run(async()=>{
   if(act==='add')return submit('add',{...data,client:data.clientChoice});
   if(act==='review')return submit(act,data);
   if(act==='weights')return submit('settings',{weights:data});
   if(act==='retention')return submit('settings',{retention:data.retention});
   if(act==='preferences')return submit('settings',{muted:C.alerts.filter(k=>!fd.getAll('alerts').includes(k))});
   if(act==='evidence')return submit(act,{...data,meta:data,control:key},()=>detail(key));
   if(act==='finding'||act==='createTask'||act==='taskNote')return submit(act==='taskNote'?'task':act,{...data,finding:key,op:act==='taskNote'?'note':undefined},()=>findingModal(key,true));
   if(act==='incident')data.id=key;
   if(act==='report')data.days=range;
   return submit(act,data);
 },act==='review'?t('Checking authorization and reviewing evidence…','التحقق من التفويض ومراجعة الأدلة…'):'');
});
host.addEventListener('click',event=>{
 const button=event.target.closest('[data-act]');if(!button||busy)return;
 const {act,key,op}=button.dataset;
 if(act==='close')return $('dialog').close();
 if(act==='retry'){clear();enter();return;}
 if(act==='menu'){if(matchMedia('(max-width:1000px)').matches)drawer=!drawer;else collapsed=!collapsed;render();$(drawer?'.cy-side a':'.cy-head [data-act="menu"]').focus();return;}
 if(act==='go'){navigate(key);return;}
 if(act==='metric'){
   if([...C.risks,'Resolved'].includes(key)){page='findings';offset=0;filter=key==='Resolved'?{status:key}:{severity:key,open:true};render();scrollTo(0,0);}else navigate(key);return;
 }
 if(act==='lang'){ar=!ar;notice='';render();return;}
 if(act==='mode'){
   clear();mode=button.classList.contains('demo')?'real':'demo';enter();return;
 }
 if(act==='site')return switchSite(key);
 if(act==='review')return reviewModal();
 if(act==='score')return scoreDetails();
 if(act==='past')return reviewResult(S.rows.reviews.find(v=>v.id===key));
 if(act==='category'){page='checklist';selectedCat=key;drawer=false;render();scrollTo(0,0);return;}
 if(act==='add'||act==='profile')return websiteModal(act==='profile');
 if(act==='authorize')return authorizeModal();
 if(act==='detail')return detail(key);
 if(act==='evidence')return evidenceModal(key);
 if(act==='finding'||act==='task')return findingModal(key,act==='task');
 if(act==='newTask')return taskForm(key);
 if(act==='incident')return incidentForm(key);
 if(act==='report')return modal(t('Generate report','إنشاء تقرير'),form('report',select('type',t('Report type','نوع التقرير'),C.reportTypes)+note(t('A confidential snapshot will be saved for this website. No email will be sent.','سيتم حفظ تقرير سري لهذا الموقع دون إرسال بريد.')),t('Create snapshot','إنشاء تقرير')));
 if(act==='reportLang'){ar=!ar;render();showReport(activeReport);return;}
 if(act==='print')return run(async()=>{await api('download',{id:activeReport.id});if(activeReport&&active())window.print();});
 if(['reset','prev','next','direction'].includes(act)){
  if(act==='reset'){filter={};offset=0;}if(act==='prev')offset-=10;if(act==='next')offset+=10;if(act==='direction')desc=!desc;
  render();return;
 }
 if(['archive','disconnect','purge'].includes(act)&&!confirm(act==='purge'?t('Permanently remove history over '+S.settings.retention+' days old for this site?','حذف السجل الأقدم من فترة الاحتفاظ لهذا الموقع نهائياً؟'):t('End authorization for this website?','إنهاء التفويض لهذا الموقع؟')))return;
 run(async()=>{
  if(act==='refresh')return load(true);
  if(act==='sync')return submit('sync',{});
  if(act==='watch')return submit('watch',{enabled:!S.w.watch});
  if(act==='read')return submit('read',{id:key});
  if(['archive','disconnect','purge'].includes(act))return submit(act,{confirm:true});
  if(act==='step'||act==='reopen'){
    if(op==='verify'&&!confirm(t('Confirm you checked the new evidence?','هل تحققت من الدليل الجديد؟')))return;
    return submit('task',{op:op||'reopen',confirm:op==='verify',finding:key},()=>findingModal(key,true));
  }
  if(act==='csv')return download(await api('csv',{ids:filtered().map(f=>f.id),lang:ar?'ar':'en'},true),'Cerevik-'+mode+'-findings.csv');
  if(['pdf','reportCsv','download'].includes(act)){
    const {report}=await api('download',{id:key||activeReport.id});
    if(act==='download')return showReport(report);
    const name='CEREVIK-'+mode+'-'+ref(report.id)+(ar?'-ar':'-en');
    if(act==='pdf'){const blob=await makePDF(report);if(active()&&activeReport?.id===report.id)download(blob,name+'.pdf');return;}
    const safe=v=>{let text=String(v??'').replace(/[\x00-\x1f]/g,' ');return '"'+(/^\s*[=+@\-＝＋－＠]/u.test(text)?"'":'')+text.replaceAll('"','""')+'"';};
    const content=[[watermark(report),'CEREVIK'],...reportLines(report)].map(row=>row.map(safe).join(',')).join('\r\n');
    download(new Blob(['\uFEFF',content],{type:'text/csv;charset=utf-8'}),name+'.csv');
  }
 });
});
host.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer){drawer=false;render();$('.cy-head [data-act=menu]').focus();}});
enter();
})();
