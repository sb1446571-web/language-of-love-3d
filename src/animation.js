// Render loop: updates the flower transition, auto-rotation and
// particle animation, then renders.

export class Animation {
  constructor(renderer, scene, camera, controls, flower, particleField, getEnergy, root) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.flower = flower;
    this.particleField = particleField;
    this.getEnergy = getEnergy || function () { return 0; };
    this.root = root || null;
    this.clock = new THREE.Clock();
    this._running = false;
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._tick();
  }

  _tick() {
    if (!this._running) return;
    const dt = this.clock.getDelta();
    // automatic rotation
    if (this.controls && this.controls.autoRotate) {
      this.scene.rotation.y += dt * 0.35;
    }
    // particle update: positions depend on bloom progress; energy (audio RMS) modulates glow
    const bloomT = this.flower.getBloomT();
    const energy = this.getEnergy();
    this.particleField.update(dt, bloomT, energy);
    // gentle breathing-like motion of the whole flower
    if (this.root) {
      const breathe = 1 + Math.sin(this.clock.elapsedTime * 1.2) * 0.02;
      this.root.scale.setScalar(breathe);
    }
    this.renderer.render(this.scene, this.camera);
    this._raf = requestAnimationFrame(() => this._tick());
  }
}
