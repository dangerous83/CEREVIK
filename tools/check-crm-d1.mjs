// Actual Workers + D1 engine, local loopback only. Requires esbuild and compatible Miniflare 4.
// The only Meta request in this test is an explicit mocked fetch; no production bindings are present.
import assert from 'node:assert/strict';
import { createHash,createHmac,randomBytes } from 'node:crypto';
import { build } from 'esbuild';
import { Miniflare } from 'miniflare';
const ceo=randomBytes(32).toString('hex'),team=randomBytes(32).toString('hex');
const hash=s=>createHash('sha256').update(s).digest('hex');
const contents=`import { handleAnalytics, initialise } from './server/analytics.mjs';
import { handleCRMWebhook } from './server/crm.mjs';
globalThis.fetch=async()=>{throw Error('No external network allowed in this test')};
export default {async fetch(request,env,ctx){
 const u=new URL(request.url),db=env.ANALYTICS_DB;
 if(u.pathname==='/setup'){
   await initialise(db);
   await db.batch([
     db.prepare("INSERT OR REPLACE INTO admin_sessions(token,member,expires) VALUES(?, 'Alvin', ?)").bind('${hash(ceo)}',Date.now()+3600000),
     db.prepare("INSERT OR REPLACE INTO admin_sessions(token,member,expires) VALUES(?, 'Team', ?)").bind('${hash(team)}',Date.now()+3600000),
     db.prepare("INSERT OR REPLACE INTO analytics_meta(key,value) VALUES('lock:members',?)").bind(JSON.stringify({salt:'test',members:[{name:'Alvin',user:'alvin',mark:'x'},{name:'Team',user:'team',mark:'x'}]}))
   ]);return new Response('ready');
 }
 if(u.pathname==='/api/crm-whatsapp')return handleCRMWebhook({request,env});
 return handleAnalytics({request,env,waitUntil:p=>ctx.waitUntil(p)});
}}`;
const bundle=await build({stdin:{contents,resolveDir:process.cwd()},write:false,bundle:true,format:'esm',platform:'browser',target:'es2022'});
const bindings={CRM_WHATSAPP_ENABLE:'true',CRM_META_APP_SECRET:'test-only-crm-secret-123',CRM_META_VERIFY_TOKEN:'test-only-crm-verify-123',CRM_UAE_PHONE_ID:'1000001',CRM_UAE_WABA_ID:'2000001',CRM_UAE_TOKEN:'test-only-token-123'};
const mf=new Miniflare({modules:true,host:'127.0.0.1',port:0,script:bundle.outputFiles[0].text,d1Databases:['ANALYTICS_DB'],compatibilityDate:'2026-06-01',bindings});
try {
 await mf.ready;const HOME='https://www.cerevik.com';assert.equal(await(await mf.dispatchFetch(HOME+'/setup')).text(),'ready');
 const request=async(who,body,qs='')=>mf.dispatchFetch(HOME+'/api/admin/crm'+qs,{method:body?'POST':'GET',headers:{Origin:HOME,'Content-Type':'application/json',Cookie:'__Host-cerevik_admin='+who},body:body?JSON.stringify(body):undefined});
 assert.equal((await request(team)).status,403);
 assert.equal((await request(ceo,{action:'grant',member:'Team',on:true})).status,200);
 const raw=JSON.stringify({object:'whatsapp_business_account',entry:[{id:'2000001',changes:[{field:'messages',value:{metadata:{phone_number_id:'1000001'},contacts:[{wa_id:'15550000000',profile:{name:'Synthetic CRM test'}}],messages:[{id:'wamid.d1-test',from:'15550000000',timestamp:String(Math.floor(Date.now()/1000)),type:'text',text:{body:'Local D1 test only'}}]}}]}]});
 const hook=()=>mf.dispatchFetch(HOME+'/api/crm-whatsapp',{method:'POST',headers:{'Content-Type':'application/json','X-Hub-Signature-256':'sha256='+createHmac('sha256',bindings.CRM_META_APP_SECRET).update(raw).digest('hex')},body:raw});
 const webhooks=await Promise.all([hook(),hook()]);
 assert.deepEqual(webhooks.map(r=>r.status),[200,200]);
 const ls=await(await request(ceo)).json();assert.equal(ls.leads.length,1);
 const id=ls.leads[0].id;assert.equal((await(await request(team,undefined,'?lead='+id)).json()).messages.length,1);
 const claims=await Promise.all([request(ceo,{action:'claim',id}),request(team,{action:'claim',id})]);assert.deepEqual(claims.map(r=>r.status).sort(),[200,409]);
 console.log('PASS: local Workers/D1 transactional webhook deduplication, two simultaneous claim attempts, and CRM permission enforcement.');
} finally {await mf.dispose();}
