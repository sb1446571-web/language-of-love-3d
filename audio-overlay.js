// Soundtrack controller for the supplied "Angel" mp3.
// Starts automatically at 02:20.1 — the "love you love you" line —
// and loops back to that point. Bottom-left switch turns it off/on.
(function () {
  var SRC = 'assets/audio/angel.mp3';
  var START = 140.1; // 02:20.1 — "Love you, love you" line

  var audio = new Audio(SRC);
  audio.loop = false; // handled manually so the loop returns to START
  audio.preload = 'auto';

  var ctx = null, gain = null, analyser = null, data = null;
  var on = true, needsGesture = false, volume = 0.9;

  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      ctx = new AC();
      gain = ctx.createGain();
      gain.gain.value = volume;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      data = new Uint8Array(analyser.fftSize);
      var source = ctx.createMediaElementSource(audio);
      source.connect(gain);
      gain.connect(analyser);
      analyser.connect(ctx.destination);
    }
  } catch (err) {
    console.warn('audio analyser unavailable:', err);
  }

  function unlock() {
    if (ctx && ctx.state === 'suspended') {
      try { return ctx.resume(); } catch (err) { /* needs a gesture */ }
    }
    return Promise.resolve();
  }

  function seekStart() {
    try { audio.currentTime = START; } catch (err) { /* metadata not ready yet */ }
  }

  async function startSound() {
    await unlock();
    seekStart();
    audio.muted = false;
    try {
      await audio.play();
      on = true;
      needsGesture = false;
    } catch (err) {
      // Mobile browsers block unmuted autoplay: keep it running silently
      // until the first tap, then jump back to the requested line.
      on = true;
      needsGesture = true;
      try {
        audio.muted = true;
        await audio.play();
      } catch (err2) {
        on = false;
      }
    }
    render();
  }

  function stopSound() {
    audio.pause();
    on = false;
    needsGesture = false;
    render();
  }

  // UI
  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:6px;align-items:center;padding:6px 10px;border-radius:999px;background:rgba(8,2,12,.55);border:1px solid rgba(255,140,190,.45);color:#ffe6f0;font:12px system-ui;backdrop-filter:blur(8px)';

  var sw = document.createElement('button');
  var vol = document.createElement('input');
  vol.type = 'range';
  vol.min = '0';
  vol.max = '1';
  vol.step = '0.01';
  vol.value = String(volume);
  vol.style.width = '80px';
  sw.style.cssText = 'background:transparent;border:1px solid rgba(255,140,190,.5);color:#ffe6f0;border-radius:999px;padding:4px 10px;cursor:pointer;font:12px system-ui;min-width:78px';

  function render() {
    sw.textContent = on ? '🔊 Music ON' : '🔇 Music OFF';
    sw.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function stop(e) { e.stopPropagation(); }
  [sw, vol].forEach(function (el) { el.addEventListener('pointerdown', stop); });
  sw.addEventListener('click', function (e) {
    stop(e);
    if (on) stopSound(); else startSound();
  });
  vol.addEventListener('input', function (e) {
    volume = parseFloat(e.target.value);
    if (gain && ctx) gain.gain.setValueAtTime(volume, ctx.currentTime);
  });

  bar.appendChild(sw);
  bar.appendChild(vol);
  document.body.appendChild(bar);
  render();

  // Loop back to the "love you" line instead of the start of the song.
  audio.addEventListener('ended', function () {
    if (on) startSound();
  });

  // First gesture: unmute the silently-running stream and re-seek to the line.
  window.addEventListener('pointerdown', async function (e) {
    if (bar.contains(e.target)) return;
    if (needsGesture) {
      needsGesture = false;
      audio.muted = false;
      seekStart();
      await unlock();
      try { await audio.play(); } catch (err) { /* ignore */ }
      render();
    }
  });

  // Autoplay attempt as soon as the page is ready.
  if (audio.readyState >= 1) startSound();
  else audio.addEventListener('loadedmetadata', startSound, { once: true });

  window.getAngelEnergy = function () {
    if (!analyser || !data) return 0;
    analyser.getByteTimeDomainData(data);
    var sum = 0;
    for (var i = 0; i < data.length; i++) {
      var v = data[i] - 128;
      sum += v * v;
    }
    return Math.sqrt(sum / data.length) / 128;
  };
})();
