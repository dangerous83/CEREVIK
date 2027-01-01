// Optional browser layout regression test (Playwright + Chromium).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from './local-site.mjs';
const require=createRequire(import.meta.url), {chromium}=require('playwright');
const site=await serve(), browser=await chromium.launch({...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),args:['--no-sandbox']});
try {
 for(const [width,height] of [[1440,900],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}});
  const errors=[], calls=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.origin!==site.url)return route.abort();
    if(u.pathname.startsWith('/api/admin/social')){
      calls.push(u.pathname);
      return route.fulfill({json:{now:Date.now(),configuration:true,account:{owner:'mock',channels:u.pathname.includes('social2')?[{id:'tt',service:'tiktok',name:'TikTok'},{id:'yt',service:'youtube',name:'YouTube'}]:[{id:'ig',service:'instagram',name:'Instagram'}]},ai:false,left:0,posts:[]}});
    }
    if(u.pathname.endsWith('.js')&&!/\/admin-(pages|social)(?:\.min)?\.js$/.test(u.pathname))return route.abort();
    return route.continue();
  });
  await page.goto(site.url+'/admin.html');
  await page.evaluate(()=>{
   document.querySelector('[data-ops]').dataset.state='open';
   document.querySelector('[data-admin-login]').hidden=true;
   document.querySelector('[data-admin-dashboard]').hidden=false;
   window.CEREVIK.pages.allow(['social']);
   document.dispatchEvent(new CustomEvent('cerevik:panel'));
   window.CEREVIK.pages.open('social2');
  });
  assert(await page.locator('[data-sheet="social2"]').isHidden());
  assert(!calls.includes('/api/admin/social2'));
  await page.evaluate(()=>{window.CEREVIK.pages.allow(['social','social2','settings']);window.CEREVIK.pages.open('social2');});
  const sheet=page.locator('[data-sheet="social2"]');
  await sheet.locator('[data-place="yt"]').waitFor();
  await sheet.locator('[data-place="yt"]').check();
  assert(await sheet.locator('[name="yt_title"]').isVisible());
  await sheet.locator('[name="yt_title"]').fill('Second title');
  await sheet.locator('[name="timezone"]').selectOption('Asia/Dubai');
  assert(await sheet.locator('[data-post-when]').textContent().then(s=>s.includes('Asia/Dubai')));
  assert.equal(await page.locator('[data-sheet="social"] [name="hook"]').inputValue(),'');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'page must not overflow');
  await page.evaluate(()=>window.CEREVIK.pages.open('social2/posts'));
  assert(await sheet.locator('[data-post-list]').isVisible());
  assert(!errors.length,JSON.stringify(errors));
  await page.close();
 }
 console.log('PASS: CEO-only navigation, isolated Account 2 controls, YouTube fields, timezone, planner list and no horizontal overflow at desktop/mobile sizes.');
} finally {await browser.close();site.close();}
