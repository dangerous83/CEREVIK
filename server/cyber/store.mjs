// Every query is scoped to the authenticated principal, mode, client and site.
// The only cross-client projection is the owner's site selector with summary numbers.
export const principal = 'cerevik:founder';
const tables = new Set(["authorizations","integrations","reviews","controls","evidence","findings","scores","events","incidents","remediation_tasks","reports","notifications","service_packages","audit_logs","settings"]);
export const uid = () => crypto.randomUUID();
export const day = 86400000;
export const date = t => new Date(t).toISOString().slice(0,10);
export function check(ok, code='INVALID', status=400) {
  if (!ok) throw Object.assign(new Error(code),{code,status});
}
export function clean(x, max=160, required=false) {
  check(x==null||typeof x==='string');
  const v=(x||'').trim();
  check(v.length<=max && (!required||v) && !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(v.replace(/[\r\n]/g,'')));
  check(!/(?:-----BEGIN |(?:bearer|password(?! policy\b)|passphrase|secret|token|api[ _-]?key)[\s:=]+\S{3,}|[\w-]{35,}\.[\w-]{12,}\.[\w-]{12,}|[A-Za-z\d_+\/-]{40,}={0,2})/i.test(v),'SENSITIVE');
  return v;
}
export function one(value, allowed) { check(allowed.includes(value)); return value; }
export function iso(v,optional=false) {
  if(optional && !v)return '';
  check(typeof v==='string' && /^20\d\d-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)) && date(Date.parse(v))===v);
  return v;
}
export function fields(input, keys) {
  return Object.fromEntries(keys.map(k=>[k,clean(input[k],['notes','summary','impact','lessons','improvement','verification'].includes(k)?600:160)]));
}
export function scopeFor(db, mode, client, site) {
  const args=[mode,client,site], where='mode=? AND client=? AND site=?';
  const stmt=(sql,...v)=>db.prepare(sql).bind(...v);
  const table=t=>{check(tables.has(t)); return 'cyber_'+t;};
  const rows=r=>r.results.map(x=>({...JSON.parse(x.data),id:x.id,at:x.at}));
  const get=(t,id)=>stmt('SELECT id,at,data FROM '+table(t)+' WHERE '+where+' AND id=?',...args,id);
  const list=(t,n)=>stmt('SELECT id,at,data FROM '+table(t)+' WHERE '+where+' ORDER BY at DESC,id LIMIT ?',...args,n);
  const pending=new Map();
  function put(t,data,id=uid(),at=Date.now()) {
    table(t);
    if(!pending.has(t))pending.set(t,new Map());
    pending.get(t).set(id,{data,at});
    return id;
  }
  async function save(w, audit, time=Date.now(), create=false, createClient=false, trim=0) {
    const queries=[];
    if(createClient)queries.push(stmt('INSERT INTO cyber_clients(mode,id,owner,name,ref,created) VALUES(?,?,?,?,?,?)',mode,client,principal,w.company,w.ref,time));
    if(create)queries.push(stmt('INSERT INTO cyber_websites(mode,client,site,domain,updated,data) VALUES(?,?,?,?,?,?)',...args,w.domain,time,JSON.stringify(w)));
    else {
      // The CHECK constraint aborts the entire D1 batch on a concurrent edit, including revoked authority.
      queries.push(stmt('UPDATE cyber_websites SET revision=CASE WHEN revision=? THEN revision+1 ELSE -1 END,updated=?,data=? WHERE '+where,
        w.revision,time,JSON.stringify(w),...args));
    }
    if(audit)put('audit_logs',{action:audit,actor:principal},uid(),time);
    for (const [t,entries] of pending) {
      const items=[...entries];
      while(items.length){
        const group=items.splice(0,15);
        queries.push(stmt('INSERT INTO '+table(t)+'(mode,client,site,id,at,data) VALUES '+group.map(()=>'(?,?,?,?,?,?)').join(',')+
          ' ON CONFLICT(mode,client,site,id) DO UPDATE SET at=excluded.at,data=excluded.data',
          ...group.flatMap(([id,r])=>[...args,id,r.at,JSON.stringify(r.data)])));
      }
    }
    if(trim)for(const t of ['reviews','events','reports','scores','notifications','audit_logs','controls','integrations','evidence'])
      queries.push(stmt('DELETE FROM '+table(t)+' WHERE '+where+' AND at < ?',...args,trim));
    try { await db.batch(queries); pending.clear(); }
    catch(e) {
      if(/constraint|unique/i.test(String(e))) check(false,'CONFLICT',409);
      throw e;
    }
  }
  return {put,save,args,async read(t,id){return rows(await get(t,id).all())[0];},
    async many(counts){
      const keys=Object.keys(counts), results=await db.batch(keys.map(t=>list(t,counts[t])));
      return Object.fromEntries(keys.map((k,i)=>[k,rows(results[i])]));
    },
    async all(t,n=300){return rows(await list(t,n).all());},
    async siteData(){
      const r=await stmt('SELECT w.data,w.revision FROM cyber_websites w JOIN cyber_clients c ON c.mode=w.mode AND c.id=w.client WHERE w.mode=? AND w.client=? AND w.site=? AND c.owner=?',...args,principal).first();
      check(r,'MISSING',404);return {...JSON.parse(r.data),revision:r.revision,client,site};
    }};
}
export async function directory(db, mode){
  const r=await db.prepare(`SELECT w.client,w.site,w.domain,w.data FROM cyber_websites w JOIN cyber_clients c ON c.mode=w.mode AND c.id=w.client WHERE w.mode=? AND c.owner=? ORDER BY c.created,w.site='studio' DESC,w.site`).bind(mode,principal).all();
  return r.results.map(row=>{const {company,ref,name,internal,watch,grant,archived,paused,lastScore,frequency,issueCount,sync}=JSON.parse(row.data);
    return {client:row.client,site:row.site,domain:row.domain,company,ref,name,internal,watch,expires:grant?.expires,authorized:!!grant,archived,paused,lastScore,frequency,issueCount,connection:sync?.state};
  });
}
