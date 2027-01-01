(() => {
  'use strict';
  const ops=document.querySelector('[data-ops]'), host=ops?.querySelector('[data-reach]'), router=window.CEREVIK?.pages;
  if(!host||!router)return;
  const active=()=>ops.dataset.state==='open'&&router.may('reach')&&router.at()==='reach';
  const $=s=>host.querySelector(s), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const api='/api/admin/reach', asset=(f,ext)=>api+'?id='+f.id+'&asset='+ext;
  const audiences=['CEOs','Investors','Founders','Real estate developers','Brand directors'];
  const names={linkedin:'LinkedIn',youtube:'YouTube',instagram:'Instagram',facebook:'Facebook',tiktok:'TikTok',threads:'Threads',bluesky:'Bluesky',twitter:'X',other:'Other / direct'};
  const button=(action,title,primary=false)=>`<button type="button" data-v="${action}" class="${primary?'vr-main':''}">${title}</button>`;
  const option=(value,label,current)=>`<option value="${esc(value)}"${current===value?' selected':''}>${esc(label)}</option>`;
  let db, film, pending, epoch=0, busy=false, dirty=false, ref, client='', uploadURL;
  const note=(msg,error=false)=>{
    const box=$('[role=status]');
    if(!box)return;
    box.textContent=msg;box.classList.toggle('vr-error',error);
    if(msg&&box.getBoundingClientRect().top<0)box.scrollIntoView({block:'nearest'});
  };
  async function request(body,suffix='') {
    const v=epoch;
    const response=await fetch(api+suffix,body?{method:'POST',headers:{'X-Cerevik-Reach':'1','Content-Type':suffix?'video/mp4':'application/json'},
      body:suffix?body:JSON.stringify(body)}:{cache:'no-store'});
    const data=await response.json().catch(()=>({}));
    if(v!==epoch||!active())throw Error('Session changed.');
    if(response.status===401||response.status===403){reset();host.textContent='Sign in again with your CEO account.';throw Error('Sign in again.');}
    if(!response.ok||data.error)throw Error(data.error==='STORAGE'?'Storage unavailable. Refresh to check your changes.':data.error||'Could not finish. Refresh to check the result.');
    return data;
  }
  const act=(action,more={})=>request({id:film.id,rev:film.rev,action,...more});
  function reset() {
    epoch++;host.removeAttribute('aria-busy');busy=dirty=false;db=film=pending=null;client='';host.replaceChildren();
    if(uploadURL)URL.revokeObjectURL(uploadURL);
    uploadURL='';
  }
  function enter() {
    if(!active()){reset();return;}
    if(db||pending)return;
    host.textContent='Opening video workspace…';
    const v=epoch;
    pending=request().then(data=>{db=data;dashboard();}).catch(e=>{
      if(v===epoch){host.innerHTML=esc(e.message)+' '+button('refresh','Retry');pending=null;}
    });
  }
  const head=()=>`<div class="vr-bar"><span class="vr-label">${db.preview?'Local / preview only':'CEO workspace'} &nbsp; / &nbsp; Video campaigns</span>
    <div>${film?button('back','← All films'):button('refresh','Refresh')}</div></div><div role="status" aria-live="polite"></div>`;
  const metrics=rows=>['start','finish','contact'].map(k=>rows.filter(r=>r.kind===k).reduce((n,r)=>n+r.n,0));
  function dashboard() {
    film=null;dirty=false;
    const list=db.films.filter(f=>!client||f.draft.client===client);
    const totals=metrics(db.stats.filter(s=>list.some(f=>f.id===s.film)));
    const clients=[...new Set(db.films.map(f=>f.draft.client).filter(Boolean))];
    host.innerHTML=head()+`<section class="vr-hero"><div><span class="vr-label">01 &nbsp; / &nbsp; New campaign</span>
      <h2>Put your film in front<br>of decision makers.</h2>
      <p>Prepare a search page and social posts from one video. Only you can approve publication.</p>
      ${db.storage?button('choose','＋ Add a video',true):'<p>Connect video storage to start.</p>'}
      <small>MP4 · up to 95 MB · private until approved</small></div>
      <div class="vr-poster" aria-hidden="true"></div></section>
      <div class="vr-stats">${[list.filter(f=>f.live).length,...totals].map((v,i)=>`<div><small>${['Live pages','Video starts','Completions','Contact clicks'][i]}</small><strong>${v.toLocaleString()}</strong></div>`).join('')}</div>
      <div class="vr-bar"><h3>Campaign library</h3><select aria-label="Filter by client" data-client>${option('','All clients',client)+clients.map(c=>option(c,c,client)).join('')}</select></div>
      <div class="vr-list">${list.map(f=>`<button type="button" data-film="${f.id}">
      ${f.cover!==null?`<img src="${asset(f,'jpg')}" alt="" loading="lazy">`:'<span>▷</span>'}
      <span><b>${esc(f.draft.title||'Untitled film')}</b><small>${esc([f.draft.client,f.draft.audience,f.draft.market].filter(Boolean).join(' · '))}</small></span>
      <em>${f.live?(JSON.stringify(f.live)===JSON.stringify(f.draft)?'Live':'Live + draft'):'Private'}</em></button>`).join('')||'<p>Upload your first film to choose a cover and write a pitch for CEOs or investors.</p>'}</div>
      <p>Website events count consenting visitors only. Social platform views and paid ads are separate.</p>
      <input type="file" accept="video/mp4,.mp4" hidden data-file><div data-new></div>`;
  }
  function field(label,name,value,placeholder='',max=120,rows=0,ar=false){
    const attr=`name="${name}" maxlength="${max}" placeholder="${esc(placeholder)}" dir="${ar?'rtl':'auto'}"`;
    return `<label>${label}${rows?`<textarea rows="${rows}" ${attr}>${esc(value)}</textarea>`:`<input ${attr} value="${esc(value)}">`}</label>`;
  }
  function translation(d={},ar=false){
    const prefix=ar?'ar_':'';
    return field(ar?'العنوان':'Video title',prefix+'title',d.title,'',120,0,ar)+
      field(ar?'الوصف':'Description',prefix+'description',d.description,ar?'':'What does the viewer see, and why does it matter?',1500,3,ar)+
      field(ar?'النص':'Transcript · optional',prefix+'transcript',d.transcript,'',10000,3,ar);
  }
  function editor(f) {
    film=f;dirty=false;ref=crypto.randomUUID();
    const d=f.draft, page='/watch/'+f.slug, rows=db.stats.filter(s=>s.film===f.id);
    const destinations=db.channels.map(c=>({...c,key:c.planner+':'+c.id}));
    const network=destinations.find(c=>c.service==='linkedin')||destinations[0];
    host.innerHTML=head()+`<div class="vr-work"><div>
      <section><video controls playsinline preload="metadata" src="${asset(f,'mp4')}" ${f.cover!==null?`poster="${asset(f,'jpg')}"`:''}></video>
      <div class="vr-bar"><span class="vr-label">${f.live?'Live page':'Private draft'} · ${f.seconds}s</span><small>${(f.size/1048576).toFixed(1)} MB</small></div>
      ${f.cover===null?`<p>Pause at the frame you want as your permanent cover.</p>${button('cover','Use current frame',true)}`:
        `<div class="vr-result"><img src="${asset(f,'jpg')}" alt="Selected cover"><div><small>www.cerevik.com${page}</small><b data-title></b><p data-desc></p></div></div>`}
      ${f.live?`<div class="vr-actions"><a target="_blank" rel="noopener" href="${page}">Watch ↗</a>${f.live.ar?`<a target="_blank" rel="noopener" href="/ar${page}">العربية ↗</a>`:''}<a href="/video-sitemap.xml" target="_blank" rel="noopener">Video sitemap ↗</a></div>`:''}
      </section>
      <section><h3>Website activity</h3><p>Consenting visitors · all time</p>
      <table><thead><tr><th>Source</th><th>Plays</th><th>Ends</th><th>Clicks</th></tr></thead><tbody>
      ${[...new Set(rows.map(s=>s.source))].map(src=>`<tr><td>${esc(names[src])}</td>${metrics(rows.filter(s=>s.source===src)).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="4">No activity yet</td></tr>'}</tbody></table></section>
      <div class="vr-actions">${f.live?button('unpublish','Take page offline'):button('discard','Delete private film')}</div></div>
      <div><section><span class="vr-label">01 &nbsp; / &nbsp; Search &amp; audience</span><h3>Watch page</h3>
      <form data-details><div class="vr-fields">${field('Client · internal','client',d.client,'CEREVIK',80)}
      <label>Write for<select name="audience">${audiences.map(x=>option(x,x,d.audience)).join('')}</select></label></div>
      ${field('Target market · internal','market',d.market,'Dubai, UAE',80)}
      ${translation(d)}<details ${d.ar?'open':''}><summary>Arabic page · العربية</summary>${translation(d.ar||{},true)}</details>
      <label class="vr-check"><input type="checkbox" name="ai" ${d.ai?'checked':''}> Includes AI-generated content</label>
      <div class="vr-actions">${button('save','Save draft')}${f.cover!==null?button('publish',f.live?'Publish changes':'Publish page',true):''}</div>
      <p>${f.live?'Draft edits stay private until you publish again.':'Publication makes the video and cover publicly accessible, including to search engines.'}</p></form></section>
      <section><span class="vr-label">02 &nbsp; / &nbsp; Organic distribution</span><h3>Social post</h3>
      ${f.live?`<p>Uses the last published version. Choose one destination per approval. Account 1 copies are shared with Social media editors. Account 2 stays CEO-only.</p>
      <label>Destination<select data-channel>${destinations.map(c=>option(c.key,names[c.service]+' · '+c.name+' · Account '+c.planner,network?.key)).join('')}
      ${!db.channels.length?option('','LinkedIn · prepare draft',''):''}${option('youtube','YouTube · manual upload','')}</select></label>
      ${f.live.ar?'<label>Language<select data-lang><option value="en">English</option><option value="ar">العربية</option></select></label>':''}
      <label>Caption<textarea dir="auto" data-caption rows="7" maxlength="4000"></textarea></label>
      <p data-link></p>
      <div class="vr-actions">${db.ai?button('suggest','Suggest with AI'):''}${button('copy','Copy post')}</div>
      <div data-plan></div>`:'<p>Publish the watch page first so every post links back to your film.</p>'}</section>
      </div></div>`;
    $('form').onsubmit=e=>e.preventDefault();
    preview();
    if(f.live)prepare();
  }
  function preview() {
    if(!$('[data-title]'))return;
    $('[data-title]').textContent=$('[name=title]').value+' | CEREVIK';
    $('[data-desc]').textContent=$('[name=description]').value;
  }
  const channel=()=>db.channels.find(c=>c.planner+':'+c.id===$('[data-channel]').value);
  const service=()=>channel()?.service||($('[data-channel]').value==='youtube'?'youtube':'linkedin');
  const arabic=()=>$('[data-lang]')?.value==='ar';
  function prepare() {
    const d=film.live,s=service(),ar=arabic(), lang=ar?d.ar:d;
    const hooks=['What should your next customer remember about your business?','How do you explain the opportunity behind a business in one minute?',
      'Can your product pitch work without a slide deck?','How do you show buyers a place before they visit it?','What makes a brand recognizable in the first few seconds?'];
    const hooksAr=['ما الذي تريد أن يتذكره عميلك عن شركتك؟','كيف تعرض فرصة استثمارية في دقيقة؟','هل يمكنك شرح منتجك من دون عرض تقديمي؟','كيف تعرض العقار للمشتري قبل زيارته؟','ما الذي يميز علامتك التجارية في الثواني الأولى؟'];
    const i=Math.max(0,audiences.indexOf(d.audience));
    const hook=s==='youtube'?lang.title:(ar?hooksAr:hooks)[i];
    const cta=ar?'تواصل مع فريق CEREVIK لمناقشة فيلمك القادم.':`Planning a film${d.market?' for '+d.market:''}? Talk to CEREVIK.`;
    $('[data-caption]').value=[hook,lang.description.slice(0,800),cta,ar?'#إنتاج_فيديو #إعلانات #CEREVIK':'#VideoProduction #'+['BrandStrategy','InvestorRelations','Startups','RealEstate','Branding'][i]+' #CEREVIK'].join('\n\n');
    $('[data-link]').textContent=`https://www.cerevik.com${ar?'/ar':''}/watch/${film.slug}?utm_source=${s}&utm_medium=organic_social&utm_campaign=${film.slug}`;
    const yt=s==='youtube'&&channel();
    const planner=channel()?.planner===2?'social2':'social';
    const settings=yt?`<p>YouTube title · ${esc(lang.title.slice(0,100))}</p>
      <label>Format<select data-yt-type><option value="regularVideo">Video</option><option value="short">Short</option></select></label>
      <label>Visibility<select data-yt-privacy><option value="private">Private</option><option value="unlisted">Unlisted</option><option value="public">Public</option></select></label>
      <label>Made for children?<select data-yt-kids><option value="">Select audience</option><option value="no">No</option><option value="yes">Yes</option></select></label>`:'';
    $('[data-plan]').innerHTML=s==='youtube'&&!yt?`<p>Copy the title and description, download both files and upload in YouTube Studio.</p>
      <div class="vr-actions"><a download="${film.slug}.mp4" href="${asset(film,'mp4')}">Video ↓</a><a download="${film.slug}.jpg" href="${asset(film,'jpg')}">Cover ↓</a><a href="https://studio.youtube.com/" target="_blank" rel="noopener">Open Studio ↗</a></div>`:
      `${settings}${!channel()?'<p>Connect Buffer under <a href="#social">Social media</a> to schedule or post.</p>':'<label>Schedule in your local time · optional<input type="datetime-local" data-time></label>'}
      <div class="vr-actions">${button('draft','Save to planner')}${channel()?button('send','Review post',true):''}<a href="#${planner}/posts">Your posts ↗</a></div>`;
  }
  async function reload(id) {
    db=await request();
    const next=db.films.find(f=>f.id===id);
    if(next)editor(next);else dashboard();
  }
  function capture(video) {
    if(video.readyState<2)throw Error('Play the film and pause on a clear frame first.');
    video.pause();
    const canvas=document.createElement('canvas'), scale=Math.min(1,1280/Math.max(video.videoWidth,video.videoHeight));
    canvas.width=video.videoWidth*scale;canvas.height=video.videoHeight*scale;
    canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
    return {jpeg:canvas.toDataURL('image/jpeg',.86),at:Math.min(Math.floor(video.currentTime*1000),Math.ceil(video.duration)*1000-1)};
  }
  function choose(file) {
    if(uploadURL){URL.revokeObjectURL(uploadURL);uploadURL='';$('[data-new]').replaceChildren();}
    if(!file)return;
    if(file.size>95*1048576||!file.name.match(/\.mp4$/i))return note('Choose an MP4 up to 95 MB.',true);
    uploadURL=URL.createObjectURL(file);
    $('[data-new]').innerHTML=`<section><h3>Choose a cover</h3><p>Pause the video on your best frame. The title below also sets the permanent URL.</p>
      <video src="${uploadURL}" controls playsinline muted preload="auto"></video>
      ${field('Campaign title','initial',file.name.replace(/\.mp4$/i,'').replace(/[-_]/g,' ').slice(0,120))}
      ${button('upload','Use this frame &amp; save privately',true)}</section>`;
    const video=$('video');
    video.onerror=()=>note('This video could not play. Try exporting an H.264 MP4.',true);
    video.onloadedmetadata=()=>{video.currentTime=Math.min(.6,video.duration/3);};
    video.scrollIntoView({block:'center'});
  }
  async function run(fn) {
    if(busy)return;
    const v=epoch;
    busy=true;host.setAttribute('aria-busy','true');note('');
    try{await fn();}catch(e){if(v===epoch)note(e.message,true);}
    finally{if(v===epoch){busy=false;host.removeAttribute('aria-busy');}}
  }
  async function save() {
    const data=Object.fromEntries(new FormData($('form')));
    data.ai=!!data.ai;client='';data.ar={title:data.ar_title,description:data.ar_description,transcript:data.ar_transcript};
    film=(await act('save',data)).film;dirty=false;
  }
  async function perform(action) {
    if(action==='refresh'){reset();enter();return;}
    if(action==='back'){if(!dirty||confirm('Leave without saving changes?'))await reload();return;}
    if(action==='choose'){$('[data-file]').click();return;}
    if(action==='upload'){
      const file=$('[data-file]').files[0],video=$('video'),frame=capture(video);
      const params=new URLSearchParams({upload:1,size:file.size,ratio:video.videoWidth/video.videoHeight,seconds:video.duration,title:$('[name=initial]').value});
      note('Saving your private film…');
      film=(await request(file,'?'+params)).film;
      URL.revokeObjectURL(uploadURL);uploadURL='';
      try {film=(await act('cover',frame)).film;}finally{editor(film);}
      note('Saved privately. Add a description and review before publication.');
      return;
    }
    if(action==='cover'){
      const frame=capture($('video'));
      if(dirty)await save();
      editor((await act('cover',frame)).film);return;
    }
    if(action==='save'){await save();editor(film);note('Draft saved.');return;}
    if(action==='publish'){
      if(!confirm(db.preview?'Publish in the isolated preview only?':'Make this video, cover, title, description and transcript public on cerevik.com? Confirm you have permission to share them.'))return;
      await save();editor((await act('publish',{confirm:true})).film);
      note(db.preview?'Preview ready. No changes to cerevik.com.':'Watch page published. Search indexing can take time.');return;
    }
    if(['discard','unpublish'].includes(action)){
      if(!confirm(action==='discard'?'Permanently delete this private film and its activity?':'Remove this watch page and its media from public access? Existing social posts and scheduled posts must be managed separately.'))return;
      await act(action,{confirm:true});client='';await reload(film.id);return;
    }
    if(action==='copy'){
      await navigator.clipboard.writeText($('[data-caption]').value+'\n\n'+$('[data-link]').textContent);
      note('Caption and campaign link copied.');return;
    }
    if(action==='suggest'){
      const result=await act('suggest',{ar:arabic(),channel:service()});
      $('[data-caption]').value=result.caption;note('Suggestion ready. Review the caption before sharing.');return;
    }
    if(action==='draft'||action==='send'){
      if(action==='draft'&&!confirm('Copy this approved video and caption to the social planner as a draft?'))return;
      const when=$('[data-time]')?.value,due=when?new Date(when).getTime():0;
      const as=action==='draft'?'draft':when?'schedule':'now',caption=$('[data-caption]').value.trim();
      if(!caption)throw Error('Write a caption first.');
      if(as==='schedule'&&!(due>Date.now()+60000))throw Error('Choose a time more than one minute ahead.');
      const target=channel();
      const settings={planner:target?.planner,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone};
      let visibility='';
      if(target?.service==='youtube'){
        if(!$('[data-yt-kids]').value)throw Error('Choose whether the video is made for children.');
        settings.yt_kids=$('[data-yt-kids]').value==='yes';
        settings.yt_type=$('[data-yt-type]').value;
        settings.yt_privacy=$('[data-yt-privacy]').value;
        visibility=' · '+settings.yt_privacy;
      }
      if(as!=='draft'&&(!target||!confirm(`${as==='now'?'Post now':'Schedule for '+new Date(due).toLocaleString()} on ${names[target.service]} · ${target.name} · Account ${target.planner}${visibility}?\n\n${caption}\n\n${$('[data-link]').textContent}`)))return;
      note('Preparing your post…');
      const r=await act('social',{...settings,as,due,channel:target?.id,caption,ar:arabic(),ref,confirm:true});
      note(as==='draft'?'Saved to the selected planner under Your posts.':r.bad?.length||r.unsure||(as==='schedule'&&!r.sure)?'Check Your posts for delivery issues before retrying.':'Sent to Buffer. Check Your posts for status.');
    }
  }
  host.addEventListener('input',e=>{if(e.target.closest('form')){dirty=true;preview();}});
  host.addEventListener('change',e=>{
    if(e.target.matches('[data-file]'))choose(e.target.files[0]);
    if(e.target.matches('[data-client]')){client=e.target.value;dashboard();}
    if(e.target.matches('[data-channel],[data-lang]')){ref=crypto.randomUUID();prepare();}
  });
  host.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||busy)return;
    if(b.dataset.film){
      if(uploadURL){URL.revokeObjectURL(uploadURL);uploadURL='';}
      editor(db.films.find(f=>f.id===b.dataset.film));
    }
    else if(b.dataset.v)run(()=>perform(b.dataset.v));
  });
  document.addEventListener('cerevik:panel',enter);
  document.addEventListener('cerevik:page',enter);
  new MutationObserver(enter).observe(ops,{attributes:true,attributeFilter:['data-state','data-owner']});
  addEventListener('pagehide',reset);addEventListener('pageshow',enter);
  enter();
})();
