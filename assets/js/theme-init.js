/* Runs before first paint: applies the saved theme so there is no flash. */
(function () {
  var d = document.documentElement;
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
