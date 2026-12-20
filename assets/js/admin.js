(() => {
  'use strict';
  const login = document.querySelector('[data-admin-login]'), dashboard = document.querySelector('[data-admin-dashboard]');
  const form = document.querySelector('[data-admin-form]'), message = document.querySelector('[data-admin-message]');
  const error = document.querySelector('[data-admin-error]'), days = document.querySelector('#admin-days');
  const count = n => new Intl.NumberFormat().format(Number(n || 0));
  const labels = { lead_click: 'Lead-form click', form_start: 'Form started', form_step: 'Form step', form_submit: 'Enquiry request sent', form_error: 'Enquiry error', newsletter_submit: 'Newsletter request', newsletter_error: 'Newsletter error', design_select: 'White Label choice', contact_click: 'Contact link click' };
  const node = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
  async function api(path, payload) {
    const response = await fetch(`api/admin/${path}`, { method: payload === undefined ? 'GET' : 'POST', credentials: 'same-origin', cache: 'no-store', headers: payload === undefined ? {} : { 'Content-Type': 'application/json' }, ...(payload === undefined ? {} : { body: JSON.stringify(payload) }) });
    let body; try { body = await response.json(); } catch { throw new Error('Admin service is unavailable on this host. Use cerevik.com and try again.'); }
    if (!response.ok) { const e = new Error(body.error || 'The request failed.'); e.status = response.status; throw e; } return body;
  }
  function showLogin() { login.hidden = false; dashboard.hidden = true; document.querySelector('#admin-password').value = ''; }
  function list(key, rows) {
    const container = document.querySelector(`[data-admin-list="${key}"]`); container.replaceChildren();
    if (!rows.length) { container.append(node('p', 'No activity recorded in this period.', 'admin-empty')); return; }
    const regions = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
    rows.forEach(row => { const line = node('div', undefined, 'admin-list-row'); const label = key === 'countries' && /^[A-Z]{2}$/.test(row.label) && regions ? regions.of(row.label) : row.label; line.append(node('span', label), node('strong', count(row.count))); container.append(line); });
  }
  function chart(data) {
    const container = document.querySelector('[data-admin-chart]'); container.replaceChildren();
    const points = Array.from({ length: data.days }, (_,i) => { const date = new Date(data.since + i * 86400000).toISOString().slice(0,10); return { date, visits: Number(data.daily.find(r => r.date === date)?.visits || 0) }; });
    if (!points.some(p => p.visits)) { container.append(node('p', 'No visits recorded yet. Activity will appear here after visitors browse the site.', 'admin-empty')); return; }
    const maximum = Math.max(1, ...points.map(p => p.visits));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 1000 220'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `${data.days}-day visits chart. Peak: ${maximum} visits in one day.`);
    const line = document.createElementNS(svg.namespaceURI, 'polyline'); line.setAttribute('points', points.map((p,i) => `${10+i*980/(points.length-1)},${200-p.visits*180/maximum}`).join(' ')); line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','3');line.setAttribute('stroke-linejoin','round');svg.append(line);container.append(svg);
    const ticks=node('div',undefined,'admin-chart-labels');ticks.append(node('span',points[0].date),node('span',`Peak: ${count(maximum)} visits / day`),node('span',points.at(-1).date));container.append(ticks);
  }
  let inboxView='inbox';
  const deliveryLabels={queued:'Email queued',sending:'Sending email',deferred:'Email not sent',accepted:'Email service accepted', 'activation-required':'Email activation required'};
  function renderInbox(inbox){
    const el=document.querySelector('[data-admin-enquiries]');el.replaceChildren();
    if(!inbox.enquiries.length)el.append(node('p',inboxView==='trash'?'Trash is empty.':'No enquiries saved yet.','admin-empty'));
    for(const item of inbox.enquiries){
      const entry=node('details',undefined,'admin-enquiry'),p=item.payload;
      entry.append(node('summary',`${p.name||'Newsletter'} · ${p.email} · ${deliveryLabels[item.delivery]||item.delivery} · ${new Date(item.created).toLocaleString()}`));
      for(const [key,value] of Object.entries(p))if(value)entry.append(node('p',`${key}: ${value}`));
      if(item.delivery_detail)entry.append(node('p',`Email status: ${item.delivery_detail}`));
      if(item.attempts)entry.append(node('p',`Delivery attempts: ${item.attempts}`));
      const actions=node('div',undefined,'admin-inbox-controls');
      function action(label,name){const button=node('button',label,'admin-control');button.type='button';button.addEventListener('click',async()=>{button.disabled=true;try{await api('enquiry',{id:item.id,action:name});await load();document.querySelector('[data-inbox-status]').textContent=name==='retry'?'Email retry requested. Refresh shortly to see the result.':name==='trash'?'Moved to Trash. You can restore it.':'Enquiry restored.';}catch(e){error.textContent=e.message;error.hidden=false;button.disabled=false;}});actions.append(button);}
      if(inboxView==='trash')action('Restore','restore');else{action('Move to Trash','trash');if(!['accepted','sending'].includes(item.delivery))action('Retry email','retry');}
      entry.append(actions);el.append(entry);
    }
    document.querySelectorAll('[data-inbox-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.inboxView===inboxView)));
  }
  document.querySelectorAll('[data-inbox-view]').forEach(button=>button.addEventListener('click',()=>{inboxView=button.dataset.inboxView;load().catch(()=>{});}));
  async function load() {
    error.hidden = true; document.querySelector('[data-admin-refresh]').disabled = true;
    try {
      const [data,inbox] = await Promise.all([api(`summary?days=${days.value}`),api(`enquiries?view=${inboxView}`)]);
      renderInbox(inbox);
      login.hidden = true; dashboard.hidden = false;
      document.querySelectorAll('[data-metric]').forEach(el => { el.textContent = count(data.totals[el.dataset.metric]); });
      document.querySelector('[data-admin-updated]').textContent = `Updated ${new Date(data.updatedAt).toLocaleString()} · Last ${data.days} days`;
      for (const key of ['pages','sources','countries','devices']) list(key,data[key]);
      chart(data);
      const tbody = document.querySelector('[data-admin-actions]'); tbody.replaceChildren();
      if (!data.actions.length) { const row=node('tr'),cell=node('td','No clicks or form activity recorded in this period.');cell.colSpan=4;row.append(cell);tbody.append(row); }
      data.actions.forEach(action => { const row=node('tr');[labels[action.event]||action.event,action.path,action.target||'—',count(action.count)].forEach(text=>row.append(node('td',text)));tbody.append(row); });
      document.querySelector('[data-admin-coverage]').textContent = `Tracking began ${data.installedAt || 'with this installation'} UTC. Earlier visits are not available. Submission counts indicate saved enquiries. Email delivery status is shown in the private inbox.`;
    } catch(e) { if(e.status===401){showLogin();message.textContent='Your session expired. Please sign in again.';}else{error.textContent=e.message;error.hidden=false;throw e;} }
    finally { document.querySelector('[data-admin-refresh]').disabled = false; }
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();const button=form.querySelector('button');button.disabled=true;message.textContent='Signing in…';
    try { await api('login',{password:form.elements.password.value});form.elements.password.value='';await load();message.textContent=''; }
    catch(e){message.textContent=e.message;}finally{button.disabled=false;}
  });
  document.querySelector('[data-admin-refresh]').addEventListener('click',()=>load().catch(()=>{}));
  days.addEventListener('change',()=>load().catch(()=>{}));
  document.querySelector('[data-admin-logout]').addEventListener('click',async()=>{try{await api('logout',{});showLogin();message.textContent='Signed out.';}catch(e){error.textContent=e.message;error.hidden=false;}});
  api('session').then(data=>{if(data.authenticated)return load();}).catch(e=>{message.textContent=e.message;});
})();
