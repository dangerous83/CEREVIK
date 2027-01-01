import assert from 'node:assert/strict';
import { sandbox } from './preview-cyber.mjs';
import { memoryBucket } from './reach-bucket.mjs';
import { handleAnalytics } from '../server/analytics.mjs';
import { reachPublic } from '../server/reach-public.mjs';

const {env,db,session,close}=await sandbox(), home='https://www.cerevik.com';
env.FILM_BUCKET=memoryBucket();
globalThis.fetch=async()=>{throw Error('No external requests in tests');};
const token=await session('Alvin',true);
const api=(body,options={})=>handleAnalytics({env,request:new Request(home+'/api/admin/reach'+(options.q||''),{
  method:body?'POST':'GET',headers:{cookie:'__Host-cerevik_admin='+(options.user??token),
  'Content-Type':options.q?'video/mp4':'application/json',Origin:options.origin||home,
  'X-Cerevik-Reach':'1',...(options.q?{'Content-Length':String(body.length)}:{})},
  body:options.q?body:JSON.stringify(body)})});
const pub=(path,init)=>reachPublic(new Request(home+path,init),env);
const ok=async res=>{const d=await res.json();assert.equal(res.status,200,JSON.stringify(d));return d;};
assert.equal((await api(undefined,{user:''})).status,401);
for(const user of [await session('Connie'),await session('Alvin')])assert.equal((await api(undefined,{user})).status,403);
assert.equal((await api({},{origin:'https://other.test'})).status,403);
assert.deepEqual((await ok(await api())).films,[]);
const q='?upload=1&title=Dubai%20Launch&seconds=12.3&ratio=1.77';
assert.equal((await api(Buffer.alloc(20),{q})).status,400);
const video=Buffer.from('0000ftyp0000000000000000');
let {film}=await ok(await api(video,{q}));
const send=(action,x={})=>api({action,id:film.id,rev:film.rev,...x});
async function change(action,x={}){film=(await ok(await send(action,x))).film;}
const path='/watch/'+film.slug, map=async()=>await (await pub('/video-sitemap.xml')).text();
async function offline(){
  for(const ext of ['','.mp4','.jpg'])assert.equal((await pub(path+ext)).status,404);
  assert.ok(!(await map()).includes(film.slug));
}
await offline();
assert.equal((await send('publish',{confirm:true})).status,400);
await change('cover',{at:100,jpeg:'data:image/jpeg;base64,/9j/2Q=='});
const meta={title:'Test & film',description:'</script><script>bad()</script>',client:'Private brand',
  ar:{title:'دبي',description:'فيلم قصير'},transcript:'A short commercial'};
await change('save',meta);
await offline();
assert.equal((await send('save',{rev:1})).status,409);
assert.equal((await send('social',{as:'draft',confirm:true})).status,400);
await change('publish',{confirm:true});
assert.match(await map(),/Test &amp; film/);
assert.ok((await map()).includes('/ar'+path));
const watch=async()=>await (await pub(path)).text();
const html=await watch();
assert.ok(!html.includes('<script>bad')&&!html.includes('Private brand'));
assert.equal(JSON.parse(html.match(/ld\+json">(.*?)<\/script>/)[1]).duration,'PT13S');
assert.match(await (await pub('/ar'+path)).text(),/dir="rtl"/);
const range=await pub(path+'.mp4',{headers:{range:'bytes=4-7'}});
assert.equal(range.status,206);assert.equal(await range.text(),'ftyp');
assert.equal((await pub(path+'.mp4',{headers:{range:'bytes=800-900'}})).status,416);
assert.equal((await pub(path+'.jpg',{method:'HEAD'})).status,200);
await change('save',{...meta,title:'Another private draft'});
assert.ok(!(await watch()).includes('Another private draft'));
assert.equal((await pub(path+'/event?kind=start&source=linkedin',{method:'POST',headers:{origin:home,'X-Watch':'1'}})).status,200);
assert.equal((await ok(await api())).stats[0].n,1);
const draft={confirm:true,ref:crypto.randomUUID(),as:'draft',caption:'Commercial'};
await ok(await send('social',draft));
assert.equal((await send('social',draft)).status,400);
const post=await db.prepare('SELECT * FROM social_posts').first();
assert.equal(post.state,'draft');assert.match(post.cta,/utm_source=linkedin/);
assert.ok(await env.FILM_BUCKET.head('social/'+JSON.parse(post.media)[0].id+'.mp4'));
// Synthetic LinkedIn account and in-process responses only. No Buffer traffic.
const account={organization:'local-test',seen:Date.now(),key:'synthetic-key',channels:[{id:'company',name:'Example',service:'linkedin'}]};
await db.prepare('INSERT INTO analytics_meta(key,value) VALUES(?,?)').bind('social:account',JSON.stringify(account)).run();
assert.ok(!JSON.stringify(await ok(await api())).includes(account.key));
let input;
env.BUFFER_SECOND_SECRET='ab'.repeat(32);
const secondKey='second-synthetic-test-only';
globalThis.fetch=async(url,options)=>{
  if(url==='https://uploads.buffer.com/uploads')return Response.json({id:'fake-upload'});
  assert.equal(url,'https://api.buffer.com');
  const payload=JSON.parse(options.body);
  if(payload.query.includes('account {'))return Response.json({data:{account:{email:'example@gmail.com',organizations:[{id:'independent'}]}}});
  if(payload.query.includes('channels(input'))return Response.json({data:{channels:[{id:'yt',service:'youtube',name:'Example'}]}});
  const node={id:'example',status:'scheduled',schedulingType:'automatic',dueAt:input?.dueAt};
  if(payload.query.includes('createPost')){
    input=payload.variables.input;
    assert.equal(options.headers.Authorization,'Bearer '+(input.channelId==='yt'?secondKey:account.key));
    return Response.json({data:{createPost:{post:{...node,dueAt:input.dueAt}}}});
  }
  return Response.json({data:{post:node}});
};
const scheduled={...draft,ref:crypto.randomUUID(),as:'schedule',channel:'company',due:Date.now()+3600000};
assert.equal((await send('social',{...scheduled,confirm:false})).status,400);
assert.equal((await send('social',{...scheduled,due:1})).status,400);
assert.equal((await db.prepare('SELECT count(*) n FROM social_media').first()).n,1);
const planned=await ok(await send('social',scheduled));
assert.equal(input.channelId,'company');
assert.equal(input.mode,'customScheduled');
assert.equal(input.assets[0].video.id,'fake-upload');
assert.ok(input.text.includes('utm_source=linkedin'));
assert.equal(planned.sure,true);
assert.equal((await send('social',scheduled)).status,400);
const second=await handleAnalytics({env,waitUntil:()=>{},request:new Request(home+'/api/admin/social2',{
  method:'POST',headers:{cookie:'__Host-cerevik_admin='+token,'Content-Type':'application/json',Origin:home},
  body:JSON.stringify({action:'key',key:secondKey})})});
assert.ok((await ok(second)).ok);
const panel=await ok(await api());
assert.ok(!JSON.stringify(panel).includes(secondKey));
assert.equal(panel.channels.find(c=>c.service==='youtube').planner,2);
const yt={...scheduled,ref:crypto.randomUUID(),planner:2,channel:'yt',yt_type:'regularVideo',yt_privacy:'private',yt_kids:false};
assert.equal((await send('social',{...yt,planner:1})).status,400);
await ok(await send('social',yt));
assert.equal(input.metadata.youtube.privacy,'private');
assert.equal(input.metadata.youtube.title,meta.title);
assert.equal(input.channelId,'yt');
assert.ok(input.text.includes('utm_source=youtube'));
const ytPost=await db.prepare('SELECT * FROM social2_posts WHERE id=?').bind(yt.ref).first();
assert.ok(await env.FILM_BUCKET.head('social2/'+JSON.parse(ytPost.media)[0].id+'.mp4'));
assert.equal(await db.prepare('SELECT * FROM social_posts WHERE id=?').bind(yt.ref).first(),null);
await change('unpublish',{confirm:true});await offline();
await ok(await send('discard',{confirm:true}));
assert.equal(await env.FILM_BUCKET.head('reach/'+film.id+'.mp4'),null);
close();
console.log('PASS owner access, draft/publish, EN/AR, metadata escaping, sitemap, range, consent events, isolated LinkedIn and YouTube schedules, deduplication and withdrawal.');
