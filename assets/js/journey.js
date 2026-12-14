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
    ['.footer-cta','heart'], ['.footer__logo img','return']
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

  // Times are distances from the viewport in CSS pixels. A sticky scene
  // occupies an interval, a normal heading has a short tracking interval.
  function station(slot,h,bottom) {
    const {name,el,pin,caption}=slot;
    const rect=el.getBoundingClientRect();
    const room=caption ? Math.min(46,rect.height*.19) : 0;
    const height=rect.height-room;
    const x=rect.left+rect.width/2;
    const y=rect.top+height/2;
    const r=Math.min(rect.width*.32,height*.385,h*.26);
    if(name==='return') {
      // The symbol occupies the first 268 pixels of the 1033px lockup.
      // Land while the brand column is visible, even in a tall mobile footer.
      const start=Math.min(bottom,y-h*.54);
      const scale=rect.width/1033;
      return {name,x:rect.left+135*scale,y:y-Math.max(0,start),logoY:y,
        r:130*scale,start,end:start,t:1,dark:true};
    }
    const sticky=pin?.firstElementChild;
    const pinned=sticky && getComputedStyle(sticky).position==='sticky' && pin.offsetHeight>sticky.offsetHeight;
    const start=pinned ? pin.getBoundingClientRect().top : y-h*.59;
    const end=pinned ? start+pin.offsetHeight-sticky.offsetHeight : y-h*.41;
    // Let a free-scrolling figure turn on approach and departure too.
    const t=pinned ? clamp(-start/(end-start)) : ease(-.05,1.05,1-y/h);
    // Track the caption until it fades, then ease into the travelling path.
    const offset=Math.max(start,Math.min(0,end));
    const follow=ease(.09,.36,Math.abs(offset)/h);
    const target=pinned ? y-sticky.getBoundingClientRect().top : y-offset*follow;
    const lines=pinned ? captions[name] : compactCaptions[name] || captions[name];
    const n=t*(lines.length-1), index=Math.round(n);
    if (caption.textContent!==lines[index]) caption.textContent=lines[index];
    caption.style.opacity=(1-ease(.35,.5,Math.abs(n-index)))*(1-ease(.01,.13,Math.max(start,-end)/h));
    return {name,x,y:target,r,start,end,t,dark:slot.dark};
  }

  function contour(scene,j,i) {
    const {name,t}=scene;
    if(name==='return') return window.CEREVIK.petal(j,i/N);
    const [X,Y,Z]=point(name,j,i,t);
    const theta=(t-.5)*(name==='cube'?2.55:1.2);
    const tilt=sin(t*tau)*.18+(name==='world'?-.36:0);
    const z=Z*cos(theta)-X*sin(theta);
    const scale=1+.12*z;
    const u=(X*cos(theta)+Z*sin(theta))*scale, v=Y*scale;
    return [u*cos(tilt)-v*sin(tilt),u*sin(tilt)+v*cos(tilt),z];
  }

  // Interpolate the very same three curves between successive waypoints.
  // A travelling loop keeps them moving through long stretches of cards.
  function flight(a,b,w,h,phase) {
    const t=a===b ? 0 : clamp(-a.end/Math.max(1,b.start-a.end));
    const f=ease(0,1,t);
    const arc=sin(PI*f);
    const travel=sin(PI*t)**2;
    const morph=ease(.32,.68,t);
    const r=mix(mix(a.r,b.r,f),Math.min(w*.175,h*.147),travel);
    // Sweep toward the gutter while crossing opaque galleries. Leave
    // the hero and the final approach to the footer logo untouched.
    const route=b.name==='return' ? 0 : ease(.04,.74,travel);
    const edge=a.x<w*.4 ? .085 : .915;
    const x=mix(mix(a.x,b.x,f)+arc*Math.min(w*.08,h*.12)*sin(t*tau),w*edge,route);
    const y=mix(a.y,b.y,f)+arc*h*(.086*sin(phase*.58)-.09);
    const paths=[];
    for (let j=0;j<3;j++) {
      const path=[];
      const offset=j*tau/3;
      for (let i=0;i<=N;i++) {
        const u=i/N, angle=tau*u;
        const A=contour(a,j,i), B=a===b?A:contour(b,j,i);
        const turn=angle+offset+phase*.42;
        const ripple=1+.23*cos(3*angle+phase*.64);
        const loopX=ripple*cos(turn), loopY=.7*sin(turn)+.34*sin(2*turn+phase*.36);
        const px=mix(mix(A[0],B[0],morph),loopX,travel);
        const py=mix(mix(A[1],B[1],morph),loopY,travel);
        const twist=2*angle+offset+phase;
        const width=r*(.094+.052*travel);
        path.push([x+r*px,y+r*py,width*cos(twist),width*sin(twist)]);
      }
      paths.push(path);
    }
    const globe=mix(Number(a.name==='world'),Number(b.name==='world'),morph)*(1-travel);
    return {paths,x,y,r,travel,f,globe};
  }

  function render(ctx,pose,phase,light,intensity) {
    const {paths,x,y,r}=pose;
    const ink=light ? ['#008866','#024c46','#009c88'] : ['#4affc9','#c8fff5','#1bdab8'];
    const cols=r<100 ? 15 : 23;
    ctx.save();
    ctx.globalCompositeOperation=light?'source-over':'lighter';
    ctx.lineJoin='round'; ctx.lineCap='round';
    const haze=ctx.createRadialGradient(x,y,0,x,y,r*1.65);
    haze.addColorStop(0,ink[0]+'20'); haze.addColorStop(1,ink[0]+'00');
    ctx.fillStyle=haze; ctx.globalAlpha=intensity;
    ctx.fillRect(x-r*1.65,y-r*1.65,r*3.3,r*3.3);

    for (let j=0;j<3;j++) {
      const path=paths[j], colour=ink[j], b=j*tau/3;
      ctx.strokeStyle=colour;
      for(let row=0;row<cols;row++) {
        const q=row/(cols-1)*2-1;
        const rim=row===0||row===cols-1;
        ctx.globalAlpha=intensity*(rim?.83:.065+.14*(.5+.5*cos(6*q+phase)));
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
        ctx.globalAlpha=intensity*(.32+.29*cos(i*138.7+phase));
        ctx.fillRect(px+q*dx+sin(i*32)*2,py+q*dy+cos(i*37)*2,1.25,1.25);
      }
      const at=(.5+.48*sin(phase*.63+b))*N;
      const k=Math.floor(at), a=path[k], c=path[k+1];
      ctx.globalAlpha=intensity;
      glow(ctx,mix(a[0],c[0],at-k),mix(a[1],c[1],at-k),Math.min(37,r*.23),colour);
    }
    if (pose.globe>0) {
      ctx.strokeStyle=ink[0];
      ctx.globalAlpha=intensity*pose.globe*.72;
      ctx.lineWidth=1;
      for(const lat of [-.6,0,.6]) {
        const radius=r*Math.sqrt(1-lat*lat);
        ctx.beginPath();
        ctx.ellipse(x,y+lat*r,radius,radius*.14,0,0,tau);
        ctx.stroke();
      }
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
      if (name==='return') {
        slots.push({el:host,name});
        continue;
      }
      const el=document.createElement('div');
      el.className='journey-slot'; el.dataset.figure=name;
      el.setAttribute('aria-hidden','true');
      host.prepend(el);
      let caption;
      if (captions[name]) {
        caption=document.createElement('span');
        caption.className='journey-caption';
        el.append(caption);
      }
      slots.push({el,name,caption,pin:host.closest('.story,.hpin'),dark:!!host.closest('.is-dark')});
    }
    const logo=slots.find(slot=>slot.name==='return')?.el;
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
    function paint(view,light,draw) {
      const {exit,cx,cy}=view;
      if (!exit && !active) return;
      active=exit>0;
      ctx.clearRect(0,0,w,h);
      if (!active) return;
      const bottom=Math.max(0,document.documentElement.scrollHeight-innerHeight-scrollY);
      const phase=scrollY/Math.max(h,480)*3;
      const scenes=slots.map(slot=>station(slot,h,bottom));
      let i=0;
      while(i<scenes.length-1 && scenes[i+1].start<=0) i++;
      const a=scenes[i], b=a.end<0 && i+1<scenes.length ? scenes[i+1] : a;
      const pose=flight(a,b,w,h,phase);
      if (exit<.9) {
        ctx.save();
        ctx.translate(cx,cy);
        draw(ctx,{...view,paths:pose.paths,drift:0},1,light);
        ctx.restore();
      }
      const arrival=a.name==='return' ? 1 : b.name==='return' ? pose.f : 0;
      const land=ease(.76,.962,arrival);
      // Draw the folded petals until they coincide with the real image.
      // Uncover the lettering to their right and leave the link clickable.
      const reveal=ease(.94,1,arrival);
      logo?.style.setProperty('--unrevealed',(100-100*reveal)+'%');
      // Soften the strands before the caption or body copy reaches them.
      const gap=a===b ? 0 : Math.min(-a.end,b.start);
      const backdrop=b.name==='return' ? 0 : ease(.015,.24,gap/h);
      const strength=ease(.42,.81,exit)*(1-land)*(1-.28*pose.travel)*(1-.78*backdrop);
      if(strength>0) render(ctx,pose,phase,light && !(pose.f<.5?a:b).dark,strength);
      if(land>0 && reveal<1) {
        ctx.save();
        // Follow the moving link before the image starts to unroll.
        const dock=ease(.76,.94,arrival);
        ctx.translate(mix(pose.x,b.x,dock),mix(pose.y,b.logoY,dock));
        const r=mix(pose.r,b.r,dock);
        draw(ctx,{...view,r,exit:0,fill:land*(1-ease(.28,.42,reveal))},0,light);
        ctx.restore();
      }
    }
    return {resize,paint};
  };
})();
