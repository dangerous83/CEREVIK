// Only public web pages. No cookies, credentials, query strings, arbitrary ports or client headers.
import { SiteError, HOME } from './agent-repository.mjs';
export function publicURL(input,base) {
  let u;
  try {
    if (typeof input !== 'string' || input.length>1500 || /[\x00-\x20\\]/.test(input)) throw Error();
    u=new URL(base || input.includes('://') ? input : 'https://'+input, base);
    if (!/^https?:$/.test(u.protocol)||u.username||u.password||u.port||u.hostname.length>253||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(u.hostname)||
      /(^|\.)(local|test|localhost|invalid|internal|lan|home|localdomain|arpa|onion|example)$/.test(u.hostname)) throw Error();
    u.protocol='https:'; u.hash=''; u.search='';
    if(u.hostname==='cerevik.com') u.hostname='www.cerevik.com';
    const path=decodeURIComponent(u.pathname);
    if(/^\/(?:admin|api|server|functions|tools|src|node_modules|logout|signout|\.)(?:[/.]|$)/i.test(path)||/\/\.|\\|[\0-\x1f]/.test(path)) throw Error();
  }catch{throw new SiteError('Enter a public website or page, for example www.cerevik.com/services.');}
  return u;
}
async function bytes(r,max) {
  if(!r.body) return '';
  const reader=r.body.getReader(), dec=new TextDecoder(); let out='', total=0;
  while(true){
    const {value,done}=await reader.read(); if(done) return out+dec.decode();
    total+=value.byteLength;
    if(total>max){await reader.cancel();throw new SiteError('Response too large for this audit.');}
    out+=dec.decode(value,{stream:true});
  }
}
const options=()=>({redirect:'manual',credentials:'omit',signal:AbortSignal.timeout(10500),headers:{'User-Agent':'CerevikSEO/1.0 (+https://www.cerevik.com/contact)'}});
const denyIP=ip=>ip.includes(':')?!/^[23][0-9a-f]{3}:/i.test(ip)||/^200[12]:/i.test(ip)&&/^200(?:2:|1:(?:0*:|db8:|1[0-9a-f]:|2[0-9a-f]:))/i.test(ip):
 !/^\d+\.\d+\.\d+\.\d+$/.test(ip)||/^(?:0|10|127|169\.254|172\.(?:1[6-9]|2\d|3[01])|192\.(?:0|168|88)|198\.(?:1[89]|51)|203\.0\.113|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])|22[4-9]|2[3-5]\d)\./.test(ip);
async function checkHost(host){
  // Cloudflare public fetch only, with an extra fail-closed public DNS check per request and redirect.
  const records=(await Promise.all(['A','AAAA'].map(async type=>{
    const response=await fetch('https://dns.google/resolve?name='+encodeURIComponent(host)+'&type='+type,options());
    if(!response.ok) throw new SiteError('Cannot verify public DNS for this site.');
    const r=await response.json();
    if(r.Status!==0) throw new SiteError('Could not resolve this public domain.');
    return (r.Answer||[]).filter(a=>a.type===1||a.type===28).map(a=>a.data);
  }))).flat();
  if(!records.length||records.some(denyIP))throw new SiteError('This domain does not resolve exclusively to public addresses.');
}
function allowed(text,path){
  const groups=[]; let g=null;
  for(const line of text.split(/\r?\n/)){
    const m=line.split('#')[0].match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/);if(!m)continue;
    const [,name,v]=m;
    if(/^user-agent$/i.test(name)){
      if(!g||g.rules.length)groups.push(g={agents:[],rules:[]});
      g.agents.push(v.toLowerCase());
    }else if(g&&/^(allow|disallow)$/i.test(name)&&v&&v.length<600)g.rules.push([v,/^allow$/i.test(name)]);
  }
  const agent=groups.some(g=>g.agents.includes('cerevikseo'))?'cerevikseo':'*';
  const match=pattern=>{
    const end=pattern.endsWith('$'), parts=(end?pattern.slice(0,-1):pattern).split('*');
    if(!path.startsWith(parts[0]))return false;
    let pos=parts[0].length;
    for(const part of parts.slice(1)){const i=path.indexOf(part,pos);if(i<0)return false;pos=i+part.length;}
    return !end || (parts.length===1 ? pos===path.length : path.endsWith(parts.at(-1)));
  };
  const rules=groups.filter(g=>g.agents.includes(agent)).flatMap(g=>g.rules).filter(([v])=>match(v)).sort((a,b)=>b[0].length-a[0].length||Number(b[1])-Number(a[1]));
  return rules[0]?.[1]??true;
}
async function load(env,url){
  if(url.origin===HOME)return env.ASSETS.fetch(new Request(url.href,options()));
  return fetch(url.href,options());
}
function resolveLink(value,url) {
  if(!value||value.startsWith('#'))return '';
  try{
    const u=publicURL(value,url.href);
    if(u.origin!==url.origin||/\.(?!html?$|php$|aspx?$)[a-z0-9]{1,8}$/i.test(u.pathname))return '';
    return u.href;
  }catch{return ''}
}
export async function analyze(html,url,headers) {
  const meta={},links=new Set(),titles=[],heads=[],canon=[],langs=new Set();
  let images=0,missing=0,empty=0,external=0,schema=0,lang='',badSchema=0;
  const read=(list)=>({element(){list.push('')},text(t){if(list.length)list[list.length-1]+=t.text.slice(0,750)}});
  const tag=(callback)=>({element:e=>{callback(k=>e.getAttribute(k))}});
  const parser=new HTMLRewriter()
    .on('html',tag(a=>{lang=a('lang')||''}))
    .on('title',read(titles)).on('h1',read(heads))
    .on('meta',tag(a=>{const name=(a('name')||a('property')||'').toLowerCase();if(['description','robots','googlebot','viewport','og:title','og:image'].includes(name))meta[name]=(meta[name]||'')+(a('content')||'').slice(0,750)}))
    .on('link',tag(a=>{const rel=(a('rel')||'').toLowerCase();if(rel==='canonical')canon.push(a('href')||'');if(rel==='alternate'&&a('hreflang'))langs.add(a('hreflang'))}))
    .on('img',tag(a=>{images++;if(a('alt')==null)missing++;else if(!a('alt').trim())empty++}))
    .on('a[href]',tag(a=>{const href=a('href'), v=resolveLink(href,url);if(v&&v!==url.href&&links.size<180)links.add(v);else if(/^https?:/i.test(href)&&!href.startsWith(url.origin+'/'))external++}));
  const scripts=[];
  await parser.on('script[type="application/ld+json"]',{element(){scripts.push('')},text(t){scripts[scripts.length-1]+=t.text}}).transform(new Response(html, {headers:{'Content-Type':'text/html;charset=UTF-8'}})).text();
  for(const s of scripts)try{JSON.parse(s);schema++}catch{badSchema++}
  const clean=s=>(s||'').replace(/&(amp|lt|gt|quot|apos|#39|nbsp);/g,(_,n)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'","#39":"'","nbsp":" "})[n]).replace(/\s+/g,' ').trim().slice(0,500);
  const title=clean(titles[0]),description=clean(meta.description), h1=clean(heads[0]);
  let canonical=''; if(canon[0])try{const c=new URL(canon[0],url);if(/^https?:$/.test(c.protocol)&&!c.username&&!c.password)canonical=c.href.slice(0,1500)}catch{}
  const noindex=/\b(noindex|none)\b/i.test([meta.robots,meta.googlebot,headers.get('x-robots-tag')].join(' '));
  const issues=[];
  function issue(level,what,how){issues.push({level,what,how})}
  if(noindex)issue('Error','Indexing disabled','Check robots directives and X-Robots-Tag. Remove noindex only if this page should appear in search.');
  if(!title||titles.length>1)issue('Error',!title?'Missing title':'Multiple titles','Use one unique title that describes the service and its audience.');
  else if(title.length>65||title.length<16)issue('Notice','Review title length','Put the main service first and preview the snippet. Length alone does not determine rankings.');
  if(!description)issue('Warning','No meta description','Summarize the offer, proof and next step in one or two sentences.');
  else if(description.length>165||description.length<55)issue('Notice','Review description length','Front-load the benefit and remove repetitive copy.');
  if(!h1||heads.length>1)issue('Warning',!h1?'Missing main heading':'Multiple main headings','Check the heading hierarchy. Give the page one clear topic.');
  if(canon.length>1||!canonical||canonical!==url.href)issue('Warning',canon.length>1?'Multiple canonicals':!canonical?'Missing or invalid canonical':'Different canonical URL','Confirm the preferred URL. Align internal links, sitemap and canonical when this page is the primary version.');
  if(!meta.viewport)issue('Warning','Mobile viewport missing','Add a device-width viewport to the HTML head and test the page on mobile.');
  if(missing)issue('Warning',missing+' images lack alt attributes','Add descriptive alt text for informative images. Use empty alt attributes on decorative images.');
  if(!lang)issue('Notice','Missing page language','Set the appropriate lang attribute on the HTML element.');
  if(!links.size)issue('Notice','No internal links detected','Link to related services with descriptive anchor text in the initial HTML.');
  if(badSchema)issue('Warning','Invalid JSON-LD','Correct the JSON syntax, then check the schema with Google’s Rich Results Test.');
  else if(!schema)issue('Notice','No JSON-LD detected','Consider structured data that accurately describes visible page content.');
  if(!meta['og:image'])issue('Notice','No sharing image','Provide an Open Graph image for social previews.');
  return {title,description,h1,lang:lang.slice(0,25),h1Count:heads.length,canonical,noindex,images,missing,empty,external,schema,alternates:langs.size,internal:links.size,links:[...links],issues};
}
export async function audit(env,input,discover){
  let url=publicURL(input),r,robots='',robotStatus=0;
  const visited=new Set(), start=Date.now();
  for(let hop=0;hop<=4;hop++){
    if(visited.has(url.href))throw new SiteError('Redirect loop. Check the preferred domain.');
    visited.add(url.href);
    if(url.origin!==HOME) await checkHost(url.hostname);
    const rules=await load(env,new URL('/robots.txt',url));
    robotStatus=rules.status;
    if(rules.ok)robots=await bytes(rules,500000);
    else if(![404,410].includes(robotStatus))throw new SiteError('Cannot confirm crawl permission. robots.txt returned HTTP '+robotStatus+'.');
    else robots='';
    if(!allowed(robots,url.pathname))throw new SiteError('This page is disallowed for this crawler by robots.txt.');
    r=await load(env,url);
    if(![301,302,303,307,308].includes(r.status)) break;
    const next=publicURL(r.headers.get('location'),url.href);
    if(next.host.replace(/^www\./,'')!==url.host.replace(/^www\./,''))throw new SiteError('This page redirects to another domain. Audit '+next.origin+' separately.');
    url=next;
  }
  const page={url:url.href,status:r.status,ms:Date.now()-start,redirects:visited.size-1,robotStatus,at:Date.now(),links:[],issues:[]};
  if(!r.ok){page.issues.push({level:'Error',what:'HTTP '+r.status,how:'Check the URL, redirects and server response. Confirm the result in Search Console.'});return page;}
  if(!/text\/html|application\/xhtml/i.test(r.headers.get('content-type')||''))throw new SiteError('This address did not return an HTML page.');
  Object.assign(page,await analyze(await bytes(r,2000000),url,r.headers));
  if(discover){
    try{
      const link=robots.match(/^sitemap:\s*(\S+)/im)?.[1];
      const map=link?publicURL(link,url.href):new URL('/sitemap.xml',url);
      if(map.origin!==url.origin)throw Error();
      const xml=await load(env,map);page.mapStatus=xml.status;page.mapURL=map.href;
      if(xml.ok){
        const body=await bytes(xml,2000000);
        const urls=new Set();
        for(const m of body.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/ig)){
          const loc=resolveLink(m[1].replaceAll('&amp;','&'),url);
          if(loc)urls.add(loc);if(urls.size>=1000)break;
        }
        page.mapCount=urls.size;page.inMap=urls.has(url.href);page.map=[...urls].slice(0,200);
        page.mapIndex=/<sitemapindex/i.test(body);
      }
    }catch{page.mapStatus=0}
  }
  return page;
}
