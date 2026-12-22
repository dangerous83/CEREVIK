/* A still life you can light: brass coffee pot, cups, pomegranate and dates, traced ray by ray on the graphics card.
   The picture is grainy while the light moves and settles into a photograph when it rests.
   CEREVIK.still.create(canvas) → { set({ az, el, soft, warm, fill, gobo, shift, zoom, flip }), draw(moving, time), size(scale), passes, count, max, ready, failed } */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {}, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const VERT = '#version 300 es\nout vec2 vUv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const TRACE = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec2 vUv;out vec4 o;uniform sampler2D uPrev,uGobos;uniform vec2 uRes,uShift;uniform float uBlend,uZoom,uFlip,uGobo,uFill,uLens;uniform int uN,uDeep;uniform vec3 uL,uLx,uLy,uLe,uFd;
uvec2 S;uvec2 pcg(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
vec2 r2(){S=pcg(S);return vec2(S)*2.3283064365386963e-10;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 tw(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.53+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.2;}
const vec3 POT=vec3(.15,0.,-.35),CUP1=vec3(1.86,0.,.95),CUP2=vec3(2.62,0.,-.1),POM=vec3(-1.78,.71,-.05),HALF=vec3(-.86,.5,1.42),DISH=vec3(.86,0.,1.72);
const vec4 DT[6]=vec4[6](vec4(-.34,.05,.3,.235),vec4(.12,-.3,1.9,.235),vec4(.3,.22,-.5,.235),vec4(-.1,.38,2.7,.235),vec4(-.02,.03,1.05,.47),vec4(1.12,.5,2.2,.15));
const vec3 AR[6]=vec3[6](vec3(-.12,.075,1.98),vec3(-1.72,.075,1.62),vec3(-1.5,.075,2.02),vec3(-.36,.075,2.26),vec3(-1.98,.075,1.2),vec3(-.06,.075,1.62));
float pot(vec3 p){p.xz=tw(p.xz,-.34);float b=length(p-vec3(0.,1.78,0.))-2.12;if(b>.25)return b;float r=length(p.xz),y=p.y;
 float R=mix(mix(mix(1.,1.07,smoothstep(0.,.42,y)),.46,smoothstep(.42,1.66,y)),.7,smoothstep(1.66,2.32,y)),d=max((r-R)*.74,max(y-2.33,-y));
 float L=mix(.69,.085,smoothstep(2.28,3.,y));d=min(d,max((r-L)*.6,max(y-3.1,2.3-y)));
 d=min(d,length(vec2(r-.7,y-2.34))-.052);d=min(d,length(vec2(r-.465,y-1.66))-.036);d=min(d,length(vec2(r-1.01,y-.06))-.065);
 d=min(d,length(p-vec3(0.,3.15,0.))-.12);d=min(d,max(r-.06*clamp((3.62-y)/.4,0.,1.),max(y-3.62,3.2-y))*.9);
 vec2 q=vec2(-p.x,y)-vec2(.3,2.95);float a=clamp(atan(q.x,-q.y),.12,1.4),t=(a-.12)/1.28;vec2 P=1.36*vec2(sin(a),-cos(a));
 d=sm(d,length(vec3(q-P,p.z*1.4))*.76-mix(.35,.018,pow(t,.72)),.16);
 q=vec2(p.x,y)-vec2(.72,1.4);a=clamp(atan(q.y,q.x),-1.22,1.46);P=.92*vec2(cos(a),sin(a));d=sm(d,length(vec3(q-P,p.z*.74))*.9-.078-.022*cos(a*2.),.1);
 d=min(d,length(p-vec3(.86,2.42,0.))-.085);return d;}
vec2 cup(vec3 p){float b=length(p-vec3(0.,.32,0.))-.58;if(b>.2)return vec2(b,2.);float r=length(p.xz),y=p.y;vec2 a=vec2(.25,.07),e=vec2(.18,.56),q=vec2(r,y)-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.),w=length(q-e*h-vec2(.035*sin(h*3.14),0.))-.026;w=min(w,max(r-.25,abs(y-.05)-.045));float c=max(r-.375,abs(y-.43)-.012);return c<w?vec2(c,3.):vec2(w,2.);}
float pom(vec3 p){float b=length(p)-1.06;if(b>.2)return b;float an=atan(p.z,p.x),r=length(p.xz),d=(length(p*vec3(1.,1.05,1.))-.73-.02*cos(an*6.)*smoothstep(.1,.6,r))*.92,y=p.y-.66,c=max(abs(r-.15-.14*y)-.02,max(y-.2-.07*cos(an*6.),-y-.05));return sm(d,c*.75,.08);}
const vec3 CUT=vec3(.1,.62,.78);
vec2 map(vec3 p){vec2 r=vec2(p.z+8.,8.);vec2 q=abs(vec2(p.y+.3,p.z-1.6))-vec2(.26,5.46);float t=length(max(q,0.))+min(max(q.x,q.y),0.)-.04;if(t<r.x)r=vec2(t,7.);
 float B=length(max(abs(p-vec3(.2,1.8,.6))-vec3(3.3,1.95,1.95),0.));if(B>.35)return B<r.x?vec2(B,0.):r;
 float d=pot(p-POT);if(d<r.x)r=vec2(d,1.);vec2 c=cup(p-CUP1);if(c.x<r.x)r=c;c=cup(p-CUP2);if(c.x<r.x)r=c;
 vec3 u=p-POM;u.xy=tw(u.xy,.62);u.yz=tw(u.yz,.5);d=pom(u);if(d<r.x)r=vec2(d,4.);
 u=p-HALF;d=length(u)-.7;float k=dot(u,CUT);d=max(d,k);if(d<r.x)r=vec2(d,k>-.012?5.:4.);
 u=p-DISH;b2:{}float b=length(u-vec3(.1,.2,0.))-1.45;if(b>.2){if(b<r.x)r=vec2(b,0.);}else{float R=length(u.xz);vec2 w=vec2(R,u.y);d=max(R-.7,abs(u.y-.05)-.022);vec2 g=w-vec2(.68,.055),e=vec2(.24,.12);float h=clamp(dot(g,e)/dot(e,e),0.,1.);d=min(d,length(g-e*h)-.022);if(d<r.x)r=vec2(d,9.);
  for(int i=0;i<6;i++){vec3 v=u-vec3(DT[i].x,DT[i].w,DT[i].y);v.xz=tw(v.xz,DT[i].z);if(i==4)v.xy=tw(v.xy,.2);vec3 s=vec3(.36,.165,.165);float m=length(v/s),n=length(v/(s*s));d=m*(m-1.)/n;if(d<r.x)r=vec2(d*.9,6.);}}
 for(int i=0;i<6;i++){d=length((p-AR[i])*vec3(1.,1.,.86))-.075;if(d<r.x)r=vec2(d,10.);}return r;}
float march(vec3 a,vec3 d,float tm,out float id){float t=0.;id=0.;for(int i=0;i<120;i++){vec2 h=map(a+d*t);if(h.x<.0008*(1.+t*.25)){id=h.y;return t;}t+=h.x*.96;if(t>tm)break;}return 1e5;}
vec3 norm(vec3 p){vec3 n=vec3(0.);for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.);n+=e*map(p+e*.0012).x;}return normalize(n);}
vec3 seeds(vec2 p,out float bead){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 w=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),k=i+g,j=g+.5+.34*(vec2(hs(k),hs(k+9.1))-.5)*1.6-f;float d=dot(j,j);if(d<a){b=a;a=d;w=j;}else if(d<b)b=d;}bead=smoothstep(.02,.16,sqrt(b)-sqrt(a));return vec3(w,a);}
struct Mat{vec3 alb;float coat,rough;bool metal;};
Mat mat(float id,vec3 p,inout vec3 n){Mat m=Mat(vec3(.5),.04,.25,false);
 if(id<1.5||id>8.5&&id<9.5){vec3 q=p-(id<2.?POT:DISH);float an=atan(q.z,q.x);m.metal=true;m.alb=vec3(1.,.72,.33);m.rough=.12;if(id<2.){float y=q.y,b=smoothstep(.28,.34,y)*smoothstep(1.02,.96,y),v=(y-.32)/.66,w=abs(sin(an*9.)),h=smoothstep(.05,.0,abs(w-(1.-abs(v*2.-1.))*.96));h=max(h,smoothstep(.03,.0,abs(y-.3))+smoothstep(.03,0.,abs(y-1.)));h*=b;h+=smoothstep(.02,0.,abs(fract(y*9.)-.5)-.36)*smoothstep(1.86,1.92,y)*smoothstep(2.24,2.18,y)*.5;m.rough=mix(.12,.34,clamp(h,0.,1.));m.alb*=mix(1.,.5,clamp(h,0.,1.));}m.rough+=.05*fb(p.xy*9.);n=normalize(n+.012*(vec3(ns(p.xy*31.),ns(p.yz*31.),ns(p.zx*31.))-.5));}
 else if(id<2.5){vec3 q=p-(p.x>2.24?CUP2:CUP1);float y=q.y,an=atan(q.z,q.x);m.alb=vec3(.86,.83,.77);m.rough=.06;m.coat=.05;float g=smoothstep(.012,.0,abs(y-.632)-.014);float z=smoothstep(.01,.0,abs(y-.36-.07*abs(fract(an*2.228)-.5)*2.)-.012)*step(.3,length(q.xz));z=max(z,smoothstep(.008,0.,abs(y-.47)-.007)+smoothstep(.008,0.,abs(y-.28)-.007));z*=step(.33,length(q.xz)-.0);m.alb=mix(m.alb,vec3(.03,.16,.15),clamp(z,0.,1.));if(g>.5){m.metal=true;m.alb=vec3(.95,.7,.33);m.rough=.2;}}
 else if(id<3.5){m.alb=vec3(.035,.014,.006);m.rough=.03;m.coat=.05;}
 else if(id<4.5){vec3 q=p.x<-1.3&&p.z<1.?p-POM:p-HALF;float f=fb(q.xy*3.1+q.z*2.),g=fb(q.yz*11.+q.x*6.);m.alb=mix(vec3(.150,.008,.012),vec3(.250,.060,.022),smoothstep(.5,.9,f));m.alb*=.66+.6*g;m.alb=mix(m.alb,vec3(.15,.07,.035),smoothstep(.74,.86,g)*.6);m.rough=.24;m.coat=.05;n=normalize(n+.05*(vec3(ns(q.xy*17.),ns(q.yz*17.),ns(q.zx*17.))-.5));}
 else if(id<5.5){vec3 q=p-HALF,ax=normalize(cross(CUT,vec3(0.,1.,0.))),ay=cross(ax,CUT);vec2 c=vec2(dot(q,ax),dot(q,ay));float r=length(c),an=atan(c.y,c.x),b;vec2 cw=c+.05*(vec2(ns(c*6.),ns(c*6.+8.))-.5);an=atan(cw.y,cw.x);vec3 v=seeds(vec2(an*.0,0.)+cw*6.6,b);float wall=smoothstep(.017,.006,abs(sin(an*2.5+.9+.62*sin(an+1.)+.5*(ns(cw*5.)-.5)))*r*.4)*smoothstep(.6,.34,r);wall=max(wall,smoothstep(.06,.03,length(cw-vec2(.05,-.03))));wall=max(wall,smoothstep(.61,.635,r+.016*sin(an*9.)));b*=1.-wall;vec3 seed=mix(vec3(.30,.004,.010),vec3(.62,.022,.034),hs(floor(cw*6.6)));m.alb=mix(mix(vec3(.13,.006,.008),seed,b),vec3(.46,.32,.19),wall);m.alb=mix(m.alb,vec3(.46,.05,.04),smoothstep(.655,.675,r));m.rough=mix(.4,.05,b);m.coat=mix(.03,.06,b);n=normalize(n+(ax*v.x+ay*v.y)*-1.25*b);}
 else if(id<6.5){vec3 q=p-DISH;float f=ns(q.xz*vec2(9.,9.)+q.y*7.),g=ns(q.zx*22.+q.y*19.);m.alb=mix(vec3(.030,.008,.004),vec3(.105,.030,.009),f);m.rough=.16;m.coat=.05;n=normalize(n+.55*(vec3(ns(q.xz*16.+1.),ns(q.xz*16.+5.),ns(q.xy*16.+9.))-.5));}
 else if(id<7.5){float g=fb(vec2(p.x*.42+3.,p.z*3.4)),h=ns(vec2(p.x*1.6,p.z*42.)),k=fb(vec2(p.x*.9,p.z*1.1)+11.);m.alb=mix(vec3(.030,.013,.007),vec3(.088,.041,.019),g*.75+h*.25)*(.72+.5*k);m.alb*=1.-.55*smoothstep(.035,.0,abs(fract((p.z+.35)*.38)-.5)-.485+.0);m.rough=.27+.16*h;m.coat=.034;n=normalize(n+vec3(0.,0.,.03*(h-.5)));}
 else if(id<8.5){float f=fb(p.xy*.55+3.),g=fb(p.xy*2.3);m.alb=vec3(.040,.053,.044)*(.45+1.1*f)*(.82+.36*g);m.rough=1.;m.coat=0.;}
 else{m.alb=vec3(.34,.006,.012);m.rough=.05;m.coat=.06;}return m;}
vec3 env(vec3 d){float f=smoothstep(.62,.93,dot(d,uFd));return vec3(.010,.011,.013)+vec3(.018,.019,.021)*max(d.y,0.)+uFill*vec3(.74,.60,.45)*f;}
void main(){ivec2 px=ivec2(gl_FragCoord.xy);S=uvec2(px)+uvec2(uN*719,uN*1619);r2();vec2 base=vec2(pcg(uvec2(px)*7u+31u))*2.3283064365386963e-10;float fn=float(uN);vec2 l1=fract(base+fn*vec2(.7548776662,.5698402910)),l2=fract(base.yx+fn*vec2(.8191725134,.6710436067));
 vec2 c=(gl_FragCoord.xy+r2()-.5)/uRes*2.-1.;c-=uShift;c.x*=uRes.x/uRes.y*uFlip;
 vec3 eye=vec3(0.,3.05,15.),at=vec3(.12,1.5,0.),w=normalize(at-eye),u=normalize(cross(w,vec3(0.,1.,0.))),v=cross(u,w),d=normalize(w+(u*c.x+v*c.y)*uZoom);
 float ft=(length(at-eye)-.7)/dot(d,w);vec3 fp=eye+d*ft;float la=l2.x*6.2832;vec3 ro=eye+(u*cos(la)+v*sin(la))*sqrt(l2.y)*uLens;d=normalize(fp-ro);
 vec3 nL=-normalize(cross(uLx,uLy)),col=vec3(0.),thr=vec3(1.);float area=4.*length(uLx)*length(uLy),top=max(uLe.r,max(uLe.g,uLe.b));bool shiny=false,gold=false;
 for(int k=0;k<uDeep;k++){float id,t=march(ro,d,40.,id);
  float dn=dot(d,nL);if(shiny&&dn<-1e-4){float tl=dot(uL-ro,nL)/dn;if(tl>0.&&tl<t){vec3 h=ro+d*tl-uL;vec2 q=vec2(dot(h,uLx)/dot(uLx,uLx),dot(h,uLy)/dot(uLy,uLy));if(abs(q.x)<1.&&abs(q.y)<1.){vec3 add=thr*uLe*min(1.,(gold?3.4:26.)/top)*(1.15-.42*dot(q,q)*.5);col+=k>1?min(add,vec3(.8)):add;break;}}}
  if(t>1e4){col+=thr*env(d);break;}
  vec3 p=ro+d*t,n=norm(p);Mat m=mat(id,p,n);if(dot(n,d)>0.)n=normalize(n-1.02*dot(n,d)*d);vec3 q=p+n*.004;float cs=clamp(-dot(n,d),0.,1.),fr=pow(1.-cs,5.);vec2 x=r2();
  float f=m.metal?1.:m.coat+((id>6.5&&id<7.5?.16:.55)-m.coat)*fr*(1.-m.rough*.8),pw=1./(m.rough*m.rough*.9)-1.;vec3 F=m.metal?mix(m.alb,vec3(1.),fr*.7):vec3(f),rf=reflect(d,n);bool direct=m.coat>0.&&(uGobo>.5||!m.metal&&m.rough>.15);
  if(!m.metal||direct){vec2 s=k==0?l1:x;vec3 L=uL+uLx*(s.x*2.-1.)+uLy*(s.y*2.-1.)-q;float d2=dot(L,L),dl=sqrt(d2);L/=dl;float a=dot(n,L),b=-dot(L,nL);if(a>0.&&b>0.){float e;if(march(q,L,dl-.05,e)>1e4){float g=1.;if(uGobo>.5){vec3 gc=uL+nL*8.4*.40;float sg=dot(gc-q,nL)/-b;if(sg>0.){vec3 X=q+L*sg-gc;vec2 z=vec2(dot(X,normalize(uLx)),dot(X,normalize(uLy)))/5.+.5;g=(z.x<0.||z.x>1.||z.y<0.||z.y>1.)?0.:textureLod(uGobos,vec2((z.x+uGobo-1.)*.5,z.y),0.).r;}}
   vec3 E=uLe*(1.15-.42*dot(s*2.-1.,s*2.-1.)*.5)*b/d2*area*g;vec3 B=m.metal?vec3(0.):m.alb*.31831*a*(1.-f);if(direct)B+=F*min(pow(max(dot(rf,L),0.),min(pw,m.metal?90.:400.))*(min(pw,m.metal?90.:400.)+1.)*.159155,m.metal?2.4:40.);vec3 add=thr*E*B;col+=k>0?min(add,vec3(.55)):add;}}}
  if(k==uDeep-1){if(!m.metal)col+=thr*m.alb*vec3(.012,.013,.015);break;}
  float pr=m.metal?1.:clamp(f*2.4,.16,.75);vec2 y=r2();float ph=6.2832*y.x;
  if(m.coat>0.&&r2().x<pr||m.metal){vec3 r=rf;float ct=pow(1.-y.y*.98,m.rough*m.rough*.9),st=sqrt(max(0.,1.-ct*ct));vec3 a=normalize(cross(r,abs(r.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(r,a);r=normalize(r*ct+(a*cos(ph)+b*sin(ph))*st);if(dot(r,n)<0.)r=normalize(r-1.02*dot(r,n)*n);d=r;shiny=!direct;gold=m.metal||gold;thr*=F/pr;}
  else{float rr=sqrt(y.y);vec3 a=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(n,a);d=normalize(a*cos(ph)*rr+b*sin(ph)*rr+n*sqrt(1.-y.y));thr*=m.alb/(1.-pr);shiny=false;}
  ro=q;}
 col=min(col,vec3(9.));vec3 prev=texelFetch(uPrev,px,0).rgb;o=vec4(mix(prev,col,uBlend),1.);}`.replace('b2:{}', '');
  const SHOW = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uPic;uniform vec2 uRes,uPx;uniform float uSoft,uTime,uExp;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 tone(vec3 v){v*=uExp;v=v*(2.51*v+.03)/(v*(2.43*v+.59)+.14);return pow(clamp(v,0.,1.),vec3(1./2.2));}
void main(){vec3 c=tone(texture(uPic,vUv).rgb);if(uSoft>.02){vec3 s=c;float w=1.;for(int i=0;i<16;i++){float a=float(i)*2.39996,r=sqrt(float(i)+.7)*1.05*uSoft;vec3 k=tone(texture(uPic,vUv+vec2(cos(a),sin(a))*r*uPx).rgb);float g=exp(-dot(k-c,k-c)*mix(3.,14.,1.-uSoft));s+=k*g;w+=g;}c=s/w;}
vec2 q=vUv*2.-1.;c*=1.-.24*dot(q*vec2(.7,.75),q*vec2(.7,.75));c+=(h(gl_FragCoord.xy+fract(uTime)*57.)-.5)*.022;o=vec4(c,1.);}`;

  /** What stands between the light and the table: a lattice of eight-pointed stars, or palm leaves. */
  function gobos() {
    const k = document.createElement('canvas'), c = k.getContext('2d'), S = 768; k.width = S * 2; k.height = S; c.fillStyle = '#000'; c.fillRect(0, 0, S * 2, S); c.save(); c.beginPath(); c.rect(0, 0, S, S); c.clip(); c.fillStyle = '#fff'; const N = 11, s = S / N; // stars and the crosses between them, as in a carved screen
    for (let y = -1; y <= N; y++) for (let x = -1; x <= N; x++) { c.save(); c.translate((x + .5) * s, (y + .5) * s); const R = s * .385; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? R * .765 : R; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.translate(s / 2, s / 2); c.beginPath(); const q = s * .27; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + Math.PI / 8 * 0, r = i % 4 === 0 ? q : i % 4 === 2 ? q * .34 : q * .52; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); } c.restore();
    c.save(); c.beginPath(); c.rect(S, 0, S, S); c.clip(); c.translate(S, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, S, S); c.fillStyle = c.strokeStyle = '#000'; c.lineCap = 'round'; c.scale(S / 512, S / 512); for (const [x, y, a, l] of [[-30, 90, .5, 470], [540, 40, 2.6, 440], [-20, 420, -.25, 380], [530, 470, 3.6, 400], [230, -40, 1.5, 260]]) { c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .12, l, 10); c.stroke(); for (let i = 2; i < 22; i++) for (const m of [-1, 1]) { const u = i / 22, px = l * u, py = -l * .24 * u * (1 - u) + 10 * u * u, L = l * .34 * Math.sin(Math.PI * Math.min(1, u * .82 + .16)); c.save(); c.translate(px, py); c.rotate(m * (1.12 - u * .62)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .45, -7, L, 0); c.quadraticCurveTo(L * .45, 7, 0, 0); c.fill(); c.restore(); } c.restore(); } c.restore();
    const t = document.createElement('canvas'), d = t.getContext('2d'); t.width = S * 2; t.height = S; d.filter = 'blur(.7px)'; d.drawImage(k, 0, 0); return t;
  }

  function create(canvas, { slow = false } = {}) {
    const g = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !slow, preserveDrawingBuffer: false }); if (!g || !g.getExtension('EXT_color_buffer_float') && !g.getExtension('EXT_color_buffer_half_float')) return null;
    const par = g.getExtension('KHR_parallel_shader_compile'), build = f => { const p = g.createProgram(), s = [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, f]].map(([t, x]) => { const o = g.createShader(t); g.shaderSource(o, x); g.compileShader(o); g.attachShader(p, o); return o; }); g.linkProgram(p); const at = {}; return { p, s, u: n => at[n] ??= g.getUniformLocation(p, n), ok: null }; }, A = build(TRACE), B = build(SHOW);
    const settled = x => { if (x.ok !== null) return x.ok; if (par && !g.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR)) return null; x.ok = g.getProgramParameter(x.p, g.LINK_STATUS); if (!x.ok) console.error(x.s.map(s => g.getShaderInfoLog(s)).join('\n') || g.getProgramInfoLog(x.p)); return x.ok; };
    const vao = g.createVertexArray(), mk = () => { const t = g.createTexture(), f = g.createFramebuffer(); return { t, f }; }; let a = mk(), b = mk(), w = 0, h = 0, n = 0, scale = .7, lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
    const gt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, gt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, gobos()); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    const st = { az: -58, el: 42, soft: .5, warm: .45, fill: .3, gobo: 0, shift: [.3, 0], zoom: .215, flip: 1, exp: 1 }, api = {
      max: 90, passes: 1, get count() { return n; }, get ready() { return !lost && settled(A) === true && settled(B) === true; }, get failed() { return lost || settled(A) === false || settled(B) === false; }, get scale() { return scale; }, state: st,
      set(v) { let hit = false; for (const k in v) if (String(st[k]) !== String(v[k])) { st[k] = v[k]; hit = true; } if (hit) n = Math.min(n, 1); return hit; }, size(s) { scale = s; }, reset() { n = 0; },
      light() { const e = st.el * Math.PI / 180, z = st.az * Math.PI / 180, d = [Math.sin(z) * Math.cos(e), Math.sin(e), Math.cos(z) * Math.cos(e)], R = 8.4, c = [.1, 1.2, .3], p = d.map((v, i) => c[i] + v * R), nx = Math.hypot(d[2], d[0]) || 1, ax = [d[2] / nx, 0, -d[0] / nx], ay = [d[1] * ax[2] - d[2] * ax[1], d[2] * ax[0] - d[0] * ax[2], d[0] * ax[1] - d[1] * ax[0]], s = st.gobo ? mix(.012, .34, st.soft ** 1.5) : mix(.12, 3.1, st.soft ** 1.35), W = s, H = s * (st.gobo ? 1 : 1.25), wm = st.warm, col = wm < .5 ? [mix(.70, 1, wm * 2), mix(.84, .92, wm * 2), mix(1.06, .82, wm * 2)] : [mix(1, 1.08, wm * 2 - 1), mix(.92, .60, wm * 2 - 1), mix(.82, .27, wm * 2 - 1)], P = (st.gobo ? 1950 : 820) / (4 * W * H); return { p, x: ax.map(v => v * W), y: ay.map(v => v * H), e: col.map(v => v * P) }; },
      draw(moving, time = 0) {
        if (!api.ready) return false; const W = Math.max(16, Math.round(canvas.clientWidth * scale)), H = Math.max(16, Math.round(canvas.clientHeight * scale)), dpr = Math.min(1.5, devicePixelRatio || 1), cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr); if (!canvas.clientWidth) return false;
        if (W !== w || H !== h) { w = W; h = H; n = 0; for (const t of [a, b]) { g.bindTexture(g.TEXTURE_2D, t.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.bindFramebuffer(g.FRAMEBUFFER, t.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t.t, 0); } }
        g.bindVertexArray(vao); for (let pass = 0; pass < api.passes && n < api.max; pass++) { n++; const L = api.light(), f = st.fill, fd = [-L.p[0], 3.2, Math.max(4, L.p[2] * .4 + 5)], fl = Math.hypot(...fd); g.useProgram(A.p); g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, w, h); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.uniform1i(A.u('uPrev'), 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, gt); g.uniform1i(A.u('uGobos'), 1); g.uniform2f(A.u('uRes'), w, h); g.uniform2f(A.u('uShift'), ...st.shift); g.uniform1f(A.u('uBlend'), Math.max(1 / n, moving ? .34 / Math.sqrt(api.passes) : 0)); g.uniform1f(A.u('uZoom'), st.zoom); g.uniform1f(A.u('uFlip'), st.flip); g.uniform1f(A.u('uGobo'), st.gobo); g.uniform1f(A.u('uFill'), f); g.uniform1f(A.u('uLens'), .075); g.uniform1i(A.u('uN'), (api.tick = (api.tick || 0) + 1) % 4096); g.uniform1i(A.u('uDeep'), moving ? 2 : 3); g.uniform3f(A.u('uL'), ...L.p); g.uniform3f(A.u('uLx'), ...L.x); g.uniform3f(A.u('uLy'), ...L.y); g.uniform3f(A.u('uLe'), ...L.e); g.uniform3f(A.u('uFd'), ...fd.map(v => v / fl)); g.drawArrays(g.TRIANGLES, 0, 3); [a, b] = [b, a]; }
        if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } g.useProgram(B.p); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, cw, ch); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.uniform1i(B.u('uPic'), 0); g.uniform2f(B.u('uRes'), cw, ch); g.uniform2f(B.u('uPx'), 1 / w, 1 / h); g.uniform1f(B.u('uSoft'), clamp(1.9 / Math.sqrt(n) - .24)); g.uniform1f(B.u('uTime'), time); g.uniform1f(B.u('uExp'), st.exp); g.drawArrays(g.TRIANGLES, 0, 3); return true;
      }
    }; return api;
  }
  C.still = { create };
})();
