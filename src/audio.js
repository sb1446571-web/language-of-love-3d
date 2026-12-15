// Audio: the supplied song (assets/audio/angel.mp3), played through an
// AudioBufferSourceNode so we can also analyse its energy.
export class AudioController {
  constructor() {
    this._buffer = null;
    this._ctx = null;
    this._source = null;
    this._gain = null;
    this._analyser = null;
    this._data = null;
    this.playing = false;
    this.muted = false;
    this.volume = 0.9;
    this._energy = 0;
  }

  async init() {
    const res = await fetch('assets/audio/angel.mp3');
    const buf = await res.arrayBuffer();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('AudioContext not supported');
    this._ctx = new AC();
    this._buffer = await this._ctx.decodeAudioData(buf.slice(0));
    const gain = this._ctx.createGain();
    gain.gain.value = this.muted ? 0 : this.volume;
    const analyser = this._ctx.createAnalyser();
    analyser.fftSize = 512;
    const data = new Uint8Array(analyser.fftSize);
    analyser.connect(this._ctx.destination);
    this._gain = gain;
    this._analyser = analyser;
    this._data = data;
    this._connectSource();
  }

  _connectSource() {
    this._source = this._ctx.createBufferSource();
    this._source.buffer = this._buffer;
    this._source.loop = true; // seamless loop
    this._source.connect(this._gain);
    this._gain.connect(this._analyser);
    this._source.start();
    if (this._ctx.state === 'running') this.playing = true;
  }

  resume() {
    if (this._ctx && this._ctx.state === 'suspended') {
      this._ctx.resume();
      if (this._source && !this._source.paused) this.playing = true;
    }
  }

  play() {
    if (this._source && this._source.paused) {
      this._source.play();
      this.playing = true;
    }
  }

  pause() {
    if (this._source) {
      this._source.pause();
      this.playing = false;
    }
  }

  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }

  setVolume(v) {
    this.volume = v;
    if (this._gain && !this.muted) this._gain.gain.setValueAtTime(v, this._ctx.currentTime);
  }

  setMuted(m) {
    this.muted = m;
    if (this._gain) this._gain.gain.setValueAtTime(m ? 0 : this.volume, this._ctx.currentTime);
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
