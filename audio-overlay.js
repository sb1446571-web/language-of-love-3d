// Small soundtrack controller for the supplied "Angel" mp3.
// The flower itself is the unmodified standalone build from
// Argupta99/creative-code-reels (love-words-flower).
(function () {
  var SRC = 'assets/audio/angel.mp3';
  var audio = new Audio(SRC);
  audio.loop = true;
  audio.preload = 'auto';

  var ctx = null, gain = null, analyser = null, data = null;
  var playing = false, userPaused = false, muted = false, volume = 0.9;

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

  function render() {
    play.textContent = playing ? '❚❚ Music' : '▶ Music';
    mute.textContent = muted ? '🔇' : '🔊';
  }

  async function doPlay() {
    await unlock();
    try {
      await audio.play();
      playing = true;
      userPaused = false;
    } catch (err) {
      playing = false;
    }
    render();
  }

  function doPause() {
    audio.pause();
    playing = false;
    userPaused = true;
    render();
  }

  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:6px;align-items:center;padding:6px 10px;border-radius:999px;background:rgba(8,2,12,.55);border:1px solid rgba(255,140,190,.45);color:#ffe6f0;font:12px system-ui;backdrop-filter:blur(8px)';

  var label = document.createElement('span');
  label.textContent = 'Angel';
  label.style.opacity = '.75';

  var play = document.createElement('button');
  var mute = document.createElement('button');
  var vol = document.createElement('input');
  vol.type = 'range';
  vol.min = '0';
  vol.max = '1';
  vol.step = '0.01';
  vol.value = String(volume);
  vol.style.width = '80px';

  var btnCss = 'background:transparent;border:1px solid rgba(255,140,190,.5);color:#ffe6f0;border-radius:999px;padding:4px 10px;cursor:pointer;font:12px system-ui';
  play.style.cssText = btnCss;
  mute.style.cssText = btnCss;

  function stop(e) { e.stopPropagation(); }
  [play, mute, vol].forEach(function (el) {
    el.addEventListener('pointerdown', stop);
  });
  play.addEventListener('click', function (e) {
    stop(e);
    if (playing) doPause(); else doPlay();
  });
  mute.addEventListener('click', function (e) {
    stop(e);
    muted = !muted;
    if (gain && ctx) gain.gain.setValueAtTime(muted ? 0 : volume, ctx.currentTime);
    render();
  });
  vol.addEventListener('input', function (e) {
    volume = parseFloat(e.target.value);
    if (gain && ctx && !muted) gain.gain.setValueAtTime(volume, ctx.currentTime);
  });

  bar.appendChild(label);
  bar.appendChild(play);
  bar.appendChild(mute);
  bar.appendChild(vol);
  document.body.appendChild(bar);
  render();

  // First tap on the flower unlocks audio on mobile browsers.
  window.addEventListener('pointerdown', async function (e) {
    if (bar.contains(e.target)) return;
    if (!playing && !userPaused) await doPlay();
  });

  // Simple energy hook, in case the reel shader wants it later.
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
