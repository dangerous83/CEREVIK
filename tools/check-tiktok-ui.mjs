// Browser regression of the actual generated bilingual cookie UI and the Pixel
// loader; every request is intercepted and fulfilled locally or blocked.
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { chromium } from 'playwright';
const root=process.cwd(), day=new Date().toISOString().slice(0,10), HOST='https://www.cerevik.com';
const content={'.js':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'};
const headers=readFileSync('_headers','utf8').match(/  Content-Security-Policy: (.*)/)[1];
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-background-networking']});
const setup=async({mobile=false,old=false}={})=>{
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
 let requests=[];
 await context.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if (u.hostname==='analytics.tiktok.com'&&u.pathname==='/i18n/pixel/events.js') {
     requests.push(u.href);
     return route.fulfill({status:200,contentType:'text/javascript',body:'window.__mockTikTokLoaded=true;'});
   }
   if(u.origin!==HOST)return route.abort();
   if(u.pathname.startsWith('/api/'))return route.fulfill({status:200,json:{}});
   const raw = decodeURIComponent(u.pathname.slice(1));const file=[resolve(root,raw),resolve(root,raw+'.html'),resolve(root,raw,'index.html')].find(p=>p.startsWith(root+'/')&&existsSync(p)&&statSync(p).isFile());
   // Home and all files are strictly local fixtures; external network never used.
   const path=raw===''?resolve(root,'index.html'):file;
   if(!path)return route.fulfill({status:404,body:''});
   return route.fulfill({status:200,headers:extname(path)==='.html'?{'Content-Security-Policy':headers}:{},contentType:content[extname(path)]||'application/octet-stream',body:readFileSync(path)});
 });
 if(old)await context.addInitScript(({day})=>{if(!localStorage.getItem('cerevik-cookies'))localStorage.setItem('cerevik-cookies','yes '+day);},{day});
 const page=await context.newPage();page.setDefaultTimeout(10000);
 return {context,page,requests};
};
const show=async p=>{await p.locator('[data-cookies-open]').last().click();await p.locator('[data-tiktok-consent]').waitFor({state:'visible'});};
try{
 const {context,page:p,requests}=await setup({old:true});
 await p.goto(HOST+'/contact',{waitUntil:'domcontentloaded'});await show(p);
 assert.equal(requests.length,0,'previous analytics acceptance cannot load TikTok');
 assert.equal(await p.locator('[data-tiktok-consent]').isChecked(),false);
 await p.locator('[data-cookies-yes]').click();assert.equal(requests.length,0,'ordinary Accept does not enable TikTok');
 await p.locator('[data-cookies]').waitFor({state:'hidden'});
 await show(p);await p.locator('[data-tiktok-consent]').check();await p.locator('[data-cookies-yes]').click();
 await p.waitForFunction(()=>window.__mockTikTokLoaded===true);assert.equal(requests.length,1);
 await p.evaluate(()=>document.dispatchEvent(new CustomEvent('cerevik:tiktok-lead')));
 assert.deepEqual(await p.evaluate(()=>window.ttq.filter(x=>x[0]==='track')),[['track','Lead',{}]]);
 await context.addCookies([{name:'_ttp',value:'offline-fixture',domain:'www.cerevik.com',path:'/',secure:true}]);
 await p.locator('[data-cookies]').waitFor({state:'hidden'});await show(p);
 await p.locator('[data-cookies-no]').click();
 await p.waitForFunction(()=>window.ttq.some(x=>x[0]==='revokeConsent'));
 assert.equal(await p.evaluate(()=>localStorage.getItem('cerevik-tiktok-consent-v1').startsWith('no ')),true);
 assert.equal((await context.cookies(HOST)).some(c=>c.name==='_ttp'),false);
 await p.evaluate(()=>document.dispatchEvent(new CustomEvent('cerevik:tiktok-lead')));
 assert.equal(await p.evaluate(()=>window.ttq.filter(x=>x[0]==='track').length),1);
 await context.close();
 const ar=await setup({mobile:true});
 await ar.page.goto(HOST+'/ar/ai-video-film',{waitUntil:'domcontentloaded'});await show(ar.page);
 assert.equal(ar.requests.length,0);assert.equal(await ar.page.locator('[data-tiktok-consent]').isChecked(),false);
 assert.match(await ar.page.locator('.ck__ad').innerText(),/السماح أيضاً بقياس إعلانات TikTok/);
 assert(await ar.page.evaluate(()=>{const b=document.querySelector('[data-cookies]').getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1;}));
 const screen=process.env.TIKTOK_PREVIEW;if(screen)await ar.page.locator('[data-cookies]').screenshot({path:screen});
 await ar.page.locator('[data-cookies-no]').click();assert.equal(ar.requests.length,0);
 await ar.context.close();console.log('PASS: real generated Contact and Arabic campaign UI, opt-in, no old-consent migration, revoke, local event stub, mobile fit.');
}finally{await browser.close();}
