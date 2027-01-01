// Local-only preview and test harness. Never imported by Pages. No provider or production bindings.
import { memoryBucket } from './reach-bucket.mjs';
import { reachPublic } from '../server/reach-public.mjs';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes,createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFileSync,chmodSync } from 'node:fs';
import { join,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { handleAnalytics,initialise } from '../server/analytics.mjs';
import { ensureEnquiries } from '../server/enquiries.mjs';
import { SEAL } from '../server/admin-seal.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
const asset=file=>readFileSync(join(root,file));
const random=()=>randomBytes(32).toString('hex');
export const hash=s=>createHash('sha256').update(s).digest('hex');
export async function sandbox(persist=false){
  // Same prepared statements as D1. Use local SQLite for an offline, dependency-free preview.
  const sql=new DatabaseSync(persist?join(homedir(),'.cerevik-cyber-preview.sqlite'):':memory:');
  if(persist)chmodSync(join(homedir(),'.cerevik-cyber-preview.sqlite'),0o600);
  const db={
    prepare(query){
      let values=[];
      const execute=(method)=>{
        const stmt=sql.prepare(query);
        if(/\?\d/.test(query))return stmt[method](Object.fromEntries(values.map((v,i)=>[String(i+1),v])));
        return stmt[method](...values);
      };
      return {bind(...args){values=args;return this;},first:async()=>execute('get')||null,
        _batch:()=>({results:execute('all')}),all:async()=>({results:execute('all')}),run:async()=>({meta:execute('run')})};
    },
    async batch(items){sql.exec('BEGIN');try{const r=items.map(i=>i._batch());sql.exec('COMMIT');return r;}
      catch(error){sql.exec('ROLLBACK');throw error;}}
  };
  await ensureEnquiries(db);
  await db.prepare("INSERT OR IGNORE INTO analytics_meta(key,value) VALUES('lock:taken',?)").bind(JSON.stringify([SEAL.iv])).run();
  await initialise(db);
  const migrate=()=>db.batch(asset('server/cyber/0001.sql').toString('utf8').split(';').map(q=>q.trim()).filter(Boolean).map(q=>db.prepare(q)));
  await migrate();
  const session=async(name,owner=false,until=Date.now()+8*3600000)=>{
    const token=random();
    await db.prepare('INSERT INTO admin_sessions(token,member,expires) VALUES(?,?,?)').bind(hash(token),name,until).run();
    if(owner)await db.prepare('INSERT INTO analytics_limits(key,count,expires) VALUES(?,1,?)').bind('cyber:owner:'+hash(token),until).run();
    return token;
  };
  return {db,migrate,session,env:{ANALYTICS_DB:db,CYBER_LOCAL:true},close:()=>sql.close()};
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
export async function preview(persist=false,reach=false){
  const harness=await sandbox(persist),{env,session}=harness;
  if(reach)Object.assign(env,{FILM_BUCKET:memoryBucket(),REACH_PREVIEW:true});
  let ticket=random(),login='',url;
  const server=createServer(async(req,res)=>{
    try{
      if('http://'+req.headers.host!==url){res.writeHead(403);return res.end();}
      const u=new URL(req.url,url);
      if(u.origin!==url)throw Error();
      res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Robots-Tag','noindex');
      res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
      if(ticket&&u.pathname==='/'+ticket){
        ticket='';login=await session('Alvin',true);
        res.writeHead(303,{'Set-Cookie':'cyber_preview='+login+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800',Location:reach?'/admin#reach':'/admin#cyber'});return res.end();
      }
      const event=reach&&/^\/(ar\/)?watch\/[a-z0-9-]+\/event$/.test(u.pathname)&&req.headers.origin===url&&req.headers['x-watch']==='1'&&req.method==='POST';
      if(!login||(!event&&!req.headers.cookie?.split(/; */).includes('cyber_preview='+login))){res.writeHead(401);return res.end('Open the one-time local preview link from the terminal.');}
      if(reach){
        const reqData=new Request(u,{method:req.method,headers:req.headers});
        const answer=await reachPublic(reqData,env);
        if(answer){
          res.writeHead(answer.status,Object.fromEntries(answer.headers));return res.end(Buffer.from(await answer.arrayBuffer()));
        }
      }
      if(u.pathname.startsWith('/api/')){
        const api=u.pathname.slice('/api/admin/'.length);
        if(!u.pathname.startsWith('/api/admin/')||!['session','summary','enquiries','live',reach?'reach':'cyber','logout','day'].includes(api)){
          res.writeHead(404,{'Content-Type':'application/json'});return res.end('{}');
        }
        const headers=new Headers(req.headers);
        headers.set('Cookie','__Host-cerevik_admin='+login);
        const request=new Request(u,{method:req.method,headers,...(req.method==='POST'?{body:req,duplex:'half'}:{})});
        const r=await handleAnalytics({request,env,waitUntil:p=>p.catch(()=>{})});
        res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(Buffer.from(await r.arrayBuffer()));
      }
      const path=u.pathname==='/admin'?'/admin.html':u.pathname;
      if(path!=='/admin.html'&&!/^\/assets\/[a-z0-9_./-]+$/i.test(path)||path.includes('..')||!types[extname(path)])throw Error();
      const bytes=asset(path.slice(1));
      res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self'; media-src 'self' blob:; form-action 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'");
      res.setHeader('Content-Type',types[extname(path)]);res.end(bytes);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  url='http://127.0.0.1:'+server.address().port;
  return {url:url+'/'+ticket,close:async()=>{server.close();await harness.close();}};
}
if(import.meta.main){
  const reach=process.argv.includes('--reach');
  const app=await preview(!reach,reach);
  console.log('Local SQLite preview · synthetic owner session · keep this one-time link private\n'+app.url);
  process.once('SIGINT',async()=>{await app.close();process.exit(0);});
}
