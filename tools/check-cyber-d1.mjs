// Optional Workers + D1 integration check. In-memory, loopback only. Run with esbuild and Miniflare installed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomBytes,createHash } from 'node:crypto';
import { build } from 'esbuild';
import { Miniflare } from 'miniflare';

const sql=readFileSync('server/cyber/0001.sql','utf8').split(';').map(s=>s.trim()).filter(Boolean);
const cookie=randomBytes(32).toString('hex'),id=createHash('sha256').update(cookie).digest('hex');
const contents=`import {onRequest} from './functions/api/[[path]].js';
export default {async fetch(request,env,ctx){
 const db=env.ANALYTICS_DB;
 if(request.method==='GET'){
   const expiry=Date.now()+60000;
   await db.batch([
     db.prepare("CREATE TABLE IF NOT EXISTS analytics_limits(key TEXT PRIMARY KEY,count INTEGER,expires INTEGER)"),
     db.prepare("CREATE TABLE IF NOT EXISTS admin_sessions(token TEXT PRIMARY KEY,member TEXT,expires INTEGER)"),
     db.prepare("INSERT OR REPLACE INTO admin_sessions VALUES(?, 'Alvin', ?)").bind('${id}',expiry),
     db.prepare("INSERT OR REPLACE INTO analytics_limits VALUES(?, 1, ?)").bind('cyber:owner:${id}',expiry)
   ]);
   if(new URL(request.url).searchParams.has('migrate'))await db.batch(${JSON.stringify(sql)}.map(s=>db.prepare(s)));
   return new Response('ready');
 }
 return onRequest({request,env,waitUntil:p=>ctx.waitUntil(p)});
}}`;
const bundle=await build({stdin:{contents,resolveDir:process.cwd()},write:false,bundle:true,format:'esm',platform:'browser',target:'es2022'});
const mf=new Miniflare({modules:true,host:'127.0.0.1',port:0,script:bundle.outputFiles[0].text,
 d1Databases:['ANALYTICS_DB'],compatibilityDate:'2026-06-01'});
try{
 const home='http://localhost',url=home+'/api/admin/cyber';
 await mf.ready;
 const migrate=async()=>assert.equal(await(await mf.dispatchFetch(url+'?migrate')).text(),'ready');
 await mf.dispatchFetch(url); // sessions only: the page makes its own tables
 async function call(action,auth=true,more={}){
   const r=await mf.dispatchFetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Cerevik-Cyber':'1',Origin:home,
     Cookie:auth?'__Host-cerevik_admin='+cookie:''},
     body:JSON.stringify({mode:'demo',action,site:'studio',client:'studio',kind:'quick',type:'executive',days:30,...more})});
   assert.equal(r.status,auth?200:401,action);
   return r.json();
 }
 await call('directory',false);
 assert.equal((await call('directory')).sites.length,2);
 const score=(await call('view')).summary.score;
 assert.equal((await call('review')).review.score,score);
 const {id}=await call('report');
 await migrate();
 assert.equal((await call('view')).reports[0].id,id);
 assert.equal((await call('download',true,{id})).report.score,score);
 console.log('PASS Workers API, tables made on first opening, migration on top of them, session enforcement, demo, review and durable report snapshot');
}finally{await mf.dispose();}
