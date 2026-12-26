/* The White Label page: an endless wall of 97 websites that all carry the visitor's name. */
(() => {
  'use strict';
  const K = window.CEREVIK?.kit, root = document.querySelector('[data-wall]'); if (!K || !root) return;
  const { $, $$, clamp, mix, ease, put, say, calm, rtl } = K, canvas = $('[data-wall-canvas]'), input = $('[data-wall-input]'), list = JSON.parse($('[data-wall-list]').textContent), N = list.length;
  // Until a name is typed the page shows a sample; the heading says it in its own words.
  const sample = input.defaultValue, own = $('[data-wall-own]'), ownText = own.textContent;
  let name = input.value; const write = () => $$('[data-wall-name], [data-wl-tag-name]').forEach(n => { n.textContent = n === own && name === sample ? ownText : name; });
  const site = () => `${name.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]+/gu, '') || 'yourname'}.com`;

  // ── The wall is one shader: which website, where on it, then the sticker on top ──
  const gl = K.gl(canvas, `
    uniform vec2 uRes,uOff,uCell,uHover,uVel;uniform float uTime,uPop,uFocus,uN,uDim;uniform sampler2D uAtlas,uNameA,uNameB,uOn;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
    void main(){
      vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;float r2=dot(p,p);p*=1.-.17*r2;p+=uVel*r2*.35;float shade=1.-.42*smoothstep(.15,1.5,r2);
      vec2 q=p/uCell+uOff;q.y+=.5*mod(floor(q.x),2.);vec2 id=floor(q),f=fract(q)-.5;vec2 s=uCell/uCell.x;float idx=mod(id.x*13.+id.y*37.,uN);
      float over=all(lessThan(abs(id-uHover),vec2(.5)))?1.:0.,on=texture(uOn,vec2((idx+.5)/uN,.5)).r,grow=mix(.93,.965,over*.6)*mix(.9,1.,on);
      vec2 c=f*s/grow;vec2 b=vec2(.5,.415);float px=1./(uRes.y*uCell.x)*1.4;
      float d=box(c,b,.022),sh=box(c-vec2(0.,-.02),b,.03);vec3 bg=vec3(.012,.063,.05)+.02*exp(-r2*2.);vec3 col=bg*(1.-.75*smoothstep(.09,-.02,sh));
      vec2 u=(c+b)/(2.*b);float bar=.09;vec3 im;vec2 tb=(c-vec2(.02,b.y-.0374))/vec2(.5,.05)+.5;float ua=textureGrad(uNameA,vec2(tb.x,clamp(tb.y,0.,1.)*.2),dFdx(q)*vec2(2.,.4),dFdy(q)*vec2(2.,.4)).a;
      if(u.y>1.-bar){im=mix(vec3(.93,.95,.94),vec3(.86,.9,.88),over);vec2 k=c-vec2(-b.x+.03,b.y-.0374);for(int i=0;i<3;i++)im=mix(im,vec3(.72,.77,.75),smoothstep(px,-px,length(k-vec2(float(i)*.025,0.))-.0075));
        float pill=box(c-vec2(.02,b.y-.0374),vec2(.27,.021),.02);im=mix(im,vec3(1),smoothstep(px,-px,pill));if(all(greaterThan(tb,vec2(0.)))&&all(lessThan(tb,vec2(1.))))im=mix(im,vec3(.1,.16,.14),ua);}
      else{vec2 t=vec2(u.x,u.y/(1.-bar));vec2 cell=vec2(mod(idx,10.),floor(idx/10.));vec2 g=(cell+vec2(mix(.004,.996,t.x),1.-mix(.004,.996,t.y)))/10.;g.y=1.-g.y;vec2 dx=dFdx(q)*.1,dy=dFdy(q)*.1;im=textureGrad(uAtlas,g,dx,dy).rgb;}
      float grey=dot(im,vec3(.3,.59,.11));im=mix(vec3(grey)*.3+bg*.4,im,mix(.12,1.,on));im*=1.+.12*over;
      col=mix(col,im,smoothstep(px,-px,d));
      // The sticker. A new name runs over the wall as a wave from the middle.
      float w=uPop*1.5-length((id+.5-uOff-vec2(0.,.0))*uCell),beat=max(0.,w);float e1=h(id+3.1),e2=h(id+9.7),ang=(e1-.5)*.34+exp(-beat*5.)*sin(beat*16.)*.22*step(0.,w);float k=1.+exp(-beat*4.5)*.42*step(0.,w)+.06*over;
      vec2 m=c-vec2(mix(-.2,.2,e2),mix(-.24,-.04,e1));float ca=cos(ang),sa=sin(ang);m=mat2(ca,sa,-sa,ca)*m/k;vec2 hb=vec2(.215,.086);float ds=box(m,hb,.012),ss=box(m-vec2(.006,-.014),hb,.02);
      col=mix(col,col*.45,smoothstep(.035,-.03,ss)*mix(.3,1.,on));vec2 t=(m+hb)/(2.*hb);vec2 nt=vec2(t.x,.2+clamp(t.y,.01,.99)*.8),gx=dFdx(q)*vec2(2.3,2.6),gy=dFdy(q)*vec2(2.3,2.6);vec4 a=mix(textureGrad(uNameB,nt,gx,gy),textureGrad(uNameA,nt,gx,gy),step(0.,w));vec3 paper=mix(vec3(1),vec3(.318,.851,.722),smoothstep(.70-px*4.,.70+px*4.,t.y));paper=mix(paper,vec3(.043,.122,.098),a.a);paper*=.94+.08*t.x+.03*sin((m.x+m.y)*40.);
      col=mix(col,paper*mix(.35,1.,on),smoothstep(px,-px,ds));
      outColor=vec4(col*shade*uDim,1.);}`, { max: 2, scale: 1 });

  const label = () => { // Lower fifth: the web address. The rest: the sticker.
    const c = document.createElement('canvas'); c.width = 768; c.height = 384; const g = c.getContext('2d'), stack = '"Open Sans", "Noto Sans Arabic", Arial, sans-serif'; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = 46; g.font = `600 ${size}px ${stack}`; const url = site(); size = Math.min(46, size * 700 / g.measureText(url).width); g.font = `600 ${size}px ${stack}`; g.fillText(url, 384, 384 - 38);
    g.font = `600 44px ${stack}`; g.fillText(say('This website belongs to'), 384, 50, 700); size = 150; g.font = `700 ${size}px ${stack}`; size = Math.min(150, size * 690 / g.measureText(name).width); g.font = `700 ${size}px ${stack}`; g.direction = /^[^\p{L}]*[\u0590-\u08FF]/u.test(name) ? 'rtl' : 'ltr'; g.fillText(name, 384, 200); return c;
  };
  const cell = [.5, .43], off = { x: 40.3, y: 20.2 }, vel = { x: 0, y: 0 }; let pop = 9, hover = [-999, -999], down = null, goal = null, ready = false, dim = 0, held = 0, w = 1, h = 1;
  function measure() { w = canvas.clientWidth; h = canvas.clientHeight; const phone = w <= 900, tile = phone ? w * .66 : clamp(w * .285, 300, 520); cell[0] = tile / h; cell[1] = cell[0] * .87; }
  function stick(first) { if (!gl) return; const next = label(); gl.texture('uNameB', stick.last || next, { mips: true }); gl.texture('uNameA', next, { mips: true }); stick.last = next; pop = first ? 9 : 0; }
  const active = new Uint8Array(N).fill(255), shown = Float32Array.from(active); function show(kind) { list.forEach(([, c], i) => { active[i] = kind === 'all' || c === kind ? 255 : 0; }); }
  // The same bend as in the shader, so a click finds the right website.
  function tileAt(x, y) { let px = (x - w / 2) / h, py = -(y - h / 2) / h; const k = 1 - .17 * (px * px + py * py); px *= k; py *= k; const qx = px / cell[0] + off.x, ix = Math.floor(qx), qy = py / cell[1] + off.y + .5 * (((ix % 2) + 2) % 2), iy = Math.floor(qy); return { ix, iy, i: (((ix * 13 + iy * 37) % N) + N) % N }; }
  const middle = () => w <= 900 ? [0, -.2] : [(rtl ? -1 : 1) * w / h * .2, .02];
  function travel(kind) { const [mx, my] = middle(), cx = mx / cell[0] + off.x, cy = my / cell[1] + off.y; let best = null, near = 1e9; for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) { const ix = Math.floor(cx) + a, iy = Math.floor(cy) + b, i = (((ix * 13 + iy * 37) % N) + N) % N; if (list[i][1] !== kind) continue; const d = Math.hypot(ix + .5 - cx, iy + .5 - cy - .5 * (((ix % 2) + 2) % 2)); if (d < near) { near = d; best = [ix + .5 - mx / cell[0], iy + .5 - .5 * (((ix % 2) + 2) % 2) - my / cell[1]]; } } goal = best && { x: best[0], y: best[1] }; held = performance.now() + 4500; }
  function open(i) { const card = $(`[data-wl-card][data-id="${list[i][0]}"]`), link = card && $('[data-wl-preview]', card); if (link) link.click(); }
  function render(t) { gl.fit(); for (let i = 0; i < N; i++) shown[i] += (active[i] - shown[i]) * .12; gl.texture('uOn', { width: N, height: 1, data: Uint8Array.from(shown) }, { smooth: false }); gl.set('uRes', gl.w, gl.h).set('uTime', t).set('uOff', off.x, off.y).set('uCell', cell).set('uHover', hover).set('uVel', clamp(vel.x * .02, -.12, .12), clamp(vel.y * .02, -.12, .12)).set('uPop', pop).set('uN', N).set('uDim', dim).bind().draw(); }

  if (gl) {
    const picture = new Image(); picture.decoding = 'async'; picture.onload = () => { gl.texture('uAtlas', picture, { mips: true }); stick(true); document.fonts?.ready.then(() => stick(true)); ready = true; root.classList.add('is-ready'); if (calm) { dim = 1; measure(); shown.set(active); render(0); } }; picture.src = `${K.root}assets/img/white-label/wall.webp${(root.querySelector('img[src*="white-label/"]')?.getAttribute('src').match(/\?.*/) || [''])[0]}`;
    new ResizeObserver(() => { measure(); if (calm && ready) render(0); }).observe(canvas); measure();
    K.drag(canvas, { start(p) { down = { x: p.x, y: p.y, moved: 0 }; goal = null; vel.x = vel.y = 0; }, move(p) { down.moved += Math.abs(p.dx) + Math.abs(p.dy); if (p.event.pointerType !== 'mouse' && down.moved < 8) return; const ux = p.dx / h / cell[0], uy = p.dy / h / cell[1]; off.x -= ux; off.y += uy; vel.x = mix(vel.x, -ux * 60, .4); vel.y = mix(vel.y, uy * 60, .4); held = performance.now() + 1600; if (calm) render(0); }, end(p) { if (down && down.moved < 7) open(tileAt(p.x, p.y).i); down = null; }, hover(p) { if (p.event.pointerType === 'touch') return; const t = tileAt(p.x, p.y); hover = [t.ix, t.iy]; canvas.classList.add('is-over'); } });
    canvas.addEventListener('pointerleave', () => { hover = [-999, -999]; });
    if (!calm) K.loop(root, (t, dt) => { if (!ready) return; dim += (1 - dim) * Math.min(1, dt * 2.2); pop += dt; if (goal) { const k = 1 - Math.exp(-dt * 3.2); off.x += (goal.x - off.x) * k; off.y += (goal.y - off.y) * k; if (Math.hypot(goal.x - off.x, goal.y - off.y) < .003) goal = null; } else if (!down) { const drift = performance.now() > held ? 1 : 0, f = Math.exp(-dt * 2.4); vel.x = vel.x * f + drift * .11 * (1 - f); vel.y = vel.y * f + drift * .035 * (1 - f); off.x += vel.x * dt; off.y += vel.y * dt; } render(t); });
  } else { canvas.hidden = true; $('[data-wall-plain]').hidden = false; $('.wall__foot .k-hint').hidden = true; $('.wall__pick').hidden = true; }

  input.addEventListener('input', () => { clearTimeout(input.t); input.t = setTimeout(() => { name = input.value.trim() || sample; root.classList.toggle('is-named', name !== sample); write(); url(); stick(); if (calm && ready) { pop = 9; render(0); } }, 160); });
  input.addEventListener('focus', () => input.select()); $('[data-wall-form]').addEventListener('submit', e => { e.preventDefault(); input.blur(); });
  $$('input[name="wall-industry"]').forEach(i => i.addEventListener('change', () => { show(i.value); if (i.value !== 'all') travel(i.value); if (calm && ready) { if (goal) { off.x = goal.x; off.y = goal.y; } shown.set(active); render(0); } }));
  // The preview dialog shows the same sticker, and the enquiry remembers the name.
  const tag = $('[data-wl-tag]'); if (tag) { tag.hidden = false; } write();
  document.addEventListener('click', e => { if (e.target.closest('[data-wl-choose], [data-wl-dialog-choose]') && name !== sample) K.idea(K.arabic ? `اسم النشاط: ${name}` : `Business name: ${name}`); });

  // ── Blank label, then yours ──
  const yours = $('[data-yours]'), stage = $('[data-yours-stage]'), page = $('[data-site]'), steps = $$('[data-yours-step]'), hue = $('[data-yours-hue]'), hueBox = $('.yours__hue'), urlBox = $('[data-yours-url]'); let P = 0, on = -1;
  function url() { const s = site(), t = calm ? 1 : ease(.74, .88, P); urlBox.textContent = s.slice(0, Math.round(s.length * t)); }
  function scene(p) {
    P = p; put(page, '--brand', ease(.3, .44, p).toFixed(3)); put(page, '--content', ease(.52, .68, p).toFixed(3)); put(page, '--online', ease(.8, .93, p).toFixed(3)); url(); hueBox.classList.toggle('is-on', p > .28 || calm);
    const n = p < .27 ? 0 : p < .49 ? 1 : p < .75 ? 2 : 3; if (n !== on) { on = n; steps.forEach((li, i) => li.classList.toggle('is-on', i === n || calm)); }
  }
  hue.addEventListener('input', () => yours.style.setProperty('--hue', hue.value)); if (calm) scene(1); else K.scrub(yours, stage, scene);
  K.quiet(root, yours);
})();
