// Fixed read operations only. Neither the host, zone ID nor credential comes from an HTTP request.
import { date, day, uid } from './store.mjs';
const api='https://api.cloudflare.com/client/v4';
const query=`query CyberActivity($zoneTag: string, $filter: FirewallEventsAdaptiveFilter_InputObject) {
 viewer { zones(filter:{zoneTag:$zoneTag}) {
   firewallEventsAdaptive(filter:$filter, limit:100, orderBy:[datetime_DESC]) { datetime action source }
 } }
}`;
function binding(env,w){
  if(w.site==='cerevik' && w.client==='cerevik' && w.domain==='www.cerevik.com')
    return {zone:'cerevik.com',id:env.CYBER_CF_ZONE_ID,token:env.CYBER_CF_READ_TOKEN};
  // An operator provisions a separate server-side binding for each approved site.
  try {
    const map=JSON.parse(env.CYBER_CF_CLIENTS||'{}');
    const record=map[w.site];
    if(record?.client===w.client && record.domain===w.domain && /^[A-Z0-9_]{1,30}$/.test(record.slot)
      && (w.domain===record.zone||w.domain.endsWith('.'+record.zone)))
      return {zone:record.zone,id:record.zoneId,token:env['CYBER_CF_READ_'+record.slot]};
  }catch{}
  return {};
}
export function configured(env,w){
  const b=binding(env,w);
  return Boolean(b.token && /^[a-f0-9]{32}$/i.test(b.id));
}
const brief=v=>typeof v==='string'&&/^[a-z0-9 ._,:()/-]{1,70}$/i.test(v)?v:'';
const valid=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?date(Date.parse(v)):'';
function status(code,errors){
  if(code===402||/plan|upgrade|subscription|entitlement|not available for/i.test(errors))return 'subscription';
  if(code===401||code===403||/permission|unauthorized|authentication|access denied/i.test(errors))return 'denied';
  if(code===404||code===400)return 'unavailable';
  return 'failed';
}
export async function syncCloudflare(env,w,now,previous=0){
  const {zone,id,token}=binding(env,w);
  const result={at:now,state:'disconnected',services:{},data:{},evidence:[],events:[]};
  if(!configured(env,w))return result;
  const scope=w.grant.scope,has=k=>scope.includes(k);
  async function get(key,path,body){
    let data;
    try{
      const r=await fetch(api+(body?'/graphql':'/zones/'+id+path),{
        method:body?'POST':'GET',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(6000),
        headers:{Authorization:'Bearer '+token,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},
        body:body?JSON.stringify(body):undefined
      });
      data=await r.json().catch(()=>null);
      if(!r.ok||data?.errors?.length||(!body&&data?.success!==true)){
        result.services[key]=status(r.status,JSON.stringify(data?.errors||[]));return;
      }
      const value=body?data?.data?.viewer?.zones?.[0]?.firewallEventsAdaptive:data?.result;
      result.services[key]=value==null?'unavailable':'connected';
      return value;
    }catch{result.services[key]='failed';}
  }
  const base=await get('zone','');
  if(base?.name!==zone||base?.id!==id||base?.status!=='active'){
    result.state=base?'denied':result.services.zone;result.services.zone=result.state;return result;
  }
  result.state='connected';
  result.data.zone='active';
  const evidence=(control,value,meta={})=>result.evidence.push({id:uid(),control,result:value,source:'Cloudflare',kind:'provider',
    responsible:'CEO',verified:date(now),until:date(now+day),at:now,meta});
  const tasks=[];
  function load(key,path,use,body){
    tasks.push(async()=>{const value=await get(key,path,body);if(value!=null)try{use(value);}catch{result.services[key]='unavailable';}});
  }
  const setting=(key,name,field,values,pass)=>load(key,'/settings/'+name,r=>{
    if(!values.includes(r.value)){result.services[key]='unavailable';return;}
    result.data[key]=r.value;
    evidence(key,pass.includes(r.value)?'pass':'attention',{[field]:r.value});
  });
  if(has('web'))setting('https','always_use_https','enforcement',['on','off'],['on']);
  if(has('tls')){
    setting('tls','min_tls_version','minimum',['1.0','1.1','1.2','1.3'],['1.2','1.3']);
    setting('ssl','ssl','encryption',['off','flexible','full','strict','origin_pull'],['strict','origin_pull']);
    load('certificate','/ssl/certificate_packs?status=all',packs=>{
      const matches=host=>host===w.domain||host==='*.'+w.domain.split('.').slice(1).join('.');
      const cert=packs.filter(p=>p.status==='active').flatMap(p=>(p.certificates||[]).map(c=>({...c,hosts:c.hosts||p.hosts})))
       .filter(c=>c.hosts?.some(matches)&&valid(c.expires_on)).sort((a,b)=>Date.parse(a.expires_on)-Date.parse(b.expires_on))[0];
      if(!cert){result.services.certificate='unavailable';return;}
      const expires=valid(cert.expires_on);
      result.data.certificate={issuer:brief(cert.issuer),expires,validFrom:valid(cert.not_before)};
      evidence('certificate',expires<=date(now)?'failed':expires<=date(now+14*day)?'attention':'pass',result.data.certificate);
    });
  }
  if(has('dns')){
    load('dnssec','/dnssec',r=>{
      if(!['active','disabled','pending','pending-disabled','disabled-pending','error'].includes(r.status)){result.services.dnssec='unavailable';return;}
      result.data.dnssec=r.status;evidence('dnssec',r.status==='active'?'pass':'attention',{provider:'Cloudflare'});
    });
    load('dns','/dns_records?type=TXT&per_page=100',rows=>{
      // A record's presence does not verify mail delivery or alignment. No raw TXT contents leave this function.
      result.data.dns={txtSample:rows.length,spfRecords:rows.filter(x=>x.name===zone&&/^"?v=spf1\b/i.test(x.content)).length,
       dmarcRecords:rows.filter(x=>x.name==='_dmarc.'+zone&&/^"?v=DMARC1\b/i.test(x.content)).length,
       dkimRecords:rows.filter(x=>x.name?.endsWith('._domainkey.'+zone)).length};
    });
  }
  if(has('cloud')){
    load('waf','/rulesets/phases/http_request_firewall_managed/entrypoint',r=>{
      const enabled=r.rules.filter(rule=>rule.enabled===true).length;
      result.data.waf={enabled,total:r.rules.length,updated:valid(r.last_updated)};
      if(r.rules.length&&!enabled)evidence('waf','attention');
    });
    load('bots','/bot_management',r=>{
      const fields=Object.fromEntries(['enable_js','fight_mode','sbfm_static_resource_protection','auto_update_model'].filter(k=>typeof r[k]==='boolean').map(k=>[k,r[k]]));
      if(Object.keys(fields).length)result.data.bots=fields;else result.services.bots='unavailable';
    });
  }
  if(has('monitor')){
    const since=Math.max(previous||0,now-day);
    const filter={datetime_geq:new Date(since).toISOString(),datetime_lt:new Date(now).toISOString()};
    load('analytics','',rows=>{
      const map=new Map();
      for(const row of rows){
        const t=Date.parse(row.datetime);
        if(!Number.isFinite(t)||t<since||t>=now)continue;
        const h=Math.floor(t/3600000)*3600000,action=brief(row.action),source=brief(row.source),key=[h,action,source].join('|');
        if(!map.has(key))map.set(key,{at:h,action,source,count:0});
        map.get(key).count++;
      }
      result.events=[...map.values()];result.data.analytics={since,until:now,sampledRows:rows.length,limit:100};
    },{query,variables:{zoneTag:id,filter}});
  }
  // Respect the Workers connection limit. API errors are reduced to status codes.
  await Promise.all(Array.from({length:4},async()=>{while(tasks.length)await tasks.shift()();}));
  return result;
}
