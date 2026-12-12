/* Runs before first paint: applies the saved theme so there is no flash, and
   skips the boot sequence after it has played once in this browser session. */
(function () {
  var d = document.documentElement;
  d.classList.add('js', 'at-top');
  try {
    var t = localStorage.getItem('cerevik-theme');
    d.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    if (sessionStorage.getItem('cerevik-boot') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      d.classList.add('seen-boot');
    }
  } catch (e) {
    d.setAttribute('data-theme', 'light');
    d.classList.add('seen-boot');
  }
})();
