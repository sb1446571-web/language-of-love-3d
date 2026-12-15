(function () {
  var replay = document.getElementById('btn-replay');
  var quality = document.getElementById('btn-quality');
  var full = document.getElementById('btn-full');
  var nameBtn = document.getElementById('btn-name');
  var credit = document.getElementById('credit');
  var reset = document.getElementById('btn-reset');

  function stop(e){ e.stopPropagation(); }
  ['pointerdown','touchstart','mousedown','click'].forEach(function(ev){
    document.querySelectorAll('#panel button, #panel input, #panel .grp').forEach(function(b){ b.addEventListener(ev, stop, {passive:false}); });
  });

  if (replay) replay.addEventListener('click', function (e) {
    stop(e);
    try { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', code:'KeyR' })); } catch (err) {}
    try { var ev = new KeyboardEvent('keyup', { key: 'r', code:'KeyR' }); window.dispatchEvent(ev); } catch(e2){}
    // also reset camera by triggering a small resize event (harmless)
  });

  function getQ(){
    var q=new URLSearchParams(location.search).get('q');
    return q==='low'?'low':(q==='high'?'high':'auto');
  }
  if (quality) {
    var q=getQ();
    quality.textContent = 'Quality: ' + (q==='low'?'Low':q==='high'?'High':'Auto');
    quality.addEventListener('click', function(e){
      stop(e);
      var cur=getQ();
      var next = cur==='auto' ? 'low' : (cur==='low' ? 'high' : 'auto');
      var u=new URL(location.href);
      u.searchParams.set('q', next);
      u.searchParams.set('v','15');
      location.href=u.toString();
    });
  }

  async function toggleFull(e){
    stop(e);
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        var el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch(err) {}
  }
  if (full) full.addEventListener('click', toggleFull);
  document.addEventListener('fullscreenchange', function(){
    if(full) full.textContent = document.fullscreenElement ? '✕ Full' : '⛶ Full';
  });

  if (nameBtn && credit) nameBtn.addEventListener('click', function(e){
    stop(e);
    credit.classList.toggle('hide');
    nameBtn.textContent = credit.classList.contains('hide') ? 'Show Name' : 'Name';
  });

  // Reset view: reload page without changing quality/music state much (simple reliable)
  if (reset) reset.addEventListener('click', function(e){
    stop(e);
    var u=new URL(location.href);
    ['lang','seek','view','pause','reset'].forEach(function (key) { u.searchParams.delete(key); });
    u.searchParams.set('v','15');
    u.searchParams.set('reset','1');
    location.href = u.toString();
  });

})();

// Double-tap / double-click to zoom in and back out (helps read letters).
(function(){
  var lastTap = 0;
  var zoomed = false;
  function isUI(t){ return t && t.closest && t.closest('#panel,#boot,#phrase-explorer,#phrase-dashboard,#all-projects'); }
  function fireZoom(clientX, clientY, dir){
    var canvas = document.querySelector('#root canvas') || document.querySelector('canvas');
    if (!canvas) return;
    var delta = dir * -240;
    try {
      canvas.dispatchEvent(new WheelEvent('wheel', {deltaY: delta, clientX:clientX, clientY:clientY, bubbles:true, cancelable:true}));
      setTimeout(function(){ canvas.dispatchEvent(new WheelEvent('wheel', {deltaY: delta, clientX:clientX, clientY:clientY, bubbles:true, cancelable:true})); }, 40);
    } catch(err) {}
  }
  window.addEventListener('touchend', function(e){
    if (isUI(e.target)) return;
    var now = Date.now();
    var t = (e.changedTouches && e.changedTouches[0]) || {};
    if (now - lastTap < 320) { zoomed = !zoomed; fireZoom(t.clientX||innerWidth/2, t.clientY||innerHeight/2, zoomed ? 1 : -1); lastTap = 0; }
    else { lastTap = now; }
  }, {passive:true});
  window.addEventListener('dblclick', function(e){
    if (isUI(e.target)) return;
    zoomed = !zoomed; fireZoom(e.clientX, e.clientY, zoomed ? 1 : -1);
  });
})();
