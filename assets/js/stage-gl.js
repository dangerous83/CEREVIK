/* The homepage stage, drawn on the graphics card (WebGL2).

   Every point of the symbol belongs to one surface. A single vertex function,
   place(), carries it from petal to knot to ribbon to the CEREVIK lettering,
   so scrubbing the page only changes one number and costs no script time.

   Layers, back to front: mist, the ring of light, petals with their veins, threads,
   grains, wisps. The result is bloomed, given light shafts from the core and
   mirrored in dark water before it reaches the page.

     const stage = CEREVIK.stageGL(canvas)      null when WebGL2 is missing
     stage.resize(w, h); stage.frame(state); stage.clear() */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {};
  const STEPS = 256, BEAT = 3.6;

  // ── GLSL ──────────────────────────────────────────────────────────────────
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
  const LIB = `
const float PI=3.14159265,TAU=6.28318531,BEAT=${BEAT.toFixed(2)};
const vec2 HINGE=vec2(.569231,.146154);
float ease(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
// 1 below lo, 0 above hi.
float fall(float lo,float hi,float x){return 1.-smoothstep(lo,hi,x);}
float hash(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float hash2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}
float phase(float id){return id<.5?0.:id<1.5?1.15:2.3;}
// The heart: energy leaves the hinge, runs to the tips and on into the ring.
// It starts and ends where nothing is lit, so the loop has no seam.
float front(float T,float id){return fract(T/BEAT)*2.75-.45-id*.05;}
`;
  const PLACE = `
uniform sampler2D edges;uniform vec2 view,centre;uniform float P,T,sway;uniform vec4 G1,G2;
uniform vec4 pose[3];   // per petal: turn from its place, length, width, bow towards the viewer
uniform vec4 hand;      // x, y in units of the symbol, strength, petal under the hand
uniform vec3 lean;float LZ=0.;
float part(vec3 a,float id){return id<.5?a.x:id<1.5?a.y:a.z;}
vec4 clip(vec2 p){return vec4(p.x/view.x*2.-1.,1.-p.y/view.y*2.,0.,1.);}
vec4 sides(float id,float u){float x=clamp(u,0.,1.)*${STEPS - 1}.,i=floor(x);
 return mix(texelFetch(edges,ivec2(int(i),int(id)),0),texelFetch(edges,ivec2(int(min(i+1.,${STEPS - 1}.)),int(id)),0),x-i);}
// How far a point of the resting petal leans towards the viewer.
float raise(float id,float u,float w){return sway*((1.-w*w)*.34*sin(PI*min(1.,u*1.04))+sin(T*1.15+phase(id)-u*.9)*.42*u*u+w*.16*sin(T*.8+id*2.)*u);}
// A petal at rest: xy in units of the symbol, z towards the viewer.
// Closed it is a thin fold of light; it opens from the heart to the tip, like a leaf.
vec3 leaf(float id,float u,float v){
 vec4 k=pose[int(id+.5)],e=sides(id,u);
 float l=clamp(k.z*1.7-u*.7,0.,1.);l=l*l*(3.-2.*l);
 vec2 m=(e.xy+e.zw)*.5-HINGE,h=(e.zw-e.xy)*.5;
 float wide=mix(.05,1.,l),fold=sqrt(max(0.,1.-wide*wide)),back=1.-l;
 vec2 p=m*k.y*(1.-.16*back*u*u)+h*v*wide*k.y;
 float z=(abs(v)*length(h)*fold+back*u*u*.46)*k.y+raise(id,u,v)*l+k.w*u*(.62-.22*v*v);
 float ph=phase(id),reach=.22+.78*u,amp=id<.5?.105:id<1.5?-.09:.1;
 float an=k.x+sway*l*reach*(amp*sin(T*1.15+ph-u*.75)+.03*sin(T*.53+id*2.))+part(lean,id)*reach*reach;
 p*=1.+sway*.028*sin(T*1.15+ph+.8)*u;
 float c=cos(an),s=sin(an);p=HINGE+vec2(p.x*c-p.y*s,p.x*s+p.y*c);
 vec2 d=p-hand.xy;if(abs(hand.w-id)<.5)z-=hand.z*.17*exp(-dot(d,d)*13.);
 return vec3(p*(1.+z*.055),z);}
// Pixels from the centre, and a depth between -1 and 1.
vec3 place(float id,float u,float v01,vec2 dest,float grain){
 float r=G1.x,knot=G1.y,width=G1.z,depth=G1.w,word=G2.x,lift=G2.y;
 float v=v01*2.-1.;vec3 q=leaf(id,u,v);vec2 s=q.xy;LZ=q.z;
 if(P<=0.)return vec3(s*r,0.);
 float curl=ease(0.,.34,P),expand=ease(.33,.69,P);
 float yaw=(ease(.15,.66,P)-.5)*1.64+G2.z*.23,pitch=.65*sin(11.*P-1.8)+G2.w*.25,spin=-3.78+3.6*ease(.11,.65,P);
 float cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch),cz=cos(spin),sz=sin(spin);
 float t=(id+u)*TAU/3.,ct=cos(t),st=sin(t),c2=cos(2.*t),s2=sin(2.*t),neck=sin(u*PI);
 float wave=u*TAU*1.16+id*TAU/3.+P*7.6,a0=cos(wave),a1=sin(wave),twist=cos(t*3.+P*10.),tilt=sin(t*3.+P*10.);
 float unfurl=ease(.01+.055*(1.-u),.34,P),roll=-.59*sin(curl*PI)*(.45+u),rc=cos(roll),rs=sin(roll);
 float stretch=ease(.35+.035*neck,.67,P),off=1.+sin(unfurl*PI)*(.11+v*.05)*neck;
 vec2 p=vec2(s.x*rc-s.y*rs,s.y*rc+s.x*rs)*off*r;
 float a=1.+v*.54,b=2.+v*.39*twist,X=ct*a-c2*b,Y=st*a+s2*b,Z=sin(3.*t)*.81+v*.67*tilt;
 float tx=X*cy-Z*sy,zz=X*sy+Z*cy,ty=Y*cx-zz*sx,tz=zz*cx+Y*sx;
 float persp=1.+tz*.045;
 p=mix(p,vec2(tx*cz-ty*sz,ty*cz+tx*sz)*knot*persp,unfurl);
 float strand=.19*v+.037*v*v;
 vec2 w=vec2((u-.5)*width+depth*(strand*a1+.13*a0)*neck,depth*(a1*(.46+strand)+.23*v*a0+.05*v+(u-.5)*sin(expand*PI)*.33)*(.035+.965*neck));
 p=mix(p,w,stretch);
 float z=mix(mix(0.,tz*.32,unfurl),a0*.75*neck,stretch);
 float gather=ease(.635+.12*u,.835+.105*u,P);
 if(gather>0.){
  float n=grain-.5,settle=gather+n*.56*gather*(1.-gather),scatter=settle*(1.-settle)*4.;
  p=mix(p,vec2(dest.x*word,dest.y*word-lift),settle)+vec2(n*scatter*depth*.16,scatter*depth*(n*.29+v*.09));
 }
 return vec3(p,clamp(z,-1.,1.));}
`;

  // Petals: a dark glass membrane lit from inside by a net of veins.
  const VEIL_V = HEAD + LIB + PLACE + `
const int S=120;
out vec3 q,sp,nn;
void main(){
 int i=gl_VertexID%S,j=gl_VertexID/S;float id=gl_InstanceID==0?2.:gl_InstanceID==1?0.:1.;
 float u=float(i)/float(S-1),v=float(j)/12.;vec3 p=place(id,u,v,vec2(0.),.5);float w=v*2.-1.,z=LZ;
 // The way the glass faces, from its two neighbours
 float du=u>.98?-.012:.012,dw=w>.9?-.09:.09;vec3 a=leaf(id,u,w),b=leaf(id,u+du,w)-a,c=leaf(id,u,w+dw)-a;
 nn=cross(b,c)*sign(du*dw);nn=length(nn)>1e-9?normalize(nn):vec3(0.,0.,1.);if(nn.z<0.)nn=-nn;
 q=vec3(id,u,w);sp=vec3(p.xy,z*G1.x);gl_Position=clip(centre+p.xy);}`;
  const VEIL_F = HEAD + LIB + `
in vec3 q,sp,nn;out vec4 o;
uniform float P,T,day,unit;uniform vec4 G1,hand;uniform vec4 lamps[21];
uniform vec4 waves[6];  // touches: x, y, age, petal + strength
uniform vec3 grow,warm;
float part(vec3 a,float id){return id<.5?a.x:id<1.5?a.y:a.z;}
vec3 ramp(float id,float u){
 vec3 a,b,c,d,e;
 if(id<.5){a=vec3(.278,.863,.718);b=vec3(.125,.706,.569);c=vec3(.388,.882,.769);d=vec3(.631,.949,.855);e=vec3(.753,.973,.910);}
 else if(id<1.5){a=vec3(.004,.451,.341);b=vec3(.027,.620,.502);c=vec3(.192,.773,.647);d=vec3(.475,.890,.788);e=vec3(.710,.969,.882);}
 else{a=vec3(0.,.467,.369);b=vec3(.016,.624,.506);c=vec3(.129,.765,.631);d=vec3(.322,.859,.729);e=vec3(.498,.914,.808);}
 return u<.16?mix(a,b,u/.16):u<.48?mix(b,c,(u-.16)/.32):u<.82?mix(c,d,(u-.48)/.34):mix(d,e,(u-.82)/.18);}
float line(float px,float w){return fall(max(0.,w-.6),w+.75,px);}
void main(){
 float id=q.x,u=q.y,v=q.z,a=abs(v),side=v<0.?-1.:1.,r=G1.x,birth=part(grow,id),hot=part(warm,id);
 float gv=max(1e-5,length(vec2(dFdx(v),dFdy(v)))),gu=max(1e-5,length(vec2(dFdx(u),dFdy(u))));
 // Veins
 float bend=noise(vec2(u*5.+id*7.3,v*2.6+id*3.))-.5;
 float mid=abs(v+.07*sin(u*4.6+id*2.1)*(1.-u)*u)/gv/unit;
 float slope=1.9+1.7*u,c=u*(11.+id)-pow(a+.0001,.8)*slope+side*.25+bend*.7+id*.37;
 float gc=length(vec2(gu*11.,gv*slope*.9));
 float dc=abs(fract(c)-.5)/gc/unit,cell=floor(c+.5);
 float k=a*(4.2+2.4*u)+hash(cell+side*13.+id*29.)*1.,gk=gv*(4.2+2.4*u),dk=abs(fract(k)-.5)/gk/unit;
 float fine=clamp(.34/(gc*unit),0.,1.)*smoothstep(.015,.12,u);
 float lateral=line(dc,mix(.85,.40,a))*fine*(1.-smoothstep(.86,1.,a)*.5),halo=exp(-dc*.42)*fine;
 float tie=line(dk,.35)*fine*clamp(.3/(gk*unit),0.,1.)*smoothstep(.05,.2,a);
 float knotted=exp(-(dc*dc+dk*dk)*.16)*fine;
 float spine=line(mid,mix(1.7,.55,u)),spineHalo=exp(-mid*.13)*(.65-.35*u);
 // The heartbeat runs along the net, away from the hinge, with a soft wake
 float s=u+a*.26,f=front(T,id),d=s-f,pulse=exp(-d*d*70.),tail=exp(min(d,0.)*3.4)*(1.-smoothstep(-.14,.05,d));
 float second=exp(-pow(s-fract(T*.21+id*.37)*2.+.36,2.)*150.)*.55;
 // The hand lights the veins under it. Every touch sends a ring of light through the net:
 // to the edges of this petal, down to the heart, and from there into the other two.
 vec2 at=sp.xy/r,hd=at-hand.xy,g=vec2(0.);float near=length(at-HINGE),own=abs(hand.w-id)<.5?1.:0.;
 float palm=hand.z*own*(exp(-dot(hd,hd)*24.)+.32*exp(-dot(hd,hd)*5.)),ripple=0.;
 for(int i=0;i<6;i++){
  vec4 W=waves[i];float st=fract(W.w)/.9;if(st<=.001)continue;
  float mine=abs(floor(W.w)-id)<.5?1.:0.;vec2 to=at-W.xy;float D=mix(length(W.xy-HINGE)+near,length(to),mine),x=D-W.z*1.22;
  float amp=st*exp(-W.z*1.05)*smoothstep(0.,.13,W.z)*(1.-smoothstep(1.7,2.7,W.z)),band=exp(-x*x*105.),wake=exp(min(x,0.)*4.2)*(1.-smoothstep(-.14,.05,x));
  ripple+=amp*(band+wake*.26)*mix(.8,1.,mine);g+=normalize(mix(at-HINGE,to,mine)+1e-4)*x*band*amp;
 }
 float lamp=0.,after=0.;
 for(int i=0;i<9;i++){vec2 m=sp.xy-lamps[i].xy;lamp+=lamps[i].z*exp(-dot(m,m)/(r*r*.075));}
 for(int i=9;i<21;i++){vec2 m=sp.xy-lamps[i].xy;after+=abs(lamps[i].w-id)<.5?lamps[i].z*exp(-dot(m,m)/(r*r*.018)):0.;}
 palm=1.05*(1.-exp(-(palm+after*.55)*1.15));   // many strokes add up softly, the veins stay visible
 float energy=pulse+second+tail*.34+ripple*.95+palm*.86+hot*.08;
 vec2 mesh=vec2(cell,floor(k+.5)+side*20.+id*50.);float h=hash2(mesh+.5),spark=pow(max(0.,sin(T*(.45+1.2*h)+h*44.)),26.);
 // Rim
 float e=(1.-a)/gv/unit,edge=exp(-e*e*.42),glow=exp(-e*.13);
 float sweep=exp(-pow((u-fract(T*.12+id*.41)*2.1+.55)*6.,2.));
 // Glass
 vec3 N=normalize(normalize(nn)+vec3(g*5.5,0.));
 vec3 L=normalize(vec3(-.55+.35*sin(T*.37),-.75,.62));float diff=.5+.5*dot(N,L),gloss=max(0.,dot(N,normalize(L+vec3(0,0,1)))),spec=pow(gloss,46.)+.22*pow(gloss,9.);
 float shade=smoothstep(.02,.62,near);
 float silk=pow(noise(vec2(u*3.4-T*.17+id*5.,v*2.1+.7*sin(u*4.-T*.23+id))),2.4)*1.25;
 vec3 base=ramp(id,u),mint=mix(vec3(.10,.86,.70),vec3(.42,1.,.82),u),pale=vec3(.86,1.,.96);
 float inside=clamp(e*.75,0.,1.);
 float open=smoothstep(0.,.13,birth*1.45-s),film=smoothstep(0.,.5,birth*2.2-.75-s),young=1.-smoothstep(.45,1.2,birth);
 float seam=smoothstep(0.,.08,birth*1.45-s)*exp(-pow(birth*1.45-s-.06,2.)*160.)*(1.-smoothstep(1.05,1.25,birth));
 vec3 body=base*(.045+.27*diff*diff)*mix(.22,1.,shade)+base*silk*.19*(.25+.75*u)+base*min(energy,1.6)*.10+base*palm*.22+mint*young*.20;
 body+=pale*spec*(.27+.35*palm);
 float net=lateral*(.30+1.35*energy)+halo*(.050+.46*energy)+tie*(.15+.80*energy)+knotted*(.20+1.8*energy)+spine*(.55+1.25*energy)+spineHalo*(.10+.40*energy);
 net+=spark*.17*fine;
 float rim=glow*(.17+.34*sweep+.16*energy+.24*hot);
 vec3 lit=mix(mint,pale,clamp(energy*.75+spine*.3,0.,1.))*(net+rim)*(1.+young*.55);
 body+=base*lamp*.75;lit+=pale*(lateral+tie)*lamp*.5;
 float show=1.-ease(.012,.165,P),cover=film*mix(.80,.93,u);
 if(day>.5){
  // On a light page the same net is drawn as light inside a solid petal.
  vec3 ink=base*(.70+.36*diff)*mix(.62,1.,shade)+vec3(.9,1.,.97)*(net*.42+rim*.30+lamp*.18+palm*.16);
  o=vec4(min(ink,1.)*film,film)*show;return;}
 o=vec4((body*film+(lit+pale*seam*1.2)*open)*inside,cover*mix(.6,1.,inside))*show;}`;

  // Threads: fine lines with their own antialiasing, thick at the rims.
  const THREAD_V = HEAD + LIB + PLACE + `
uniform int rows,segs;uniform float unit,dpr,day;uniform vec3 grow,warm;
out float across,half_,power;out vec3 ink;
void main(){
 int row=gl_InstanceID%rows,pid=gl_InstanceID/rows,i=gl_VertexID>>1;float id=float(pid),side=(gl_VertexID&1)==0?-1.:1.;
 float u=float(i)/float(segs),v=float(row)/float(rows-1),du=1./float(segs);
 vec3 p=place(id,u,v,vec2(0.),.5),n=place(id,u<1.?u+du*.5:u-du*.5,v,vec2(0.),.5);
 vec2 t=(u<1.?n.xy-p.xy:p.xy-n.xy);t=length(t)>1e-4?normalize(t):vec2(1.,0.);
 bool rim=row==0||row==rows-1;half_=(rim?.72:.40)*unit;across=side*(half_+1./dpr);
 float shine=pow(.5+.5*cos(float(row)*.31+id*1.6+P*15.+T*.5),3.);
 float run=fract(u-T*(.10+.07*hash(float(row)+id*61.))+hash(float(row)*1.7+id*9.)),comet=exp(-run*9.);
 if(rows==2){ // the outline of the resting petals
  float s=u,birth=part(grow,id),open=smoothstep(0.,.13,birth*1.45-s),head=exp(-pow((birth*1.45-s-.05)*14.,2.));
  float sweep=exp(-pow((u-fract(T*.12+id*.41)*2.1+.55)*6.,2.)),beat=exp(-pow((u-front(T,id))*7.,2.));
  half_=.62*unit;across=side*(half_+1./dpr);
  power=(1.-ease(.02,.165,P))*(open*(.58+.75*sweep+.55*beat+.62*part(warm,id))+head*2.2);ink=day>.5?vec3(.55,.95,.83):mix(vec3(.38,1.,.82),vec3(.93,1.,.98),min(1.,sweep+beat+head));
 }else{
 power=ease(0.,.165,P)*(1.-ease(.606,.662,P))*((rim?.95:.13+.34*shine)*(.62+.55*p.z+.2)+comet*(rim?.7:.42));
 ink=day>.5?(id<.5?vec3(.008,.51,.41):id<1.5?vec3(.016,.61,.545):vec3(0.,.494,.455))
   :mix(id<.5?vec3(.28,1.,.875):id<1.5?vec3(.62,1.,.89):vec3(.06,.91,.57),vec3(.92,1.,.98),comet*.7);}
 gl_Position=clip(centre+p.xy+vec2(-t.y,t.x)*across);}`;
  const THREAD_F = HEAD + `in float across,half_,power;in vec3 ink;out vec4 o;uniform float dpr,day;
void main(){float a=clamp((half_-abs(across))*dpr+.5,0.,1.)*power;o=vec4(ink*a,day*a);}`;

  // Grains: the same surface as dust, which settles into the lettering.
  const GRAIN_V = HEAD + LIB + PLACE + `
in vec3 dest;uniform int cols,rows;uniform float dpr,dust,day;out float power;out vec3 ink;
void main(){
 int n=cols*rows,pid=gl_VertexID/n,k=gl_VertexID%n,row=k/cols,col=k%cols;float id=float(pid);
 float grain=dest.z,u=(float(col)+(grain-.5)*.9)/float(cols-1),v=clamp((float(row)+(fract(grain*17.)-.5)*.9)/float(rows-1),0.,1.);
 vec3 p=place(id,clamp(u,0.,1.),v,dest.xy,grain);
 float release=ease(.606,.662,P),amount=ease(0.,.165,P)*(1.-ease(.89,.977,P)),n4=pow(grain,4.);
 float flick=.75+.25*sin(T*(1.+3.*grain)+grain*90.);
 power=(.05+.62*release+n4*1.5)*dust*amount*flick*(.72+.5*p.z*(1.-release));
 float size=1.15+1.5*n4+release*.35;
 ink=day>.5?(id<.5?vec3(.0,.42,.33):id<1.5?vec3(.0,.33,.27):vec3(.0,.48,.36)):(id<.5?vec3(.30,1.,.86):id<1.5?vec3(.80,1.,.94):vec3(.16,.95,.62));
 gl_PointSize=max(1.,size*dpr);power*=min(1.,size*dpr);gl_Position=clip(centre+p.xy);}`;
  const GRAIN_F = HEAD + LIB + `in float power;in vec3 ink;out vec4 o;uniform float day;
void main(){float d=length(gl_PointCoord-.5)*2.,a=fall(.2,1.,d)*power;o=vec4(ink*a,day*a);}`;

  // Stars that turn with the scroll
  const STAR_V = HEAD + LIB + `in vec4 star;uniform vec2 view,centre;uniform float P,T,dpr,split;uniform vec4 G2;out float power;
void main(){float turn=(P*TAU+T*.012),w=view.x,h=view.y,rx=min(w*(w<=h?.48:.435),h*.55)*(1.-.36*split);
 float a=star.x+turn*(.4+.4*star.w),d=star.y*rx*(1.+.35*sin(P*TAU));
 vec2 p=vec2(cos(a)*d+G2.z*star.w*14.,sin(a)*d*.81+G2.w*star.w*12.);
 power=pow(star.w,3.)*.7*ease(0.,.09,P)*step(abs(p.y),h*.46)*step(abs(p.x),w*.5)*(.6+.4*sin(T*(1.+star.w*2.)+star.x*9.));
 float s=max(1.,star.z*1.7*dpr);gl_PointSize=s;p+=centre;gl_Position=vec4(p.x/w*2.-1.,1.-p.y/h*2.,0.,1.);}`;
  const STAR_F = HEAD + LIB + `in float power;out vec4 o;uniform float day;void main(){float a=fall(.1,1.,length(gl_PointCoord-.5)*2.)*power;
 vec3 c=day>.5?vec3(.02,.51,.39):vec3(.55,1.,.88);o=vec4(c*a,day*a);}`;

  // Wisps, sparks and hero particles come from field.js as plain points.
  const POINT_V = HEAD + `in vec4 a;in float hue;uniform vec2 view;uniform float dpr;out float vA,vH,vS;
void main(){gl_Position=vec4(a.x/view.x*2.-1.,1.-a.y/view.y*2.,0.,1.);gl_PointSize=max(1.,a.z*dpr);vA=a.w*min(1.,a.z*dpr);vH=hue;vS=a.z;}`;
  const POINT_F = HEAD + LIB + `in float vA,vH,vS;out vec4 o;uniform float day;
void main(){float d=length(gl_PointCoord-.5)*2.,soft=max(0.,1.-d),f=vS>9.?soft*soft*soft:smoothstep(0.,.75,soft);
 vec3 dark=vH<.5?mix(vec3(.02,.55,.42),vec3(.32,.95,.76),vH*2.):mix(vec3(.32,.95,.76),vec3(.93,1.,.97),vH*2.-1.);
 vec3 c=day>.5?mix(vec3(.02,.62,.48),vec3(0.,.27,.22),vH):dark;float A=f*vA;o=vec4(c*A,day*A);}`;

  const QUAD_V = HEAD + `out vec2 uv;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

  // The ring: fine strands of light around the symbol. Everything on it is a closed function of the
  // angle, so it has no beginning and no end. Its comets have a soft head and a tail that has faded
  // out long before the next head arrives, and depth changes the light gradually, never at an edge.
  const ORBIT = `
uniform vec2 view,centre;uniform float P,T,dpr,day,unit,side,halo;uniform vec4 G1,G2,echo;
out float power;out vec3 ink;
float after(float a,float b){return fract((a-b)/TAU);}
vec2 orbit(float a,float k){
 float s=k*2.-1.,c1=after(T*.58,a),c2=after(a,2.-T*.37);c1=min(c1,1.-c1);c2=min(c2,1.-c2);
 float knot=max(exp(-c1*c1*230.),.8*exp(-c2*c2*230.));   // the strands gather where a comet passes
 float rho=1.43+.20*s*(.45+.55*abs(s))*(1.-.9*knot)+(.024*sin(a*3.+s*5.+T*.42)+.014*sin(a*5.-T*.31+s*9.))*(1.-.6*knot);
 rho*=1.+P*2.6;
 float lift=(.095*s*sin(a*2.+T*.35)+.045*sin(a*3.-T*.5+s*3.))*(1.-.8*knot);
 float t=-.36+.05*sin(T*.21)+G2.z*.08,c=cos(t),n=sin(t);
 vec2 p=vec2(cos(a),sin(a)*(.40+.05*sin(T*.17)+G2.w*.06))*rho+vec2(0.,lift);
 return vec2(p.x*c+p.y*n,-p.x*n+p.y*c)*G1.x;}
float shine(float a,float k,out float hot){
 float s=k*2.-1.,x1=after(T*.58,a),x2=after(a,2.-T*.37);
 float tail=1.3*exp(-x1*6.4)*(1.-exp(-x1*64.))+.72*exp(-x2*8.6)*(1.-exp(-x2*64.));
 float beat=(fract(T/BEAT)-.66)/.11,silk=pow(.5+.5*cos(a*2.-T*.5+s*6.),3.)*.24+pow(.5+.5*cos(a*5.+T*.33-s*11.),6.)*.18;
 float e=abs(fract((a-echo.x)/TAU+.5)-.5)*2.,answer=exp(-pow((e-echo.y*.6)*6.,2.))*echo.z;
 // Drawn in one sweep when the petals are open
 float x=fract((a-.5)/TAU),H=halo*1.34-.10*k,on=(1.-smoothstep(H-.22,H,x))*mix(smoothstep(0.,.14,x),1.,smoothstep(.7,1.,halo));
 float lead=exp(-pow((x-H+.11)*13.,2.))*(1.-smoothstep(.78,1.,halo))*smoothstep(0.,.1,halo);
 hot=min(1.,tail+answer+lead);float near=.5+.5*sin(a);near=near*near*(3.-2.*near);
 return (((.080+silk)*(1.+1.1*exp(-beat*beat))*(1.-.4*abs(s))+tail*1.05+answer*.9)*on+lead*1.15)*mix(.30,1.,near)*(1.-ease(.05,.33,P));}
vec3 tint(float hot){return day>.5?mix(vec3(.02,.56,.43),vec3(0.,.36,.28),hot):mix(vec3(.20,.92,.71),vec3(.93,1.,.97),hot);}
vec4 at(vec2 p){p+=centre;return vec4(p.x/view.x*2.-1.,1.-p.y/view.y*2.,0.,1.);}
`;
  const RING_V = HEAD + LIB + ORBIT + `uniform int rows,segs;out float across,half_;
void main(){float sd=(gl_VertexID&1)==0?-1.:1.,k=(float(gl_InstanceID)+.5)/float(rows),a=(float(gl_VertexID>>1)/float(segs)+(side>0.?0.:1.))*PI,hot;
 vec2 p=orbit(a,k),n=normalize(orbit(a+.008,k)-orbit(a-.008,k));power=shine(a,k,hot);
 half_=(.36+.62*hot)*unit;across=sd*(half_+1./dpr);ink=tint(hot);gl_Position=at(p+vec2(-n.y,n.x)*across);}`;
  const MOTE_V = HEAD + LIB + ORBIT + `
void main(){float n=float(gl_VertexID),h=hash(n+.5),g=hash(n*1.7+9.),j=hash(n*2.3+31.),a=mod(h*TAU+T*(.03+.07*g),TAU),k=mix(-.3,1.3,j),hot;
 power=shine(a,clamp(k,0.,1.),hot)*(.5+2.4*pow(.5+.5*sin(T*(.7+2.*g)+h*70.),7.))*(.5+1.2*g*g);
 if((sin(a)<0.)==(side>0.))power=0.;
 float s=(1.1+2.1*g*g*g)*unit*dpr;gl_PointSize=max(1.,s);power*=min(1.,s);ink=tint(max(hot,.45));gl_Position=at(orbit(a,k));}`;

  // The core, and one light per petal that travels along its moving edge
  const FLARE_V = HEAD + LIB + PLACE + `uniform float dpr,ember;out float power,kind;
void main(){int n=gl_VertexID;vec2 p;float size,shut;
 if(n==0){p=HINGE*G1.x;kind=1.;float x=fract(T/BEAT),b=smoothstep(.0,.165,x)*exp(-max(0.,x-.165)*4.6)*(1.-smoothstep(.85,1.,x));shut=1.-clamp(pose[1].y,0.,1.);size=G1.x*(.55+.45*min(ember,1.8)+.30*b)*(1.+1.5*shut);power=(1.-ease(.0,.10,P))*(.38+.46*b+.34*shut)*ember;}
 else{float id=float(n-1),u=.5-.46*cos(P*10.+id*2.1+T*.22);p=place(id,u,n==2?0.:1.,vec2(0.),.5).xy;kind=0.;
  size=min(56.,view.x*.075)*2.;power=ease(.06,.21,P)*(1.-ease(.6,.68,P));}
 gl_PointSize=min(size*dpr,1000.);if(power<=0.)gl_PointSize=1.;gl_Position=clip(centre+p);}`;
  const FLARE_F = HEAD + LIB + `in float power,kind;out vec4 o;uniform float day,T;
void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p),a;
 if(kind>.5){float ang=atan(p.y,p.x),ray=pow(abs(cos(ang*2.+.35)),60.)*.55+pow(abs(cos(ang*3.-.8+T*.05)),90.)*.3;
  a=exp(-d*26.)*1.3+exp(-d*7.5)*.34+ray*exp(-d*5.)*.55;a*=fall(.1,1.,d);}
 else a=exp(-d*30.)*1.5+exp(-d*7.)*.42*fall(.5,1.,d);
 a*=power;vec3 c=day>.5?vec3(.0,.52,.40):mix(vec3(.40,1.,.84),vec3(1.),exp(-d*16.));o=vec4(c*a,day*a*.6);}`;

  // Before the petals: a cocoon of light threads that breathes, and the echoes it sends out until somebody
  // touches it. The echoes travel in the plane in which the ring will lie. When the seed takes fire, the cocoon bursts.
  const CALL_V = HEAD + LIB + `
uniform vec2 view,centre;uniform float T,dpr,day,unit,call,rings,pulse,heat,reach,tight;uniform vec4 G1,G2;uniform int segs,echoes;
out float across,half_,power;out vec3 ink;float hot=0.;
vec2 thread(float a,float n){
 float h1=hash(n+1.3),h2=hash(n*2.1+5.),h3=hash(n*3.7+11.),turn=(h3<.5?1.:-1.),speed=.20+.34*h2;
 float R=G1.x*(.35+.15*h3*h3+.03*sin(T*1.6+n*.7))*(1.+.30*heat)*tight,w=1.+.05*sin(a*3.+T*.9+n*2.)+.018*sin(a*5.-T*.7+n);
 vec3 p=vec3(cos(a)*w,sin(a)*w,.17*sin(a*2.+T*.8+n*1.7));
 float t=h1*TAU+T*speed*turn,c=cos(t),s=sin(t);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);
 t=n*2.399+T*.11*turn;c=cos(t);s=sin(t);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
 t=h2*PI+T*.09;c=cos(t);s=sin(t);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);
 float x=fract((T*(.55+.5*h1)*turn-a)/TAU*turn),light=1.25*exp(-x*4.6)*(1.-exp(-x*44.)),near=.5+.5*clamp(p.z,-1.,1.);
 hot=min(1.,light+.35*heat);power=(.17+.95*light+.10*heat)*mix(.28,1.,near*near)*call;
 return p.xy*R*(1.+.16*p.z);}
vec2 echo_(float a,float n){
 float i=floor(n/7.),s=mod(n,7.)/3.-1.,r=fract(pulse+i*.25),live=pow(1.-r,1.45)*smoothstep(0.,.22,r);
 float rho=reach*(.13+.87*r)*(1.+s*(.010+.060*r)*(.7+.3*sin(a*2.+i*1.9+T*.3)))*(1.+.016*sin(a*4.+T*.55+s*2.6+i*2.)+.009*sin(a*7.-T*.48+i));
 float t=-.36+.05*sin(T*.21)+G2.z*.08,c=cos(t),k=sin(t),glint=pow(.5+.5*cos(a-T*.9-i*1.7),5.);vec2 p=vec2(cos(a),sin(a)*(.42+.05*sin(T*.17)+G2.w*.06))*rho;
 hot=glint*.8*(1.-r);power=live*(1.-.5*abs(s))*(.30+.34*pow(.5+.5*cos(a*3.+i*2.1+T*.35),2.)+.95*glint)*mix(.42,1.,.5+.5*sin(a))*(1.+.7*heat)*rings;
 return vec2(p.x*c+p.y*k,-p.x*k+p.y*c);}
void main(){
 float sd=(gl_VertexID&1)==0?-1.:1.,a=float(gl_VertexID>>1)/float(segs)*TAU,n=float(gl_InstanceID);bool e=gl_InstanceID<echoes;
 vec2 b=e?echo_(a+.01,n):thread(a+.01,n),p=e?echo_(a,n):thread(a,n),t=b-p;t=length(t)>1e-4?normalize(t):vec2(1.,0.);
 half_=(.34+.60*hot)*unit;across=sd*(half_+1./dpr);
 ink=day>.5?mix(vec3(.02,.56,.43),vec3(0.,.36,.28),hot):mix(vec3(.20,.92,.71),vec3(.93,1.,.97),hot);
 vec2 q=centre+HINGE*G1.x+p+vec2(-t.y,t.x)*across;gl_Position=vec4(q.x/view.x*2.-1.,1.-q.y/view.y*2.,0.,1.);}`;

  const MIST_F = HEAD + LIB + `in vec2 uv;out vec4 o;uniform float T,aspect;uniform vec2 core,ptr;
const mat2 R=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*noise(p);p=R*p*2.03+17.1;k*=.5;}return s;}
void main(){vec2 p=vec2(uv.x*aspect,uv.y);vec2 q=vec2(fbm(p*1.6+T*.035),fbm(p*1.6-T*.028+9.));
 float m=smoothstep(.34,.95,fbm(p*2.+q*2.+vec2(T*.03,-T*.02)));vec2 c=p-core*vec2(aspect,1.),g=p-ptr*vec2(aspect,1.);
 float near=exp(-dot(c,c)*4.2),low=exp(-uv.y*5.2);
 o=vec4(m*(.10+.46*near+.36*exp(-dot(g,g)*9.)+.20*low),m*low,0.,1.);}`;

  // ── Post: bloom, light shafts, water ──────────────────────────────────────
  const DOWN_F = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D map;uniform vec2 texel;uniform float knee;
void main(){vec3 c=texture(map,uv).rgb*4.;c+=texture(map,uv+texel*vec2(1,1)).rgb+texture(map,uv+texel*vec2(-1,1)).rgb+texture(map,uv+texel*vec2(1,-1)).rgb+texture(map,uv-texel).rgb;c/=8.;
 if(knee>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(knee*.35,knee*1.6,l);c=min(c,vec3(3.));}o=vec4(c,1.);}`;
  const UP_F = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D map,base;uniform vec2 texel;uniform float mixin;
void main(){vec3 c=(texture(map,uv+texel*vec2(2,0)).rgb+texture(map,uv-texel*vec2(2,0)).rgb+texture(map,uv+texel*vec2(0,2)).rgb+texture(map,uv-texel*vec2(0,2)).rgb
 +2.*(texture(map,uv+texel).rgb+texture(map,uv-texel).rgb+texture(map,uv+texel*vec2(1,-1)).rgb+texture(map,uv+texel*vec2(-1,1)).rgb))/12.;o=vec4(texture(base,uv).rgb+c*mixin,1.);}`;
  const FINAL_F = HEAD + LIB + `in vec2 uv;out vec4 o;uniform sampler2D scene,glow,soft,mist;uniform float T,bloom,ray,pool,haze,day;uniform vec2 core,view;uniform float shore;uniform vec4 shock;   // a wave through space: radius in screen heights, strength
float swell=0.;
vec2 through(vec2 p){if(shock.y<.002)return p;vec2 k=vec2(view.x/view.y,1.),d=(p-core)*k;float L=length(d),x=L-shock.x;swell=exp(-x*x*150.)*shock.y;return p-d/max(L,.001)*x*swell*.55/k;}
vec4 look(vec2 p){vec4 s=texture(scene,p);return vec4(s.rgb+texture(glow,p).rgb*bloom,s.a);}
void main(){
 vec2 way=through(uv);float push=swell;
 vec4 c=look(way);float m=texture(mist,way).r;
 if(day>.5){c=texture(scene,way);c+=vec4(vec3(.02,.55,.42)*m*haze*.24,m*haze*.24)*(1.-c.a);o=c;return;}
 c.rgb+=vec3(.012,.36,.28)*m*haze+vec3(.07,.42,.33)*push*push*.8;c.a=min(1.,c.a+m*haze*.12);
 if(ray>0.){vec2 step_=(core-uv)*.052,p=uv+step_*(hash2(gl_FragCoord.xy*.37+fract(T))-.5);vec3 sum=vec3(0.);float w=1.;
  for(int i=0;i<14;i++){p+=step_;sum+=texture(soft,p).rgb*w;w*=.905;}c.rgb+=sum*ray*vec3(.006,.0165,.0130);}
 if(pool>0.&&uv.y<shore){
  float dip=(shore-uv.y)/shore,far=uv.y*view.y;
  float rip=noise(vec2(uv.x*view.x*.012+T*.10,far*.075-T*.55))-.5,fine=noise(vec2(uv.x*view.x*.045-T*.2,far*.30+T*1.3))-.5;
  vec2 p=vec2(uv.x+(rip*.030+fine*.010)*(.25+dip*1.6),shore+(shore-uv.y)*1.18+(rip+fine*.6)*.028*(.3+dip));
  vec4 r=look(p);float glint=pow(max(0.,rip+.5+fine*.4),5.);
  c.rgb+=(r.rgb*(.34+.45*glint))*pow(1.-dip,1.35)*pool*vec3(.62,.95,.86);
  float ring=length((uv-vec2(core.x,shore*.52))*vec2(view.x/view.y,2.9)),wave=fract(T/BEAT+.84)*1.1-.1;
  c.rgb+=vec3(.10,.42,.33)*exp(-pow((ring-wave)*26.,2.))*exp(-wave*3.4)*(1.-smoothstep(.7,1.,wave))*.34*pool*(1.-dip*.4);
 }
 if(pool>0.)c.rgb+=vec3(.03,.24,.185)*exp(-abs(uv.y-shore)*view.y*.11)*exp(-pow((uv.x-core.x)*3.6,2.))*pool*.30;
 // Roll the highlights off so bright cores keep their colour.
 float top=max(c.r,max(c.g,c.b));if(top>.72){float t=.72+.28*(1.-exp(-(top-.72)*1.25));c.rgb=mix(c.rgb*(t/top),vec3(t),clamp((top-1.1)*.16,0.,.55));}
 c.rgb+=(hash2(gl_FragCoord.xy+fract(T)*91.)-.5)/200.;
 o=vec4(max(c.rgb,0.),clamp(c.a,0.,1.));}`;

  // ── Setup ─────────────────────────────────────────────────────────────────
  C.stageGL = (canvas, options = {}) => {
    if (!C.petalSides || !C.lettering) return null;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    let kit = null, w = 1, h = 1, dpr = 1, scale = options.scale || 1, lost = false;
    let edgeData, grainData, grid = [0, 0];

    function compile(vs, fs) {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
        if (C.debug && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s), src.split('\n').map((l, i) => `${i + 1} ${l}`).join('\n').slice(0, 9000));
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (C.debug) console.error(gl.getProgramInfoLog(p)); throw new Error('shader'); }
      const set = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const { name, type, size } = gl.getActiveUniform(p, i), at = gl.getUniformLocation(p, name);
        set[name.replace('[0]', '')] = type === gl.FLOAT ? v => gl.uniform1f(at, v) : type === gl.FLOAT_VEC2 ? v => gl.uniform2fv(at, v)
          : type === gl.FLOAT_VEC3 ? v => gl.uniform3fv(at, v) : type === gl.FLOAT_VEC4 ? v => gl.uniform4fv(at, v) : v => gl.uniform1i(at, v);
      }
      return { p, use(...sets) { gl.useProgram(p); for (const values of sets) for (const key in values) set[key]?.(values[key]); }, at: name => gl.getAttribLocation(p, name) };
    }
    const texture = (filter = gl.LINEAR) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    };
    const target = () => ({ tex: texture(), fb: gl.createFramebuffer(), w: 0, h: 0 });
    const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };

    function build() {
      const hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
      const q = QUAD_V;
      kit = {
        hdr, veil: compile(VEIL_V, VEIL_F), thread: compile(THREAD_V, THREAD_F), grain: compile(GRAIN_V, GRAIN_F), star: compile(STAR_V, STAR_F),
        point: compile(POINT_V, POINT_F), ring: compile(RING_V, THREAD_F), mote: compile(MOTE_V, GRAIN_F), call: compile(CALL_V, THREAD_F), flare: compile(FLARE_V, FLARE_F), mist: compile(q, MIST_F),
        down: compile(q, DOWN_F), up: compile(q, UP_F), final: compile(q, FINAL_F),
        scene: target(), fog: target(), chain: [target(), target(), target(), target()], rise: [target(), target(), target()],
        edges: texture(gl.NEAREST), empty: gl.createVertexArray(), veilVao: gl.createVertexArray(), grainVao: gl.createVertexArray(), starVao: gl.createVertexArray(), pointVao: gl.createVertexArray(),
        pointBuffer: gl.createBuffer(), grainBuffer: gl.createBuffer(), grains: 0
      };
      // Petal outlines
      if (!edgeData) {
        edgeData = new Float32Array(STEPS * 3 * 4);
        for (let id = 0; id < 3; id++) for (let i = 0; i < STEPS; i++) edgeData.set(C.petalSides(id, i / (STEPS - 1)).flat(), (id * STEPS + i) * 4);
      }
      gl.bindTexture(gl.TEXTURE_2D, kit.edges);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, STEPS, 3, 0, gl.RGBA, gl.FLOAT, edgeData);
      // Membrane grid, 120 by 13
      const S = 120, R = 13, index = [];
      for (let j = 0; j < R - 1; j++) for (let i = 0; i < S - 1; i++) { const a = j * S + i; index.push(a, a + 1, a + S, a + 1, a + S + 1, a + S); }
      gl.bindVertexArray(kit.veilVao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW); kit.veilCount = index.length;
      // Stars
      let seed = 135; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const stars = new Float32Array(1150 * 4);
      for (let i = 0; i < 1150; i++) stars.set([random() * Math.PI * 2, .34 + random() ** 1.5 * 1.6, .24 + random() ** 7 * 1.2, random()], i * 4);
      gl.bindVertexArray(kit.starVao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW);
      const star = kit.star.at('star'); gl.enableVertexAttribArray(star); gl.vertexAttribPointer(star, 4, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(kit.pointVao); gl.bindBuffer(gl.ARRAY_BUFFER, kit.pointBuffer);
      const pa = kit.point.at('a'), ph = kit.point.at('hue');
      gl.enableVertexAttribArray(pa); gl.vertexAttribPointer(pa, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(ph); gl.vertexAttribPointer(ph, 1, gl.FLOAT, false, 20, 16);
      gl.bindVertexArray(null);
    }

    // Each grain has one fixed destination inside the lettering.
    function sow(cols, rows) {
      grid = [cols, rows]; grainData = C.grains(cols, rows);
      gl.bindVertexArray(kit.grainVao); gl.bindBuffer(gl.ARRAY_BUFFER, kit.grainBuffer); gl.bufferData(gl.ARRAY_BUFFER, grainData, gl.STATIC_DRAW);
      const at = kit.grain.at('dest'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
      kit.grains = grainData.length / 3;
    }
    function fit(t, tw, th, plain) {
      if (t.w === tw && t.h === th) return;
      t.w = tw; t.h = th; gl.bindTexture(gl.TEXTURE_2D, t.tex);
      if (kit.hdr && !plain) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, tw, th, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
      if (kit.hdr && !plain && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        kit.hdr = false; t.w = 0; fit(t, tw, th, true);
      }
    }
    function size() {
      // Around 2.3 million pixels at most, less when the device struggles.
      const cap = Math.sqrt(2.3e6 / (w * h));
      dpr = Math.max(.5, Math.min(window.devicePixelRatio || 1, 2, cap) * scale);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const W = canvas.width, H = canvas.height, part = n => [Math.max(2, Math.round(W / n)), Math.max(2, Math.round(H / n))];
      fit(kit.scene, W, H); fit(kit.fog, Math.max(32, Math.round(w / 9)), Math.max(32, Math.round(h / 9)), true);
      kit.chain.forEach((t, i) => fit(t, ...part(2 ** (i + 1)))); kit.rise.forEach((t, i) => fit(t, ...part(2 ** (i + 1))));
      const small = w < 740; sow(small ? 200 : scale < .8 ? 260 : 380, small ? 40 : scale < .8 ? 48 : 60);
    }
    function resize(width, height) { w = width; h = height; if (!lost) size(); }

    try { build(); } catch { return null; }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { try { build(); lost = false; size(); } catch { lost = true; } });

    const into = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height); };
    const quad = () => { gl.bindVertexArray(kit.empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const dawn = z => { const k = Math.min(1, Math.max(0, (z + .75) / .8)); return k * k * (3 - 2 * k); }; // a wisp behind the petals gives its light back slowly
    const lamps = new Float32Array(84);
    const round = (common, side, small) => {
      const rows = small ? 18 : 30, segs = small ? 110 : 170;
      gl.bindVertexArray(kit.empty);
      kit.ring.use(common, { side, rows, segs }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (segs + 1) * 2, rows);
      kit.mote.use(common, { side }); gl.drawArrays(gl.POINTS, 0, small ? 240 : 520);
    };

    function frame(s) {
      if (lost || !kit.scene.w) return;
      const p = s.p, day = s.day ? 1 : 0, small = w < 740, rows = small ? 26 : scale < .8 ? 32 : 44, segs = small ? 120 : 190;
      const unit = Math.max(1, Math.min(1.35, Math.min(w, h) / 760));
      const common = { P: p, T: s.t, view: [w, h], centre: [s.cx, s.cy], sway: s.sway, day, dpr, unit, edges: 0, split: s.split || 0,
        pose: s.pose, lean: s.lean, grow: s.grow, warm: s.warm, hand: s.hand, waves: s.waves, ember: s.core, call: s.call, rings: s.rings, tight: s.tight, pulse: s.pulse, heat: s.heat, reach: Math.min(h * .66, Math.max(w * .46, h * .33)), halo: s.halo, echo: s.echo,
        G1: [s.r, s.knot, s.width, s.depth], G2: [s.word, s.lift, s.nx, s.ny] };
      const morph = p < .98, rest = p < .17;
      gl.disable(gl.BLEND);
      into(kit.fog); kit.mist.use({ T: s.t + 40, aspect: w / h, core: [s.cx / w, 1 - s.cy / h], ptr: s.lure > .02 ? [s.px / w, 1 - s.py / h] : [-3, -3] }); quad();

      into(kit.scene); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      bind(0, kit.edges);
      if (p > 0 && p < 1) { kit.star.use(common); gl.bindVertexArray(kit.starVao); gl.drawArrays(gl.POINTS, 0, 1150); }
      if (morph) {
        if (p < .33 && s.halo > 0) round(common, -1, small);
        if (rest) {
          lamps.fill(0);
          (s.heads || []).forEach((l, i) => { if (i < 9) lamps.set([l.x - s.cx, l.y - s.cy, (l.power || 0) * dawn(l.z) * Math.min(1, .7 + l.z * .3), 0], i * 4); });
          (s.after || []).forEach((l, i) => { if (i < 12) lamps.set([l.x * s.r, l.y * s.r, l.z, l.id], (9 + i) * 4); });
          kit.veil.use(common, { lamps }); gl.bindVertexArray(kit.veilVao);
          gl.drawElementsInstanced(gl.TRIANGLES, kit.veilCount, gl.UNSIGNED_SHORT, 0, 3);
        }
        if (rest) { kit.thread.use(common, { rows: 2, segs }); gl.bindVertexArray(kit.empty); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (segs + 1) * 2, 6); }
        if (p > 0 && p < .665) { kit.thread.use(common, { rows, segs }); gl.bindVertexArray(kit.empty); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (segs + 1) * 2, rows * 3); }
        if (p > 0) { kit.grain.use(common, { cols: grid[0], rows: grid[1], dust: s.dust }); gl.bindVertexArray(kit.grainVao); gl.drawArrays(gl.POINTS, 0, kit.grains); }
        if (p < .33 && s.halo > 0) round(common, 1, small);
        if (s.call > .003) { const threads = small ? 18 : 26, echoes = 28, segs = small ? 110 : 160; kit.call.use(common, { segs, echoes }); gl.bindVertexArray(kit.empty); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (segs + 1) * 2, threads + echoes); }
        if (p < .69) { kit.flare.use(common); gl.bindVertexArray(kit.empty); gl.drawArrays(gl.POINTS, 0, 4); }
      }
      if (s.count) {
        kit.point.use(common); gl.bindVertexArray(kit.pointVao); gl.bindBuffer(gl.ARRAY_BUFFER, kit.pointBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, s.data, gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, s.count);
      }
      gl.disable(gl.BLEND);
      if (!day) {
        // Bloom: shrink the bright parts, then spread them back up.
        let from = kit.scene;
        kit.chain.forEach((t, i) => { into(t); bind(1, from.tex); kit.down.use({ map: 1, texel: [.5 / t.w, .5 / t.h], knee: i ? 0 : .62 }); quad(); from = t; });
        for (let i = 2; i >= 0; i--) { const t = kit.rise[i]; into(t); bind(1, from.tex); bind(2, kit.chain[i].tex); kit.up.use({ map: 1, base: 2, texel: [.5 / from.w, .5 / from.h], mixin: 1.05 }); quad(); from = t; }
      }
      into(null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      bind(1, kit.scene.tex); bind(2, kit.rise[0].tex); bind(3, kit.rise[1].tex); bind(4, kit.fog.tex);
      const shore = 1 - Math.min(.93, ((s.floor ?? s.cy) + s.r * 1.19) / h);
      kit.final.use(common, { scene: 1, glow: 2, soft: 3, mist: 4, bloom: s.bloom, ray: s.rays, pool: s.pool, haze: s.haze, shore, shock: s.shock, core: [(s.cx + s.r * .569) / w, 1 - (s.cy + s.r * .146) / h] });
      quad();
      gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    }
    return {
      kind: 'gl', resize, frame,
      clear() { if (lost) return; into(null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
      // Called when frames arrive late: draw fewer pixels rather than fewer frames.
      ease() { if (scale <= .5) return false; scale = scale > .8 ? .75 : scale > .6 ? .6 : .5; if (!lost) size(); return true; },
      get scale() { return scale; }
    };
  };
})();
