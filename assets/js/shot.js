/* A small film camera for the AI Video page, drawn live on the graphics card.

   Four worlds are raymarched into a low resolution plate. A second pass
   "develops" it: noise resolves into a picture the way a diffusion model
   works, coarse shapes first, then depth of field, bloom, grade and grain.

     const film = CEREVIK.shot(canvas)     null when the browser cannot do it
     film.set({ world, light, lens, move }) film.resize(w, h, dpr)
     film.frame({ t, rect, resolve, look, ... }) */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {};
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
  const LIB = `
const float PI=3.14159265,TAU=6.28318531;
float hash(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float hash2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sat(float x){return clamp(x,0.,1.);}
float smin2(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
  const QUAD = HEAD + 'out vec2 uv;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

  // Tileable tables: dune height and slope, plus four channels of smooth noise.
  const BAKE = HEAD + LIB + `in vec2 uv;layout(location=0) out vec4 o;uniform int kind;
float cell(vec2 i,float n,float s){i=mod(i,n);return hash2(i+s);}
float pn(vec2 p,float n,float s){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(cell(i,n,s),cell(i+vec2(1,0),n,s),f.x),mix(cell(i+vec2(0,1),n,s),cell(i+vec2(1,1),n,s),f.x),f.y);}
float fbm(vec2 p,float n,float s){float a=0.,k=.5;for(int i=0;i<5;i++){a+=k*pn(p*n,n,s);n*=2.;k*=.5;s+=7.3;}return a;}
float dune(float d){d=fract(d);float up=d/.72,down=(1.-d)/.28;up=up*up*(3.-2.*up)*.6+up*.4;return d<.72?up:pow(down,1.25);}
float height(vec2 p){
 float w=fbm(p,3.,1.)-.5,w2=fbm(p,4.,31.)-.5;
 float big=dune(p.y*3.+p.x*1.+w*1.9)*(.45+.9*fbm(p,2.,53.));
 float mid=dune(p.y*8.+p.x*3.+w*3.2+w2*1.1)*.17*(.3+1.1*fbm(p,3.,71.));
 return big*.86+mid+.05*(fbm(p,8.,91.)-.5);}
void main(){
 if(kind==0){float e=1./512.,h=height(uv);o=vec4(h,(height(uv+vec2(e,0.))-height(uv-vec2(e,0.)))/(2.*e),(height(uv+vec2(0.,e))-height(uv-vec2(0.,e)))/(2.*e),1.);}
 else o=vec4(fbm(uv,8.,3.),fbm(uv,8.,101.),pn(uv*64.,64.,7.),fbm(uv,16.,211.));}`;

  const SCENE = HEAD + LIB + `in vec2 uv;out vec4 o;
uniform vec2 size;uniform float aspect,T,fov,seed;uniform vec3 eye,aim;uniform float roll;
uniform vec3 sun,sunCol,skyHi,skyLo,fogCol,accA,accB;uniform float dark,haze;
uniform sampler2D dunes,grain,past;uniform float keep;uniform vec2 jitter;
vec4 tx(vec2 p){return texture(grain,p);}
vec4 expose(vec3 c,float z){vec4 n=vec4(min(max(c,0.),12.),min(1.,z/90.));return keep>0.?mix(n,textureLod(past,uv,0.),keep):n;}
vec3 ray(vec2 q){q+=jitter/size;vec3 f=normalize(aim-eye),r=normalize(cross(f,vec3(sin(roll),cos(roll),0.))),u=cross(r,f);
 vec2 p=(q*2.-1.)*vec2(aspect,1.)*tan(fov*.5);return normalize(f+r*p.x+u*p.y);}
`;

  // ── Desert ────────────────────────────────────────────────────────────────
  const DESERT = SCENE + `
const float S=170.,H=15.; // one tile of the height map in metres, and its height
const vec3 RING=vec3(5.5,2.,-62.);const float RR=21.;
float crest(float z){return 2.3*sin(z*.105)+.9*sin(z*.23+.9)*smoothstep(0.,14.,abs(z))+z*.035;}
float ground(vec2 p){
 float far=texture(dunes,p/S+vec2(.31,.62)).r*H-9.4-5.4*smoothstep(54.,10.,length(p-vec2(0.,4.)));
 float x=p.x-crest(p.y),top=.55*sin(p.y*.052)-.010*abs(p.y);float near=x>0.?top-x*.26-x*x*.004:top+x*.58-x*x*.003;
 near-=.10*exp(-abs(x)*3.)*0.;float k=2.4,h=clamp(.5+.5*(near-far)/k,0.,1.);return mix(far,near,h)+k*h*(1.-h);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float figure(vec3 p){
 p.xz*=rot(.42);float up=sat(p.y/1.35);p.x+=.04*sin(T*2.2)*up;p.x-=.10*(1.-up)*(1.-up);
 float wave=sin(p.y*7.-T*6.+p.x*5.)*.030*(1.15-p.y),a=atan(p.z,p.x),r=length(p.xz*vec2(1.,1.22)+wave);
 float cloak=max(r-mix(.35,.155,pow(up,.62))-.022*sin(a*9.+p.y*2.)*(1.-up),max(-p.y,p.y-1.34))*.70;
 float shoulders=length((p-vec3(0.,1.26,0.))*vec3(1.,1.35,1.12))-.205,hood=length((p-vec3(.015,1.545,0.))*vec3(1.,.84,1.))-.142;
 float body=smin(smin(cloak,shoulders*.74,.10),hood*.84,.085);
 float l=sat(-p.x/1.25),yc=1.37-.16*l+.11*sin(l*6.5-T*5.)*l,zc=.15*sin(l*7.5-T*6.2)*l;
 float scarf=length(vec2(max(abs(p.y-yc)-mix(.05,.085,l)*(1.-l*l*.8),0.),p.z-zc))-.010;scarf=max(scarf,max(p.x+.05,-p.x-1.25));
 return min(body,scarf*.60);}
vec2 gate(vec3 p){ // a buried ring
 p-=RING;p.xz*=rot(.16);float r=length(p.xy);
 vec2 q=vec2(r-RR,p.z);float body=max(abs(q.x)-1.5,abs(q.y)-1.1);
 float seg=abs(fract(atan(p.y,p.x)*48./TAU)-.5);body=max(body,-max(abs(q.x)-.42,.86-abs(q.y)));body+=.08*smoothstep(.45,.49,seg);
 return vec2(body,length(vec2(q.x,max(abs(q.y)-.9,0.)))-.10);}
float shade(vec3 p){float t=.35,s=1.;for(int i=0;i<18;i++){vec3 q=p+sun*t;float h=q.y-ground(q.xz);s=min(s,.5+h*9./t);t+=max(.30,h*1.1);if(s<0.||t>60.)break;}return smoothstep(0.,1.,sat(s));}
vec3 sky(vec3 d){
 float m=max(0.,dot(d,sun)),y=max(0.,d.y);vec3 c=mix(skyLo,skyHi,pow(sat(y*1.7),.50));
 vec2 cp=d.xz/(d.y+.20);float cl=tx(cp*vec2(.030,.085)+vec2(T*.0008,0.)).r+.35*(tx(cp*vec2(.11,.27)).g-.5);cl=smoothstep(.47,.80,cl);
 c+=sunCol*(pow(m,7.)*.20+pow(m,48.)*.34)*(1.-dark*.70);
 vec3 lining=mix(skyLo*1.25,sunCol,.25+.65*pow(m,5.));c=mix(c,lining*(1.-dark*.45),cl*.46*smoothstep(0.,.14,d.y)*(1.-smoothstep(.45,.9,d.y)*.6));
 float r=dark>.5?.105:.040,disc=acos(clamp(dot(d,sun),-1.,1.)),face=smoothstep(r,r*.965,disc);
 vec3 rx=normalize(cross(sun,vec3(0.,1.,0.))),uy=cross(rx,sun);vec2 mp=vec2(dot(d,rx),dot(d,uy))/r;
 float sea=tx(mp*.085+.37).r+.4*(tx(mp*.23).g-.5);float limb=sqrt(max(0.,1.-dot(mp,mp)));
 vec3 moon=sunCol*(.62+.90*smoothstep(.36,.62,sea))*(.35+.65*limb);
 if(dark>.5){vec2 g=d.xy/max(.12,abs(d.z))*46.;vec2 i=floor(g);float h=hash2(i);vec2 f=fract(g)-.5;
  c+=step(.90,h)*smoothstep(.13,0.,length(f+(h-.95)*6.*vec2(.6,.4)))*(.45+.55*sin(T*(1.+h*3.)+h*90.))*smoothstep(.02,.2,d.y)*(1.-cl*.8)*.95*fract(h*37.);
  float au=tx(vec2(d.x*.24+T*.0014,.2+d.y*.05)).r,band=tx(vec2(d.x*1.1+d.y*.12,.6)).b;c+=accA*pow(sat(au*2.1-.72),2.)*(.55+.45*band)*smoothstep(.04,.20,d.y)*smoothstep(.72,.16,d.y)*.70;
  c+=sunCol*(exp(-disc*9.)*.16+exp(-disc*30.)*.22);}
 return mix(c,dark>.5?moon:sunCol*5.,face*(1.-cl*.35));}
vec3 fogged(vec3 c,vec3 d,float t,float y){float m=max(0.,dot(d,sun));vec3 f=mix(fogCol,sunCol*.85,pow(m,6.)*.42*(1.-dark*.72));
 float a=1.-exp(-(t*.0040+pow(t*.0135,2.))*haze*exp(-max(0.,y)*.026));return mix(c,f,sat(a));}
void main(){
 vec3 d=ray(uv),e=eye;e.y=max(e.y,ground(e.xz)+.42);
 float t=.05,far=170.,hit=0.,h=1.;
 for(int i=0;i<110;i++){vec3 p=e+d*t;h=p.y-ground(p.xz);if(h<.0014*t){hit=1.;break;}if(t>far||(p.y>7.&&d.y>0.))break;t+=max(h*.62,.0035*t);}
 if(hit<.5&&t<far&&h<.05*t&&d.y<.02)hit=1.;
 float best=hit>.5?t:far;vec3 c;
 vec3 feet=vec3(0.,ground(vec2(0.))-.04,0.);float part=0.;
 vec3 oc=e-(feet+vec3(-.3,.8,0.));float b=dot(oc,d),disc=b*b-dot(oc,oc)+2.2;
 if(disc>0.){float s=max(0.,-b-sqrt(disc)),end=-b+sqrt(disc);for(int i=0;i<48;i++){vec3 p=e+d*s-feet;float q=figure(p);if(q<.0008*s+.001){if(s<best){best=s;part=1.;}break;}s+=q*.85;if(s>end)break;}}
 vec3 gc=e-RING;float gb=dot(gc,d),gd=gb*gb-dot(gc,gc)+pow(RR+3.,2.);float glow=0.;
 if(gd>0.){float s=max(0.,-gb-sqrt(gd)),end=-gb+sqrt(gd);for(int i=0;i<52;i++){vec3 p=e+d*s;vec2 q=gate(p);glow+=exp(-max(q.y,0.)*1.5)*.030*step(s,best)*step(ground(p.xz),p.y);if(q.x<.03){if(s<best){best=s;part=2.;}break;}s+=max(.06,min(max(q.x,.0)+.02,max(q.y,.25))*.9);if(s>min(end,best))break;}}
 vec3 p=e+d*best;
 if(part<.5&&hit<.5){c=sky(d);best=far;}
 else if(part>1.5){vec2 k=vec2(.06,0.);vec3 n=normalize(vec3(gate(p+k.xyy).x-gate(p-k.xyy).x,gate(p+k.yxy).x-gate(p-k.yxy).x,gate(p+k.yyx).x-gate(p-k.yyx).x)+1e-5);
  vec3 q=p-RING;float worn=tx(vec2(atan(q.y,q.x)*2.,length(q.xy)*.09)).r;float df=sat(dot(n,sun));vec3 metal=mix(vec3(.035,.042,.040),fogCol*.35,.22)*(.55+.8*worn);
  c=metal*(.55+.5*n.y)+sunCol*df*metal*4.+(skyLo*.35+skyHi*.4)*pow(1.-sat(-dot(n,d)),3.)*.5;c+=accA*smoothstep(.16,-.02,gate(p).y)*2.6;}
 else if(part>.5){vec3 q=p-feet;vec2 k=vec2(.006,0.);vec3 n=normalize(vec3(figure(q+k.xyy)-figure(q-k.xyy),figure(q+k.yxy)-figure(q-k.yxy),figure(q+k.yyx)-figure(q-k.yyx))+1e-5);
  float rim=pow(1.-sat(-dot(n,d)),2.);vec3 cloth=mix(vec3(.050,.055,.056),accB*.10+.03,.4)*(.7+.5*tx(q.xy*2.3).b);
  c=cloth*(skyLo*.8+skyHi*.6)*(.7+.5*n.y)+cloth*sunCol*sat(dot(n,sun))*4.+sunCol*rim*sat(.35+.8*dot(d,sun))*.42;}
 else{
  vec2 ge=vec2(.10+best*.006,0.);float g0=ground(p.xz);vec3 n=normalize(vec3(g0-ground(p.xz+ge.xy),ge.x,g0-ground(p.xz+ge.yx)));
  float close=exp(-best*.055),steep=smoothstep(.90,.80,n.y);vec2 wind=vec2(1.,.34);
  float rp=dot(p.xz,wind)*4.2+tx(p.xz*.040).r*7.+tx(p.xz*.17).g*1.7;float rip=cos(rp*TAU*.5),fine=cos(rp*TAU*1.52+tx(p.xz*.4).r*5.);
  n=normalize(n+vec3(wind.x,0.,wind.y)*(rip*.20+fine*.07)*close*(1.-steep*.85)+(tx(p.xz*2.3).rgb-.5).xzy*vec3(.16,0.,.16)*close);
  float df=sat(dot(n,sun)),sh=shade(p+vec3(0.,.05,0.));
  vec2 sd=normalize(sun.xz),sp=p.xz-feet.xz;float along=dot(sp,-sd),off=abs(dot(sp,vec2(-sd.y,sd.x)));float len=1.7*length(sun.xz)/max(.08,sun.y);
  sh*=1.-.88*smoothstep(-.05,.2,along)*smoothstep(len,len*.75,along)*smoothstep(.27+along*.022,.09,off);
  vec3 sand=mix(vec3(.62,.38,.22),vec3(.80,.56,.36),tx(p.xz*.030).r+.2*(tx(p.xz*.9).b-.5));sand=mix(sand,vec3(.44,.53,.52),dark*.78);
  c=sand*(skyHi*.95+skyLo*.30)*(.30+.70*n.y);c+=sand*sunCol*df*sh*2.1;
  float back=sat(dot(d,sun)),fr=pow(1.-sat(-dot(n,d)),3.);c+=sand*sunCol*fr*(.25+.75*sh)*back*.55;
  float x=abs(p.x-crest(p.z));c+=sand*sunCol*exp(-x*7.)*back*.30*close; // sand blowing off the edge glows
  vec2 sg=floor(p.xz*70.);c+=sunCol*step(.9965,hash2(sg))*pow(sat(sin(T*1.6+hash2(sg+3.)*50.)),8.)*exp(-best*.22)*(.3+sh)*1.3;
  float rl=length(p.xz-RING.xz);c+=sand*accA*exp(-abs(rl-RR*.92)*.13)*.35*sat(n.y);
 }
 c=fogged(c,d,best,p.y);
 float veil=tx(vec2(uv.x*aspect*.30+T*.045,uv.y*2.6-T*.004)).r*tx(vec2(uv.x*aspect*.13+T*.06,uv.y*1.3)).g;
 float dist=smoothstep(6.,40.,best)*smoothstep(7.,-3.,p.y);c+=mix(fogCol,sunCol,.4)*pow(sat(veil*3.-.52),2.)*dist*.09*haze;
 c+=accA*glow*(1.05+.12*sin(T*1.7));
 o=expose(c,best);}`;

  // ── City ──────────────────────────────────────────────────────────────────
  const CITY = SCENE + `
const float CELL=9.;uniform vec3 walker;
float tall(vec2 id){float a=abs(id.x);if(a<1.)return -9.;float h=hash2(id*1.37+seed),t=step(.80,hash2(id+4.));return a<2.?9.+h*h*30.+t*18.:a<3.?16.+h*46.:24.+h*h*74.+t*30.;}
float tail(float z,float lane,float dir,float n){float s=z*dir*.040+T*(.30+.05*lane)+hash(lane+n)*7.;float k=fract(s),i=floor(s);return step(.50,hash(i+lane*13.+n))*exp(-k*13.);}
vec3 facade(vec3 p,vec3 n,vec2 id,float t,float face){
 vec2 w=abs(n.x)>.5?p.zy:p.xy;float h=hash2(id+.7),kind=hash2(id+9.1),top=tall(id),px=t*fov/size.y*1.25/max(.22,face);
 vec2 g=vec2(mix(.74,1.35,h),mix(1.05,1.36,kind));float strip=step(.70,kind);g.x=mix(g.x,4.5,strip);
 vec2 q=w/g,i=floor(q),f=fract(q);float r=hash2(i+id*17.3),fl=hash(i.y*1.7+id.x*3.1+id.y*7.7);
 float on=step(mix(.80,.42,step(.74,fl)),r);vec2 m=vec2(mix(.17,.025,strip),.25),a=clamp(px/g*.8,.012,.6);
 float win=smoothstep(m.x-a.x,m.x+a.x,f.x)*smoothstep(1.-m.x+a.x,1.-m.x-a.x,f.x)*smoothstep(m.y-a.y,m.y+a.y,f.y)*smoothstep(.90+a.y,.90-a.y,f.y);
 float detail=smoothstep(.30,.04,px),room=mix(1.,(.42+.9*f.y)*(.72+.28*step(.4,fract(f.x*mix(2.,11.,strip)+r*7.))),detail);
 vec3 tone=mix(vec3(1.,.70,.40),vec3(.72,.88,1.),step(.66,hash2(id+5.)*.7+r*.4));
 float flat_=smoothstep(.35,1.3,px),level=mix(on*(.16+1.05*r*r)*room,.17,flat_);
 vec3 c=tone*mix(win,.5,flat_)*level*mix(.34,1.05,dark);
 float stone=.55+.6*tx(w*.043+id*.13).r+.15*tx(w*.4).b;c+=(skyHi*.62+skyLo*.07)*stone*(1.-win*.55)+win*(1.-on)*skyLo*.10*(.4+f.y);
 c+=mix(vec3(.05,.035,.025),vec3(.03),dark)*stone*sat(dot(n,sun)+.25)*(1.-dark);
 // Street level: shop windows, awnings and a line of light
 float near=abs(id.x)<1.5?1.:0.;vec3 neon=mix(accA,accB,step(.5,hash2(id+33.)));
 float bay=floor(w.x/2.6),bf=fract(w.x/2.6),br=hash2(vec2(bay,id.y)+id.x*3.);
 float shop=near*step(p.y,3.05)*step(.35,p.y)*smoothstep(.03,.06,bf)*smoothstep(.97,.94,bf);
 float goods=tx(vec2(w.x*.055+br*3.,p.y*.17+br)).r*.75+tx(vec2(w.x*.21,p.y*.36)+br).g*.45,shelf=smoothstep(.10,.03,abs(fract(p.y*1.25+br*3.)-.5)*step(.45,br));
 float lamp=exp(-abs(p.y-2.72)*2.1),door=step(.80,hash(br*91.))*smoothstep(.30,.27,abs(bf-.5));
 vec3 inside=mix(mix(vec3(1.,.70,.40),neon,step(.62,br)),vec3(.78,.92,1.),step(.88,br))*(.10+.95*br*br)*(.30+1.5*pow(sat(goods),2.4)*(1.-.35*shelf)+lamp*.85)*(1.-.55*door);
 c=mix(c,inside*mix(.40,1.,dark)+skyHi*.2,shop);c+=neon*near*exp(-abs(p.y-3.35)/(.05+px*.6))*1.35*dark*step(.35,hash2(id+61.));
 // Vertical signs with unreadable lettering
 float sx=fract(w.x/CELL)*CELL-(1.6+5.*hash2(id+3.)),sg=step(.44,hash2(id+21.))*step(abs(id.x),2.5),y0=4.6,y1=min(top-1.,8.+16.*hash2(id+8.));
 float inb=step(y0,p.y)*step(p.y,y1)*sg,blink=.84+.16*sin(T*(2.+h*5.)+h*40.)*step(.6,h);
 vec2 gq=vec2(sx/.62+.5,p.y/.80),gi=floor(gq*vec2(5.,5.));float glyph=step(.52,hash2(gi+floor(gq.y)*3.+id))*step(abs(sx),.24)*step(.16,fract(gq.y));
 float board=step(abs(sx),.36),frame=exp(-abs(abs(sx)-.36)/(.022+px*.5));
 c=mix(c,neon*.10,board*inb);c+=neon*inb*blink*dark*(frame*1.5+mix(glyph*1.25,.42*board,smoothstep(.05,.22,px)));c+=neon*inb*exp(-abs(sx)*1.05)*.16*dark;
 c+=vec3(1.,.12,.08)*exp(-length(vec2(fract(w.x/CELL)-.5,p.y-top+.35)*vec2(9.,1.))*5.)*step(.5,fract(T*.45+h))*step(30.,top)*2.*dark;
 c+=neon*exp(-p.y*.48)*.13*dark*near;return c;}
vec4 trace(vec3 e,vec3 d,int steps,out vec3 n,out vec2 id){
 vec2 c=floor((e.xz+CELL*.5)/CELL),s=sign(d.xz),iv=1./max(abs(d.xz),vec2(1e-5));
 vec2 side=(s*(c*CELL-e.xz)+CELL*.5)*iv,dl=CELL*iv;float t=0.;n=vec3(0.);
 for(int i=0;i<steps;i++){
  id=c;float top=tall(c),inset=.55;
  if(top>0.){
   vec2 lo=(c*CELL-CELL*.5+inset-e.xz)/d.xz,hi=(c*CELL+CELL*.5-inset-e.xz)/d.xz,a=min(lo,hi),b=max(lo,hi);float en=max(a.x,a.y),ex=min(b.x,b.y);
   if(en<ex&&ex>0.){float y=e.y+d.y*max(en,0.);
    if(y<top&&en>0.){n=a.x>a.y?vec3(-s.x,0.,0.):vec3(0.,0.,-s.y);return vec4(e+d*en,en);}
    if(d.y<0.){float r=(top-e.y)/d.y;if(r>max(en,0.)&&r<ex){n=vec3(0.,1.,0.);return vec4(e+d*r,r);}}}}
  t=min(side.x,side.y);if(side.x<side.y){side.x+=dl.x;c.x+=s.x;}else{side.y+=dl.y;c.y+=s.y;}
  if(t>260.||(e.y+d.y*t>132.&&d.y>0.))break;}
 return vec4(e+d*400.,400.);}
vec3 sky(vec3 d){float m=max(0.,dot(d,sun)),cl=tx(d.xz/(abs(d.y)+.30)*vec2(.05,.09)+T*.0012).r;vec3 c=mix(skyLo*1.15,skyHi,pow(sat(d.y*1.25),.55));
 float r=dark>.5?.088:.034,disc=acos(clamp(dot(d,sun),-1.,1.)),face=smoothstep(r,r*.96,disc);
 vec3 rx=normalize(cross(sun,vec3(0.,1.,0.))),uy=cross(rx,sun);vec2 mp=vec2(dot(d,rx),dot(d,uy))/r;float sea=tx(mp*.085+.37).r;
 c+=sunCol*(pow(m,5.)*.16+pow(m,40.)*.36+exp(-disc*14.)*.25);c=mix(c,(skyLo*.9+sunCol*.12*pow(m,3.)),smoothstep(.44,.78,cl)*.55);
 return mix(c,sunCol*(dark>.5?.85+.8*smoothstep(.36,.62,sea):4.6),face*(1.-smoothstep(.5,.75,cl)*.5));}
// Someone walking home under an umbrella
float person(vec3 p,out float id){
 float st=T*4.6,sw=sin(st);p.y-=.025*abs(cos(st));id=0.;
 float coat=max(length(p.xz*vec2(1.,1.3))-mix(.30,.175,sat((p.y-.62)/.82)),max(.58-p.y,p.y-1.46))*.8;
 float sh=length((p-vec3(0.,1.42,0.))*vec3(1.,1.6,1.25))-.225,head=length((p-vec3(0.,1.70,0.))*vec3(1.,.86,1.))-.112;
 vec3 l=p;l.x=abs(l.x)-.095;float side=p.x>0.?1.:-1.,k=sat((.70-p.y)/.66);l.z-=side*sw*.30*k-.05*k*k;float leg=max(length(l.xz)-mix(.078,.060,k),max(-p.y,p.y-.72))*.8;
 float b=smin2(smin2(coat,sh*.7,.07),head*.86,.04);b=min(b,leg);
 vec3 u=p-vec3(.16,1.92,.02);float r=length(u*vec3(1.,1.18,1.)),a=atan(u.z,u.x);float dome=max(abs(r-.72+.022*cos(a*8.))-.006,.17+.030*cos(a*8.)-u.y);
 float stick=max(length(u.xz)-.012,max(u.y-.72,-.52-u.y));if(dome<b){id=1.;b=dome;}return min(b,stick)*.86;}
bool meet(vec3 e,vec3 d,float lim,int steps,out float t,out float id,out vec3 n){
 vec3 o=e-walker,c=o-vec3(0.,1.3,0.);float b=dot(c,d),q=b*b-dot(c,c)+2.0;t=1e4;id=0.;n=vec3(0.);if(q<0.)return false;
 float s=max(0.,-b-sqrt(q)),end=min(-b+sqrt(q),lim),i2;for(int i=0;i<steps;i++){float k=person(o+d*s,id);if(k<.0009*s+.001){t=s;vec2 e2=vec2(.007,0.);vec3 p=o+d*s;
  n=normalize(vec3(person(p+e2.xyy,i2)-person(p-e2.xyy,i2),person(p+e2.yxy,i2)-person(p-e2.yxy,i2),person(p+e2.yyx,i2)-person(p-e2.yyx,i2))+1e-5);return true;}s+=k;if(s>end)break;}return false;}
vec3 dress(vec3 p,vec3 n,vec3 d,float id){float rim=pow(1.-sat(abs(dot(n,d))),2.2);vec3 side=mix(accB,accA,.5+.5*n.x),up=skyLo*.35+skyHi;
 if(id>.5){float back=pow(sat(dot(d,sun)),3.);return mix(accA,sunCol,.35)*(.030+.10*sat(n.y))+side*rim*.42+sunCol*back*.34+up*.16;}
 return vec3(.018,.021,.024)*(up*3.+.5)+side*rim*.40*dark+sunCol*rim*sat(.3+dot(d,sun))*.38;}
vec3 look(vec3 e,vec3 d,int steps,int fig,out float dist){
 vec3 n;vec2 id;vec4 h=trace(e,d,steps,n,id);dist=h.w;vec3 c;
 if(h.w>399.)c=sky(d);else if(n.y>.5)c=skyLo*.05+skyHi*.4+accA*.01;
 else{float face=abs(dot(n,d));c=facade(h.xyz,n,id,h.w,face);c+=sunCol*sat(dot(n,sun))*.14*(1.-dark);float fr=pow(1.-sat(-dot(n,d)),4.);c+=sky(reflect(d,n))*fr*.42;}
 float y=max(0.,h.y),a=1.-exp(-min(h.w,240.)*.0072*haze);vec3 f=mix(fogCol,mix(accA,accB,.5+.5*sin(h.z*.021+1.))*.36+fogCol*.5,.42*dark*exp(-y*.040));
 f+=sunCol*pow(max(0.,dot(d,sun)),8.)*.40*(1.-dark*.45);c=mix(c,f,a);
 float ft,fi;vec3 fn;if(meet(e,d,h.w,fig,ft,fi,fn)){c=mix(dress(e+d*ft,fn,d,fi),fogCol,.05);dist=ft;}
 return c;}
void main(){
 vec3 d=ray(uv),e=eye;float t;vec3 c;float g=d.y<0.?-e.y/d.y:1e4;c=look(e,d,34,40,t);
 if(g<t){
  vec3 p=e+d*g;float close=exp(-g*.03);float wet=smoothstep(.34,.60,tx(p.xz*.019).r+.12*tx(p.xz*.09).g);
  vec2 rn=(tx(p.xz*.43+vec2(0.,T*.01)).rb-.5)*.06+(tx(p.xz*1.7).gr-.5)*.05*close;
  for(int k=0;k<2;k++){vec2 rc=p.xz*(1.4+float(k)*.9)+float(k)*7.,ri=floor(rc),rf=fract(rc)-.5;float rh=hash2(ri),age=fract(T*1.1+rh*9.),rr=length(rf-(rh-.5)*.3);rn+=normalize(rf+1e-4)*sin((rr-age*.5)*34.)*exp(-pow((rr-age*.5)*13.,2.))*(1.-age)*.11*close;}
  vec3 n=normalize(vec3(rn.x*mix(2.2,.55,wet),1.,rn.y*mix(2.2,.55,wet))),r=reflect(d,n);r.y=abs(r.y)+.004;float rd;
  vec3 re=look(p+vec3(0.,.02,0.),r,20,26,rd);float fr=mix(.12,1.,pow(1.-sat(-dot(d,n)),3.2));
  vec3 road=vec3(.010,.012,.013)*(.5+.9*tx(p.xz*.6).r)+skyHi*.05;float x=p.x;vec3 cars=vec3(0.);float aa=.05+g*.0016;
  for(int k=0;k<4;k++){float l=float(k),lx=(k<2?-1.:1.)*(2.0+mod(l,2.)*1.55),dr=k<2?1.:-1.;float tr=tail(p.z,l,dr,seed);float lane=exp(-pow((abs(x-lx)-.40)/(.06+aa),2.));cars+=(k<2?vec3(1.,.90,.74):vec3(1.,.08,.07))*tr*lane*1.3;}
  float dash=smoothstep(.07+aa,.04,abs(x))*step(.5,fract(p.z*.16));
  c=mix(road,road*.45,wet)+vec3(.45,.5,.48)*dash*.07+re*fr*mix(.34,1.08,wet)+cars*(1.+.6*wet);
  vec2 sf=p.xz-walker.xz;c*=1.-.45*exp(-dot(sf,sf)*5.);
  float a=1.-exp(-g*.0072*haze);c=mix(c,mix(fogCol,mix(accA,accB,.5)*.42,.34*dark),a);t=g;}
 float rain=0.;for(int k=0;k<3;k++){float l=float(k),z=30.+l*26.;vec2 q=vec2(uv.x*aspect+uv.y*(.05+.02*l),uv.y)*vec2(z,z*.080);q.y+=T*(3.8+l*1.2);vec2 i=floor(q);float h=hash2(i+l*31.);vec2 f=fract(q);
  rain+=step(.78,h)*smoothstep(.050,.0,abs(f.x-.5+(h-.89)*2.))*smoothstep(0.,.5,f.y)*smoothstep(1.,.5,f.y)*(.34-.08*l);}
 c+=rain*(skyLo*.5+mix(accA,accB,uv.x)*.20*dark+.035);
 o=expose(c,t);}`;

  // ── Product ───────────────────────────────────────────────────────────────
  const PRODUCT = SCENE + `
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float bottle(vec3 p){return box(p-vec3(0.,.92,0.),vec3(.66,.86,.30),.13);}
float cap(vec3 p){p.y-=2.06;float r=length(p.xz);float c=max(r-.235,abs(p.y)-.22);c=length(max(vec2(r-.215,abs(p.y)-.20),0.))-.02;return min(c,max(r-.15,abs(p.y+.26)-.07));}
float silk(vec3 p,out float s){
 float a=atan(p.z,p.x),r=length(p.xz),best=9.;s=0.;
 for(int k=0;k<2;k++){float ph=float(k)*PI+T*.22,R=1.36+.24*sin(a*2.+T*.4+float(k)*2.);
  float y=.98+.74*sin(a+ph)+.12*sin(a*3.-T*.6+float(k));float wdt=.20+.11*sin(a*2.-T*.35+float(k)*1.7);
  float dy=p.y-y,cu=.16*sin(dy*7.+a*3.+T*.8);float d=length(vec2(r-R-cu,max(0.,abs(dy)-wdt)))-.012;if(d<best){best=d;s=dy/wdt;}}
 return best*.5;}
vec3 room(vec3 d){float g=dot(d,normalize(vec3(-.35,.10,-1.)));return mix(fogCol*.30,skyHi*.5+fogCol*.12,sat(d.y*1.6+.2))+mix(accB,accA,.45)*pow(sat(g),14.)*.34+sunCol*pow(sat(dot(d,normalize(vec3(-.9,.35,-.6)))),6.)*.10;}
vec3 env(vec3 d){
 vec3 c=mix(fogCol*.55,skyHi*.55,sat(d.y*.5+.5));
 vec3 q=d;q.xz*=rot(.12*sin(T*.21));
 float key=smoothstep(.20,.10,abs(q.x+.74))*smoothstep(.62,.42,abs(q.y-.22))*step(-.2,q.z+.9);
 float rimR=smoothstep(.085,.045,abs(q.x-.80))*smoothstep(.85,.6,abs(q.y-.12));
 float top=smoothstep(.72,.93,q.y);
 float grid=.82+.18*smoothstep(.02,.06,abs(fract(q.y*5.)-.5));
 c+=sunCol*key*2.5*grid+accA*rimR*2.7+skyLo*top*1.6;
 c+=accB*.55*pow(max(0.,dot(q,normalize(vec3(.35,-.05,-1.)))),5.);
 return c;}
float scene(vec3 p,out float id,out float s){float b=bottle(p),c=cap(p),k=silk(p,s);id=1.;float d=b;if(c<d){d=c;id=2.;}if(k<d){d=k;id=3.;}return d;}
vec3 norm(vec3 p){vec2 k=vec2(.004,-.004);float i,s;return normalize(k.xyy*scene(p+k.xyy,i,s)+k.yyx*scene(p+k.yyx,i,s)+k.yxy*scene(p+k.yxy,i,s)+k.xxx*scene(p+k.xxx,i,s));}
vec3 material(vec3 p,vec3 d,float id,float s){
 vec3 n=norm(p),r=reflect(d,n);float f=pow(1.-sat(-dot(n,d)),4.);
 if(id<1.5){
  // Thick glass: bend the view, tint it by the liquid, keep the edges bright
  vec3 q=refract(d,n,.70);float inside=0.;vec3 pp=p;for(int i=0;i<9;i++){float b=-bottle(pp+q*.03);inside+=max(b,.02);pp+=q*max(b,.05);}
  float level=1.42+.018*sin(p.x*9.+T*2.)+.02*sin(T*1.1),wet=smoothstep(level+.01,level-.01,pp.y);
  vec3 tint=mix(vec3(1.),mix(accB,sunCol,.42)*1.25,wet*.86);
  vec3 back=env(normalize(q+vec3(0.,.02,0.)))*exp(-inside*(1.-tint)*1.5);
  back+=mix(accB,sunCol,.5)*wet*(.10+.42*pow(sat(.5+.5*dot(q,normalize(vec3(-.6,.3,-.7)))),4.));
  float stem=smoothstep(.030,.012,abs(pp.x-.01))*step(.32,pp.y)*step(pp.y,1.8);back=mix(back,vec3(.9,1.,.97)*.42,stem*.5);
  float edge=smoothstep(.10,.0,abs(abs(p.x)-.60))*.22+smoothstep(.09,.0,abs(p.y-.13))*.25;
  vec3 c=back*.92+env(r)*(.055+.95*f)+vec3(.85,1.,.95)*edge*.32;
  // Engraved mark, three petals
  vec2 m=(p.xy-vec2(0.,.92))/.27;if(p.z>.2){float w=9.;for(int k=0;k<3;k++){float a=2.62-float(k)*1.92;vec2 z=(m-vec2(.42,-.10))*rot(-a);z.x-=.52;float leaf=length(z*vec2(1.,2.1+z.x*.8))-.50;w=min(w,abs(leaf));}
   c+=vec3(.80,1.,.94)*smoothstep(.055,.012,w)*.75;}
  return c;}
 if(id<2.5){vec3 metal=mix(vec3(.94,.80,.55),vec3(.78,.86,.86),dark);float br=.92+.08*sin(atan(p.z,p.x)*90.);return metal*env(r)*br*(.55+.6*f)+metal*.03;}
 // Silk: thin, lit from both sides
 float df=abs(dot(n,normalize(vec3(-.7,.5,.5)))),back=pow(sat(dot(d,-normalize(vec3(-.6,.2,-.7)))),2.);
 vec3 c=mix(accB,accA,.5+.5*s)*(.10+.62*df*df)+sunCol*pow(sat(dot(r,normalize(vec3(-.74,.3,.6)))),16.)*.85+mix(accA,sunCol,.4)*f*.85;return c+accA*back*.12;}
void main(){
 vec3 d=ray(uv),e=eye;float t=0.,id=0.,s=0.,water=d.y<0.?-e.y/d.y:1e4,h=0.;vec3 c;
 vec3 oc=e-vec3(0.,1.,0.);float b=dot(oc,d),q=b*b-dot(oc,oc)+4.9;
 if(q>0.){t=max(0.,-b-sqrt(q));float end=min(-b+sqrt(q),water);for(int i=0;i<78;i++){float k=scene(e+d*t,id,s);if(k<.0012*t+.0006){h=1.;break;}t+=k*.92;if(t>end)break;}}
 float depth;
 if(h>.5){c=material(e+d*t,d,id,s);depth=t;}
 else if(water<60.){
  vec3 p=e+d*water;float fd=exp(-water*.05);vec2 w=(tx(p.xz*.11+T*.006).rg-.5)*.16+(tx(p.xz*.42-T*.012).ba-.5)*.07;
  float rr=length(p.xz);w+=p.xz/max(rr,.1)*sin(rr*11.-T*3.2)*exp(-rr*.62)*.075*smoothstep(.5,1.,rr);
  vec3 n=normalize(vec3(w.x*fd,1.,w.y*fd)),r=reflect(d,n);r.y=abs(r.y);float t2=.02,i2,s2,h2=0.;
  vec3 oc2=p-vec3(0.,1.,0.);float b2=dot(oc2,r),q2=b2*b2-dot(oc2,oc2)+4.9;
  if(q2>0.){t2=max(.02,-b2-sqrt(q2));float end=-b2+sqrt(q2);for(int i=0;i<44;i++){float k=scene(p+r*t2,i2,s2);if(k<.004){h2=1.;break;}t2+=k;if(t2>end)break;}}
  vec3 re=h2>.5?material(p+r*t2,r,i2,s2):mix(env(r)*.6,room(r),.45);float f=mix(.09,1.,pow(1.-sat(dot(-d,n)),3.2));
  c=mix(fogCol*.08,re,f)+accA*.014/(.25+rr*rr*.5);c=mix(c,room(d),1.-fd*fd);depth=water;}
 else{c=room(d);depth=60.;}
 // Backlight mist and floating motes
 float m=tx(vec2(uv.x*aspect*.32+T*.006,uv.y*.42)).r*tx(vec2(uv.x*.21-T*.004,uv.y*.31+.4)).g;c+=mix(accB,sunCol,.3)*pow(sat(m*3.-.5),2.)*.10*haze*(1.-h*.7);
 vec2 g=vec2(uv.x*aspect,uv.y+T*.006)*15.,gi=floor(g);float gh=hash2(gi);c+=accA*step(.86,gh)*smoothstep(.11,.0,length(fract(g)-.5+(gh-.93)*4.*vec2(1.,.7)))*(.35+.35*sin(T*1.3+gh*70.))*.6;
 o=expose(c,depth);}`;

  // ── Deep sea ──────────────────────────────────────────────────────────────
  const OCEAN = SCENE + `
uniform vec4 jelly[4]; // centre and size
vec4 creature(vec3 p,float ph){
 // xyz light, w density. Space is scaled so the bell has a radius of one.
 float beat=sin(T*1.5+ph),sq=1.+.13*beat*smoothstep(.9,-.6,p.y);vec3 q=p;q.xz/=sq;q.y*=1.-.08*beat;
 float a=atan(q.z,q.x),r=length(q.xz),R=length(q*vec3(1.,1.16,1.));
 float rim=smoothstep(-.52,-.30,q.y+.05*sin(a*12.+T)),shell=abs(R-1.);
 float ribs=pow(.5+.5*cos(a*16.+.6*sin(q.y*4.)),6.),bell=exp(-shell*26.)*rim*(.30+.85*ribs*smoothstep(-.4,.8,q.y+.6))+exp(-shell*9.)*rim*.12;
 float edge=exp(-pow((q.y+.36+.04*sin(a*16.+T*2.))*13.,2.))*exp(-abs(r-.93)*17.);
 float gut=exp(-length(q*vec3(1.6,2.2,1.6)-vec3(0.,.55,0.))*3.4)*.95;
 float four=pow(.5+.5*cos(a*4.+.8),8.)*exp(-abs(r-.34)*11.)*exp(-pow((q.y-.42)*6.,2.))*1.6;
 // Frilled arms in the middle, thin tentacles around
 float y=-q.y-.2,arm=0.,ten=0.;
 if(y>0.){float sw=y*.16;vec2 c=q.xz+vec2(sin(y*1.9-T*1.3+ph),cos(y*1.6-T*1.1+ph))*sw;float ca=atan(c.y,c.x),cr=length(c);
  float fr=.20+.10*sin(y*5.-T*2.+ph)+.07*sin(ca*5.+y*9.);arm=exp(-abs(cr-fr*.8)*15.)*exp(-y*.62)*smoothstep(3.6,2.2,y)*(.55+.45*sin(ca*4.+y*13.-T*2.));
  vec2 g=q.xz+vec2(sin(y*1.3-T*1.2+ph),cos(y*1.1-T+ph*2.))*y*.13;float ga=atan(g.y,g.x),gr=length(g),n=18.,w=(fract(ga*n/TAU+.5)-.5)*TAU/n*gr;
  float out_=.86-.05*y+.05*sin(y*3.-T*1.6+floor(ga*n/TAU+.5)*2.);ten=exp(-length(vec2(w,gr-out_))*46.)*exp(-y*.40)*smoothstep(4.4,2.6,y);}
 float pulse=.75+.45*exp(-pow((fract(T*.16+ph*.2)*4.-1.-q.y*-1.)*1.5,2.));
 vec3 c=mix(accA,accB,sat(.5-q.y*.35))*(bell*1.1+edge*2.)+sunCol*(gut*.62+four*.9)+mix(accB,sunCol,.35)*arm*.85*pulse+accA*ten*2.6*pulse;
 return vec4(c,bell*.42+arm*.45+gut*.35+edge*.35);}
void main(){
 vec3 d=ray(uv),e=eye;float up=d.y*.5+.5;vec3 c=mix(fogCol*.30,skyHi*.62,pow(sat(up),2.2));
 // Light from the surface
 vec3 L=normalize(vec3(sun.x*.4,1.,sun.z*.4-.3));float m=max(0.,dot(d,L));vec2 sh=d.xz/(d.y+1.25);
 float rays=tx(vec2(atan(sh.x+.2,1.4+sh.y)*.52+T*.0016,.13+T*.0012)).r*.65+tx(vec2(atan(sh.x+.2,1.4+sh.y)*1.7-T*.002,.7)).g*.35;
 c+=mix(skyLo,sunCol,.4)*(pow(m,2.6)*.32+pow(sat(rays*1.9-.62),2.)*smoothstep(-.45,.75,d.y)*.72);
 vec3 light=vec3(0.);float tr=1.,depth=60.;
 for(int k=0;k<4;k++){ // sorted from near to far by the script
  vec4 J=jelly[k];vec3 oc=(e-J.xyz)/J.w-vec3(0.,-1.1,0.);float b=dot(oc,d),q=b*b-dot(oc,oc)+9.6;if(q<0.)continue;q=sqrt(q);
  float a0=max(0.,-b-q),a1=-b+q;if(a1<0.)continue;int N=k==0?64:30;float dt=(a1-a0)/float(N),j=hash2(gl_FragCoord.xy*.71+fract(T)*7.+float(k));float fg=exp(-length(J.xyz-e)*.075*haze);
  for(int i=0;i<N;i++){vec3 p=oc+d*(a0+dt*(float(i)+j))+vec3(0.,-1.1,0.);vec4 s=creature(p,float(k)*2.1+seed);light+=tr*s.rgb*dt*1.9*fg;tr*=exp(-s.w*dt*1.5);if(k==0&&s.w>.10&&depth>59.)depth=(a0+dt*float(i))*J.w;if(tr<.03)break;}}
 c=c*tr+light;
 // Drifting plankton in three depths
 for(int k=0;k<3;k++){float l=float(k);vec2 g=(vec2(uv.x*aspect,uv.y)+vec2(sin(T*.05+l)*.05,T*(.006+.004*l))-(aim.xy-eye.xy)*.0*l)*(9.+l*9.),i=floor(g);float h=hash2(i+l*17.);
  float s=.10/(1.+l*.7)*(.6+h);c+=mix(accA,sunCol,h)*step(.72,h)*smoothstep(s,0.,length(fract(g)-.5+(h-.86)*2.2*vec2(1.,.8)))*max(0.,.30+.35*sin(T*(.8+h)+h*60.))*(.55-.13*l);}
 o=expose(c,depth);}`;

  // ── Developing the plate ──────────────────────────────────────────────────
  const DEVELOP = HEAD + LIB + `in vec2 uv;out vec4 o;uniform sampler2D plate,grain;
uniform vec2 view,size;uniform vec4 rect;uniform float round_,dpr,T,resolve,step_,focus,aperture,look,wipe,wipeTo,spill,open;uniform vec3 tint,shadow,page,accA;uniform float seed;
vec3 at(vec2 p,float l){return textureLod(plate,p,l).rgb;}
vec3 soft(vec2 p,float l){vec2 e=exp2(l)/size*.5;return (textureLod(plate,p+e,l).rgb+textureLod(plate,p-e,l).rgb+textureLod(plate,p+vec2(e.x,-e.y),l).rgb+textureLod(plate,p+vec2(-e.x,e.y),l).rgb)*.25;}
vec3 curve(vec3 x){x*=1.05;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float luma(vec3 c){return dot(c,vec3(.30,.55,.15));}
float lum(vec2 p){return luma(curve(at(p,.6)));}
vec3 graded(vec2 p){
 float z=textureLod(plate,p,1.).a*90.,coc=sat(abs(z-focus)/max(z,.1)*aperture);
 vec3 c=mix(at(p,0.),soft(p,coc*3.4),smoothstep(.02,.14,coc));
 vec3 sharp=c-soft(p,1.);c+=sharp*.35*(1.-coc);
 vec3 glow=soft(p,3.)*.34+soft(p,4.)*.33+soft(p,5.)*.33;c+=max(glow-.35,0.)*.55+glow*vec3(.07,.05,.05);
 c=curve(c);float l=luma(c);c=mix(c,c*tint,smoothstep(.25,.9,l)*.55);c+=shadow*(1.-smoothstep(0.,.42,l))*.55;
 c=mix(vec3(luma(c)),c,1.10);return c;}
vec3 raw(vec2 p){vec3 c=curve(at(p,0.)*.8);c=mix(vec3(luma(c)),c,.42);return c*.52+.17;}
vec3 sketch(vec2 p){
 vec2 e=1.35/size;float a=lum(p+vec2(-e.x,-e.y)),b=lum(p+vec2(0.,-e.y)),c=lum(p+vec2(e.x,-e.y)),d=lum(p+vec2(-e.x,0.)),f=lum(p+vec2(e.x,0.)),g=lum(p+vec2(-e.x,e.y)),h=lum(p+vec2(0.,e.y)),i=lum(p+vec2(e.x,e.y));
 vec2 s=vec2(c+2.*f+i-a-2.*d-g,g+2.*h+i-a-2.*b-c);float za=textureLod(plate,p+e,0.).a-textureLod(plate,p-e,0.).a;float ink=smoothstep(.10,.55,length(s))+smoothstep(.004,.03,abs(za));
 vec2 q=p*size;float l=lum(p),tooth=textureLod(grain,q/230.,0.).b;
 float hatch=smoothstep(.40,.62,abs(fract((q.x+q.y)*.105)-.5)*2.)*smoothstep(.46,.20,l)+smoothstep(.40,.62,abs(fract((q.x-q.y)*.105+.3)-.5)*2.)*smoothstep(.24,.08,l);
 hatch*=1.-smoothstep(.55,.9,textureLod(plate,p,2.).a);float line=sat(ink*.95+hatch*.36)*(.55+.75*tooth);vec3 paper=vec3(.022,.062,.052)+.012*tooth;
 vec2 third=abs(fract(p*3.+.0)-.0);float grid=(step(abs(p.x-1./3.),.7/size.x)+step(abs(p.x-2./3.),.7/size.x)+step(abs(p.y-1./3.),.7/size.y)+step(abs(p.y-2./3.),.7/size.y))*.10;
 return paper+vec3(.70,1.,.90)*line*.80+vec3(.3,.9,.7)*grid;}
// Noise the way a latent looks: coarse coloured blocks that lose strength step by step.
vec3 noisy(vec2 p,float k){vec2 q=p*size;float s=floor(step_);vec3 n=vec3(0.);
 for(int i=0;i<3;i++){float c=i==0?14.:i==1?5.:1.6;vec2 g=floor(q/c);n+=(vec3(hash2(g+s*1.7+seed),hash2(g+s*2.9+11.),hash2(g+s*4.1+23.))-.5)*(i==0?.75:i==1?.8:.75);}return mix(vec3(luma(n)),n,.62);}
vec3 latent(vec2 p,float k,float flat_){
 float a=k*k*(3.-2.*k),l=mix(6.5,0.,sat(k*1.16));vec3 end=flat_>.5?raw(p):graded(p),c=l<.05?end:mix(curve(soft(p,l)*1.05),end,smoothstep(.55,1.,k));
 vec3 n=noisy(p,k);float s=1.-a;return c*(1.-s*.72)+mix(vec3(.10,.16,.15),vec3(.10),k)*s+n*s*vec3(.62,.78,.72);}
vec3 film(vec2 p,float mode){
 if(mode<.3)return latent(p,resolve,0.);
 if(mode<.6)return latent(p,resolve,1.);
 if(mode<1.5){float t=textureLod(grain,p*vec2(1.7,1.),0.).r;return vec3(.010,.032,.027)+vec3(.04,.12,.10)*t*.3;}
 if(mode<2.5)return sketch(p);
 if(mode<4.5)return raw(p);
 return graded(p);}
float edge(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 vec2 px=vec2(uv.x,1.-uv.y)*view,c=rect.xy+rect.zw*.5;float d=edge(px-c,rect.zw*.5,round_),in_=clamp(.5-d*dpr,0.,1.);
 vec3 col=page;
 if(in_<1.&&spill>0.){ // the picture lights the room around it
  vec2 q=clamp((px-rect.xy)/rect.zw,vec2(.02),vec2(.98));q.y=1.-q.y;float f=exp(-max(0.,d)/(min(view.x,view.y)*.20));
  col+=curve(soft(q,6.)*1.1)*f*f*.42*spill*resolve;
  float floor_=smoothstep(rect.y+rect.w,view.y,px.y);col+=curve(soft(vec2(q.x,.25),6.))*floor_*(1.-floor_)*.20*spill*exp(-abs(px.x-c.x)/rect.z*1.6);}
 if(in_>0.){
  vec2 p=(px-rect.xy)/rect.zw;p.y=1.-p.y;vec3 f;
  if(wipe<=0.)f=film(p,look);else if(wipe>=1.)f=film(p,wipeTo);
  else{float w=wipe*1.16-.08,x=p.x-w+.012*sin(p.y*9.+T);f=x<0.?film(p,wipeTo):film(p,look);f+=accA*exp(-abs(x)*rect.z*.20)*.85+accA*exp(-abs(x)*rect.z*.018)*.10;}
  vec2 v=p-.5;f*=1.-dot(v,v)*.58;
  float g=(hash2(floor(px*max(1.,dpr))+fract(T*13.7)*517.)-.5);f+=g*(.052-.024*luma(f));
  if(open<1.)f*=smoothstep(0.,.02,open*.52-abs(p.y-.5));
  col=mix(col,f,in_);}
 col+=(hash2(gl_FragCoord.xy+fract(T)*61.)-.5)/255.;o=vec4(max(col,0.),1.);}`;

  // ── The look of each light. Colours are linear and tuned by eye. ──────────
  const LIGHTS = {
    golden: { sun: [-.46, .145, -.86], sunCol: [1.75, .94, .44], skyHi: [.13, .20, .34], skyLo: [.86, .43, .21], fogCol: [.62, .33, .19], accA: [1.25, .62, .26], accB: [.95, .28, .20], dark: 0, haze: 1.05, tint: [1.07, 1, .90], shadow: [0, .012, .030], ev: 1 },
    blue: { sun: [-.62, .24, -.74], sunCol: [.66, .86, 1.20], skyHi: [.014, .034, .095], skyLo: [.105, .185, .36], fogCol: [.070, .125, .245], accA: [.36, .82, 1.4], accB: [.50, .42, 1.2], dark: 1, haze: 1, tint: [.95, 1, 1.08], shadow: [.0, .006, .034], ev: 1.12 },
    neon: { sun: [.52, .30, -.80], sunCol: [1.10, .70, 1.0], skyHi: [.012, .010, .042], skyLo: [.120, .038, .160], fogCol: [.070, .026, .105], accA: [.22, 1.25, 1.30], accB: [1.45, .18, .72], dark: 1, haze: 1.1, tint: [1.04, .97, 1.05], shadow: [.016, .0, .030], ev: 1.12 },
    emerald: { sun: [-.40, .27, -.88], sunCol: [.74, 1.30, 1.08], skyHi: [.004, .022, .024], skyLo: [.030, .165, .135], fogCol: [.016, .098, .080], accA: [.24, 1.45, 1.05], accB: [.04, .72, .48], dark: 1, haze: 1, tint: [.95, 1.04, 1], shadow: [.0, .020, .016], ev: 1.1 }
  };
  const LENSES = { wide: { fov: 53, aperture: .10 }, normal: { fov: 29, aperture: .50 }, close: { fov: 17, aperture: 1.25 } };

  // Camera positions. "a" travels from 0 to 1 and back, "o" is the slow drift.
  const ease = t => t * t * (3 - 2 * t);
  const crest = z => 2.3 * Math.sin(z * .105) + .9 * Math.sin(z * .23 + .9) * ease(Math.min(1, Math.abs(z) / 14)) + z * .035;
  const WORLDS = {
    desert(lens, move, a, k) {
      const far = { wide: 6.6, normal: 10.5, close: 13.5 }[lens], y = { wide: 1.35, normal: 1.6, close: 1.75 }[lens];
      let dist = far, angle = .20, h = y, look = { wide: 2.5, normal: 2.0, close: 1.45 }[lens];
      if (move === 'push') dist = far * (1.36 - .56 * a); if (move === 'orbit') angle = -.16 + .62 * a; if (move === 'crane') { h = y - .35 + 3.4 * a; look -= .35 * a; } if (move === 'hand') dist = far * (1.08 - .12 * a);
      const z = Math.cos(angle) * dist;
      return { eye: [crest(z) + Math.sin(angle) * dist + .25, h + .55 * Math.sin(z * .052) - .01 * z, z], aim: [{ wide: .75, normal: .45, close: .12 }[lens], look, 0], focus: dist };
    },
    city(lens, move, a, k) {
      // Everything travels with the walker, who never stops.
      const wz = -k * 1.45, back = { wide: 5.1, normal: 9.5, close: 13.5 }[lens]; let dist = back, x = { wide: 1.15, normal: .9, close: .55 }[lens], h = { wide: .95, normal: 1.5, close: 1.75 }[lens], up = { wide: 2.05, normal: 1.95, close: 1.55 }[lens];
      if (move === 'push') dist = back * (1.45 - .62 * a); if (move === 'orbit') x += -2.6 + 4.6 * a; if (move === 'crane') { h += 7.5 * a; dist = back * (1.1 + .55 * a); up -= .5 * a; }
      return { eye: [x, h, wz + dist], aim: [.12, up, wz], focus: dist, walker: [0, 0, wz], sun: [-.075, { wide: .30, normal: .215, close: .135 }[lens], -1] };
    },
    product(lens, move, a, k) {
      const far = { wide: 4.9, normal: 7.4, close: 9.2 }[lens]; let dist = far, angle = .30, h = { wide: 1.0, normal: 1.35, close: 1.5 }[lens], look = { wide: 1.12, normal: 1.12, close: 1.22 }[lens];
      if (move === 'push') dist = far * (1.24 - .34 * a); if (move === 'orbit') angle = -.72 + 1.44 * a; if (move === 'crane') h += -.45 + 2.6 * a; if (move === 'hand') angle += .06;
      return { eye: [Math.sin(angle) * dist, h, Math.cos(angle) * dist], aim: [0, look, 0], focus: dist - .3 };
    },
    ocean(lens, move, a, k) {
      const far = { wide: 5.4, normal: 8.8, close: 10.4 }[lens]; let dist = far, angle = .1, h = { wide: -1.5, normal: -.9, close: .1 }[lens], look = { wide: .05, normal: -.35, close: .1 }[lens];
      if (move === 'push') dist = far * (1.3 - .42 * a); if (move === 'orbit') angle = -.6 + 1.2 * a; if (move === 'crane') { h += -1.4 + 3.6 * a; } if (move === 'hand') angle += .08;
      return { eye: [Math.sin(angle) * dist, h, Math.cos(angle) * dist], aim: [{ wide: .5, normal: .3, close: 0 }[lens], look, 0], focus: dist };
    }
  };
  const halton = (i, b) => { let f = 1, v = 0; while (i > 0) { f /= b; v += f * (i % b); i = Math.floor(i / b); } return v; };
  const SOURCES = { desert: DESERT, city: CITY, product: PRODUCT, ocean: OCEAN };

  C.shot = (canvas, options = {}) => {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !options.soft });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
    const later = gl.getExtension('KHR_parallel_shader_compile');
    const programs = {};
    let lost = false, tables, plate, past, count = 0, cut = true, blank, w = 1, h = 1, dpr = 1, quality = options.quality || 1, shape = '';

    function start(fs) {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
        if (C.debug && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      }
      gl.linkProgram(p); return { p };
    }
    function finish(kit) {
      if (kit.use) return kit;
      if (!gl.getProgramParameter(kit.p, gl.LINK_STATUS)) { if (C.debug) console.error(gl.getProgramInfoLog(kit.p)); throw new Error('shader'); }
      const set = {};
      for (let i = 0, n = gl.getProgramParameter(kit.p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const { name, type } = gl.getActiveUniform(kit.p, i), at = gl.getUniformLocation(kit.p, name);
        set[name.replace('[0]', '')] = type === gl.FLOAT ? v => gl.uniform1f(at, v) : type === gl.FLOAT_VEC2 ? v => gl.uniform2fv(at, v) : type === gl.FLOAT_VEC3 ? v => gl.uniform3fv(at, v) : type === gl.FLOAT_VEC4 ? v => gl.uniform4fv(at, v) : v => gl.uniform1i(at, v);
      }
      kit.use = (...all) => { gl.useProgram(kit.p); for (const values of all) for (const k in values) set[k]?.(values[k]); };
      return kit;
    }
    const ready = kit => !!kit && (!!kit.use || !later || gl.getProgramParameter(kit.p, later.COMPLETION_STATUS_KHR));
    function target(tw, th, mips, repeat) {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, tw, th, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('target');
      return { tex, fb, w: tw, h: th };
    }
    const quad = () => { gl.bindVertexArray(blank); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const into = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height); };
    const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t.tex); };

    function build() {
      for (const k in programs) delete programs[k];
      blank = gl.createVertexArray(); shape = ''; plate = past = null;
      const bake = finish(start(BAKE)); tables = [target(512, 512, true, true), target(512, 512, true, true)];
      tables.forEach((t, kind) => { into(t); bake.use({ kind }); quad(); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.generateMipmap(gl.TEXTURE_2D); });
      programs.develop = start(DEVELOP); programs[now.world] = start(SOURCES[now.world]);
    }
    // The plate keeps the shape of the picture, at a size the device can afford.
    function size(aspect) {
      const area = (w * dpr < 1100 ? 300e3 : 560e3) * quality, th = Math.max(120, Math.round(Math.sqrt(area / aspect) / 8) * 8), tw = Math.max(120, Math.round(th * aspect / 8) * 8);
      const key = tw + 'x' + th; if (key === shape) return; shape = key;
      for (const t of [plate, past]) if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
      plate = target(tw, th, true, false); past = target(tw, th, true, false); cut = true;
    }

    const now = { world: 'desert', light: 'emerald', lens: 'wide', move: 'push', ...options.shot };
    const mixed = {}; // light values glide between presets
    const blend = (key, to, k) => { const from = mixed[key]; mixed[key] = from === undefined || k >= 1 ? (Array.isArray(to) ? [...to] : to) : Array.isArray(to) ? to.map((v, i) => from[i] + (v - from[i]) * k) : from + (to - from) * k; return mixed[key]; };
    let fov = 0, seed = 1;

    try { build(); } catch { return null; }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { try { build(); lost = false; } catch { lost = true; } });

    return {
      shot: now,
      get ready() { return !lost && ready(programs.develop) && ready(programs[now.world]); },
      set(next, sudden = true) { Object.assign(now, next); if (sudden) { for (const k in mixed) delete mixed[k]; fov = 0; cut = true; } if (!programs[now.world] && !lost) programs[now.world] = start(SOURCES[now.world]); },
      warm(names = Object.keys(SOURCES)) { const next = names.find(n => !programs[n]); if (next && !lost) programs[next] = start(SOURCES[next]); return !!next; },
      reseed(v) { seed = v; },
      resize(width, height, ratio) { w = width; h = height; dpr = ratio; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); },
      ease() { if (quality <= .22) return false; quality *= .68; return true; },
      get quality() { return quality; },
      frame(s) {
        if (lost || !ready(programs.develop) || !ready(programs[now.world])) return false;
        const develop = finish(programs.develop), scene = finish(programs[now.world]), L = LIGHTS[now.light], lens = LENSES[now.lens];
        const aspect = s.aspect || s.rect[2] / s.rect[3]; size(s.bufferAspect || aspect);
        const a = ease(.5 - .5 * Math.cos(s.t * (now.move === 'hand' ? .16 : .24) + (s.phase || 0)));
        const cam = WORLDS[now.world](now.lens, now.move, a, s.t);
        const hold = s.hold && !cut && plate;
        // Tall pictures keep the subject in frame by stepping back.
        const tall = Math.max(1, Math.min(1.9, 1.32 / Math.sqrt(aspect))), eye = cam.eye.map((v, i) => i === 1 ? v : cam.aim[i] + (v - cam.aim[i]) * (now.world === 'city' ? 1 : tall)), aim = [...cam.aim];
        if (now.move === 'hand') { const n = f => Math.sin(s.t * f) * .5 + Math.sin(s.t * f * 1.73 + 1.3) * .3 + Math.sin(s.t * f * 3.1 + 4) * .2, k = cam.focus * .012; eye[0] += n(1.1) * k; eye[1] += n(1.45) * k; aim[0] += n(1.9) * k * 1.5; aim[1] += n(1.6) * k * 1.4; }
        const reach = cam.focus * (now.world === 'city' ? .05 : .16); eye[0] += (s.px || 0) * reach; eye[1] += (s.py || 0) * reach * .45;
        // Turn the head a little, to leave room for a headline beside the subject.
        if (s.pan || s.tilt) { const v = aim.map((q, i) => q - eye[i]), yaw = (s.pan || 0), c = Math.cos(yaw), n = Math.sin(yaw), l = Math.hypot(v[0], v[2]); aim[0] = eye[0] + v[0] * c - v[2] * n; aim[2] = eye[2] + v[0] * n + v[2] * c; aim[1] += l * Math.tan(s.tilt || 0); }
        if (aspect < .85 && !s.pan) aim[0] = (now.world === 'desert' ? .2 : 0) + (now.world === 'city' ? cam.aim[0] : 0);
        const goal = lens.fov * (now.world === 'city' && aspect < 1 ? 1.25 : 1); fov = fov ? fov + (goal - fov) * .08 : goal;
        const k = .09, light = { sun: blend('sun', L.sun, k), sunCol: blend('sunCol', L.sunCol, k), skyHi: blend('skyHi', L.skyHi, k), skyLo: blend('skyLo', L.skyLo, k), fogCol: blend('fogCol', L.fogCol, k), accA: blend('accA', L.accA, k), accB: blend('accB', L.accB, k), dark: blend('dark', L.dark, k), haze: blend('haze', L.haze, k) };
        const n = Math.hypot(...light.sun); light.sun = light.sun.map(v => v / n);
        gl.disable(gl.BLEND);
        if (!hold) {
        [plate, past] = [past, plate]; count++; into(plate); bind(0, tables[0]); bind(1, tables[1]); bind(2, past);
        const extra = {};
        if (cam.walker) extra.walker = cam.walker;
        if (cam.sun) { const m = Math.hypot(...cam.sun); light.sun = cam.sun.map(v => v / m); }
        if (now.world === 'ocean') {
          const bob = i => Math.sin(s.t * .5 + i * 2) * .18, all = [[0, bob(0), 0, 1], [-4.6, 1.3 + bob(1), -5.5, .62], [4.9, -.9 + bob(2), -7.5, .74], [1.9, 3 + bob(3), -12, .55]];
          extra.jelly = all.flat();
        }
        scene.use(light, extra, { size: [plate.w, plate.h], aspect, T: s.t, fov: fov * Math.PI / 180, seed, eye, aim, roll: now.move === 'hand' ? Math.sin(s.t * .7) * .012 : 0, dunes: 0, grain: 1, past: 2, keep: cut ? 0 : .56, jitter: [halton(count % 8 + 1, 2) - .5, halton(count % 8 + 1, 3) - .5] });
        quad(); cut = false;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, plate.tex); gl.generateMipmap(gl.TEXTURE_2D);
        }
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tables[1].tex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, plate.tex);
        into(null);
        develop.use({ plate: 0, grain: 1, view: [w, h], size: [plate.w, plate.h], rect: s.rect, round_: s.round || 0, dpr, T: s.t % 1000, resolve: s.resolve ?? 1, step_: s.step || 0, focus: cam.focus, aperture: s.look === 1 ? 0 : lens.aperture, look: s.look || 0, wipe: s.wipe || 0, wipeTo: s.wipeTo || 0, spill: s.spill || 0, open: s.open ?? 1, tint: L.tint, shadow: L.shadow, page: s.page || [.0039, .0353, .0314], accA: L.accA.map(v => Math.min(1, v)), seed });
        quad(); gl.bindVertexArray(null);
        return true;
      }
    };
  };
  C.shot.LIGHTS = LIGHTS;
})();
