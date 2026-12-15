// Camera / interaction controls: drag to rotate, wheel to zoom,
// pinch to zoom, auto-rotate flag, reset camera.
export class Controls {
  constructor(container, scene, camera, defaultZ) {
    this.scene = scene;
    this.camera = camera;
    this.defaultZ = defaultZ || 10;
    this.autoRotate = false;
    this._drag = false;
    this._lastX = 0;
    this._lastY = 0;
    this._pins = [];
    this._pinDist = 0;

    this._onPointerDown = (e) => {
      this._drag = true;
      this._lastX = e.clientX;
      this._lastY = e.clientY;
      if (!this._pins.some((p) => p.pointerId === e.pointerId)) {
        this._pins.push(e);
      }
    };

    this._onPointerMove = (e) => {
      if (this._drag) {
        const dx = e.clientX - this._lastX;
        const dy = e.clientY - this._lastY;
        this.scene.rotation.y += dx * 0.005;
        this._lastX = e.clientX;
        this._lastY = e.clientY;
      }
      if (!this._pins.some((p) => p.pointerId === e.pointerId)) {
        this._pins.push(e);
      }
      if (this._pins.length === 2) {
        const [a, b] = this._pins;
        const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (this._pinDist > 0 && dist > 0) {
          const ratio = dist / this._pinDist;
          this.camera.position.z *= ratio;
          if (this.camera.position.z < 1) this.camera.position.z = 1;
          if (this.camera.position.z > 50) this.camera.position.z = 50;
        }
        this._pinDist = dist;
      }
    };

    this._onPointerUp = (e) => {
      this._drag = false;
      const idx = this._pins.findIndex((p) => p.pointerId === e.pointerId);
      if (idx !== -1) this._pins.splice(idx, 1);
      if (this._pins.length < 2) this._pinDist = 0;
    };

    this._onWheel = (e) => {
      e.preventDefault();
      this.camera.position.z *= Math.exp(-e.deltaY * 0.001);
      if (this.camera.position.z < 1) this.camera.position.z = 1;
      if (this.camera.position.z > 50) this.camera.position.z = 50;
    };

    container.addEventListener('pointerdown', this._onPointerDown);
    container.addEventListener('pointermove', this._onPointerMove);
    container.addEventListener('pointerup', this._onPointerUp);
    container.addEventListener('pointercancel', this._onPointerUp);
    container.addEventListener('wheel', this._onWheel, { passive: false });
  }

  reset() {
    this.scene.rotation.y = 0;
    this.camera.position.set(0, 0, this.defaultZ);
  }
}
