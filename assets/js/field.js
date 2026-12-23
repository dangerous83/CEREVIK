/* The loose light on the homepage stage: a particle simulation without any drawing.
   Intro: light streams into a seed; when it takes fire, will-o'-wisps fly out, circle the
   symbol and shed sparks. A hand on the petals raises pollen.
   Hero: the lettering is made of particles. Pointing at a destination
   pulls them into a figure for that page, pointing at the letters stirs them.
   stage-gl.js and stage-2d.js both draw the points this returns. */
(() => {
  'use strict';
  const {sin,cos,PI,min,max,abs,sqrt,exp,floor,random}=Math, TAU=2*PI;
  const clamp=t=>min(1,max(0,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
  const WISPS=9, TRAIL=120, SPARKS=26, MOTES=240, LINKS=6, STRAND=84, EMBERS=90, GUIDE=170, STREAMS=90, STREAK=22, POLLEN=420, WAND=96;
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

  window.CEREVIK.sparks=()=>{
    if(!window.CEREVIK.lettering) return null;
    // Particle state lives on the CPU so a change of mind mid-morph stays smooth.
    let N=0, home, X,Y,Z,VX,VY,VZ,R1,R2, data, shapes={}, seeded=false;
    function populate(n) {
      N=n; home=letters(n); shapes={}; seeded=false;
      [X,Y,Z,VX,VY,VZ,R1,R2]=Array.from({length:8},()=>new Float32Array(n));
      for(let i=0;i<n;i++) { R1[i]=random(); R2[i]=random(); }
      data=new Float32Array((n+LINKS*STRAND+WISPS*(TRAIL+SPARKS+2)+MOTES+EMBERS+GUIDE+STREAMS*STREAK+POLLEN+WAND+6)*STRIDE);
    }
    const motes=Array.from({length:MOTES},()=>[random(),random(),random(),random()]);
    const heads=Array.from({length:WISPS},()=>({x:0,y:0,z:0,power:0}));
    const streams=Array.from({length:STREAMS},()=>[random(),random(),random(),random()]);
    const [gx,gy,gu,gv,life,wane,seedling]=Array.from({length:7},()=>new Float32Array(POLLEN)), path=[]; let next=0;
    const embers=Array.from({length:EMBERS},()=>[random(),random(),random(),floor(random()*3)]);
    let w=1, h=1;
    function resize(width,height,n) {
      w=width; h=height;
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
      if(s.flight<9) {
        // Out of the seed when it takes fire.
        // While it waits they circle it closely.
        const b=s.flight+t-s.t-.1-i*.055, far=b>0?1-(1+2.3*b)*exp(-2.3*b):s.close*(1-ease(-.7,-.08,b)), x0=s.cx+s.r*.569, y0=s.cy+s.r*.146;
        x=x0+(x-s.cx)*far+(s.cx-x0)*far*far; y=y0+(y-s.cy)*far+(s.cy-y0)*far*far;
      }
      spot[0]=x; spot[1]=y; spot[2]=sin(th);
      return spot;
    }
    function intro(s,power) {
      const t=s.t;
      // Behind the petals a light grows dim little by little; it is never cut.
      const veil=(x,y,z)=>z<0 ? 1-.9*ease(1.18,.55,Math.hypot(x-s.cx,y-s.cy)/s.r)*ease(0,-.55,z) : 1;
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
    // Embers lift off the rims of the petals and burn out on the way up.
    function rise(s,power) {
      for(const [a,b,c,j] of embers) {
        const life=(s.t*(.07+.08*b)+a)%1, turn=floor(s.t*(.07+.08*b)+a);
        const [ex,ey]=window.CEREVIK.petal(j,(c+turn*.381)%1);
        const x=s.cx+ex*s.r+sin(s.t*(.8+b)+a*30)*s.r*.05*(1+life*2)+(a-.5)*life*s.r*.5;
        const y=s.cy+ey*s.r-life*s.r*(.35+.6*b);
        put(x,y,1+2.1*b*(1-life),sin(min(1,life*5)*PI/2)*(1-life)**1.6*.85*power,.55+.45*a);
      }
    }
    // Now and then one light falls from the core to the edge of the screen,
    // an invitation to scroll without a word.
    function guide(s,power) {
      const beat=(s.t+4.2)%7.4;
      for(let k=0;k<GUIDE;k++) {
        const t=(beat-k*.005)/1.5; if(t<=0 || t>=1) continue;
        const f=t*t*(3-2*t), q=k/GUIDE;
        const x=s.cx+s.r*.57*(1-f)**2+sin(f*5+1)*s.r*.05*(1-f), y=s.cy+s.r*.15+(h*1.02-s.cy-s.r*.15)*f;
        put(x,y,(1.2+3.4*(1-q)),(1-q)**1.6*.34*sin(t*PI)*power,.9-q*.6);
        if(!k) put(x,y,64,.3*sin(t*PI)*power,.5);
      }
    }
    // Fine streaks of light that fall into the seed.
    function inflow(s,power) {
      const x0=s.cx+s.r*.569, y0=s.cy+s.r*.146, reach=min(w,h)*.60;
      for(const [a,b,c,d] of streams) for(let k=0;k<STREAK;k++) {
        const t=(s.t*(.34+.30*b)+a)%1-k*.0034; if(t<=0) continue;
        const q=t*t, R=reach*(.30+.70*c)*(1-q)**1.35, th=d*TAU+q*2.4*(c>.5?1:-1);
        put(x0+cos(th)*R,y0+sin(th)*R*.82,(1.1+1.7*b)*(1-.03*k),min(1,sin(min(1,t*1.02)*PI)**1.1*1.25)*(1-k/STREAK)**1.6*.62*power,.4+.6*q);
      }
    }
    // Pollen: lifted by a hand or by the bloom, carried by a slow, turning wind.
    function emit(x,y,n,vx,vy,burst) {
      for(let k=0;k<n;k++) {
        const i=next++%POLLEN, a=random()*TAU, q=random();
        gx[i]=x+(random()-.5)*8; gy[i]=y+(random()-.5)*8; gu[i]=vx+cos(a)*burst*q; gv[i]=vy+sin(a)*burst*q; life[i]=1; wane[i]=1/(1.3+2.3*random()); seedling[i]=random();
      }
    }
    function pollen(s,power) {
      const dt=min(s.dt,1/25), drag=exp(-dt*1.9);
      for(let i=0;i<POLLEN;i++) {
        if(life[i]<=0) continue;
        life[i]-=dt*wane[i]; if(life[i]<=0) continue;
        const wind=sin(gx[i]*.009+s.t*.6+seedling[i]*3)+cos(gy[i]*.011-s.t*.45);
        gu[i]=gu[i]*drag+cos(wind*2.4)*58*dt; gv[i]=gv[i]*drag+(sin(wind*2.4)*46-34)*dt;
        gx[i]+=gu[i]*dt; gy[i]+=gv[i]*dt;
        const l=life[i], k=seedling[i], rise=min(1,(1-l)*9);
        put(gx[i],gy[i],(1.1+2.5*k*k)*(.55+.45*l),rise*l**1.25*(.62+.38*sin(s.t*(5+7*k)+k*40))*power,.55+.45*k);
        if(k>.86) put(gx[i],gy[i],20*k,rise*l*l*.20*power,.5);
      }
    }
    // The visitor's hand is a small light with a soft trail.
    function wand(s,power) {
      const last=path[0]||[s.wx,s.wy], gap=Math.hypot(s.wx-last[0],s.wy-last[1]), n=max(1,min(24,floor(gap/5)));
      for(let k=1;k<=n;k++) path.unshift([mix(last[0],s.wx,k/n),mix(last[1],s.wy,k/n)]);
      path.length=min(path.length,WAND);
      for(let k=path.length-1;k>0;k--) { const q=k/WAND; put(path[k][0],path[k][1],5.2*(1-q)**1.3+.8,(1-q)**2*.30*power,.95-.6*q); }
      put(s.wx,s.wy,104,.26*power,.42); put(s.wx,s.wy,30,.42*power,.72); put(s.wx,s.wy,7,.95*power,1);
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
        put(X[i],Y[i],(1+1.5*r2*r2+speed*.7)*(name?.8+.55*far:1)*s.grain,alpha*power*(name?s.gain:1),mix(.35+.5*r1,1,speed*.6));
      }
      seeded=true;
    }

    // Everything visible in this moment, as x, y, size, strength and hue.
    function step(s) {
      count=0;
      if(!N) return {data,count};
      s.grain??=1; s.gain??=1;
      const dust=max(s.air,0)+s.motes*.9; if(dust>.002) drift(s,min(1,dust));
      if(s.draw>.002) inflow(s,s.draw);
      if(s.embers>.002) { rise(s,s.embers); guide(s,s.embers); }
      if(s.intro>.002) intro(s,s.intro);
      if(s.rest>.002) pollen(s,s.rest);
      if(s.wand>.004) wand(s,s.wand); else path.length=0;
      if(s.hero>.002) { drift(s,s.hero*.6); strands(s,s.hero); lettersAndFigures(s,s.hero); }
      else if(seeded && s.hero===0) seeded=false;
      return {data:data.subarray(0,count*STRIDE),count};
    }
    return {resize,step,heads,emit,STRIDE};
  };
})();
