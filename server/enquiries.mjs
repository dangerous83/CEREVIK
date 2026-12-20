export const ENQUIRIES_SCHEMA = `CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, created INTEGER NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL, delivery TEXT NOT NULL DEFAULT 'queued')`;

const ready = new WeakMap();
export async function ensureEnquiries(db) {
  if (!ready.has(db)) ready.set(db, (async () => {
    await db.prepare(ENQUIRIES_SCHEMA).run();
    const columns = await db.prepare('PRAGMA table_info(enquiries)').all();
    for (const [name, definition] of Object.entries({trashed:'INTEGER NOT NULL DEFAULT 0',last_attempt:'INTEGER NOT NULL DEFAULT 0',attempts:'INTEGER NOT NULL DEFAULT 0',delivery_detail:"TEXT NOT NULL DEFAULT ''"})) {
      if (!columns.results.some(c => c.name === name)) {
        try { await db.prepare(`ALTER TABLE enquiries ADD COLUMN ${name} ${definition}`).run(); }
        catch (error) { if (!/duplicate column/i.test(error.message)) throw error; }
      }
    }
  })().catch(error => {ready.delete(db);throw error;}));
  await ready.get(db);
}

// Recipient is fixed by the server. Keys and sender configuration stay in encrypted hosting settings.
export async function deliverEnquiry(env, id) {
  const db=env.ANALYTICS_DB;await ensureEnquiries(db);
  const row=await db.prepare("UPDATE enquiries SET delivery='sending', attempts=attempts+1,last_attempt=? WHERE id=? AND trashed=0 AND delivery<>'accepted' AND (delivery<>'sending' OR last_attempt<?) RETURNING payload,kind").bind(Date.now(),id,Date.now()-60000).first();
  if(!row)return;
  const data=JSON.parse(row.payload);let status='deferred',detail='';
  try {
    let response;
    if(env.RESEND_API_KEY) {
      response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':`cerevik-enquiry/${id}`},body:JSON.stringify({from:env.EMAIL_FROM||'CEREVIK <forms@cerevik.com>',to:['info@cerevik.com'],reply_to:data.email,subject:row.kind==='newsletter'?'Newsletter signup — CEREVIK':`Project brief — ${String(data.name||'Website enquiry').replace(/[\r\n]/g,' ').slice(0,80)}`,text:Object.entries(data).filter(([,v])=>v).map(([k,v])=>`${k}: ${v}`).join('\n\n')}),signal:AbortSignal.timeout(20000)});
      const result=await response.json();
      if(response.ok&&result.id){status='accepted';detail='Resend accepted the notification.';}
      else detail=`Resend HTTP ${response.status}: ${String(result.message||'Delivery was not accepted.').slice(0,200)}`;
    } else {
      const fields=new URLSearchParams({...data,_replyto:data.email,_subject:row.kind==='newsletter'?'Newsletter signup — CEREVIK':`Project brief — ${data.name}`,_template:'table',_url:'https://www.cerevik.com/'});
      response=await fetch('https://formsubmit.co/ajax/7d4ed1d15b323d91cdf65005d1ab49a0',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded',Origin:'https://www.cerevik.com',Referer:'https://www.cerevik.com/'},body:fields.toString(),signal:AbortSignal.timeout(20000)});
      const text=await response.text();let result;try{result=JSON.parse(text);}catch{result={};}
      if(response.ok&&(result.success===true||result.success==='true')&&!/activat|check your email/i.test(result.message||'')){status='accepted';detail='FormSubmit accepted the notification.';}
      else if(/activat/i.test(result.message||'')){status='activation-required';detail='FormSubmit requests activation for www.cerevik.com.';}
      else detail=`FormSubmit HTTP ${response.status}. Notification was not accepted.`;
    }
  }catch{detail='The email service timed out or could not be reached.';}
  await db.prepare('UPDATE enquiries SET delivery=?,delivery_detail=? WHERE id=?').bind(status,detail,id).run();
}
