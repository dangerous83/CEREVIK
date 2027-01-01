import { limit } from '../guard.mjs';
import { check,clean,one,uid,date,day,scopeFor,directory } from './store.mjs';
import { prepareCyber } from './schema.mjs';
import { keys,categories,controls,states,risks,packages,reportTypes,assess } from './controls.mjs';
import { configured } from './cloudflare.mjs';
import { adminData,seed,review,sync,authorized,gate,defaults } from './review.mjs';
import { edit,siteInput,reminders,currencies,alerts } from './operations.mjs';

const catalog={keys,categories,controls,states,risks,packages,reportTypes,currencies,alerts};
const recordLimits={evidence:600,findings:500,remediation_tasks:500,notifications:300,incidents:160,events:1000,reviews:100,scores:180,
  integrations:60,authorizations:50,service_packages:25,audit_logs:200,settings:1};
const edits=['authorize','profile','disconnect','archive','settings','read','price','incident','finding','createTask','task','evidence'];
const actions=['directory','add','view','sync','watch','review','report','download','csv','purge',...edits];
const safeCell=v=>{
  let s=String(v??'').replace(/[\x00-\x1f\x7f]/g,' ');
  if(/^\s*[=+@\-＝＋－＠]/u.test(s))s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
};
export function csv(lines) {
  return new Response('\uFEFF'+lines.map(row=>row.map(safeCell).join(',')).join('\r\n'),{headers:{
    'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="cerevik-findings.csv"',
    'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}});
}
const reportScopes={website:['web','app','tls'],cloudflare:['web','tls','dns','cloud','monitor'],email:['dns'],incident:['monitor']};
function report(d,w,rows,settings,now,mode){
  const type=one(d.type,reportTypes);
  const scope=w.grant.scope.filter(k=>!reportScopes[type]||reportScopes[type].includes(k));
  check(scope.length,'AUTHORIZATION',403);
  const assessment=assess(rows.evidence,scope,settings.weights,now);
  const from=now-(type==='monthly'?30:one(d.days,[7,30,90,365]))*day;
  const fs=rows.findings.filter(f=>scope.includes(f.category)&&(f.status!=='Resolved'||f.at>=from));
  const complete=rows.findings.length<recordLimits.findings&&rows.events.length<recordLimits.events&&rows.incidents.length<recordLimits.incidents&&rows.evidence.length<recordLimits.evidence;
  // Only structured labels enter a client report. Evidence notes, identity, raw records and contacts stay private.
  return {mode,type,at:now,from,complete,site:w.name,company:w.company,domain:w.domain,scope,
    next:date(now+w.frequency*day),score:assessment.score,coverage:assessment.coverage,assessed:assessment.assessed,
    findings:fs.map(f=>({id:f.id,control:f.control,status:f.status,severity:f.severity,due:f.due})),
    controls:assessment.list.map(c=>({control:c.id,result:c.result})),
    incidents:scope.includes('monitor')?rows.incidents.filter(i=>i.at>=from).map(i=>({id:i.id,severity:i.severity,recovery:i.recovery})):[],
    events:scope.includes('monitor')&&(w.sync?.data?.analytics||mode==='demo')?rows.events.filter(e=>e.at>=from).reduce((s,e)=>s+e.count,0):null,
    state:w.sync?.state||'disconnected',synced:w.sync?.success,breakdown:assessment.breakdown,
    progress:rows.remediation_tasks.filter(t=>fs.some(f=>f.id===t.finding)).map(t=>({id:t.finding,completed:t.completed||null,approval:t.approval,due:t.due}))};
}
async function dispatch(ctx,d){
  const {owner,db,env,mode}=ctx,now=Date.now(), action=one(d.action,actions);
  let sites=await directory(db,mode);
  if(action==='directory'){
    if(!sites.length){await seed(db,mode,now);sites=await directory(db,mode);}
    return {sites,catalog,now,mode};
  }
  if(action==='add'){
    const w=siteInput(d),existing=d.client?sites.find(s=>s.client===d.client):null;
    if(d.client)check(existing&&w.ref===existing.ref&&w.company===existing.company,'MISSING',404);
    if(mode==='demo')check(/\.(example|test|invalid)$/.test(w.domain),'DEMO_DOMAIN');
    if(mode==='real')check(!/\.(example|test|invalid|localhost)$/.test(w.domain),'DOMAIN');
    const site=uid(),client=existing?.client||uid();
    w.site=site;w.client=client;w.grant=null;
    const store=scopeFor(db,mode,client,site);
    await store.save(w,'created',now,true,!existing);
    return {client,site};
  }
  const selected=sites.find(s=>s.site===d.site&&s.client===d.client);
  check(selected,'MISSING',404);
  const store=scopeFor(db,mode,selected.client,selected.site),w=await store.siteData();
  if(action==='download'){
    gate(w,now);
    const snap=await store.read('reports',clean(d.id,60,true));
    check(snap&&snap.scope.every(k=>w.grant.scope.includes(k)),'MISSING',404);
    await store.save(w,'download · '+snap.id);
    return {report:snap};
  }
  const rows=await store.many(recordLimits),settings=rows.settings[0]||defaults;
  const authorizedNow=authorized(w,now);
  if(action==='view'&&w.watch&&authorizedNow&&(!w.sync?.at||w.sync.at<=now-3600000)){
    await sync(ctx,w,store,rows,now);
    await store.save(w,'monitor');
    return dispatch(ctx,d);
  }
  // Revocation removes access to historical evidence too. The grant and audit trail remain manageable.
  const scope=authorizedNow?w.grant.scope:[];
  const permitted=k=>scope.includes(k);
  rows.evidence=rows.evidence.filter(e=>permitted(controls[e.control]?.cat));
  rows.findings=rows.findings.filter(f=>permitted(f.category));
  const allowedFindings=new Set(rows.findings.map(f=>f.id));
  rows.remediation_tasks=rows.remediation_tasks.filter(t=>allowedFindings.has(t.finding));
  if(!permitted('monitor'))rows.events=rows.incidents=[];
  if(action==='view'){
    rows.reviews=rows.reviews.filter(r=>r.scope.every(permitted));
    rows.scores=rows.scores.filter(r=>(r.scope||keys).every(permitted));
    rows.integrations=rows.integrations.filter(r=>w.grant?.provider&&authorizedNow&&r.at>=w.grant.at);
    const reports=await db.prepare("SELECT id,at,json_extract(data,'$.type') AS type,json_extract(data,'$.scope') AS scope FROM cyber_reports WHERE mode=? AND client=? AND site=? ORDER BY at DESC LIMIT 100").bind(...store.args).all();
    if(reminders(store,w,rows,now))await store.save(w,null);
    if(!authorizedNow){w.sync=null;w.lastScore=null;w.issueCount=0;}
    const summary=assess(rows.evidence,scope,settings.weights,now);
    const accounts=!env.CYBER_LOCAL&&mode==='real'&&w.site==='cerevik'&&authorizedNow&&scope.includes('access')?await adminData(db):null;
    rows.notifications=rows.notifications.filter(n=>!settings.muted.includes(n.kind)&&
      (['authorization','disconnected'].includes(n.kind)||authorizedNow&&n.at>=w.grant.at));
    return {w,sites,settings,summary,local:env.CYBER_LOCAL===true,rows,reports:reports.results.filter(r=>JSON.parse(r.scope).every(permitted)),accounts,now,authorized:authorizedNow,
      connected:mode==='real'&&authorizedNow&&!!w.grant.provider&&configured(env,w)};
  }
  if(action==='csv'){
    gate(w,now);
    const index=d.lang==='ar'?1:0;
    const lines=[index?['الوضع','المرجع','العميل','الموقع','الفئة','الخطورة','النتيجة','الأثر','المصدر','التاريخ','المسؤول','الاستحقاق','الحالة','التوصية']:
      ['Mode','ID','Client','Website','Category','Severity','Finding','Impact','Source','Identified','Assigned','Due','Status','Action']];
    check(Array.isArray(d.ids)&&d.ids.length<=500);
    for(const f of rows.findings.filter(f=>d.ids.includes(f.id)&&w.grant.scope.includes(f.category))){
      const c=controls[f.control];
      lines.push([mode==='demo'?'DEMO DATA':'CONFIDENTIAL',f.id,w.company,w.domain,categories[c.cat][index],f.severity,c.name[index],c.impact[index],
        f.source==='Cloudflare'?'Cloudflare':'Owner evidence',date(f.identified),f.assigned,f.due,f.status,c.action[index]]);
    }
    await store.save(w,'csv');return csv(lines);
  }
  let result={},trim=0,entry=action;
  if(action==='review'){
    const kind=one(d.kind,['quick','full','custom']);
    result.review=await review(ctx,w,store,rows,settings,d,now);entry+=' · '+kind;
  }else if(action==='watch'){
    gate(w,now);check(typeof d.enabled==='boolean');
    if(d.enabled)check(mode==='demo'||(w.grant.provider&&configured(env,w)&&w.sync?.state==='connected'),'PROVIDER_SCOPE',403);
    w.watch=d.enabled;entry=d.enabled?'monitor on':'monitor off';
  }else if(action==='sync'){
    await sync(ctx,w,store,rows,now);result.state=w.sync?.state;
  }else if(action==='report'){
    gate(w,now);const snapshot=report(d,w,rows,settings,now,mode);
    result.id=store.put('reports',snapshot,uid(),now);entry+=' · '+result.id;
  }else if(action==='purge'){
    check(d.confirm===true);trim=now-settings.retention*day;
  }else{
    await edit(store,w,rows,settings,d,now);
    if(['finding','task','createTask'].includes(action))entry+=' · '+(action==='task'?d.op+' · ':'')+d.finding;
    if(action==='evidence')entry+=' · '+d.control;
  }
  check(!await owner(),'SESSION',403);
  await store.save(w,entry,Date.now(),false,false,trim);
  return result;
}

export async function handleCyber(context) {
  const {request,db,owner,session,json}=context;
  if(request.method!=='POST')return json({error:'METHOD'},405);
  if(request.headers.get('Origin')!==new URL(request.url).origin||request.headers.get('Sec-Fetch-Site')==='cross-site'||request.headers.get('X-Cerevik-Cyber')!=='1')return json({error:'ORIGIN'},403);
  if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return json({error:'INVALID'},415);
  const no=await owner();if(no)return json({error:'SESSION'},no);
  await prepareCyber(db); // Only the owner gets this far.
  const slot=Math.floor(Date.now()/60000);
  if(!await limit(db,'cyber:'+session+':'+slot,120,(slot+1)*60000))return json({error:'LIMIT'},429);
  const max=32768;
  if(+request.headers.get('Content-Length')>max)return json({error:'SIZE'},413);
  try {
    const reader=request.body?.getReader(),decoder=new TextDecoder();let bytes=0,raw='';
    check(reader);
    while(true){const {value,done}=await reader.read();if(done)break;bytes+=value.length;check(bytes<=max,'SIZE',413);raw+=decoder.decode(value,{stream:true});}
    const d=JSON.parse(raw+decoder.decode());check(d&&typeof d==='object'&&!Array.isArray(d));
    const mode=one(d.mode,['demo','real']);
    if(d.action==='review'&&request.headers.get('Accept')==='application/x-ndjson'){
      // Stream stage labels only. The summary follows a successful commit and a fresh session check.
      const enc=new TextEncoder();
      const body=new ReadableStream({async start(controller){
        let open=true;
        const send=obj=>{try{controller.enqueue(enc.encode(JSON.stringify(obj)+'\n'));}catch{open=false;}};
        try{
          const result=await dispatch({...context,mode,progress:stage=>send({stage})},d);
          check(!await owner(),'SESSION',403);
          send({result});
        }catch(err){send({error:err.status&&/^[A-Z_]+$/.test(err.code)?err.code:'STORAGE'});}
        finally{if(open)try{controller.close();}catch{}}
      }});
      return new Response(body,{headers:{'Content-Type':'application/x-ndjson','Cache-Control':'private, no-store, no-transform','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}});
    }
    const out=await dispatch({...context,mode},d);
    check(!await owner(),'SESSION',403);
    return out instanceof Response?out:json(out);
  }catch(err){
    if(err.status&&/^[A-Z_]+$/.test(err.code))return json({error:err.code},err.status);
    if(err instanceof SyntaxError)return json({error:'INVALID'},400);
    return json({error:/no such table: cyber/.test(err.message)?'MIGRATION':'STORAGE'},503);
  }
}
