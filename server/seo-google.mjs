// Optional read-only Search Console. The service account key is a Pages secret, never a browser setting.
import { SiteError } from './agent-repository.mjs';
import { publicURL } from './seo-audit.mjs';
const TOKEN='https://oauth2.googleapis.com/token';
const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const text=new TextEncoder(),part=value=>encode(text.encode(JSON.stringify(value)));
async function access(env){
  if(!env.SEO_GOOGLE_SERVICE_ACCOUNT)throw new SiteError('Configure the Search Console service account or import a CSV export.');
  const {client_email,private_key}=JSON.parse(env.SEO_GOOGLE_SERVICE_ACCOUNT);
  const iat=Math.floor(Date.now()/1000)-30;
  const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(private_key.replace(/-----[\w ]+-----|\s/g,'')),x=>x.charCodeAt(0)),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
  const body=part({alg:'RS256',typ:'JWT'})+'.'+part({iss:client_email,scope:'https://www.googleapis.com/auth/webmasters.readonly',aud:TOKEN,iat,exp:iat+600});
  const assertion=body+'.'+encode(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,text.encode(body)));
  const r=await fetch(TOKEN,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(12000),body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
  if(!r.ok)throw new SiteError('Google rejected the service account. Check the Pages secret.');
  return (await r.json()).access_token;
}
export async function googleReport(env,data){
  const url=publicURL(data.url),token=await access(env);
  const call=async (path,body)=>{
    const r=await fetch(path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},redirect:'manual',signal:AbortSignal.timeout(18000),body:body?JSON.stringify(body):undefined});
    if(!r.ok)throw new SiteError('Search Console returned '+r.status+'. Check property permissions, API access and quota.');
    return r.json();
  };
  const sites=(await call('https://www.googleapis.com/webmasters/v3/sites')).siteEntry||[];
  const property=sites.filter(s=>s.permissionLevel!=='siteUnverifiedUser').map(s=>s.siteUrl).filter(s=>s.startsWith('sc-domain:')?(url.hostname===s.slice(10)||url.hostname.endsWith('.'+s.slice(10))):url.href.startsWith(s)).sort((a,b)=>b.length-a.length)[0];
  if(!property)throw new SiteError('Grant the service account access to this verified property in Search Console first.');
  if(data.action==='inspect'){
    const result=await call('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',{siteUrl:property,inspectionUrl:url.href,languageCode:'en-US'});
    const i=result.inspectionResult?.indexStatusResult||{};
    return {coverage:i.coverageState||'Unknown',last:i.lastCrawlTime||'',canonical:i.googleCanonical||'',verdict:i.verdict||'Unknown'};
  }
  const days=[7,28,90].includes(data.days)?data.days:28;
  const date=n=>new Date(Date.now()-n*86400000).toISOString().slice(0,10);
  const startDate=date(days+2),endDate=date(3);
  const fetchRows=async dimension=>{
    const j=await call('https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(property)+'/searchAnalytics/query',{startDate,endDate,dimensions:[dimension],rowLimit:250,type:'web',dataState:'final'});
    return (j.rows||[]).map(x=>[x.keys[0],x.impressions,x.clicks,100*x.ctr,x.position]);
  };
  const [daily,queries,countries,pages]=await Promise.all(['date','query','country','page'].map(fetchRows));
  return {property,startDate,endDate,daily,queries,countries,pages};
}
