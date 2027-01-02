/* CEREVIK CRM. Separate from the WhatsApp AI assistant and existing access grants.
   CRM is disabled for incoming/outgoing WhatsApp until the CEO approves both business-only lines,
   the privacy notice, and Meta onboarding. No history imports, automated marketing or payments. */
import { CEO, memberNames } from './lock.mjs';
import { forgetPerson, leaveAlone, sharedLine } from './whatsapp.mjs';

export const CRM_STAGES = ['New', 'Contacted', 'Quotation', 'Negotiation', 'Won', 'Lost'];
const LINES = ['UAE', 'PH'], HOUR = 3600000, DAY = 24 * HOUR, MAX_BODY = 256 * 1024;
const ID = /^[a-zA-Z0-9_.:-]{1,220}$/, key = /^[a-zA-Z0-9_.:-]{4,100}$/, uuid = /^[a-f0-9-]{36}$/;
const clean = (v, max = 160) => typeof v === 'string' ? v.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim().slice(0,max) : '';
const json = (v, status = 200) => new Response(JSON.stringify(v), {status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}});
const bad = (error, status = 400) => json({error},status);
const query = (db, q, ...a) => db.prepare(q).bind(...a);
const rows = async (db, q, ...a) => (await query(db,q,...a).all()).results;
const first = async (db,q,...a) => query(db,q,...a).first();
const run = async (db,q,...a) => query(db,q,...a).run();
const asTime = (v,now) => Number.isFinite(Number(v)) && Number(v)*1000 > now-7*DAY && Number(v)*1000 <= now+300000 ? Math.min(now,Number(v)*1000) : 0;
const ready = new WeakMap();
export async function ensureCRM(db) {
  if (!ready.has(db)) ready.set(db,(async()=>{
    for (const s of [
      "CREATE TABLE IF NOT EXISTS crm_access (member TEXT PRIMARY KEY, granted INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS crm_leads (id TEXT PRIMARY KEY, line TEXT NOT NULL CHECK(line IN ('UAE','PH')), contact TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', user_id TEXT NOT NULL DEFAULT '', name TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '', service TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT 'Manual', ad_id TEXT NOT NULL DEFAULT '', stage TEXT NOT NULL DEFAULT 'New', owner TEXT NOT NULL DEFAULT '', amount INTEGER, next_at INTEGER NOT NULL DEFAULT 0, next_note TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, updated INTEGER NOT NULL, last_inbound INTEGER NOT NULL DEFAULT 0, last_message INTEGER NOT NULL DEFAULT 0, blocked INTEGER NOT NULL DEFAULT 0, opt_clock INTEGER NOT NULL DEFAULT 0, touched INTEGER NOT NULL DEFAULT 0, archived INTEGER NOT NULL DEFAULT 0, UNIQUE(line,contact))",
      "CREATE INDEX IF NOT EXISTS crm_leads_updated ON crm_leads(archived, updated DESC)",
      "CREATE TABLE IF NOT EXISTS crm_messages (id TEXT PRIMARY KEY, lead TEXT NOT NULL, line TEXT NOT NULL, external TEXT, ts INTEGER NOT NULL, received INTEGER NOT NULL, direction TEXT NOT NULL CHECK(direction IN ('in','out','note')), kind TEXT NOT NULL DEFAULT 'text', text TEXT NOT NULL, actor TEXT NOT NULL DEFAULT '', state TEXT NOT NULL, request_id TEXT, UNIQUE(line,external), UNIQUE(request_id))",
      "CREATE INDEX IF NOT EXISTS crm_messages_lead ON crm_messages(lead,ts,id)",
      "CREATE INDEX IF NOT EXISTS crm_messages_received ON crm_messages(direction,received)",
      "CREATE TABLE IF NOT EXISTS crm_audit (id TEXT PRIMARY KEY, lead TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL)",
      "CREATE INDEX IF NOT EXISTS crm_audit_lead ON crm_audit(lead,ts)",
      "CREATE TABLE IF NOT EXISTS crm_reads (member TEXT PRIMARY KEY, seen INTEGER NOT NULL DEFAULT 0)"
    ]) await db.prepare(s).run();
  })().catch(e=>{ready.delete(db);throw e;}));
  await ready.get(db);
}
const audit = (db,now,member,id,action) => run(db,'INSERT INTO crm_audit (id,lead,ts,actor,action) VALUES (?,?,?,?,?)',crypto.randomUUID(),id,now,member,action);
const allowed = async (db,m) => m===CEO || Boolean(m && await first(db,'SELECT member FROM crm_access WHERE member=?',m));
export async function forgetCRM(db, member) {
  // Called only after existing member removal; revoke CRM separately and release their leads.
  await ensureCRM(db);
  await db.batch([query(db,'DELETE FROM crm_access WHERE member=?',member),query(db,'DELETE FROM crm_reads WHERE member=?',member),query(db,"UPDATE crm_leads SET owner='' WHERE owner=?",member)]);
}
function config(env) {
  const enabled = env.CRM_WHATSAPP_ENABLE === 'true' && typeof env.CRM_META_APP_SECRET==='string' && env.CRM_META_APP_SECRET.length>=16 && typeof env.CRM_META_VERIFY_TOKEN==='string' && env.CRM_META_VERIFY_TOKEN.length>=20;
  const accounts = Object.fromEntries(LINES.map(line=>{
    const phone=env['CRM_'+line+'_PHONE_ID'], waba=env['CRM_'+line+'_WABA_ID'], token=env['CRM_'+line+'_TOKEN'];
    return [line, enabled && /^\d{5,30}$/.test(phone||'') && /^\d{5,30}$/.test(waba||'') && typeof token==='string' && token.length>=16 ? {phone,waba,token}:null];
  }));
  // A mistaken configuration must never route both inboxes to the same number.
  if(accounts.UAE&&accounts.PH&&accounts.UAE.phone===accounts.PH.phone) return {enabled:false,accounts:{UAE:null,PH:null}};
  return {enabled,accounts};
}
/** The Philippine number may stay in the WhatsApp Business app. Then it comes through Kapso, a partner of Meta, and its keys are the ones
    the CEO saved in Settings, WhatsApp agent. Its messages arrive at /api/whatsapp and are checked there. A direct line wins over it. */
async function accountsOf(env,db) {
  const accounts={...config(env).accounts};
  if(!accounts.PH) accounts.PH=await sharedLine(db).catch(()=>null);
  return accounts;
}
const publicConfig = async (env,db) => Object.fromEntries(Object.entries(await accountsOf(env,db)).map(([k,v])=>[k,Boolean(v)]));
const same = (a,b) => {a=String(a);b=String(b);let n=a.length^b.length;for(let i=0;i<a.length;i++) n|=a.charCodeAt(i)^(b.charCodeAt(i)||0);return n===0;};
async function signed(secret,raw,signature) {
  if(!/^sha256=[a-f0-9]{64}$/i.test(signature||'')) return false;
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const sig=Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,raw)),v=>v.toString(16).padStart(2,'0')).join('');
  return same('sha256='+sig,signature.toLowerCase());
}
const hostOk = request => new URL(request.url).hostname==='www.cerevik.com';
function sourceOf(m) {
  const ad = clean(m.referral?.source_id,80);
  return m.referral?.source_type==='ad' && ID.test(ad) ? {source:'Meta ad · WhatsApp', ad} : {source:'WhatsApp',ad:''};
}
function messageText(m) {
  const type=clean(m.type,40)||'unknown';
  const text=type==='text'?m.text?.body:type==='button'?m.button?.text:type==='interactive'?(m.interactive?.button_reply||m.interactive?.list_reply)?.title:m[type]?.caption;
  return {kind:type,text:clean(text,2000)||(type==='text'?'[Empty message]':'['+type+' — attachment not available in CRM yet]')};
}
async function inbound(db,line,v,m,now) {
  if (!ID.test(m?.id||'') || m.group_id || ['reaction','system'].includes(m.type)) return;
  const phone=/^\d{6,20}$/.test(m.from||'')?m.from:'', user=key.test(m.from_user_id||'')?m.from_user_id:'', contact=phone||user;
  // An unrecognized identifier must not enter the shared inbox or get a reply.
  if(!contact) return;
  const card=(Array.isArray(v.contacts)?v.contacts:[]).find(c=>c&&(c.wa_id===phone&&phone||c.user_id===user&&user));
  const name=clean(card?.profile?.name,120), id=crypto.randomUUID(), ts=asTime(m.timestamp,now);
  if (!ts) return; // Never reopen a messaging window with an absent/stale timestamp.
  const {kind,text}=messageText(m), {source,ad}=sourceOf(m), external=m.id, messageId=crypto.randomUUID();
  // Use a single D1 batch; all statements commit together, including dedup and lead creation.
  // Separate identity per business number. No historical sync or merge of different lines.
  const result=await db.batch([
    query(db,"INSERT OR IGNORE INTO crm_leads(id,line,contact,phone,user_id,name,source,ad_id,created,updated,last_inbound,last_message) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",id,line,contact,phone,user,name,source,ad,now,now,ts,ts),
    query(db,"INSERT OR IGNORE INTO crm_messages(id,lead,line,external,ts,received,direction,kind,text,state) SELECT ?,id,?,?,?,?, 'in',?,?, 'received' FROM crm_leads WHERE line=? AND contact=? AND archived=0 RETURNING id",messageId,line,external,ts,now,kind,text,line,contact),
    query(db,"UPDATE crm_leads SET updated=MAX(updated,?),last_inbound=MAX(last_inbound,?),last_message=MAX(last_message,?),name=CASE WHEN name='' THEN ? ELSE name END,blocked=CASE WHEN ? >= opt_clock AND ? IN ('STOP','START') THEN CASE WHEN ?='STOP' THEN 1 ELSE 0 END ELSE blocked END,opt_clock=CASE WHEN ? IN ('STOP','START') THEN MAX(opt_clock,?) ELSE opt_clock END WHERE line=? AND contact=? AND archived=0 AND EXISTS(SELECT 1 FROM crm_messages WHERE id=?)",now,ts,ts,name,ts,text.toUpperCase(),text.toUpperCase(),text.toUpperCase(),ts,line,contact,messageId)
  ]);
  return Boolean(result[1]?.results?.length);
}
async function statusUpdate(db,line,s) {
  const sequence={sent:1,delivered:2,read:3,failed:4};
  if(!ID.test(s?.id||'')||!sequence[s?.status])return;
  await run(db,"UPDATE crm_messages SET state=? WHERE line=? AND external=? AND direction='out' AND (? <> 'failed' OR state NOT IN ('delivered','read')) AND CASE state WHEN 'read' THEN 3 WHEN 'delivered' THEN 2 WHEN 'sent' THEN 1 WHEN 'failed' THEN 4 ELSE 0 END < ?",s.status,line,s.id,s.status,sequence[s.status]);
}
/* The shared Philippine number. Friends write there too, so a chat becomes a lead only when the person is new: not in his contacts, no older
   chat, nobody he wrote to first, and no hidden number. Everything else is never stored. A lead stays a lead, also when he later saves the contact. */
const OWN='PH', lead=(db,contact)=>first(db,'SELECT id,owner FROM crm_leads WHERE line=? AND contact=? AND archived=0',OWN,contact);
export async function crmShared(db,now,payload,phone,personal) {
  await ensureCRM(db);
  for(const entry of [payload?.entry].flat().slice(0,100))for(const change of [entry?.changes].flat().slice(0,100)){
    const v=change?.value;if(!v||String(v.metadata?.phone_number_id||'')!==phone)continue;
    if(change.field==='messages'){
      for(const m of (Array.isArray(v.messages)?v.messages:[]).slice(0,100)){
        if(!/^\d{6,20}$/.test(m?.from||''))continue; // A hidden number could be a friend.
        if(await lead(db,m.from)||!await personal(m.from,m.from_user_id))await inbound(db,OWN,v,m,now);
      }
      for(const s of (Array.isArray(v.statuses)?v.statuses:[]).slice(0,100))await statusUpdate(db,OWN,s);
    }
    // What he answers on his phone. Kept only under an existing lead.
    if(change.field==='smb_message_echoes')for(const m of (Array.isArray(v.message_echoes)?v.message_echoes:[]).slice(0,100)){
      const ts=asTime(m?.timestamp,now);if(!ID.test(m?.id||'')||!ts||['reaction','system','edit','revoke'].includes(m.type))continue;
      await outbound(db,now,ts,String(m.to||''),m.id,messageText(m).text,'app','Phone app');
    }
  }
}
async function outbound(db,now,ts,contact,external,text,kind,actor) {
  const id=crypto.randomUUID();
  await db.batch([
    query(db,"INSERT OR IGNORE INTO crm_messages(id,lead,line,external,ts,received,direction,kind,text,actor,state) SELECT ?,id,line,?,?,?,'out',?,?,?,'sent' FROM crm_leads WHERE line=? AND contact=? AND archived=0",id,external,ts,now,kind,clean(text,2000),actor,OWN,contact),
    query(db,"UPDATE crm_leads SET updated=MAX(updated,?),last_message=MAX(last_message,?),stage=CASE WHEN stage='New' AND ?='app' THEN 'Contacted' ELSE stage END WHERE line=? AND contact=? AND archived=0 AND EXISTS(SELECT 1 FROM crm_messages WHERE id=?)",now,ts,kind,OWN,contact,id)
  ]);
}
/** The AI agent answered a lead: shown in the same chat, and counted like every answer over the API. */
export async function crmAnswer(db,now,contact,external,text) { if(ID.test(external||'')){await ensureCRM(db);await outbound(db,now,now,contact,external,text,'text','AI assistant');} }
/** Deletes a lead of the shared number with everything in it. `untouched`: only while no salesperson has claimed it. */
export async function crmDrop(db,contact,{untouched=false}={}) {
  await ensureCRM(db);const l=await lead(db,contact);if(!l||untouched&&l.owner)return false;
  await db.batch([query(db,'DELETE FROM crm_messages WHERE lead=?',l.id),query(db,'DELETE FROM crm_audit WHERE lead=?',l.id),query(db,'DELETE FROM crm_leads WHERE id=?',l.id)]);return true;
}
export async function handleCRMWebhook({request,env}) {
  const {enabled,accounts}=config(env),db=env.ANALYTICS_DB;
  if (!db||!enabled||!Object.values(accounts).some(Boolean)||!hostOk(request)) return new Response('Not found',{status:404});
  const url=new URL(request.url);
  if(request.method==='GET'){
    const challenge=url.searchParams.get('hub.challenge')||'';
    if(url.searchParams.get('hub.mode')==='subscribe'&&same(url.searchParams.get('hub.verify_token')||'',env.CRM_META_VERIFY_TOKEN)&&/^\d{1,40}$/.test(challenge)) return new Response(challenge,{headers:{'Cache-Control':'no-store'}});
    return new Response('Forbidden',{status:403});
  }
  if(request.method!=='POST')return new Response('Method not allowed',{status:405});
  if(Number(request.headers.get('content-length'))>MAX_BODY)return new Response('Too large',{status:413});
  try {
    const raw=await request.arrayBuffer();if(raw.byteLength>MAX_BODY)return new Response('Too large',{status:413});
    if(!await signed(env.CRM_META_APP_SECRET,raw,request.headers.get('X-Hub-Signature-256')))return new Response('Forbidden',{status:401});
    const body=JSON.parse(new TextDecoder().decode(raw));
    if(body.object!=='whatsapp_business_account')return new Response('OK');
    await ensureCRM(db);
    const now=Date.now();
    for(const entry of (Array.isArray(body.entry)?body.entry:[]).slice(0,100)){
      for(const change of (Array.isArray(entry.changes)?entry.changes:[]).slice(0,100)){
        if(change.field!=='messages') continue; // Never import app history or contacts.
        const v=change.value||{},phone=String(v.metadata?.phone_number_id||'');
        const line=LINES.find(k=>accounts[k]?.phone===phone&&accounts[k]?.waba===String(entry.id));
        if(!line) continue;
        for(const m of (Array.isArray(v.messages)?v.messages:[]).slice(0,100))await inbound(db,line,v,m,now);
        for(const s of (Array.isArray(v.statuses)?v.statuses:[]).slice(0,100))await statusUpdate(db,line,s);
      }
    }
    return new Response('OK',{headers:{'Cache-Control':'no-store'}});
  } catch(e) {return new Response(e instanceof SyntaxError?'Invalid payload':'Please retry',{status:e instanceof SyntaxError?400:503});}
}
function monthBounds(now) {const d=new Date(now);return [Date.UTC(d.getUTCFullYear(),d.getUTCMonth()),Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1)];}
const cap = env => Math.max(0,Math.min(900,Number.isInteger(Number(env.CRM_REPLY_CAP))&&env.CRM_REPLY_CAP!==undefined?Number(env.CRM_REPLY_CAP):900));
async function sendReply(db,env,member,l,data,now) {
  const text=clean(data.text,1500), requestId=clean(data.requestId,70), account=(await accountsOf(env,db))[l.line];
  if(!text||!uuid.test(requestId))return bad('Reply text and request ID are required.');
  if(!account)return bad('This WhatsApp line is not connected.',409);
  if(!l.owner || l.owner!==member&&member!==CEO)return bad('Claim this conversation first.',409);
  if(l.blocked||l.archived||!l.last_inbound||now-l.last_inbound>=DAY)return bad('Reply not permitted. The customer may have opted out or the 24-hour reply window has closed.',409);
  // Only customer-initiated replies. No template/marketing messages or automatic retries.
  const duplicate=await first(db,'SELECT state, lead FROM crm_messages WHERE request_id=?',requestId);
  if(duplicate)return duplicate.lead===l.id?json({ok:true,state:duplicate.state,replayed:true}):bad('Request already used.',409);
  const [from,to]=monthBounds(now), id=crypto.randomUUID();
  const res=await first(db,`INSERT INTO crm_messages(id,lead,line,ts,received,direction,text,actor,state,request_id)
    SELECT ?,id,line,?,?,'out',?,?,'pending',? FROM crm_leads
    WHERE id=? AND archived=0 AND blocked=0 AND owner<>'' AND (owner=? OR ?=?) AND last_inbound>? AND contact<>''
    AND NOT EXISTS(SELECT 1 FROM crm_messages WHERE lead=crm_leads.id AND direction='out' AND state IN ('pending','unknown'))
    AND (SELECT COUNT(*) FROM crm_messages WHERE line=? AND direction='out' AND kind='text' AND received>=? AND received<?)<?
    ON CONFLICT(request_id) DO NOTHING RETURNING id`,id,now,now,text,member,requestId,l.id,member,member,CEO,now-DAY,l.line,from,to,cap(env));
  if(!res)return bad('Reply not sent: duplicate, unresolved delivery, monthly safety limit, or conversation changed. Refresh first.',409);
  // Recheck the same authenticated grant immediately before contacting the official API.
  if(!await allowed(db,member)){await run(db,"UPDATE crm_messages SET state='cancelled' WHERE id=?",id);return bad('CRM access was removed.',403);}
  if(account.shared)await leaveAlone(db,now,[l.phone],'wrote',{mine:true}); // A colleague is in this chat now, so the AI agent stays out.
  const recipient=l.phone?{to:l.phone}:{recipient:l.user_id};
  if(!l.phone&&!l.user_id){await run(db,"UPDATE crm_messages SET state='cancelled' WHERE id=?",id);return bad('No supported WhatsApp recipient.',409);}
  try {
    const response=await fetch((account.shared?account.base:'https://graph.facebook.com/v26.0')+'/'+account.phone+'/messages',{method:'POST',redirect:'manual',headers:{...(account.shared?{'X-API-Key':account.token}:{Authorization:'Bearer '+account.token}),'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',recipient_type:'individual',...recipient,type:'text',text:{body:text,preview_url:false}}),signal:AbortSignal.timeout(12000)});
    const data=await response.json().catch(()=>null), external=data?.messages?.[0]?.id;
    if(!response.ok||!ID.test(external||'')){await run(db,"UPDATE crm_messages SET state=? WHERE id=?",response.status>=500||response.ok?'unknown':'failed',id);return bad(response.status>=500||response.ok?'Delivery uncertain. Check WhatsApp before sending again.':'Meta rejected the reply. Check your connection and message window.',502);}
    await db.batch([query(db,"UPDATE crm_messages SET state='sent',external=? WHERE id=?",external,id),query(db,"UPDATE crm_leads SET updated=?,last_message=?,stage=CASE WHEN stage='New' THEN 'Contacted' ELSE stage END WHERE id=?",now,now,l.id)]);
    await audit(db,now,member,l.id,'reply accepted');
    return json({ok:true,state:'sent'});
  }catch{
    await run(db,"UPDATE crm_messages SET state='unknown' WHERE id=? AND state='pending'",id).catch(()=>{});
    return bad('Delivery uncertain. Check WhatsApp before sending again.',502);
  }
}
const visibleLead = l => ({id:l.id,line:l.line,name:l.name,company:l.company,service:l.service,phone:l.phone,source:l.source,ad_id:l.ad_id,stage:l.stage,owner:l.owner,amount:l.amount,next_at:l.next_at,next_note:l.next_note,created:l.created,updated:l.updated,last_inbound:l.last_inbound,last_message:l.last_message,blocked:Boolean(l.blocked),archived:Boolean(l.archived)});
async function getLead(db,id){return uuid.test(id||'')?first(db,'SELECT * FROM crm_leads WHERE id=?',id):null;}
export async function handleCRMPanel({request,env,db,member,now,bodyJSON}) {
  if(!member)return bad('Please sign in.',401);
  await ensureCRM(db);
  if(!await allowed(db,member))return bad('Ask the CEO to enable sales CRM access for your account.',403);
  const owner=member===CEO,url=new URL(request.url);
  if(request.method==='GET'){
    if(url.searchParams.has('summary')){
      const seen=(await first(db,'SELECT seen FROM crm_reads WHERE member=?',member))?.seen||0;
      const n=(await first(db,"SELECT COUNT(*) AS n FROM crm_messages m JOIN crm_leads l ON l.id=m.lead WHERE m.direction='in' AND m.received>? AND l.archived=0",seen))?.n||0;
      return json({new:Number(n),seen,now});
    }
    const id=url.searchParams.get('lead');
    if(id){
      const l=await getLead(db,id);if(!l||l.archived)return bad('Lead not found.',404);
      return json({lead:visibleLead(l),messages:await rows(db,"SELECT id,ts,direction,kind,text,actor,state FROM (SELECT id,ts,direction,kind,text,actor,state FROM crm_messages WHERE lead=? ORDER BY ts DESC,id DESC LIMIT 200) ORDER BY ts,id",id)});
    }
    const shared=Boolean((await accountsOf(env,db)).PH?.shared);
    const leads=(await rows(db,'SELECT * FROM crm_leads WHERE archived=0 ORDER BY updated DESC LIMIT 500')).map(visibleLead);
    const currentMembers=owner?(await memberNames(db)||[]):[];
    const grants=owner?await rows(db,'SELECT member FROM crm_access ORDER BY member'):[];
    return json({member,owner,lines:await publicConfig(env,db),shared,leads,now,members:currentMembers.filter(n=>n!==CEO),grants:grants.map(g=>g.member),replyCap:owner?cap(env):undefined});
  }
  const data=await bodyJSON(request);
  if(data.action==='seen'){
    await run(db,'INSERT INTO crm_reads(member,seen) VALUES(?,?) ON CONFLICT(member) DO UPDATE SET seen=MAX(seen,excluded.seen)',member,Math.min(now,Math.max(0,Number(data.through)||0)));return json({ok:true});
  }
  if(data.action==='grant'){
    if(!owner)return bad('Only the CEO grants CRM access.',403);
    const who=clean(data.member,80), on=data.on;
    if(typeof on!=='boolean'||who===CEO||!(await memberNames(db)||[]).includes(who))return bad('Choose a current team member.');
    if(on)await run(db,'INSERT OR IGNORE INTO crm_access(member,granted) VALUES(?,?)',who,now);
    else await forgetCRM(db,who);
    await audit(db,now,member,'',on?'CRM access granted: '+who:'CRM access removed: '+who);
    return json({ok:true});
  }
  if(data.action==='create'){
    const name=clean(data.name,120), company=clean(data.company,160), service=clean(data.service,160), line=data.line;
    if(!name||!company||!LINES.includes(line))return bad('Contact, company and line are required.');
    const id=crypto.randomUUID();await run(db,"INSERT INTO crm_leads(id,line,contact,name,company,service,source,created,updated) VALUES(?,?,?,?,?,?,'Manual',?,?)",id,line,'manual:'+id,name,company,service,now,now);
    await audit(db,now,member,id,'created');return json({ok:true,id});
  }
  const l=await getLead(db,data.id);if(!l||l.archived)return bad('Lead not found.',404);
  if(data.action==='claim'){
    const got=await first(db,"UPDATE crm_leads SET owner=?,updated=? WHERE id=? AND owner='' AND archived=0 RETURNING id",member,now,l.id);
    if(!got)return bad('Another salesperson already claimed this lead.',409);
    await audit(db,now,member,l.id,'claimed');return json({ok:true});
  }
  if(data.action==='assign'){
    if(!owner)return bad('Only the CEO can assign leads to others.',403);
    const who=clean(data.member,80);
    if(who&&(!await allowed(db,who)||!(await memberNames(db)||[]).includes(who)&&who!==CEO))return bad('Choose an authorized sales member.');
    await run(db,'UPDATE crm_leads SET owner=?,updated=? WHERE id=? AND archived=0',who,now,l.id);
    await audit(db,now,member,l.id,'assigned: '+(who||'unassigned'));return json({ok:true});
  }
  if(data.action==='private'){
    if(!owner)return bad('Only the CEO can remove a private chat.',403);
    if(l.line!==OWN||!l.phone)return bad('This is for WhatsApp chats of the Philippine number.');
    await forgetPerson(env,db,now,[l.phone,l.user_id]);await crmDrop(db,l.contact);
    await audit(db,now,member,'','private chat removed');return json({ok:true});
  }
  if(!owner&&l.owner!==member)return bad('Only the assigned salesperson or CEO can edit this lead.',403);
  if(data.action==='update'){
    const stage=data.stage, name=clean(data.name,120),company=clean(data.company,160),service=clean(data.service,160), note=clean(data.next_note,300),next=Number(data.next_at)||0,amount=data.amount===''||data.amount==null?null:Number(data.amount);
    if(!CRM_STAGES.includes(stage)||!name||!Number.isSafeInteger(next)||next<0||next>now+366*DAY||amount!==null&&(!Number.isSafeInteger(amount)||amount<0||amount>100000000000))return bad('Invalid lead details.');
    const changed=await first(db,"UPDATE crm_leads SET name=?,company=?,service=?,stage=?,amount=?,next_at=?,next_note=?,updated=?,touched=1 WHERE id=? AND archived=0 AND (owner=? OR ?=?) RETURNING id",name,company,service,stage,amount,next,note,now,l.id,member,member,CEO);
    if(!changed)return bad('Lead changed. Refresh.',409);
    await audit(db,now,member,l.id,'updated: '+stage);return json({ok:true});
  }
  if(data.action==='note'){
    const note=clean(data.text,1500);if(!note)return bad('Write a note.');
    const saved=await first(db,"INSERT INTO crm_messages(id,lead,line,ts,received,direction,text,actor,state) SELECT ?,id,line,?,?,'note',?,?,'internal' FROM crm_leads WHERE id=? AND archived=0 AND (owner=? OR ?=?) RETURNING id",crypto.randomUUID(),now,now,note,member,l.id,member,member,CEO);
    if(!saved)return bad('Lead changed. Refresh.',409);return json({ok:true});
  }
  if(data.action==='reconcile'){
    // No automatic retry after an uncertain delivery. The CEO confirms actual WhatsApp was checked.
    if(!owner||data.checked!==true||!uuid.test(data.message||''))return bad('CEO confirmation required.',403);
    const done=await first(db,"UPDATE crm_messages SET state='unconfirmed' WHERE id=? AND lead=? AND direction='out' AND state IN ('pending','unknown') AND received<=? RETURNING id",data.message,l.id,now-60000);
    if(!done)return bad('Wait a minute and check the official WhatsApp account first.',409);
    await audit(db,now,member,l.id,'CEO reconciled uncertain delivery');return json({ok:true});
  }
  if(data.action==='reply')return sendReply(db,env,member,l,data,now);
  return bad('Unknown CRM action.');
}
