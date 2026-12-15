// Soundtrack controller for "The language of love".
// Starts at 02:20.1 ("love you, love you") with the 30s bloom segment.
// Autoplay-with-sound is often blocked (especially in Instagram/WhatsApp webviews);
// we try automatically, and if blocked we unlock on the first tap/gesture.
// Pauses when the page/app goes to background (fixes "music keeps playing after leaving").
(function () {
  var SRC = 'assets/audio/angel.mp3';
  var START = 140.1; // 02:20.1
  var SEGMENT = 30;
  var END = START + SEGMENT;

  var audio = new Audio(SRC);
  audio.preload = 'auto';
  audio.loop = false;
  audio.volume = 0.9;
  audio.playsInline = true;

  var wantedOn = true;
  var actuallyPlaying = false;
  var pendingUnlock = false;
  var wasPlayingBeforeHide = false;

  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:8px;align-items:center;padding:6px 11px;border-radius:999px;background:rgba(8,2,12,.58);border:1px solid rgba(255,140,190,.45);color:#ffe6f0;font:12px system-ui,sans-serif;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);user-select:none;touch-action:none';

  var sw = document.createElement('button');
  sw.type = 'button';
  sw.style.cssText = 'background:transparent;border:1px solid rgba(255,140,190,.55);color:#ffe6f0;border-radius:999px;padding:5px 11px;cursor:pointer;font:12px system-ui,sans-serif;min-width:96px;user-select:none';

  var hint = document.createElement('span');
  hint.style.cssText = 'font-size:11px;opacity:.9;display:none;white-space:nowrap;color:#ffd3e6';
  hint.textContent = 'tap for sound';

  var vol = document.createElement('input');
  vol.type = 'range'; vol.min = '0'; vol.max = '1'; vol.step = '0.01'; vol.value = '0.9';
  vol.style.cssText = 'width:74px;accent-color:#ff8ac2;touch-action:none';

  function render() {
    sw.textContent = wantedOn ? '🔊 Music ON' : '🔇 Music OFF';
    sw.setAttribute('aria-pressed', wantedOn ? 'true' : 'false');
    hint.style.display = (wantedOn && pendingUnlock) ? 'inline' : 'none';
  }

  function inSegment() {
    return isFinite(audio.currentTime) && audio.currentTime >= START && audio.currentTime < END - 0.2;
  }

  function forceSeekStart() {
    try { audio.currentTime = START; } catch (err) {}
  }
  function ensureStart() {
    try {
      if (!inSegment()) audio.currentTime = START;
    } catch (err) {}
  }

  async function playFromStart(force) {
    if (!wantedOn) return;
    try {
      if (force || !inSegment()) forceSeekStart();
      else ensureStart();
      audio.muted = false;
      await audio.play();
      actuallyPlaying = true;
      pendingUnlock = false;
      render();
    } catch (err) {
      actuallyPlaying = false;
      pendingUnlock = true; // wait for real gesture
      render();
    }
  }

  async function unlockAndPlay() {
    if (!wantedOn) return;
    try {
      forceSeekStart();
      audio.muted = false;
      await audio.play();
      actuallyPlaying = true;
      pendingUnlock = false;
    } catch (err) {
      actuallyPlaying = false;
      pendingUnlock = true;
    }
    render();
  }

  function pauseForBackground() {
    wasPlayingBeforeHide = wantedOn && (!audio.paused || pendingUnlock);
    if (!audio.paused) {
      try { audio.pause(); } catch (e) {}
    }
    actuallyPlaying = false;
  }

  async function resumeFromBackground() {
    if (!wantedOn) return;
    // resume from same position if still in segment, else restart at love-you line
    try {
      if (!inSegment()) forceSeekStart();
      audio.muted = false;
      await audio.play();
      actuallyPlaying = true;
      pendingUnlock = false;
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
    wasPlayingBeforeHide = false;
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
      actuallyPlaying = true; render();
    }
  }

  function stop(e) { e.stopPropagation(); }
  [sw, vol, hint, bar].forEach(function (el) {
    el.addEventListener('pointerdown', stop);
    el.addEventListener('touchstart', stop, { passive: true });
  });

  sw.addEventListener('click', function (e) {
    stop(e);
    if (wantedOn) stopSound(); else startSoundByUser();
  });
  vol.addEventListener('input', function (e) { audio.volume = parseFloat(e.target.value); });

  audio.addEventListener('timeupdate', function () {
    if (!wantedOn || !isFinite(audio.currentTime)) return;
    if (audio.currentTime >= END) {
      forceSeekStart();
      if (actuallyPlaying && !document.hidden) {
        var p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    }
  });
  audio.addEventListener('ended', function () { if (wantedOn) playFromStart(true); });
  audio.addEventListener('play', function () { actuallyPlaying = true; render(); });
  audio.addEventListener('pause', function () { actuallyPlaying = false; });

  // Unlock on first real gesture anywhere.
  function onFirstGesture(e) {
    if (bar.contains(e.target)) return;
    if (wantedOn && pendingUnlock) unlockAndPlay();
  }
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('touchend', onFirstGesture, { passive: true });
  window.addEventListener('click', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, true);

  // Pause when leaving app/screen; resume when back.
  function handleVisibility() {
    if (document.hidden) {
      pauseForBackground();
    } else {
      if (wantedOn && (wasPlayingBeforeHide || pendingUnlock)) {
        // try resume; if blocked, keep pendingUnlock so next tap works
        if (pendingUnlock) { render(); return; }
        resumeFromBackground();
      }
    }
  }
  document.addEventListener('visibilitychange', handleVisibility);
  window.addEventListener('pagehide', pauseForBackground);
  window.addEventListener('blur', function () {
    // in-app browsers sometimes don't fire visibilitychange reliably
    if (document.hidden) pauseForBackground();
  });
  window.addEventListener('pageshow', function () {
    if (!document.hidden && wantedOn && wasPlayingBeforeHide) resumeFromBackground();
  });

  bar.appendChild(sw);
  bar.appendChild(hint);
  bar.appendChild(vol);
  document.body.appendChild(bar);
  render();

  function boot() {
    if (!wantedOn) return;
    if (audio.readyState >= 1) { forceSeekStart(); playFromStart(true); }
    else {
      audio.addEventListener('loadedmetadata', function () { forceSeekStart(); playFromStart(true); }, { once: true });
      // also try once now (may set pendingUnlock)
      playFromStart(true);
    }
  }
  boot();
  window.addEventListener('load', function () { if (wantedOn && !actuallyPlaying && !pendingUnlock) boot(); }, { once: true });

  window.angelAudio = audio;
})();
