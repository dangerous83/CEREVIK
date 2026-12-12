/* Runs before first paint: applies the saved theme so there is no flash. */
(function () {
  var d = document.documentElement;
  d.classList.add('js', 'at-top');
  try {
    var t = localStorage.getItem('cerevik-theme');
    d.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  } catch (e) {
    d.setAttribute('data-theme', 'light');
  }
})();
