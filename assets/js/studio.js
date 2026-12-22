/* Native scroll drives every frame, including the copy reveals. */
(() => {
  'use strict';
  const hero = document.querySelector('[data-hero]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!hero || !window.CEREVIK?.prism || !window.Path2D || !window.ResizeObserver) return;
  const stage = hero.querySelector('[data-stage]');
  const canvas = hero.querySelector('[data-morph]');
  const signature = hero.querySelector('[data-signature]');
  const ring = hero.querySelector('[data-progress-ring]');
  const cue = hero.querySelector('[data-cue]');
  const next = hero.querySelector('[data-next]');
  const lines = [...hero.querySelector('[data-lines]').children];
  const root = document.documentElement;
  // Hold the completed wordmark long enough to read it and use the controls.
  const introEnd = .84;
  const breaks = [.018,.225,.455,.663,.837];
  const ctx = canvas.getContext('2d',{willReadFrequently:true});
  if (!ctx) return;
  const draw = window.CEREVIK.prism();
  const journey = window.CEREVIK.journey?.();
  const icon = hero.querySelector('[data-icon]');
  const pen = icon.getContext('2d');
  const glow = hero.querySelector('[data-glow]');
  const fieldCanvas = hero.querySelector('[data-field]');
  const field = window.CEREVIK.field?.(fieldCanvas);
  const dock = hero.querySelector('[data-dock]');
  const links = [...dock.querySelectorAll('a')];
  const caption = hero.querySelector('[data-caption]');
  const [capTitle,capLine] = caption.children;
  const TAU=2*Math.PI;
  const clamp = n => Math.min(1,Math.max(0,n));
  const ease = (a,b,x) => { const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
  let seed=135;
  const random = () => (seed=seed*16807%2147483647)/2147483647;
  const dust = Array.from({length:1150},() => ({
    angle:random()*TAU, radius:.34+random()**1.5*1.6, size:.24+random()**7*1.2, z:random()
  }));

  function atmosphere(v,p,light) {
    if (!p) return;
    const fade = ease(0,.09,p);
    const tint = light ? '#068364' : '#8dffe1';
    const portrait = v.w<=v.h;
    const rx = Math.min(v.w*(portrait ? .48 : .435),v.h*.55)*(1-.36*v.split);
    const turn = p*TAU;
    ctx.fillStyle=tint;
    for (const star of dust) {
      const angle=star.angle+turn*(.4+.4*star.z);
      const d=star.radius*rx*(1+.35*Math.sin(turn));
      const x=Math.cos(angle)*d+v.px*star.z*14;
      const y=Math.sin(angle)*d*.81+v.py*star.z*12;
      if (Math.abs(y)>v.h*.42 || Math.abs(x)>v.w*.49) continue;
      ctx.globalAlpha=star.z**3*.66*fade;
      ctx.fillRect(x,y,star.size,star.size);
    }
    const alpha=fade*(1-ease(.1,.35,p));
    if (alpha>0) {
      ctx.save();
      ctx.rotate((portrait ? -.92 : -.31)+p*1.53+v.px*.035);
      for (let i=0;i<3;i++) {
        const R=rx*(.9+i*.051+p*.9);
        const H=R*((portrait ? .76 : .52)+i*.055+v.py*.04);
        const a=turn+i*2.17-.48;
        const x=R*Math.cos(a),y=H*Math.sin(a);
        const g=ctx.createLinearGradient(-x,-y,x,y);
        g.addColorStop(0,tint+'09'); g.addColorStop(.63,tint+'1d'); g.addColorStop(1,tint+'88');
        ctx.globalAlpha=alpha*(i===1?.45:.72);
        ctx.lineWidth=.7; ctx.strokeStyle=g;
        ctx.beginPath(); ctx.ellipse(0,0,R,H,0,0,TAU); ctx.stroke();
        ctx.globalAlpha=alpha;
        const glow=ctx.createRadialGradient(x,y,0,x,y,17);
        glow.addColorStop(0,tint);glow.addColorStop(.16,tint+'77');glow.addColorStop(1,tint+'00');
        ctx.fillStyle=glow;ctx.fillRect(x-17,y-17,34,34);
        ctx.fillStyle=tint;ctx.beginPath();ctx.arc(x,y,2,0,TAU);ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }

  let distance=0, frame=0, pointerX=0, pointerY=0, px=0, py=0;
  let w,h,dpr,lastProgress=-1,lastExit=-1;
  function paint() {
    frame=0;
    const rect=hero.getBoundingClientRect();
    root.classList.toggle('in-studio',rect.bottom>=h*.70);
    const progress=distance ? clamp(-rect.top/distance) : 1;
    const p=clamp(progress/introEnd);
    root.classList.toggle('logo-only',!!distance && rect.top>=-6);
    root.classList.toggle('in-prologue',!!distance && p<1);
    hero.classList.toggle('is-leaving',rect.bottom<h*.975);
    if (!distance || rect.top>=h) { live=false; return; }
    const exit=clamp((h-rect.bottom-1)/h);
    const light=root.dataset.theme==='light';

    now.p=p; now.exit=exit; now.light=light;
    live=rect.bottom>h*.2 && (p<REST || p===1);
    if (live) wake(); else if (lit) { field?.clear(); lit=false; }
    icon.style.visibility=glow.style.visibility=p<REST?'visible':'hidden';
    glow.style.opacity=1-ease(0,REST*.8,p);
    if (p<1) canvas.style.opacity=1;
    const move = Math.abs(pointerX-px)+Math.abs(pointerY-py)>.002;
    if (!exit && lastProgress===p && lastExit===exit && !move) return;
    lastProgress=p; lastExit=exit;
    px+=(pointerX-px)*.16;
    py+=(pointerY-py)*.16;
    const unit=Math.min(w,h);
    const portrait=w<=h;
    const split=ease(0,.115,p)*(1-ease(.802,.956,p));
    const cx=w*(.5+(portrait?0:.218)*split);
    const cy=h*(.5+(portrait?.126:0)*split-.024*ease(.84,1,p));
    const view={
      w,h,px,py,cx,cy,split,exit,
      // Counter the moving stage equally for lettering, particles and copy.
      drift:.8*exit*h,
      r: Math.min(h*.24,w*.334)*(1-.18*split),
      knot: Math.min(w*(portrait?.126:.068),h*(portrait?.075:.099)),
      width: w*(portrait?.89:.49), depth:Math.min(h*(portrait?.31:.42),w*(portrait?.35:.224)),
      word:Math.min(w*.82,h*1.65,1550)*(1-split*(portrait?.02:.46)),
      lift:Math.min(h*.079,70)*ease(.82,.974,p),
      dust: Math.max(.64,Math.min(1.25,unit/860)),
      sway: 1-ease(0,REST,p), time
    };
    Object.assign(now,{cx,cy,r:view.r,word:view.word,wordY:cy-view.lift});
    journey?.paint(view,light,draw);
    if (rect.bottom<=0) return;
    ctx.setTransform(dpr,0,0,dpr,cx*dpr,cy*dpr);
    ctx.clearRect(-w,-h,2*w,2*h);
    atmosphere(view,p,light);
    // At rest a small accelerated canvas holds the symbol instead.
    icon.style.opacity=p===0?1:0;
    if (!exit && p>0) draw(ctx,view,p,light);
    lines.forEach((line,i)=>{
      const enter=ease(breaks[i],breaks[i]+.056,p);
      const leave=ease(breaks[i+1]-.038,breaks[i+1],p);
      const opacity=enter*(1-leave);
      line.style.opacity=opacity;
      line.style.transform='translateY('+((1-enter-leave)*.24)+'em)';
    });
    const arrive=p===1 ? 1-ease(0,.18,exit) : 0;
    signature.style.opacity=arrive;
    signature.style.transform=`translateY(${(1-arrive)*32}px)`;
    const top=cy-view.lift+view.word*.0625+Math.min(h*.054,52);
    now.top=top;
    signature.style.top=`${top+view.drift}px`;
    dock.style.opacity=arrive;
    dock.style.visibility=arrive>.02?'visible':'hidden';
    ring.style.strokeDashoffset=1-p;
    const text=p===1?'Explore the studio':'Scroll to unfold', label=window.CEREVIK_AR?.[text]||text;
    if (cue.textContent!==label) cue.textContent=label;
    if (move) request();
  }
  // ── Continuous motion ──────────────────────────────────────────────────────
  // Runs only while the symbol or the finished hero is on screen.
  const REST=.1;
  const now={p:0,exit:0,light:false,cx:0,cy:0,r:1,word:1,wordY:0,top:0};
  let live=false, lit=false, looping=0, last=0, time=0;
  let mx=0,my=0,sx=0,sy=0,lure=0,near=false, hole=0;
  let active=-1, since=0, warp=0, leaving='', idle=0, touched=false, anchors=[], heroAlpha=0;
  function wake() {
    if (looping || document.hidden) return;
    last=performance.now(); looping=requestAnimationFrame(tick);
  }
  function measure() {
    const box=stage.getBoundingClientRect();
    anchors=links.map(a=>{ const b=a.getBoundingClientRect(); return {x:b.left-box.left+b.width/2,y:b.top-box.top-4}; });
    now.half=Math.max(...[...signature.querySelectorAll('h1,p')].map(el=>{ const g=document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect().width; }))/2;
    now.bottom=now.top+signature.offsetHeight;
  }
  function choose(i) {
    if (i===active) return;
    active=i; since=0;
    links.forEach((a,k)=>a.classList.toggle('is-on',k===i));
    hero.classList.toggle('has-figure',i>=0);
    if (i>=0) { capTitle.textContent=links[i].dataset.title; capLine.textContent=links[i].dataset.line; }
  }
  function drawIcon() {
    const {r,light}=now, size=icon.clientWidth, k=icon.width/size;
    const bob=Math.sin(time*.9)*r*.022;
    pen.setTransform(1,0,0,1,0,0);
    pen.clearRect(0,0,icon.width,icon.height);
    pen.setTransform(k,0,0,k,icon.width/2,icon.height/2+bob*k);
    draw(pen,{w,h,r,px,py,cx:now.cx,cy:now.cy,split:0,exit:0,sway:1,time},0,light);
    // Light from passing wisps and a slow sheen, clipped to the petals.
    pen.globalCompositeOperation='source-atop';
    const at=((time*.17)%1.6-.3)*3.2*r-1.6*r;
    const sheen=pen.createLinearGradient(at-r*.42,-r*.3,at+r*.42,r*.3);
    sheen.addColorStop(0,'#a9ffe400'); sheen.addColorStop(.5,'#a9ffe45c'); sheen.addColorStop(1,'#a9ffe400');
    pen.fillStyle=sheen; pen.fillRect(-2*r,-2*r,4*r,4*r);
    for (const s of field?.heads||[]) {
      const x=s.x-now.cx, y=s.y-now.cy, reach=r*.55;
      if (s.z<-.2 || Math.hypot(x,y)>r*1.6) continue;
      const g=pen.createRadialGradient(x,y,0,x,y,reach);
      g.addColorStop(0,'#f2fffa'); g.addColorStop(.3,'#b6ffe666'); g.addColorStop(1,'#b6ffe600');
      pen.globalAlpha=.5*(s.power||0)*Math.min(1,.6+s.z);
      pen.fillStyle=g; pen.fillRect(x-reach,y-reach,2*reach,2*reach);
    }
    pen.globalAlpha=1; pen.globalCompositeOperation='source-over';
  }
  let count=0;
  function tick(stamp) {
    looping=0;
    if (!live || document.hidden) return;
    const dt=Math.min(.05,(stamp-last)/1000); last=stamp; time+=dt; since+=dt;
    const {p,exit}=now;
    sx+=(mx-sx)*Math.min(1,dt*9); sy+=(my-sy)*Math.min(1,dt*9);
    lure+=((near?1:0)-lure)*Math.min(1,dt*3);
    if (p===0) drawIcon();
    else if (p<REST) { lastProgress=-1; request(); }
    const home=p===1;
    heroAlpha=home ? Math.min(1,heroAlpha+dt*1.6)*(1-ease(0,.12,exit)) : 0;
    if (home) {
      if (count++%40===0) measure();
      if (exit>.02 && !leaving) choose(-1);
      // Until someone takes over, show what the lettering can become.
      if (!touched && !exit && field) {
        idle+=dt;
        const round=idle%8.4;
        choose(idle>3.4 && round>3.4 && round<7.6 ? Math.floor(idle/8.4)%links.length : -1);
      }
      if (leaving) {
        warp=Math.min(1,warp+dt*2.6);
        if (warp===1) { const url=leaving; leaving=''; location.href=url; }
      }
      const over=near && active<0 && Math.abs(sy-now.wordY)<now.word*.12 && Math.abs(sx-w/2)<now.word*.56 ? 1 : 0;
      hole+=((over&&field?Math.min(210,now.word*.17):0)-hole)*Math.min(1,dt*7);
      const ink=active>=0&&field ? 0 : 1;
      canvas.style.opacity=exit>.02 ? 1 : (+canvas.style.opacity||0)+(ink-(+canvas.style.opacity||0))*Math.min(1,dt*(ink?2.6:9));
      const mask=hole>4 && !exit ? `radial-gradient(circle ${hole.toFixed(1)}px at ${sx.toFixed(1)}px ${sy.toFixed(1)}px,#0000 18%,#000 100%)` : 'none';
      if (canvas.style.maskImage!==mask) canvas.style.maskImage=canvas.style.webkitMaskImage=mask;
      hero.style.setProperty('--warp',warp);
    } else if (canvas.style.maskImage!=='none') { canvas.style.maskImage=canvas.style.webkitMaskImage='none'; hole=0; idle=0; choose(-1); }
    const room=now.top-72, R=Math.min(h*.2,w*.3,room/2.35);
    field?.frame({
      t:time,dt,light:now.light,intro:1-ease(0,REST,p),hero:heroAlpha,
      cx:home?w/2:now.cx, cy:home?now.wordY:now.cy, r:now.r, px:sx,py:sy,lure,
      nx:lure*(sx/w*2-1), ny:lure*(sy/h*2-1), over:near?1:0, warp, since, active, anchors,
      word:{x:w/2,y:now.wordY,width:now.word},
      figure:{name:active<0?'':links[active].dataset.figure,x:w/2,y:now.top-R*1.16-10,r:R},
      text:{top:now.top,bottom:now.bottom||0,half:now.half||0}
    });
    lit=true;
    looping=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden && live) wake(); });
  const start=e=>{ touched=true; choose(links.indexOf(e.currentTarget)); };
  links.forEach(a=>{
    a.addEventListener('pointerenter',e=>{ if (e.pointerType==='mouse') start(e); });
    a.addEventListener('focus',e=>{ if (a.matches(':focus-visible')) start(e); });
    a.addEventListener('blur',()=>{ if (!leaving) choose(-1); });
    a.addEventListener('click',e=>{
      if (!distance || !field || now.p<1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      if (leaving) return;
      touched=true; choose(links.indexOf(a)); leaving=a.href;
      hero.classList.add('is-warping'); wake();
      // Never strand a click if the browser pauses the animation.
      setTimeout(()=>{ if (leaving) { const url=leaving; leaving=''; location.href=url; } },900);
    });
  });
  dock.addEventListener('pointerleave',()=>{ if (!leaving) choose(-1); });
  addEventListener('pageshow',e=>{ if (e.persisted) { leaving=''; warp=0; hero.classList.remove('is-warping'); choose(-1); } });

  function request() {
    if (!frame) frame=requestAnimationFrame(paint);
  }
  function resize() {
    w=stage.clientWidth; h=stage.clientHeight;
    const scrub=!motion.matches && CSS.supports('height','100svh') && CSS.supports('position','sticky');
    hero.classList.toggle('is-scrubbing',scrub);
    journey?.resize(scrub);
    distance=scrub ? hero.offsetHeight-h : 0;
    dpr=Math.min(2,devicePixelRatio||1,2200/w);
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
    const side=Math.round(Math.min(h*.24,w*.334)*3.2), dense=Math.min(2,devicePixelRatio||1);
    icon.style.width=icon.style.height=side+'px';
    icon.width=icon.height=Math.round(side*dense);
    if (scrub) field?.resize(w,h);
    count=0;
    lastProgress=-1;
    if (!distance) {
      signature.removeAttribute('style'); dock.removeAttribute('style');
      live=false;
      ring.style.strokeDashoffset=1;
      cue.textContent=window.CEREVIK_AR?.['Explore the studio']||'Explore the studio';
    }
    paint();
  }
  // Use the existing mood player, including its volume and explicit off choice.
  // Wheel gestures can leave Web Audio suspended. Retry on a real activation.
  const sound=hero.querySelector('[data-mood-quick]');
  const playing=()=>sound.getAttribute('aria-pressed')==='true';
  let startMusic=true;
  try { startMusic=JSON.parse(localStorage.getItem('cerevik-audio')||'null')?.on!==false; } catch {}
  if (startMusic && (window.AudioContext || window.webkitAudioContext)) {
    const events=['wheel','touchstart','touchend','pointerdown','pointerup','keydown','click'];
    const stop=()=>events.forEach(type=>document.removeEventListener(type,begin,true));
    function begin(e) {
      if (!e.isTrusted) return;
      if (playing() || e.target.closest?.('[data-mood],[data-mood-quick]')) return stop();
      if (!root.classList.contains('in-prologue') || e.key?.toLowerCase()==='m') return stop();
      if (e.type==='keydown' && !['PageDown','ArrowDown','Enter',' '].includes(e.key)) return;
      if (e.type==='wheel' && (e.deltaY<=0 || e.ctrlKey)) return;
      if (e.type==='pointerdown' && e.pointerType==='touch') return;
      sound.click();
      if (playing()) stop();
      else if (e.type==='wheel') document.removeEventListener('wheel',begin,true);
    }
    events.forEach(type=>document.addEventListener(type,begin,{capture:true,passive:true}));
  }
  document.addEventListener('keydown',e=>{
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.key.toLowerCase()!=='m') return;
    if (e.target.closest('input,select,textarea,[contenteditable]')) return;
    if (root.classList.contains('in-studio')) sound.click();
  });
  stage.addEventListener('pointermove',e=>{
    if (e.pointerType!=='mouse' || !distance) return;
    pointerX=e.clientX/w*2-1; pointerY=e.clientY/h*2-1; request();
    mx=e.clientX; my=e.clientY-stage.getBoundingClientRect().top;
    if (!near) { near=true; sx=mx; sy=my; }
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{pointerX=pointerY=0; near=false; request();});
  hero.querySelector('[data-enter]').addEventListener('click',()=>{
    if (!distance) return document.querySelector('#foundation').scrollIntoView();
    window.scrollTo({top:distance*introEnd*.146,behavior:'smooth'});
  });
  next.addEventListener('click',e=>{
    if (!distance || lastProgress===1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.scrollTo({top:scrollY+hero.getBoundingClientRect().top+distance,behavior:'smooth'});
  });
  // Skip goes straight to the finished hero, without the scroll sequence.
  const skip=hero.querySelector('[data-skip]');
  const jump=()=>{
    scrollTo({top:scrollY+hero.getBoundingClientRect().top+distance*.92,behavior:'instant'});
    paint();
    document.querySelector('.nav__logo')?.focus({preventScroll:true,focusVisible:false});
  };
  skip.addEventListener('click',e=>{ e.stopPropagation(); jump(); });
  document.addEventListener('keydown',e=>{ if (e.key==='Escape' && distance && root.classList.contains('in-prologue')) jump(); });
  document.addEventListener('cerevik:theme',()=>{lastProgress=-1;request();});
  motion.addEventListener('change',resize);
  addEventListener('scroll',request,{passive:true});
  addEventListener('pageshow',request);
  resize();
  root.classList.add('studio-ready');
  new ResizeObserver(resize).observe(stage);
  const layout = new ResizeObserver(request);
  layout.observe(document.querySelector('main'));
  layout.observe(document.querySelector('.site-footer'));
})();
