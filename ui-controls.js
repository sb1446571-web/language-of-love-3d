// UI controls: replay, quality, fullscreen, name toggle, double-tap zoom/reset.
(function () {
  var replay = document.getElementById('btn-replay');
  var quality = document.getElementById('btn-quality');
  var full = document.getElementById('btn-full');
  var nameBtn = document.getElementById('btn-name');
  var credit = document.getElementById('credit');

  function stop(e){ e.stopPropagation(); }
  ['pointerdown','touchstart','click'].forEach(function(ev){
    [replay,quality,full,nameBtn].forEach(function(b){ if(b) b.addEventListener(ev, stop, {passive:false}); });
  });

  if (replay) replay.addEventListener('click', function (e) {
    stop(e);
    try { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' })); } catch (err) {}
    // also try R key event via simple dispatch
    try { var ev = new Event('keydown'); ev.key='r'; window.dispatchEvent(ev); } catch(e2){}
  });

  function getQ(){
    var q=new URLSearchParams(location.search).get('q');
    return q==='low'?'low':(q==='high'?'high':'auto');
  }
  function setQ(q){
    var u=new URL(location.href);
    u.searchParams.set('q', q);
    u.searchParams.set('v','12');
    location.href=u.toString();
  }
  if (quality) {
    var q=getQ();
    quality.textContent = 'Quality: ' + (q==='low'?'Low':q==='high'?'High':'Auto');
    quality.addEventListener('click', function(e){
      stop(e);
      var cur=getQ();
      var next = cur==='auto' ? 'low' : (cur==='low' ? 'high' : 'auto');
      setQ(next);
    });
  }

  if (full) full.addEventListener('click', async function(e){
    stop(e);
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        var el = document.documentElement;
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        full.textContent = '✕ Full';
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        full.textContent = '⛶ Full';
      }
    } catch(err) { console.warn(err); }
  });
  document.addEventListener('fullscreenchange', function(){
    if(full) full.textContent = document.fullscreenElement ? '✕ Full' : '⛶ Full';
  });

  if (nameBtn && credit) nameBtn.addEventListener('click', function(e){
    stop(e);
    credit.classList.toggle('hide');
    nameBtn.textContent = credit.classList.contains('hide') ? 'Show Name' : 'Name';
  });

  // Double-tap / double-click zoom helper: toggle close zoom by dispatching wheel-like hint.
  // We implement a gentle camera nudge by simulating double click focus: use a custom event
  // that our patched code doesn't need; instead just zoom by adjusting canvas scroll via wheel event.
  var lastTap = 0;
  function handleDoubleTap(x,y){
    var canvas = document.querySelector('#root canvas') || document.querySelector('canvas');
    if (!canvas) return;
    // dispatch two wheel events to zoom in/out toggle
    var zoomIn = !canvas.__zoomedIn;
    canvas.__zoomedIn = zoomIn;
    var delta = zoomIn ? -220 : 220;
    try {
      var ev = new WheelEvent('wheel', {deltaY: delta, clientX:x, clientY:y, bubbles:true, cancelable:true});
      canvas.dispatchEvent(ev);
      setTimeout(function(){
        var ev2 = new WheelEvent('wheel', {deltaY: delta, clientX:x, clientY:y, bubbles:true, cancelable:true});
        canvas.dispatchEvent(ev2);
      }, 30);
    } catch(err) {}
  }
  window.addEventListener('touchend', function(e){
    if (e.target && (e.target.closest && e.target.closest('#ui,#boot,.uibtn'))) return;
    var now = Date.now();
    var t = (e.changedTouches && e.changedTouches[0]) || {};
    if (now - lastTap < 320) {
      handleDoubleTap(t.clientX||window.innerWidth/2, t.clientY||window.innerHeight/2);
      lastTap = 0;
    } else {
      lastTap = now;
    }
  }, {passive:true});
  window.addEventListener('dblclick', function(e){
    if (e.target && (e.target.closest && e.target.closest('#ui,#boot,.uibtn'))) return;
    handleDoubleTap(e.clientX, e.clientY);
  });

})();
