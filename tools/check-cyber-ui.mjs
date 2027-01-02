// Node 24 + Playwright Chromium. Optional CYBER_SCREENSHOTS directory for fictional demo captures.
import { preview } from './preview-cyber.mjs';
import { browser } from './local-site.mjs';
import assert from 'node:assert/strict';
import { mkdir,readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Server-side background tasks can otherwise attempt real notification delivery.
// Never delegate to the native fetch: failures are local and no request is sent.
globalThis.fetch=async()=>{throw new Error('Offline test: outbound HTTP disabled');};
const app=await preview(), chrome=await browser(), dir=process.env.CYBER_SCREENSHOTS;
try{
 const context=await chrome.newContext({viewport:{width:1500,height:1110},reducedMotion:'reduce',timezoneId:'UTC',serviceWorkers:'block'});
 const p=await context.newPage();
 p.setDefaultTimeout(9000);
 const errors=[],external=[];
 await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!==new URL(app.url).origin&&/^https?:/.test(url.protocol)){external.push(url.hostname);return route.abort();}
   return route.continue();
 });
 p.on('pageerror',e=>{errors.push(e.message);console.error('Page error',e.message.slice(0,130));});
 p.on('response',r=>{if(r.url().endsWith('/api/admin/cyber')&&!r.ok())errors.push('Cyber HTTP '+r.status());});
 const q=s=>p.locator('[data-cyber] '+s);
 const act=(a,k)=>q('[data-act="'+a+'"]'+(k?'[data-key="'+k+'"]':'')).first().click();
 const idle=()=>p.waitForFunction(()=>!document.querySelector('[data-cyber]').hasAttribute('aria-busy'));
 const shoot=async(key)=>{
   await idle();await p.evaluate(()=>document.fonts.ready);
   if(dir){await mkdir(dir,{recursive:true});await p.screenshot({path:join(dir,'Cerevik-'+key+'.png')});}
 };
 const submit=async name=>{
   await q('dialog [data-form="'+name+'"] button[type=submit]').click();await idle();
   const error=q('dialog[open] [data-error]');if(await error.count())assert.equal(await error.textContent(),'','Form '+name);
 };
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
 const go=async k=>{
   if(p.viewportSize().width<=1000)await act('menu');
   await q('.cy-side [data-key="'+k+'"]').click();
   await q('.cy-side [data-key="'+k+'"][aria-current]').waitFor({state:'attached'});await fit();
 };
 const download=async(action,type)=>{
   const next=p.waitForEvent('download');await act(action);
   const file=await next;await idle();const bytes=await readFile(await file.path());
   if(type==='pdf'){
     assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert(bytes.length>25000&&bytes.subarray(-10).toString().includes('%%EOF'));
   }else assert(bytes.toString().includes('DEMO DATA'));
 };
 await p.goto(app.url,{waitUntil:'domcontentloaded'});await q('.cy-layout').waitFor();await idle();
 assert(!(await p.locator('.ag-open').isVisible()));
 assert.equal(await q('.cy-mode').innerText(),'DEMO DATA');
 await shoot('Dashboard');
 const pages=await q('.cy-side button[data-key]').evaluateAll(nodes=>nodes.map(n=>n.dataset.key));
 assert(pages.length>=33);
 for(const page of pages){await go(page);assert(await q('.cy-content').innerText());}
 console.log('PASS',pages.length,'desktop views and content width');
 await go('home');await act('review');await submit('review');await q('dialog [data-act=go][data-key=findings]').waitFor();
 assert.match(await q('dialog').innerText(),/Recommendations/);await shoot('Review');await act('close');
 await act('report');await submit('report');await q('.cy-paper').waitFor();
 assert.match(await q('.cy-paper').innerText(),/DEMO DATA/);
 await download('pdf','pdf');await download('reportCsv','csv');
 await act('reportLang');assert.equal(await p.locator('[data-cyber]').getAttribute('dir'),'rtl');
 await download('pdf','pdf');await act('close');await act('lang');
 await go('findings');await shoot('Findings');await download('csv','csv');
 await act('finding');await act('newTask');await q('dialog [name=effort]').fill('Four hours');await submit('createTask');
 for(const expected of ['request','approve','start']){
   const step=q('dialog [data-act=step]');assert.equal(await step.getAttribute('data-op'),expected);
   await step.click();await idle();
 }
 assert.equal(await q('dialog [data-act=step]').getAttribute('data-op'),'submit');
 await act('close');await go('clients');await act('add');
 const fill=async data=>{for(const [k,v] of Object.entries(data))await q('dialog [name="'+k+'"]').fill(v);};
 await fill({name:'HQ',company:'Juniper Demo',domain:'juniper.example',ref:'TEST-3',provider:'Example service'});
 await submit('add');assert(await q('[data-act=review]').isDisabled());
 await act('authorize');await fill({ownership:'Owner record',reference:'Scope file',expires:new Date(Date.now()+86400000*30).toISOString().slice(0,10)});
 await q('dialog input[name=scope]').first().check();await q('dialog [name=confirm]').check();await submit('authorize');
 await act('review');await submit('review');assert.match(await q('dialog').innerText(),/Insufficient data/);await act('close');
 await act('mode');await idle();await q('.cy-mode.real').waitFor();assert.match(await q('.cy-content').innerText(),/www\.cerevik\.com/);
 assert(!/juniper\.example|studio\.example/.test(await q('.cy-content').innerText()));
 await go('integrations');assert.match(await q('.cy-content').innerText(),/Not connected/);
 await act('mode');await idle();await q('.cy-mode.demo').waitFor();await go('home');
 console.log('11 PASS protected PDF in both languages, both CSVs, website form, authorization, review, tasks and data modes');
 await p.setViewportSize({width:820,height:1080});await go('tls');await go('home');await fit();
 await p.setViewportSize({width:390,height:960});await fit();await act('lang');await shoot('Mobile-AR');
 for(const page of pages)await go(page);
 await go('home');await act('review');await q('dialog select[name=kind]').selectOption('custom');
 await q('dialog input[name=categories]').first().check();await submit('review');
 await q('dialog [data-act=go][data-key=findings]').waitFor();await act('close');
 await p.setViewportSize({width:1500,height:1110});await shoot('Dashboard-AR');
 await q('.cy-side a').click();await p.waitForFunction(()=>!document.querySelector('[data-cyber]').children.length);
 await p.locator('.ag-open').waitFor({state:'visible'});
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('15 PASS tablet, Arabic mobile navigation, custom review, exit, overlay restoration, no external calls');
}finally{await chrome.close();await app.close();}
