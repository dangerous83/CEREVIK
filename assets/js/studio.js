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
    root.classList.toggle('logo-only',rect.top>=-6);
    root.classList.toggle('in-prologue',distance ? p<1 : rect.top>=-6);
    hero.classList.toggle('is-leaving',rect.bottom<h*.975);
    if (!distance || rect.top>=h) return;
    const exit=clamp((h-rect.bottom-1)/h);
    const light=root.dataset.theme==='light';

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
      dust: Math.max(.64,Math.min(1.25,unit/860))
    };
    journey?.paint(view,light,draw);
    if (rect.bottom<=0) return;
    ctx.setTransform(dpr,0,0,dpr,cx*dpr,cy*dpr);
    ctx.clearRect(-w,-h,2*w,2*h);
    atmosphere(view,p,light);
    if (!exit) draw(ctx,view,p,light);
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
    signature.style.top=`${cy-view.lift+view.drift+view.word*.0625+Math.min(h*.054,52)}px`;
    ring.style.strokeDashoffset=1-p;
    const label=p===1?'Explore the studio':'Scroll to unfold';
    if (cue.textContent!==label) cue.textContent=label;
    if (move) request();
  }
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
    lastProgress=-1;
    if (!distance) {
      signature.removeAttribute('style');
      ring.style.strokeDashoffset=1;
      cue.textContent='Explore the studio';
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
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{pointerX=pointerY=0; request();});
  hero.querySelector('[data-enter]').addEventListener('click',()=>{
    if (!distance) return document.querySelector('#foundation').scrollIntoView();
    window.scrollTo({top:distance*introEnd*.146,behavior:'smooth'});
  });
  next.addEventListener('click',e=>{
    if (!distance || lastProgress===1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.scrollTo({top:scrollY+hero.getBoundingClientRect().top+distance,behavior:'smooth'});
  });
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
