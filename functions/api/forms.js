// First-party form endpoint: one activated recipient and one canonical origin.
// Never let a visitor choose the recipient, forwarding URL or mail headers.
const CANONICAL = 'https://www.cerevik.com/';
const FORMSUBMIT = 'https://formsubmit.co/ajax/7d4ed1d15b323d91cdf65005d1ab49a0';
const reply = (body, status = 200) => new Response(JSON.stringify(body), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const clean = (value, max) => String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0,max);

export async function onRequestPost({request,env}) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply({success:false,error:'Invalid request origin.'},403);
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return reply({success:false,error:'Invalid form format.'},415);
  let data;
  try {const raw=await request.text();if(raw.length>12000)throw new Error();data=JSON.parse(raw);} catch {return reply({success:false,error:'Invalid form data.'},400);}
  const email=clean(data.email,120),type=data.type;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !['project-enquiry','newsletter'].includes(type)) return reply({success:false,error:'Please enter a valid email address.'},400);
  if (data.website || data.company_website) return reply({success:true});
  const name=clean(data.name,80),message=clean(data.message,2000);
  if(type==='project-enquiry'&&(!name||message.length<20||data.consent!==true))return reply({success:false,error:'Please complete the project details and consent checkbox.'},400);
  try {
    if(!env.ANALYTICS_DB)throw new Error('Storage unavailable');
    await env.ANALYTICS_DB.prepare('CREATE TABLE IF NOT EXISTS analytics_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)').run();
    const now=Date.now(),bucket=Math.floor(now/600000);
    const key=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${request.headers.get('CF-Connecting-IP')||'unknown'}:${bucket}`)))].map(x=>x.toString(16).padStart(2,'0')).join('');
    const row=await env.ANALYTICS_DB.prepare('INSERT INTO analytics_limits (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(`forms:${key}`,now+600000).first();
    if(row.count>5)return reply({success:false,error:'Please wait a few minutes before sending another request, or email info@cerevik.com.'},429);
    const fields=new URLSearchParams({name:type==='newsletter'?'Newsletter signup':name,email,_replyto:email,_subject:type==='newsletter'?'Newsletter signup — CEREVIK':`Project brief — ${name}`,_template:'table',_url:CANONICAL,type});
    if(type==='project-enquiry')for(const [key,max] of Object.entries({company:100,phone:24,services:300,budget:80,timeline:80,source:60,links:300,ref:80}))fields.set(key,clean(data[key],max));
    fields.set('message',type==='newsletter'?'Please add this email address to the CEREVIK newsletter.':message);
    const upstream=await fetch(FORMSUBMIT,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded',Origin:'https://www.cerevik.com',Referer:CANONICAL},body:fields.toString(),signal:AbortSignal.timeout(25000)});
    const result=await upstream.json();
    if(upstream.ok&&(result.success===true||result.success==='true')&&!/needs? activation|activate.*form|check your email/i.test(result.message||''))return reply({success:true});
    if(/activat|confirm.*email/i.test(result.message||''))return reply({success:false,error:'Email delivery is awaiting confirmation for www.cerevik.com. Please email info@cerevik.com directly while we complete the connection.'},409);
    return reply({success:false,error:'The email service could not accept your request. Your details are still here; please try again or email info@cerevik.com.'},502);
  } catch {return reply({success:false,error:'The email service did not respond in time. Your details are still here; please try again or email info@cerevik.com.'},503);}
}
