// Audio: the supplied song (assets/audio/angel.mp3) played through a real
// HTMLAudioElement so play/pause/volume work reliably on mobile browsers.
// A MediaElementAudioSourceNode feeds the analyser for the glow effect.

export class AudioController {
  constructor() {
    this._el = null;
    this._ctx = null;
    this._source = null;
    this._gain = null;
    this._analyser = null;
    this._data = null;
    this.playing = false;
    this.userPaused = false;
    this.muted = false;
    this.volume = 0.9;
    this._energy = 0;
    this._ready = false;
  }

  async init() {
    const el = new Audio('assets/audio/angel.mp3');
    el.loop = true;
    el.preload = 'auto';
    this._el = el;

    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('AudioContext not supported');
    this._ctx = new AC();

    const gain = this._ctx.createGain();
    gain.gain.value = 1; // volume is applied here, not on the element
    const analyser = this._ctx.createAnalyser();
    analyser.fftSize = 512;
    const data = new Uint8Array(analyser.fftSize);

    const source = this._ctx.createMediaElementSource(el);
    source.connect(gain);
    gain.connect(analyser);
    analyser.connect(this._ctx.destination);

    this._gain = gain;
    this._analyser = analyser;
    this._data = data;
    this._source = source;
    this._ready = true;

    // Let the file buffer a little; do NOT try to auto-play (browsers block it).
    await new Promise((resolve) => {
      if (el.readyState >= 2) return resolve();
      el.addEventListener('canplay', resolve, { once: true });
      el.addEventListener('error', resolve, { once: true });
      setTimeout(resolve, 1500);
    });
  }

  async resume() {
    if (this._ctx && this._ctx.state === 'suspended') {
      try { await this._ctx.resume(); } catch (err) { /* needs a gesture */ }
    }
  }

  async play() {
    if (!this._el) return;
    await this.resume();
    try {
      await this._el.play();
      this.playing = true;
      this.userPaused = false;
    } catch (err) {
      // Autoplay/gesture restriction — the next tap will retry.
      console.warn('audio play was blocked:', err);
      this.playing = false;
    }
  }

  pause() {
    if (this._el) this._el.pause();
    this.playing = false;
    this.userPaused = true;
  }

  async toggle() {
    if (this.playing) this.pause();
    else await this.play();
  }

  setVolume(v) {
    this.volume = v;
    if (this._gain && this._ctx) {
      this._gain.gain.setValueAtTime(this.muted ? 0 : v, this._ctx.currentTime);
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this._gain && this._ctx) {
      this._gain.gain.setValueAtTime(m ? 0 : this.volume, this._ctx.currentTime);
    }
  }

  getEnergy() {
    if (!this._analyser) return this._energy;
    this._analyser.getByteTimeDomainData(this._data);
    let sum = 0;
    for (let i = 0; i < this._data.length; i++) {
      const v = this._data[i] - 128;
      sum += v * v;
    }
    this._energy = Math.sqrt(sum / this._data.length) / 128;
    return this._energy;
  }
}
