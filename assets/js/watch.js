(() => {
  const video=document.querySelector('video'), sent=new Set();
  const src=new URLSearchParams(location.search).get('utm_source');
  const source=['linkedin','facebook','instagram','youtube','tiktok','threads','twitter','bluesky'].includes(src)?src:'other';
  const permission=document.querySelector('[data-permission]'), box=permission.querySelector('input');
  const blocked=()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl;
  try {
    const [answer,date]=(localStorage.getItem('cerevik-cookies')||'').split(' ');
    const current=Date.now()-Date.parse(date)<31536e6;
    if(!blocked()&&localStorage.getItem('cerevik-analytics-off')!=='1'&&!(current&&answer==='no')){
      box.checked=current&&answer==='yes';
      permission.hidden=false;
    }
  }catch { /* No stored consent. */ }
  box.addEventListener('change',()=>{if(box.checked&&!video.paused)note('start');});
  function note(kind) {
    if(sent.has(kind)||blocked()||permission.hidden||!box.checked)return;
    try {
      if(kind==='finish'&&!sent.has('start'))return;
      sent.add(kind);
      fetch(location.pathname+'/event?kind='+kind+'&source='+source,{
        method:'POST',headers:{'X-Watch':'1'},credentials:'omit',keepalive:true
      }).catch(()=>{});
    } catch { /* Storage blocked. */ }
  }
  video.addEventListener('playing',()=>note('start'));
  video.addEventListener('ended',()=>note('finish'));
  document.querySelector('[data-enquire]').addEventListener('click',()=>note('contact'));
})();
