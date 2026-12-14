/* A single viewport canvas carries the three strands between section headings.
   Read each slot's live bounds so accordions, the horizontal process rail and
   orientation changes can move the destinations without retiming the page. */
(() => {
  'use strict';
  const {sin,cos,PI}=Math, tau=2*PI, N=192;
  const clamp=t=>Math.min(1,Math.max(0,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };

  // Resample each contour by arc length. A strand always keeps the same
  // number and order of points, even through very different silhouettes.
  const cache=new Map();
  function trace(d) {
    if (!cache.has(d)) {
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',d);
      const length=path.getTotalLength();
      cache.set(d,Array.from({length:N+1},(_,i)=>{
        const pt=path.getPointAtLength(length*i/N);
        return [pt.x/100,pt.y/100];
      }));
    }
    return cache.get(d);
  }
  const paths={
    symbol:[
      'M74 19 Q-54 -7 -111 -24 Q-146 -37 -105 -78 Q-77 -102 -54 -88 L52 -30Z',
      'M74 19 Q42 -51 54 -78 L96 -123 Q138 -151 126 -78 Q110 20 74 19Z',
      'M74 19 L-12 120 Q-40 144 -81 123 Q-105 86 -56 43 Q-44 34 74 19Z'
    ],
    reel:[
      'M-35 -51 Q-42 -54 -42 -42 V42 Q-42 54 -30 49 L47 6 Q56 0 47 -6Z',
      'M0 -91 A91 91 0 1 1 0 91 A91 91 0 1 1 0 -91Z',
      'M92 -54 A107 107 0 1 0 66 85'
    ],
    frames:[-42,0,42].map(y=>'M-114 '+y+' l114 -43 114 43 -114 43Z'),
    cube:['M0 -99 L86 -50 0 -1 -86 -50Z','M-86 -50 L0 -1 0 98 -86 49Z','M86 -50 L0 -1 0 98 86 49Z'],
    pen:[
      'M-77 77 L-46 -24 10 -56 56 -10 24 46Z',
      'M10 -56 L39 -86 Q47 -94 56 -85 L85 -56 Q94 -47 86 -39 L56 -10Z',
      'M-77 77 L-9 9 A14 14 0 1 1 -8 10'
    ],
    send:['M-109 -11 L100 -86 -35 16Z','M100 -86 L30 94 -35 16Z','M-35 16 L-41 73 -5 53Z'],
    ask:['M-85 56 C-159 -82 52 -154 99 -36 Q136 54 -17 82 L-93 108Z',
      'M-28 -38 C-28 -79 54 -74 31 -30 Q23 -20 0 -12 L0 4',
      'M0 28 A7 7 0 1 1 -1 28Z'],
    heart:Array(3).fill('M0 -52 C-70 -151 -191 -48 0 96 C191 -48 70 -151 0 -52Z'),
    lens:['M0 -48 A48 48 0 1 1 -1 -48Z','M-102 -63 H-52 L-32 -86 H29 L49 -63 H102 V73 H-102Z',
      'M61 -34 A9 9 0 1 1 60 -34Z']
  };
  const process=['pen','frames','lens','reel','send'];
  const stations=[
    ['.intro__top','infinity'], ['.story__art','symbol'], ['.capabilities .section-head','bloom'],
    ['.showreel .section-head','reel'], ['.hpin__head','process'], ['.work-home .section-head','frames'],
    ['.platform-home__text','cube'], ['.craft .section-head','pen'], ['.clients-home .section-head','world'],
    ['.brief__text','send'], ['.faq-section__grid .section-head__meta','ask'],
    ['.footer-cta','heart'], ['.footer__bottom','return']
  ];

  // Keep a short line with each drawing. Pinned scenes change the line
  // with the form, using the same progress value as the geometry.
  const captions={
    infinity:['One idea can take many forms.'],
    symbol:['Start with a question.', 'Connect the pieces.', 'Leave a mark.'],
    bloom:['Design, film and media grow together.'],
    reel:['Every frame has a job.'],
    process:['Write the brief.', 'Plan the shots.', 'Build the scene.', 'Find the cut.', 'Launch the film.'],
    frames:['One story, many formats.'],
    cube:['Your work travels with you.'],
    pen:['Every curve starts by hand.'],
    world:['Built here. Open everywhere.'],
    send:['Send us the first thought.'],
    ask:['What’s on your mind?'],
    heart:['Made by people, for people.']
  };

  // Small screens scroll past these drawings in a single gesture.
  const compactCaptions={
    symbol:['Three strands, one direction.'],
    process:['From the first sketch to the final cut.']
  };

  // Three spatial curves form the backbone of each ribbon. The time parameter
  // comes only from scroll position, including the two pinned sections.
  function shape(name,j,i,t) {
    const u=i/N, a=u*tau, b=j*tau/3;
    if (name==='infinity') {
      const v=a+.14*sin(b+t*5);
      return [1.34*cos(v),.61*sin(2*v)+.18*sin(v+b+t*5),.69*sin(v)];
    }
    if (name==='bloom') {
      const v=a+t*1.8+b;
      const r=.69+.33*cos(5*a+t*2);
      return [r*cos(v),r*sin(v),.48*sin(5*a)];
    }
    if (name==='world') {
      const angle=(t-.5)*3.4+(j===1?.97:2.17), c=cos(a), s=sin(a);
      if (!j) return [c,s,0];
      return [c*cos(angle),s,c*sin(angle)];
    }
    if (name==='orbit') {
      const v=b+t*3, y=.38*sin(a);
      return [cos(a)*cos(v)-y*sin(v),cos(a)*sin(v)+y*cos(v),.86*sin(a)];
    }
    const [x,y]=trace(paths[name][j])[i];
    const r=name==='symbol'?.71:name==='heart'?1+(j-1)*.14:1;
    const z=name==='frames'?(j-1)*.52:name==='cube'?(1-Math.abs(x))*.72:sin(a+b)*.18;
    return [x*r,y*r,z];
  }

  function point(name,j,i,t) {
    let first=name, second=name, fade=0;
    if (name==='process') {
      const step=t*(process.length-1), n=Math.min(process.length-2,Math.floor(step));
      first=process[n]; second=process[n+1]; fade=ease(.1,.88,step-n);
    } else if (name==='symbol') {
      first=t<.42?'bloom':'orbit'; second=t<.42?'orbit':'symbol';
      fade=t<.42?ease(.03,.4,t):ease(.47,.87,t);
    }
    const a=shape(first,j,i,t);
    if (first===second) return a;
    const b=shape(second,j,i,t);
    return a.map((v,k)=>mix(v,b[k],fade));
  }

  function glow(ctx,x,y,r,ink) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,ink); gradient.addColorStop(.14,ink+'66');
    gradient.addColorStop(.45,ink+'24'); gradient.addColorStop(1,ink+'00');
    ctx.fillStyle=gradient; ctx.fillRect(x-r,y-r,2*r,2*r);
    ctx.beginPath(); ctx.arc(x,y,Math.max(1.25,r*.066),0,tau); ctx.fillStyle=ink; ctx.fill();
  }

  function sculpture(ctx,slot,rect,view) {
    const {name,pin,dark,previous}=slot;
    const {h,edge,phase}=view;
    const room=slot.caption ? Math.min(46,rect.height*.19) : 0;
    const y=rect.top+(rect.height-room)*.5;
    const x=rect.left+rect.width*.5;
    const pos=1-y/h;
    const final=name==='return';
    const finish=final?ease(0,.76,view.bottom/h):1;
    const visible=final ? 1-finish : ease(-.19,.23,pos)*(1-ease(.79,1.19,pos));
    if (visible<=0) {
      if (slot.caption) slot.caption.style.opacity=0;
      return;
    }
    let t=clamp((pos+.08)/1.16);
    const pinned=pin && pin.offsetHeight>h+40 && getComputedStyle(pin.firstElementChild).position==='sticky';
    if (pinned) {
      t=clamp(-pin.getBoundingClientRect().top/(pin.offsetHeight-h));
    }
    if (final) t=1-finish;
    if (slot.caption) {
      const lines=pinned ? captions[name] : compactCaptions[name] || captions[name];
      const n=t*(lines.length-1), index=Math.round(n);
      if (slot.caption.textContent!==lines[index]) slot.caption.textContent=lines[index];
      const fade=ease(.21,.48,pos)*(1-ease(.8,1.02,pos));
      const strength=pinned?ease(0,.14,pos)*(1-ease(.89,1.05,pos)):fade;
      slot.caption.style.opacity=strength*(1-ease(.35,.5,Math.abs(n-index)))*view.alpha;
    }
    const light=view.light && !dark;
    const ink=light ? ['#008866','#024c46','#009c88'] : ['#4affc9','#c8fff5','#1bdab8'];
    const r=Math.min(rect.width*.326,(rect.height-room)*.398);
    const theta=(t-.5)*(name==='cube'?2.55:1.2);
    const tilt=sin(t*tau)*.18+(name==='world'?-.36:0);
    const cols=rect.width<390 ? 15 : 23;
    const scatter=name==='infinity'||name==='bloom'||name==='symbol';
    const width=r*(scatter?.136:.074);
    const spring=1+.07*sin(visible*PI*3)*(1-visible);
    const intensity=view.alpha*(final ? ease(0,.19,view.bottom/h) : 1);
    // Keep forms beside the brief, process and FAQ copy inside their own
    // columns even as they collapse back into a filament.
    const rail=x<view.w*.6 && rect.width<view.w*.6 ? rect.right : edge;
    const baseX=mix(rail,x,visible);
    const incoming=pinned || !previous ? 1 : final ? ease(.04,.59,visible) : ease(.14,.48,pos);
    ctx.save();
    ctx.globalCompositeOperation=light?'source-over':'lighter';
    ctx.lineJoin='round'; ctx.lineCap='round';
    const haze=ctx.createRadialGradient(x,y,0,x,y,r*1.65);
    haze.addColorStop(0,ink[0]+'20'); haze.addColorStop(1,ink[0]+'00');
    ctx.fillStyle=haze; ctx.globalAlpha=visible*intensity;
    ctx.fillRect(x-r*1.65,y-r*1.65,r*3.3,r*3.3);

    for (let j=0;j<3;j++) {
      const path=[];
      const colour=ink[j], b=j*tau/3;
      for (let i=0;i<=N;i++) {
        const u=i/N;
        let [X,Y,Z]=point(final?'symbol':name,j,i,t);
        if (incoming<1) {
          // Carry the previous contour out of the margin, then redistribute
          // the very same samples onto this chapter's three new paths.
          const [a,b,c]=point(previous,j,i,.98);
          const f=clamp(incoming+sin(u*tau+j)*.08*sin(PI*incoming));
          X=mix(a,X,f); Y=mix(b,Y,f); Z=mix(c,Z,f);
        }
        const z=Z*cos(theta)-X*sin(theta);
        const scale=r*spring*(1+.12*z);
        const U=(X*cos(theta)+Z*sin(theta))*scale, V=Y*scale;
        const px=U*cos(tilt)-V*sin(tilt);
        const py=U*sin(tilt)+V*cos(tilt);
        const curl=sin(visible*PI)*sin(u*tau+b+phase);
        const cx=baseX+px*visible+curl*r*.23;
        const cy=y+mix((u-.5)*rect.height,py,visible)+curl*r*.14;
        const twist=2*tau*u+b+phase;
        path.push([cx,cy,cos(twist)*width*visible,sin(twist)*width*visible]);
      }
      ctx.strokeStyle=colour;
      for(let row=0;row<cols;row++) {
        const q=row/(cols-1)*2-1;
        const rim=row===0||row===cols-1;
        ctx.globalAlpha=intensity*visible*(rim?.83:.065+.14*(.5+.5*cos(6*q+phase)));
        ctx.lineWidth=rim?1.26:.72;
        ctx.beginPath();
        for(const [px,py,dx,dy] of path) ctx.lineTo(px+q*dx,py+q*dy);
        ctx.stroke();
      }
      // Bright flecks run along the twisting surface in both scroll directions.
      ctx.fillStyle=colour;
      for(let i=0;i<N*4;i++) {
        const [px,py,dx,dy]=path[i%N];
        const q=sin(i*745.1+b)*1.46;
        ctx.globalAlpha=visible*intensity*(.32+.29*cos(i*138.7+phase));
        ctx.fillRect(px+q*dx+sin(i*32)*2,py+q*dy+cos(i*37)*2,1.25,1.25);
      }
      const at=(.5+.48*sin(phase*.63+b))*N;
      const k=Math.floor(at), a=path[k], c=path[k+1];
      ctx.globalAlpha=visible*intensity;
      glow(ctx,mix(a[0],c[0],at-k),mix(a[1],c[1],at-k),Math.min(37,r*.23),colour);
    }
    if(name==='world') {
      ctx.translate(baseX,y);
      ctx.rotate(tilt);
      ctx.strokeStyle=ink[0]; ctx.lineWidth=1.1;
      ctx.globalAlpha=visible*incoming*intensity*.75;
      for(const latitude of [-.6,0,.6]) {
        ctx.beginPath();
        const radius=r*visible*Math.sqrt(1-latitude**2);
        ctx.ellipse(0,r*latitude,radius,radius*.14,0,0,tau);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function thread(ctx,{edge,h,phase,alpha,light}) {
    const colour=light?'#048365':'#66ffda';
    const amplitude=Math.min(10,(innerWidth-edge)*.48);
    ctx.save();
    ctx.strokeStyle=colour;
    ctx.lineWidth=.85;
    const steps=104;
    for(let j=0;j<3;j++) {
      const x=u=>edge+sin(u*11+j*tau/3+phase)*amplitude*(.55+.45*sin(phase+u*7));
      ctx.beginPath();
      ctx.globalAlpha=.26*alpha;
      for(let i=0;i<=steps;i++) ctx.lineTo(x(i/steps),h*i/steps);
      ctx.stroke();
      const u=.49+.26*sin(phase*.52+j*.47);
      ctx.globalAlpha=alpha*(j===1?.96:.47);
      glow(ctx,x(u),h*u,j===1?16:8,colour);
    }
    ctx.restore();
  }

  window.CEREVIK.journey=()=>{
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx) return;
    canvas.className='journey'; canvas.setAttribute('aria-hidden','true');
    document.body.append(canvas);
    const slots=[];
    for(const [selector,name] of stations) {
      const host=document.querySelector(selector);
      if (!host) continue;
      const el=document.createElement('div');
      el.className='journey-slot'; el.dataset.figure=name;
      el.setAttribute('aria-hidden','true');
      if (name==='return') host.before(el);
      else host.prepend(el);
      let caption;
      if (captions[name]) {
        caption=document.createElement('span');
        caption.className='journey-caption';
        el.append(caption);
      }
      slots.push({el,name,caption,previous:slots.at(-1)?.name,pin:host.closest('.story,.hpin'),dark:!!host.closest('.is-dark')});
    }
    const symbol=document.querySelector('.studio__still');
    let w,h,dpr,active=false;
    function resize(enabled) {
      document.documentElement.classList.toggle('has-journey',enabled);
      canvas.hidden=!enabled;
      if(!enabled) return;
      w=canvas.clientWidth; h=canvas.clientHeight;
      dpr=Math.min(devicePixelRatio||1,2,2100/w);
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function paint(exit,light) {
      if (!exit && !active) return;
      active=exit>0;
      ctx.clearRect(0,0,w,h);
      if(!active) return;
      const bottom=Math.max(0,document.documentElement.scrollHeight-innerHeight-scrollY);
      const view={w,h,light,bottom,phase:scrollY/Math.max(h,480)*4.6,
        edge:w-Math.min(26,w*.024),alpha:ease(.33,.69,exit)};
      thread(ctx,{...view,alpha:view.alpha*ease(.04,.7,bottom/h)});
      for(const slot of slots) {
        const rect=slot.el.getBoundingClientRect();
        if(rect.bottom<0 || rect.top>h) continue;
        sculpture(ctx,slot,rect,view);
        if (slot.name==='return' && symbol.naturalWidth) {
          const land=1-ease(.02,.22,bottom/h);
          const size=Math.min(rect.width*.68,rect.height*.72);
          ctx.globalAlpha=land;
          ctx.drawImage(symbol,rect.left+(rect.width-size)/2,rect.top+(rect.height-size*273/267)/2,size,size*273/267);
          ctx.globalAlpha=1;
        }
      }
    }
    return {resize,paint};
  };
})();
