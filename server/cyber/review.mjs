import { assess, controls, keys, ids, weights } from './controls.mjs';
import { check, date, day, uid, scopeFor } from './store.mjs';
import { configured, syncCloudflare } from './cloudflare.mjs';
import { limit } from '../guard.mjs';
import { memberNames } from '../lock.mjs';
import { AT_SIGN_IN } from '../phone-code.mjs';

export function authorized(w,now) {
  return Boolean(w.grant && !w.paused && !w.archived && (!w.grant.expires||w.grant.expires>=date(now)));
}
export function gate(w,now,cat){
  check(authorized(w,now)&&(!cat||w.grant.scope.includes(cat)),'AUTHORIZATION',403);
}
export function selection(w,d){
  const cs=d.kind==='custom'?d.categories:w.grant.scope;
  check(Array.isArray(cs)&&cs.length>0&&cs.length<=keys.length&&new Set(cs).size===cs.length&&cs.every(k=>w.grant.scope.includes(k)));
  return cs;
}
export const notify=(store,kind,ref,now,key=uid())=>store.put('notifications',{kind,ref,read:false},key,now);
export const defaults={weights,retention:365,muted:[]};
export async function seed(db,mode,now){
  const demo=mode==='demo';
  for(const [idx,id] of (demo?['studio','orchard']:['cerevik']).entries()){
    const client=id,site=id,store=scopeFor(db,mode,client,site);
    const w={site,client,company:demo?(idx?'Orchard Lab':'Atlas Studio'):'CEREVIK',name:demo?(idx?'Storefront':'Studio site'):'CEREVIK',
      ref:demo?'DEMO-0'+(idx+1):'CEREVIK',domain:demo?id+'.example':'www.cerevik.com',frequency:30,
      hosting:demo?'Example hosting':'Cloudflare Pages',provider:demo?'Example provider':'Cloudflare',internal:!idx,
      grant:{scope:keys,expires:demo?date(now+120*day):'',reference:demo?'Fictional authorization':'Owner workspace · CEREVIK Cyber Intelligence v1',ownership:demo?'Demo':'CEREVIK',at:demo?now-35*day:now,provider:!demo}};
    store.put('authorizations',w.grant,uid(),w.grant.at);
    if(demo){
      const fixed={mfa:'failed',restore:'attention',dmarc:'attention',dependencies:'failed',bots:'attention',roles:'attention'};
      const meta={certificate:{issuer:'Example CA',validFrom:date(now-345*day),expires:date(now+14*day),renewal:'Manual'},
        ssl:{encryption:'strict'},tls:{minimum:'1.2'},https:{enforcement:'on'},dnssec:{provider:'Example DNS'},dmarc:{policy:'p=none'},
        backups:{provider:'Example Vault',frequency:'Daily',success:date(now-day),next:date(now+day),encryption:'AES-256',retention:'30 days'},
        restore:{tested:date(now-125*day),nextTest:date(now-4*day)},spf:{senders:'Example Mail'},accounts:{inventory:'4',inactive:'0'},sessions:{active:'3'}};
      const evidence=ids.filter(k=>!['logging','registrar','updates'].includes(k)).map((control,i)=>({
         id:uid(),control,result:idx?(i%4===0?'attention':'pass'):fixed[control]||'pass',source:'DEMO · '+(i+101),kind:'demo',responsible:'Demo lead',meta:meta[control]||{},
         at:now-day,verified:date(now-day),until:date(now+29*day)
      }));
      // Synthetic fixtures live exclusively in the demo partition.
      for(const row of evidence) store.put('evidence',row,row.id,row.at);
      for(const n of [28,21,14,7,3]){
        const old=assess(evidence.map((e,i)=>({...e,result:i%9===0&&i<n?'failed':e.result})),keys,weights,now-n*day);
        store.put('scores',{score:old.score,coverage:old.coverage,kind:'demo'},uid(),now-n*day);
      }
      for(let i=0;i<14;i++)store.put('events',{action:i%2?'block':'challenge',source:'demo',count:2+(7*i+idx)%11},uid(),now-(i+.5)*day);
      finishReview(store,w,[],evidence,keys,defaults,now-3600000,'quick',[]);
      w.sync={state:'demo',at:now-3600000,success:now-3600000,services:{},data:{waf:{enabled:3,total:4}}};
    }
    try{await store.save(w,'created',now,true,true);}catch(e){if(e.code!=='CONFLICT')throw e;}
  }
}
export function finishReview(store,w,findings,evidence,scope,settings,now,kind,stages,stage=name=>stages.push({name,at:Date.now()})){
  const id=uid(), score=assess(evidence,scope,settings.weights,now,()=>stage('controls'));
  stage('coverage');
  for(const row of score.list){
    const def=controls[row.id];
    store.put('controls',{review:id,result:row.result,evidence:row.e?.id||''},row.id,now);
    if(!['attention','failed','expired'].includes(row.result))continue;
    const prior=findings.find(f=>f.control===row.id&&f.status!=='Resolved');
    if(prior){
      if(prior.evidence!==row.e?.id||prior.result!==row.result){
        prior.evidence=row.e.id;prior.source=row.e.source;prior.result=row.result;
        if(['Accepted Risk','False Positive'].includes(prior.status))prior.status='Under Review';
        store.put('findings',prior,prior.id,now);
      }
      continue;
    }
    const finding={control:row.id,category:def.cat,severity:def.severity,result:row.result,source:row.e.source,evidence:row.e.id,
      identified:now,assigned:row.e.responsible,due:date(now+({Critical:2,High:7,Medium:14,Low:30}[def.severity]||30)*day),status:'Open',id:uid()};
    store.put('findings',finding,finding.id,now);findings.unshift(finding);
    notify(store,'finding',row.id,now);
  }
  stage('recommendations');
  const full=scope.length===w.grant.scope.length;
  const summary={score:score.score,coverage:score.coverage,assessed:score.assessed,kind,scope,full,at:now,id};
  stage('summary');
  store.put('reviews',{...summary,stages,breakdown:score.breakdown,results:score.list.map(r=>[r.id,r.result,r.e?.id||null])},id,now);
  if(full){
    if(w.lastScore?.score!=null && score.score!==w.lastScore.score)notify(store,'score',String(score.score??'—'),now);
    w.lastScore={...summary,until:score.list.map(r=>r.e?.until).filter(Boolean).sort()[0]||''};
    store.put('scores',summary,id,now);
  }
  w.issueCount=findings.filter(f=>!['Resolved','Accepted Risk','False Positive'].includes(f.status)).length;
  return summary;
}
export async function sync(ctx,w,store,rows,now,force=false){
  const {env,db,mode,owner}=ctx;
  gate(w,now);
  if(mode==='demo'){w.sync={data:{},services:{},...w.sync,state:'demo',at:now,success:now,changed:[]};store.put('integrations',w.sync,uid(),now);return;}
  check(w.grant.provider,'PROVIDER_SCOPE',403);
  if(!force&&w.sync?.state==='connected'&&w.sync.at>now-300000&&configured(env,w))return;
  const minute=Math.floor(now/60000);
  if(configured(env,w))check(await limit(db,'cyber-sync:'+ctx.session+':'+minute,5,(minute+1)*60000),'LIMIT',429);
  const r=await syncCloudflare(env,w,now,w.sync?.lastEvents);
  check(!await owner(),'SESSION',403);gate(w,Date.now());
  for(const e of r.evidence){rows.evidence.unshift(e);store.put('evidence',e,e.id,e.at);}
  for(const {at,...e} of r.events)store.put('events',e,uid(),at);
  if(r.events.length)notify(store,'activity',String(r.events.reduce((n,e)=>n+e.count,0)),now);
  const changed=Object.keys(r.data).filter(k=>k!=='analytics'&&w.sync?.data?.[k]!==undefined&&JSON.stringify(r.data[k])!==JSON.stringify(w.sync.data[k]));
  if(changed.length)notify(store,'configuration',changed.join(', '),now);
  if(r.state==='connected'&&Object.values(r.services).some(s=>s==='failed'||s==='denied'))notify(store,'sync','partial',now);
  if(r.state!=='connected')notify(store,r.state==='disconnected'?'disconnected':'sync',r.state,now);
  const success=r.state==='connected'?now:w.sync?.success||null;
  w.sync={at:now,success,state:r.state,services:r.services,data:r.data,changed,lastEvents:r.data.analytics?now:w.sync?.lastEvents||0};
  store.put('integrations',w.sync,uid(),now);
}
export async function adminData(db){
  const names=await memberNames(db);
  const active=await db.prepare('SELECT COUNT(*) AS n FROM admin_sessions WHERE expires>?').bind(Date.now()).first();
  return {members:names||[],sessions:active.n,mfa:AT_SIGN_IN};
}
export async function review(ctx,w,store,rows,settings,d,now){
  const stages=[],stage=(name,state)=>{
    const entry={name,at:Date.now(),state};
    stages.push(entry);ctx.progress?.(entry);
  };
  gate(w,now);stage('authorization');
  const scope=selection(w,d);
  if(d.kind==='full'&&w.grant.provider)await sync(ctx,w,store,rows,now);
  stage('providers',ctx.mode==='demo'?'demo':d.kind!=='full'?'saved':w.sync?.state||'disconnected');
  if(!ctx.env.CYBER_LOCAL&&ctx.mode==='real'&&w.site==='cerevik'&&scope.includes('access')){
    const a=await adminData(ctx.db);
    if(!a.mfa){
      const e={control:'mfa',kind:'admin',source:'CEREVIK · sign-in policy',responsible:'CEO',id:uid(),at:now,result:'attention',meta:{},verified:date(now),until:date(now+day)};
      rows.evidence.unshift(e);store.put('evidence',e,e.id,now);
    }
  }
  const evidence=rows.evidence.filter(e=>scope.includes(controls[e.control].cat));
  stage('evidence');
  const result=finishReview(store,w,rows.findings,evidence,scope,settings,now,d.kind,stages,stage);
  return {...result,stages};
}
