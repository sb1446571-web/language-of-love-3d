// Soundtrack controller for "The language of love".
// Starts at 02:20.1 ("love you, love you"). Tries to autoplay; if browser blocks
// audible autoplay (common in WhatsApp/Instagram webviews), it plays muted and
// unmutes on the first tap/gesture, keeping timeline aligned.
// Pauses when page/app goes to background.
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
  try { audio.setAttribute('playsinline',''); audio.setAttribute('webkit-playsinline',''); } catch(e){}

  var wantedOn = true;
  var actuallyPlaying = false;
  var pendingUnlock = false; // audible blocked, but may be muted-playing
  var mutedAutoplay = false;
  var wasPlayingBeforeHide = false;

  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:8px;align-items:center;padding:6px 11px;border-radius:999px;background:rgba(8,2,12,.58);border:1px solid rgba(255,140,190,.45);color:#ffe6f0;font:12px system-ui,sans-serif;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);user-select:none;touch-action:none';

  var sw = document.createElement('button');
  sw.type = 'button';
  sw.style.cssText = 'background:transparent;border:1px solid rgba(255,140,190,.55);color:#ffe6f0;border-radius:999px;padding:5px 11px;cursor:pointer;font:12px system-ui,sans-serif;min-width:96px;user-select:none';

  var hint = document.createElement('span');
  hint.style.cssText = 'font-size:11px;opacity:.92;display:none;white-space:nowrap;color:#ffd3e6';
  hint.textContent = 'tap for sound';

  var vol = document.createElement('input');
  vol.type = 'range'; vol.min = '0'; vol.max = '1'; vol.step = '0.01'; vol.value = '0.9';
  vol.style.cssText = 'width:74px;accent-color:#ff8ac2;touch-action:none';

  function render() {
    sw.textContent = wantedOn ? '🔊 Music ON' : '🔇 Music OFF';
    sw.setAttribute('aria-pressed', wantedOn ? 'true' : 'false');
    hint.style.display = (wantedOn && (pendingUnlock || mutedAutoplay)) ? 'inline' : 'none';
  }

  function inSegment() {
    return isFinite(audio.currentTime) && audio.currentTime >= START && audio.currentTime < END - 0.2;
  }
  function forceSeekStart() { try { audio.currentTime = START; } catch (err) {} }
  function ensureStart() { try { if (!inSegment()) audio.currentTime = START; } catch (err) {} }

  async function playAudible(forceSeek) {
    if (!wantedOn) return;
    try {
      if (forceSeek || !inSegment()) forceSeekStart(); else ensureStart();
      audio.muted = false;
      mutedAutoplay = false;
      await audio.play();
      actuallyPlaying = true;
      pendingUnlock = false;
      render();
    } catch (err) {
      // fallback: muted autoplay so timeline runs, unmute on gesture
      try {
        if (forceSeek || !inSegment()) forceSeekStart();
        audio.muted = true;
        await audio.play();
        actuallyPlaying = true;
        mutedAutoplay = true;
        pendingUnlock = true;
        render();
      } catch (err2) {
        actuallyPlaying = false;
        pendingUnlock = true;
        mutedAutoplay = false;
        render();
      }
    }
  }

  async function unlockAndPlay() {
    if (!wantedOn) return;
    try {
      // keep current position if already in segment (muted was playing), else start
      if (!inSegment()) forceSeekStart();
      audio.muted = false;
      mutedAutoplay = false;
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
    wasPlayingBeforeHide = wantedOn && (!audio.paused || pendingUnlock || mutedAutoplay);
    try { if (!audio.paused) audio.pause(); } catch (e) {}
    actuallyPlaying = false;
  }

  async function resumeFromBackground() {
    if (!wantedOn) return;
    try {
      if (!inSegment()) forceSeekStart();
      audio.muted = mutedAutoplay ? true : false;
      await audio.play();
      actuallyPlaying = true;
      if (!mutedAutoplay) pendingUnlock = false;
    } catch (err) {
      actuallyPlaying = false;
      pendingUnlock = true;
    }
    render();
  }

  function stopSound() {
    wantedOn = false; pendingUnlock = false; actuallyPlaying = false; mutedAutoplay = false; wasPlayingBeforeHide = false;
    try { audio.pause(); } catch (e) {}
    render();
  }

  function startSoundByUser() {
    wantedOn = true; pendingUnlock = false; mutedAutoplay = false;
    forceSeekStart();
    audio.muted = false;
    var p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(function () { actuallyPlaying = true; pendingUnlock = false; render(); })
       .catch(function () { actuallyPlaying = false; pendingUnlock = true; render(); });
    } else { actuallyPlaying = true; render(); }
  }

  function stop(e) { e.stopPropagation(); }
  [sw, vol, hint, bar].forEach(function (el) {
    el.addEventListener('pointerdown', stop);
    el.addEventListener('touchstart', stop, { passive: true });
  });
  sw.addEventListener('click', function (e) { stop(e); if (wantedOn) stopSound(); else startSoundByUser(); });
  vol.addEventListener('input', function (e) { audio.volume = parseFloat(e.target.value); });

  audio.addEventListener('timeupdate', function () {
    if (!wantedOn || !isFinite(audio.currentTime)) return;
    if (audio.currentTime >= END) {
      forceSeekStart();
      if ((actuallyPlaying || mutedAutoplay) && !document.hidden) {
        var p = audio.play(); if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    }
  });
  audio.addEventListener('ended', function () { if (wantedOn) playAudible(true); });
  audio.addEventListener('play', function () { actuallyPlaying = true; render(); });
  audio.addEventListener('pause', function () { actuallyPlaying = false; });

  function onFirstGesture(e) {
    if (bar.contains(e.target)) return;
    if (wantedOn && (pendingUnlock || mutedAutoplay)) unlockAndPlay();
  }
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('touchend', onFirstGesture, { passive: true });
  window.addEventListener('click', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, true);

  function handleVisibility() {
    if (document.hidden) pauseForBackground();
    else {
      if (wantedOn && (wasPlayingBeforeHide || pendingUnlock || mutedAutoplay)) {
        if (pendingUnlock && !mutedAutoplay && !wasPlayingBeforeHide) { render(); return; }
        resumeFromBackground();
      }
    }
  }
  document.addEventListener('visibilitychange', handleVisibility);
  window.addEventListener('pagehide', pauseForBackground);
  window.addEventListener('blur', function () { if (document.hidden) pauseForBackground(); });
  window.addEventListener('pageshow', function () { if (!document.hidden && wantedOn && wasPlayingBeforeHide) resumeFromBackground(); });

  bar.appendChild(sw); bar.appendChild(hint); bar.appendChild(vol);
  document.body.appendChild(bar);
  render();

  function boot() {
    if (!wantedOn) return;
    if (audio.readyState >= 1) { forceSeekStart(); playAudible(true); }
    else {
      audio.addEventListener('loadedmetadata', function () { forceSeekStart(); playAudible(true); }, { once: true });
      playAudible(true);
    }
  }
  boot();
  window.addEventListener('load', function () { if (wantedOn && !actuallyPlaying && !pendingUnlock && !mutedAutoplay) boot(); }, { once: true });

  window.angelAudio = audio;
})();
