// Local checks. Run node tools/test-seo.mjs with jsdom and html-rewriter-wasm installed.
// No external requests or changes to any real repository.
import { JSDOM } from 'jsdom';
import { HTMLRewriter as Parser } from 'html-rewriter-wasm';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { publicURL, audit, analyze } from '../server/seo-audit.mjs';
import { staticPatch, seoGit } from '../server/seo-repository.mjs';
import { handleSEO } from '../server/seo.mjs';
import { HOME } from '../server/agent-repository.mjs';
const read=p=>readFileSync(p,'utf8');
globalThis.HTMLRewriter=class {
  p=new Parser(()=>{});
  on(selector,handler){this.p.on(selector,handler);return this}
  transform(response){return {text:async()=>{try{await this.p.write(new Uint8Array(await response.arrayBuffer()));await this.p.end()}finally{this.p.free()}}}}
};
assert.equal(publicURL('cerevik.com/?tag=sample').href,HOME+'/');
for(const v of ['file:///tmp/example','localhost','192.168.0.1','example.org:8000','https://name@example.org/','https://example.org/api/admin/seo','https://example.org/admin','https://example.org/.env'])assert.throws(()=>publicURL(v));
const env={ASSETS:{fetch:async req=>{
  const p=new URL(req.url).pathname;
  const file=p==='/'?'index.html':p==='/robots.txt'||p==='/sitemap.xml'?p.slice(1):p.slice(1)+'.html';
  return new Response(read(file),{headers:{'content-type':'text/html'}})
}}};
const home=await audit(env,HOME+'/',true);
assert(home.title&&home.h1&&!home.noindex&&home.canonical===HOME+'/');
assert(home.mapCount>=100&&home.inMap);assert(home.links.every(u=>u.startsWith(HOME+'/')));
const url=HOME+'/services/ai-video-dubai';
const dubai=await audit(env,url,false);
assert.equal(dubai.status,200);assert.equal(dubai.canonical,url);
console.log('Site checks',home.title,home.mapCount,dubai.title,dubai.issues);
const malformed=await analyze('<html><head><meta name="robots" content="noindex"><title>Duplicate</title><title>Title2</title></head><body><img src="sample.png"><img alt=""><h1>Heading</h1></body></html>',new URL(url),new Headers());
assert.equal(malformed.empty,1);assert.equal(malformed.missing,1);assert.equal(malformed.noindex,true);
assert(malformed.issues.filter(x=>x.level==='Error').length>=2);
const src='<html><head><title>Old</title><meta content="Before" name="description"><script>const label="Old"</script></head><body>Old</body></html>';
const patch=staticPatch(src,{title:'New & improved',description:'New description'});
assert.equal(patch.html,src.replace('>Old</title>','>New &amp; improved</title>').replace('Before','New description'));
assert.equal(staticPatch('<html><head></head></html>',{title:'New name'}).html,'<html><head><title>New name</title>\n</head></html>');
let externalRequests=[];
globalThis.fetch=async (address,opts)=>{
 const u=new URL(address);externalRequests.push(u.href);
 assert.equal(opts.redirect,'manual');assert.equal(opts.credentials,'omit');
 if(u.hostname==='dns.google')return Response.json({Status:0,Answer:[{type:1,data:'93.184.216.34'}]});
 if(u.pathname==='/robots.txt')return new Response('User-agent: *\nDisallow: /private/');
 return new Response(src,{headers:{'Content-Type':'text/html'}});
};
const external=await audit({},'example.com/product?campaign=x',false);
assert.equal(external.title,'Old');
assert(!externalRequests.some(x=>x.includes('campaign')));
await assert.rejects(audit({},'example.com/private/offers',false),/disallowed/);
assert(!externalRequests.some(x=>x.includes('/private/')));
const cfg={request:new Request(HOME+'/api/admin/seo',{method:'POST',headers:{origin:HOME}}),env,session:'demo',stillOwner:async()=>false};
// GitHub is for Alvin only: a member who was given the page, and a session that is no longer his, are both refused.
for(const action of ['files','preview','approve','discard'])for(const owner of [false,true])await assert.rejects(handleSEO({...cfg,owner},{}, {action}),err=>err.status===403);
await assert.rejects(handleSEO({...cfg,request:new Request(HOME+'/api/admin/seo',{method:'POST',headers:{origin:'https://invalid.test'}})},{}, {action:'init'}),err=>err.status===403);
const map=new Map();
const db={prepare:sql=>({bind:(k,v)=>({first:async()=>({value:map.get(k)}),run:async()=>{const consumed=sql.startsWith('DELETE');if(consumed)assert.equal(map.get(k),v);if(consumed)map.delete(k);else map.set(k,v);return {meta:{changes:1}}}})})};
const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',hash:'SHA-256',modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},true,['sign']);
const pem='-----BEGIN PRIVATE KEY-----\n'+Buffer.from(await crypto.subtle.exportKey('pkcs8',keys.privateKey)).toString('base64')+'\n-----END PRIVATE KEY-----';
map.set('agent:github',JSON.stringify({id:42,pem,slug:'mock'}));
let sha='a'.repeat(40),file='services/ai-video-dubai.html',created=[],files;
globalThis.fetch=async (u,o)=>{
 const path=new URL(u).pathname.replace('/repos/dangerous83/CEREVIK','');
 const payload=o.body&&JSON.parse(o.body);
 if(path==='/installation')return Response.json({id:41,app_id:42,account:{login:'dangerous83',id:42270277},repository_selection:'selected'});
 if(path.endsWith('access_tokens')){assert.deepEqual(payload.repositories,['CEREVIK']);return Response.json({token:'dummy'})}
 if(path==='')return Response.json({full_name:'dangerous83/CEREVIK',default_branch:'main',owner:{id:42270277},id:1493594089});
 if(path==='/git/ref/heads/main')return Response.json({object:{sha}});
 if(path.startsWith('/contents/'))return o.headers.Accept.includes('raw')?new Response(read(path.slice(10))):Response.json({size:150000,type:'file'});
 if(path.startsWith('/git/commits/'))return Response.json({tree:{sha}});
 if(path.startsWith('/git/trees/'))return Response.json({tree:[{type:'blob',mode:'100644',size:152300,path:file}]});
 if(path==='/git/trees'){files=payload.tree;return Response.json({sha})}
 if(path==='/git/commits')return Response.json({sha:'b'.repeat(40)});
 if(path==='/git/refs'&&o.method==='POST'){created.push(payload.ref);return Response.json({})}
 throw Error('Unexpected request');
};
const ctx={...cfg,stillOwner:async()=>true};
const data={action:'preview',url,file,title:'A different AI video title for Dubai | CEREVIK',name:'dangerous83/CEREVIK'};
const d=await seoGit(db,data,ctx),approve={action:'approve',approve:true,id:d.id};
assert.equal(d.diff.length,1);assert(!created.length);
await assert.rejects(seoGit(db,approve,{...ctx,session:'other'}));
sha='c'.repeat(40);await assert.rejects(seoGit(db,approve,ctx),e=>e.status===409);sha='a'.repeat(40);
assert(!created.length);
await seoGit(db,approve,ctx);assert.equal(files.length,4);assert(files[0].content.includes('<title>'+data.title+'</title>'));
assert.equal(created.length,1);assert(created[0].startsWith('refs/heads/seo/review-'));
await assert.rejects(seoGit(db,approve,ctx));assert.equal(created.length,1);
console.log('Test installation · diff, session, stale commits, new branch, replay protection passed');
const delay=()=>new Promise(r=>setTimeout(r,45));
for(const [owner,boss] of [[false],[true,true],[true,false]]){
 const {window:w}=new JSDOM(read('admin.html'),{url:HOME+'/admin#seo',runScripts:'outside-only',pretendToBeVisual:true});
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 const q=s=>w.document.querySelector(s),calls=[];
 w.fetch=async (path,o)=>{
   assert.equal(path,'/api/admin/seo');const {action}=JSON.parse(o.body);calls.push(action);
   if(action==='init'||action==='record')return Response.json({history:[]});
   if(action==='scan')return Response.json(home);
   throw Error('Unexpected operation');
 };
 for(const file of ['admin-pages','admin-seo'])w.eval(read('assets/js/'+file+'.min.js'));
 const router=w.CEREVIK.pages;
 router.allow(owner?boss?['agent','seo','settings']:['seo']:['social']);
 q('[data-ops]').dataset.state='open';
 w.document.dispatchEvent(new w.CustomEvent('cerevik:panel'));
 await delay();
 assert.equal(router.at(),owner?'seo':'home');
 assert.equal(q('[data-to=seo]').hidden,!owner);
 if(!owner){router.open('seo');assert.equal(router.at(),'home');assert.equal(calls.length,0)}
 else{
   assert.deepEqual(calls,['init','scan','record']);
   assert(q('[data-seo-studio]').textContent.includes('Site health'));
   const click=id=>q('[data-do="'+id+'"]').click();
   for(let i=1;i<7;i++)click('tab-'+i);
   click('tab-5');assert.equal(!!q('[data-seo-studio] [data-form=repo]'),boss,'GitHub is for Alvin');assert.equal(!!q('[data-seo-studio] [data-do=copydraft]'),!boss);
   click('tab-2');const lang=q('[data-seo-studio] [name=language]');lang.value='1';lang.dispatchEvent(new w.Event('change',{bubbles:true}));
   assert(q('[data-seo-studio]').textContent.includes('دبي'));
   click('use-0');assert(q('[data-seo-studio] [name=focus]').value.includes('دبي'));
   click('tab-3');
   const csv=q('[data-seo-studio] [name=csv]');
   Object.defineProperty(csv,'files',{value:[{name:'Queries.csv',size:120,text:async()=>'Top queries,Clicks,Impressions,CTR,Position\ncompany,1,10,10%,2.4'}]});
   csv.dispatchEvent(new w.Event('change',{bubbles:true}));await delay();
   assert(q('[data-seo-studio]').textContent.includes('10%'));
   q('[data-ops]').dataset.state='gate';await delay();assert.equal(q('[data-seo-studio]').textContent,'');
 }
 w.close();
}
console.log('Admin routing, restricted user, owner UI, Arabic keywords and sign-out passed');
