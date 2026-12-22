/* Presses a logo into materials. A distance field of the shape gives edges, slopes and depth;
   each material is a small piece of light and texture maths. Needs kit.js and WebGL2. */
(() => {
  'use strict';
  const K = window.CEREVIK.kit;
  /** Signed distance to the edge of a drawn shape (negative inside), as floats. Felzenszwalb & Huttenlocher. */
  function field(canvas, spread) {
    const n = canvas.width, a = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, n, n).data, INF = 1e12, out = new Float32Array(n * n), run = pick => {
      const d = new Float64Array(n * n); for (let i = 0; i < n * n; i++) d[i] = pick(a[i * 4 + 3]) ? 0 : INF; const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
      const line = (get, put) => { let k = 0; for (let q = 0; q < n; q++) f[q] = get(q); v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; put(q, (q - r) * (q - r) + f[r]); } };
      for (let x = 0; x < n; x++) line(q => d[q * n + x], (q, val) => { d[q * n + x] = val; }); for (let y = 0; y < n; y++) line(q => d[y * n + q], (q, val) => { d[y * n + q] = val; }); return d; };
    const outside = run(v => v > 127), inside = run(v => v <= 127); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, alpha = a[i * 4 + 3] / 255, soft = alpha > 0 && alpha < 1 ? .5 - alpha : 0; out[(n - 1 - y) * n + x] = Math.max(-spread, Math.min(spread, (Math.sqrt(outside[i]) - Math.sqrt(inside[i]) + (soft || 0)) / n * 2)); }
    // A light blur takes the pixel steps out of the slopes.
    for (let pass = 0; pass < 7; pass++) { const t = out.slice(); for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; out[i] = (t[i] * 4 + (t[i - 1] + t[i + 1] + t[i - n] + t[i + n]) * 2 + t[i - n - 1] + t[i - n + 1] + t[i + n - 1] + t[i + n + 1]) / 16; } }
    return { width: n, height: n, data: out };
  }
  const SHADER = `
    uniform vec2 uRes;uniform float uTime,uFrom,uTo,uMix,uAge;uniform vec3 uLight;uniform sampler2D uField;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return v;}
    float sd(vec2 p){return texture(uField,p*.5+.5).r;}
    vec2 slope(vec2 p){vec2 e=vec2(.007,0.);return vec2(sd(p+e.xy)-sd(p-e.xy),sd(p+e.yx)-sd(p-e.yx))/(2.*e.x);}
    float px;
    vec3 paper(vec2 p,float d,vec2 g){
      vec2 q=p*150.;float fib=fbm(p*vec2(26.,60.)+3.)*.6+fbm(p*70.)*.4;vec3 base=vec3(.93,.905,.86)*(.93+.1*fib);
      vec2 e=vec2(.004,0.);vec2 m=vec2(fbm((p+e.xy)*38.)-fbm((p-e.xy)*38.),fbm((p+e.yx)*38.)-fbm((p-e.yx)*38.))*1.2;
      float w=.075,t=clamp(-d/w,0.,1.),k=6.*t*(1.-t)/w*.052;vec3 N=normalize(vec3(g*k-m*(1.-.7*t),1.));vec3 L=normalize(vec3(uLight.xy-p,uLight.z));
      float dif=max(dot(N,L),0.),fall=1.25/(1.+.5*dot(uLight.xy-p,uLight.xy-p));vec3 col=base*(.34+.92*dif*fall);
      vec2 s=normalize(uLight.xy-p+1e-4);float shd=0.;for(int i=1;i<7;i++){float o=float(i)*.014;shd+=smoothstep(.0,.03,sd(p+s*o))*step(d,0.);}col*=1.-.42*smoothstep(0.,6.,shd)*(1.-.5*uLight.z);
      col*=1.-.16*smoothstep(-.02,-.09,d);return col;}
    vec3 foil(vec2 p,float d,vec2 g){
      float fib=fbm(p*vec2(50.,90.));vec3 L=normalize(vec3(uLight.xy-p,uLight.z)),col=vec3(.052,.047,.045)*(.7+.9*fib)*(.6+1.5*max(L.z,0.)/(1.+1.2*dot(uLight.xy-p,uLight.xy-p)));
      float worn=smoothstep(.02,.0,d+.008*(n(p*95.)-.5))*(1.-.75*step(.968,n(p*150.))*smoothstep(-.05,0.,d));
      vec2 e=vec2(.03,0.);vec2 c=vec2(n((p+e.xy)*2.3)-n((p-e.xy)*2.3),n((p+e.yx)*2.3+5.)-n((p-e.yx)*2.3+5.))*2.6;c+=vec2(n((p+e.xy)*7.)-n((p-e.xy)*7.),n((p+e.yx)*7.)-n((p-e.yx)*7.))*.42;vec2 f=vec2(n(p*vec2(210.,120.))-.5,n(p*vec2(120.,210.)+9.)-.5)*.07;
      float rim=smoothstep(-.05,-.004,d);vec3 N=normalize(vec3(c+f+g*rim*1.1,1.));vec3 R=reflect(vec3(0.,0.,-1.),N);vec2 k=R.xy*1.5-p*.55+uLight.xy*.8;
      float band=.5+.5*sin(k.x*2.7+k.y*3.6+.6);float spec=pow(max(dot(R,normalize(vec3(uLight.xy-p,uLight.z*1.2))),0.),22.),near=1./(1.+.9*dot(uLight.xy-p,uLight.xy-p));
      vec3 gold=mix(vec3(.33,.18,.035),vec3(.86,.58,.19),smoothstep(.0,.55,band));gold=mix(gold,vec3(1.,.91,.66),smoothstep(.62,1.,band));gold=gold*(.42+.75*near)+vec3(1.,.94,.78)*spec*1.1+vec3(1.,.82,.5)*rim*.5*max(0.,dot(g,normalize(uLight.xy-p+1e-4)))-vec3(.28,.2,.1)*rim*max(0.,-dot(g,normalize(uLight.xy-p+1e-4)));
      col*=1.-.6*smoothstep(.05,0.,abs(d-.012));return mix(col,gold,worn);}
    vec3 neon(vec2 p,float d,vec2 g){
      vec2 b=p*vec2(3.4,8.4);b.x+=.5*mod(floor(b.y),2.);vec2 id=floor(b),f=fract(b);vec2 j=min(f,1.-f)/vec2(3.4,8.4);float edge=min(j.x,j.y)+.004*(fbm(p*40.)-.5),brick=smoothstep(.004,.013,edge);float tone=.55+.6*h(id);
      vec3 wall=mix(vec3(.05,.045,.045),vec3(.17,.092,.075)*tone,brick)*(.7+.6*fbm(p*34.));vec2 bn=vec2(smoothstep(.02,.0,f.x/3.4)-smoothstep(.02,.0,(1.-f.x)/3.4),smoothstep(.02,.0,f.y/8.4)-smoothstep(.02,.0,(1.-f.y)/8.4))+(vec2(fbm(p*30.),fbm(p*30.+5.))-.5)*1.5;
      float flick=uAge>1.35?1.-.05*step(.985,n(vec2(uTime*9.,2.))):step(.42,n(vec2(uTime*26.,1.)))*step(.25,uAge)*(.25+uAge*.5);
      vec3 glow=vec3(.12,1.,.72),hot=vec3(.86,1.,.95);float a=abs(d+.012),lit=(.026/(.03+a*a*7.)+.12*exp(-a*3.2))*flick;float nl=.75+.5*dot(bn,-g*sign(d+.012));
      vec3 L=vec3(uLight.xy-p,uLight.z);vec3 col=wall*(.32/(1.+3.*dot(L,L)))+wall*glow*lit*7.*max(nl,.15);
      col*=1.-.55*smoothstep(.03,.0,abs(sd(p+vec2(-.012,.03))+.012))*(1.-.7*flick);
      float r=.0165,tube=smoothstep(r+px,r-px,a),core=1.-smoothstep(0.,r,a);vec3 glass=mix(vec3(.16,.2,.19),mix(glow*1.1,hot*1.35,pow(core,.55)),flick);glass+=.35*pow(core,3.)*(1.-flick);col=mix(col,glass,tube);col+=glow*exp(-a*26.)*.55*flick*(1.-tube);return col;}
    vec3 stone(vec2 p,float d,vec2 g){
      vec2 w=vec2(p.x*.9+p.y*.7,p.y*.9-p.x*.4)*1.1+vec2(fbm(p*1.1+2.),fbm(p*1.1+8.))*1.3;float v=abs(fbm(w+1.7)-.47),v2=abs(fbm(w*2.1+4.)-.5);vec3 base=mix(vec3(.93,.925,.91),vec3(.82,.825,.82),fbm(p*2.2));base=mix(vec3(.5,.52,.53),base,smoothstep(.0,.06,v)*.7+.3);base=mix(vec3(.72,.67,.6),base,smoothstep(0.,.05,v2)*.45+.55);
      float D=.1,t=-d;vec3 N=vec3(0.,0.,1.);if(t>0.&&t<D)N=normalize(vec3(g*1.25,1.));N=normalize(N+vec3((vec2(n(p*240.),n(p*240.+7.))-.5)*.16,0.));vec3 L=normalize(vec3(uLight.xy-p,uLight.z*.8));
      float fall=1.45/(1.+.36*dot(uLight.xy-p,uLight.xy-p)),dif=max(dot(N,L),0.);vec2 s=normalize(uLight.xy-p+1e-4);float sh=0.;for(int i=1;i<9;i++){float o=float(i)*.017;float dep=min(max(t,0.),D)-o*uLight.z*1.1;sh=max(sh,smoothstep(0.,.03,dep-min(max(-sd(p+s*o),0.),D)));}
      vec3 col=base*(.27+1.02*dif*fall*(1.-.8*sh*step(0.,t)));col+=.28*pow(max(dot(reflect(-L,N),vec3(0.,0.,1.)),0.),40.)*fall*(1.-step(0.,t));col*=1.-.24*smoothstep(0.,D,t);return col;}
    vec3 thread(vec2 p,float d,vec2 g){
      vec2 q=p*92.;float tw=.5+.5*sin((q.x+q.y)*3.14159),wv=.5+.5*sin((q.x-q.y*.35)*1.6);vec3 cloth=mix(vec3(.055,.085,.16),vec3(.13,.19,.31),tw*.75+wv*.12)*(.72+.5*fbm(p*22.));vec3 L=normalize(vec3(uLight.xy-p,uLight.z));float fall=1.5/(1.+.6*dot(uLight.xy-p,uLight.xy-p));cloth*=.32+.85*L.z*fall;
      cloth*=1.-.6*smoothstep(.055,-.005,sd(p+normalize(uLight.xy-p+1e-4)*.026));
      float at=atan(g.y,g.x),sec=floor(at/1.0472+.5)*1.0472+.35;vec2 T=vec2(cos(sec),sin(sec)),B=vec2(-T.y,T.x);float s=dot(p,B)*78.,row=floor(s),along=dot(p,T)+h(vec2(row,3.))*.21,u=fract(s)*2.-1.;float seg=abs(fract(along/.21)-.5)*2.;
      float puff=clamp(-d/.07,0.,1.),bn=(1.-puff)*1.25;vec3 N=normalize(vec3(B*u*.95+g*bn,1.));vec3 V=vec3(0.,0.,1.),H=normalize(L+V),T3=normalize(vec3(T,-dot(g,T)*bn*.7));float sheen=pow(sqrt(max(0.,1.-pow(dot(T3,H),2.))),56.);
      vec3 yarn=mix(vec3(.24,.78,.62),vec3(.6,.94,.83),h(vec2(row,floor(along/.21)))*.55+.25);vec3 sat=yarn*(.24+.86*max(dot(N,L),0.)*fall)*(.62+.38*sqrt(max(0.,1.-u*u)))+vec3(.9,1.,.96)*sheen*.5*fall;sat*=1.-.3*smoothstep(.9,1.,seg);
      float rough=.006*(h(vec2(row,floor(at*3.)))-.5);return mix(cloth,sat,smoothstep(px,-px,d+rough));}
    vec3 room(vec2 p,float b){vec3 c=mix(vec3(.012,.05,.042),vec3(.03,.17,.135),smoothstep(1.,-1.,p.y+.3*p.x));for(int i=0;i<13;i++){float f=float(i);vec2 o=vec2(h(vec2(f,1.))*2.6-1.3,h(vec2(f,5.))*2.4-1.2)+.05*vec2(sin(uTime*.3+f),cos(uTime*.24+f*2.));float r=.07+.13*h(vec2(f,9.)),e=mix(.012,.3,b);vec3 k=f<8.?vec3(.22,.95,.72):vec3(1.,.68,.32);c+=k*smoothstep(r+e,r-e,length(p-o))*(.11+.2*h(vec2(f,13.)))*mix(1.,.62,b);}return c;}
    vec3 glass(vec2 p,float d,vec2 g){
      vec3 clear=room(p,.03)*1.35;vec3 L=normalize(vec3(uLight.xy-p,uLight.z));vec2 lp=uLight.xy-p;clear+=vec3(.75,1.,.92)*.05*smoothstep(.5,.0,abs(fract((p.x+p.y)*.42+.12)-.5)-.12);clear+=vec3(1.)*.35*exp(-dot(lp,lp)*26.);
      float grain=n(p*330.)*.6+n(p*150.)*.4,t=clamp(-d/.035,0.,1.);vec3 milk=room(p+(grain-.5)*.16,1.)*.9+vec3(.5,.62,.58)*(.36+.95/(1.+2.1*dot(lp,lp)))*(.86+.22*grain);
      milk+=vec3(.9,1.,.97)*(1.-t)*.42*max(0.,dot(g,normalize(lp+1e-4)));milk*=1.-.4*(1.-t)*max(0.,-dot(g,normalize(lp+1e-4)));clear*=1.-.5*smoothstep(.07,0.,sd(p+vec2(-.02,.035)))*step(0.,d);return mix(clear,milk,smoothstep(px*1.4,-px*1.4,d+.003*(grain-.5)));}
    vec3 make(float i,vec2 p,float d,vec2 g){if(i<.5)return foil(p,d,g);if(i<1.5)return neon(p,d,g);if(i<2.5)return stone(p,d,g);if(i<3.5)return thread(p,d,g);if(i<4.5)return glass(p,d,g);return paper(p,d,g);}
    void main(){vec2 p=(gl_FragCoord.xy*2.-uRes)/min(uRes.x,uRes.y);px=2./min(uRes.x,uRes.y);float d=sd(p);vec2 g=slope(p);
      vec3 col;if(uMix>=1.)col=make(uTo,p,d,g);else{float edge=length(p-uLight.xy)+.12*(fbm(p*5.)-.5),r=uMix*3.4-.2,k=smoothstep(r+.05,r-.05,edge);col=k<=0.?make(uFrom,p,d,g):k>=1.?make(uTo,p,d,g):mix(make(uFrom,p,d,g),make(uTo,p,d,g),k);col+=vec3(.5,1.,.85)*exp(-abs(edge-r)*26.)*.7;}
      col*=1.-.16*dot(p,p)*.5;col=col/(1.+col*.12);outColor=vec4(pow(max(col,0.),vec3(.94)),1.);}`;
  window.CEREVIK.materials = { NAMES: ['foil', 'neon', 'stone', 'thread', 'glass', 'paper'],
    create(canvas) { const gl = K.gl(canvas, SHADER, { max: 2 }); if (!gl) return null; let ready = false;
      return { gl, shape(c) { gl.texture('uField', field(c, .9)); ready = true; }, render({ time, light, from, to, mix, age }) { if (!ready) return; gl.fit(); gl.set('uRes', gl.w, gl.h).set('uTime', time).set('uLight', light).set('uFrom', from).set('uTo', to).set('uMix', mix).set('uAge', age).bind().draw(); } }; } };
})();
