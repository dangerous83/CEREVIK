// node tools/check-ceo-agent.mjs • Node 22+ • no live credentials, HTTP calls or writes.
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash, generateKeyPairSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { handleAnalytics, initialise } from '../server/analytics.mjs';
import { SEAL } from '../server/admin-seal.mjs';
import { HOME } from '../server/agent-repository.mjs';
import { applyCopy, inspectCopy } from '../server/site-copy.mjs';
import { CATALOGUE } from '../server/catalogue.mjs';
import { meta, setMeta } from '../server/mail.mjs';

export async function fixture(){
  const sql = new DatabaseSync(':memory:');
  sql.exec('CREATE TABLE analytics_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
  const db = {
    prepare(query) {
      const stmt = () => sql.prepare(query);
      let args = [];
      return {
        bind(...values) { args=values; return this; },
        async first(){ return stmt().get(...args); },
        async run(){ return {meta:stmt().run(...args)}; },
        async all(){ return {results:stmt().all(...args)}; }
      };
    },
    batch: stmts=>Promise.all(stmts.map(s=>s.all()))
  };
  await setMeta(db,'lock:taken',JSON.stringify([SEAL.iv]));
  await initialise(db);
  const tokens={Alvin:'1'.repeat(64),Team:'2'.repeat(64),Expired:'3'.repeat(64)};
  for (const [name,t] of Object.entries(tokens))
    sql.prepare('INSERT INTO admin_sessions (token,member,expires) VALUES (?,?,?)')
      .run(createHash('sha256').update(t).digest('hex'), name==='Expired'?'Alvin':name, name==='Expired'?1:Date.now()+3600000);
  await setMeta(db,'may:social:Team','1');
  const read = file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const changes = [{locale:'en',field:'title',value:'AI Video Production in Dubai & the UAE | CEREVIK'},
    {locale:'ar',field:'title',value:'إنتاج أفلام الذكاء الاصطناعي في دبي | CEREVIK'}];
  const env = { ANALYTICS_DB:db, ASSETS:{fetch:async req=>{
    const path = new URL(req.url).pathname;
    return new Response(read((path.endsWith('/')?path+'index':path).slice(1)+'.html'));
  }},AI:{run:async () => ({response:JSON.stringify({changes})})}};
  const call = async (as,route,body,origin=HOME) => {
    const request = new Request(HOME+'/api/admin/'+route,{method:body?'POST':'GET',headers:{
      Cookie:'__Host-cerevik_admin='+(tokens[as]||''),Origin:origin,'Content-Type':'application/json'
    },body:body && JSON.stringify(body)});
    return handleAnalytics({env,request,waitUntil(p){p.catch(()=>{});}});
  };
  return {db,read,env,call,changes,sql};
}

export async function packets(response) {
  assert.equal(response.status,200);
  const buf = Buffer.from(await response.arrayBuffer()), list=[];
  for(let i=0;i<buf.length;) {
    const size=buf.readUInt32BE(i+1);
    if (buf[i]===1) list.push(JSON.parse(buf.toString('utf8',i+5,i+5+size)));
    i+=5+size;
  }
  return list;
}

async function test() {
  const {db,read,env,call,changes,sql}=await fixture();
  const {privateKey} = generateKeyPairSync('rsa',{modulusLength:2048});
  const pem=privateKey.export({type:'pkcs1',format:'pem'});
  let head='a'.repeat(40), tree, disallow=false, moves=0, astra=0, publicLimited=false, canWrite=true;
  const publicReads=[];
  const files = {};
  globalThis.fetch=async (url,init) => {
    assert.equal(init.redirect,'manual','Cloudflare must not follow redirects with app credentials');
    const {pathname,hostname}=new URL(url);
    const data=init.body && JSON.parse(init.body);
    const ok = o=>Response.json(o);
    if (hostname==='api.openai.com') {
      assert.equal(data.store,false); assert.equal(data.reasoning.effort,'high'); assert(!data.input.includes('private inbox'));
      astra++; return ok({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({changes})}]}]});
    }
    assert.equal(hostname,'api.github.com');
    if(pathname.includes('app-manifests/')) return ok({id:5,pem,owner:{login:'dangerous83',id:42270277},slug:'editor',permissions:{metadata:'read',contents:'write'}});
    if (!init.headers.Authorization) {
      assert.equal(init.method,'GET');
      assert(!init.body);
      assert(pathname.startsWith('/repos/dangerous83/CEREVIK/'));
      publicReads.push(pathname);
      if (pathname.includes('/contents/')) {
        assert.equal(new URL(url).searchParams.get('ref'),head);
        if (publicLimited) return new Response(null,{status:403});
      }
    }
    if(pathname.endsWith('/installation')) return ok({id:6,app_id:5,account:{login:'dangerous83'},repository_selection:'selected',permissions:{contents:canWrite?'write':'read'}});
    if(pathname.endsWith('/access_tokens')) { assert.deepEqual(data.repository_ids,[1493594089]); return ok({token:'mock'}); }
    if(pathname.endsWith('/git/ref/heads/main')) return ok({object:{sha:head}});
    if(pathname.includes('/contents/')) {const f=pathname.split('/contents/')[1];return new Response(files[f]||read(f));}
    if(pathname.endsWith('/git/commits/'+head)) return ok({tree:{sha:'base-tree'}});
    if(pathname.endsWith('/git/trees')) { assert.equal(data.base_tree,'base-tree');tree=data.tree;return ok({sha:'new-tree'}); }
    if(pathname.endsWith('/git/commits')) {
      assert.deepEqual(data.parents,[head]);
      if (disallow) sql.exec("DELETE FROM admin_sessions WHERE member='Alvin'");
      return ok({sha:'b'.repeat(40)});
    }
    if(pathname.endsWith('/git/refs/heads/main')) {
      assert.equal(data.force,false); moves++; head=data.sha;
      for (const {path,content} of tree) files[path]=content;
      return ok({object:{sha:head}});
    }
    throw Error(pathname);
  };
  for (const [as,status] of [['Anonymous',401],['Expired',401],['Team',403]]) {
    for (const [route,body] of [['agent'],['agent?voices=1'],['agent',{action:'remove'}],['agent',{action:'connect'}],['agent/ask',{me:'Alvin'}],
        ['agent/site'],['agent/github',{}],['agent/site',{action:'source'}],['agent/site',{action:'publish',member:'Alvin',approve:true}],['agent/site',{action:'connect'}]])
      // Everybody in the team may ask (tools/check-access.mjs). Without a question that is only an invalid request.
      assert.equal((await call(as,route,body)).status,as==='Team'&&route==='agent/ask'?400:status,as+' '+route);
  }
  for (const action of ['watch','suggest']) assert.match((await (await call('Team','social',{action})).json()).error,/Only Alvin/);
  assert.equal((await (await call('Team','social')).json()).ai,false);
  assert.equal((await call('Alvin','agent/site',{action:'publish'},'https://invalid.test')).status,403);
  const site=async body=>call('Alvin','agent/site',body);
  const ask=async (path='/services/ai-video-dubai',id)=>packets(await call('Alvin','agent/ask',{site:{path,lang:'both',id},past:[{role:'user',content:'private inbox'}],question:'Improve the SEO for Dubai'}));
  const getDraft=async()=>{const replies=await ask(), d=replies.find(e=>e.t==='draft');assert(d,JSON.stringify(replies));return d.draft;};
  const publish=id=>site({action:'publish',approve:true,id});
  assert.equal(publicReads.length,0);
  assert.deepEqual(await (await site({action:'source'})).json(),{head,readOnly:true});
  const originalAI=env.AI.run;
  let attempts=0;
  env.AI.run=async (_model,options)=>{
    attempts++;
    if (options.stream) return {response:JSON.stringify({changes})};
    assert.equal(options.response_format.type,'json_schema');
    assert(!JSON.stringify(options.messages).includes('private inbox'));
    return {response:{changes}};
  };
  const detached=await getDraft();
  assert.equal(attempts,1);
  assert.equal(detached.base,head);
  assert.equal(publicReads.filter(p=>p.endsWith('ai-video-dubai.html')).length,2);
  assert.equal((await publish(detached.id)).status,409);
  publicLimited=true;
  env.AI.run=async (_model,options)=>{
    attempts++;
    return {response:options.stream ? JSON.stringify({changes}) : '{"changes":['};
  };
  const fallback=await getDraft();
  assert.equal(fallback.base,'');
  assert.equal(attempts,3);
  assert.equal((await publish(fallback.id)).status,409);
  publicLimited=false; env.AI.run=originalAI;
  assert.equal((await ask('../../server/lock')).at(-1).t,'error');
  const reg=await call('Alvin','agent/github',{});
  assert.equal(reg.status,200);
  const form=await reg.text();
  const state=form.match(/action="https:\/\/github\.com\/settings\/apps\/new\?state=([a-f0-9-]+)"/)[1];
  const manifest=JSON.parse(form.match(/name="manifest" value="([^"]+)"/)[1].replaceAll('&quot;','"'));
  assert.equal(manifest.url,'https://www.cerevik.com');
  assert.deepEqual(manifest.hook_attributes,{url:HOME+'/api/github/webhook',active:false});
  assert.equal(manifest.redirect_url,HOME+'/admin');
  assert.equal(manifest.setup_url,HOME+'/admin?installed=1');
  assert.equal(manifest.public,false);
  assert.deepEqual(manifest.default_permissions,{contents:'write'});
  assert.deepEqual(manifest.default_events,[]);
  const connect={action:'connect',state,code:'mockCode123'};
  assert.equal((await site({...connect,state:'other'})).status,403);
  assert.equal((await site(connect)).status,200); assert.equal((await site(connect)).status,403);
  canWrite=false;
  assert.equal((await site({action:'check'})).status,403);
  canWrite=true;
  assert.deepEqual(await (await site({action:'check'})).json(),{head});
  assert.equal((await publish(fallback.id)).status,409);
  assert(!(await (await site()).text()).includes('PRIVATE KEY'));
  env.OPENAI_API_KEY='fixture';
  changes[0].value='<script>unsafe</script>';
  assert.equal((await ask()).at(-1).t,'error');
  changes[0].value='Dubai AI Film & Advertising | CEREVIK';
  let draft=await getDraft();
  assert.equal((await site({action:'publish',id:draft.id})).status,400);
  head='c'.repeat(40); assert.equal((await publish(draft.id)).status,409);
  draft=await getDraft();
  const pending=JSON.parse(await meta(db,'agent:website:draft'));
  await setMeta(db,'agent:website:draft',JSON.stringify({...pending,expires:1}));
  assert.equal((await publish(draft.id)).status,409);
  draft=await getDraft(); assert.equal(moves,0);
  const revision=(await ask(undefined,draft.id)).find(e=>e.t==='draft').draft;
  assert.equal((await publish(draft.id)).status,409);
  const result=await (await publish(revision.id)).json();
  assert.equal(moves,1,JSON.stringify(result)); assert(astra);
  assert.equal((await publish(revision.id)).status,409);
  assert.deepEqual(Object.keys(files).sort(),['ar/services/ai-video-dubai.html','services/ai-video-dubai.html','sitemap.xml','src/lastmod.json','src/site-edits.json']);
  for (const [i,p] of ['services/ai-video-dubai.html','ar/services/ai-video-dubai.html'].entries()) {
    assert.equal(inspectCopy(files[p]).title,changes[i].value);
    const rebuilt=applyCopy(read(p),JSON.parse(files['src/site-edits.json'])[p],JSON.parse(files['src/lastmod.json'])[p].date);
    assert.equal(files[p]===rebuilt,true,'build must preserve edits');
  }
  const undo=await (await site({action:'undo',sha:result.sha})).json();
  assert.equal(undo.draft.changes[0].to,revision.changes[0].from);
  disallow=true; assert.equal((await publish(undo.draft.id)).status,401);
  assert.equal(moves,1);
  let n=0;
  for (const p of CATALOGUE.filter(p=>p.kind!=='legal')) for (const lang of /^\/(?:guides|blog)\//.test(p.path)?['']:['','ar/']) {
    const html=read(lang+(p.path.slice(1)||'index')+'.html'), copy=inspectCopy(html);
    const changed=applyCopy(html,{title:{from:copy.title,to:'A title & quote " with $1'},description:{from:copy.description,to:'A new description & more from CEREVIK.'}});
    assert.equal(inspectCopy(changed).title,'A title & quote " with $1'); n++;
  }
  console.log('Passed agent access, registration, preview, revision, conflicts, publish, undo and session revocation. Checked '+n+' public pages.');
}
if (import.meta.main) await test();
