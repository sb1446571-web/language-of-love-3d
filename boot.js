// Tiny boot indicator: never leaves a blank screen while the 23k-sentence
// atlas is being built, and explains the only real blocker (WebGL).
(function () {
  var boot = document.getElementById('boot');
  if (!boot) return;

  var gl = false;
  try {
    var c = document.createElement('canvas');
    gl = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (err) { gl = false; }

  if (!gl) {
    boot.className = 'error';
    boot.innerHTML = 'WebGL/chrome supports na kore<span style="display:block;height:8px"></span><small>Shopno browser-e khulun (Chrome / Safari / Firefox) ba device-ti update korun.</small>';
    return;
  }

  var t0 = Date.now();
  var timer = setInterval(function () {
    var canvas = document.querySelector('#root canvas') || document.querySelector('canvas');
    if (canvas) {
      clearInterval(timer);
      requestAnimationFrame(function () {
        boot.classList.add('done');
        setTimeout(function () { if (boot.parentNode) boot.parentNode.removeChild(boot); }, 800);
      });
    } else if (Date.now() - t0 > 15000) {
      clearInterval(timer);
      boot.className = 'error';
      boot.innerHTML = 'Loading onek slower<span style="display:block;height:8px"></span><small><a href="flower.html" style="color:#ff8ac2">Pure version-ti try korun</a> — kono audio control chara.</small>';
    }
  }, 120);
})();
