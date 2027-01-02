// Local-only browser test using the actual generated admin panel and in-memory CRM backend.
// No live request, Meta account, fake public visitor, email, or production data.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHmac } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { serve } from './local-site.mjs';
import { fixture } from './check-ceo-agent.mjs';
import { setMeta } from '../server/mail.mjs';
import { handleCRMWebhook } from '../server/crm.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const site=await serve(), browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const fixtureData=await fixture(),{env,db,call}=fixtureData;
await setMeta(db,'lock:members',JSON.stringify({salt:'s',members:['Alvin','Team'].map(name=>({name,user:name.toLowerCase(),mark:'x'}))}));
Object.assign(env,{CRM_WHATSAPP_ENABLE:'true',CRM_META_APP_SECRET:'local-ui-secret-only',CRM_META_VERIFY_TOKEN:'local-verify-token-only',CRM_UAE_PHONE_ID:'100001',CRM_UAE_WABA_ID:'200001',CRM_UAE_TOKEN:'local-ui-token-uae',CRM_PH_PHONE_ID:'100002',CRM_PH_WABA_ID:'200002',CRM_PH_TOKEN:'local-ui-token-ph'});
let sends=0;
globalThis.fetch=async(url,opts)=>{if(!String(url).startsWith('https://graph.facebook.com/v26.0/'))throw Error('No external HTTP permitted');sends++;return Response.json({messages:[{id:'wamid.local-ui.'+sends}]})};
for(const [i,company] of [[1,'Example Realty A'],[2,'Example Retail B']]){
  const now=Date.now(),body=JSON.stringify({object:'whatsapp_business_account',entry:[{id:'20000'+i,changes:[{field:'messages',value:{metadata:{phone_number_id:'10000'+i},contacts:[{wa_id:'1555000000'+i,profile:{name:'Demo contact '+i}}],messages:[{id:'wamid.ui.'+i,from:'1555000000'+i,timestamp:String(Math.floor(now/1000)),type:'text',text:{body:'Hello CEREVIK, please tell me about your services.'}}]}}]}]});
  const r=await handleCRMWebhook({env,request:new Request('https://www.cerevik.com/api/crm-whatsapp',{method:'POST',body,headers:{'X-Hub-Signature-256':'sha256='+createHmac('sha256',env.CRM_META_APP_SECRET).update(body).digest('hex')}})});
  assert.equal(r.status,200);const list=await (await call('Alvin','crm')).json(), l=list.leads.find(l=>l.line===(i===1?'UAE':'PH'));
  await call('Alvin','crm',{action:'update',id:l.id,name:'Demo contact '+i,company,service:i===1?'AI real estate film':'Brand identity',stage:'New',amount:'',next_at:0,next_note:''});
}
let member='Alvin';
const setup=async page=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // New-tab navigation is intercepted at the context level before any external request.
  await page.context().route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.href==='https://business.facebook.com/latest/inbox?business_id=1184654724068719'){
      assert.equal(route.request().headers().referer,undefined,'Do not send the CRM referrer');
      return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Offline Meta inbox stub</title><h1>Offline Meta inbox stub</h1>'});
    }
    if(u.origin!==site.url)return route.abort();
    return route.continue();
  });
  await page.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.origin!==site.url)return route.abort();
    if(u.pathname==='/api/admin/crm'){
      const body=route.request().method()==='POST'?route.request().postDataJSON():undefined;
      const answer=await call(member,'crm'+u.search,body);
      return route.fulfill({status:answer.status,headers:{'Content-Type':'application/json'},body:await answer.text()});
    }
    if(u.pathname.startsWith('/api/'))return route.fulfill({status:404,body:'{}'});
    if(u.pathname.endsWith('.js')&&!/\/admin-(pages|crm)(?:\.min)?\.js$/.test(u.pathname))return route.abort();
    return route.continue();
  });
  await page.goto(site.url+'/admin.html',{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>{
    document.querySelector('[data-ops]').dataset.state='open';
    document.querySelector('[data-admin-login]').hidden=true;
    document.querySelector('[data-admin-dashboard]').hidden=false;
    window.CEREVIK.pages.allow(['settings']);
    document.dispatchEvent(new CustomEvent('cerevik:panel'));
    window.CEREVIK.pages.open('crm');
  });
  return errors;
};
const crm=p=>p.locator('[data-crm]');
const tab=(p,t)=>crm(p).locator('.crm__tabs').getByRole('button',{name:t,exact:true}).click();
const fit=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'CRM fits viewport');
try{
 const p=await browser.newPage({viewport:{width:1440,height:1000},serviceWorkers:'block'});p.setDefaultTimeout(10000);let errors=await setup(p);
 await crm(p).getByText('Sales workspace',{exact:true}).waitFor();
 const shortcut=crm(p).getByRole('link',{name:'Open WhatsApp Inbox (opens in a new tab)',exact:true});
 assert.equal(await shortcut.getAttribute('href'),'https://business.facebook.com/latest/inbox?business_id=1184654724068719');
 assert.equal(await shortcut.getAttribute('target'),'_blank');assert.equal(await shortcut.getAttribute('rel'),'noopener noreferrer');
 const popupPromise=p.waitForEvent('popup');await shortcut.click();const popup=await popupPromise;
 await popup.getByRole('heading',{name:'Offline Meta inbox stub'}).waitFor();assert.equal(await popup.evaluate(()=>window.opener),null);await popup.close();
 // The live API is disabled. The shortcut is usable independently of API configuration.
 env.CRM_WHATSAPP_ENABLE='false';await crm(p).getByRole('button',{name:'Refresh',exact:true}).click();
 await crm(p).getByText('Philippines CRM API: Not connected',{exact:true}).waitFor();
 await crm(p).getByText('Read and reply in Meta Business Suite. Add leads manually here; messages do not sync into the CRM.',{exact:true}).waitFor();
 assert.equal(await shortcut.count(),1);
 const dir=process.env.CRM_SCREENSHOTS;if(dir){await mkdir(dir,{recursive:true});await p.screenshot({path:join(dir,'CEREVIK-CRM-shortcut-disabled.png'),fullPage:true})}
 env.CRM_WHATSAPP_ENABLE='true';await crm(p).getByRole('button',{name:'Refresh',exact:true}).click();await crm(p).getByText('Philippines CRM API: Configured',{exact:true}).waitFor();
 await crm(p).getByRole('button',{name:'UAE',exact:true}).click();
 await crm(p).getByText('Example Realty A',{exact:true}).waitFor();
 await crm(p).getByText('Lead details',{exact:true}).waitFor();
 await fit(p);
 if(dir){await p.screenshot({path:join(dir,'CEREVIK-CRM-development-inbox.png'),fullPage:true})}
 await crm(p).getByRole('button',{name:'Claim lead',exact:true}).click();
 await crm(p).getByRole('button',{name:'Lead assigned',exact:true}).waitFor();
 await crm(p).getByRole('textbox',{name:'WhatsApp reply'}).fill('Local-only reply, never sent to real WhatsApp.');
 await crm(p).getByRole('button',{name:'Send',exact:true}).click();
 await crm(p).getByText('Local-only reply, never sent to real WhatsApp.',{exact:false}).waitFor();
 assert.equal(sends,1);
 await crm(p).locator('select[name=stage]').selectOption('Quotation');
 await crm(p).getByRole('button',{name:'Save details'}).click();
 await crm(p).getByRole('status').filter({hasText:'Saved.'}).waitFor();
 await tab(p,'Deal pipeline');await crm(p).getByText('Quotation · 1',{exact:true}).waitFor();await fit(p);
 if(dir)await p.screenshot({path:join(dir,'CEREVIK-CRM-development-pipeline.png'),fullPage:true});
 await tab(p,'Access');await crm(p).getByRole('checkbox',{name:'Team'}).check();await crm(p).getByRole('status').filter({hasText:'Saved.'}).waitFor();
 member='Team';
 const m=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});m.setDefaultTimeout(10000);const me=await setup(m);await crm(m).getByText('Sales workspace',{exact:true}).waitFor();
 assert.equal(await crm(m).getByRole('button',{name:'Access',exact:true}).count(),0);
 assert.equal(await crm(m).getByRole('link',{name:'Open WhatsApp Inbox (opens in a new tab)',exact:true}).count(),1);
 await fit(m);await crm(m).getByRole('button',{name:'Philippines',exact:true}).click();await crm(m).getByText('Example Retail B',{exact:true}).waitFor();
 await crm(m).getByRole('button',{name:'Claim lead',exact:true}).click();await crm(m).getByRole('button',{name:'Lead assigned',exact:true}).waitFor();await fit(m);
 if(dir)await m.screenshot({path:join(dir,'CEREVIK-CRM-development-mobile.png'),fullPage:true});
 const revoked=await call('Alvin','crm',{action:'grant',member:'Team',on:false});assert.equal(revoked.status,200);
 await crm(m).getByRole('button',{name:'Refresh',exact:true}).click();await crm(m).getByText('Ask the CEO to enable sales CRM access for your account.').waitFor();assert.equal(await crm(m).getByText('Example Retail B',{exact:true}).count(),0);assert.equal(await crm(m).getByRole('link',{name:'Open WhatsApp Inbox (opens in a new tab)',exact:true}).count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(me,[]);
 console.log('PASS: actual generated admin page, offline Meta shortcut popup, disabled API status, local inbox filters, claim, mocked reply, deal stage, CEO grant, mobile fit, revoked access clears records and shortcut.');
} finally {await browser.close();site.close()}
