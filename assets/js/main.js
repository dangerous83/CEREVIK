/* ==========================================================================
   CEREVIK — core interactions
   Theme · boot sequence · mega navigation · drawer · reveals · text effects ·
   counters · spotlight/tilt/magnetic · pipeline · compare · filters · forms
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
  window.CEREVIK = window.CEREVIK || {};

  /* ---------- Theme ---------------------------------------------------- */
  const themeMeta = $('meta[name="theme-color"]');
  function applyTheme(t, persist) {
    html.setAttribute('data-theme', t);
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#010F0B' : '#F5F7F4');
    $$('[data-theme-toggle]').forEach(b => b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'));
    $$('[data-theme-label]').forEach(l => { l.textContent = t === 'dark' ? 'Light mode' : 'Dark mode'; });
    if (persist) store.set('cerevik-theme', t);
    d.dispatchEvent(new CustomEvent('cerevik:theme', { detail: t }));
  }
  applyTheme(html.getAttribute('data-theme') || 'light', false);
  $$('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (d.startViewTransition && !reduce) d.startViewTransition(() => applyTheme(next, true));
    else applyTheme(next, true);
  }));

  /* ---------- Boot sequence (first visit per session) ------------------ */
  function boot(done) {
    const el = $('[data-boot]');
    if (!el || html.classList.contains('seen-boot')) { if (el) el.remove(); done(); return; }
    const log = $('[data-boot-log]', el), bar = $('[data-boot-bar]', el), pct = $('[data-boot-pct]', el);
    const steps = ['Initialising neural render engine', 'Loading brand intelligence', 'Calibrating mint spectrum', 'Securing channel', 'Converging three expressions'];
    const dur = 1700, t0 = performance.now();
    let shown = 0;
    const tick = now => {
      const p = clamp((now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 2.2);
      bar.style.transform = `scaleX(${e})`;
      pct.textContent = String(Math.round(e * 100)).padStart(2, '0');
      const target = Math.min(steps.length, Math.floor(e * steps.length + .4));
      while (shown < target) {
        if (log.lastElementChild) log.lastElementChild.classList.add('ok');
        const line = d.createElement('p'); line.textContent = steps[shown++]; log.appendChild(line);
      }
      if (p < 1) requestAnimationFrame(tick);
      else {
        if (log.lastElementChild) log.lastElementChild.classList.add('ok');
        store.set('cerevik-boot', '1', sessionStorage);
        setTimeout(() => { el.classList.add('is-done'); done(); setTimeout(() => el.remove(), 1000); }, 240);
      }
    };
    requestAnimationFrame(tick);
  }
  boot(() => html.classList.add('is-ready'));

  /* ---------- Header, progress, back-to-top ---------------------------- */
  const header = $('[data-header]');
  const progress = $('[data-progress]');
  const toTop = $('[data-to-top]'), toTopRing = $('[data-to-top-ring]');
  let ticking = false;
  function onScroll() {
    const y = scrollY, max = d.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(y / max) : 0;
    if (header) header.classList.toggle('is-scrolled', y > 30);
    d.documentElement.classList.toggle('at-top', y < 160);
    if (progress) progress.style.transform = `scaleX(${p})`;
    if (toTop) {
      toTop.classList.toggle('is-on', y > 700);
      if (toTopRing) toTopRing.style.strokeDashoffset = String(100 - p * 100);
    }
    scrollWords();
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  if (toTop) toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* ---------- Mega navigation ------------------------------------------ */
  const backdrop = $('[data-mega-backdrop]');
  const navItems = $$('.nav__item.has-mega, .nav__item.has-drop');
  let openItem = null, openTimer = 0, closeTimer = 0, openedAt = 0;
  function openNav(item) {
    if (openItem === item) return;
    if (openItem) closeNav(openItem, true);
    openItem = item; openedAt = Date.now();
    item.classList.add('is-open');
    $('.nav__trigger', item).setAttribute('aria-expanded', 'true');
    if (item.classList.contains('has-mega')) { backdrop && backdrop.classList.add('is-on'); header && header.classList.add('is-open'); }
  }
  function closeNav(item, swapping) {
    if (!item) return;
    item.classList.remove('is-open');
    $('.nav__trigger', item).setAttribute('aria-expanded', 'false');
    if (openItem === item) openItem = null;
    if (!swapping) { backdrop && backdrop.classList.remove('is-on'); header && header.classList.remove('is-open'); }
  }
  navItems.forEach(item => {
    const trigger = $('.nav__trigger', item);
    trigger.addEventListener('click', () => {
      if (item.classList.contains('is-open')) { if (Date.now() - openedAt > 350) closeNav(item); }
      else openNav(item);
    });
    if (fine) {
      item.addEventListener('mouseenter', () => { clearTimeout(closeTimer); clearTimeout(openTimer); openTimer = setTimeout(() => openNav(item), openItem ? 0 : 110); });
      item.addEventListener('mouseleave', () => { clearTimeout(openTimer); closeTimer = setTimeout(() => closeNav(item), 220); });
    }
    item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) closeNav(item); });
  });
  if (backdrop) backdrop.addEventListener('click', () => closeNav(openItem));
  d.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (openItem) { const t = $('.nav__trigger', openItem); closeNav(openItem); t.focus(); }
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

  /* ---------- Text effects --------------------------------------------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>';
  function scramble(el, to, dur = 900) {
    if (reduce) { el.textContent = to; return; }
    const from = el.textContent, len = Math.max(from.length, to.length), t0 = performance.now();
    cancelAnimationFrame(el._scr);
    const frame = now => {
      const p = clamp((now - t0) / dur);
      let out = '';
      for (let i = 0; i < len; i++) {
        const revealAt = i / len * .75;
        if (p >= revealAt + .25) out += to[i] || '';
        else if (p >= revealAt) out += to[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        else out += from[i] || '';
      }
      el.textContent = out;
      if (p < 1) el._scr = requestAnimationFrame(frame); else el.textContent = to;
    };
    el._scr = requestAnimationFrame(frame);
  }
  window.CEREVIK.scramble = scramble;

  function splitWords(el) {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const frag = d.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
            const w = d.createElement('span'); w.className = 'w';
            const inner = d.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
            if (node.classList && node.classList.contains('text-grad')) inner.className = 'text-grad';
            w.appendChild(inner); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
          if (child.classList.contains('text-grad')) child.classList.remove('text-grad');
        }
      });
    };
    walk(el);
  }

  /* ---------- Reveal on scroll ----------------------------------------- */
  $$('[data-stagger]').forEach(group => {
    $$(':scope > [data-reveal], :scope > * > [data-reveal]', group).forEach((el, i) => el.style.setProperty('--d', `${Math.min(i, 10) * 0.08}s`));
  });
  $$('[data-reveal="words"]').forEach(splitWords);
  $$('[data-meter]').forEach(m => m.style.setProperty('--v', m.dataset.meter));

  const onReveal = el => {
    el.classList.add('is-in');
    $$('[data-scramble]', el).concat(el.matches('[data-scramble]') ? [el] : []).forEach(s => {
      if (s._done) return; s._done = true; scramble(s, s.dataset.final || (s.dataset.final = s.textContent), 1000);
    });
    $$('[data-count]', el).forEach(countUp);
    if (el.matches('[data-count]')) countUp(el);
    $$('[data-typer]', el).forEach(typeText);
  };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { onReveal(en.target); io.unobserve(en.target); } });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }) : null;
  const revealTargets = $$('[data-reveal], [data-timeline], .ui-mock, .eyebrow, [data-count]');
  if (io && !reduce) revealTargets.forEach(el => io.observe(el));
  else revealTargets.forEach(onReveal);

  /* Counters */
  function countUp(el) {
    if (el._counted) return; el._counted = true;
    const to = parseFloat(el.dataset.count) || 0, dur = 1600, t0 = performance.now();
    if (reduce) { el.textContent = to; return; }
    const f = now => { const p = clamp((now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(2, -10 * p))); if (p < 1) requestAnimationFrame(f); else el.textContent = to; };
    requestAnimationFrame(f);
  }

  /* Typer */
  function typeText(el) {
    if (el._typed) return; el._typed = true;
    const text = el.dataset.typer; el.textContent = '';
    if (reduce) { el.textContent = text; return; }
    let i = 0; const step = () => { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(step, 22 + Math.random() * 30); };
    setTimeout(step, 400);
  }

  /* Rotating words + status cycle */
  $$('[data-rotate]').forEach(el => {
    const words = el.dataset.rotate.split('|'); let i = 0;
    if (reduce) return;
    setInterval(() => { if (d.hidden) return; i = (i + 1) % words.length; scramble(el, words[i], 800); }, 2800);
  });
  $$('[data-cycle]').forEach(el => {
    const words = el.dataset.cycle.split('|'); let i = 0;
    if (reduce) return;
    setInterval(() => { if (d.hidden) return; i = (i + 1) % words.length; scramble(el, words[i], 700); }, 3600);
  });

  /* Live clock */
  const clocks = $$('[data-clock]');
  if (clocks.length) {
    const off = -new Date().getTimezoneOffset() / 60;
    const tz = `UTC${off >= 0 ? '+' : ''}${off}`;
    const upd = () => { const t = new Date().toTimeString().slice(0, 8); clocks.forEach(c => { c.textContent = `${t} ${tz}`; }); };
    upd(); setInterval(upd, 1000);
  }
  $$('[data-year]').forEach(y => { y.textContent = new Date().getFullYear(); });

  /* Session IDs */
  const rnd = n => { const a = new Uint8Array(n); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; }); return Array.from(a, b => b.toString(16).padStart(2, '0')).join('').toUpperCase(); };
  const sid = `${rnd(2)}-${rnd(2)}`;
  window.CEREVIK.sessionId = sid;
  $$('[data-session-id]').forEach(el => setTimeout(() => scramble(el, sid, 1200), 500));

  /* ---------- Scroll-lit manifesto words ------------------------------- */
  const swEls = $$('[data-scroll-words]');
  swEls.forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => { const s = d.createElement('span'); s.className = 'sw'; s.textContent = w; el.appendChild(s); if (i < words.length - 1) el.appendChild(d.createTextNode(' ')); });
    el._sw = $$('.sw', el);
  });
  function scrollWords() {
    swEls.forEach(el => {
      const r = el.getBoundingClientRect(), vh = innerHeight;
      const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3));
      const lit = Math.round(p * el._sw.length);
      el._sw.forEach((s, i) => s.classList.toggle('is-lit', i < lit));
    });
  }
  scrollWords(); onScroll();

  /* ---------- Spotlight, tilt, magnetic, cursor ------------------------ */
  if (fine && !reduce) {
    d.addEventListener('pointermove', e => {
      const s = e.target.closest && e.target.closest('.spotlight');
      if (s) { const r = s.getBoundingClientRect(); s.style.setProperty('--mx', `${e.clientX - r.left}px`); s.style.setProperty('--my', `${e.clientY - r.top}px`); }
    }, { passive: true });

    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    $$('.btn--magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 10}px, ${((e.clientY - r.top) / r.height - .5) * 10}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    const cursor = $('[data-cursor]');
    if (cursor) {
      let cx = -100, cy = -100, tx = -100, ty = -100, raf = 0;
      const loop = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .2 ? requestAnimationFrame(loop) : 0; };
      d.addEventListener('pointermove', e => {
        tx = e.clientX; ty = e.clientY; cursor.classList.add('is-on');
        cursor.classList.toggle('is-hover', !!(e.target.closest && e.target.closest('a, button, [data-tilt], input[type="range"], label')));
        if (!raf) raf = requestAnimationFrame(loop);
      }, { passive: true });
      d.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    }
  }

  /* ---------- Pipeline (tabs + terminal) ------------------------------- */
  const pl = $('[data-pipeline]');
  if (pl) {
    const data = JSON.parse($('[data-pipeline-script]', pl).textContent);
    const tabs = $$('[role="tab"]', pl), term = $('[data-term]', pl), label = $('[data-pl-label]', pl), prog = $('[data-pl-progress]', pl);
    const STEP = 5200;
    let cur = 0, timer = 0, token = 0, visible = false;
    const lineClass = l => (l.startsWith('$') ? 't-cmd' : l.startsWith('✔') ? 't-ok' : 't-dim');
    function fill(el, ms) { el.style.transition = 'none'; el.style.transform = 'scaleX(0)'; void el.offsetWidth; el.style.transition = `transform ${ms}ms linear`; el.style.transform = 'scaleX(1)'; }
    function show(i, focus) {
      cur = i; const my = ++token; clearTimeout(timer);
      tabs.forEach((t, n) => {
        t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1;
        t.classList.toggle('is-done', n < i);
        const bar = $('.pipeline__bar i', t); bar.style.transition = 'none'; bar.style.transform = n < i ? 'scaleX(1)' : 'scaleX(0)';
      });
      if (focus) tabs[i].focus();
      label.textContent = `STEP ${String(i + 1).padStart(2, '0')} · ${data[i].t.toUpperCase()}`;
      term.textContent = '';
      if (!reduce) { fill($('.pipeline__bar i', tabs[i]), STEP); fill(prog, STEP); }
      const lines = data[i].lines; let li = 0;
      const cursorEl = d.createElement('span'); cursorEl.className = 't-cursor';
      const typeLine = () => {
        if (my !== token) return;
        if (li >= lines.length) { term.appendChild(cursorEl); return; }
        const line = lines[li++], span = d.createElement('span'); span.className = lineClass(line); term.appendChild(span); term.appendChild(cursorEl);
        if (reduce) { span.textContent = line + '\n'; typeLine(); return; }
        let c = 0; const typeChar = () => { if (my !== token) return; span.textContent = line.slice(0, ++c); if (c < line.length) setTimeout(typeChar, line.startsWith('$') ? 26 : 9); else { span.textContent += '\n'; setTimeout(typeLine, 160); } };
        typeChar();
      };
      typeLine();
      if (!reduce) timer = setTimeout(() => { if (visible) show((cur + 1) % data.length); }, STEP);
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', e => {
        const k = e.key; let n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (cur + 1) % tabs.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = (cur - 1 + tabs.length) % tabs.length;
        if (k === 'Home') n = 0; if (k === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); show(n, true); }
      });
    });
    const plIo = new IntersectionObserver(([en]) => {
      const was = visible; visible = en.isIntersecting;
      if (visible && !was) show(cur);
      if (!visible) { clearTimeout(timer); token++; }
    }, { threshold: 0.3 });
    plIo.observe(pl);
  }

  /* ---------- Compare slider ------------------------------------------- */
  $$('[data-compare]').forEach(c => {
    const range = $('[data-compare-range]', c);
    const set = v => c.style.setProperty('--pos', `${v}%`);
    range.addEventListener('input', () => set(range.value));
    set(range.value);
    if (!reduce) {
      const cio = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return; cio.disconnect();
        const t0 = performance.now();
        const f = now => { const p = clamp((now - t0) / 1800); const v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p); set(v); range.value = v; if (p < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      }, { threshold: .5 });
      cio.observe(c);
    }
  });

  /* ---------- Hover preview (service rows) ----------------------------- */
  const hp = $('[data-hover-preview]');
  if (hp && fine) {
    const hpl = $('[data-hover-preview-label]', hp);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    const loop = () => { x += (tx - x) * .18; y += (ty - y) * .18; hp.style.transform = `translate3d(${x + 30}px, ${y - 110}px, 0) scale(${on ? 1 : .85})`; raf = requestAnimationFrame(loop); };
    $$('[data-preview]').forEach(row => {
      row.addEventListener('pointerenter', e => { hpl.textContent = row.dataset.preview; on = true; hp.classList.add('is-on'); x = tx = e.clientX; y = ty = e.clientY; if (!raf) raf = requestAnimationFrame(loop); });
      row.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
      row.addEventListener('pointerleave', () => { on = false; hp.classList.remove('is-on'); setTimeout(() => { if (!on) { cancelAnimationFrame(raf); raf = 0; } }, 400); });
    });
  }

  /* ---------- Drag-to-scroll rails ------------------------------------- */
  $$('[data-hscroll]').forEach(rail => {
    let down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; rail.classList.add('is-dragging'); } rail.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => rail.classList.remove('is-dragging'), 0); });
    rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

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
      if (status) status.textContent = `Showing ${n} ${noun}${n === 1 ? '' : 's'}${f === 'all' ? '' : ' · ' + buttons.find(b => b.dataset.filter === f).firstChild.textContent.trim()}`;
      if (push) history.replaceState(null, '', f === 'all' ? location.pathname + location.search : `#${f}`);
    }
    buttons.forEach(b => b.addEventListener('click', () => apply(b.dataset.filter, true)));
    const fromHash = () => apply(decodeURIComponent(location.hash.slice(1)) || 'all', false);
    addEventListener('hashchange', fromHash);
    fromHash();
  });

  /* ---------- Showreel dialog ------------------------------------------ */
  const reel = $('[data-reel]');
  if (reel && typeof reel.showModal === 'function') {
    let lastFocus = null;
    $$('[data-reel-open]').forEach(b => b.addEventListener('click', () => { lastFocus = d.activeElement; reel.showModal(); const v = $('video', reel); if (v) v.play().catch(() => {}); }));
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
  const T0 = Date.now();

  /* Newsletter (footer) */
  $$('[data-newsletter]').forEach(form => {
    const input = $('input[type="email"]', form), msg = $('.mini-form__msg', form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const email = clean(input.value, 120);
      msg.classList.remove('is-error');
      if ($('.hp', form).value) return;
      if (!EMAIL.test(email)) { msg.textContent = 'Please enter a valid email address.'; msg.classList.add('is-error'); input.focus(); return; }
      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        try {
          const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email, _subject: 'Newsletter signup — CEREVIK', type: 'newsletter' }) });
          if (!r.ok) throw new Error();
          msg.textContent = 'You’re on the list. Welcome to Signals.'; form.reset();
        } catch (err) { msg.textContent = 'Could not subscribe right now. Please try again.'; msg.classList.add('is-error'); }
      } else {
        location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Subscribe me to Signals')}&body=${encodeURIComponent('Please add ' + email + ' to the CEREVIK Signals newsletter.')}`;
        msg.textContent = 'Opening your email app to confirm…';
      }
    });
  });

  /* Quick brief (home) → hands off to the full secure brief */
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
      if (bad.length) { bad.forEach(f => f.parentElement.classList.add('is-invalid')); err.textContent = '✕ Validation failed — check the highlighted fields.'; bad[0].focus(); return; }
      err.textContent = '';
      const f = n => qb.elements.namedItem(n).value;
      const data = { name: clean(f('name'), 80), email: clean(f('email'), 120), service: f('service') };
      store.set('cerevik-brief', JSON.stringify(data), sessionStorage);
      location.href = `${ROOT}contact.html?interest=${encodeURIComponent(data.service)}`;
    });
  }
})();
