// Website mode shares the voice recorder and input of the agent. Drafts are inert until a separate approval, which only Alvin can give.
(() => {
  'use strict';
  const panel = document.querySelector('[data-ops]'), root = panel?.querySelector('.ag-page');
  if (!root) return;
  const $ = key => root.querySelector('[data-'+key+']');
  const q = document.querySelector('#ag-question'), page = $('site-page'), language = $('site-lang');
  const card = $('review'), confirm = $('approval'), tabs = [...root.querySelectorAll('[data-mode]')];
  const node = (tag, text, cls) => {
    const n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; return n;
  };
  const params = new URLSearchParams(location.search);
  let callback = params.has('state') && params.has('code') ? {action:'connect',state:params.get('state'),code:params.get('code')} : null;
  const connecting = params.get('connect')==='github';
  const returning = connecting || params.has('installation_id') || params.has('installed') || !!callback;
  if (returning) history.replaceState(null,'',location.pathname+'#agent');
  // Whoever may open this page prepares drafts. Publishing, GitHub and the keys are for Alvin (boss), and the server checks both.
  const owner = () => panel.dataset.state === 'open' && window.CEREVIK.pages.may('agent'), boss = () => window.CEREVIK.pages.owner();
  let editing = false, busy = false, thinking = false, info = null, draft = null, generation = 0, ready = false, head = '';
  const notice = (text='',bad=false) => { $('site-result').textContent = text; $('site-result').classList.toggle('is-bad',bad); };
  const selection = () => editing ? {path:page.value,lang:language.value,id:draft?.id} : null;
  const blocked = () => busy || (editing && (!info || !page.value));
  function lock() {
    const working = busy || thinking;
    page.disabled = language.disabled = working || !!draft;
    for (const el of root.querySelectorAll('.ag-tabs button,.ag-actions button,.ag-source button,.ag-review button')) el.disabled = working;
    $('approve').disabled = working || !ready || !draft?.base || draft.base!==head;
    $('revise').disabled = working || !draft;
    $('example').disabled = working || !info || !!draft;
    q.readOnly = working && editing;
  }
  function mode(on) {
    editing = on;
    tabs.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode === 'edit') === on)));
    root.classList.toggle('is-editing',on);
    const faceText=document.querySelector('[data-agent-say]');
    if (document.querySelector('[data-agent]').dataset.state==='idle') faceText.textContent=on?'What should we change?':'Tap and ask me anything.';
    $('target').hidden = !on;
    card.hidden = !on || !draft;
    q.placeholder = on ? draft ? 'Tell me what to revise…' : 'Describe the change…' : 'Or type your question';
    document.querySelector('label[for="ag-question"]').textContent = q.placeholder;
    lock();
  }
  const reset = () => document.dispatchEvent(new Event('cerevik:agent-reset'));
  function choose(on) { if (busy || thinking || !owner()) return; reset(); q.value=''; mode(on); notice(); }
  tabs.forEach(b=>b.onclick=()=>choose(b.dataset.mode==='edit'));
  function chooseLanguage() {
    const only = info?.pages.find(p=>p.path===page.value)?.englishOnly;
    for (const option of language.options) option.disabled = !!only && option.value !== 'en';
    if (only) language.value = 'en';
  }
  page.onchange = chooseLanguage;
  $('example').onclick = () => {
    choose(true); page.value='/services/ai-video-dubai'; chooseLanguage(); language.value='both';
    q.value='Improve the title and description for AI video production in Dubai. Make the Arabic sound natural.'; q.focus(); q.setSelectionRange(0,0);
  };
  async function request(data) {
    const r = await fetch('/api/admin/agent/site', data ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)} : {cache:'no-store'});
    const result = await r.json().catch(()=>null);
    if (!r.ok || !result) throw Error(result?.error || 'The website editor is unavailable. Please refresh.');
    return result;
  }
  async function work(fn) {
    if (!owner() || busy || thinking) return;
    const ticket = generation, active = () => owner() && ticket===generation;
    busy=true; lock();
    try { await fn(active); }
    catch (error) { if (active()) notice(error.message || 'Please try again.',true); }
    finally { if (active()) { busy=false; lock(); } }
  }
  function reviewTip() {
    if (!draft) return;
    $('review-tip').textContent = !boss() ? 'Ask for a revision, or copy it and send it to Alvin. This preview stays for 30 minutes.' : !draft.base ? 'Preview from the live website. Connect GitHub and request a fresh draft to publish.' :
      !ready ? 'Read-only preview from GitHub. Finish connecting to publish this draft.' :
      draft.base!==head ? 'The repository changed. Discard this draft and request an updated preview.' :
      'Ask for a revision or approve below. This preview expires in 30 minutes.';
  }
  function preview(item,focus = true) {
    if (!owner()) return;
    draft=item; $('changes').replaceChildren();
    if (!item) { mode(editing); return; }
    page.value=item.path; chooseLanguage(); language.value=item.lang;
    $('count').textContent = item.changes.length+' '+(item.changes.length===1?'change':'changes');
    root.querySelector('#ag-review-title').textContent=item.name;
    for (const c of item.changes) {
      const section=node('section',''), title=node('h3',(c.locale==='ar'?'Arabic':'English')+' · '+c.label);
      const grid=node('div','','ag-pair');
      for (const [label,text] of [['Current',c.from],['Proposed',c.to]]) {
        const part=node('div',''), p=node('p',text);
        p.lang=c.locale; p.dir=c.locale==='ar'?'rtl':'ltr';
        part.append(node('small',label+' · '+text.length),p); grid.append(part);
      }
      section.append(title,grid); $('changes').append(section);
    }
    reviewTip();
    mode(true); notice();
    if (focus) { card.focus({preventScroll:true}); card.scrollIntoView({block:'nearest'}); }
  }
  function historyList(rows) {
    const list=$('history'); list.replaceChildren();
    if (!rows.length) list.append(node('p','Published changes will appear here.'));
    for (const item of rows) {
      const line=node('section',''), link=node('a',item.name+' ↗','ops-link'), undo=node('button','Preview undo','ops-link');
      link.href='https://github.com/dangerous83/CEREVIK/commit/'+item.sha; link.target='_blank'; link.rel='noopener noreferrer';
      undo.type='button'; undo.dataset.boss=''; undo.onclick=()=>work(async active=>{
        if (draft) return notice('Finish or discard the current draft first.',true);
        const result=await request({action:'undo',sha:item.sha});
        if (active()) preview(result.draft);
      });
      line.append(link,node('p',new Date(item.at).toLocaleString()+' · '+item.lang.toUpperCase()),undo);
      list.append(line);
    }
  }
  async function checkSource(active) {
    $('repo-status').textContent='Checking GitHub for previews…';
    try {
      const source=await request({action:'source'});
      if (active() && source.readOnly) $('repo-status').textContent='GitHub · read only · main · '+source.head.slice(0,7)+'. Connect to enable publishing.';
    } catch {
      if (active()) $('repo-status').textContent='Using the live website for previews. Connect GitHub to publish.';
    }
  }
  async function check(active) {
    ready=false; $('repo-status').textContent='Checking repository access…';
    try {
      const result=await request({action:'check'});
      if (active()) {
        head=result.head;
        ready=true; $('repo-status').textContent='Connected · main · '+head.slice(0,7);
        $('install').hidden=true; notice();
      }
    } catch (e) {
      if (active()) { $('install').hidden=false; $('repo-status').textContent=e.message; }
    }
    if (active()) reviewTip();
  }
  function load() {
    if (info || !owner()) return;
    return work(async active=>{
      if (callback) {
        const flow=callback; callback=null;
        try { const r=await request(flow); if (active()) { location.assign(r.install); return; } }
        catch (error) { if (active()) notice(error.message,true); }
      }
      const data=await request();
      if (!active()) return;
      $('repo-name').textContent='dangerous83 / CEREVIK';
      $('connect').action='/api/admin/agent/github';
      $('connect').querySelector('button').textContent='Connect GitHub';
      info=data; model(data.engine);
      page.replaceChildren(...data.pages.map(p=>new Option(p.name,p.path))); chooseLanguage();
      historyList(data.history);
      if (boss()) { $('connect').hidden=!!data.install; $('check').hidden=!data.install; }
      if (!boss()) { /* The connection is Alvin's. A member only drafts. */ }
      else if (data.install) {
        $('install').href=data.install; await check(active);
      } else {
        checkSource(active);
        if (connecting) $('connect').scrollIntoView({block:'center'});
      }
      if (!active()) return;
      if (data.draft) preview(data.draft,false);
      else if (returning) mode(true);
    });
  }
  const secret = root.querySelector('#ag-project');
  function model(name) {
    $('engine').textContent=name;
    $('model-box').hidden=info.managed;
    $('model-remove').hidden=name==='Cloudflare AI';
  }
  function changeModel(key) {
    secret.value='';
    work(async active=>{
      $('model-status').textContent='Checking…';
      try {
        const result=await request({action:'model',key});
        if (active()) { model(result.engine); $('model-status').textContent='Website drafts will use '+result.engine+'.'; }
      } catch (e) { if (active()) $('model-status').textContent=e.message; }
    });
  }
  $('model-form').onsubmit=e=>{ e.preventDefault(); changeModel(secret.value.trim()); };
  $('model-box').ontoggle=()=>{if (!$('model-box').open) secret.value='';};
  $('model-remove').onclick=()=>changeModel('');
  $('check').onclick=()=>work(check);
  $('revise').onclick=()=>{ q.focus(); q.scrollIntoView({block:'center'}); };
  $('discard').onclick=()=>work(async active=>{
    await request({action:'discard',id:draft.id});
    if (active()) { preview(null); q.value=''; notice('Draft discarded.'); }
  });
  $('approve').onclick=()=>{
    if (!draft || !ready || !draft.base || draft.base!==head || !owner() || busy || thinking) return;
    $('summary').textContent=draft.name+' · '+draft.changes.map(c=>c.locale.toUpperCase()+' '+c.label).join(', ');
    confirm.dataset.id=draft.id; confirm.showModal(); $('back').focus();
  };
  $('copy-draft').onclick=async()=>{
    if (!draft) return;
    const text=['Website text for '+draft.name+' ('+draft.path+')',...draft.changes.map(c=>(c.locale==='ar'?'Arabic':'English')+' · '+c.label+':\n'+c.to)].join('\n\n');
    try { await navigator.clipboard.writeText(text); notice('Copied. Paste it for Alvin in Team chat.'); } catch { window.prompt('Copy this text',text); }
  };
  $('back').onclick=()=>confirm.close();
  $('publish').onclick=()=>work(async active=>{
    if (!draft || !confirm.open || confirm.dataset.id!==draft.id) return;
    confirm.close(); notice('Sending your approved changes to GitHub…');
    const result=await request({action:'publish',id:draft.id,approve:true});
    if (!active()) return;
    preview(null); historyList(result.history);
    head=result.sha;
    $('repo-status').textContent='Connected · main · '+head.slice(0,7);
    notice('Saved on GitHub. Allow time for deployment. Check publishing history for the commit or to undo.');
  });
  function clear() {
    generation++; head=''; secret.value=''; $('model-status').textContent=''; $('model-box').open=false; busy=thinking=ready=false; info=draft=null; confirm.close(); notice(); mode(false);
    for (const name of ['changes','history','summary','engine','repo-status','site-page']) $(name).replaceChildren();
    $('connect').removeAttribute('action'); $('repo-name').textContent='Website publishing';
    $('install').removeAttribute('href'); $('install').hidden=$('check').hidden=$('connect').hidden=true;
  }
  window.CEREVIK.website={selection,blocked,preview,load,clear,leave:()=>mode(false),thinking(on){
    thinking=on; lock(); if (on) notice('Preparing your preview…'); else if ($('site-result').textContent==='Preparing your preview…') notice();
  }};
  if (returning) document.addEventListener('cerevik:panel',()=>{ if (owner() && boss()) { window.CEREVIK.pages.open('agent'); load(); } },{once:true});
})();
