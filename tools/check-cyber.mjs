// Node 24, synthetic identities, in-memory SQLite, no network.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { sandbox, hash } from './preview-cyber.mjs';
import { handleAnalytics } from '../server/analytics.mjs';
import { teamSeal } from '../server/lock.mjs';
import { scopeFor, date, day, clean } from '../server/cyber/store.mjs';
import { SCHEMA } from '../server/cyber/schema.mjs';
import { assess, ids, keys, weights, reportTypes, controls } from '../server/cyber/controls.mjs';
import { syncCloudflare } from '../server/cyber/cloudflare.mjs';

const {db,env,session,close,migrate}=await sandbox(), now=Date.now();
await migrate();
assert.deepEqual(SCHEMA,readFileSync('server/cyber/0001.sql','utf8').replace(/^--.*$/gm,'').split(';').map(q=>q.trim()).filter(Boolean),'schema.mjs and 0001.sql');
for(const c of Object.values(controls))for(const v of [...c.name,...c.impact,...c.action])assert.equal(clean(v),v);
const home='https://local.test', later=[], secret=randomBytes(32).toString('hex'), privateNote='INTERNAL ONLY';
globalThis.fetch=async()=>{throw Error('No external calls in tests');};
const dispatch=(request,bindings=env)=>handleAnalytics({request,env:bindings,waitUntil:p=>later.push(p)});
const pass=randomBytes(32).toString('hex'), password=randomBytes(24).toString('hex');
await db.prepare("INSERT OR REPLACE INTO analytics_meta(key,value) VALUES('lock:members',?)").bind(JSON.stringify(await teamSeal([{name:'Alvin',password}]))).run();
await db.prepare('INSERT INTO analytics_limits(key,count,expires) VALUES(?,1,?)').bind('pass:'+hash(pass),now+day).run();
const signed=await dispatch(new Request(home+'/api/admin/login',{method:'POST',
 headers:{Origin:home,Cookie:'__Host-cerevik_pass='+pass,'Content-Type':'application/json'},body:JSON.stringify({password})}));
assert.equal(signed.status,200,'existing owner login');
const owner=signed.headers.get('Set-Cookie').match(/__Host-cerevik_admin=([a-f0-9]+)/)[1];
const team=await session('Team'), old=await session('Alvin'), expired=await session('Alvin',true,now-100);
const pages=async token=>(await(await dispatch(new Request(home+'/api/admin/live',{headers:{Cookie:'__Host-cerevik_admin='+token}}))).json()).may;
assert((await pages(owner)).includes('cyber'));
for(const t of [old,team])assert(!(await pages(t)).includes('cyber'));
const req=(body,token=owner,extra={},bindings=env)=>dispatch(new Request(home+'/api/admin/cyber',{method:'POST',
 headers:{Origin:home,'X-Cerevik-Cyber':'1',Cookie:'__Host-cerevik_admin='+token,'Content-Type':'application/json',...extra},
 body:JSON.stringify({mode:'demo',...body})}),bindings);
async function call(body,status=200,token,extra,bindings){
 const res=await req(body,token,extra,bindings),text=await res.text();
 assert(!text.includes(secret)&&!text.includes(password));
 assert.equal(res.status,status,body.action+' '+(body.op||'')+' '+res.status+' '+(res.status!==200?text.slice(0,80):''));
 assert.match(res.headers.get('Cache-Control'),/no-store/);
 assert.match(res.headers.get('X-Robots-Tag'),/noindex/);
 return res.headers.get('Content-Type').includes('json')?JSON.parse(text):text;
}
const directory={action:'directory'};
for(const [t,status] of [['',401],[expired,401],[old,403],[team,403]])await call(directory,status,t);
await call(directory,403,owner,{Origin:'https://foreign.test'});
await call(directory,403,owner,{'X-Cerevik-Cyber':''});
assert.equal((await dispatch(new Request(home+'/api/admin/cyber'))).status,405);
await call({...directory,mode:'other'},400);
await call({...directory,big:'x'.repeat(33000)},413);
console.log('01/02 PASS owner login, live permissions, spoofed names, expired and foreign requests');

const {onRequest}=await import('../functions/_middleware.js');
const previewHost='https://test.cerevik.pages.dev',previewRequest=new Request(previewHost+'/api/admin/cyber',{method:'POST',headers:{Origin:previewHost,'X-Cerevik-Cyber':'1','Content-Type':'application/json',Cookie:'__Host-cerevik_admin='+owner},body:JSON.stringify({mode:'demo',...directory})});
assert.equal((await onRequest({request:previewRequest.clone(),env})).status,503,'no inherited bindings');
const isolated=await sandbox();
assert.equal((await onRequest({request:previewRequest.clone(),env:{...env,CYBER_PREVIEW_DB:isolated.db}})).status,401,'wrong database session');
isolated.close();
const demo=await call(directory), real=await call({...directory,mode:'real'});
assert.equal(demo.sites.length,2);assert.equal(real.sites.length,1);
assert.equal(real.sites[0].domain,'www.cerevik.com');
const atlas={client:'studio',site:'studio'}, actual={client:'cerevik',site:'cerevik',mode:'real'};
const view=async w=>call({...w,action:'view'});
const pending=await call({action:'add',name:'HQ',company:'Maple',domain:'maple.example',ref:'MAP',frequency:30,notes:privateNote,provider:'Example DNS'});
const pendingView=await view(pending);
assert(!pendingView.authorized);assert.equal(pendingView.w.provider,'Example DNS');
await call({...pending,action:'review',kind:'full'},403);
await call({...pending,action:'sync'},403);
await call({...pending,action:'authorize',ownership:'O',reference:'A',scope:keys,expires:date(now-day),confirm:true},400);
for(const w of [{...pending,mode:'real'},{...pending,client:'studio'},{...actual,mode:'demo'}])await call({...w,action:'view'},404);
assert(!JSON.stringify(await view(atlas)).includes(privateNote));
const grant={...pending,action:'authorize',ownership:'Proof 1',reference:'Signed scope 2',scope:keys,expires:date(now+20*day),confirm:true};
await call(grant);
assert((await view(pending)).authorized);
const store=scopeFor(db,'demo',pending.client,pending.site),a=await store.siteData(),stale=await store.siteData();
await store.save(a,'test');
await assert.rejects(store.save(stale,'stale'),{code:'CONFLICT'});
console.log('03–05 PASS migration repeated, client creation, isolation, authorization, stale writes refused');

const review=(w,kind='quick',extra={})=>call({...w,action:'review',kind,...extra}).then(r=>r.review);
await call({...atlas,action:'watch',enabled:true});assert((await view(atlas)).w.watch);
await call({...atlas,action:'watch',enabled:false});assert(!(await view(atlas)).w.watch);
await call({...actual,action:'watch',enabled:true},403);
const first=await review(atlas),second=await review(atlas,'full');
assert.equal(first.stages.length,7);assert.equal(first.score,second.score);assert.equal(first.coverage,second.coverage);
assert.equal((await review(atlas,'custom',{categories:['web']})).full,false);
assert.equal((await call({...actual,action:'sync'})).state,'disconnected');
assert.equal((await view(actual)).summary.score,null);
assert.equal((await review(actual)).score,null);
const proof={...pending,action:'evidence',kind:'report',control:'https',result:'pass',source:'Ref 21',responsible:'Demo lead',confirm:true,verified:date(now),until:date(now+10*day)};
await call(proof);assert.equal((await review(pending)).score,null);
const all=ids.map(control=>({...proof,control,meta:{}}));
assert.equal(assess(all,keys,weights,now).score,100);
assert.equal(assess(all,keys,weights,now+12*day).score,null);
assert.equal(assess(all.map(e=>({...e,result:'na'})),keys,weights,now).score,null);
await call({...proof,confirm:false},400);
await call({...proof,source:'token: '+secret},400);
console.log('06–08 PASS deterministic reviews, missing credentials, insufficient and expired evidence');

const id='a'.repeat(32),cf={...env,CYBER_CF_ZONE_ID:id,CYBER_CF_READ_TOKEN:secret};
const zone={id,name:'cerevik.com',status:'active'},target=(await view(actual)).w;
let requests=0;
const ok=result=>Response.json({success:true,result});
globalThis.fetch=async(url,opt)=>{
 requests++;const u=new URL(url);
 if(u.origin!=='https://api.cloudflare.com'||opt.redirect!=='error'||opt.headers.Authorization!=='Bearer '+secret)throw Error('provider origin');
 if(u.pathname.endsWith('/graphql')){
   if(opt.method!=='POST'||!JSON.parse(opt.body).query.startsWith('query '))throw Error('read only');
   return Response.json({data:{viewer:{zones:[{firewallEventsAdaptive:[{action:'block',source:'ddos',datetime:new Date(now-30000).toISOString()}]}]}}});
 }
 if(opt.method!=='GET'||!u.pathname.startsWith('/client/v4/zones/'+id))throw Error('restricted path');
 const path=u.pathname.split('/').pop();
 return ok(({[id]:zone,always_use_https:{value:'on'},min_tls_version:{value:'1.2'},ssl:{value:'strict'},
 certificate_packs:[{status:'active',hosts:['*.cerevik.com'],certificates:[{expires_on:date(now+90*day),issuer:'Example CA'}]}],
 dnssec:{status:'active'},dns_records:[{name:zone.name,content:'v=spf1 '+secret}],
 entrypoint:{rules:[{enabled:true}]},bot_management:{fight_mode:true}})[path]);
};
const connected=await call({...actual,action:'sync'},200,owner,{},cf);
assert.equal(connected.state,'connected');const calls=requests;assert.equal(calls,10);
await call({...actual,action:'sync'},200,owner,{},cf);assert.equal(requests,calls);
const cv=await call({...actual,action:'view'},200,owner,{},cf);
assert.equal(cv.w.sync.data.dns.spfRecords,1);assert.equal(cv.rows.events[0].count,1);
assert.equal(cv.summary.list.find(e=>e.id==='certificate').result,'pass');
assert.equal(cv.summary.list.find(e=>e.id==='spf').result,'unknown');
globalThis.fetch=async()=>ok({...zone,name:'wrong.example'});
assert.equal((await syncCloudflare(cf,target,now)).state,'denied');
for(const [status,expected] of [[403,'denied'],[402,'subscription'],[404,'unavailable'],[503,'failed']]){
 globalThis.fetch=async()=>Response.json({errors:[{message:secret}]},{status});
 const data=await syncCloudflare(cf,target,now);assert.equal(data.state,expected);assert(!JSON.stringify(data).includes(secret));
}
console.log('09 PASS simulated Cloudflare zone, settings, TLS, DNS, WAF, bot, analytics, caching and errors');

const f=(await view(atlas)).rows.findings.find(v=>v.control==='mfa'),finding=f.id,due=date(now+5*day);
await call({...atlas,action:'createTask',finding,description:'Review account',improvement:'Confirm policy',benefit:'Integrity',assigned:'Reviewer',
 effort:'One hour',verification:'Current record',priority:'High',due});
const task=(op,extra={},code=200)=>call({...atlas,action:'task',finding,op,...extra},code);
await task('start',{},400);await task('request');await task('approve');await task('start');
await task('note',{note:privateNote});await task('submit',{},400);
await new Promise(r=>setTimeout(r,5));
await call({...proof,...atlas,control:'mfa',source:'Record 98'});
await task('submit');await task('verify',{},400);await task('verify',{confirm:true});
assert.equal((await view(atlas)).rows.findings.find(v=>v.id===finding).status,'Resolved');
await task('reopen');await call({...atlas,action:'finding',finding,assigned:'=1+1',note:privateNote});
const csv=await call({...atlas,action:'csv',ids:[finding]});
assert(csv.includes("'=1+1")&&!csv.includes(privateNote));
const incident={...atlas,action:'incident',assigned:'Internal',category:'Exercise',source:'Owner',impact:'Service',notes:privateNote,severity:'Medium',containment:'contained',recovery:'recovered',steps:['triage']};
await call(incident);const incidentId=(await view(atlas)).rows.incidents[0].id;
await call({...incident,id:incidentId,recovery:'closed'},400);
await call({...incident,id:incidentId,recovery:'closed',summary:'Reviewed',lessons:'Documented'});
assert.equal((await view(atlas)).rows.incidents[0].timeline.length,2);
await call({...atlas,action:'price',package:'CYBER ESSENTIAL',currency:'AED',price:'12.30'});
await call({...atlas,action:'settings',weights:{...weights,web:10}},400);
await call({...atlas,action:'settings',weights,retention:90,muted:['activity']});
const n=(await view(atlas)).rows.notifications[0];await call({...atlas,action:'read',id:n.id});
assert((await view(atlas)).rows.notifications.find(i=>i.id===n.id).read);
console.log('10 PASS approvals, fresh verified evidence, reopen, incident timeline, notifications, prices and settings');
for(const type of reportTypes){
 const {id}=await call({...atlas,action:'report',type,days:30});
 const download={...atlas,action:'download',id};
 const {report}=await call(download);assert.equal(report.type,type);
 assert(!JSON.stringify(report).includes(privateNote));
 await call({...download,...pending},404);
 await call(download,403,team);
}
const report=await call({...pending,action:'report',type:'executive',days:30});
await call({...grant,scope:['access']});
assert.equal((await view(pending)).rows.evidence.length,0);
await call({...pending,action:'download',id:report.id},404);
const expiredGrant=await store.siteData();expiredGrant.grant.expires=date(now-day);
await store.save(expiredGrant,'test expiry');await call({...pending,action:'review',kind:'quick'},403);
await call({...pending,action:'disconnect'});await call({...pending,action:'csv',ids:[]},403);
for(const table of ['websites','integrations','evidence','reports','audit_logs','notifications','events']){
 const rows=await db.prepare('SELECT data FROM cyber_'+table).all();assert(!JSON.stringify(rows).includes(secret));
}
for(const file of ['assets/js/admin-cyber.js','assets/js/admin-cyber.min.js','admin.html'])assert(!/CYBER_CF_READ_|BEGIN PRIVATE KEY/.test(readFileSync(file,'utf8')));
await Promise.all(later);close();
console.log('11/14 PASS eight protected report types, CSV safety, revoked scope and credential isolation');
