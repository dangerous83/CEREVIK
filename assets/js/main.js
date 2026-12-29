/* ==========================================================================
   CEREVIK — core interactions
   Theme · navigation · drawer · reveals · magnetic / tilt / depth ·
   symbol story · showreel · process pin · rails ·
   marquee · compare · filters · forms
   ========================================================================== */
(() => {
  'use strict';
  const d = document, html = d.documentElement, body = d.body;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const ROOT = html.dataset.root || '';
  const store = {
    get: (k, s = localStorage) => { try { return s.getItem(k); } catch (e) { return null; } },
    set: (k, v, s = localStorage) => { try { s.setItem(k, v); } catch (e) { /* storage blocked */ } }
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;
  window.CEREVIK = window.CEREVIK || {};

  requestAnimationFrame(() => html.classList.add('is-ready'));
  // Whatever loops in a section far from the screen stands still, so the device rests.
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('is-far', !e.isIntersecting)), { rootMargin: '240px 0px' });
    document.querySelectorAll('main > :not([data-hero]), .site-footer').forEach(s => near.observe(s));
  }
  $$('[data-year]').forEach(y => { y.textContent = new Date().getFullYear(); });

  /* ---------- Scroll hub ------------------------------------------------ */
  const header = $('[data-header]');
  const progress = $('[data-progress]');
  const toTop = $('[data-to-top]'), toTopRing = $('[data-to-top-ring]');
  const scrollFns = [];
  let lastY = scrollY, velocity = 0, dir = 1, vh = innerHeight, max = 1;
  // Positions are read once per layout and then followed by arithmetic, so
  // scrolling never forces the browser to measure the page again.
  const boxes = new Map(), measures = [];
  const box = el => { if (!boxes.has(el)) boxes.set(el, { top: 0, height: 1 }); return boxes.get(el); };
  function measureAll() {
    vh = innerHeight; max = Math.max(1, html.scrollHeight - vh);
    measures.forEach(f => f());
    boxes.forEach((b, el) => { let top = 0; for (let n = el; n; n = n.offsetParent) top += n.offsetTop; b.top = top; b.height = el.offsetHeight; });
  }
  function onScroll() {
    const y = scroller ? scroller.y : scrollY, p = clamp(y / max);
    const dy = y - lastY; lastY = y;
    if (dy) { velocity = dy; dir = dy > 0 ? 1 : -1; }
    if (header) header.classList.toggle('is-scrolled', y > 30);
    html.classList.toggle('at-top', y < 160);
    if (progress) progress.style.transform = `scaleX(${p.toFixed(4)})`;
    if (toTop) {
      toTop.classList.toggle('is-on', y > 700);
      if (toTopRing) toTopRing.style.strokeDashoffset = (100 - p * 100).toFixed(1);
    }
    scrollFns.forEach(f => f(y));
  }
  /* On phones and tablets the navigation has no room for "Start a project". The button then waits at the lower edge: it comes
     when the first screen is behind the visitor and leaves when the page ends with the same button. */
  const go = $('[data-go]');
  if (go) {
    const first = $('#main > *'), last = $('.site-footer'), a = box(first), b = box(last);
    scrollFns.push(y => go.classList.toggle('is-on', y > Math.max(vh * .75, first.matches('[data-hero]') ? a.top + a.height - vh * .5 : 0) && y + vh < b.top + 60));
  }
  const scroller = window.CEREVIK.scroll;
  if (scroller) scroller.on(onScroll); else addEventListener('scroll', onScroll, { passive: true });
  if (toTop) toTop.addEventListener('click', () => { if (scroller) scroller.to(0); else scrollTo(0, 0); });

  /* ---------- Mega navigation ------------------------------------------
     Made to be easy to hit. A menu opens quickly and closes slowly. It stays while the pointer is on the
     bar, on the panel or near it, a pointer on its way down never opens the neighbour, and a click keeps
     the menu open until the visitor closes it. */
  const backdrop = $('[data-mega-backdrop]');
  const navItems = $$('.nav__item.has-mega, .nav__item.has-drop');
  const WAIT = { open: 80, swap: 190, close: 950, gone: 1600 }, EDGE = 44;
  let openItem = null, pinned = false, openTimer = 0, closeTimer = 0, mx = -1, my = -1, trail = [];
  function openNav(item, pin = false) {
    clearTimeout(closeTimer); closeTimer = 0; pinned = pin;
    if (openItem === item) return;
    if (openItem) closeNav(openItem, true);
    openItem = item; pinned = pin;
    item.classList.add('is-open');
    $('.nav__more', item).setAttribute('aria-expanded', 'true');
    const mega = item.classList.contains('has-mega');
    if (backdrop) backdrop.classList.toggle('is-on', mega);
    if (header) header.classList.toggle('is-open', mega);
  }
  function closeNav(item, swapping) {
    if (!item) return;
    clearTimeout(closeTimer); closeTimer = 0; pinned = false;
    item.classList.remove('is-open');
    $('.nav__more', item).setAttribute('aria-expanded', 'false');
    if (openItem === item) openItem = null;
    if (!swapping) { backdrop && backdrop.classList.remove('is-on'); header && header.classList.remove('is-open'); }
  }
  /** Is the pointer still with the open menu: on the bar, on the panel, or close to it? */
  function near() {
    const bar = header.getBoundingClientRect(), p = $('[data-mega]', openItem).getBoundingClientRect();
    if (my <= bar.bottom + 8) return !$('.nav__link:hover', header) && (openItem.classList.contains('has-mega') || (mx > p.left - 130 && mx < p.right + 130));
    return mx > p.left - EDGE && mx < p.right + EDGE && my < p.bottom + EDGE;
  }
  /** On its way down to the panel? Judged over the last quarter of a second, so a shaky hand is fine. */
  function falling() {
    const now = performance.now(), from = trail.find(p => now - p.t < 260) || trail.at(-1);
    return Boolean(from) && my - from.y > 5 && my - from.y > Math.abs(mx - from.x) * .08;
  }
  const leave = ms => { if (closeTimer || pinned || !openItem) return; closeTimer = setTimeout(() => { closeTimer = 0; closeNav(openItem); }, ms); };
  // A click on the title goes to its page. Resting on it opens the panel, and so does the arrow beside it.
  navItems.forEach(item => {
    const pair = $('.nav__pair', item), arrow = $('.nav__more', item);
    let touch = false;
    arrow.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
    arrow.addEventListener('click', () => {
      clearTimeout(openTimer);
      if (openItem === item && (pinned || touch)) closeNav(item); else openNav(item, true);
    });
    // The pointer itself says whether it is a mouse. A laptop with a touch screen may tell the browser "no hover here", its mouse still hovers.
    pair.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      clearTimeout(openTimer);
      if (openItem === item) return;
      const look = () => {
        if (!pair.matches(':hover')) return;
        if (openItem && falling()) { openTimer = setTimeout(look, 130); return; }
        openNav(item);
      };
      openTimer = setTimeout(look, openItem ? WAIT.swap : WAIT.open);
    });
    pair.addEventListener('pointerleave', () => clearTimeout(openTimer));
  });
  d.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    const now = performance.now(); trail.push({ t: now, x: mx, y: my }); while (trail.length > 40 || now - trail[0].t > 400) trail.shift();
    if (!openItem) return;
    if (near()) { clearTimeout(closeTimer); closeTimer = 0; } else leave(WAIT.close);
  }, { passive: true });
  html.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') leave(WAIT.gone); });
  navItems.forEach(item => item.addEventListener('focusout', e => { if (e.relatedTarget && !item.contains(e.relatedTarget)) closeNav(item); }));
  if (backdrop) backdrop.addEventListener('click', () => closeNav(openItem));
  d.addEventListener('pointerdown', e => { if (openItem && !openItem.contains(e.target)) closeNav(openItem); });
  d.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (openItem) { const t = $('.nav__more', openItem); closeNav(openItem); t.focus(); }
    if (drawerOpen) setDrawer(false);
  });

  /* ---------- Mobile drawer -------------------------------------------- */
  const drawer = $('[data-drawer]'), burger = $('[data-drawer-toggle]');
  let drawerOpen = false;
  function setDrawer(open) {
    if (!drawer) return;
    drawerOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    body.classList.toggle('is-locked', open);
    header.classList.toggle('is-open', open);
    if (open) { drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('is-open')); }
    else { drawer.classList.remove('is-open'); setTimeout(() => { if (!drawerOpen) drawer.hidden = true; }, 420); }
  }
  if (burger) burger.addEventListener('click', () => setDrawer(!drawerOpen));
  if (drawer) drawer.addEventListener('click', e => { if (e.target.closest('a')) setDrawer(false); });
  addEventListener('resize', () => { if (drawerOpen && innerWidth > 1100) setDrawer(false); });

  /* ---------- Word splitting + reveals ---------------------------------- */
  function splitWords(el) {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const frag = d.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
            const w = d.createElement('span'); w.className = 'w'; w.dataset.noTranslate = ''; // The sentence is translated as a whole. Word by word, "Brand Hub" became half Arabic.
            const inner = d.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
      });
    };
    walk(el);
  }
  $$('[data-stagger]').forEach(group => {
    $$(':scope > [data-reveal], :scope > * > [data-reveal]', group).forEach((el, i) => el.style.setProperty('--d', `${i % 4 * 0.07}s`));
  });
  $$('[data-reveal="words"]').forEach(splitWords);
  $$('[data-meter]').forEach(m => m.style.setProperty('--v', m.dataset.meter));

  const onReveal = el => {
    el.classList.add('is-in');
    $$('[data-count]', el).forEach(countUp);
    if (el.matches('[data-count]')) countUp(el);
    $$('[data-typer]', el).forEach(typeText);
  };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { onReveal(en.target); io.unobserve(en.target); } });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }) : null;
  // Blocks fade in as soon as they reach the screen, so that a quick scroll never meets an empty page. Counters and previews wait until they can be seen.
  const early = io && new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { onReveal(en.target); early.unobserve(en.target); } });
  }, { rootMargin: '0px 0px 6% 0px' });
  const revealTargets = $$('[data-reveal], [data-timeline], .ui-mock, [data-count]');
  if (io && !reduce) revealTargets.forEach(el => (el.matches('[data-reveal]:not([data-reveal="words"], [data-count], .ui-mock, :has([data-count], .ui-mock))') ? early : io).observe(el));
  else revealTargets.forEach(onReveal);

  function countUp(el) {
    if (el._counted) return; el._counted = true;
    const to = parseFloat(el.dataset.count) || 0, dur = 1600, t0 = performance.now();
    if (reduce) { el.textContent = to; return; }
    const f = now => { const p = clamp((now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(2, -10 * p))); if (p < 1) requestAnimationFrame(f); else el.textContent = to; };
    requestAnimationFrame(f);
  }
  function typeText(el) {
    if (el._typed) return; el._typed = true;
    const text = el.dataset.typer; el.textContent = '';
    if (reduce) { el.textContent = text; return; }
    let i = 0; const step = () => { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(step, 24 + Math.random() * 30); };
    setTimeout(step, 400);
  }

  /* ---------- Scroll-lit statement -------------------------------------- */
  const swEls = $$('[data-scroll-words]');
  swEls.forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => { const s = d.createElement('span'); s.className = 'sw'; s.dataset.noTranslate = ''; s.textContent = w; el.appendChild(s); if (i < words.length - 1) el.appendChild(d.createTextNode(' ')); });
    el._sw = $$('.sw', el);
  });
  swEls.forEach(el => { box(el); el._lit = -1; });
  if (swEls.length) scrollFns.push(y => swEls.forEach(el => {
    const b = box(el), top = b.top - y;
    if (top + b.height < -vh || top > vh * 2) return;
    const lit = Math.round((reduce ? 1 : clamp((vh * 0.85 - top) / (b.height + vh * 0.25))) * el._sw.length);
    if (lit === el._lit) return;
    el._lit = lit;
    el._sw.forEach((s, i) => s.classList.toggle('is-lit', i < lit));
  }));

  /* ---------- Pointer craft: magnetic, tilt, depth ----------------------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  if (fine && !reduce) {
    d.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true });

    $$('.btn--magnetic, [data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.translate = `${(x * 14).toFixed(1)}px ${(y * 12).toFixed(1)}px`;
        el.classList.add('is-magnet');
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; el.classList.remove('is-magnet'); });
    });

    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateZ(0)`;
        el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
        el.classList.add('is-tilting');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; el.classList.remove('is-tilting'); });
    });

    // Mouse-depth parallax for floating elements
    const depthEls = $$('[data-depth]').map(el => ({ el, k: parseFloat(el.dataset.depth) || 20, x: 0, y: 0 }));
    if (depthEls.length) {
      let draf = 0;
      const dLoop = () => {
        const nx = mouse.x / innerWidth - 0.5, ny = mouse.y / innerHeight - 0.5;
        let moving = false;
        depthEls.forEach(o => {
          const tx = -nx * o.k, ty = -ny * o.k;
          o.x = lerp(o.x, tx, 0.07); o.y = lerp(o.y, ty, 0.07);
          if (Math.abs(tx - o.x) + Math.abs(ty - o.y) > 0.05) moving = true;
          o.el.style.translate = `${o.x.toFixed(2)}px ${o.y.toFixed(2)}px`;
        });
        draf = moving ? requestAnimationFrame(dLoop) : 0;
      };
      d.addEventListener('pointermove', () => { if (!draf) draf = requestAnimationFrame(dLoop); }, { passive: true });
    }

    // Play pill that follows the cursor inside the showreel frame
    $$('[data-follow-area]').forEach(area => {
      const pill = $('[data-follow]', area);
      if (!pill) return;
      let px = 0, py = 0, tx = 0, ty = 0, raf = 0;
      const loop = () => {
        px = lerp(px, tx, 0.14); py = lerp(py, ty, 0.14);
        pill.style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
        raf = Math.abs(tx - px) + Math.abs(ty - py) > 0.3 ? requestAnimationFrame(loop) : 0;
      };
      area.addEventListener('pointermove', e => {
        const r = area.getBoundingClientRect();
        tx = e.clientX - r.left - r.width / 2; ty = e.clientY - r.top - r.height / 2;
        area.classList.add('is-following');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      area.addEventListener('pointerleave', () => { tx = 0; ty = 0; area.classList.remove('is-following'); if (!raf) raf = requestAnimationFrame(loop); });
    });
  }

  /* ---------- Symbol story (petals converge on scroll) ------------------ */
  const story = $('[data-story]');
  if (story) {
    const petals = $$('[data-story-petal]', story), steps = $$('[data-story-step]', story), bar = $('[data-story-bar]', story);
    const DIR = [[-1, -0.25, -18], [0.25, -1, 16], [-0.7, 0.85, -14]];
    const render = p => {
      story.style.setProperty('--p', p.toFixed(3));
      petals.forEach((g, i) => {
        const e = ease(clamp((p - 0.04 - i * 0.06) / 0.62));
        const k = 1 - e, [dx, dy, rot] = DIR[i];
        g.style.transform = `translate(${(dx * 120 * k).toFixed(1)}px, ${(dy * 120 * k).toFixed(1)}px) rotate(${(rot * k).toFixed(1)}deg)`;
        const line = $('.story__line', g);
        line.style.strokeDashoffset = String((1 - clamp((p - i * 0.08) / 0.45)).toFixed(3));
        g.style.setProperty('--fill', clamp((p - 0.55) / 0.3).toFixed(3));
      });
      const idx = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
      steps.forEach((s, i) => { s.classList.toggle('is-on', i === idx); s.classList.toggle('is-done', i < idx); });
      story.classList.toggle('is-converged', p > 0.78);
      if (bar) bar.style.transform = `scaleX(${p.toFixed(3)})`;
    };
    const pinned = () => !reduce && innerWidth >= 760;
    if (reduce) render(1);
    else {
      let auto = false, was = -1;
      const b = box(story);
      scrollFns.push(y => {
        if (!pinned()) return;
        const p = clamp((y - b.top) / Math.max(1, b.height - vh));
        if (p !== was) render(was = p);
      });
      new IntersectionObserver(([en]) => {
        if (!en.isIntersecting || pinned() || auto) return;
        auto = true;
        const t0 = performance.now();
        const f = now => { const p = clamp((now - t0) / 2600); render(ease(p)); if (p < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      }, { threshold: 0.35 }).observe(story);
      render(0);
    }
  }

  /* ---------- Showreel frame grows on scroll ---------------------------- */
  $$('[data-reel-scale]').forEach(stage => {
    if (reduce) { stage.style.setProperty('--s', 1); return; }
    const b = box(stage); let was = -1;
    scrollFns.push(y => {
      const p = ease(clamp((vh - b.top + y) / (vh * 0.85)));
      if (p === was) return; was = p;
      stage.style.setProperty('--s', (0.82 + 0.18 * p).toFixed(4));
      stage.style.setProperty('--rad', `${(36 - 22 * p).toFixed(1)}px`);
    });
  });

  /* ---------- Process: horizontal scroll while pinned ------------------- */
  $$('[data-hpin]').forEach(sec => {
    const track = $('[data-hpin-track]', sec), bar = $('[data-hpin-bar]', sec), vp = track.parentElement;
    const b = box(sec);
    let dist = 0, run = 0, active = false, was = -1;
    const measure = () => {
      active = !reduce && innerWidth >= 900; was = -1;
      sec.classList.toggle('is-pinned', active);
      if (!active) { sec.style.height = ''; track.style.transform = ''; return; }
      dist = Math.max(0, track.scrollWidth - vp.clientWidth);
      run = dist * .62; // the row travels faster than the page, so the scene stays short
      const height = `${Math.round(innerHeight + run)}px`;
      if (sec.style.height !== height) sec.style.height = height;
    };
    measures.push(measure);
    scrollFns.push(y => {
      if (!active) return;
      const p = clamp((y - b.top) / Math.max(1, run));
      if (p === was) return; was = p;
      track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px, 0, 0)`;
      if (bar) bar.style.transform = `scaleX(${p.toFixed(3)})`;
    });
    vp.addEventListener('scroll', () => { if (!active && bar) bar.style.transform = `scaleX(${clamp(vp.scrollLeft / Math.max(1, vp.scrollWidth - vp.clientWidth)).toFixed(3)})`; }, { passive: true });
  });

  /* ---------- Marquees follow scroll speed and direction ---------------- */
  const marquees = $$('[data-marquee]').map(m => ({ m, track: $('.marquee__track', m), row: $('.marquee__row', m), x: 0, w: 0, vis: false, base: m.classList.contains('marquee--logos') ? 34 : 48 }));
  if (marquees.length && !reduce) {
    let mraf = 0, mlast = 0, boost = 0;
    const measureM = () => marquees.forEach(o => { o.w = o.row.getBoundingClientRect().width; });
    const mLoop = ts => {
      const dt = Math.min(0.05, (ts - (mlast || ts)) / 1000); mlast = ts;
      boost = lerp(boost, Math.min(14, Math.abs(velocity) * 0.35), 0.08);
      velocity *= 0.9;
      let any = false;
      marquees.forEach(o => {
        if (!o.vis || !o.w) return;
        any = true;
        o.x -= o.base * (1 + boost) * dir * dt;
        if (o.x <= -o.w) o.x += o.w;
        if (o.x > 0) o.x -= o.w;
        o.track.style.transform = `translate3d(${o.x.toFixed(2)}px,0,0)`;
        o.m.style.setProperty('--skew', `${(-Math.min(8, boost * 0.6) * dir).toFixed(2)}deg`);
      });
      mraf = any ? requestAnimationFrame(mLoop) : 0;
    };
    const mio = new IntersectionObserver(es => {
      es.forEach(e => { const o = marquees.find(x => x.m === e.target); if (o) o.vis = e.isIntersecting; });
      measureM();
      if (!mraf) { mlast = 0; mraf = requestAnimationFrame(mLoop); }
    });
    marquees.forEach(o => { o.m.classList.add('is-js'); mio.observe(o.m); });
    addEventListener('resize', measureM);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(measureM);
  }

  /* ---------- Drag rails with momentum ---------------------------------- */
  $$('[data-rail]').forEach(rail => {
    const track = $('.rail__track', rail);
    let down = false, sx = 0, sl = 0, moved = false, v = 0, lx = 0, lt = 0, raf = 0, skew = 0;
    const settle = () => {
      if (!down) { rail.scrollLeft -= v; v *= 0.93; }
      skew = lerp(skew, down || Math.abs(v) > 0.4 ? clamp(-v * 0.25, -5, 5) : 0, 0.15);
      if (!reduce) track.style.transform = `skewX(${skew.toFixed(2)}deg)`;
      raf = (down || Math.abs(v) > 0.3 || Math.abs(skew) > 0.05) ? requestAnimationFrame(settle) : 0;
      if (!raf) track.style.transform = '';
    };
    rail.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = lx = e.clientX; sl = rail.scrollLeft; v = 0; lt = performance.now();
      if (!raf) raf = requestAnimationFrame(settle);
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5 && !moved) { moved = true; rail.classList.add('is-dragging'); }
      rail.scrollLeft = sl - dx;
      const now = performance.now(), dt = Math.max(1, now - lt);
      v = lerp(v, (e.clientX - lx) * (16 / dt), 0.5); lx = e.clientX; lt = now;
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      setTimeout(() => rail.classList.remove('is-dragging'), 0);
      if (!raf) raf = requestAnimationFrame(settle);
    });
    rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    rail.addEventListener('dragstart', e => e.preventDefault());
    const step = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 24 : 320; };
    $$(`[data-rail-prev="${rail.dataset.rail}"]`).forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' })));
    $$(`[data-rail-next="${rail.dataset.rail}"]`).forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' })));
  });

  measureAll(); onScroll();
  const relayout = () => { measureAll(); onScroll(); };
  addEventListener('resize', relayout);
  addEventListener('load', relayout);
  if ('ResizeObserver' in window) { let queued = 0; new ResizeObserver(() => { cancelAnimationFrame(queued); queued = requestAnimationFrame(relayout); }).observe(body); }

  /* ---------- Compare slider ------------------------------------------- */
  $$('[data-compare]').forEach(c => {
    const range = $('[data-compare-range]', c), start = +range.value, follow = c.dataset.compare === 'follow' && fine && !reduce;
    let at = start, goal = start, raf = 0, touched = false;
    const show = v => { at = v; c.style.setProperty('--pos', `${v.toFixed(2)}%`); };
    const glide = () => { const d = goal - at; show(Math.abs(d) < .06 ? goal : at + d * .16); raf = at === goal ? 0 : requestAnimationFrame(glide); };
    const go = v => { goal = v; if (reduce) show(v); else if (!raf) raf = requestAnimationFrame(glide); };
    show(start);
    range.addEventListener('input', () => { touched = true; go(+range.value); });
    // With a mouse the line follows the hand; nobody has to press anything.
    if (follow) c.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const b = c.getBoundingClientRect(), x = clamp((e.clientX - b.left) / b.width) * 100;
      touched = true; range.value = getComputedStyle(range).direction === 'rtl' ? 100 - x : x; go(+range.value);
    });
    if (reduce) return;
    const cio = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; cio.disconnect();
      const t0 = performance.now();
      const f = now => { if (touched) return; const p = clamp((now - t0) / 2200); show(goal = start + Math.sin(p * Math.PI * 2) * 20 * (1 - p)); if (p < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }, { threshold: .5 });
    cio.observe(c);
  });

  /* ---------- Hover preview (service rows) ----------------------------- */
  const hp = $('[data-hover-preview]');
  if (hp && fine) {
    const hpl = $('[data-hover-preview-label]', hp);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    const loop = () => { x += (tx - x) * .18; y += (ty - y) * .18; hp.style.transform = `translate3d(${x + 30}px, ${y - 110}px, 0) scale(${on ? 1 : .85}) rotate(${((tx - x) * 0.05).toFixed(2)}deg)`; raf = requestAnimationFrame(loop); };
    $$('[data-preview]').forEach(row => {
      row.addEventListener('pointerenter', e => { hpl.textContent = row.dataset.preview; on = true; hp.classList.add('is-on'); x = tx = e.clientX; y = ty = e.clientY; if (!raf) raf = requestAnimationFrame(loop); });
      row.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
      row.addEventListener('pointerleave', () => { on = false; hp.classList.remove('is-on'); setTimeout(() => { if (!on) { cancelAnimationFrame(raf); raf = 0; } }, 400); });
    });
  }

  /* ---------- Filters (client websites, work) -------------------------- */
  $$('[data-filter-group]').forEach(group => {
    const key = group.dataset.filterGroup, grid = $(`[data-filter-items="${key}"]`), status = group.parentElement.querySelector('[data-filter-status]');
    const buttons = $$('[data-filter]', group), items = Array.from(grid.children);
    const noun = key === 'sites' ? 'website' : 'project';
    function apply(f, push) {
      if (!buttons.some(b => b.dataset.filter === f)) f = 'all';
      buttons.forEach(b => { const on = b.dataset.filter === f; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      let n = 0;
      items.forEach(it => {
        const show = f === 'all' || it.dataset.cat === f;
        it.classList.toggle('is-hidden', !show);
        it.classList.remove('is-shown');
        if (show) { n++; void it.offsetWidth; it.classList.add('is-shown', 'is-in'); }
      });
      if (status) status.textContent = `${html.lang === 'ar' ? `المعروض: ${n}` : `Showing ${n} ${noun}${n === 1 ? '' : 's'}`}${f === 'all' ? '' : ' · ' + buttons.find(b => b.dataset.filter === f).firstChild.textContent.trim()}`;
      if (push) history.replaceState(null, '', f === 'all' ? location.pathname + location.search : `#${f}`);
    }
    buttons.forEach(b => b.addEventListener('click', () => apply(b.dataset.filter, true)));
    const fromHash = () => apply(decodeURIComponent(location.hash.slice(1)) || 'all', false);
    addEventListener('hashchange', fromHash);
    fromHash();
  });

  /* ---------- Showreel cover: hide Drive's thumbnail if it fails to load (the branded backdrop shows) */
  $$('[data-reel-thumb]').forEach(img => {
    const fail = () => { img.hidden = true; };
    if (img.complete && !img.naturalWidth) fail(); else img.addEventListener('error', fail, { once: true });
  });

  /* ---------- Showreel dialog ------------------------------------------ */
  const reel = $('[data-reel]');
  if (reel && typeof reel.showModal === 'function') {
    let lastFocus = null;
    const frame = $('[data-reel-frame]', reel);
    $$('[data-reel-open]').forEach(b => b.addEventListener('click', () => {
      lastFocus = d.activeElement; reel.showModal();
      if (frame && frame.dataset.src && frame.getAttribute('src') !== frame.dataset.src) frame.src = frame.dataset.src;
      const v = $('video', reel); if (v) v.play().catch(() => {});
    }));
    // Unloading the iframe on close stops the Drive player.
    reel.addEventListener('close', () => { if (frame) frame.removeAttribute('src'); });
    const close = () => { const v = $('video', reel); if (v) v.pause(); reel.close(); };
    $('[data-reel-close]', reel).addEventListener('click', close);
    reel.addEventListener('click', e => { if (e.target === reel) close(); });
    reel.addEventListener('close', () => { if (lastFocus) lastFocus.focus(); });
  }

  /* ---------- Toast + copy --------------------------------------------- */
  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = d.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); body.appendChild(t); }
    t.textContent = msg; t.classList.add('is-on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('is-on'), 2200);
  }
  window.CEREVIK.toast = toast;
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast('Copied to clipboard'); } catch (e) { toast(b.dataset.copy); }
  }));

  /* ---------- Shared validation helpers -------------------------------- */
  const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$/;
  const clean = (v, max = 2000) => String(v || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
  window.CEREVIK.validate = { EMAIL, clean };

  /* ---------- Sending a form -------------------------------------------
     1. Our own server keeps the enquiry and tells the studio by pop-up.
     2. The email to the studio leaves from the visitor's browser, because the mail service refuses shared server addresses.
     3. If our server cannot be reached, the mail service alone is the second way.
     The owner has switched this address on for https://www.cerevik.com/. Another address or `_url` would stop every email until it is
     switched on again (see server/mail.mjs). */
  const MAIL = 'https://formsubmit.co/ajax/7d4ed1d15b323d91cdf65005d1ab49a0';
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  const within = ms => { if (AbortSignal.timeout) return AbortSignal.timeout(ms); const stop = new AbortController(); setTimeout(() => stop.abort(), ms); return stop.signal; };
  const postJSON = (url, data, ms) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), keepalive: true, signal: within(ms) });
  async function mail(data) {
    const { requestId, type, consent, website, page, submitted_at, brief, message, ...fields } = data, r = await postJSON(MAIL, { ...fields, ...brief, ...(message ? { message } : {}), _replyto: data.email, _subject: type === 'newsletter' ? 'Newsletter signup — CEREVIK' : `Project brief — ${data.name}`, _template: 'table', _url: 'https://www.cerevik.com/' }, 25000), result = await r.json().catch(() => ({}));
    return { status: r.status, success: result.success, message: result.message || '', ok: r.ok && String(result.success) === 'true' && !/activat|check your email/i.test(result.message || '') };
  }
  /** Sends the email of a saved enquiry and tells our server how it went. If the mail service is busy, the page tries twice more while it stays open. */
  async function relay(endpoint, data, { reference, ticket }) {
    for (const pause of [0, 10000, 45000]) {
      if (pause) await new Promise(r => setTimeout(r, pause));
      const { status, success, message, ok } = await mail(data).catch(() => ({ status: 0 }));
      postJSON(endpoint, { type: 'relay', id: reference, ticket, status, success, message }, 15000).catch(() => {});
      if (ok || /activat/i.test(message || '')) return;
    }
  }
  /** Resolves when the enquiry is safe. Throws an error with a short `reason` when it is not. */
  window.CEREVIK.deliver = async (endpoint, data) => {
    let r, result = {}, reason = 'offline';
    try { r = await postJSON(endpoint, data, 20000); result = await r.json().catch(() => ({})); } catch (e) { reason = /abort|timeout/i.test(e.name + e.message) ? 'timeout' : 'offline'; }
    if (r?.ok && result.success) {
      if (result.ticket) relay(endpoint, data, result);
      return result;
    }
    // The details need a correction: only the visitor can do that.
    if (r && r.status >= 400 && r.status < 500 && r.status !== 404 && r.status !== 403) throw Object.assign(new Error(result.error || 'Please check your details.'), { reason: String(r.status), shown: true });
    if (r) reason = String(r.status);
    const sent = await mail(data).catch(() => null);
    if (sent?.ok) return { success: true, reference: data.requestId, direct: true };
    throw Object.assign(new Error('Not sent'), { reason });
  };
  window.CEREVIK.uuid = uuid;
  const T0 = Date.now();

  /* Newsletter (footer) */
  $$('[data-newsletter]').forEach(form => {
    const input = $('input[type="email"]', form), msg = $('.mini-form__msg', form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const email = clean(input.value, 120);
      msg.classList.remove('is-error');
      const trap = $('.hp', form).value; // Kept, and marked in the inbox: a browser that fills in forms by itself can touch it too.
      if (!EMAIL.test(email)) { msg.textContent = 'Please enter a valid email address.'; msg.classList.add('is-error'); input.focus(); return; }
      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        const submit = $('button[type="submit"]', form);
        if (submit.disabled) return;
        submit.disabled = true;
        msg.textContent = 'Sending your signup…';
        try {
          await window.CEREVIK.deliver(endpoint, { requestId: uuid(), email, ...(trap ? { website: trap.slice(0, 80) } : {}), type: 'newsletter', message: 'Please add this email address to the CEREVIK newsletter.' });
          msg.textContent = 'Your signup request has been sent. Thank you!'; form.reset();
          document.dispatchEvent(new CustomEvent('cerevik:analytics', { detail: { event: 'newsletter_submit', target: 'newsletter' } }));
        } catch (err) {
          document.dispatchEvent(new CustomEvent('cerevik:analytics', { detail: { event: 'newsletter_error', target: 'newsletter' } }));
          msg.textContent = 'Could not send your signup. Try again or ';
          const link = document.createElement('a');
          link.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('CEREVIK newsletter signup')}&body=${encodeURIComponent('Please add ' + email + ' to the CEREVIK newsletter.')}`;
          link.textContent = `email ${form.dataset.email}`; msg.append(link, '.'); msg.classList.add('is-error');
        } finally { submit.disabled = false; }
      } else {
        location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Subscribe me to the CEREVIK newsletter')}&body=${encodeURIComponent('Please add ' + email + ' to the CEREVIK newsletter.')}`;
        msg.textContent = 'Opening your email app to confirm…';
      }
    });
  });

  /* Quick brief (home) → hands off to the full project brief */
  const qb = $('[data-quick-brief]');
  if (qb) {
    const fields = $$('input:not(.hp), select', qb), err = $('[data-qb-error]', qb);
    const check = el => {
      const v = clean(el.value, 120); let ok = true;
      if (el.name === 'name') ok = v.length >= 2;
      if (el.name === 'email') ok = EMAIL.test(v);
      if (el.name === 'service') ok = !!v;
      el.parentElement.classList.toggle('is-valid', ok); el.parentElement.classList.toggle('is-invalid', !ok && v !== '');
      return ok;
    };
    fields.forEach(f => { f.addEventListener('blur', () => check(f)); f.addEventListener('input', () => { if (f.parentElement.classList.contains('is-invalid')) check(f); }); f.addEventListener('change', () => check(f)); });
    qb.addEventListener('submit', e => {
      e.preventDefault();
      if ($('.hp', qb).value || Date.now() - T0 < 1500) return;
      const bad = fields.filter(f => !check(f));
      if (bad.length) { bad.forEach(f => f.parentElement.classList.add('is-invalid')); err.textContent = 'Please check the highlighted fields.'; bad[0].focus(); return; }
      err.textContent = '';
      const f = n => qb.elements.namedItem(n).value;
      const data = { name: clean(f('name'), 80), email: clean(f('email'), 120), service: f('service') };
      store.set('cerevik-brief', JSON.stringify(data), sessionStorage);
      location.href = `${ROOT}contact#interest=${encodeURIComponent(data.service)}`;
    });
  }

  /* ---------- Become our partner ---------------------------------------- */
  const partner = $('[data-partner]');
  if (partner && partner.showModal) {
    d.addEventListener('click', event => {
      if (!event.target.closest('[data-partner-open]')) return;
      const burger = $('[data-drawer-toggle]');
      if (burger && burger.getAttribute('aria-expanded') === 'true') burger.click();
      partner.showModal();
    });
    partner.addEventListener('click', event => {
      if (event.target === partner || event.target.closest('[data-partner-close], [data-partner-go]')) partner.close();
    });
  }

  /* ---------- The box before the admin panel ---------------------------- */
  const adminBox = $('[data-adminbox]');
  if (adminBox && adminBox.showModal) {
    const form = $('form', adminBox), word = $('input', form), go = $('[type="submit"]', form), says = $$('[data-says]', form); let to = '';
    const say = name => { says.forEach(p => { p.hidden = p.dataset.says !== name; }); adminBox.classList.toggle('is-bad', !!name); };
    d.addEventListener('click', event => {
      const link = event.target.closest('[data-admin-open]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault(); to = link.href;
      const burger = $('[data-drawer-toggle]');
      if (burger && burger.getAttribute('aria-expanded') === 'true') burger.click();
      word.value = ''; say(''); adminBox.showModal(); word.focus();
    });
    adminBox.addEventListener('click', event => { if (event.target === adminBox || event.target.closest('[data-adminbox-close]')) adminBox.close(); });
    form.addEventListener('submit', async event => {
      event.preventDefault(); if (!word.value) { word.focus(); return; }
      go.disabled = true; say('');
      try {
        const answer = await fetch(`${ROOT}api/admin/door`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: word.value }) });
        if (answer.ok) { word.value = ''; location.href = to; return; }
        say(answer.status === 401 ? 'bad' : answer.status === 429 ? 'wait' : 'off'); word.select();
      } catch { say('off'); } finally { go.disabled = false; }
    });
  }
})();
