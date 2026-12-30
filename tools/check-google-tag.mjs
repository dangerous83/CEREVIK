#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const code=readFileSync('assets/js/google-tag-manager.js','utf8');
const day=new Date().toISOString().slice(0,10),YES=`yes ${day}`;
function boot({host='www.cerevik.com',dnt='0',gpc=false,answer=YES,href='https://www.cerevik.com/contact?email=test%40example.com#section',cookies='_ga=1; _ga_6XSGN1K43Z=2; theme=dark'}={}){
 const tags=[],events={},gone=[];const storage=new Map(answer?[['cerevik-cookies',answer]]:[]);
 const context={setTimeout:f=>f(),window:{addEventListener:(t,f)=>{if(t==='load')f();},removeEventListener(){}},location:{hostname:host,href},navigator:{doNotTrack:dnt,globalPrivacyControl:gpc},localStorage:{getItem:k=>storage.get(k)},URL,URLSearchParams,Date,document:{readyState:'loading',get cookie(){return cookies;},set cookie(v){gone.push(v.split('=')[0]);},currentScript:{dataset:{gtmId:'GTM-TCFV9DXW'}},referrer:'https://example.com/page?secret=test#private',head:{appendChild:t=>tags.push(t)},createElement:()=>({}),addEventListener:(n,fn)=>events[n]=fn}};
 runInNewContext(code,context);const say=detail=>events['cerevik:cookies']({detail});return {context,tags,say,gone,queue:context.window.dataLayer,off:()=>context.window['ga-disable-G-6XSGN1K43Z']};
}
const active=boot();assert.equal(active.tags.length,1);assert.equal(active.tags[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-TCFV9DXW');assert.equal(active.tags[0].async,true);const queue=active.queue;
assert.deepEqual([queue[0][0],queue[0][1],queue[0][2].analytics_storage,queue[0][2].ad_user_data],['consent','default','denied','denied']);assert.deepEqual([queue[1][1],queue[1][2].analytics_storage,Object.keys(queue[1][2]).length],['update','granted',1]);
assert.equal(queue[2][1].page_location,'https://www.cerevik.com/contact');assert.equal(queue[2][1].page_referrer,'https://example.com/page');assert.equal(queue.at(-1).event,'gtm.js');assert.equal(active.gone.length,0);assert.equal(active.off(),false);
// The names of our own campaigns stay, everything else in an address goes.
assert.equal(boot({href:'https://www.cerevik.com/films?utm_source=linkedin&utm_campaign=launch&name=Jane&utm_term=a%40b.c'}).queue[2][1].page_location,'https://www.cerevik.com/films?utm_source=linkedin&utm_campaign=launch');
// Without a yes nothing of Google is loaded, and its old cookies go. Other cookies stay.
for(const options of [{answer:''},{answer:`no ${day}`},{answer:'yes 2020-01-01'},{answer:'yes'},{dnt:'1'},{gpc:true}]){const b=boot(options);assert.equal(b.tags.length,0);assert.equal(b.context.window.gtag,undefined);assert.equal(b.off(),true);assert.deepEqual([...new Set(b.gone)],['_ga','_ga_6XSGN1K43Z']);}
assert.equal(boot({host:'preview.cerevik.pages.dev'}).tags.length,0);
const asked=boot({answer:''});asked.say('yes');assert.equal(asked.tags.length,1);assert.equal(asked.context.window.dataLayer[1][2].analytics_storage,'granted');
const signalled=boot({gpc:true});signalled.say('yes');assert.equal(signalled.tags.length,0);
active.say('yes');assert.equal(active.tags.length,1);assert.equal(typeof active.context.window.gtag,'function');assert.equal(queue.at(-1)[2].analytics_storage,'granted');
active.say('no');assert.equal(queue.at(-1)[1],'update');assert.equal(queue.at(-1)[2].analytics_storage,'denied');assert.equal(active.context.window.gtag,undefined);assert.equal(active.off(),true);assert(active.gone.includes('_ga'));
active.say('yes');assert.equal(active.tags.length,1);assert.equal(queue.at(-1)[2].analytics_storage,'granted');assert.equal(active.off(),false);assert.equal(typeof active.context.window.gtag,'function');
const files=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['.git','assets','src','tools','server','functions','private','node_modules'].includes(e.name)?files(`${dir}/${e.name}`):e.isFile()&&e.name.endsWith('.html')?[`${dir}/${e.name}`]:[]);
let tracked=0;
for(const path of files('.')){const html=readFileSync(path,'utf8');const count=(html.match(/data-gtm-id="GTM-TCFV9DXW"/g)||[]).length;const excluded=/\/(admin|trends|sales|realistic-ai|404)\.html$/.test(path);assert.equal(count,excluded?0:1,path);tracked+=count;if(count){assert(html.indexOf('data-gtm-id=')<html.indexOf('</head>'));assert(html.includes("script-src 'self' https://www.googletagmanager.com"));}}
assert.equal(tracked,122+2*readdirSync(new URL('../src/blog',import.meta.url)).filter(f=>f.endsWith('.ar.md')).length);console.log(`PASS: ${tracked} public pages, correct container/startup, URL sanitization, browser preferences, and Google only after a yes.`);
