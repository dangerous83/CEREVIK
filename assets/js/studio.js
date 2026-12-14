/* Native scroll drives the whole mark. No timers, autoplay or wheel capture. */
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
  const root = document.documentElement;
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
    const portrait = v.w<v.h*.85;
    const rx = Math.min(v.w*(portrait ? .48 : .435),v.h*.55);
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
    root.classList.toggle('in-studio',rect.bottom>=h-4);
    root.classList.toggle('logo-only', rect.top>=-6);
    hero.classList.toggle('is-leaving',rect.bottom<h*.91);
    if (!distance || rect.top>=h) return;
    const exit=clamp((h-rect.bottom-1)/h);
    const light=root.dataset.theme==='light';
    journey?.paint(exit,light);
    if (rect.bottom<=0) return;
    const p=clamp(-rect.top/distance);
    const move = Math.abs(pointerX-px)+Math.abs(pointerY-py)>.002;
    if (lastProgress===p && lastExit===exit && !move) return;
    lastProgress=p; lastExit=exit;
    px+=(pointerX-px)*.16;
    py+=(pointerY-py)*.16;
    const unit=Math.min(w,h);
    const cy=h*(.5-ease(0,.18,p)*(w<=700 || h<=520 ? .04 : .02)+.46*ease(.03,.74,exit));
    const view={
      w,h,px,py,cy,
      r: Math.min(h*.24,w*.334),
      knot: Math.min(w*.125,h*.094),
      width: w*.92, depth:Math.min(h*.40,w*.35),
      word:Math.min(w*.82,h*1.65,1550), lift:Math.min(h*.079,70),
      dust: Math.max(.64,Math.min(1.25,unit/860))
    };
    ctx.setTransform(dpr,0,0,dpr,w*dpr/2,cy*dpr);
    ctx.clearRect(-w,-h,2*w,2*h);
    atmosphere(view,p,light);
    // Let the letters unwind into the same ribbons that thread the sections.
    if (exit>0) {
      ctx.translate(w*.51*ease(.31,.82,exit),0);
      const shrink=1-ease(.31,.82,exit);
      view.width*=shrink;
      view.depth*=shrink;
    }
    if (exit<.82) draw(ctx,view,p-.39*ease(.02,.48,exit),light);
    const arrive=ease(.852,.983,p)*(1-ease(0,.18,exit));
    signature.style.opacity=arrive;
    signature.style.transform=`translateY(${(1-arrive)*32}px)`;
    signature.style.top=`${cy-view.lift+view.word*.0625+Math.min(h*.054,52)}px`;
    ring.style.strokeDashoffset=1-p;
    const label=p>.97?'Explore the studio':'Scroll to unfold';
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
  stage.addEventListener('pointermove',e=>{
    if (e.pointerType!=='mouse' || !distance) return;
    pointerX=e.clientX/w*2-1; pointerY=e.clientY/h*2-1; request();
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{pointerX=pointerY=0; request();});
  hero.querySelector('[data-enter]').addEventListener('click',()=>{
    if (!distance) return document.querySelector('#foundation').scrollIntoView();
    window.scrollTo({top:distance*.34,behavior:'smooth'});
  });
  next.addEventListener('click',e=>{
    if (!distance || lastProgress>.97 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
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
