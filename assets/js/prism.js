/* One surface from symbol to signature. Each sample has a fixed petal,
   position on a strand and destination inside the CEREVIK wordmark. */
(() => {
  'use strict';
  const { sin, cos, PI } = Math, TAU = 2*PI;
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = (a,b,x) => {
    const t = Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  };

  // The two sides of each folded petal in the symbol's 267 × 273 coordinates.
  const edges = [
    [[207,156,118,135,47,119,22,112,1,106,-4,91,18,69],
     [207,156,193,126,192,110,185,107,145,89,102,62,78,49,57,39,42,48,18,69]],
    [[207,156,227,163,245,114,256,70,264,31,268,4,246,4],
     [207,156,187,106,162,82,187,52,210,29,231,3,246,4]],
    [[207,156,171,142,137,159,88,171,48,182,30,250,55,260],
     [207,156,172,195,144,231,119,257,102,274,76,271,55,260]]
  ];
  function cubic(path,u) {
    const knots = path.length===20 ? [0,.19,.65,1] : [0,.65,1];
    const segment = knots.findIndex(end => end>u || end===1)-1;
    const j = segment*6;
    const t = (u-knots[segment])/(knots[segment+1]-knots[segment]), s = 1-t;
    return [j,j+1].map(i => s*s*s*path[i] + 3*s*s*t*path[i+2] + 3*s*t*t*path[i+4] + t*t*t*path[i+6]);
  }

  // Trace of the horizontal lockup. These paths are both the particle
  // destinations and the crisp surface that the particles coalesce into.
  const lettering = [
    'M112 0H48C-16 0 -16 94 48 94H112V71H51C20 71 20 22 51 22H112Z',
    'M124 0H207L218 22H152V40H203L192 62H152V71H225V94H124Z M226 0H306C344 0 352 54 312 62L343 94H308L279 62H210L222 40H305C317 40 317 22 305 22H237Z',
    'M350 0H433L444 22H378V40H429L418 62H378V71H451V94H350Z M446 0H476L515 71L555 0H584L534 88Q531 94 525 94H506Q500 94 497 88Z M590 10L596 0H616V94H590Z M632 0H658V39L712 0H751L687 45L752 94H711L658 53V94H632Z'
  ].map(d => new Path2D(d));
  window.CEREVIK.lettering=lettering;
  // Shared with the WebGL stage: both sides of petal id at u, in the units above.
  window.CEREVIK.petalSides=(id,u)=>edges[id].map(path=>{ const [x,y]=cubic(path,u); return [(x-133)/130,(y-137)/130]; });

  // Dust for the graphics stage: x and y inside the lettering plus one random
  // number per grain, column by column so neighbours stay neighbours.
  const sown={};
  window.CEREVIK.grains=(cols,rows)=>{
    const key=cols+'x'+rows;
    if (sown[key]) return sown[key];
    const mask=document.createElement('canvas'); mask.width=752; mask.height=94;
    const m=mask.getContext('2d',{willReadFrequently:true}); lettering.forEach(path=>m.fill(path));
    let px; try { px=m.getImageData(0,0,752,94).data; } catch { /* readback blocked */ }
    const inside=[];
    for (let x=0; x<752; x++) for (let y=0; y<94; y++) {
      if (px ? px[(y*752+x)*4+3]>127 : lettering.some(path=>m.isPointInPath(path,x+.5,y+.5))) inside.push(x,y);
    }
    const count=cols*rows*3, places=inside.length/2, out=new Float32Array(count*3);
    let seed=239; const random=()=>(seed=seed*16807%2147483647)/2147483647;
    for (let id=0; id<3; id++) for (let i=0; i<cols; i++) for (let j=0; j<rows; j++) {
      const at=Math.floor(((i*rows+j)*3+id)*places/count)*2, k=((id*rows+j)*cols+i)*3;
      out[k]=(inside[at]+random())/752-.5; out[k+1]=(inside[at+1]+random()-47)/752; out[k+2]=random();
    }
    return sown[key]=out;
  };

  // At rest the petals beat slowly like wings, hinged at the shared fold.
  // The tip trails the root, so the movement bends instead of turning rigidly.
  const HINGE=[74/130,19/130];
  function beat(view,id,u) {
    if (!view.sway) return null;
    const t=view.time, phase=[0,1.15,2.3][id], reach=.22+.78*u;
    const angle=view.sway*reach*([.105,-.09,.1][id]*sin(t*1.15+phase-u*.75)+.03*sin(t*.53+id*2));
    return [cos(angle),sin(angle),1+view.sway*.028*sin(t*1.15+phase+.8)*u];
  }
  function hinge(x,y,b) {
    const dx=(x-HINGE[0])*b[2], dy=(y-HINGE[1])*b[2];
    return [HINGE[0]+dx*b[0]-dy*b[1],HINGE[1]+dx*b[1]+dy*b[0]];
  }

  function makeSurface(steps,rows) {
    const mask = document.createElement('canvas');
    mask.width = 752; mask.height = 94;
    const m = mask.getContext('2d');
    lettering.forEach(path => m.fill(path));
    let pixels;
    try {
      pixels = m.getImageData(0,0,752,94).data;
    } catch {
      // Some privacy settings prevent canvas readback. Test the paths directly.
    }
    const inside = [];
    for (let x=0; x<752; x++) for (let y=0; y<94; y++) {
      const n = y*752+x;
      if (pixels ? pixels[n*4+3]>127 : lettering.some(path=>m.isPointInPath(path,x+.5,y+.5))) inside.push(n);
    }
    // Interleave all three petals within every column of the final lettering.
    const count = 3*steps*rows;
    const output = new Float32Array(count*2);
    const start = new Float32Array(count*2), end = new Float32Array(count*2);
    const noise = new Float32Array(count);
    let seed = 239;
    for (let id=0; id<3; id++) {
      for (let i=0; i<steps; i++) {
        const u = i/(steps-1), a = cubic(edges[id][0],u), b = cubic(edges[id][1],u);
        for (let j=0; j<rows; j++) {
          const v = j/(rows-1);
          const k = (id*rows+j)*steps+i;
          start[2*k] = (mix(a[0],b[0],v)-133)/130;
          start[2*k+1] = (mix(a[1],b[1],v)-137)/130;
          const index = (i*rows+j)*3+id;
          const pixel = inside[Math.floor(index*inside.length/count)];
          end[2*k] = ((pixel%752)+.5)/752-.5;
          end[2*k+1] = (Math.floor(pixel/752)+.5-47)/752;
          noise[k] = (seed = seed*16807%2147483647)/2147483647;
        }
      }
    }
    return { steps,rows,start,end,noise,output };
  }

  function palette(ctx,id,r) {
    const g = ctx.createLinearGradient(.57*r,.15*r,[-1,.88,-.69][id]*r,[-.48,-1,.98][id]*r);
    const stops = [
      ['#47dcb7','#20b491','#63e1c4','#a1f2da','#c0f8e8'],
      ['#017357','#079e80','#31c5a5','#79e3c9','#b5f7e1'],
      ['#00775e','#049f81','#21c3a1','#52dbba','#7fe9ce']
    ][id];
    stops.forEach((c,i) => g.addColorStop([0,.16,.48,.82,1][i],c));
    return g;
  }

  // The three intervals join end to end on a (2,3) torus knot. The
  // second coordinate traverses a twisting ribbon, not a flat outline.
  function project(surface,view,p) {
    const { steps,rows,start,end,noise,output } = surface;
    const { r, knot, width, depth, word, lift, px, py } = view;
    const curl = ease(0,.34,p);
    const expand = ease(.33,.69,p);
    const yaw = (ease(.15,.66,p)-.5)*1.64 + px*.23;
    const pitch = .65*sin(11*p-1.8) + py*.25;
    const spin = -3.78 + 3.6*ease(.11,.65,p);
    const cy=cos(yaw),sy=sin(yaw),cx=cos(pitch),sx=sin(pitch),cz=cos(spin),sz=sin(spin);
    const rot = -.59*sin(curl*PI);
    const lean = sin(expand*PI)*.33;
    for (let id=0; id<3; id++) {
      for (let i=0; i<steps; i++) {
        const u=i/(steps-1), t=(id+u)*TAU/3;
        const ct=cos(t), st=sin(t), c2=cos(2*t), s2=sin(2*t);
        const z=sin(3*t), wave=u*TAU*1.16+id*TAU/3+p*7.6;
        const a0=cos(wave), a1=sin(wave), neck=sin(u*PI);
        const twist=cos(t*3+p*10), tilt=sin(t*3+p*10);
        const unfurl=ease(.01+.055*(1-u),.34,p);
        const roll=rot*(.45+u);
        const rc=cos(roll),rs=sin(roll);
        const loosen=sin(unfurl*PI);
        const stretch=ease(.35+.035*sin(PI*u),.67,p);
        const gather=ease(.635+.12*u,.835+.105*u,p);
        const wing=beat(view,id,u);
        for (let j=0; j<rows; j++) {
          const v=j/(rows-1)*2-1;
          const k=(id*rows+j)*steps+i;
          let x=start[2*k], y=start[2*k+1];
          if (wing) [x,y]=hinge(x,y,wing);
          const liftOff=loosen*(.11+v*.05)*neck;
          const x0=(x*rc-y*rs)*(1+liftOff)*r, y0=(y*rc+x*rs)*(1+liftOff)*r;
          const a=1+v*.54, b=2+v*.39*twist;
          const X=ct*a-c2*b, Y=st*a+s2*b, Z=z*.81+v*.67*tilt;
          const tx=X*cy-Z*sy, ty=Y*cx-(X*sy+Z*cy)*sx;
          x=mix(x0,(tx*cz-ty*sz)*knot,unfurl);
          y=mix(y0,(ty*cz+tx*sz)*knot,unfurl);
          const strand=.19*v+.037*v*v;
          const wx=(u-.5)*width + depth*(strand*a1+.13*a0)*neck;
          const wy=depth*(a1*(.46+strand)+.23*v*a0+.05*v+(u-.5)*lean)*(.035+.965*neck);
          x=mix(x,wx,stretch);
          y=mix(y,wy,stretch);
          if (gather>0) {
            const n=noise[k]-.5;
            const settle = gather + n*.56*gather*(1-gather);
            const scatter = settle*(1-settle)*4;
            x=mix(x,end[2*k]*word,settle) + n*scatter*depth*.16;
            y=mix(y,end[2*k+1]*word-lift,settle) + scatter*depth*(n*.29+v*.09);
          }
          output[2*k]=x;
          output[2*k+1]=y;
        }
      }
    }
  }

  // The footer uses the original outline, travelling out along one edge
  // and back along the other, with the same origin as the filled petals.
  window.CEREVIK.petal=(j,u)=>{
    const [x,y]=cubic(edges[j][u<.5?0:1],1-Math.abs(2*u-1));
    return [(x-133)/130,(y-137)/130,0];
  };

  // Move each column of letters directly onto a sample of the live ribbon.
  function stream({steps,rows,end,noise,output},{word,lift,h,exit,drift,cx,cy,paths}) {
    for (let j=0;j<3;j++) {
      const path=paths[j];
      for (let i=0;i<steps;i++) {
        const u=i/(steps-1);
        const t=ease(.035+.15*u,.69+.12*u,exit);
        const arc=sin(t*PI);
        const [x,y,dx,dy]=path[Math.round(u*(path.length-1))];
        const wave=sin(u*TAU+exit*4+j*TAU/3);
        for(let row=0;row<rows;row++) {
          const k=(j*rows+row)*steps+i, v=2*row/(rows-1)-1;
          const n=noise[k]-.5;
          const a=t+.24*arc*n;
          output[2*k]=mix(end[2*k]*word,x-cx+dx*v,a)+arc*v*12;
          output[2*k+1]=mix(end[2*k+1]*word-lift+drift,y-cy+dy*v,a)
            +arc*h*(.145*wave+.048*v+.065*n);
        }
      }
    }
  }

  // A small additive light buffer keeps tens of thousands of particles
  // in a single canvas upload. Subpixel weighting avoids flicker on slow scrubs.
  function particleLayer() {
    const layer=document.createElement('canvas');
    const pen=layer.getContext('2d',{willReadFrequently:true});
    let field;
    return (ctx,surface,view,light,amount,release) => {
      const { steps,rows,output,noise }=surface;
      const { w,h,dust,cx,cy }=view;
      const scale=Math.min(1.6,1500/w,devicePixelRatio||1);
      const width=Math.ceil(w*scale), height=Math.ceil(h*scale);
      if (layer.width!==width || layer.height!==height) {
        layer.width=width; layer.height=height;
        field=pen.createImageData(width,height);
      }
      const data=field.data;
      data.fill(0);
      const colours=light ? [[-.9,-.32,-.46],[-.95,-.46,-.64],[-.92,-.19,-.42]] :
        [[.18,1,.84],[.74,1,.91],[.06,.94,.58]];
      for (let id=0;id<3;id++) {
        const [r,g,b]=colours[id];
        const point=(offset,value)=>{
          if (light && !data[offset+3]) data[offset]=data[offset+1]=data[offset+2]=255;
          data[offset]+=value*r;
          data[offset+1]+=value*g;
          data[offset+2]+=value*b;
          data[offset+3]=255;
        };
        const limit=(id+1)*steps*rows;
        for (let k=id*steps*rows;k<limit;k++) {
          const n=noise[k];
          const power=(.04+.89*release+n*n*n*n*1.6)*dust*scale;
          if (power<.1) continue;
          const x=(output[k*2]+cx)*scale, y=(output[k*2+1]+cy)*scale;
          if (x<0 || x>=width-1 || y<0 || y>=height-1) continue;
          const col=x|0, row=y|0;
          const fx=x-col, fy=y-row, val=power*225;
          const p=(row*width+col)*4;
          point(p,val*(1-fx)*(1-fy));
          point(p+4,val*fx*(1-fy));
          point(p+4*width,val*(1-fx)*fy);
          point(p+4*width+4,val*fx*fy);
        }
      }
      pen.putImageData(field,0,0);
      ctx.globalCompositeOperation=light?'multiply':'screen';
      ctx.globalAlpha=amount;
      ctx.drawImage(layer,-cx,-cy,w,h);
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='source-over';
    };
  }

  // One light per petal travels along its moving edge.
  function glints(ctx,{steps,rows,output},view,p,light) {
    const strength=ease(.06,.21,p)*(1-ease(.6,.68,p));
    if (!strength) return;
    ctx.save();
    ctx.globalAlpha=strength;
    const ink=light ? '#008567' : '#83ffdc';
    const radius=Math.min(56,view.w*.075);
    for (let id=0; id<3; id++) {
      const u=(.5-.46*cos(p*10+id*2.1))*(steps-1);
      const k=2*((id*rows+(id===1 ? 0 : rows-1))*steps+Math.floor(u));
      const x=mix(output[k],output[k+2],u%1);
      const y=mix(output[k+1],output[k+3],u%1);
      const glow=ctx.createRadialGradient(x,y,0,x,y,radius);
      glow.addColorStop(0,ink);
      glow.addColorStop(.09,ink+'85');
      glow.addColorStop(.35,ink+'27');
      glow.addColorStop(1,ink+'00');
      ctx.fillStyle=glow;
      ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
      ctx.fillStyle=light?'#035d4d':'white';
      ctx.beginPath(); ctx.arc(x,y,radius*.041,0,TAU); ctx.fill();
    }
    ctx.restore();
  }

  // Leaf veins, lit by a pulse that leaves the hinge every few seconds.
  const net=[];
  function veins(ctx,view,id,light,power) {
    net[id] ||= (()=>{
      const at=(u,v)=>{ const a=cubic(edges[id][0],u), b=cubic(edges[id][1],u); return [(mix(a[0],b[0],v)-133)/130,(mix(a[1],b[1],v)-137)/130,u]; };
      const set=[Array.from({length:25},(_,i)=>at(i/24*.97,.5))];
      for (let k=0; k<11; k++) for (const side of [-.5,.5]) {
        const from=.05+k*.078, to=Math.min(.985,from+.2+.02*k);
        set.push(Array.from({length:9},(_,i)=>at(mix(from,to,(i/8)**.8),.5+side*(i/8)**1.15)));
      }
      return set;
    })();
    const front=(view.time/3.6%1)*1.7-.2;
    ctx.strokeStyle=light?'#f2fffb':'#b9ffe9'; ctx.lineCap='round';
    net[id].forEach((line,n)=>{
      const gap=(line[0][2]+line[line.length-1][2])/2-front, near=Math.exp(-25*gap*gap);
      ctx.globalAlpha=Math.min(1,power*((n?.24:.5)+.7*near)); ctx.lineWidth=n?.85:1.5;
      ctx.beginPath();
      for (const [x,y,u] of line) { const b=beat(view,id,u), at=b?hinge(x,y,b):[x,y]; ctx.lineTo(at[0]*view.r,at[1]*view.r); }
      ctx.stroke();
    });
  }

  function strands(ctx,surface,view,p,light,particles) {
    const { steps,rows,output }=surface;
    const thread=ease(0,.165,p), resolve=ease(.89,.977,p);
    const loosen=ease(.606,.662,p);
    const colour = light ? ['#028268','#049c8b','#007e74'] : ['#47ffdf','#9fffe3','#10e891'];
    const order=[2,0,1];
    for (const id of order) {
      const base=id*rows*steps;
      if (thread<1) {
        ctx.beginPath();
        for (let i=base;i<base+steps;i++) ctx.lineTo(output[2*i],output[2*i+1]);
        for (let i=base+rows*steps-1;i>=base+(rows-1)*steps;i--) ctx.lineTo(output[2*i],output[2*i+1]);
        ctx.closePath();
        ctx.fillStyle=palette(ctx,id,view.r);
        ctx.globalAlpha=(1-thread)*(view.fill??(light?1:.62));
        ctx.fill();
        // Short shadows at the two folds in the original mark.
        const r=view.r;
        const [x,y]=[[.44,-.26],[.70,.07],[.26,.048]][id];
        const crease=ctx.createRadialGradient(x*r,y*r,0,x*r,y*r,r*.51);
        crease.addColorStop(0,id===1 ? '#00251e5e' : '#00251e99');
        crease.addColorStop(.44,'#00433150');
        crease.addColorStop(1,'#00433100');
        ctx.fillStyle=crease;
        ctx.fill();
        if (view.fill===undefined) veins(ctx,view,id,light,1-thread);
      }
      if (thread<=0 || resolve>=1) continue;
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
      ctx.strokeStyle=colour[id];
      if (loosen<1) for (let j=0; j<rows; j++) {
        const offset=base+j*steps;
        const shine=.5+.5*cos(j*.31+id*1.6+p*15);
        const edge=j===0 || j===rows-1;
        ctx.globalAlpha=thread*(1-loosen)*(edge ? .94 : .18+.39*shine**3);
        ctx.lineWidth=edge ? 1.32 : .75;
        ctx.beginPath();
        for (let k=offset; k<offset+steps; k+=4) ctx.lineTo(output[2*k],output[2*k+1]);
        ctx.lineTo(output[2*(offset+steps-1)],output[2*(offset+steps-1)+1]);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation='source-over';
    if (thread>0 && resolve<1) particles(ctx,surface,view,light,thread*(1-resolve),loosen);
    glints(ctx,surface,view,p,light);
    ctx.globalAlpha=1;
  }

  window.CEREVIK.prism = () => {
    let surface;
    const particles=particleLayer();
    return (ctx,view,p,light) => {
      const compact = view.w<740;
      const steps=compact ? 184 : 300;
      if (!surface || surface.steps!==steps) surface=makeSurface(steps,compact?36:52);
      if (view.exit>0) {
        const flow=ease(.025,.14,view.exit);
        if (flow<1) strands(ctx,surface,view,1,light,particles);
        if (flow>0 && view.paths) {
          stream(surface,view);
          particles(ctx,surface,view,light,flow*(1-ease(.63,.9,view.exit)),1);
        }
        return;
      }
      if (p===0) {
        // Only the six outlines are visible while the pointer orbits the mark.
        const {rows,start,output}=surface;
        for (const row of [0,rows-1,rows,2*rows-1,2*rows,3*rows-1]) {
          const first=2*row*steps;
          const id=Math.floor(row/rows);
          for (let i=0;i<steps;i++) {
            const k=first+i*2, wing=beat(view,id,i/(steps-1));
            const [x,y]=wing ? hinge(start[k],start[k+1],wing) : [start[k],start[k+1]];
            output[k]=x*view.r; output[k+1]=y*view.r;
          }
        }
      } else if (p<.977) project(surface,view,p);
      strands(ctx,surface,view,p,light,particles);
    };
  };
})();
