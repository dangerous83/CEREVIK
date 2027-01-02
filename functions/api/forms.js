import { ensureEnquiries, deliverEnquiry, relayReport, relayTicket } from '../../server/enquiries.mjs';
import { enquiryAlert, heldAlert } from '../../server/alerts.mjs';
import { fileTicket, readUpTo } from '../../server/files.mjs';
import { keepCopy } from '../../server/care.mjs';
import { count, limit, networkOf, suspicious } from '../../server/guard.mjs';
import { countryOf, initialise } from '../../server/analytics.mjs';
import { AD_SOURCE } from '../../server/catalogue.mjs';
import { briefOf } from '../../server/brief.mjs';
// First-party form endpoint: one activated recipient and one canonical origin.
// Never let a visitor choose the recipient, forwarding URL or mail headers.
const reply = (body, status = 200) => new Response(JSON.stringify(body), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const clean = (value, max) => String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0,max);

const digest = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('');
/* SITE: more messages than this on one day are a flood. They are still kept, without a pop-up and an email for each. */
const TEN = 600000, DAY = 86400000, LIMITS = { ten: 5, day: 20, site: 100, spare: 30 };
// While the database is down nothing can be counted there, so each running copy of this file takes only a few messages.
let spare = { slot: 0, used: 0 };

export async function onRequestPost({request,env,waitUntil}) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply({success:false,error:'Invalid request origin.'},403);
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return reply({success:false,error:'Invalid form format.'},415);
  let data;
  try {const bytes=await readUpTo(request,48000);if(!bytes)throw new Error();const raw=new TextDecoder().decode(bytes);if(raw.length>12000)throw new Error();data=JSON.parse(raw);if(!data||typeof data!=='object')throw new Error();} catch {return reply({success:false,error:'Invalid form data.'},400);}
  // The visitor's browser says what the mail service answered.
  if (data.type==='relay') {
    try {return reply({success:await relayReport(env,data)});} catch {return reply({success:false},503);}
  }
  const email=clean(data.email,120),type=data.type;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !['project-enquiry','newsletter'].includes(type)) return reply({success:false,error:'Please enter a valid email address.'},400);
  const name=clean(data.name,80),message=clean(data.message,2000);
  // The form has no message field: the chosen services say what the client needs. A message comes along when the visitor made something on another page.
  if(type==='project-enquiry'&&(!name||!(clean(data.services,300)||message.length>=20)||data.consent!==true))return reply({success:false,error:'Please complete the project details and consent checkbox.'},400);
  const now=Date.now(),id=clean(data.requestId,50)||crypto.randomUUID();
  if(!/^[a-f0-9-]{36}$/.test(id))return reply({success:false,error:'Invalid request reference.'},400);
  const stored={name:type==='newsletter'?'Newsletter signup':name,email,type};
  if(type==='project-enquiry')for(const [key,max] of Object.entries({company:100,phone:24,services:300,budget:80,timeline:80,source:60,links:300,files:900,ref:80}))stored[key]=clean(data[key],max);
  // The questions that only one page asks, for example the kind of partnership (server/brief.mjs).
  const brief=type==='project-enquiry'?briefOf(data.brief):null;if(brief)stored.brief=brief;
  // Which of our ads brought this client: only while the privacy page says so (SITE.adSource in src/site.mjs).
  if(AD_SOURCE&&type==='project-enquiry'&&/^[a-z0-9]{6}$/.test(data.ad||''))stored.ad=data.ad;
  stored.message=type==='newsletter'?'Please add this email address to the CEREVIK newsletter.':message;
  let why=suspicious(stored,data.website||data.company_website);
  const entry={id,created:now,kind:type,payload:JSON.stringify(stored),delivery:why?'held':'queued',country:type==='project-enquiry'?countryOf(request):''};
  try {
    const db=env.ANALYTICS_DB;if(!db)throw new Error('Storage unavailable');
    await initialise(db);await ensureEnquiries(db);
    const who=networkOf(request),today=Math.floor(now/DAY);
    if(!await limit(db,`forms:${await digest(`${who}:${Math.floor(now/TEN)}`)}`,LIMITS.ten,now+TEN)||!await limit(db,`forms-day:${await digest(`${who}:day:${today}`)}`,LIMITS.day,now+DAY))return reply({success:false,error:'Please wait a few minutes before sending another request, or email info@cerevik.com.'},429);
    const flood=await count(db,`forms-site:${today}`,now+DAY)>LIMITS.site;
    if(flood&&!why){why='Far more messages than usual came in today.';entry.delivery='held';}
    // Pressing Send again after a lost answer keeps one message, with its newest words.
    const row=await db.prepare(`INSERT INTO enquiries (id,created,kind,payload,delivery,delivery_detail,country) VALUES (?1,?2,?3,?4,?5,?6,?7)
      ON CONFLICT(id) DO UPDATE SET payload=excluded.payload WHERE enquiries.kind=excluded.kind AND enquiries.trashed=0 AND enquiries.created>?2-3600000 RETURNING created,delivery`).bind(id,now,type,entry.payload,entry.delivery,why,entry.country).first();
    if(row)waitUntil(keepCopy(env,{...entry,...row}));
    const held=why||row?.delivery==='held',ticket=held?'':await relayTicket(env,id).catch(()=>'');
    // A brief with files gets the permission to add them now. They follow one by one to /api/files.
    const files=type==='project-enquiry'&&stored.files?await fileTicket(env,id).catch(()=>''):'';
    if(held)waitUntil(heldAlert(env,now,flood).catch(()=>{}));
    else if(row)waitUntil(Promise.allSettled([enquiryAlert(env,now,id,type,stored),ticket?null:deliverEnquiry(env,id)]));
    return reply({success:true,reference:id,delivery:'queued',leadAccepted:type==='project-enquiry'&&Boolean(row)&&!held&&row.created===now,...(ticket?{ticket}:{}),...(files?{files}:{})});
  } catch {
    // The inbox cannot be reached. The private bucket holds the message until it can (server/care.mjs brings it back).
    const slot=Math.floor(now/TEN);if(spare.slot!==slot)spare={slot,used:0};
    if(spare.used++<LIMITS.spare&&await keepCopy(env,entry))return reply({success:true,reference:id,delivery:'queued'});
    return reply({success:false,error:'We could not save your enquiry. Your details are still here; please try again or email info@cerevik.com.'},503);
  }
}
