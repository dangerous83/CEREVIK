/* The three folded petals of the CEREVIK mark. No textures or scene library.
   Each pair of Bézier curves follows the silhouette in cerevik-symbol.png. */
(() => {
  'use strict';

  const petals = [
    [[207,156, 132,137, 34,126, 9,106, -4,94, 5,80, 19,69],
     [207,156, 171,85, 93,51, 65,45, 50,42, 33,58, 19,69]],
    [[207,156, 232,154, 237,139, 252,84, 260,54, 275,8, 248,4],
     [207,156, 194,115, 162,81, 187,54, 201,39, 231,1, 248,4]],
    [[207,156, 147,133, 94,157, 68,180, 54,192, 27,256, 66,267],
     [207,156, 177,193, 143,237, 118,257, 104,268, 83,272, 66,267]]
  ];

  function curve(a, u) {
    const i = u < .65 ? 0 : 6;
    const t = i ? (u - .65) / .35 : u / .65, s = 1 - t;
    return [i, i + 1].map(k => s*s*s*a[k] + 3*s*s*t*a[k+2] + 3*s*t*t*a[k+4] + t*t*t*a[k+6]);
  }

  // A closed, rounded section with a twisting centreline and a tapered fold.
  function point(id, u, angle) {
    const [a,b] = petals[id].map(edge => curve(edge, u));
    const w = Math.cos(angle), t = .5 + w * .5;
    const span = Math.hypot(b[0]-a[0], b[1]-a[1]) / 130;
    const arch = Math.sin(Math.PI*u);
    const bow = [.16, -.13, .12][id] * arch + [.04, .17, -.16][id]*u;
    const twist = (u - .48) * [.85, -1.05, -.88][id];
    const z = bow + span * (w*twist + .16*(1-w*w)*arch + .105*Math.sin(angle));
    return [(a[0]*(1-t)+b[0]*t-133)/130, (137-a[1]*(1-t)-b[1]*t)/130, z];
  }

  function geometry() {
    const vertices = [], indices = [], rows = 78, cols = 56;
    const delta = (a,b) => a.map((v,i) => v - b[i]);
    petals.forEach((_, id) => {
      for (let i = 0; i <= rows; i++) {
        for (let j = 0; j <= cols; j++) {
          const u = .0001 + .9998 * i/rows, angle = 2*Math.PI*j/cols;
          const p = point(id,u,angle);
          const [x,y,z] = delta(point(id,u+.0001,angle), point(id,u-.0001,angle));
          const [a,b,c] = delta(point(id,u,angle+.001), point(id,u,angle-.001));
          const n = [y*c-z*b,z*a-x*c,x*b-y*a], length = Math.hypot(...n);
          const k = vertices.length / 9;
          vertices.push(...p, ...n.map(v => v/length), u, Math.cos(angle), id);
          if (i < rows && j < cols) indices.push(k,k+1,k+cols+1, k+1,k+cols+2,k+cols+1);
        }
      }
    });
    return { vertices:new Float32Array(vertices), indices:new Uint16Array(indices) };
  }

  const vertex = `
    attribute vec3 position, normal, param;
    uniform vec4 camera;
    uniform float layer;
    varying vec3 N, P, uv;
    mat2 turn(float a) { float s=sin(a), c=cos(a); return mat2(c,s,-s,c); }
    void main() {
      float open=camera.z, id=param.z;
      vec3 p=position, n=normal;
      vec2 root=vec2(.57,-.146);
      p.xy-=root;
      p.z-=layer*(.048+.077*param.x);
      p.xy*=1.-layer*.028;
      p.xy+=layer*param.x*vec2(.032,-.065);

      float spin=open*(id-1.)*.56+layer*.022;
      p.xy=turn(spin)*p.xy;
      n.xy=turn(spin)*n.xy;
      p.xy+=root;
      p+=open*(id<.5 ? vec3(-.48,.08,.42) : id<1.5 ? vec3(.35,.57,-.32) : vec3(-.12,-.57,.12));
      mat2 yaw=turn(camera.x+open*1.22);
      mat2 pitch=turn(camera.y-open*.52);
      mat2 roll=turn(open*1.35);
      p.xz=yaw*p.xz; n.xz=yaw*n.xz;
      p.yz=pitch*p.yz; n.yz=pitch*n.yz;
      p.xy=roll*p.xy; n.xy=roll*n.xy;
      N=n; P=p; uv=param;
      gl_Position=vec4(p.xy*camera.w, -.21*p.z, 1.-p.z*.18);
    }`;

  // Curved softboxes, narrow strip lights and a fine etched-edge reflection.
  const fragment = `
    precision highp float;
    varying vec3 N, P, uv;
    uniform float light, layer;
    float band(float x, float w) { return exp(-abs(x)/w); }
    void main() {
      vec3 eye=normalize(vec3(-P.xy,5.5-P.z));
      vec3 n=normalize(N);
      if (dot(n,eye)<0.) n=-n;
      vec3 r=reflect(-eye,n);
      float f=1.-max(dot(eye,n),0.);
      float edge=abs(uv.y);
      float u=uv.x;
      float phase=uv.z*2.1+light+layer*.62;
      float flow=.35*sin(phase+u*4.4)+.19*P.x;
      float a=r.y*.71-r.x*.58+r.z*.25+flow;
      float b=r.y*.57+r.x*.73-.31*r.z-.24*sin(u*5.+phase);
      float c=uv.y+.29*cos(phase+u*5.)-.15;
      vec3 green=vec3(.012,.74,.49), ice=vec3(.57,1.,.91);
      vec3 col=vec3(.001,.032,.027);
      col+=green*(.22+.24*sin(c*4.+u*6.+phase))*(.6+u);
      col+=green*(.67*band(a-.22,.32)+.37*band(b+.5,.18));
      col+=ice*(.31*band(b-.48,.22)+.6*band(a+.51,.18));
      col*=.28+.72*smoothstep(.0,.34,u);
      col*=.48+.52*smoothstep(.08,.25,abs(a+.07));
      col+=ice*(.72*band(a-.24,.035)+.56*band(b-.52,.045));
      col+=vec3(.88,1.,1.)*(1.55*band(a+.52,.015)+1.25*band(a-.28,.012)+.9*band(b+.51,.012));
      col+=vec3(.16,.73,.84)*band(b+.54,.018);
      col+=ice*(.9*band(c-.39,.032)+.7*band(c-.43,.009))*smoothstep(.15,.77,u);
      float groove=pow(.5+.5*cos((uv.y+.08*sin(3.*u))*177.),5.);
      col+=ice*groove*smoothstep(.32,.89,edge)*.21;
      col+=ice*(1.24*pow(f,3.)+.45*pow(edge,48.)+.92*band(edge-.966,.007));
      col+=vec3(.75,1.,.89)*band(1.-u,.024);
      col+=vec3(.84,1.,.98)*band(length(P.xy-vec2(.55,-.14)),.055);
      col+=vec3(.30,.28,.74)*band(b-.55,.022);
      col*=1.-layer*.23;
      gl_FragColor=vec4(col,1.);
    }`;

  window.CEREVIK.prism = canvas => {
    const gl = canvas.getContext('webgl', { alpha:true, antialias:true, powerPreference:'low-power' });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,code);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const { vertices,indices } = geometry();
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    ['position','normal','param'].forEach((name,i) => {
      const loc = gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12);
    });
    gl.enable(gl.DEPTH_TEST);
    const layer = gl.getUniformLocation(program,'layer');
    const camera = gl.getUniformLocation(program,'camera'), light = gl.getUniformLocation(program,'light');
    return (x,y,progress,time) => {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(camera,x,y,progress,.68 / (1 + progress * 1.3));
      gl.uniform1f(light,time);
      for (let i=0; i<3; i++) {
        gl.uniform1f(layer,i);
        gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      }
    };
  };
})();
