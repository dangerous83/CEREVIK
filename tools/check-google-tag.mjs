#!/usr/bin/env node
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const code=readFileSync('assets/js/google-tag-manager.js','utf8');
function boot({host='www.cerevik.com',dnt='0',gpc=false,off=false,href='https://www.cerevik.com/contact?email=test%40example.com#section'}={}){
 const tags=[],events={};const storage=new Map(off?[['cerevik-analytics-off','1']]:[]);
 const context={setTimeout:f=>f(),window:{addEventListener:(t,f)=>{if(t==='load')f();},removeEventListener(){}},location:{hostname:host,href,reload(){}},navigator:{doNotTrack:dnt,globalPrivacyControl:gpc},localStorage:{getItem:k=>storage.get(k)},URL,URLSearchParams,Date,document:{currentScript:{dataset:{gtmId:'GTM-TCFV9DXW'}},referrer:'https://example.com/page?secret=test#private',head:{appendChild:t=>tags.push(t)},createElement:()=>({}),addEventListener:(n,fn)=>events[n]=fn}};
 runInNewContext(code,context);return {context,tags,events,storage};
}
const active=boot();assert.equal(active.tags.length,1);assert.equal(active.tags[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-TCFV9DXW');assert.equal(active.tags[0].async,true);const queue=active.context.window.dataLayer;
assert.equal(queue[0][0],'consent');assert.equal(queue[0][2].ad_user_data,'denied');assert.equal(queue[1][1].page_location,'https://www.cerevik.com/contact');assert.equal(queue[1][1].page_referrer,'https://example.com/page');assert.equal(queue.at(-1).event,'gtm.js');
// The names of our own campaigns stay, everything else in an address goes.
assert.equal(boot({href:'https://www.cerevik.com/films?utm_source=linkedin&utm_campaign=launch&name=Jane&utm_term=a%40b.c'}).context.window.dataLayer[1][1].page_location,'https://www.cerevik.com/films?utm_source=linkedin&utm_campaign=launch');
for(const options of [{dnt:'1'},{gpc:true},{off:true},{host:'preview.cerevik.pages.dev'}])assert.equal(boot(options).tags.length,0);
const opted=boot({off:true});opted.storage.delete('cerevik-analytics-off');opted.events['cerevik:analytics-preference']();assert.equal(opted.tags.length,1);
active.storage.set('cerevik-analytics-off','1');active.events['cerevik:analytics-preference']();assert.equal(queue.at(-1)[1],'update');assert.equal(queue.at(-1)[2].analytics_storage,'denied');
const files=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['.git','assets','src','tools','server','functions','private','node_modules'].includes(e.name)?files(`${dir}/${e.name}`):e.isFile()&&e.name.endsWith('.html')?[`${dir}/${e.name}`]:[]);
let tracked=0;
for(const path of files('.')){const html=readFileSync(path,'utf8');const count=(html.match(/data-gtm-id="GTM-TCFV9DXW"/g)||[]).length;const excluded=/\/(admin|realistic-ai|404)\.html$/.test(path);assert.equal(count,excluded?0:1,path);tracked+=count;if(count){assert(html.indexOf('data-gtm-id=')<html.indexOf('</head>'));assert(html.includes("script-src 'self' https://www.googletagmanager.com"));}}
assert.equal(tracked,78);console.log('PASS: 78 public pages, correct container/startup, URL sanitization, browser preferences and analytics toggle.');
