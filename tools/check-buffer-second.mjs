// Node 24: in-memory D1 and mocked Buffer/R2. No external calls or publication.
import assert from 'node:assert/strict';
import { fixture } from './check-ceo-agent.mjs';
import { setMeta } from '../server/mail.mjs';
import { handleAnalytics } from '../server/analytics.mjs';
import { social2Care, social2Due } from '../server/social2.mjs';
import { mayOpen } from '../server/rights.mjs';

const { db, sql, env, call } = await fixture(), now = Date.now(), DAY = 86400000;
const primaryKey = 'primary-mock-key-000000000000', key = 'second-mock-key-0000000000000', wrong = 'other-mock-key-0000000000000';
const primary = JSON.stringify({ key: primaryKey, organization: 'primary-org', channels: [{ service: 'instagram', id: 'primary-ig', name: 'Instagram' }], seen: now });
await setMeta(db, 'social:account', primary);
sql.prepare("INSERT INTO social_posts (id,created,updated,state,hook) VALUES ('primary-post',?,?,'draft','Original draft')").run(now,now);
const primaryFile = crypto.randomUUID();
sql.prepare('INSERT INTO social_media (id,created,type,size) VALUES (?,?,?,?)').run(primaryFile,now,'video',5);
env.BUFFER_SECOND_SECRET = 'ab'.repeat(32);
const objects = new Map(), mutations = [], remote = new Map();
env.FILM_BUCKET = {
  async put(k, body){const bytes=await new Response(body).arrayBuffer();objects.set(k,bytes);},
  async get(k){const a=objects.get(k);return a && {body:a,size:a.byteLength};},
  async head(k){const a=objects.get(k);return a && {size:a.byteLength,httpEtag:'"test"'};},
  async delete(k){assert(k.startsWith('social2/'));objects.delete(k);}
};
let notification = false, offline = false;
globalThis.fetch = async (url, init) => {
  const u = new URL(url);
  if (!['api.buffer.com','uploads.buffer.com'].includes(u.hostname)) throw Error('No external requests in this test');
  const token = init.headers.Authorization?.slice(7);
  assert.notEqual(token,primaryKey,'Account 2 may never call with the primary key');
  if (offline) return Response.json({}, {status:401});
  if(u.hostname === 'uploads.buffer.com'){assert.equal(token,key);return Response.json({id:'mock-asset'});}
  const {query,variables:v} = JSON.parse(init.body);
  if (query.includes('account {')) return Response.json({data:{account:{email:token===wrong?'info@cerevik.com':'second@gmail.com',organizations:[{id:'primary-org',name:'Primary'},{id:'second-org',name:'Second'}]}}});
  assert.equal(token,key);
  if(query.includes('channels(input')) {assert.equal(v.id,'second-org');return Response.json({data:{channels:[{id:'tt',service:'tiktok',name:'TikTok'},{id:'yt',service:'youtube',name:'YouTube'},{id:'fb',service:'facebook',name:'Excluded'}]}});}
  if(query.includes('createPost') || query.includes('editPost')){
    mutations.push(v.input);const id=v.input.id || 'post-'+mutations.length;
    const node={id,status:'scheduled',dueAt:v.input.dueAt,schedulingType:notification?'notification':'automatic',assets:[{video:{thumbnailOffset:v.input.assets?.[0]?.video?.metadata?.thumbnailOffset}}]};
    remote.set(id,node);return Response.json({data:{x:{__typename:'PostActionSuccess',post:node}}});
  }
  if(query.includes('deletePost')){remote.delete(v.id);return Response.json({data:{x:{__typename:'PostActionSuccess'}}});}
  if(query.includes('post(input')) return Response.json({data:Object.fromEntries(Object.entries(v).map(([k,id])=>[k==='id'?'post':k,remote.get(id)]))});
  throw Error('Unexpected mock request');
};
const result=async (route,body)=>{const r=await call('Alvin',route,body);return r.json();};
for (const who of ['Team','Expired','Unknown']) for (const path of ['social2','social2/file','social2/media']) {
  assert.equal((await call(who,path)).status,who==='Team'?403:401);
  assert.equal((await call(who,path,{action:'disconnect'})).status,who==='Team'?403:401);
}
assert(!(await mayOpen(db,'Team')).includes('social2'));
assert((await mayOpen(db,'Alvin')).includes('social2'));
assert.equal((await call('Team','social')).status,200);
assert((await result('social2',{action:'key',key:primaryKey})).error);
assert((await result('social2',{action:'key',key:wrong})).error);
assert((await result('social2',{action:'key',key})).ok);
const stored=sql.prepare('SELECT * FROM social2_account').get();
assert(stored.encrypted&&!stored.encrypted.includes(key));
let state=await result('social2');assert.deepEqual(state.account.channels.map(c=>c.service),['tiktok','youtube']);
assert(!JSON.stringify(state).includes(key));assert(!JSON.stringify(state).includes(stored.encrypted));
const request=new Request('https://www.cerevik.com/api/admin/social2/file?type=video&size=5',{method:'POST',headers:{Origin:'https://www.cerevik.com',Cookie:'__Host-cerevik_admin='+'1'.repeat(64),'Content-Length':'5','Content-Type':'video/mp4'},body:'video'});
const upload=await (await handleAnalytics({request,env,waitUntil(p){p.catch(()=>{});}})).json(); assert(upload.ok,JSON.stringify(upload)); assert(objects.has('social2/'+upload.id+'.mp4'));
const asset=await call('Alvin','social2/media?name='+upload.id+'.mp4');assert.equal(asset.status,200);assert.equal(await asset.text(),'video');
assert.equal((await call('Alvin','social2/media?name='+primaryFile+'.mp4')).status,404);
const media=[{id:upload.id,ratio:.5625,seconds:30,at:1000}], to=[{channel:'tt'},{channel:'yt'}];
env.AI.run = async () => ({response: JSON.stringify({hook:'Make your story stand out.',body:['CEREVIK creates cinematic AI videos for brands.'],cta:'Let’s discuss your next film.',tags:['CEREVIK','AIVideo']})});
const idea = await result('social2',{action:'suggest',told:'Promo for CEREVIK AI video services'});
assert(idea.ok && idea.idea?.hook && idea.idea?.tags,JSON.stringify(idea));
assert(sql.prepare("SELECT count FROM analytics_limits WHERE key LIKE 'social2-ai:%'").get());
assert(!sql.prepare("SELECT count FROM analytics_limits WHERE key LIKE 'social-ai:%'").get());
const base={action:'save',hook:'Cerevik',body:'Video description',tags:'#cerevik',yt_title:'Cerevik title',yt_category:'1',yt_type:'short',yt_privacy:'private',timezone:'Asia/Dubai',media,to,due:now+DAY};
assert((await result('social2',{...base,as:'schedule',media:[{id:primaryFile}]})).error);
assert((await result('social2',{...base,as:'schedule',to:[{channel:'primary-ig'}]})).error);
assert((await result('social2',{...base,as:'schedule',yt_title:''})).error);
let saved=await result('social2',{...base,as:'draft'});assert(saved.ok,JSON.stringify(saved));assert.equal(mutations.length,0);
let scheduled=await result('social2',{...base,as:'schedule',id:saved.id});assert(scheduled.ok&&scheduled.sure,JSON.stringify(scheduled));assert.equal(mutations.length,2);
assert.deepEqual(mutations[0].assets[0].video.metadata,{thumbnailOffset:1000});
assert(!mutations[1].assets[0].video.metadata);assert.equal(mutations[1].metadata.youtube.title,'Cerevik title');assert.equal(mutations[1].metadata.youtube.privacy,'private');
state=await result('social2');assert.equal(state.posts[0].timezone,'Asia/Dubai');
const edited=await result('social2',{...base,as:'schedule',id:saved.id,due:now+2*DAY});assert(edited.ok&&edited.sure,JSON.stringify(edited));assert(mutations.slice(-2).every(m=>m.id));
assert((await result('social2',{action:'remove',id:saved.id})).ok);assert.equal(remote.size,0);
notification=true;let held=await result('social2',{...base,as:'schedule',to:[{channel:'tt'}]});assert(held.ok&&!held.sure&&held.bad.length,JSON.stringify(held));
state=await result('social2');assert(state.posts.find(p=>p.id===held.id).to[0].hold);
notification=false;await result('social2',{action:'remove',id:held.id});
let sent=await result('social2',{...base,as:'now',to:[{channel:'yt'}]});assert(sent.ok,JSON.stringify(sent));assert.equal(mutations.at(-1).mode,'shareNow');
for(const node of remote.values()){node.status='sent';node.sentAt=new Date().toISOString();node.externalLink='https://www.youtube.com/watch?v=mock';}
await social2Due(env,db,now+60000,{panel:1});
state=await result('social2');assert.equal(state.posts.find(p=>p.id===sent.id).state,'published');
assert((await result('social2',{action:'disconnect'})).ok);assert.equal(sql.prepare('SELECT encrypted FROM social2_account').get().encrypted,'');assert.equal((await result('social2')).account,null);
assert((await result('social2',{action:'key',key})).ok);
offline=true;await social2Care(env,db,now+DAY);offline=false;
assert.equal(sql.prepare("SELECT value FROM analytics_meta WHERE key='social:account'").get().value,primary);
assert.equal(sql.prepare("SELECT hook FROM social_posts WHERE id='primary-post'").get().hook,'Original draft');
assert(sql.prepare('SELECT id FROM social_media WHERE id=?').get(primaryFile));
console.log('PASS: CEO authorization, isolated credentials, channels, media, drafts, scheduling, edits, removal, notification hold, publish-now reconciliation, reconnect and original records.');
