import { check, clean, fields, one, iso, date, day, uid } from './store.mjs';
import { weights, keys, controls, ids, risks, states, packages, evaluate, attestation } from './controls.mjs';
import { gate,notify,defaults } from './review.mjs';
export const alerts=['certificate','authorization','backup','restore','overdue','disconnected','sync','activity','configuration','score','finding','review'];
export const currencies=['AED','USD','SAR','SGD','PHP'];
export function siteInput(d,w={}){
  const v=fields(d,['name','industry','country','contact','email','hosting','provider','notes']);
  check(v.name&&(!v.email||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)));
  const requestedExpiry=iso(d.requestedExpiry,true);
  if(!w.site){
    const domain=clean(d.domain,250,true).toLowerCase();
    check(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain),'DOMAIN');
    Object.assign(w,{domain,ref:clean(d.ref,60,true),company:clean(d.company,120,true),internal:d.internal===true});
  }
  return Object.assign(w,v,{frequency:one(Number(d.frequency),[7,14,30,60,90,180,365]),package:one(d.package||'',['',...packages]),requestedExpiry});
}
export function grant(store,w,d,now){
  const scope=d.scope;
  check(d.confirm===true&&Array.isArray(scope)&&scope.length&&scope.length<=keys.length&&new Set(scope).size===scope.length&&scope.every(k=>keys.includes(k)),'AUTHORIZATION');
  const expires=iso(d.expires);check(expires>=date(now),'AUTHORIZATION');
  w.grant={scope,expires,provider:d.provider===true,ownership:clean(d.ownership,150,true),reference:clean(d.reference,150,true),at:now};
  w.paused=false;w.archived=false;w.watch=false;w.sync=null;w.lastScore=null;w.issueCount=0;
  store.put('authorizations',w.grant,uid(),now);
}
export async function edit(store,w,rows,settings,d,now){
  const action=d.action;
  if(action==='authorize'){grant(store,w,d,now);return;}
  if(action==='profile'){siteInput(d,w);return;}
  if(action==='archive'||action==='disconnect'){
    w.archived=action==='archive';w.paused=true;w.grant=null;w.watch=false;w.sync=null;w.lastScore=null;
    store.put('authorizations',{action},uid(),now);notify(store,'disconnected',w.domain,now);return;
  }
  if(action==='read'){
    const n=await store.read('notifications',clean(d.id,125,true));check(n,'MISSING',404);
    n.read=true;store.put('notifications',n,n.id,n.at);return;
  }
  if(action==='settings'){
    const next={...settings};
    if(d.weights){
      const values=keys.map(k=>Number(d.weights[k]));
      check(values.every(v=>Number.isInteger(v)&&v>0)&&values.reduce((s,v)=>s+v,0)===100,'WEIGHTS');
      next.weights=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));w.lastScore=null;
    }
    if(d.retention)next.retention=one(Number(d.retention),[90,180,365,730]);
    if(d.muted){check(Array.isArray(d.muted)&&d.muted.length<=alerts.length);next.muted=d.muted.map(k=>one(k,alerts));}
    store.put('settings',next,'prefs',now);return;
  }
  if(action==='price'){
    const name=one(d.package,packages),currency=one(d.currency,currencies),price=Number(d.price);
    check(Number.isFinite(price)&&price>=0&&price<=1e8&&/^\d{1,9}(\.\d{1,2})?$/.test(String(d.price)));
    store.put('service_packages',{name,currency,price},name+'-'+currency,now);return;
  }
  gate(w,now);
  if(action==='evidence'){
    const row=attestation(d,now);
    gate(w,now,controls[row.control].cat);
    const prev=rows.evidence.find(e=>e.control===row.control);
    if(prev&&prev.result!==row.result)notify(store,'configuration',row.control,now);
    store.put('evidence',row,row.id,now);return;
  }
  if(action==='incident'){
    gate(w,now,'monitor');
    const old=d.id?await store.read('incidents',clean(d.id,60,true)):null;
    if(d.id)check(old,'MISSING',404);
    const v=fields(d,['category','source','assigned','impact','notes','summary','lessons','escalation']);
    check(v.category&&v.source&&v.assigned&&v.impact);
    v.severity=one(d.severity,risks);v.containment=one(d.containment,['investigating','contained','monitoring']);
    v.recovery=one(d.recovery,['pending','recovering','recovered','closed']);
    v.steps=['triage','contain','restore','notify','learn'].filter(k=>d.steps?.includes(k));
    if(v.recovery==='closed')check(v.summary&&v.lessons,'RESOLUTION');
    v.detected=old?.detected||now;
    v.timeline=[...(old?.timeline||[]),{at:now,state:v.recovery,containment:v.containment,note:v.notes}].slice(-80);
    store.put('incidents',v,old?.id||uid(),now);return;
  }
  const f=rows.findings.find(x=>x.id===d.finding);
  check(f,'MISSING',404);gate(w,now,f.category);
  const task=rows.remediation_tasks.find(t=>t.finding===f.id);
  const note=clean(d.note,480);
  if(action==='finding'){
    if(d.status){
      const next=one(d.status,['Open','Under Review','False Positive','Accepted Risk']);
      check(f.status!=='Resolved'&&(!['Accepted Risk','False Positive'].includes(next)||note),'RESOLUTION');
      f.status=next;
    }
    if(d.assigned)f.assigned=clean(d.assigned,80,true);
    if(d.due)f.due=iso(d.due);
    if(task){task.assigned=f.assigned;task.due=f.due;task.history=[...task.history,{at:now,action,note}].slice(-120);store.put('remediation_tasks',task,task.id,now);}
  }else if(action==='createTask'){
    check(!task&&f.status!=='Resolved','CONFLICT',409);
    const t=fields(d,['description','improvement','benefit','assigned','effort','verification']);
    check(Object.values(t).every(Boolean));t.priority=one(d.priority,risks);t.due=iso(d.due);
    f.due=t.due;f.assigned=t.assigned;f.status='Under Review';
    store.put('remediation_tasks',{...t,approval:'draft',finding:f.id,created:now,history:[{action,at:now}]},uid(),now);
  }else if(action==='task'){
    check(task,'MISSING',404);
    const op=one(d.op,['note','request','approve','start','submit','verify','reopen']);
    if(op==='note')check(note);
    if(op==='request'){check(task.approval==='draft');task.approval='requested';}
    if(op==='approve'){check(task.approval==='requested');task.approval='approved';}
    if(op==='start'){check(task.approval==='approved'&&['Open','Under Review'].includes(f.status));f.status='In Progress';task.started=now;}
    if(['submit','verify'].includes(op)){
      const e=rows.evidence.find(r=>r.control===f.control);
      check(e&&e.at>task.started&&e.verified>=date(task.started)&&evaluate(e,now)==='pass'&&e.id!==f.evidence&&task.approval==='approved','EVIDENCE');
      if(op==='submit'){check(f.status==='In Progress');task.proof=e.id;f.status='Awaiting Verification';}
      else{check(f.status==='Awaiting Verification'&&task.proof===e.id&&d.confirm===true,'EVIDENCE');f.status='Resolved';task.completed=now;}
    }
    if(op==='reopen'){check(['Resolved','Accepted Risk','False Positive','Awaiting Verification'].includes(f.status));f.status='Open';task.approval='draft';task.proof=null;task.completed=null;}
    task.history=[...task.history,{at:now,action:op,note}].slice(-120);
    store.put('remediation_tasks',task,task.id,now);
  }else check(false,'INVALID');
  f.history=[...(f.history||[]),{at:now,status:f.status,action:action==='task'?d.op:action,note}].slice(-100);
  store.put('findings',f,f.id,now);
  w.issueCount=rows.findings.filter(x=>!['Resolved','Accepted Risk','False Positive'].includes(x.status)).length;
}
export function reminders(store,w,rows,now){
  let count=0;
  const remind=(kind,ref,base)=>{
    const id=kind+'-'+base;
    if(rows.notifications.some(n=>n.id===id))return;
    const item={id,kind,ref,at:now,read:false};
    rows.notifications.unshift(item);store.put('notifications',item,id,now);count++;
  };
  function due(kind,when){
    if(!when)return;
    const days=Math.round((Date.parse(when)-Date.parse(date(now)))/day);
    const mark=[0,1,3,7,14,30].find(n=>days<=n);
    if(mark!==undefined)remind(kind,when,when+'-'+mark);
  }
  due('authorization',w.grant?.expires);
  const latest=id=>rows.evidence.find(e=>e.control===id)?.meta;
  due('certificate',latest('certificate')?.expires);
  const b=latest('backups'),r=latest('restore');
  if(b?.failure&&(!b.success||b.failure>b.success))remind('backup',b.failure,b.failure);
  if(r?.nextTest&&r.nextTest<=date(now))remind('restore',r.nextTest,r.nextTest);
  for(const t of rows.remediation_tasks)if(!t.completed&&t.due<date(now))remind('overdue',t.due,t.id+'-'+t.due);
  if(w.lastScore&&w.lastScore.at+w.frequency*day<now)remind('review',date(w.lastScore.at+w.frequency*day),w.lastScore.id);
  return count;
}
