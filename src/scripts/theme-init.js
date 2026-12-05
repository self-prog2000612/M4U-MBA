// Runs before first paint (blocking, external file) so a saved theme never flashes.
// Plain JavaScript on purpose: this file is served exactly as written.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    var saved = JSON.parse(localStorage.getItem('m4u-theme'));
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  } catch (e) {
    // Storage blocked or corrupt: follow the system setting.
  }
})();
