// Soundtrack controller (v14). Uses existing #btn-music/#vol/#hint controls.
// Starts at 02:20.1 ("love you, love you"). Tries audible autoplay; if blocked,
// falls back to muted playback so timing matches, then unmutes on first gesture.
// Pauses when app/screen goes background.
(function () {
  var SRC = 'assets/audio/angel.mp3';
  var REEL_SRC = 'assets/audio/sakura-theme.m4a';
  var START = 140.1;
  var SEGMENT = 90;
  var startTime = START;
  var segmentLength = SEGMENT;
  var endTime = startTime + segmentLength;

  var audio = new Audio(SRC);
  audio.preload = 'auto';
  audio.loop = false;
  audio.volume = 0.9;
  audio.playsInline = true;
  try { audio.setAttribute('playsinline', ''); audio.setAttribute('webkit-playsinline', ''); } catch (e) {}

  var wantedOn = true;
  var actuallyPlaying = false;
  var pendingUnlock = false;
  var mutedAutoplay = false;
  var wasPlayingBeforeHide = false;

  var sw = document.getElementById('btn-music');
  var hint = document.getElementById('hint');
  var vol = document.getElementById('vol');
  var bar = document.getElementById('grp-music');
  var trackSelect = document.getElementById('music-track');

  // Fallback if panel not present
  if (!sw) {
    bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:8px;align-items:center;padding:6px 11px;border-radius:999px;background:rgba(8,2,12,.58);border:1px solid rgba(255,140,190,.45);color:#ffe6f0;font:12px system-ui,sans-serif';
    sw = document.createElement('button'); sw.type='button';
    hint = document.createElement('span'); hint.id='hint'; hint.textContent='tap for sound';
    vol = document.createElement('input'); vol.type='range'; vol.min='0'; vol.max='1'; vol.step='0.01'; vol.value='0.9';
    bar.appendChild(sw); bar.appendChild(hint); bar.appendChild(vol); document.body.appendChild(bar);
  }

  function render() {
    if (sw) { sw.textContent = wantedOn ? '🔊 Music ON' : '🔇 Music OFF'; sw.setAttribute('aria-pressed', wantedOn ? 'true' : 'false'); }
    if (hint) { hint.style.display = (wantedOn && (pendingUnlock || mutedAutoplay)) ? 'inline' : 'none'; }
  }
  function inSegment() { return isFinite(audio.currentTime) && audio.currentTime >= startTime && audio.currentTime < endTime - 0.2; }
  function forceSeekStart() { try { audio.currentTime = startTime; } catch (err) {} }
  function ensureStart() { try { if (!inSegment()) audio.currentTime = startTime; } catch (err) {} }

  async function playAudible(forceSeek) {
    if (!wantedOn) return;
    try {
      if (forceSeek || !inSegment()) forceSeekStart(); else ensureStart();
      audio.muted = false; mutedAutoplay = false;
      await audio.play();
      actuallyPlaying = true; pendingUnlock = false; render();
    } catch (err) {
      try {
        if (forceSeek || !inSegment()) forceSeekStart();
        audio.muted = true;
        await audio.play();
        actuallyPlaying = true; mutedAutoplay = true; pendingUnlock = true; render();
      } catch (err2) {
        actuallyPlaying = false; pendingUnlock = true; mutedAutoplay = false; render();
      }
    }
  }

  async function unlockAndPlay() {
    if (!wantedOn) return;
    try {
      if (!inSegment()) forceSeekStart();
      audio.muted = false; mutedAutoplay = false;
      await audio.play();
      actuallyPlaying = true; pendingUnlock = false;
    } catch (err) { actuallyPlaying = false; pendingUnlock = true; }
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
    } catch (err) { actuallyPlaying = false; pendingUnlock = true; }
    render();
  }

  function stopSound() {
    wantedOn = false; pendingUnlock = false; actuallyPlaying = false; mutedAutoplay = false; wasPlayingBeforeHide = false;
    try { audio.pause(); } catch (e) {} render();
  }
  function startSoundByUser() {
    wantedOn = true; pendingUnlock = false; mutedAutoplay = false; forceSeekStart(); audio.muted = false;
    var p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(function () { actuallyPlaying = true; pendingUnlock = false; render(); })
       .catch(function () { actuallyPlaying = false; pendingUnlock = true; render(); });
    } else { actuallyPlaying = true; render(); }
  }

  function stop(e) { e.stopPropagation(); }
  [sw, vol, hint, bar, trackSelect].forEach(function (el) {
    if (!el) return;
    el.addEventListener('pointerdown', stop);
    el.addEventListener('touchstart', stop, { passive: true });
  });
  if (sw) sw.addEventListener('click', function (e) { stop(e); if (wantedOn) stopSound(); else startSoundByUser(); });
  if (vol) vol.addEventListener('input', function (e) { audio.volume = parseFloat(e.target.value); });
  if (trackSelect) trackSelect.addEventListener('change', function () {
    var useReel = trackSelect.value === 'reel';
    try { audio.pause(); } catch (e) {}
    audio.src = useReel ? REEL_SRC : SRC;
    startTime = useReel ? 0 : START;
    segmentLength = useReel ? 15.9 : SEGMENT;
    endTime = startTime + segmentLength;
    try { audio.load(); } catch (e) {}
    actuallyPlaying = false;
    if (wantedOn) startSoundByUser();
  });

  audio.addEventListener('timeupdate', function () {
    if (!wantedOn || !isFinite(audio.currentTime)) return;
    if (audio.currentTime >= endTime) {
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
    if (bar && bar.contains && bar.contains(e.target)) return;
    if (wantedOn && (pendingUnlock || mutedAutoplay)) unlockAndPlay();
  }
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('touchend', onFirstGesture, { passive: true });
  window.addEventListener('click', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, true);

  function handleVisibility() {
    if (document.hidden) pauseForBackground();
    else if (wantedOn && (wasPlayingBeforeHide || pendingUnlock || mutedAutoplay)) {
      if (pendingUnlock && !mutedAutoplay && !wasPlayingBeforeHide) { render(); return; }
      resumeFromBackground();
    }
  }
  document.addEventListener('visibilitychange', handleVisibility);
  window.addEventListener('pagehide', pauseForBackground);
  window.addEventListener('blur', function () { if (document.hidden) pauseForBackground(); });
  window.addEventListener('pageshow', function () { if (!document.hidden && wantedOn && wasPlayingBeforeHide) resumeFromBackground(); });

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
