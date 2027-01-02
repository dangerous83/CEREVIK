// The shared Philippine number in the CRM: invented people, an in-memory database and a mocked Kapso. Nothing leaves this computer.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { registerHooks } from 'node:module';
const flags={CRM_PHILIPPINES:true,WHATSAPP_AGENT:true};
registerHooks({load(url,context,next){const out=next(url,context);if(!url.endsWith('/server/catalogue.mjs'))return out;
  return {...out,source:String(out.source).replace(/export const (CRM_PHILIPPINES|WHATSAPP_AGENT) = \w+;/g,(m,k)=>`export const ${k} = ${flags[k]};`)};}});
const {fixture}=await import('./check-ceo-agent.mjs'),{setMeta}=await import('../server/mail.mjs'),{handleWhatsApp}=await import('../server/whatsapp.mjs');
const {db,sql,env,call}=await fixture();
await setMeta(db,'lock:members',JSON.stringify({salt:'s',members:['Alvin','Team'].map(name=>({name,user:name.toLowerCase(),mark:'x'}))}));
const PHONE='1234567',KEY='invented-kapso-key-000000',desk='https://api.kapso.ai/platform/v1/whatsapp/phone_numbers';let SECRET='',hooks=[],numbers=[];let calls=[],people=true,n=0;
globalThis.fetch=async(url,o={})=>{url=String(url);if(url.startsWith(desk)){if(o.headers['X-API-Key']!==KEY)return Response.json({error:'bad key'},{status:401});const b=o.body?JSON.parse(o.body).whatsapp_webhook:null;
  if(o.method==='GET')return Response.json({data:url.includes('/webhooks?')?hooks.map(({secret_key,...h})=>h):numbers});
  if(o.method==='PATCH'){assert(url.endsWith('/'+PHONE+'/webhooks/'+hooks[0].id));Object.assign(hooks[0],b);}else{assert(url.endsWith('/'+PHONE+'/webhooks'));hooks.push({id:'hook-1',...b});}SECRET=b.secret_key;return Response.json({data:hooks[0]});}
  assert(url.startsWith('https://api.kapso.ai/meta/whatsapp/v24.0/'+PHONE),'Only the mocked Kapso: '+url);assert.equal(o.headers['X-API-Key'],KEY);
  if(/\/contacts\?/.test(url))return Response.json({data:people&&!/limit=1$/.test(url)?[{wa_id:'639170000001'}]:[]});
  if(/\/conversations\?/.test(url))return Response.json({data:people?[{phone_number:'+63 917 000 0002'}]:[]});
  if(o.body){calls.push(JSON.parse(o.body));return Response.json({messages:[{id:'wamid.out.'+ ++n}]});}
  return Response.json({display_phone_number:'+63 900 000 0001',verified_name:'CEREVIK'});};
const panel=async(as,path,body)=>{const r=await call(as,path,body);return {status:r.status,...await r.json()}};
const wait=[],hook=async(field,value,{host='www.cerevik.com',bad=false}={})=>{const raw=JSON.stringify({object:'whatsapp_business_account',entry:[{id:'9',changes:[{field,value:{metadata:{phone_number_id:PHONE},...value}}]}]});
  const r=await handleWhatsApp({env,waitUntil:p=>wait.push(p),request:new Request(`https://${host}/api/whatsapp`,{method:'POST',body:raw,headers:{'X-Webhook-Signature':bad?'0'.repeat(64):createHmac('sha256',SECRET).update(raw).digest('hex')}})});return r.status};
const ago=(s=0)=>String(Math.floor(Date.now()/1000)-s);
const write=(from,text,x={})=>hook('messages',{contacts:[{wa_id:from,profile:{name:'Sample'}}],messages:[{id:x.id||'wamid.in.'+ ++n,from,timestamp:ago(x.old),type:'text',text:{body:text}}]},x);
const phone=(to,text,id='wamid.app.'+ ++n)=>hook('smb_message_echoes',{message_echoes:[{id,from:'639000000001',to,timestamp:ago(),type:'text',text:{body:text}}]});
const leads=async()=>(await panel('Alvin','crm')).leads,rows=()=>sql.prepare('SELECT COUNT(*) n FROM crm_messages').get().n,leadOf=async p=>(await leads()).find(l=>l.phone===p);
const on=async(as='Alvin')=>{let r=await panel(as,'whatsapp',{action:'learn',begin:true});while(r.ok&&!r.done)r=await panel(as,'whatsapp',{action:'learn'});return panel(as,'whatsapp',{action:'crm',on:true})};

const connect=(token=KEY)=>panel('Alvin','whatsapp',{action:'connect',door:'kapso',token});
assert.match((await connect('another-invented-key-0000')).error,/does not accept/);assert.match((await connect('short')).error,/not look complete/);
numbers=[{phone_number_id:'7777777',is_coexistence:false}];assert.match((await connect()).error,/no number from your WhatsApp Business app/,'A test number is never taken');
numbers.push({phone_number_id:PHONE,is_coexistence:true,business_account_id:'99',display_phone_number:'+63 900 000 0001',verified_name:'CEREVIK'});
hooks=[{id:'other',kind:'meta',url:'https://other.example/hook'}];assert.match((await connect()).error,/another address/);hooks=[];
assert.equal((await connect()).ok,true);assert.equal(hooks[0].url,'https://www.cerevik.com/api/whatsapp');assert.equal(hooks[0].kind,'meta');assert(SECRET.length>=32);
const firstSecret=SECRET;assert.equal((await connect()).ok,true);assert.equal(hooks.length,1,'Connecting again changes the same address');assert.notEqual(SECRET,firstSecret);
{const a=(await panel('Alvin','whatsapp')).account;assert.deepEqual([a.number,a.on,a.who,a.hours,a.crm.on],['+63 900 000 0001',false,'new','night',false]);assert(!JSON.stringify(await panel('Alvin','whatsapp')).includes(SECRET));}
assert.deepEqual((await panel('Alvin','crm')).lines,{UAE:false,PH:false},'Connected is not yet switched on');
await write('15550000001','Before the switch');assert.equal((await leads()).length,0);
assert.match((await panel('Alvin','whatsapp',{action:'crm',on:true})).error,/not read yet/);
people=false;assert.match((await on()).error,/not passed on/,'Never without his contacts');people=true;
assert.notEqual((await on('Team')).ok,true,'Only the CEO switches it on');
assert.equal((await on()).ok,true);
let crm=await panel('Alvin','crm');assert.deepEqual(crm.lines,{UAE:false,PH:true});assert.equal(crm.shared,true);assert(!JSON.stringify(crm).includes(KEY));
// Private people leave no trace.
await write('639170000001','Dinner tonight?');await write('639170000002','Older chat');
await hook('smb_app_state_sync',{state_sync:[{type:'contact',action:'add',contact:{phone_number:'639170000003'}}]});await write('639170000003','Saved today');
await hook('history',{history:[{threads:[{id:'639170000004',messages:[{id:'wamid.h',from:'639170000004',timestamp:ago(),type:'text',text:{body:'old words'}}]}]}]});await write('639170000004','From the history');
await phone('639170000005','He wrote first');await write('639170000005','Answer to him');
await hook('messages',{contacts:[{user_id:'PH.1',profile:{name:'Hidden'}}],messages:[{id:'wamid.hidden',from_user_id:'PH.1',timestamp:ago(),type:'text',text:{body:'Hidden number'}}]});
await hook('messages',{messages:[{id:'wamid.group',from:'15550000009',group_id:'g',timestamp:ago(),type:'text',text:{body:'Group'}}]});
assert.equal(await write('15550000002','Forged',{bad:true}),401);await write('15550000002','Preview site',{host:'preview.cerevik.pages.dev'});
assert.equal((await leads()).length,0);assert.equal(rows(),0,'No private word is stored');
assert(!/63917/.test(JSON.stringify(sql.prepare('SELECT * FROM wa_known').all())),'No private number is stored');
// A new client, at any hour, once.
await write('15550000001','Hi, I need an AI film',{id:'wamid.same'});await write('15550000001','Hi, I need an AI film',{id:'wamid.same'});
let l=await leadOf('15550000001');assert.equal(l.line,'PH');assert.equal(rows(),1);assert.equal(calls.length,0,'The CRM alone never answers');
// He answers on his phone: kept under the lead, and the client stays a lead, also as a contact.
await phone('15550000001','Sure, tell me more','wamid.app.same');await phone('15550000001','Sure, tell me more','wamid.app.same');await write('15550000001','For a cafe');
await hook('smb_app_state_sync',{state_sync:[{type:'contact',action:'add',contact:{phone_number:'15550000001'}}]});await write('15550000001','In March');
let chat=await panel('Alvin','crm?lead='+l.id);assert.equal(chat.messages.length,4);const app=chat.messages.find(m=>m.direction==='out');assert.equal(app.actor,'Phone app');assert.equal(app.state,'sent');assert.equal(chat.lead.stage,'Contacted');
await hook('messages',{statuses:[{id:'wamid.app.same',status:'read'}]});assert.equal((await panel('Alvin','crm?lead='+l.id)).messages.find(m=>m.direction==='out').state,'read');
// A reply from the CRM goes through Kapso. Phone answers do not use up the cap.
env.CRM_REPLY_CAP='1';await panel('Alvin','crm',{action:'claim',id:l.id});
assert.equal((await panel('Alvin','crm',{action:'reply',id:l.id,text:'Here is our idea',requestId:crypto.randomUUID()})).ok,true);assert.equal(calls.length,1);assert.equal(calls[0].to,'15550000001');
assert.equal((await panel('Alvin','crm',{action:'reply',id:l.id,text:'Too many',requestId:crypto.randomUUID()})).status,409);delete env.CRM_REPLY_CAP;
// A friend with an unknown number slips in: gone for good.
await write('15550000003','Hey, it is me');const friend=await leadOf('15550000003');
await panel('Alvin','crm',{action:'grant',member:'Team',on:true});assert.equal((await panel('Team','crm',{action:'private',id:friend.id})).status,403);
assert.equal((await panel('Alvin','crm',{action:'private',id:friend.id})).ok,true);const size=rows();await write('15550000003','Again');
assert.equal(await leadOf('15550000003'),undefined);assert.equal(rows(),size);assert(!sql.prepare("SELECT 1 x FROM crm_messages WHERE text LIKE 'Hey, it is me'").get());
// The AI agent beside it: it answers a new person, the CRM shows the answer, and it stays out after a colleague answered.
await panel('Alvin','whatsapp',{action:'hours',hours:'always'});let r=await panel('Alvin','whatsapp',{action:'learn',begin:true});while(!r.done)r=await panel('Alvin','whatsapp',{action:'learn'});
assert.equal((await panel('Alvin','whatsapp',{action:'switch',on:true})).ok,true);
const real=setTimeout;globalThis.setTimeout=(f,t,...a)=>real(f,t===5000?20:t,...a);const settle=async()=>{while(wait.length)await wait.shift()};
calls=[];await write('15550000004','Hello');await settle();assert.equal(calls.filter(c=>c.type==='text').length,1);
l=await leadOf('15550000004');chat=await panel('Alvin','crm?lead='+l.id);assert(chat.messages.some(m=>m.actor==='AI assistant'));assert.equal(l.stage,'New');
await panel('Alvin','crm',{action:'claim',id:l.id});await panel('Alvin','crm',{action:'reply',id:l.id,text:'A person here',requestId:crypto.randomUUID()});
calls=[];await write('15550000004','Thanks');await write('639170000001','Dinner?');await settle();assert.equal(calls.length,0,'The agent stays out');assert.equal((await panel('Alvin','crm?lead='+l.id)).messages.length,4);
// Off means off, and the agent goes on without the CRM.
assert.equal((await panel('Alvin','whatsapp',{action:'crm',on:false})).ok,true);const before=(await leads()).length;await write('15550000005','New person');await settle();assert.equal((await leads()).length,before);assert.equal(calls.filter(c=>c.type==='text').length,1);
assert.deepEqual((await panel('Alvin','crm')).lines,{UAE:false,PH:false});
console.log('PASS: shared Philippine number: one key connects it, private chats leave no trace, new clients become leads, phone replies, Kapso replies, cap, removal, AI agent beside it, switches. No live sends.');
