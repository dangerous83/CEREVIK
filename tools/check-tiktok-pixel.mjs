// Offline regression. No real TikTok calls, visits, lead submissions or mail delivery.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { randomUUID } from 'node:crypto';
import { fixture } from './check-ceo-agent.mjs';
import { onRequestPost } from '../functions/api/forms.js';
const text = f => readFileSync(f,'utf8'), code = text('assets/js/tiktok-pixel.js'), day = new Date().toISOString().slice(0,10);
const YES = 'yes '+day, NO = 'no '+day, ADS='cerevik-tiktok-consent-v1', ANALYTICS='cerevik-cookies', HOST='https://www.cerevik.com';
const boot = ({cookie=YES,ads=YES,href=HOST+'/contact',referrer='',dnt='0',gpc=false,blocked=false}={}) => {
 const storage = new Map([[ANALYTICS,cookie],[ADS,ads]]), tags=[], events={}, windows={}, window={addEventListener:(n,f)=>windows[n]=f};
 const doc={referrer,head:{appendChild:script=>tags.push(script)},createElement:()=>({addEventListener(){}}),addEventListener:(n,f)=>events[n]=f};
 const context={window,document:doc,location:new URL(href),URL,Date,navigator:{doNotTrack:dnt,globalPrivacyControl:gpc},localStorage:{getItem:k=>{if(blocked)throw Error('blocked');return storage.get(k)}}};
 runInNewContext(code,context);
 const change=(a,b)=>{storage.set(ANALYTICS,a);storage.set(ADS,b);events['cerevik:cookies']?.({detail:a.startsWith('yes')?'yes':'no'});events['cerevik:tiktok-consent']?.({detail:b.startsWith('yes')?'yes':'no'});};
 const lead=()=>events['cerevik:tiktok-lead']?.({});
 const calls=()=>JSON.parse(JSON.stringify(window.ttq||[]));
 return {change,lead,calls,tags,windows,storage};
};
const off = [{cookie:'',ads:''},{cookie:YES,ads:''},{cookie:NO,ads:YES},{ads:NO},{ads:'yes 2000-01-01'},{ads:'yes 2099-01-01'},{dnt:'1'},{gpc:true},{blocked:true},{href:'https://cerevik.pages.dev/contact'},{href:HOST+'/contact?email=somebody%40example.com'},{href:HOST+'/contact#personal-brief'},{referrer:HOST+'/other?name=example'},{referrer:'https://another.example/name'}];
for(const o of off) { const b=boot(o); b.lead(); assert.equal(b.tags.length,0,JSON.stringify(o)); assert.deepEqual(b.calls(),[]); }
const b=boot({cookie:'',ads:'',href:HOST+'/contact?ttclid=1234567890ABC-def#start'});
b.lead();assert.equal(b.tags.length,0);b.change(YES,NO);assert.equal(b.tags.length,0);b.change(YES,YES);
assert.equal(b.tags.length,1);assert.equal(b.tags[0].src,'https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=DCSFBV3C77U5DT9CKT2G&lib=ttq');
assert.deepEqual(b.calls(),[['holdConsent'],['grantConsent'],['page']]);
b.lead();b.lead();assert.deepEqual(b.calls().filter(x=>x[0]==='track'),[['track','Lead',{}]]);
b.change(NO,NO);assert.deepEqual(b.calls().slice(-2),[['revokeConsent'],['disableCookie']]);b.lead();assert.equal(b.calls().filter(x=>x[0]==='track').length,1);
const c=boot();c.storage.delete(ADS);c.windows.storage({key:ADS});assert.deepEqual(c.calls().slice(-2),[['revokeConsent'],['disableCookie']]);
assert.equal(boot({href:HOST+'/ar/contact?ttclid=1234567890'}).tags.length,1);
const pages=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['.git','node_modules','assets','src','tools','server','functions','private'].includes(e.name)?pages(dir+'/'+e.name):e.isFile()&&e.name.endsWith('.html')?[dir+'/'+e.name]:[]);
let counted=0;
for(const path of pages('.')) { const html=text(path), enabled=/assets\/js\/tiktok-pixel(?:\.min)?\.js\?v=/.test(html); const should=/\/(?:ar\/)?(?:index|contact|ai-video-film|website-design|logo-design|motion-design-video|interactive-screen-design|platform-development|ai-real-estate-video|luxury-ai-commercials|food-photography|corporate-ai-films|white-label-creative-services|ai-product-advertising|business-partnership)\.html$/.test(path) && !/\/(films|services|guides|platforms|blog)\//.test(path);
 assert.equal(enabled,should,path); if(enabled){counted++;assert(html.includes('https://analytics.tiktok.com'));assert(html.includes('data-tiktok-consent'));assert(!/checked[^>]*data-tiktok-consent|data-tiktok-consent[^>]*checked/.test(html));}
}
assert.equal(counted,30);assert(text('ar/privacy.html').includes('قياس إعلانات TikTok'));assert(text('privacy.html').includes('An earlier acceptance of analytics alone does not enable TikTok'));
assert(!text('admin.html').includes('analytics.tiktok.com'));
for(const f of ['lead-form','landing','campaign'])assert(text('assets/js/'+f+'.js').includes("saved.leadAccepted === true"));
console.log('PASS: consent, revocation, one Lead event with no parameters, safe addresses, and 30 bilingual marketing routes; no private pages.');
// Actual first-party endpoint, in-memory DB. Block every outbound fetch.
globalThis.fetch=async()=>{throw Error('No live HTTP permitted')};
const {env,sql}=await fixture(), tasks=[];
const id=randomUUID(), base={requestId:id,type:'project-enquiry',name:'Test Person',email:'test@sample.example',company:'Example Studio',services:'Website design',consent:true};
const send=async (body, ip='203.0.113.45')=> {
 const r=await onRequestPost({env,waitUntil:p=>tasks.push(Promise.resolve(p).catch(()=>null)),request:new Request(HOST+'/api/forms',{method:'POST',headers:{Origin:HOST,'Content-Type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify(body)})});
 return {status:r.status,...await r.json()};
};
assert.equal((await send(base)).leadAccepted,true);
await new Promise(r=>setTimeout(r,3));
assert.equal((await send(base)).leadAccepted,false,'duplicate must not generate another lead');
const spam=await send({...base,requestId:randomUUID(),website:'honeypot'},'203.0.113.46');assert.equal(spam.success,true);assert.equal(spam.leadAccepted,false,'held spam is not a lead');
const invalid=await send({...base,requestId:randomUUID(),consent:false},'203.0.113.47');assert.equal(invalid.status,400);assert.notEqual(invalid.leadAccepted,true);
const news=await send({requestId:randomUUID(),type:'newsletter',email:'newsletter@sample.example'},'203.0.113.48');assert.equal(news.leadAccepted,false);
await Promise.allSettled(tasks);sql.close();
console.log('PASS: accepted genuine project request only; no lead for repeated, held, invalid or newsletter writes.');
