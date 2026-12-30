// Private SEO workspace. No reports, credentials or drafts in browser storage.
(() => {
'use strict';
const ops=document.querySelector('[data-ops]'),host=ops?.querySelector('[data-seo-studio]'),router=window.CEREVIK?.pages;
if(!host||!router)return;
const HOME='https://www.cerevik.com/', names=['Overview','Site audit','Keywords','Google Search','Competitors','GitHub fixes','History'];
const levels=['Error','Warning','Notice'];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const short=u=>{try{return new URL(u).pathname}catch{return u||''}};
const money=n=>Number.isFinite(+n)?Number(n).toLocaleString('en-US',{maximumFractionDigits:2}):'—';
const date=t=>t?new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
const button=(id,label,cls='',disable=false)=>'<button type="button" data-do="'+id+'" class="'+cls+'" '+(disable?'disabled':'')+'>'+esc(label)+'</button>';
const external=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const field=(key,label,value='',ph='',max=300)=>'<label>'+esc(label)+'<input name="'+key+'" maxlength="'+max+'" value="'+esc(value)+'" placeholder="'+esc(ph)+'" autocomplete="off" dir="auto"></label>';
const select=(key,label,values,t)=>'<label>'+esc(label)+'<select name="'+key+'">'+values.map((v,i)=>'<option value="'+i+'" '+(i===t?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
const box=(title,content,tools='')=>'<section><div class="ss-heading"><h3>'+esc(title)+'</h3>'+tools+'</div>'+content+'</section>';
const note=s=>'<p class="ss-note">'+esc(s)+'</p>';
function table(headers,rows,empty='No results yet.'){
  if(!rows.length)return note(empty);
  return '<div class="ss-table"><table><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const $=s=>host.querySelector(s), val=k=>$('[name="'+k+'"]')?.value?.trim()||'';
const active=()=>ops.dataset.state==='open'&&router.may('seo');
// GitHub is for Alvin. A member with this page writes the texts and sends them to him (server/seo.mjs).
const boss=()=>router.owner(), tabName=i=>i===5&&!boss()?'New titles':names[i];
let session=0,s=null;
function clear(){session++;if(s){s.stop=true;s.controller.abort()}s=null;host.replaceChildren()}
new MutationObserver(()=>{if(!active())clear()}).observe(ops,{attributes:true,attributeFilter:['data-state']});
window.addEventListener('pagehide',clear);
window.addEventListener('pageshow',()=>{if(router.at()==='seo')start()});
document.addEventListener('cerevik:page',e=>{if(e.detail.page==='seo')start()});
async function start(){
  if(!active()||s)return;
  s={controller:new AbortController(),tab:0,busy:'',pages:[],others:[],issues:[],history:[],url:HOME,region:0,product:0,language:0,scope:0,index:0,
    custom:'',ar:'',client:'',filter:0,report:null,period:1,view:0,repo:'dangerous83/CEREVIK',files:[],stop:false,warning:''};
  host.innerHTML='<div class="ss"><div data-top></div><div data-msg role="status"></div><div data-out></div></div>';
  await run('Opening your workspace',async()=>{
    Object.assign(s,await api('init'));
    await scan(HOME,1);
  });
}
async function api(action,fields={}){
  const epoch=session;
  const response=await fetch('/api/admin/seo',{method:'POST',credentials:'same-origin',cache:'no-store',signal:s.controller.signal,
     headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})});
  const result=await response.json().catch(()=>null);
  if(epoch!==session||!active())throw Error('Session changed.');
  if(response.status===401||response.status===403&&/Only Alvin|main admin/.test(result?.error)){clear();throw Error('Sign in again.')}
  if(!response.ok||!result||result.error)throw Error(result?.error||'Data is unavailable. Check your connection.');
  return result;
}
const message=()=>{const m=$('[data-msg]');if(m){m.hidden=!(s.busy||s.warning);m.textContent=s.busy||s.warning;m.className=s.busy?'':'ss-alert'}};
async function run(label,fn){
  if(!s||s.busy)return;
  const epoch=session;s.busy=label;s.warning='';draw();
  try{await fn()}catch(e){if(s&&epoch===session)s.warning=e.message}
  finally{if(s&&epoch===session){s.busy='';draw()}}
}
function refreshIssues(){
 const seen=new Map();s.issues=[];
 s.pages.forEach((p,i)=>{
   for(const f of p.issues)s.issues.push({...f,i});
   for(const key of ['title','description']){
     const str=p[key]?.trim().toLowerCase();if(!str)continue;
     if(seen.has(key+str))s.issues.push({level:'Warning',i,what:'Duplicate '+key,how:'This also appears on '+short(seen.get(key+str))+'. Give each distinct page a useful, specific '+key+'.'});
     else seen.set(key+str,p.url);
   }
 });
 s.issues.sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level));
}
function counts(){
  const [errors,warnings,notices]=levels.map(l=>s.issues.filter(x=>x.level===l).length);
  const count=s.pages.length;
  const score=count?Math.max(0,100-Math.round((40*errors+10*warnings+3*notices)/count)):0;
  return {errors,warnings,notices,count,score};
}
async function scan(url,limit){
 const root=await api('scan',{url,discover:true});
 const domain=new URL(root.url).hostname;
 if(domain!==new URL(s.url).hostname){s.others=[];s.report=null;s.repo=domain==='www.cerevik.com'?'dangerous83/CEREVIK':'';s.files=[];s.custom='';s.ar='';s.client='';s.product=products.length-1;s.focus='';s.branch=null;s.file='';s.pr=null}
 Object.assign(s,{url:root.url,pages:[root],filter:0,index:0,tab:0,patch:null,inspection:null,stop:false,draft:null,file:'',pr:null,failed:[],gitValues:null});
 const queue=new Set([...(root.map||[]),...(root.links||[])]);
 const visited=new Set([root.url]);
 refreshIssues();draw();
 for(const target of queue){
   if(!s||s.stop||visited.size>=limit)break;
   if(visited.has(target)||new URL(target).origin!==new URL(root.url).origin)continue;
   visited.add(target);s.busy='Scanning '+visited.size+' / '+Math.min(limit,queue.size+1)+' · '+short(target);message();
   try{
     const p=await api('scan',{url:target});
     if(!s.pages.some(x=>x.url===p.url))s.pages.push(p);
     visited.add(p.url);for(const u of p.links||[])if(queue.size<450)queue.add(u);
   }catch(e){if(!s||e.name==='AbortError'||e.message==='Session changed.')throw e;s.failed.push([target,e.message]);if(e.message.includes('minute'))break}
   refreshIssues();if(visited.size%5===0)draw();
 }
 refreshIssues();
 s.busy='Saving audit summary';message();
 s.history=(await api('record',{url:s.url,...counts()})).history;
 if(s.failed.length||s.stop)s.warning='Partial audit. '+s.pages.length+' responses analyzed. '+s.failed.length+' could not be checked.';
}
function draw(){
 if(!s||!active())return;
 const busy=!!s.busy;
 $('[data-top]').innerHTML='<div class="ss-bar"><form class="ss-scan" data-form="scan"><label class="ss-addr">Domain or URL<input name="url" autocomplete="off" maxlength="900" value="'+esc(s.url)+'" required></label>'+select('scope','Scope',['One page','Up to 25 pages','Up to 150 pages'],s.scope)+'<button class="ss-main" '+(busy?'disabled':'')+'>Analyze</button></form>'+
 (busy&&s.busy.startsWith('Scanning')?button('stop','Stop scan'):button('csv','Export CSV','',!s.pages.length||busy))+'</div>'+
 '<div class="ss-tabs">'+names.map((n,i)=>button('tab-'+i,tabName(i),s.tab===i?'sel':'',busy)).join('')+'</div>';
 message();
 const out=$('[data-out]');
 out.innerHTML=[overview,issues,keywords,google,compare,github,history][s.tab]();
 out.inert=busy;
}
const metrics=items=>'<div class="ss-stats">'+items.map(([l,n,d,color])=>'<div><span>'+esc(l)+'</span><b style="color:'+color+'">'+esc(n)+'</b><small>'+esc(d)+'</small></div>').join('')+'</div>';
function overview(){
 const p=s.pages[0];if(!p)return note('Enter a public domain to start an audit.');
 const {score,count,errors,warnings,notices}=counts();
 const groups=[errors,warnings,notices],total=errors+warnings+notices;
 const series=s.history.filter(x=>x.url===p.url&&x.count===count).slice(0,10).reverse();
 return '<div class="ss-line"><h2>'+esc(new URL(p.url).hostname)+'</h2><span>'+esc(date(p.at))+'</span></div>'+
 metrics([['Pages checked',count,'HTML responses','#272b43'],['Errors',errors,'Check first','#c63c4c'],['Warnings',warnings,'Needs review','#ad6000'],['Notices',notices,'Opportunities','#345fed']])+
 '<div class="ss-grid">'+box('Site health','<div class="ss-health"><div class="ss-dial" style="--score:'+score+'%"><strong>'+score+'<small>/100</small></strong></div><div><h4>'+esc(count>1?'Crawl summary':'Single page')+'</h4>'+note('Technical checks only. Google rankings are measured separately.')+'</div></div><details><summary>How is this scored?</summary>'+note('Start at 100 and subtract the average penalties per page. Each error costs 40, a warning 10 and a notice 3. Failed fetches are excluded. This is a CEREVIK heuristic.')+'</details>')+
 box('Issue breakdown','<div class="ss-bars">'+levels.map((l,i)=>'<div><span>'+l+'s</span><div><i style="width:'+100*groups[i]/(total||1)+'%;background:'+['#f05a69','#ffae42','#6488ff'][i]+'"></i></div><b>'+groups[i]+'</b></div>').join('')+'</div>',button('tab-1','View issues','ss-link'))+'</div>'+
 box('What to fix first',total?issueTable(s.issues.slice(0,4)):note('No technical issues found in the pages checked. Review search performance and confirm that meaningful images have descriptive text.'),button('tab-5',tabName(5),'ss-link'))+
 box('Page signals',bars([['Pages with a title',s.pages.filter(x=>x.title).length],['Meta descriptions',s.pages.filter(x=>x.description).length],['Canonical links',s.pages.filter(x=>x.canonical).length],['Valid JSON-LD',s.pages.filter(x=>x.schema).length]],count)+note('Counts across '+count+' checked pages. '+s.pages.reduce((n,x)=>n+(x.empty||0),0)+' images have empty alt text. Keep it empty on decorative images.'),button('tab-1','Inspect pages','ss-link'))+
 box('Discovery',table(['Sitemap','URLs found','Current URL','Robots.txt','Redirects'],[[p.mapStatus===200?'Loaded':p.mapStatus||'Unavailable',p.mapIndex?'Sitemap index':p.mapCount??'—',p.inMap?'Listed':p.inMap===false?'Not listed':'—',p.robotStatus||'—',p.redirects]])+note('CEREVIK uses hosting assets. External checks use public HTTPS HTML without running scripts or retaining query strings. A successful crawl does not confirm Google indexing.'))+
 (series.length>1?box('Health trend',bars(series.map(r=>[date(r.at),r.score]),100)+note('Same starting URL and page count. The set of pages can vary.')):'');
}
function bars(rows,max){return '<div class="ss-bars ss-wide">'+rows.map(([label,n])=>'<div><span>'+esc(label)+'</span><div><i style="width:'+100*n/(max||1)+'%"></i></div><b>'+money(n)+'</b></div>').join('')+'</div>'}
function issueTable(list){return table(['Priority','Finding','Affected URL',''],list.map(f=>['<span class="ss-'+f.level+'">'+f.level+'</span>','<details><summary>'+esc(f.what)+'</summary>'+note(f.how)+'</details>',esc(short(s.pages[f.i].url)),button('page-'+f.i,'Review','ss-link')]),'No findings for this filter.')}
function issues(){
 const p=s.pages[s.index];
 if(!p)return note('Run an audit to see issues.');
 const items=s.issues.filter(x=>!s.filter||x.level===levels[s.filter-1]);
 return box('Page inspector',select('page','Choose URL',s.pages.map(x=>short(x.url)),s.index)+
 table(['HTTP','H1','Internal links','Images without alt','JSON-LD','Robots'],[[p.status,p.h1Count??'—',p.internal??'—',p.missing==null?'—':p.missing+' / '+p.images,p.schema??'—',p.noindex?'Noindex':p.title!=null?'No noindex detected':'—']])+
 '<div class="ss-preview"><span>'+esc(p.url)+'</span><h4>'+esc(p.title||'Missing title')+'</h4>'+note(p.description||'No description found.')+'</div>'+
 note('Heading · '+(p.h1||'—'))+note('Canonical · '+(p.canonical||'—'))+note('Language · '+(p.lang||'—')+' · Language alternatives · '+(p.alternates??'—')+' · Empty alt attributes · '+(p.empty??'—'))+
 s.issues.filter(x=>x.i===s.index).map(f=>'<p><b>'+esc(f.what)+'</b> · '+esc(f.how)+'</p>').join('')+
 '<div class="ss-line">'+button('tab-5',boss()?'Prepare GitHub fix':'Write a new title','ss-main')+external(p.url,'Open page')+'</div>')+
 box('All findings ('+items.length+')',issueTable(items),select('severity','Filter',['All priorities','Errors','Warnings','Notices'],s.filter))+
 (s.failed?.length?box('Unable to check',table(['Page','Reason'],s.failed.map(([u,e])=>[esc(u),esc(e)]))):'');
}
const markets=[['Dubai','دبي'],['Abu Dhabi','أبوظبي'],['United Arab Emirates','الإمارات'],['Riyadh','الرياض'],['Saudi Arabia','السعودية'],['Doha','الدوحة'],['Singapore','سنغافورة'],['Manila','مانيلا'],['Custom region','']];
const products=[['AI video production','إنتاج فيديو بالذكاء الاصطناعي'],['Real estate video production','إنتاج فيديو عقاري'],['Website design','تصميم مواقع'],['Corporate photography','تصوير الشركات'],['Brand identity design','تصميم هوية بصرية'],['Freight forwarding','الشحن الدولي'],['Interior design','التصميم الداخلي'],['Custom service','']];
function ideas(){
 const [town,place]=s.region===markets.length-1?[s.city,s.arCity]:markets[s.region];
 const [en,ar]=s.product===products.length-1?[s.custom,s.ar]:products[s.product];
 const buyer=s.client?' for '+s.client:'';
 const list=[
 ['Hire',en+' company in '+town+buyer,'شركة '+ar+' في '+place,'Service page','Show a local example, delivery process and quote form.'],
 ['Pricing',en+' cost in '+town,'تكلفة '+ar+' في '+place,'Pricing guide','Compare scope, turnaround time and what affects the quote.'],
 ['Quote',en+' quote '+town,'عرض سعر '+ar+' في '+place,'Contact page','Ask about budget, deadlines and the desired result.'],
 ['Research',en+' examples '+town,'نماذج أعمال '+ar+' في '+place,'Portfolio','Show an approved project and explain what changed for the client.'],
 ['Compare','How to choose a '+en.toLowerCase()+' agency in '+town,'كيف تختار شركة '+ar+' في '+place,'Buyer guide','Compare deliverables, support and relevant experience.']];
 return (s.language?ar&&place:en&&town)?list:[];
}
function keywords(){
 const list=ideas();
 return box('Regional keyword ideas','<div class="ss-fields">'+select('product','Service',products.map(x=>x[0]),s.product)+select('region','Target market',markets.map(x=>x[0]),s.region)+select('language','Language',['English','العربية'],s.language)+'</div><form data-form="ideas" class="ss-fields">'+
 (s.product===products.length-1?field('custom','Service in English',s.custom)+field('ar','Service in Arabic',s.ar):'')+(s.region===markets.length-1?field('city','Region in English',s.city)+field('arCity','Region in Arabic',s.arCity):'')+
 field('client','Optional English audience',s.client,'Real estate developers')+'<button class="ss-main">Generate ideas</button></form>'+note('Suggested phrases by buying intent. Validate demand with actual searches in Google Search. Only target areas you serve.')+
 table(['Keyword','Intent','Target page',''],list.map((x,i)=>['<bdi>'+esc(x[1+s.language])+'</bdi>',x[0],'<details><summary>'+x[3]+'</summary>'+note(x[4])+'</details>',button('copy-'+i,'Copy','ss-link')+' · '+button('use-'+i,'Use in draft','ss-link')]),'Enter the service and market in the chosen language.'))+
 box('Observed search queries',reportTable(s.report?.queries||[],'Query'),button('tab-3','Google Search','ss-link'));
}
function reportTable(rows,label){
 return table([label,'Impressions','Clicks','CTR','Avg. position'],rows.slice(0,250).map(r=>[esc(r[0]),money(r[1]),money(r[2]),money(r[3])+'%',money(r[4])]),'No measured results in this view. Load a verified property or import a CSV.');
}
function google(){
 const p=s.pages[s.index],r=s.report,opts=['Queries','Countries','Pages','Daily'],rows=r?.[opts[s.view].toLowerCase()]||[],ix=s.inspection;
 const daily=r?.daily||[],imp=daily.reduce((n,v)=>n+v[1],0),clicks=daily.reduce((n,v)=>n+v[2],0);
 const stats=daily.length?metrics([['Impressions',money(imp),'Search visibility','#347ae6'],['Clicks',money(clicks),'Google Search','#7357d5'],['CTR',imp?money(100*clicks/imp)+'%':'—','Click-through rate','#038469'],['Avg. position',imp?money(daily.reduce((n,v)=>n+v[4]*v[1],0)/imp):'—','Weighted by impressions','#bc590f']]):'';
 return box('Google Search Console','<div class="ss-line">'+(s.google?select('period','Settled period',['7 days','28 days','90 days'],s.period)+button('load','Load performance','ss-main'):note('Direct Google reporting is not configured. You can import a report now.'))+external('https://search.google.com/search-console','Open Search Console')+'</div>'+
 '<details><summary>Connect a verified property</summary>'+note('Enable the Search Console API for a Google Cloud service account. Add its email to the property with read access and set SEO_GOOGLE_SERVICE_ACCOUNT to its JSON key as an encrypted Cloudflare Pages secret. Redeploy after setting the secret. Never put the key in a website file.')+'</details>'+
 '<div class="ss-line"><label>Import Search Studio or Search Console CSV<input type="file" name="csv" accept=".csv,text/csv"></label>'+external('https://cerevik-search-studio.cerevik-9827.chatgpt.site','Open private Search Studio')+'</div>'+note('Choose an English export for the active website. Imported metrics stay in this session. Verify the property and date range in the file.'))+
 (p?box('URL inspection',select('page','Select audited page',s.pages.map(x=>short(x.url)),s.index)+'<div class="ss-line">'+(s.google?button('inspect','Inspect with Google','ss-main'):external('https://search.google.com/search-console','Inspect in Google Search Console'))+button('copyurl','Copy URL')+'</div>'+(ix?note(ix.coverage+' · Last crawl '+date(ix.last)+' · Google canonical '+(ix.canonical||'Unreported')):'')+(r?.inspections?.[p.url]?note('Imported inspection · '+r.inspections[p.url]):'')):'')+
 (r?box('Performance',note(r.source||r.property+' · '+r.startDate+' to '+r.endDate)+stats+
 (daily.length?'<h4>Daily impressions</h4><div class="ss-trend">'+daily.map(v=>'<i title="'+esc(v[0]+' · '+v[1])+'" style="height:'+Math.max(1,v[1]*100/Math.max(...daily.map(d=>d[1]),1))+'%"></i>').join('')+'</div>':'')+reportTable(rows,opts[s.view]),select('view','Group by',opts,s.view)):'');
}
function readCSV(text,name){
 if(text.length>3000000)throw Error('Choose a CSV under 3 MB.');
 const matrix=[];let row=[],v='',quoted=false;
 for(let i=0;i<=text.length;i++){
   const c=text[i]??'\n';
   if(c==='"'){if(quoted&&text[i+1]==='"'){v+='"';i++}else quoted=!quoted}
   else if(!quoted&&(c===','||c==='\n')){row.push(v.trim());v='';if(c==='\n'){matrix.push(row);row=[]}}
   else v+=c;
 }
 if(!matrix.length)throw Error("Empty report.");
 const r={source:'Imported · '+name,daily:[],queries:[],countries:[],pages:[],inspections:Object.create(null)};
 let key='',fields=[];
 for(const line of matrix){
   if(line[0]==='CEREVIK Search Studio'&&!['www.cerevik.com','cerevik.com'].includes(new URL(s.url).hostname))throw Error('Select CEREVIK to import this Search Studio report.');
   if(line.length<2){key='';continue}
   const first=line[0].replace(/^Top /i,'').toLowerCase();
   const type=({queries:'queries',query:'queries',countries:'countries',country:'countries',pages:'pages',page:'pages',date:'daily',url:'inspections'})[first];
   if(typeof type==='string'&&/^(clicks|impressions|coverage)$/i.test(line[1])){key=type;fields=line.map(x=>x.toLowerCase().split(' ')[0]);continue}
   if(!key)continue;
   if(key==='inspections'){if(line[0].startsWith('https://'))r.inspections[line[0]]=line[1];continue}
   if(!['impressions','clicks','ctr','position'].every(k=>fields.includes(k)))continue;
   const nums=['impressions','clicks','ctr','position'].map(h=>Number(line[fields.indexOf(h)]?.replace(/[,%]/g,'')));
   if(nums.every(n=>Number.isFinite(n)&&n>=0)&&r[key].length<1000)r[key].push([line[0],...nums]);
 }
 if(!r.daily.length&&!r.queries.length&&!r.countries.length&&!r.pages.length&&!Object.keys(r.inspections).length)throw Error('Choose a Search Studio export, Queries.csv, Countries.csv, Pages.csv or Dates.csv.');
 r.daily.sort((a,b)=>a[0].localeCompare(b[0]));return r;
}
function compare(){
 return box('Compare public pages','<form data-form="compare" class="ss-line">'+field('other','Competitor domain or URL','','example.com')+'<button class="ss-main">Compare</button></form>'+note('Compare the selected page with up to three public pages. These are observable page signals, not estimates of traffic or backlinks.')+
 table(['Page','HTTP','Title length','Headings (H1)','JSON-LD','Internal links','Issues',''],[s.pages[s.index],...s.others].filter(Boolean).map((p,i)=>['<details><summary>'+esc(new URL(p.url).hostname)+'</summary>'+note(p.url)+note(p.title||'Title unavailable')+note(p.description||'No description')+'</details>',p.status,p.title?.length??'—',p.h1Count??'—',p.schema??'—',p.internal??'—',p.issues.length,i?button('remove-'+(i-1),'Remove','ss-link'):'Your page'])));
}
function github(){
 const p=s.pages[s.index],d=s.patch,v=s.gitValues||{},name=s.repo;
 const guessed=p?(p.url.endsWith('/')?short(p.url)+'index':short(p.url).replace(/\.html$/,'' )).slice(1)+'.html':'';
 const selected=s.file|| (s.files.includes(guessed)?guessed:'');
 const desc=v.description??p?.description??'',title=v.title??p?.title??'';
 const website=new URL(s.url).hostname==='www.cerevik.com';
 if(!boss())return p?box('Write a new title and description',select('page','Audited page',s.pages.map(x=>short(x.url)),s.index)+
 '<form data-form="draft">'+field('focus','Optional target phrase',s.focus,'Choose a relevant search phrase',100)+
 button('suggest','Suggest title & description')+note('The AI reads the public heading and texts of the page. Check every claim.')+
 field('title','Search title',title,'',100)+'<label>Meta description<textarea name="description" maxlength="250" dir="auto">'+esc(desc)+'</textarea></label>'+
 '<div class="ss-line">'+button('copydraft','Copy it for Alvin','ss-main')+'</div>'+note('Only Alvin can put it on the website. Paste it for him in Team chat.')+'</form>'):note('Run an audit first.');
 return box('GitHub project',note('Use Alvin’s private GitHub App. Select only the repositories you manage. The SEO tool creates a review branch after approval. It never merges changes.')+
 '<div class="ss-line">'+(s.install?external(s.install,'Manage selected repositories'):'<a href="/admin?connect=github#agent">Connect GitHub in the website editor</a>')+(website?'<a href="#agent">Open CEREVIK AI editor</a>':'')+'</div>'+
 '<form class="ss-line" data-form="repo">'+field('repo','Repository',name,'dangerous83/project',120)+'<button class="ss-main" '+(!s.install?'disabled':'')+'>Load files</button></form>'+
 (s.branch?note(name+' · '+s.branch+' · '+s.sha.slice(0,8)+' · '+s.files.length+' compatible files'+(s.truncated?' · partial list':'')):'')+
 note('Supports static HTML titles and descriptions. CEREVIK also updates the source overrides, social metadata, page schema, modification dates and sitemap. Framework templates require a project-specific edit.'))+
 (p?box('Prepare a fix',select('page','Audited page',s.pages.map(x=>short(x.url)),s.index)+
 '<form data-form="preview">'+field('focus','Optional target phrase',s.focus,'Choose a relevant search phrase',100)+
 button('suggest','Suggest title & description')+note('Uses Workers AI with the public page heading and metadata. Verify all claims before approving.')+
 select('file','Source file',['Choose the matching HTML file',...s.files],s.files.indexOf(selected)+1)+
 field('title','Search title',title,'Leave blank to keep the original',100)+
 '<label>Meta description<textarea name="description" maxlength="250" dir="auto" placeholder="Leave blank to keep the original">'+esc(desc)+'</textarea></label>'+
 note('Verify the domain, repository and file match. Only submit copy you have reviewed.')+
 ''+(s.files.length?'<button class="ss-main">Preview code changes</button>':note('Load a repository to preview a branch. You can still draft text here.'))+'</form>'):'')+
 (d?box('Review requested changes',note(d.name+' · '+d.branch+' · '+d.sha.slice(0,8))+note('Files · '+d.files.join(', '))+
 d.diff.map(x=>'<h4>'+esc(x.key)+'</h4><del>'+esc(x.from||'Missing')+'</del><ins>'+esc(x.to)+'</ins>').join('')+
 note('Approval writes a new GitHub branch. Branch pushes can trigger configured preview workflows. Review and merge separately in GitHub.')+
 '<div class="ss-line">'+button('approve','Approve & create branch','ss-main')+button('cancel','Discard preview')+'</div>'):'')+
 (s.pr?box('Review branch created',note(s.pr.branch)+external(s.pr.compare,'Review changes on GitHub')):'');
}
function history(){
 return box('Saved audits',note('Latest 60 project summaries. Each row reflects the pages checked at that time.')+table(['Project','Checked','Pages','Health','Errors','Warnings',''],s.history.map((h,i)=>[esc(h.url),date(h.at),h.count,h.score+'/100',h.errors,h.warnings,button('rerun-'+i,'Recheck','ss-link')]))); 
}
function exportFile(){
 const data=[['CEREVIK SEO Intelligence',s.url,date(Date.now())],['URL','HTTP status','Title','Description','H1','Canonical','Noindex','Images without alt','Internal links','Audit date'],
 ...s.pages.map(p=>[p.url,p.status,p.title,p.description,p.h1,p.canonical,p.noindex,p.missing,p.internal,date(p.at)]),[],['Severity','Page','Issue','Recommendation'],...s.issues.map(f=>[f.level,s.pages[f.i].url,f.what,f.how]),
 ...s.failed.map(([u,e])=>['Skipped',u,e,'Check manually']),[],['Intent','English idea','Arabic idea','Target page','Content suggestion'],...ideas(),[],['Compared URL','Title','Description','Issues'],...s.others.map(p=>[p.url,p.title,p.description,p.issues.length])];
 if(s.report)for(const k of ['queries','countries','pages','daily'])data.push([],[k,'Impressions','Clicks','CTR (%)','Position'],...s.report[k]);
 const csv=data.map(row=>row.map(c=>'"'+String(c??'').replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.download=new URL(s.url).hostname+'-SEO.csv';
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function page(i){Object.assign(s,{index:i,file:'',inspection:null,gitValues:null,patch:null,pr:null})}
function remember(){for(const k of ['custom','city','arCity','ar','client'])if($('[name="'+k+'"]'))s[k]=val(k)}
function selectReport(r){s.report=r;s.view=['queries','countries','pages','daily'].findIndex(x=>r[x].length);if(s.view<0)s.view=0}
host.addEventListener('change',e=>{
 if(!active()||!s||s.busy)return;
 const key=e.target.name,n=Number(e.target.value);
 if(key==='csv'){
   const epoch=session,file=e.target.files[0];if(file)run('Reading CSV',async()=>{if(file.size>3000000)throw Error('Choose a file under 3 MB.');const text=await file.text();if(active()&&s&&epoch===session)selectReport(readCSV(text,file.name))});
   return;
 }
 if(e.target.tagName!=='SELECT')return;
 if(key==='scope'){s.scope=n;return}
 if(key==='page')page(n);
 else if(key==='severity')s.filter=n;
 else if(key==='file'){s.file=s.files[n-1]||'';s.patch=null;return}
 else if(['product','region','language','period','view'].includes(key)){remember();s[key]=n}
 draw();
});
host.addEventListener('input',e=>{
 if(!s||!active())return;
 if(e.target.name==='focus')s.focus=val('focus');
 if(['title','description'].includes(e.target.name))s.gitValues={title:val('title'),description:val('description')};
 if(['file','title','description','repo','focus'].includes(e.target.name)&&s.patch){s.patch=null;const b=$('[data-do="approve"]');if(b)b.disabled=true}
});
host.addEventListener('submit',e=>{
 e.preventDefault();if(!s||!active()||s.busy)return;
 const f=e.target.dataset.form;
 if(f==='scan'){const url=val('url');run('Checking '+url,()=>scan(url,[1,25,150][s.scope]))}
 if(f==='ideas'){remember();draw()}
 if(f==='compare'){
   const url=val('other');
   run('Checking competitor',async()=>{
     if(s.others.length>=3)throw Error('Remove one comparison to add another.');
     const p=await api('scan',{url});if(s.others.some(x=>x.url===p.url)||p.url===s.pages[s.index]?.url)throw Error('Choose a different page.');s.others.push(p);
   });
 }
 if(f==='repo'){
   const name=val('repo').replace(/^https:\/\/github\.com\//i,'').replace(/\/$|\.git$/,'');
   Object.assign(s,{repo:name,files:[],branch:null,patch:null,pr:null,file:''});
   run('Loading the selected project',async()=>{Object.assign(s,await api('files',{name}))});
 }
 if(f==='preview'){
   const file=s.files[Number(val('file'))-1],values={title:val('title'),description:val('description')};
   if(!file||val('repo')!==s.repo){s.warning='Load the chosen repository and select a matching file.';message();return}
   Object.assign(s,{file,gitValues:values,patch:null,pr:null});
   run('Checking the file against GitHub',async()=>{s.patch=await api('preview',{url:s.pages[s.index].url,name:s.repo,file,...values})});
 }
});
host.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]');if(!el||!active()||!s)return;
 const [id,n]=el.dataset.do.split('-'),i=+n;
 if(id==='stop'){s.stop=true;el.disabled=true;return}
 if(s.busy)return;
 s.warning='';
 if(id==='csv')return exportFile();
 if(id==='tab')s.tab=i;
 if(id==='page'){page(i);s.tab=1}
 if(id==='remove')s.others.splice(i,1);
 if(id==='rerun'){const h=s.history[i];return run('Checking saved project',()=>scan(h.url,h.count))}
 if(id==='cancel'){s.patch=null;return run('Discarding preview',async()=>{await api('discard')})}
 if(id==='use'){s.focus=ideas()[i][1+s.language];s.tab=5;s.patch=null;draw();host.scrollIntoView({block:'start'});return}
 if(id==='suggest'){
   const p=s.pages[s.index];s.focus=val('focus');s.patch=null;s.gitValues={title:val('title'),description:val('description')};
   return run('Preparing a draft for review',async()=>{s.gitValues=await api('suggest',{url:p.url,heading:p.h1?.slice(0,180),description:p.description?.slice(0,250),title:p.title?.slice(0,110),lang:p.lang,focus:s.focus})})
 }
 if(id==='approve'&&s.patch){
   const review=s.patch.id;s.patch=null;
   return run('Creating the review branch',async()=>{s.pr=await api('approve',{id:review,approve:true})});
 }
 if(id==='inspect')return run('Reading Google inspection',async()=>{s.inspection=await api('inspect',{url:s.pages[s.index].url})});
 if(id==='load')return run('Loading Search Console',async()=>selectReport(await api('google',{url:s.url,days:[7,28,90][s.period]})));
 if(id==='copy'||id==='copyurl'||id==='copydraft'){
   const v=id==='copy'?ideas()[i][1+s.language]:id==='copyurl'?s.pages[s.index].url:[s.pages[s.index].url,'Title: '+val('title'),'Description: '+val('description')].join('\n');
   try{await navigator.clipboard.writeText(v);el.textContent='Copied'}catch{window.prompt('Copy text',v)}
   return;
 }
 draw();
 if(id==='page'||id==='tab')host.scrollIntoView({block:'start'});
});
if(router.at()==='seo')start();
})();
