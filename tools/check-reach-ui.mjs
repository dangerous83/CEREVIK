// node tools/check-reach-ui.mjs path/to/a/short-test.mp4
import { preview } from './preview-cyber.mjs';
import { browser } from './local-site.mjs';
import assert from 'node:assert/strict';
import { join } from 'node:path';

const app=await preview(false,true), chrome=await browser();
const p=await chrome.newPage({viewport:{width:1440,height:990},reducedMotion:'reduce'});
p.setDefaultTimeout(7000);
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('dialog',d=>d.accept());
p.on('response',r=>{if(r.url().includes('/api/admin/reach')&&!r.ok())errors.push('HTTP '+r.status());});
await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
const q=x=>p.locator('[data-reach] '+x);
const click=x=>q('[data-v='+x+']').click();
const shoot=async name=>{
  await p.evaluate(()=>document.fonts.ready);
  if(process.env.REACH_SHOTS)await p.screenshot({path:join(process.env.REACH_SHOTS,name+'.png')});
};
try{
  await p.goto(app.url);
  await q('[data-file]').waitFor({state:'attached'});
  await shoot('Cerevik-Ads');
  await q('[data-file]').setInputFiles(process.argv[2]);
  await p.waitForFunction(()=>document.querySelector('[data-reach] video')?.readyState>=2);
  await q('[name=initial]').fill('Dubai product launch');
  await click('upload');
  await q('[name=audience]').selectOption('Investors');
  await q('[name=description]').fill('An example campaign for a new product launch in Dubai.');
  await q('summary').click();
  await q('[name=ar_title]').fill('إطلاق منتج في دبي');
  await q('[name=ar_description]').fill('مثال لحملة إطلاق منتج جديد في دبي.');
  await click('save');
  await q('[role=status]').filter({hasText:'Draft saved'}).waitFor();
  await click('publish');
  await q('[data-caption]').waitFor();
  assert.match(await q('[data-caption]').inputValue(),/opportunity/);
  const path=await q('a[href^="/watch/"]').first().getAttribute('href');
  await q('[data-channel]').selectOption('youtube');
  assert.equal(await q('[download]').count(),2);
  await q('[data-channel]').selectOption('');
  await click('draft');
  await q('[role=status]').filter({hasText:'Your posts'}).waitFor();
  await p.setViewportSize({width:390,height:848});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.goto(new URL('/ar'+path,app.url).href);
  assert.equal(await p.locator('html').getAttribute('dir'),'rtl');
  await p.locator('video').evaluate(v=>v.play());
  await p.goto(new URL(path+'?utm_source=linkedin',app.url).href);
  await p.locator('[data-permission] input').check();
  const event=p.waitForResponse(r=>r.url().includes('/event?kind=start&source=linkedin'));
  await p.locator('video').evaluate(v=>v.play());
  assert.equal((await event).status(),200);
  assert.deepEqual(errors,[]);
  console.log('PASS upload, frame selection, audience, language, approval, planner draft, YouTube kit, mobile playback and event.');
} catch(e){
  console.error(errors,(await p.locator('[data-reach]').innerText({timeout:500}).catch(()=>'' )).slice(0,360));
  await shoot('debug');
  throw e;
}finally{await chrome.close();await app.close();}
