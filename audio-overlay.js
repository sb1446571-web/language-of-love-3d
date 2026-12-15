// Soundtrack for "The language of love".
// Auto-starts at 02:20.1 — the "love you, love you" line — together with the
// 30-second growth timeline, then loops that same cinematic segment.
// The bottom-left switch only turns the sound off / on.
(function () {
  var SRC = 'assets/audio/angel.mp3';
  var START = 140.1;   // 02:20.1
  var SEGMENT = 30;    // matches the upstream growth timeline
  var END = START + SEGMENT;

  var audio = new Audio(SRC);
  audio.preload = 'auto';
  audio.volume = 0.9;

  var on = true;
  var needsGesture = false;

  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:8px;align-items:center;padding:6px 11px;border-radius:999px;background:rgba(8,2,12,.58);border:1px solid rgba(255,140,190,.45);color:#ffe6f0;font:12px system-ui,sans-serif;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);user-select:none;touch-action:none';

  var sw = document.createElement('button');
  sw.type = 'button';
  sw.style.cssText = 'background:transparent;border:1px solid rgba(255,140,190,.55);color:#ffe6f0;border-radius:999px;padding:5px 11px;cursor:pointer;font:12px system-ui,sans-serif;min-width:88px;user-select:none';

  var vol = document.createElement('input');
  vol.type = 'range';
  vol.min = '0';
  vol.max = '1';
  vol.step = '0.01';
  vol.value = '0.9';
  vol.style.cssText = 'width:78px;accent-color:#ff8ac2;touch-action:none';

  function render() {
    sw.textContent = on ? '🔊 Music ON' : '🔇 Music OFF';
    sw.setAttribute('aria-pressed', on ? 'true' : 'false');
    sw.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
  }

  function seekStart() {
    try { audio.currentTime = START; } catch (err) { /* metadata not ready */ }
  }

  function startSound() {
    seekStart();
    audio.muted = false;
    on = true;
    var p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.then(function () { needsGesture = false; render(); }).catch(function () {
        // Autoplay with sound is blocked: keep playing silently, then restore
        // sound on the first real tap — from the same requested line.
        needsGesture = true;
        audio.muted = true;
        var p2 = audio.play();
        if (p2 && typeof p2.catch === 'function') p2.catch(function () {});
        render();
      });
    } else {
      needsGesture = false;
      render();
    }
  }

  function stopSound() {
    audio.pause();
    on = false;
    needsGesture = false;
    render();
  }

  function stop(e) { e.stopPropagation(); }
  [sw, vol].forEach(function (el) { el.addEventListener('pointerdown', stop); });

  sw.addEventListener('click', function (e) {
    stop(e);
    if (on) stopSound(); else startSound();
  });

  vol.addEventListener('input', function (e) {
    audio.volume = parseFloat(e.target.value);
  });

  // Keep the soundtrack inside the same 30-second cinematic segment.
  audio.addEventListener('timeupdate', function () {
    if (!on || !isFinite(audio.currentTime)) return;
    if (audio.currentTime >= END) {
      seekStart();
      if (!audio.muted) {
        var p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    }
  });

  audio.addEventListener('ended', function () { if (on) startSound(); });

  // First gesture anywhere unmutes the silently-running stream.
  window.addEventListener('pointerdown', async function (e) {
    if (bar.contains(e.target)) return;
    if (!needsGesture) return;
    needsGesture = false;
    seekStart();
    audio.muted = false;
    try { await audio.play(); } catch (err) { /* still blocked */ }
    render();
  }, { passive: true });

  bar.appendChild(sw);
  bar.appendChild(vol);
  document.body.appendChild(bar);
  render();

  if (audio.readyState >= 1) startSound();
  else audio.addEventListener('loadedmetadata', startSound, { once: true });

  // Small public hook, harmless for the flower.
  window.angelAudio = audio;
})();
