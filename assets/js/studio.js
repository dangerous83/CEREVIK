/* Homepage director. Scroll distance is the playhead, with no wheel/touch interception. */
(() => {
  'use strict';
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const get = name => hero.querySelector(`[data-${name}]`);
  const all = name => Array.from(hero.querySelectorAll(`[data-${name}]`));
  const stage = get('stage'), next = get('next'), buttons = all('jump');
  const scenes = all('scene'), shots = all('shot'), last = scenes.length-1;
  const art = hero.querySelector('.studio__art');
  const prism = get('prism'), canvas = get('model'), trails = get('trails');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = p => Math.min(1, Math.max(0,p));
  function ease(a,b,x) {
    const t = clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  }

  // Draw the two long-exposure arcs only on resize, moving the layer as a whole.
  function atmosphere(w,h,dpr) {
    const ctx = trails.getContext('2d');
    if (!ctx) return;
    trails.width = Math.round(w*dpr);
    trails.height = Math.round(h*dpr);
    const size = prism.offsetWidth;
    ctx.setTransform(dpr*size/1000,0,0,dpr*size/1000,prism.offsetLeft*dpr,prism.offsetTop*dpr);
    let seed = 1024;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    ctx.globalCompositeOperation = 'lighter';
    const line = ctx.createLinearGradient(-700,100,500,0);
    line.addColorStop(0,'#05c29700');
    line.addColorStop(.42,'#48eec6');
    line.addColorStop(.69,'#0daa91');
    line.addColorStop(.91,'#71ffdd');
    line.addColorStop(1,'#04cd9d');
    ctx.strokeStyle = line;
    for (let i=0; i<130; i++) {
      const t = random()-.5, k = random()-.5;
      ctx.globalAlpha = i%19 ? .035+random()*.10 : .34;
      ctx.lineWidth = .4+random()*.7;
      ctx.beginPath();
      ctx.moveTo(-1000, 460+350*k);
      if (i < 85) ctx.bezierCurveTo(-140, -40+300*t, -190, 650+330*k, 800, -500+850*t);
      else ctx.bezierCurveTo(-100, 270+300*t, -300, -165+520*k, 900, -230+650*t);
      ctx.stroke();
    }
    for (let i=0; i<1600; i++) {
      const x = random()*1660-1000, y = random()*1080-540;
      const r = .28 + Math.pow(random(),7)*1.7;
      ctx.globalAlpha = random()**2*.78;
      ctx.fillStyle = i%3 ? '#49c6a9' : '#b2ffed';
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fill();
      if (r>1.55) {
        ctx.globalAlpha *= .1;
        ctx.beginPath();
        ctx.arc(x,y,r*2.4,0,Math.PI*2);
        ctx.fill();
      }
    }
  }

  let draw = null, frame = 0, prev = 0, elapsed = 0, open = 0, drawn = -1;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  function animate(now) {
    frame = 0;
    if (motion.matches || document.hidden || open >= 1 || !inView) return;
    const dt = Math.min(.05, (now-prev)/1000);
    const active = Math.abs(x-targetX)+Math.abs(y-targetY) > .002 || open !== drawn;
    if (active || dt >= .031) {
      elapsed += dt;
      drawn = open;
      prev = now;
      const follow = 1 - Math.exp(-6*dt);
      x += (targetX-x)*follow;
      y += (targetY-y)*follow;
      const yaw = -.15 + x*.32 + Math.sin(elapsed*.74)*.057;
      const pitch = -.09 + y*.26 + Math.sin(elapsed*.56)*.052;
      if (draw) draw(yaw,pitch,open,Math.sin(elapsed*.53)*.35);
      const zoom = draw ? 1 + open*1.65 + open*open*2.1 : 1 + open*1.6;
      prism.style.transform = `translate3d(${x*10}px,${y*9+Math.sin(elapsed*1.14)*5}px,0) scale(${zoom}) rotate(${draw ? 0 : open*74+x*6}deg)`;
      prism.style.setProperty('--flare',1-ease(0,.15,open));
      trails.style.transform = `translate3d(${-x*16}px,${-y*12}px,0) scale(${1.06+open*.7}) rotate(${Math.sin(elapsed*.31)*2-open*16}deg)`;
    }
    frame = requestAnimationFrame(animate);
  }
  function wake() {
    if (!frame && inView && open < 1 && !motion.matches && !document.hidden) frame = requestAnimationFrame(animate);
  }
  stage.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || open >= 1 || motion.matches) return;
    targetX = clamp(e.clientX / innerWidth)*2-1;
    targetY = clamp(e.clientY / innerHeight)*2-1;
  }, { passive:true });
  stage.addEventListener('pointerleave', () => { targetX = targetY = 0; });
  document.addEventListener('visibilitychange',wake);
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    draw = null;
    prism.classList.remove('has-model');
  });
  canvas.addEventListener('webglcontextrestored', resize);

  let inView = true, selected = 0, distance = 0, position = -1;
  function render(p) {
    if (position === p) return;
    position = p;
    selected = Math.min(last,Math.floor(p+.5));
    open = ease(0,.89,p);
    art.style.opacity = 1-ease(.25,.83,p);
    art.style.visibility = open >= 1 ? 'hidden' : 'visible';
    wake();
    shots.forEach((shot,i) => {
      const t = p-i;
      const reveal = ease(.12,.87,t);
      const visible = t > .12 && t < 1.87;
      shot.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      // The mark dissolves into film. Later images slide through an angled shutter.
      shot.style.opacity = i === 0 ? reveal : 1;
      const edge = (1-reveal)*124;
      shot.style.clipPath = !i || reveal === 1 ? 'none' :
        `polygon(${edge}% 0, 100% 0, 100% 100%, ${edge-24}% 100%)`;
      shot.firstElementChild.style.transform = motion.matches ? 'none' :
        `scale(${1+.26*(1-reveal)+.12*clamp(t-1)}) translateX(${(1-reveal)*5-clamp(t-1)*4}%)`;
    });
    scenes.forEach((scene,i) => {
      const delta = p-i;
      const on = selected === i;
      scene.toggleAttribute('inert',!on);
      // Keep one complete caption readable even if the scroll stops mid-wipe.
      if (on) scene.style.translate = `0 ${-delta*30}px`;
      const button = buttons[i];
      if (on) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
      button.style.setProperty('--fill',i === last ? Number(on) : clamp(p-i+.055));
    });
    next.setAttribute('aria-label', selected < last ? buttons[selected+1].getAttribute('aria-label') : 'Continue to the studio introduction');
  }

  let pending = false;
  function sync() {
    pending = false;
    const rect = hero.getBoundingClientRect();
    inView = rect.bottom > 0 && rect.top < innerHeight;
    document.documentElement.classList.toggle('in-studio',rect.bottom >= innerHeight-10);
    if (inView) wake();
    if (distance) render(clamp(-rect.top/distance)*last);
    else render(selected);
  }
  function resize() {
    const h = stage.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1,1.65);
    const scrub = !motion.matches && h <= innerHeight + 2 && CSS.supports('height','100dvh') && CSS.supports('position','sticky');
    hero.classList.toggle('is-scrubbing',scrub);
    distance = scrub ? hero.offsetHeight - stage.offsetHeight : 0;
    position = -1;
    sync();
    atmosphere(art.clientWidth,art.clientHeight,dpr);
    if (motion.matches) {
      prism.classList.remove('has-model');
      prism.style.transform = trails.style.transform = '';
      prism.style.removeProperty('--flare');
      return;
    }
    const side = Math.min(1380, Math.round(prism.offsetWidth*Math.max(dpr,1.35)));
    if (canvas.width !== side) canvas.width = canvas.height = side;
    if (!draw && window.CEREVIK?.prism) draw = window.CEREVIK.prism(canvas);
    if (draw) {
      draw(-.15,-.09,open,0);
      prism.classList.add('has-model');
    }
    wake();
  }
  function seek(index) {
    if (distance) {
      const top = scrollY + hero.getBoundingClientRect().top + distance*index/last;
      window.scrollTo({ top, behavior:'smooth' });
    } else render(index);
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => seek(i)));
  next.addEventListener('click', e => {
    if (selected === last || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    seek(selected+1);
  });
  hero.classList.add('is-ready');
  addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(sync);
  }, { passive:true });
  addEventListener('pageshow',sync);
  motion.addEventListener('change',resize);
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  observer.observe(art);
})();
