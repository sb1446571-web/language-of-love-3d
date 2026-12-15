// Soundtrack controller for "The language of love".
// Goal: start at 02:20.1 ("love you, love you") automatically with the 30s bloom.
// Browser rule: unmuted autoplay may be blocked on mobile; in that case we keep
// the switch ON and unlock sound on the first tap/gesture (then jump to 02:20.1).
(function () {
  var SRC = 'assets/audio/angel.mp3';
  var START = 140.1; // 02:20.1
  var SEGMENT = 30;  // match upstream 30s growth timeline
  var END = START + SEGMENT;

  var audio = new Audio(SRC);
  audio.preload = 'auto';
  audio.loop = false;
  audio.volume = 0.9;

  var wantedOn = true;      // user's desired state (default ON)
  var actuallyPlaying = false;
  var pendingUnlock = false;

  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:8px;align-items:center;padding:6px 11px;border-radius:999px;background:rgba(8,2,12,.58);border:1px solid rgba(255,140,190,.45);color:#ffe6f0;font:12px system-ui,sans-serif;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);user-select:none;touch-action:none';

  var sw = document.createElement('button');
  sw.type = 'button';
  sw.style.cssText = 'background:transparent;border:1px solid rgba(255,140,190,.55);color:#ffe6f0;border-radius:999px;padding:5px 11px;cursor:pointer;font:12px system-ui,sans-serif;min-width:96px;user-select:none';

  var hint = document.createElement('span');
  hint.style.cssText = 'font-size:11px;opacity:.8;display:none;white-space:nowrap';
  hint.textContent = 'tap for sound';

  var vol = document.createElement('input');
  vol.type = 'range'; vol.min = '0'; vol.max = '1'; vol.step = '0.01'; vol.value = '0.9';
  vol.style.cssText = 'width:74px;accent-color:#ff8ac2;touch-action:none';

  function render() {
    sw.textContent = wantedOn ? '🔊 Music ON' : '🔇 Music OFF';
    sw.setAttribute('aria-pressed', wantedOn ? 'true' : 'false');
    hint.style.display = (wantedOn && pendingUnlock) ? 'inline' : 'none';
  }

  function seekStart() {
    try {
      if (audio.readyState >= 1) {
        var t = audio.currentTime;
        // if already inside the segment and playing, don't jump unnecessarily
        if (!(actuallyPlaying && t >= START && t < END - 0.2)) audio.currentTime = START;
      } else {
        audio.currentTime = START;
      }
    } catch (err) { /* will retry on loadedmetadata */ }
  }

  function forceSeekStart() {
    try { audio.currentTime = START; } catch (err) { /* ignore */ }
  }

  async function playFromStart() {
    if (!wantedOn) return;
    try {
      if (!(audio.currentTime >= START && audio.currentTime < END - 0.2)) forceSeekStart();
      audio.muted = false;
      await audio.play();
      actuallyPlaying = true;
      pendingUnlock = false;
      render();
    } catch (err) {
      // Blocked by autoplay policy: wait for a real user gesture.
      actuallyPlaying = false;
      pendingUnlock = true;
      try { audio.pause(); } catch (e) {}
      render();
    }
  }

  async function unlockAndPlay() {
    if (!wantedOn || !pendingUnlock) return;
    pendingUnlock = false;
    try {
      forceSeekStart();
      audio.muted = false;
      await audio.play();
      actuallyPlaying = true;
    } catch (err) {
      actuallyPlaying = false;
      pendingUnlock = true;
    }
    render();
  }

  function stopSound() {
    wantedOn = false;
    pendingUnlock = false;
    actuallyPlaying = false;
    try { audio.pause(); } catch (e) {}
    render();
  }

  function startSoundByUser() {
    wantedOn = true;
    pendingUnlock = false;
    forceSeekStart();
    audio.muted = false;
    var p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(function () { actuallyPlaying = true; pendingUnlock = false; render(); })
       .catch(function () { actuallyPlaying = false; pendingUnlock = true; render(); });
    } else {
      actuallyPlaying = true;
      render();
    }
  }

  function stop(e) { e.stopPropagation(); }
  [sw, vol, hint].forEach(function (el) {
    el.addEventListener('pointerdown', stop);
    el.addEventListener('touchstart', stop, { passive: true });
  });

  sw.addEventListener('click', function (e) {
    stop(e);
    if (wantedOn) stopSound(); else startSoundByUser();
  });

  vol.addEventListener('input', function (e) {
    audio.volume = parseFloat(e.target.value);
  });

  // Loop only the cinematic segment (starts at love-you line).
  audio.addEventListener('timeupdate', function () {
    if (!wantedOn || !isFinite(audio.currentTime)) return;
    if (audio.currentTime >= END) {
      forceSeekStart();
      if (actuallyPlaying) {
        var p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    }
  });
  audio.addEventListener('ended', function () { if (wantedOn) { forceSeekStart(); playFromStart(); } });
  audio.addEventListener('pause', function () { if (wantedOn && !pendingUnlock) { /* external pause */ } });

  // Any real user gesture unlocks blocked autoplay (once).
  function onFirstGesture(e) {
    if (bar.contains(e.target)) return;
    if (wantedOn && pendingUnlock) unlockAndPlay();
  }
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('touchstart', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, true);

  bar.appendChild(sw);
  bar.appendChild(hint);
  bar.appendChild(vol);
  document.body.appendChild(bar);
  render();

  // Try to auto-start as soon as metadata is known.
  function boot() {
    if (!wantedOn) return;
    // If metadata already loaded, seek now; else wait.
    if (audio.readyState >= 1) {
      forceSeekStart();
      playFromStart();
    } else {
      audio.addEventListener('loadedmetadata', function () {
        forceSeekStart();
        playFromStart();
      }, { once: true });
      // fallback: also try
      forceSeekStart();
      playFromStart();
    }
  }

  // attempt immediately and also on DOM ready
  boot();
  document.addEventListener('DOMContentLoaded', function () { if (wantedOn && !actuallyPlaying && !pendingUnlock) boot(); }, { once: true });

  window.angelAudio = audio;
})();
