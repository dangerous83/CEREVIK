/* A single viewport canvas carries the three strands between section headings.
   Positions are measured once per layout and followed with the scroll offset,
   so a fast scroll never waits for the browser to recalculate the page.
   The strands are drawn on the graphics card, or with Canvas 2D as a fallback. */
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
  // In the order of the page: the light travels from one to the next.
  const stations=[
    ['.films-home .section-head','lens'], ['.capabilities .section-head','bloom'], ['.work-home .section-head','frames'], ['.intro__top','infinity'],
    ['.story__art','symbol'], ['.showreel .section-head','reel'], ['.hpin__head','process'],
    ['.platform-home__text','cube'], ['.clients-home .section-head','world'],
    ['.brief__text','send'], ['.faq-section__grid .section-head__meta','ask'],
    ['.footer-cta','heart'], ['.footer__logo img','return']
  ];

  // Keep a short line with each drawing. Pinned scenes change the line
  // with the form, using the same progress value as the geometry.
  const captions={
    infinity:['One idea can take many forms.'],
    lens:['People choose every shot.'],
    symbol:['Start with a question.', 'Connect the pieces.', 'Leave a mark.'],
    bloom:['Design, film and media grow together.'],
    reel:['Every frame has a job.'],
    process:['Write the brief.', 'Plan the shots.', 'Build the scene.', 'Find the cut.', 'Launch the film.'],
    frames:['One story, many formats.'],
    cube:['Your work travels with you.'],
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

  // Document position of an element, without any animation transform on it.
  const place=el=>{
    let x=0,y=0;
    for (let n=el; n; n=n.offsetParent) { x+=n.offsetLeft; y+=n.offsetTop; }
    return {x,y,w:el.offsetWidth,h:el.offsetHeight};
  };
  function survey(slot) {
    const {el,pin}=slot;
    if (slot.name==='return') { const b=el.getBoundingClientRect(); slot.box={x:b.left,y:b.top+scrollY,w:b.width,h:b.height}; return; }
    const sticky=pin?.firstElementChild;
    slot.pinned=!!sticky && getComputedStyle(sticky).position==='sticky' && pin.offsetHeight>sticky.offsetHeight;
    slot.box=place(el);
    if (slot.pinned) {
      // offsetTop of a stuck element moves with the page, so measure inside it.
      const frame=sticky.getBoundingClientRect(), own=el.getBoundingClientRect();
      slot.inner=own.top-frame.top; slot.box.x=own.left; slot.box.h=own.height; slot.box.w=own.width;
      slot.from=place(pin).y; slot.span=pin.offsetHeight-sticky.offsetHeight;
    }
  }

  // Times are distances from the viewport in CSS pixels. A sticky scene
  // occupies an interval, a normal heading has a short tracking interval.
  function station(slot,h,bottom,top) {
    const {name,caption,box,pinned}=slot;
    if(name==='return') {
      // The symbol occupies the first 268 pixels of the 1033px lockup.
      // Land while the brand column is visible, even in a tall mobile footer.
      const scale=box.w/1033, y=box.y-top+box.h/2, start=Math.min(bottom,y-h*.54);
      return {name,x:box.x+135*scale,y:y-Math.max(0,start),logoY:y,
        r:130*scale,start,end:start,t:1,dark:true};
    }
    const room=caption ? Math.min(46,box.h*.19) : 0, height=box.h-room;
    const x=box.x+box.w/2, r=Math.min(box.w*.32,height*.385,h*.26);
    const y=pinned ? slot.inner+height/2 : box.y-top+height/2;
    const start=pinned ? slot.from-top : y-h*.59;
    const end=pinned ? start+slot.span : y-h*.41;
    // Let a free-scrolling figure turn on approach and departure too.
    const t=pinned ? clamp(-start/(end-start)) : ease(-.05,1.05,1-y/h);
    // Track the caption until it fades, then ease into the travelling path.
    const offset=Math.max(start,Math.min(0,end));
    const follow=ease(.09,.36,Math.abs(offset)/h);
    const target=pinned ? y : y-offset*follow;
    if (caption) {
      const lines=pinned ? captions[name] : compactCaptions[name] || captions[name];
      const n=t*(lines.length-1), index=Math.round(n);
      const shown=((1-ease(.35,.5,Math.abs(n-index)))*(1-ease(.01,.13,Math.max(start,-end)/h))).toFixed(2);
      if (slot.line!==lines[index]) caption.textContent=slot.line=lines[index];
      if (slot.shown!==shown) caption.style.opacity=slot.shown=shown;
    }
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

  // ── Graphics card painter ─────────────────────────────────────────────────
  const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
  const LIB=`const float PI=3.14159265,TAU=6.28318531;const float N=${N}.;
uniform vec2 view;uniform float dpr,power,day,phase,T,R;uniform vec2 centre;uniform vec3 inks[3];
float hash(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float ease(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
vec4 clip(vec2 p){return vec4(p.x/view.x*2.-1.,1.-p.y/view.y*2.,0.,1.);}
`, PATH=`uniform sampler2D track;
vec4 at(float id,float u){float x=clamp(u,0.,1.)*N,i=floor(x);return mix(texelFetch(track,ivec2(int(i),int(id)),0),texelFetch(track,ivec2(int(min(i+1.,N)),int(id)),0),x-i);}
`;
  // rows>1: the ribbons. rows==1: soft light along both rims, then the globe.
  const LINE_V=HEAD+LIB+PATH+`uniform int rows;uniform float kind,globe;out float across,half_,strength;out vec3 ink;
void main(){
 int row=gl_InstanceID%rows,pid=gl_InstanceID/rows,i=gl_VertexID>>1;float side=(gl_VertexID&1)==0?-1.:1.,id=float(pid),u=float(i)/N;
 vec2 p,n;float q=0.;bool rim=false;
 if(kind>1.5){float lat=(id-1.)*.6,rr=R*sqrt(1.-lat*lat),a=u*TAU;p=centre+vec2(cos(a)*rr,lat*R+sin(a)*rr*.14);a+=.01;n=centre+vec2(cos(a)*rr,lat*R+sin(a)*rr*.14);half_=.55;strength=globe*.72;ink=inks[0];}
 else{
  q=float(row)/float(rows-1)*2.-1.;rim=row==0||row==rows-1;
  vec4 A=at(id,u),B=at(id,u<1.?u+1./N:u-1./N);p=A.xy+A.zw*q;n=B.xy+B.zw*q;if(u>=1.)n=2.*p-n;
  float run=fract(u*1.-T*(.05+.05*hash(float(row)+id*31.))+hash(float(row)*1.7+id*9.)),comet=exp(-run*11.);
  half_=kind>.5?11.:(rim?.66:.38);
  strength=kind>.5?.115:(rim?.86:.065+.15*(.5+.5*cos(6.*q+phase)))+comet*(rim?.35:.30);
  ink=mix(inks[pid],day>.5?inks[pid]:vec3(.93,1.,.98),kind>.5?0.:comet*.7);
 }
 vec2 t=n-p;t=length(t)>1e-4?normalize(t):vec2(1.,0.);across=side*(half_+1./dpr);
 gl_Position=clip(p+vec2(-t.y,t.x)*across);}`;
  const LINE_F=HEAD+`in float across,half_,strength;in vec3 ink;out vec4 o;uniform float dpr,day,power,kind;
void main(){float d=abs(across),a=kind>.5&&kind<1.5?pow(max(0.,1.-d/half_),2.4):clamp((half_-d)*dpr+.5,0.,1.);a*=strength*power;o=vec4(ink*a,day>.5?a:0.);}`;
  // Flecks of light on the surface, and the lettering as it lets go.
  const FLECK_V=HEAD+LIB+PATH+`in vec3 dest;uniform int cols;uniform float stream,word,lift,drift,leave;uniform vec2 from;out float strength;out vec3 ink;
void main(){
 int each=gl_VertexID;vec2 p;float s;
 if(stream<.5){
  int pid=each%3;float id=float(pid),k=float(each/3),h=hash(k+id*71.),h2=hash(k*1.7+id*13.);
  float u=fract(h+T*(.006+.02*h2)*(pid==1?-1.:1.));vec4 A=at(id,u);float q=sin(k*745.1+id*2.09)*1.42;
  p=A.xy+A.zw*q+vec2(sin(k*32.),cos(k*37.))*2.;float big=pow(h2,14.);
  strength=(.22+.32*(.5+.5*sin(T*(.6+2.*h2)+k)))+big*.6;s=1.15+big*2.6;ink=inks[pid];
 }else{
  int n=cols*(gl_VertexID/cols)*0+gl_VertexID,grid=cols;float g=dest.z;int col=n%grid;float u=float(col)/float(grid-1);
  int pid=int(floor(hash(float(n)*.37)*2.999));float id=float(pid),v=fract(g*57.3)*2.-1.,t=ease(.035+.15*u,.69+.12*u,leave),arc=sin(t*PI);
  vec4 A=at(id,u);float wave=sin(u*TAU+leave*4.+id*TAU/3.),a=t+.24*arc*(g-.5);
  p=vec2(mix(from.x+dest.x*word,A.x+A.z*v,a)+arc*v*12.,mix(from.y+dest.y*word-lift+drift,A.y+A.w*v,a)+arc*view.y*(.145*wave+.048*v+.065*(g-.5)));
  strength=(.30+.55*g*g)*ease(.025,.14,leave)*(1.-ease(.63,.9,leave));s=1.2+1.1*pow(g,5.);ink=inks[pid];
 }
 gl_PointSize=max(1.,s*dpr);strength*=min(1.,s*dpr);gl_Position=clip(p);}`;
  const DOT_F=HEAD+`in float strength;in vec3 ink;out vec4 o;uniform float day,power;
void main(){float d=length(gl_PointCoord-.5)*2.,a=(1.-smoothstep(.2,1.,d))*strength*power;o=vec4(ink*a,day>.5?a:0.);}`;
  // The travelling heads and the haze around the figure.
  const GLOW_V=HEAD+LIB+PATH+`out float strength,haze;out vec3 ink;
void main(){int k=gl_VertexID;haze=k==0?1.:0.;vec2 p=centre;float s=R*3.3;ink=inks[0];strength=.13;
 if(k>0){float id=float(k-1),b=id*TAU/3.;p=at(id,.5+.48*sin(phase*.63+b)).xy;s=min(74.,R*.46);strength=1.;ink=inks[k-1];}
 gl_PointSize=min(s*dpr,1000.);gl_Position=clip(p);}`;
  const GLOW_F=HEAD+`in float strength,haze;in vec3 ink;out vec4 o;uniform float day,power;
void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float f=1.-d,a=haze>.5?f*f:exp(-d*24.)*1.3+exp(-d*6.)*.42*f;a*=strength*power;
 vec3 c=haze>.5||day>.5?ink:mix(ink,vec3(1.),exp(-d*14.));o=vec4(c*a,day>.5?a:0.);}`;
  // The folded petals that land on the footer logo.
  const LAND_V=HEAD+LIB+`uniform sampler2D edges;out float u,v,wide;flat out int pid;
void main(){pid=gl_InstanceID==0?2:gl_InstanceID==1?0:1;int i=gl_VertexID>>1;u=float(i)/255.;
 vec4 e=texelFetch(edges,ivec2(i,pid),0);vec2 A=centre+e.xy*R,B=centre+e.zw*R;wide=length(B-A);float x=(gl_VertexID&1)==0?-1.:1.;
 float grow=1.+2.*(1./dpr)/max(wide,2.);v=x*grow;gl_Position=clip(mix(A,B,.5)+(B-A)*.5*v);}`;
  const LAND_F=HEAD+`in float u,v,wide;flat in int pid;out vec4 o;uniform float dpr,power;
vec3 ramp(vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){return u<.16?mix(a,b,u/.16):u<.48?mix(b,c,(u-.16)/.32):u<.82?mix(c,d,(u-.48)/.34):mix(d,e,(u-.82)/.18);}
void main(){vec3 c=pid==0?ramp(vec3(.278,.863,.718),vec3(.125,.706,.569),vec3(.388,.882,.769),vec3(.631,.949,.855),vec3(.753,.973,.910))
 :pid==1?ramp(vec3(.004,.451,.341),vec3(.027,.620,.502),vec3(.192,.773,.647),vec3(.475,.890,.788),vec3(.710,.969,.882))
 :ramp(vec3(0.,.467,.369),vec3(.016,.624,.506),vec3(.129,.765,.631),vec3(.322,.859,.729),vec3(.498,.914,.808));
 float a=clamp((1.-abs(v))*wide*.5*dpr+.5,0.,1.)*power;o=vec4(c*a,a);}`;

  function cardPainter(canvas) {
    const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true});
    if (!gl) return null;
    let kit, w=1, h=1, dpr=1, lost=false;
    const path=new Float32Array((N+1)*3*4);
    const COLS=300, ROWS=26, FLECKS=4200;
    function program(vs,fs) {
      const p=gl.createProgram();
      for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
        const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); gl.attachShader(p,s);
        if (window.CEREVIK.debug && !gl.getShaderParameter(s,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error('shader');
      const set={};
      for (let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++) {
        const {name,type}=gl.getActiveUniform(p,i), at=gl.getUniformLocation(p,name);
        set[name.replace('[0]','')]=type===gl.FLOAT?v=>gl.uniform1f(at,v):type===gl.FLOAT_VEC2?v=>gl.uniform2fv(at,v):type===gl.FLOAT_VEC3?v=>gl.uniform3fv(at,v):v=>gl.uniform1i(at,v);
      }
      return {p,use(...all) { gl.useProgram(p); for (const values of all) for (const k in values) set[k]?.(values[k]); }};
    }
    const table=(unit,width,height,data)=>{
      const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t);
      for (const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
      for (const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,width,height,0,gl.RGBA,gl.FLOAT,data); return t;
    };
    function build() {
      kit={line:program(LINE_V,LINE_F),fleck:program(FLECK_V,DOT_F),glow:program(GLOW_V,GLOW_F),land:program(LAND_V,LAND_F),plain:gl.createVertexArray(),grains:gl.createVertexArray()};
      table(0,N+1,3,path);
      const edge=new Float32Array(256*3*4);
      for (let id=0;id<3;id++) for (let i=0;i<256;i++) edge.set(window.CEREVIK.petalSides(id,i/255).flat(),(id*256+i)*4);
      table(1,256,3,edge);
      gl.bindVertexArray(kit.grains); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,window.CEREVIK.grains(COLS,ROWS),gl.STATIC_DRAW);
      const at=gl.getAttribLocation(kit.fleck.p,'dest'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at,3,gl.FLOAT,false,0,0);
      gl.bindVertexArray(null); gl.enable(gl.BLEND);
    }
    try { build(); } catch { return null; }
    canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); lost=true; });
    canvas.addEventListener('webglcontextrestored',()=>{ try { build(); lost=false; } catch { lost=true; } });
    const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
    const night=['#4affc9','#c8fff5','#1bdab8'].flatMap(hex), noon=['#008866','#024c46','#009c88'].flatMap(hex);
    return {
      live:true,
      resize(width,height,ratio) { w=width; h=height; dpr=ratio; canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr); },
      clear() { if (!lost) { gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); } },
      draw({pose,phase,light,strength,view,land,time}) {
        if (lost) return;
        gl.viewport(0,0,canvas.width,canvas.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
        for (let j=0;j<3;j++) for (let i=0;i<=N;i++) path.set(pose.paths[j][i],(j*(N+1)+i)*4);
        gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N+1,3,gl.RGBA,gl.FLOAT,path);
        const base={view:[w,h],dpr,power:strength,day:light?1:0,phase,T:time,R:pose.r,centre:[pose.x,pose.y],inks:light?noon:night,track:0,edges:1,globe:pose.globe};
        gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(kit.plain);
        const strips=(rows,kind,count)=>{ kit.line.use(base,{rows,kind}); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(N+1)*2,count); };
        if (strength>.004) {
          kit.glow.use(base); gl.drawArrays(gl.POINTS,0,1);
          strips(2,1,6); strips(pose.r<100?15:25,0,(pose.r<100?15:25)*3);
          if (pose.globe>.01) strips(1,2,3);
          kit.fleck.use(base,{stream:0,cols:COLS}); gl.drawArrays(gl.POINTS,0,FLECKS);
          kit.glow.use(base); gl.drawArrays(gl.POINTS,1,3);
        }
        if (view.exit<.9) {
          gl.bindVertexArray(kit.grains);
          kit.fleck.use(base,{power:1,stream:1,cols:COLS,word:view.word,lift:view.lift,drift:view.drift,leave:view.exit,from:[view.cx,view.cy]});
          gl.drawArrays(gl.POINTS,0,COLS*ROWS*3); gl.bindVertexArray(kit.plain);
        }
        if (land) { kit.land.use(base,{centre:[land.x,land.y],R:land.r,power:land.power}); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,512,3); }
        gl.bindVertexArray(null);
      }
    };
  }

  // ── Canvas 2D painter ─────────────────────────────────────────────────────
  function flatPainter(canvas) {
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if (!ctx) return null;
    const symbol=window.CEREVIK.prism?.();
    let w=1,h=1;
    return {
      resize(width,height,dpr) { w=width; h=height; canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); },
      clear() { ctx.clearRect(0,0,w,h); },
      draw({pose,phase,light,strength,view,land}) {
        ctx.clearRect(0,0,w,h);
        if (view.exit<.9 && symbol) { ctx.save(); ctx.translate(view.cx,view.cy); symbol(ctx,{...view,paths:pose.paths},1,light); ctx.restore(); }
        if (strength>0) render(ctx,pose,phase,light,strength);
        if (land && symbol) { ctx.save(); ctx.translate(land.x,land.y); symbol(ctx,{...view,r:land.r,exit:0,sway:0,fill:land.power},0,light); ctx.restore(); }
      }
    };
  }

  window.CEREVIK.journey=()=>{
    let canvas=document.createElement('canvas');
    let painter=cardPainter(canvas);
    if (!painter) { canvas=document.createElement('canvas'); painter=flatPainter(canvas); }
    if (!painter) return;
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
    let w,h,limit=0,enabled=false,active=false,unveiled='';
    function measure() {
      if (!enabled) return;
      slots.forEach(survey);
      limit=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    }
    function resize(on) {
      enabled=on;
      document.documentElement.classList.toggle('has-journey',on);
      canvas.hidden=!on;
      if(!on) return;
      w=canvas.clientWidth; h=canvas.clientHeight;
      painter.resize(w,h,Math.min(devicePixelRatio||1,2,2100/w));
      measure();
    }

    // Between scrolls the light keeps flowing along the strands.
    let raf=0, clock=0, last=0, scene=null, skip=false;
    const idle=stamp=>{
      raf=0;
      if (!scene || document.hidden) return;
      clock+=Math.min(.05,(stamp-last)/1000); last=stamp;
      if ((skip=!skip)) { compose(); }
      raf=requestAnimationFrame(idle);
    };
    const wake=()=>{ if (!raf && scene && painter.live && !document.hidden) { last=performance.now(); raf=requestAnimationFrame(idle); } };
    document.addEventListener('visibilitychange',wake);

    function compose() {
      const {view,light}=scene, top=window.CEREVIK.scroll?.y ?? scrollY;
      const phase=top/Math.max(h,480)*3+clock*.16;
      const list=slots.map(slot=>station(slot,h,limit-top,top));
      let i=0;
      while(i<list.length-1 && list[i+1].start<=0) i++;
      const a=list[i], b=a.end<0 && i+1<list.length ? list[i+1] : a;
      const pose=flight(a,b,w,h,phase);
      const arrival=a.name==='return' ? 1 : b.name==='return' ? pose.f : 0;
      const land=ease(.76,.962,arrival);
      // Draw the folded petals until they coincide with the real image.
      // Uncover the lettering to their right and leave the link clickable.
      const reveal=ease(.94,1,arrival), cover=(100-100*reveal).toFixed(1)+'%';
      if (logo && cover!==unveiled) logo.style.setProperty('--unrevealed',unveiled=cover);
      // Soften the strands before the caption or body copy reaches them.
      const gap=a===b ? 0 : Math.min(-a.end,b.start);
      const backdrop=b.name==='return' ? 0 : ease(.015,.24,gap/h);
      const strength=ease(.42,.81,view.exit)*(1-land)*(1-.28*pose.travel)*(1-.78*backdrop);
      // Follow the moving link before the image starts to unroll.
      const dock=ease(.76,.94,arrival);
      painter.draw({pose,phase,view,time:clock,strength,light:light && !(pose.f<.5?a:b).dark,
        land:land>0 && reveal<1 ? {x:mix(pose.x,b.x,dock),y:mix(pose.y,b.logoY,dock),r:mix(pose.r,b.r,dock),power:land*(1-ease(.28,.42,reveal))} : null});
    }
    function paint(view,light) {
      if (!enabled) return;
      if (!view) { if (active) { active=false; scene=null; painter.clear(); } return; }
      active=true; scene={view,light}; compose(); wake();
    }
    return {resize,paint,measure};
  };
})();
