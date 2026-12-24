/* One clock for everything that moves with the page.
   Wheel input drives a critically damped spring, so a notch of the wheel
   glides instead of jumping. Touch, keyboard and scrollbar stay native.
   Anything that follows the scroll subscribes here and is drawn in the same
   frame as the scroll position, which keeps canvases and text in step.

     CEREVIK.scroll.on(fn)          call fn({y, velocity}) whenever the page moves
     CEREVIK.scroll.to(top, opts)   glide to a position; opts.ms, opts.ease
*/
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {};
  const html = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const subs = new Set();
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const limit = () => Math.max(0, html.scrollHeight - innerHeight);

  let y = scrollY, seen = NaN, velocity = 0;      // what subscribers were last told
  let pos = scrollY, speed = 0, target = scrollY; // the spring
  let gliding = false, stiff = 13, tween = null;
  let raf = 0, last = 0, turned = 0, placed = scrollY;

  function tell() {
    const now = scrollY;
    if (now === seen) return;
    velocity = Number.isNaN(seen) ? 0 : now - seen;
    seen = y = now;
    subs.forEach(fn => fn({ y, velocity }));
  }
  function place(top) { scrollTo({ top, behavior: 'instant' }); placed = scrollY; }

  function frame(stamp) {
    raf = 0;
    const dt = Math.min(.05, Math.max(.001, (stamp - last) / 1000)); last = stamp;
    // Someone else moved the page (a script, a key, the find bar): let go.
    if ((gliding || tween) && Math.abs(scrollY - placed) > 3) stop();
    if (tween) {
      const t = clamp((stamp - tween.start) / tween.ms, 0, 1);
      place(tween.from + (Math.min(tween.to, limit()) - tween.from) * tween.ease(t));
      if (t === 1) { const done = tween.done; tween = null; if (done) done(); }
    } else if (gliding) {
      // Closed form of a critically damped spring: no overshoot at any frame rate.
      target = clamp(target, 0, limit());
      const x = pos - target, k = Math.exp(-stiff * dt), c = (speed + stiff * x) * dt;
      pos = target + (x + c) * k;
      speed = (speed - stiff * c) * k;
      if (Math.abs(pos - target) < .35 && Math.abs(speed) < 12) { pos = target; speed = 0; gliding = false; }
      place(pos);
    }
    tell();
    if (gliding || tween) wake();
  }
  function wake() {
    if (raf) return;
    if (!gliding && !tween) last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { gliding = false; tween = null; speed = 0; pos = target = scrollY; }

  // A scroll container under the pointer keeps the wheel until it reaches its end.
  function nested(event) {
    for (let el = event.target; el && el !== document.body && el !== html; el = el.parentElement) {
      if (el.nodeType !== 1) continue;
      if (el.hasAttribute('data-native-scroll') || el.tagName === 'DIALOG' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
      if (el.scrollHeight - el.clientHeight < 2) continue;
      const flow = getComputedStyle(el).overflowY;
      if (flow !== 'auto' && flow !== 'scroll') continue;
      if (event.deltaY > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  }
  const locked = () => document.body.classList.contains('is-locked') || html.classList.contains('screening-open') || !!document.querySelector('dialog[open]');

  addEventListener('wheel', event => {
    if (still.matches || event.defaultPrevented || !event.cancelable) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (locked() || nested(event)) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? innerHeight * .9 : 1;
    const delta = event.deltaY * unit;
    // Trackpads already send a smooth stream. Follow them closely, and let a
    // notched wheel glide a little longer.
    const wheel = Math.abs(event.wheelDeltaY || 0), pause = event.timeStamp - turned; turned = event.timeStamp;
    const notched = event.deltaMode !== 0 || (wheel >= 120 && wheel % 120 === 0) || (Math.abs(delta) >= 80 && pause > 30);
    stiff = notched ? 11 : 30;
    tween = null;
    if (!gliding) { pos = target = placed = scrollY; speed = 0; gliding = true; }
    target = clamp(target + delta, 0, limit());
    if (!raf) { last = performance.now() - 8; raf = requestAnimationFrame(frame); }
  }, { passive: false });

  addEventListener('scroll', () => { if (!raf) wake(); }, { passive: true });
  addEventListener('touchstart', stop, { passive: true });
  addEventListener('pointerdown', event => { if (event.clientX >= html.clientWidth) stop(); }, { passive: true });
  addEventListener('keydown', event => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Tab'].includes(event.key)) stop();
  });
  addEventListener('resize', () => { if (gliding) target = clamp(target, 0, limit()); seen = NaN; wake(); });
  addEventListener('pageshow', () => { stop(); seen = NaN; wake(); });

  const smoothstep = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  C.scroll = {
    on(fn) { subs.add(fn); return () => subs.delete(fn); },
    get y() { return y; },
    get velocity() { return velocity; },
    get moving() { return gliding || !!tween; },
    refresh() { seen = NaN; wake(); },
    stop,
    to(top, { ms, ease = smoothstep, done } = {}) {
      top = clamp(top, 0, limit());
      if (still.matches || ms === 0) { stop(); place(top); tell(); if (done) done(); return; }
      gliding = false; speed = 0;
      const span = Math.abs(top - scrollY);
      if (span < 2) { if (done) done(); return; }
      placed = scrollY;
      tween = { from: scrollY, to: top, start: performance.now(), ms: ms || clamp(380 + span * .22, 450, 1500), ease, done };
      wake();
    }
  };

  // Links within the page glide to their section, with the fixed header cleared.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href*="#"]');
    if (!link || link.target === '_blank') return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || url.hash.length < 2) return;
    let goal; try { goal = document.getElementById(decodeURIComponent(url.hash.slice(1))); } catch { return; }
    if (!goal || still.matches) return;
    event.preventDefault();
    const gap = parseFloat(getComputedStyle(goal).scrollMarginTop) || parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    if (location.hash !== url.hash) { history.pushState(null, '', url.hash); dispatchEvent(new HashChangeEvent('hashchange')); }
    C.scroll.to(goal.getBoundingClientRect().top + scrollY - gap, {
      done() { if (!goal.matches('a,button,input,select,textarea,[tabindex]')) goal.setAttribute('tabindex', '-1'); goal.focus({ preventScroll: true }); }
    });
  });
})();

/* The page first, the moving scenery after it. A scene draws its picture at once and starts to move with the first sign of a
   visitor (a move, touch, scroll or key), or by itself a little after the page has loaded.
     CEREVIK.awake(fn)   call fn() as soon as somebody is there, at once if somebody already is */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {}, SIGNS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown', 'focusin'], ALONE = 9000;
  let awake = false, first = null; const waiting = [];
  function wake() { if (awake) return; awake = true; SIGNS.forEach(type => removeEventListener(type, sign, true)); waiting.splice(0).forEach(fn => fn()); }
  /** A browser reports a resting mouse once when the page opens. Only a second place counts as a move. */
  function sign(e) { if (e.type === 'pointermove') { if (!first) { first = [e.clientX, e.clientY]; return; } if (first[0] === e.clientX && first[1] === e.clientY) return; } wake(); }
  C.awake = fn => { if (awake) fn(); else waiting.push(fn); };
  if (scrollY > 4 || location.hash) { wake(); return; }
  SIGNS.forEach(type => addEventListener(type, sign, { capture: true, passive: true }));
  const alone = () => setTimeout(wake, ALONE); if (document.readyState === 'complete') alone(); else addEventListener('load', alone, { once: true });
})();
