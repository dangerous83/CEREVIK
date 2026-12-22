/* The living light on the homepage stage, drawn with WebGL.
   Intro: will-o'-wisps circle the symbol and shed sparks in a dim mist.
   Hero: the lettering is made of particles. Pointing at a destination
   pulls them into a figure for that page, pointing at the letters stirs them. */
(() => {
  'use strict';
  const {sin,cos,PI,min,max,abs,sqrt,exp,floor,random}=Math, TAU=2*PI;
  const clamp=t=>min(1,max(0,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
  const WISPS=9, TRAIL=120, SPARKS=26, MOTES=240, LINKS=6, STRAND=84;
  const STRIDE=5;

  // ── Figures ───────────────────────────────────────────────────────────────
  // Each figure is a list of weighted lines, triangles and dots in a unit
  // space. The same particles are dealt out across it by length and area.
  const line=(a,b,weight=1,spread=.012)=>({
    size:Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*weight,
    at:()=>{ const t=random(); return a.map((v,k)=>mix(v,b[k],t)+(random()-.5)*spread); }
  });
  const curve=(f,length,spread=.014)=>({size:length, at:()=>f(random()).map(v=>v+(random()-.5)*spread)});
  const face=(a,b,c,weight=.5)=>({
    size:weight,
    at:()=>{ let u=random(),v=random(); if(u+v>1){u=1-u;v=1-v;} return a.map((p,k)=>p+(b[k]-p)*u+(c[k]-p)*v); }
  });
  const loop=(pts,weight,spread)=>pts.map((p,i)=>line(p,pts[(i+1)%pts.length],weight,spread));
  const rect=(x0,y0,x1,y1,z,weight=1)=>loop([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],weight);
  const panel=(x0,y0,x1,y1,z,weight)=>[face([x0,y0,z],[x1,y0,z],[x0,y1,z],weight),face([x1,y1,z],[x1,y0,z],[x0,y1,z],weight)];
  const ring=(r,z,weight=1,spread)=>curve(t=>[r*cos(t*TAU),r*sin(t*TAU),z],TAU*r*weight,spread);

  const FIGURES={
    // Lens iris, for the AI films
    iris() {
      const parts=[ring(1.08,.1,1),ring(1,0,1.4),ring(1.08,-.12,.6),ring(.93,.05,.5)];
      for(let k=0;k<7;k++) {
        const a=k*TAU/7, on=(r,t,z)=>[r*cos(t),r*sin(t),z];
        const outer=on(.96,a,.06), inner=on(.4,a+1.02,-.1), next=on(.96,a+TAU/7,.06);
        parts.push(line(outer,inner,2.1,.01),line(inner,on(.4,a+1.02+TAU/7,-.1),1.6,.01),face(outer,next,inner,.62));
      }
      return parts;
    },
    // The three petals, with a little volume
    petals() {
      const at=(j,u)=>window.CEREVIK.petal(j,u);
      const parts=[];
      for(let j=0;j<3;j++) {
        parts.push(curve(t=>at(j,t),3.4,.012));
        parts.push({size:3.1,at:()=>{
          const u=sqrt(random())*.5, v=random(), a=at(j,.5-u), b=at(j,.5+u);
          return [mix(a[0],b[0],v),mix(a[1],b[1],v),.3*sin(v*PI)*sin(u*TAU)*(j-1||.6)];
        }});
      }
      return parts;
    },
    // Three browser windows in depth
    windows() {
      const parts=[];
      [[-.34,-.24,-.62,.55],[0,0,0,.75],[.34,.24,.62,1.5]].forEach(([x,y,z,w])=>{
        const X0=x-1,X1=x+1,Y0=y-.64,Y1=y+.64;
        parts.push(...rect(X0,Y0,X1,Y1,z,w),line([X0,Y0+.17,z],[X1,Y0+.17,z],w),...panel(X0,Y0,X1,Y1,z,.3*w));
        for(let k=0;k<3;k++) parts.push(curve(t=>[X0+.12+k*.1+.026*cos(t*TAU),Y0+.085+.026*sin(t*TAU),z],.2*w,.012));
        if(w>1) {
          parts.push(...rect(X0+.14,Y0+.34,x-.05,Y1-.16,z,1.1),...panel(X0+.14,Y0+.34,x-.05,Y1-.16,z,.85));
          [.8,.62,.7,.36].forEach((len,k)=>parts.push(line([x+.12,Y0+.4+k*.17,z],[x+.12+len,Y0+.4+k*.17,z],1.7,.024)));
        }
      });
      return parts;
    },
    // A connected lattice, for the platforms
    lattice() {
      const parts=[], g=[-.72,0,.72];
      for(const x of g) for(const y of g) for(const z of g) {
        const p=[x,y,z];
        parts.push({size:.62,at:()=>{ const r=.075*random()**.5,a=random()*TAU,b=random()*PI; return [x+r*cos(a)*sin(b),y+r*sin(a)*sin(b),z+r*cos(b)]; }});
        for(let k=0;k<3;k++) if(p[k]<.5) { const q=[...p]; q[k]+=.72; parts.push(line(p,q,abs(x)+abs(y)+abs(z)>1.4?1:.4,.008)); }
      }
      return parts;
    },
    // A turning gallery
    gallery() {
      const parts=[], n=7;
      for(let k=0;k<n;k++) {
        const a=k*TAU/n, half=.36;
        const at=(s,y)=>[1.12*sin(a)+s*cos(a),y,1.12*cos(a)-s*sin(a)];
        const c=[at(-half,-.52),at(half,-.52),at(half,.52),at(-half,.52)];
        parts.push(...loop(c,1.15,.01),face(c[0],c[1],c[3],.36),face(c[2],c[1],c[3],.36));
      }
      return parts;
    },
    // A paper plane, for the brief
    plane() {
      const nose=[1.12,-.5,0], left=[-1.02,-.1,-.7], right=[-1.02,-.1,.7], fold=[-.74,.14,0], keel=[-.52,.6,0];
      const parts=[...loop([nose,left,fold],1.5),...loop([nose,right,fold],1.5),...loop([nose,fold,keel],1.5),
        face(nose,left,fold,1.5),face(nose,right,fold,1.5),face(nose,fold,keel,1)];
      for(let k=0;k<3;k++) parts.push(curve(t=>[-.95-t*1.1,.2+k*.13+.09*sin(t*5+k),(k-1)*.34],.5,.02));
      return parts;
    }
  };
  // Rest angle, sway and constant turn of each figure, in radians.
  const MOTION={
    iris:{yaw:-.5,sway:.34,pitch:.16,roll:.22}, petals:{yaw:0,sway:.55,pitch:.05},
    windows:{yaw:.5,sway:.2,pitch:-.16,scale:.8}, lattice:{yaw:.5,turn:.34,pitch:.42,scale:.84},
    gallery:{yaw:0,turn:.42,pitch:-.2,scale:.84}, plane:{yaw:.36,sway:.3,pitch:.16,bob:.07}
  };
  function deal(parts,n) {
    const total=parts.reduce((sum,p)=>sum+p.size,0), out=new Float32Array(n*3);
    let i=0, carry=0;
    for(const part of parts) {
      carry+=part.size/total*n;
      for(;i<carry && i<n;i++) out.set(part.at(),i*3);
    }
    for(;i<n;i++) out.set(parts[0].at(),i*3);
    // Shuffle so neighbours in the lettering scatter across the figure.
    for(let k=n-1;k>0;k--) {
      const j=floor(random()*(k+1));
      for(let c=0;c<3;c++) { const t=out[k*3+c]; out[k*3+c]=out[j*3+c]; out[j*3+c]=t; }
    }
    return out;
  }
  function letters(n) {
    const mask=document.createElement('canvas'); mask.width=752; mask.height=94;
    const m=mask.getContext('2d'); const inside=[];
    window.CEREVIK.lettering.forEach(path=>m.fill(path));
    let px; try { px=m.getImageData(0,0,752,94).data; } catch { return null; }
    for(let k=0;k<752*94;k++) if(px[k*4+3]>127) inside.push(k);
    const out=new Float32Array(n*2);
    for(let i=0;i<n;i++) {
      const k=inside[floor(random()*inside.length)];
      out[2*i]=((k%752)+random())/752-.5; out[2*i+1]=(floor(k/752)+random()-47)/752;
    }
    return out;
  }

  // ── Shaders ───────────────────────────────────────────────────────────────
  const POINT_V=`attribute vec4 a; attribute float hue; uniform vec2 view; uniform float dpr;
varying float vA; varying float vH; varying float vS;
void main(){ gl_Position=vec4(a.x/view.x*2.-1.,1.-a.y/view.y*2.,0.,1.); gl_PointSize=max(1.,a.z*dpr);
vA=a.w*min(1.,a.z*dpr); vH=hue; vS=a.z; }`;
  const POINT_F=`precision mediump float; varying float vA; varying float vH; varying float vS; uniform float light;
void main(){ float d=length(gl_PointCoord-.5)*2.; float soft=max(0.,1.-d);
float f=vS>9. ? soft*soft*soft : smoothstep(0.,.75,soft);
vec3 dark=vH<.5 ? mix(vec3(.02,.55,.42),vec3(.32,.95,.76),vH*2.) : mix(vec3(.32,.95,.76),vec3(.93,1.,.97),vH*2.-1.);
vec3 day=mix(vec3(.02,.62,.48),vec3(0.,.27,.22),vH);
float A=f*vA; gl_FragColor=light>.5 ? vec4(day*A,A) : vec4(dark*A,A*.55); }`;
  const QUAD_V=`attribute vec2 a; varying vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;
  const MIST_F=`precision highp float; varying vec2 uv; uniform float t; uniform float aspect; uniform vec2 core; uniform vec2 ptr;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
mat2 R=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){ float s=0.,k=.5; for(int i=0;i<4;i++){ s+=k*n(p); p=R*p*2.03+17.1; k*=.5; } return s; }
void main(){ vec2 p=vec2(uv.x*aspect,uv.y); vec2 q=vec2(fbm(p*1.7+t*.035),fbm(p*1.7-t*.028+9.));
float m=fbm(p*2.1+q*1.9+vec2(t*.03,-t*.02)); m=smoothstep(.36,.95,m);
float c=exp(-dot(p-core*vec2(aspect,1.),p-core*vec2(aspect,1.))*4.2);
float g=exp(-dot(p-ptr*vec2(aspect,1.),p-ptr*vec2(aspect,1.))*9.);
gl_FragColor=vec4(m*(.12+.5*c+.4*g),0.,0.,1.); }`;
  const SHOW_F=`precision mediump float; varying vec2 uv; uniform sampler2D map; uniform float power; uniform float light;
float r(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
void main(){ float m=texture2D(map,uv).r*power+(r(gl_FragCoord.xy)-.5)*.012; m=max(0.,m);
gl_FragColor=light>.5 ? vec4(vec3(.02,.55,.42)*m*.3,m*.3) : vec4(vec3(.01,.36,.28)*m,m*.18); }`;

  window.CEREVIK.field=canvas=>{
    const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});
    if(!window.CEREVIK.lettering) return null;
    // Browsers without WebGL draw the same scene with fewer points in Canvas 2D.
    const flat=gl ? null : canvas.getContext('2d');
    if(!gl && !flat) return null;
    const program=(v,f)=>{
      const p=gl.createProgram();
      for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]) {
        const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); gl.attachShader(p,s);
      }
      gl.linkProgram(p);
      return gl.getProgramParameter(p,gl.LINK_STATUS) ? p : null;
    };
    let kit, w=1,h=1,dpr=1, lost=false;
    function build() {
      const points=program(POINT_V,POINT_F), mist=program(QUAD_V,MIST_F), show=program(QUAD_V,SHOW_F);
      if(!points || !mist || !show) return false;
      const u=(p,...names)=>Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]));
      const quad=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const tex=gl.createTexture(), fb=gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D,tex);
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
      gl.enable(gl.BLEND);
      kit={points,mist,show,quad,tex,fb,buffer:gl.createBuffer(),up:u(points,'view','dpr','light'),um:u(mist,'t','aspect','core','ptr'),us:u(show,'map','power','light'),
        aPoint:gl.getAttribLocation(points,'a'),aHue:gl.getAttribLocation(points,'hue'),aMist:gl.getAttribLocation(mist,'a'),aShow:gl.getAttribLocation(show,'a')};
      return true;
    }
    if(gl && !build()) return null;
    canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); lost=true; });
    canvas.addEventListener('webglcontextrestored',()=>{ lost=!build(); if(!lost) resize(w,h); });

    // Particle state lives on the CPU so a change of mind mid-morph stays smooth.
    let N=0, home, X,Y,Z,VX,VY,VZ,R1,R2, data, shapes={}, seeded=false;
    function populate(n) {
      N=n; home=letters(n); shapes={}; seeded=false;
      [X,Y,Z,VX,VY,VZ,R1,R2]=Array.from({length:8},()=>new Float32Array(n));
      for(let i=0;i<n;i++) { R1[i]=random(); R2[i]=random(); }
      data=new Float32Array((n+LINKS*STRAND+WISPS*(TRAIL+SPARKS+1)+MOTES)*STRIDE);
    }
    const motes=Array.from({length:MOTES},()=>[random(),random(),random(),random()]);
    const heads=Array.from({length:WISPS},()=>({x:0,y:0,z:0}));
    function resize(width,height) {
      w=width; h=height;
      if(flat) {
        canvas.width=w; canvas.height=h;
        const few=w<740?2600:6200;
        if(few!==N) populate(few);
        return;
      }
      dpr=min(window.devicePixelRatio||1,w<740?1.75:1.5,2300/w);
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
      kit.mw=max(32,Math.round(w/9)); kit.mh=max(32,Math.round(h/9));
      gl.bindTexture(gl.TEXTURE_2D,kit.tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,kit.mw,kit.mh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,kit.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,kit.tex,0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      const n=w<740?8000:19000;
      if(n!==N) populate(n);
    }

    let count=0;
    const put=(x,y,size,alpha,hue)=>{
      if(alpha<.004) return;
      const k=count++*STRIDE;
      data[k]=x; data[k+1]=y; data[k+2]=size; data[k+3]=alpha; data[k+4]=hue;
    };

    // A wisp follows a closed formula, so its trail is simply its own past.
    const spot=[0,0,0];
    function wisp(i,t,s) {
      const a=i*2.399, pace=.34+.1*sin(i*1.7), way=i%3===1?-1:1;
      const th=way*(t*pace+.5*sin(t*.31+a))+a;
      const R=s.r*(1.12+.42*sin(t*.23+a*1.7)+.16*sin(t*.71+a));
      const tilt=a*.9+.3*sin(t*.13+i), flat=.42+.3*sin(a*2.1+t*.17);
      const u=R*cos(th), v=R*flat*sin(th);
      let x=s.cx+u*cos(tilt)-v*sin(tilt)+s.r*.07*sin(t*2.3+a);
      let y=s.cy+(u*sin(tilt)+v*cos(tilt))*.86+s.r*.09*sin(t*1.7+a*2);
      const pull=s.lure*(.1+.24*((i*.37)%1));
      x+=(s.px-x)*pull; y+=(s.py-y)*pull;
      spot[0]=x; spot[1]=y; spot[2]=sin(th);
      return spot;
    }
    function intro(s,power) {
      const t=s.t;
      const veil=(x,y,z)=>z<0 && Math.hypot(x-s.cx,y-s.cy)<s.r*.95 ? mix(1,.1,min(1,-z*4)) : 1;
      for(let i=0;i<WISPS;i++) {
        const big=.7+.5*((i*.618)%1), beat=.75+.25*sin(t*2.1+i*1.9);
        for(let k=TRAIL-1;k>=0;k--) {
          const q=k/TRAIL, [x,y,z]=wisp(i,t-k*.0165,s);
          const near=1+.35*z;
          put(x,y,(1.3+5.6*(1-q)**1.5)*big*near,(1-q)**1.8*.34*power*veil(x,y,z),.95-q*.85);
        }
        const [x,y,z]=wisp(i,t,s); const o=veil(x,y,z), near=1+.3*z;
        heads[i].x=x; heads[i].y=y; heads[i].z=z; heads[i].power=beat*power;
        put(x,y,92*big*near,.34*beat*o*power,.42);
        put(x,y,26*big*near,.5*beat*o*power,.7);
        for(let k=0;k<SPARKS-1;k++) {
          const seed=(k*.618+i*.377)%1, age=(t*.24+seed)%1;
          const [bx,by,bz]=wisp(i,t-age*4.2,s);
          const a=seed*61+i*7, d=age*s.r*.34;
          const X0=bx+cos(a)*d*(.4+seed), Y0=by+sin(a*1.3)*d*.5-age*age*s.r*.2;
          put(X0,Y0,1.3+1.6*seed,(1-age)**2*(.45+.45*sin(t*9+a))*power*veil(X0,Y0,bz),.62+.38*seed);
        }
      }
    }
    function drift(s,power) {
      for(const [a,b,c,d] of motes) {
        const x=((a+s.t*.004*(c-.5)+.02*sin(s.t*.2+d*9))%1+1)%1*w;
        const y=((b-s.t*.006*(.3+c))%1+1)%1*h;
        put(x,y,.8+1.7*d*d,(.09+.3*max(0,sin(s.t*(.5+c)+d*TAU)))*power,.35+.5*c);
      }
    }

    function strands(s,power) {
      const f=s.figure;
      s.anchors.forEach((a,i)=>{
        const on=i===s.active, target=on?f:s.word;
        const ex=on?f.x:s.word.x+(a.x-s.word.x)*.62, ey=on?f.y+f.r*.5:s.word.y+s.word.width*.075;
        for(let k=0;k<STRAND;k++) {
          const u=(k/STRAND+s.t*(on?.055:.012))%1, v=1-u;
          const c1x=a.x, c1y=a.y-(a.y-ey)*.55, c2x=mix(ex,a.x,on?.25:.8), c2y=ey+(a.y-ey)*.35;
          const x=v*v*v*a.x+3*v*v*u*c1x+3*v*u*u*c2x+u*u*u*ex+sin(u*9+s.t*1.4+i)*3*sin(u*PI);
          const y=v*v*v*a.y+3*v*v*u*c1y+3*v*u*u*c2y+u*u*u*ey;
          // Keep the light away from the copy it passes.
          const calm=y>s.text.top-14 && y<s.text.bottom+10 && abs(x-w/2)<s.text.half+30 ? .06 : 1;
          const pulse=max(0,1-abs(((u-s.t*(on?.7:.16)-i*.31)%1+1)%1-.5)*9);
          const fade=sin(min(1,u*1.05)*PI)**.6;
          put(x,y,on?2+2.4*pulse:1.5+1.9*pulse,((on?.6:.3)+pulse*(on?.7:.5))*fade*calm*power*(target?1:0),.45+.55*pulse);
        }
      });
    }

    const step={hole:0};
    function lettersAndFigures(s,power) {
      const f=s.figure, name=f.name, pts=name && (shapes[name] ||= deal(FIGURES[name](),N));
      const mo=name?MOTION[name]:{};
      const t=s.t, T=s.since;
      const yaw=(mo.yaw||0)+(mo.sway||0)*sin(T*.8)+(mo.turn||0)*T+s.nx*.4, pitch=(mo.pitch||0)+s.ny*.26+.05*sin(T*.6), roll=(mo.roll||0)*T;
      const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
      const scale=f.r*(mo.scale||1), bob=(mo.bob||0)*f.r*sin(T*1.6);
      const warp=1+s.warp*s.warp*9, dt=min(s.dt,1/30);
      const {x:wx,y:wy,width:ww}=s.word;
      const reach=min(150,ww*.13), reach2=reach*reach;
      const stir=s.over*(name?.35:1);
      for(let i=0;i<N;i++) {
        const r1=R1[i], r2=R2[i];
        let tx,ty,tz=0;
        if(pts) {
          const k=i*3, a=pts[k],b=pts[k+1],c=pts[k+2];
          const x1=a*cr-b*sr, y1=a*sr+b*cr;
          const x2=x1*cy+c*sy, z2=c*cy-x1*sy;
          const y2=y1*cp-z2*sp; tz=y1*sp+z2*cp;
          const q=scale*warp/(1.9-min(1.4,tz*.42*warp**.3))*1.9;
          tx=f.x+x2*q; ty=f.y+y2*q+bob;
        } else {
          tx=wx+home[2*i]*ww; ty=wy+home[2*i+1]*ww;
          // Some of the light always lifts off the letters.
          if(r2>.84) {
            const lift=(t*(.08+.1*r1)+r1*7)%1;
            tx+=sin(t*.7+r1*40)*18*lift; ty-=lift*ww*.05*(r2>.94?1.9:1);
          }
        }
        if(!seeded) { X[i]=tx; Y[i]=ty; }
        const stiff=name?26+58*r1:30+46*r1, damp=2*sqrt(stiff)*.72;
        let bright=0;
        let ax=(tx-X[i])*stiff-VX[i]*damp, ay=(ty-Y[i])*stiff-VY[i]*damp;
        if(stir>.01) {
          const dx=X[i]-s.px, dy=Y[i]-s.py, d2=dx*dx+dy*dy;
          if(d2<reach2*1.6) {
            bright=exp(-d2/reach2*1.5)*stir*.6*r1;
            const d=sqrt(d2)+.01, push=exp(-d2/reach2*2.2)*stir*(1700+2600*r2);
            ax+=(dx/d*.62-dy/d*.9)*push; ay+=(dy/d*.62+dx/d*.9)*push;
          }
        }
        VX[i]+=ax*dt; VY[i]+=ay*dt; X[i]+=VX[i]*dt; Y[i]+=VY[i]*dt;
        Z[i]+=(tz-Z[i])*min(1,dt*7);
        const speed=min(1,(abs(VX[i])+abs(VY[i]))/620);
        const far=.5+.5*clamp(.5+Z[i]*.5);
        const flick=.72+.28*sin(t*(1.4+3*r2)+r1*TAU);
        let alpha=name ? (.2+.62*r2*r2)*far*flick : (r2>.84?.3*flick:.05);
        alpha=min(.95,alpha+bright+speed*(name?.2:.62))*(1-s.warp*.55);
        put(X[i],Y[i],(1+1.5*r2*r2+speed*.7)*(name?.8+.55*far:1)*(flat?1.2:1),alpha*power*(flat&&name?1.35:1),mix(.35+.5*r1,1,speed*.6));
      }
      seeded=true;
    }

    // ── Canvas 2D version ────────────────────────────────────────────────────
    // Small points are grouped by colour and strength, large ones are stamps.
    const HUES=4, LEVELS=10, bins=Array.from({length:HUES*LEVELS},()=>[]), stamps={};
    const tone=(hue,light)=>{
      const k=light ? [[5,158,122],[0,69,56]] : hue<.5 ? [[5,140,107],[82,242,194]] : [[82,242,194],[237,255,247]];
      const t=light ? hue : (hue*2)%1.0001;
      return k[0].map((v,i)=>Math.round(mix(v,k[1][i],t))).join(',');
    };
    function stamp(kind,hue,light) {
      const key=kind+hue+light;
      if(stamps[key]) return stamps[key];
      const c=document.createElement('canvas'), size=kind==='mist'?160:64, q=c.getContext('2d'); c.width=c.height=size;
      const g=q.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2), ink=tone(hue,light);
      const stops=kind==='dot' ? [[0,1],[.3,1],[1,0]] : kind==='mist' ? [[0,1],[.35,.55],[.7,.14],[1,0]] : [[0,1],[.12,.68],[.35,.27],[.65,.04],[1,0]];
      stops.forEach(([at,a])=>g.addColorStop(at,`rgba(${ink},${a})`));
      q.fillStyle=g; q.fillRect(0,0,size,size);
      return stamps[key]=c;
    }
    function drawFlat(s,strength) {
      const light=!!s.light;
      flat.globalCompositeOperation='source-over'; flat.globalAlpha=1;
      flat.clearRect(0,0,w,h);
      flat.globalCompositeOperation=light?'source-over':'lighter';
      const fog=stamp('mist',.2,light);
      for(let i=0;i<5;i++) {
        const R=min(w,h)*(.75+.3*sin(i*2.2)), a=i*1.7+s.t*.05*(i%2?1:-1);
        const x=s.cx+cos(a)*w*.27, y=s.cy+sin(a*1.3)*h*.24;
        flat.globalAlpha=strength*(light?.05:.06)*(.7+.3*sin(s.t*.4+i*2));
        flat.drawImage(fog,x-R,y-R*.7,R*2,R*1.4);
      }
      bins.forEach(b=>{ b.length=0; });
      for(let k=0;k<count*STRIDE;k+=STRIDE) {
        const size=data[k+2], alpha=data[k+3], hue=min(HUES-1,floor(data[k+4]*HUES));
        if(size>3.2) {
          flat.globalAlpha=min(1,alpha);
          flat.drawImage(stamp(size>9?'glow':'dot',(hue+.5)/HUES,light),data[k]-size/2,data[k+1]-size/2,size,size);
        } else bins[hue*LEVELS+min(LEVELS-1,floor(alpha*LEVELS))].push(k);
      }
      bins.forEach((bin,b)=>{
        if(!bin.length) return;
        flat.globalAlpha=min(1,(b%LEVELS+.6)/LEVELS*1.15);
        flat.fillStyle=`rgb(${tone((floor(b/LEVELS)+.5)/HUES,light)})`;
        for(const k of bin) { const d=max(1,data[k+2]*.82); flat.fillRect(data[k]-d/2,data[k+1]-d/2,d,d); }
      });
    }

    function frame(s) {
      if(lost || !N) return;
      count=0;
      if(s.intro>.002) { drift(s,s.intro*.9); intro(s,s.intro); }
      if(s.hero>.002) { drift(s,s.hero*.6); strands(s,s.hero); lettersAndFigures(s,s.hero); }
      else if(seeded && s.hero===0) seeded=false;
      const strength=max(s.intro,s.hero*.8), light=s.light?1:0;
      if(flat) return drawFlat(s,strength);
      gl.disable(gl.BLEND);
      gl.useProgram(kit.mist);
      gl.bindFramebuffer(gl.FRAMEBUFFER,kit.fb); gl.viewport(0,0,kit.mw,kit.mh);
      gl.uniform1f(kit.um.t,s.t+40); gl.uniform1f(kit.um.aspect,w/h);
      gl.uniform2f(kit.um.core,s.cx/w,1-s.cy/h);
      gl.uniform2f(kit.um.ptr,s.lure>.02?s.px/w:-3,1-s.py/h);
      gl.bindBuffer(gl.ARRAY_BUFFER,kit.quad);
      gl.enableVertexAttribArray(kit.aMist); gl.vertexAttribPointer(kit.aMist,2,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      if(light) gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE,gl.ONE);
      gl.useProgram(kit.show); gl.uniform1i(kit.us.map,0); gl.uniform1f(kit.us.power,strength); gl.uniform1f(kit.us.light,light);
      gl.bindTexture(gl.TEXTURE_2D,kit.tex);
      gl.enableVertexAttribArray(kit.aShow); gl.vertexAttribPointer(kit.aShow,2,gl.FLOAT,false,0,0);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.useProgram(kit.points);
      gl.uniform2f(kit.up.view,w,h); gl.uniform1f(kit.up.dpr,dpr); gl.uniform1f(kit.up.light,light);
      gl.bindBuffer(gl.ARRAY_BUFFER,kit.buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count*STRIDE),gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(kit.aPoint); gl.vertexAttribPointer(kit.aPoint,4,gl.FLOAT,false,STRIDE*4,0);
      gl.enableVertexAttribArray(kit.aHue); gl.vertexAttribPointer(kit.aHue,1,gl.FLOAT,false,STRIDE*4,16);
      gl.drawArrays(gl.POINTS,0,count);
    }
    function clear() { if(flat) { flat.clearRect(0,0,w,h); seeded=false; return; } if(lost) return; gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); seeded=false; }
    return {resize,frame,clear,heads};
  };
})();
