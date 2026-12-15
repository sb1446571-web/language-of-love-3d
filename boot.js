(function () {
  var boot = document.getElementById('boot');
  var bar = document.getElementById('loadingbar');
  var help = document.getElementById('help');
  var pct = 8;
  function setBar(p) { if (bar) { bar.style.width = Math.max(0, Math.min(100, p)) + '%'; } }
  setBar(pct);
  var prog = setInterval(function () { pct += (92 - pct) * 0.08; setBar(pct); }, 200);

  var gl = false;
  try {
    var c = document.createElement('canvas');
    gl = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (err) { gl = false; }

  if (!gl) {
    clearInterval(prog); setBar(100);
    if (boot) { boot.className = 'error'; boot.innerHTML = 'WebGL is not supported<span style="display:block;height:8px"></span><small>Open it in Chrome / Safari / Firefox.</small>'; }
    return;
  }

  var t0 = Date.now();
  var timer = setInterval(function () {
    var canvas = document.querySelector('#root canvas') || document.querySelector('canvas');
    if (canvas) {
      clearInterval(timer); clearInterval(prog); setBar(100);
      requestAnimationFrame(function () {
        if (boot) boot.classList.add('done');
        if (bar) bar.classList.add('done');
        if (help) { help.classList.add('show'); setTimeout(function(){ if(help) help.classList.remove('show'); }, 7000); }
        setTimeout(function () { if (boot && boot.parentNode) boot.parentNode.removeChild(boot); }, 900);
      });
    } else if (Date.now() - t0 > 20000) {
      clearInterval(timer); clearInterval(prog); setBar(100);
      if (boot) { boot.className = 'error'; boot.innerHTML = 'This is taking too long to load<span style="display:block;height:8px"></span><small>Open <a href="?q=low&v=13" style="color:#ff8ac2">Low mode</a> or the <a href="flower.html" style="color:#ff8ac2">pure version</a>.</small>'; }
    }
  }, 120);
})();
