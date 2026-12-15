// Flower mode state: bud <-> bloom with a smooth transition.
const DURATION = 1600; // ms for the bud<->bloom transition

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class Flower {
  constructor() {
    this._target = 0;      // 0 = bud, 1 = bloom
    this._from = 0;       // value at the start of the current transition
    this._startTime = null;
  }

  setMode(mode) {
    const target = (mode === 'bloom') ? 1 : 0;
    if (target !== this._target) {
      this._from = this.getBloomT();
      this._target = target;
      this._startTime = performance.now();
    }
  }

  getBloomT() {
    if (this._target === this._from) return this._target;
    if (this._startTime === null) return this._from;
    const el = (performance.now() - this._startTime) / 1000;
    const k = easeInOutCubic(Math.min(1, el / (DURATION / 1000)));
    return this._from + (this._target - this._from) * k;
  }
}
