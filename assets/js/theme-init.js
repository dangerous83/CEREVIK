/* Runs before first paint: applies the saved theme so there is no flash. */
(function () {
  var d = document.documentElement, at = location;
  // The copy that GitHub makes of every website belongs to the real address.
  if (/\.github\.io$/.test(at.hostname)) { at.replace('https://www.cerevik.com' + at.pathname.replace(/^\/CEREVIK/i, '') + at.search + at.hash); return; }
  d.classList.add('js', 'at-top');
  try {
    var t = localStorage.getItem('cerevik-theme');
    if (t === 'light') {
      d.setAttribute('data-theme', 'light');
      document.querySelector('meta[name=theme-color]').content = '#F5F7F4';
    }
  } catch (e) {
    // Storage may be unavailable. Keep the dark default from the HTML.
  }
})();

/* If the graphics card gives up while a scene is drawing, the canvas would stay blank.
   The page then starts again with its picture version, and keeps using it for this visit. */
(function () {
  var KEY = 'cerevik-plain', proto = window.HTMLCanvasElement && HTMLCanvasElement.prototype, plain = false;
  if (!proto) return;
  try { plain = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* Without storage the scenes simply try again. */ }
  if (plain) {
    var get = proto.getContext;
    proto.getContext = function (type, options) { return /^(experimental-)?webgl/.test(type) ? null : get.call(this, type, options); };
    return;
  }
  document.addEventListener('webglcontextlost', function (e) {
    e.target.style.visibility = 'hidden';
    try { sessionStorage.setItem(KEY, '1'); } catch (err) { return; }
    var typed = function () { return [].some.call(document.querySelectorAll('textarea, input[type=text], input[type=email], input[type=tel], input:not([type])'), function (f) { return f.value !== f.defaultValue; }); };
    var again = function () { if (!document.hidden && !typed()) location.reload(); };
    again(); document.addEventListener('visibilitychange', again);
  }, true);
})();
