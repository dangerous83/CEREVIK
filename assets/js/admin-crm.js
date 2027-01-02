/* CRM UI: does not send data anywhere except the authenticated, same-origin CRM endpoint.
   Every data operation and permission is checked by the server. Safe text rendering only. */
(() => {
  'use strict';
  const root=document.querySelector('[data-crm]'), ops=document.querySelector('[data-ops]'); if(!root||!ops)return;
  const $=(s,c=root)=>c.querySelector(s), el=(tag,attrs={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='text')n.textContent=v;else if(k==='class')n.className=v;else if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?'':v)}n.append(...kids.flat().filter(v=>v!==null&&v!==undefined&&v!==false));return n};
  const button=(text,onclick,main=false,disabled=false)=>el('button',{type:'button',class:'ops-button'+(main?' ops-button--main':''),onclick,disabled},text);
  const STAGES=['New','Contacted','Quotation','Negotiation','Won','Lost'], TABS=[['overview','Overview'],['inbox','Shared inbox'],['leads','Leads'],['contacts','Contacts & companies'],['deals','Deal pipeline'],['quotes','Quotations'],['tasks','Follow-ups'],['reports','Reports'],['access','Access']];
  const label=k=>k==='PH'?'Philippines':'UAE', line=k=>el('span',{class:'crm__line','data-line':k},label(k));
  const time=ts=>ts?new Date(ts).toLocaleString('en',{dateStyle:'short',timeStyle:'short'}):'—';
  const day=ts=>{if(!ts)return '';let d=new Date(ts);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
  const money=l=>l.amount==null?'Not set':new Intl.NumberFormat('en',{style:'currency',currency:l.line==='PH'?'PHP':'AED'}).format(l.amount/100);
  const options=(values,value)=>values.map(([k,t])=>el('option',{value:k,selected:k===value},t));
  const select=(name,values,value,disabled)=>el('select',{name,disabled},options(values,value));
  const input=(name,value,props={})=>el('input',{name,value,...props});
  const field=(name,node)=>el('label',{},name,node);
  const heading=(title,...kids)=>el('div',{class:'crm__panehead'},el('h3',{},title),...kids);
  const note=(text)=>el('p',{class:'crm__notice'},text);
  const metaInbox=()=>el('div',{class:'crm__card crm__block crm__meta-inbox'},el('div',{},el('h3',{},'Philippines WhatsApp inbox'),el('p',{class:'crm__muted'},'Read and reply in Meta Business Suite. '+(state.lines.PH?'CRM API configuration is shown separately.':'Add leads manually here; messages do not sync into the CRM.'))),el('a',{class:'ops-button',href:'https://business.facebook.com/latest/inbox?business_id=1184654724068719',target:'_blank',rel:'noopener noreferrer',referrerpolicy:'no-referrer','aria-label':'Open WhatsApp Inbox (opens in a new tab)'},'Open WhatsApp Inbox ↗'));
  let state=null, detail=null, selected='', tab='inbox', filter='All', search='', running=false, locked=false, lastNew=null, lastRead=0, requestGeneration=0, activePoll=0, errorText='', creating=false;
  const isOpen=()=>ops.dataset.state==='open';
  const onPage=()=>window.CEREVIK?.pages?.at()==='crm'&&isOpen();
  const badge=document.querySelector('[data-crm-badge]');
  const setBadge=n=>{if(!badge)return;badge.textContent=n>99?'99+':String(n||0);badge.hidden=!n;};
  const active=()=>state?.leads?.find(l=>l.id===selected);
  const say=(text,bad=false)=>{errorText=text||'';const r=$('[data-crm-status]');if(r){r.textContent=errorText;r.className=bad?'crm__error':'crm__small'}};
  async function api(body,query='') {
    const r=await fetch('/api/admin/crm'+query,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'}:{cache:'no-store'});
    const data=await r.json().catch(()=>({error:'CRM temporarily unavailable.'}));
    if(r.status===401||r.status===403){state=null;detail=null;locked=true;setBadge(0);if(onPage())root.replaceChildren(note(data.error||'CRM access is unavailable.'))}
    if(!r.ok)throw Error(data.error||'CRM temporarily unavailable.');return data;
  }
  function metrics(){
    const ls=state.leads, items=[['Open leads',ls.filter(l=>!['Won','Lost'].includes(l.stage)).length,'Both business lines'],['Unassigned',ls.filter(l=>!l.owner).length,'Ready to claim'],['In quotation',ls.filter(l=>l.stage==='Quotation').length,'Sales pipeline'],['Won deals',ls.filter(l=>l.stage==='Won').length,'Recorded wins']];
    return el('div',{class:'crm__metrics'},items.map(([k,v,s])=>el('div',{},el('small',{class:'crm__small'},k),el('strong',{},String(v)),el('small',{class:'crm__small'},s))));
  }
  function filtered(){return (state?.leads||[]).filter(l=>(filter==='All'||l.line===filter)&&[l.name,l.company,l.service,l.phone,l.source].join(' ').toLowerCase().includes(search.toLowerCase()))}
  function choose(id){selected=id;detail=null;render();loadDetail(id);}
  async function loadDetail(id){
    if(!id)return;const token=++requestGeneration;
    try{const data=await api(null,'?lead='+encodeURIComponent(id));if(token!==requestGeneration||selected!==id||!onPage())return;detail=data;render();}
    catch(e){if(token===requestGeneration)say(e.message,true);}
  }
  function list(){
    const items=filtered();
    return el('div',{class:'crm__leads'},...items.map(l=>el('button',{type:'button',class:'crm__lead','aria-current':String(l.id===selected),onclick:()=>choose(l.id)},el('span',{class:'crm__avatar'},(l.name||'WA').slice(0,2).toUpperCase()),el('span',{},el('b',{},l.company||l.name||'New contact'),line(l.line),el('small',{class:'crm__small'},l.service||l.source),el('small',{class:'crm__small'},l.owner||'Unassigned'),el('small',{class:'crm__small'},l.stage+' · '+time(l.last_message||l.updated))))),!items.length?el('p',{class:'crm__block crm__muted'},'No conversations yet. New approved WhatsApp enquiries will appear here.'):null)
  }
  function filters(){return el('div',{class:'crm__filters'},['All','UAE','PH'].map(k=>el('button',{type:'button','aria-pressed':String(filter===k),onclick:()=>{filter=k;const l=filtered()[0];selected=l?.id||'';detail=null;render();loadDetail(selected)}},k==='All'?'All conversations':label(k))))}
  function renderInbox(){
    const l=detail?.lead?.id===selected?detail.lead:active();
    const summary=el('div',{class:'crm__pane'},heading('Conversations',el('span',{class:'crm__line'},String(filtered().length))),el('div',{class:'crm__block'},input('search',search,{placeholder:'Search contacts or companies','aria-label':'Search conversations',oninput:e=>{search=e.target.value;const old=$('.crm__leads');if(old)old.replaceWith(list())}})),list());
    if(!l)return el('div',{},filters(),el('div',{class:'crm__card crm__inbox'},summary,el('div',{class:'crm__pane crm__block'},note('Select a conversation or create a lead.')),el('div',{class:'crm__pane crm__block'},note('Lead details appear here.'))));
    const canEdit=state.owner||l.owner===state.member, open=l.last_inbound>0&&(Date.now()-l.last_inbound<86400000)&&!l.blocked&&Boolean(state.lines[l.line])&&l.owner!==''&&canEdit;
    const messages=el('div',{class:'crm__messages','aria-live':'polite'},...((detail?.messages||[]).map(m=>el('div',{class:'crm__bubble','data-direction':m.direction},m.text,el('small',{},[m.actor,time(m.ts),m.state].filter(Boolean).join(' · ')),state.owner&&['unknown','pending'].includes(m.state)?button('I checked WhatsApp',()=>{if(confirm('Confirm you checked the official WhatsApp conversation for this reply. It will remain marked unconfirmed. No reply is retried automatically.'))change({action:'reconcile',id:l.id,message:m.id,checked:true})}):null))),!detail?note('Opening conversation…'):!detail.messages.length?note('No messages yet.'):null);
    const composer=el('form',{onsubmit:async e=>{e.preventDefault();const val=new FormData(e.target).get('text')?.trim();if(!val)return;await change({action:'reply',id:l.id,text:val,requestId:crypto.randomUUID()})}},input('text','',{maxlength:1500,placeholder:open?'Reply as CEREVIK':'Claim the lead and confirm the reply window',disabled:!open,required:true,'aria-label':'WhatsApp reply'}),el('button',{class:'ops-button ops-button--main',disabled:!open},'Send'));
    const chat=el('div',{class:'crm__pane crm__chat'},heading(l.name||'New contact',line(l.line)),el('div',{class:'crm__block crm__small'},[l.source,l.phone?'+'+l.phone:''].filter(Boolean).join(' · ')),messages,el('div',{class:'crm__compose'},composer,el('small',{class:'crm__small'},open?'Customer-initiated reply only · 24-hour window.':!state.lines[l.line]?'Business line not connected.':l.blocked?'Customer opted out.':'Only the assigned seller or CEO can reply inside the customer service window.')));
    const assign=state.owner?el('div',{},field('Assign salesperson',select('assignee',[['','Unassigned'],[state.member,'CEO'],...state.grants.map(n=>[n,n])],l.owner,false)),button('Save assignment',()=>change({action:'assign',id:l.id,member:$('[name=assignee]').value})),null):el('p',{class:'crm__muted'},'Assigned: '+(l.owner||'Unassigned'));
    const form=el('form',{onsubmit:e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));const amount=v.amount===''?'':Math.round(Number(v.amount)*100);change({action:'update',id:l.id,name:v.name,company:v.company,service:v.service,stage:v.stage,amount,next_at:v.next_at?new Date(v.next_at).getTime():0,next_note:v.next_note})}},
      field('Contact',input('name',l.name||'WhatsApp contact',{maxlength:120,required:true,disabled:!canEdit})),field('Company',input('company',l.company,{maxlength:160,disabled:!canEdit})),field('Service',input('service',l.service,{maxlength:160,disabled:!canEdit})),field('Stage',select('stage',STAGES.map(s=>[s,s]),l.stage,!canEdit)),field('Deal value ('+(l.line==='PH'?'PHP':'AED')+')',input('amount',l.amount==null?'':String(l.amount/100),{type:'number',min:0,step:'.01',disabled:!canEdit})),field('Follow-up date & time',input('next_at',day(l.next_at),{type:'datetime-local',disabled:!canEdit})),field('Next action',input('next_note',l.next_note,{maxlength:300,disabled:!canEdit})),el('button',{class:'ops-button ops-button--main',disabled:!canEdit},'Save details'));
    const internal=el('form',{onsubmit:e=>{e.preventDefault();change({action:'note',id:l.id,text:new FormData(e.target).get('note')})}},field('Internal note',input('note','',{maxlength:1500,disabled:!canEdit,required:true})),el('button',{class:'ops-button',disabled:!canEdit},'Add note'));
    const details=el('div',{class:'crm__pane crm__details'},heading('Lead details'),assign,button(l.owner?'Lead assigned':'Claim lead',()=>change({action:'claim',id:l.id}),true,Boolean(l.owner)),form,internal,state.owner&&state.shared&&l.line==='PH'&&l.phone?button('This is private, remove it',()=>{if(confirm('Remove this chat from the CRM for good? Nothing from this person is kept again. Your WhatsApp stays as it is.')){selected='';change({action:'private',id:l.id})}}):null);
    return el('div',{},filters(),el('div',{class:'crm__card crm__inbox'},summary,chat,details));
  }
  function board(){return el('div',{class:'crm__board'},...STAGES.map(s=>el('section',{},el('h3',{},s+' · '+state.leads.filter(l=>l.stage===s).length),...state.leads.filter(l=>l.stage===s).map(l=>el('article',{class:'crm__deal'},el('b',{},l.company||l.name),el('p',{class:'crm__small'},l.service||'Service not set'),line(l.line),el('p',{class:'crm__small'},money(l)+' · '+(l.owner||'Unassigned')),button('Open lead',()=>{tab='inbox';filter='All';search='';choose(l.id)}))))))}
  function table(kind){
    const labels=kind==='tasks'?['Contact','Next action','Due','Owner']:kind==='quotes'?['Contact','Project','Value','Stage']:kind==='contacts'?['Contact','Company','Business line','Salesperson']:['Contact','Company','Source','Stage','Owner'];
    const items=kind==='quotes'?state.leads.filter(l=>['Quotation','Negotiation','Won'].includes(l.stage)):kind==='tasks'?state.leads.filter(l=>l.next_note||l.next_at).sort((a,b)=>(a.next_at||Infinity)-(b.next_at||Infinity)):state.leads;
    const table=el('table',{},el('thead',{},el('tr',{},labels.map(k=>el('th',{scope:'col'},k)))),el('tbody',{},items.map(l=>{const values=kind==='tasks'?[l.next_note,time(l.next_at),l.owner||'Unassigned']:kind==='quotes'?[l.service,money(l),l.stage]:kind==='contacts'?[l.company,label(l.line),l.owner||'Unassigned']:[l.company,l.source,l.stage,l.owner||'Unassigned'];return el('tr',{},el('td',{},button(l.name||l.company||'Contact',()=>{tab='inbox';filter='All';search='';choose(l.id)})),...values.map(v=>el('td',{},v||'—')))})));
    return el('div',{class:'crm__card crm__table'},table,!items.length?el('p',{class:'crm__block crm__muted'},'No records yet.'):null,kind==='quotes'?el('p',{class:'crm__block crm__muted'},'Track quoted deals here; branded PDF quotation generation will be added separately.'):null)
  }
  function report(){
    const n=state.leads.length,max=Math.max(n,1),bar=(k,v)=>el('div',{class:'crm__chart'},el('div',{},el('span',{},k),el('b',{},String(v))),el('progress',{max,value:v,'aria-label':k+' '+v}));
    const owners=[...new Set(state.leads.map(l=>l.owner||'Unassigned'))];
    return el('div',{class:'crm__card crm__block'},el('h3',{},'Deal stages'),STAGES.map(s=>bar(s,state.leads.filter(l=>l.stage===s).length)),el('h3',{},'Business lines'),['UAE','PH'].map(k=>bar(label(k),state.leads.filter(l=>l.line===k).length)),el('h3',{},'Sales assignment'),owners.map(o=>bar(o,state.leads.filter(l=>(l.owner||'Unassigned')===o).length)),el('p',{class:'crm__muted'},'Deal value is an estimate, not a payment or recognized revenue.'));
  }
  function access(){return el('div',{class:'crm__card crm__block'},el('h3',{},'Sales CRM access'),note('Only members explicitly enabled here can open client records. Existing admin rights are not changed.'),el('div',{class:'crm__access'},state.members.map(m=>el('label',{},m,input('grant',m,{type:'checkbox',checked:state.grants.includes(m),onchange:e=>change({action:'grant',member:m,on:e.target.checked})})))),el('h3',{},'WhatsApp integration'),el('p',{},'UAE: '+(state.lines.UAE?'Configured (delivery not yet verified)':'Not connected')),el('p',{},'Philippines: '+(state.shared?'Connected through Kapso, your number stays in the WhatsApp Business app':state.lines.PH?'Configured (delivery not yet verified)':'Not connected')),state.shared?note('Only people who are new to you become leads. Your contacts, older chats, people you wrote to first and hidden numbers are never stored. What you answer on your phone shows under the lead. Switch it off in Settings, WhatsApp agent.'):null,note('Setup is CEO-only and requires official Meta onboarding for dedicated business messages. No keys are displayed. Default CRM reply safety cap: '+state.replyCap+' attempts per line per month; other services may still generate costs.'));
  }
  function createForm(){return el('div',{class:'crm__card crm__block'},el('h3',{},'New lead'),el('form',{class:'crm__form',onsubmit:async e=>{e.preventDefault();const form=Object.fromEntries(new FormData(e.target));creating=false;await change({action:'create',...form})}},field('Contact',input('name','',{required:true,maxlength:120})),field('Company',input('company','',{required:true,maxlength:160})),field('Business line',select('line',[['UAE','UAE'],['PH','Philippines']],'UAE',false)),field('Service',input('service','',{maxlength:160})),el('div',{class:'crm__actions'},button('Cancel',()=>{creating=false;render()}),el('button',{class:'ops-button ops-button--main'},'Create lead'))))}
  function render(){
    if(!state||!onPage())return;
    const content=creating?createForm():tab==='inbox'?renderInbox():tab==='deals'?board():['overview','reports'].includes(tab)?report():tab==='access'?access():table(tab);
    root.replaceChildren(...[el('div',{class:'crm__head'},el('div',{},el('span',{class:'crm__eyebrow'},'CEREVIK CRM / Sales'),el('h2',{},'Sales workspace'),el('p',{class:'crm__muted'},'Two business lines. One team.')),el('div',{class:'crm__toolbar'},button('Refresh',()=>load(true)),button('+ New lead',()=>{creating=true;render()},true))),state.shared?null:metaInbox(),el('div',{class:'crm__filters'},...['UAE','PH'].map(k=>el('span',{class:'crm__line','data-line':k},label(k)+' CRM API: '+(state.lines[k]?'Configured':'Not connected')))),metrics(),el('div',{class:'crm__tabs',role:'group','aria-label':'CRM views'},TABS.filter(([k])=>k!=='access'||state.owner).map(([k,t])=>el('button',{type:'button','aria-pressed':String(tab===k),onclick:()=>{tab=k;creating=false;render();if(k==='inbox'&&selected)loadDetail(selected)}},t))),el('p',{'data-crm-status':'',role:'status',class:'crm__small'},errorText),content].filter(Boolean));
    const messages=$('.crm__messages');if(messages)messages.scrollTop=messages.scrollHeight;
  }
  async function load(refresh=false){
    if(!onPage()||running)return;running=true;
    try{const old=selected;state=await api();locked=false;if(!state.owner&&tab==='access')tab='inbox';if(!state.leads.some(l=>l.id===old))selected=filtered()[0]?.id||'';if(old!==selected)detail=null;render();if(tab==='inbox'&&selected)await loadDetail(selected);if(refresh)say('Updated.');const through=state.now||Date.now();await api({action:'seen',through});lastRead=through;setBadge(0);}
    catch(e){if(!locked)root.replaceChildren(note(e.message));}finally{running=false;}
  }
  async function change(body){
    if(running)return;running=true;const old=selected;
    try{const res=await api(body);if(res.id){selected=res.id;tab='inbox';filter='All';search='';detail=null;}errorText='Saved.';}
    catch(e){errorText=e.message;}
    finally{running=false;const msg=errorText;await load();say(msg,msg!=='Saved.');if(old!==selected&&selected)loadDetail(selected);}
  }
  const showAlert=()=>{if(document.querySelector('.crm__toast'))return;const n=el('div',{class:'crm__toast',role:'status'},'New WhatsApp enquiry · CEREVIK CRM ',button('Open inbox',()=>{window.CEREVIK?.pages?.open('crm');n.remove()},true),button('Dismiss',()=>n.remove()));document.body.append(n);setTimeout(()=>n.remove(),15000)};
  async function poll(){
    if(!isOpen()||activePoll)return; activePoll=1;
    try{const summary=await api(null,'?summary=1');locked=false;const n=summary.new||0;setBadge(n);if(n>0&&(lastNew===null||n>lastNew))showAlert();lastNew=n;
      // Do not overwrite a draft or an unfinished input. New data is refreshed with the explicit Refresh button.
      if(onPage()&&n>0&&!root.contains(document.activeElement)&&!creating)await load();
    }catch{ /* closed permission or connection; no client information is displayed */ }finally{activePoll=0;}
  }
  document.addEventListener('cerevik:page',e=>{if(e.detail.page==='crm')load();else {detail=null;state=null;root.replaceChildren(note('Open CRM to load sales records.'))}});
  document.addEventListener('cerevik:panel',()=>{poll();if(onPage())load()});
  new MutationObserver(()=>{if(!isOpen()){state=null;detail=null;selected='';requestGeneration++;lastNew=null;setBadge(0);root.replaceChildren(note('Open CRM to load sales records.'));document.querySelector('.crm__toast')?.remove()}}).observe(ops,{attributes:true,attributeFilter:['data-state']});
  setInterval(poll,15000);
})();
