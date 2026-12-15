// Text-particle system: each particle is a sprite showing one of the
// "I Love You" translations (one per language). Petals, stem and leaves
// are distributed with the required ratios.

const TEXT_CACHE = new Map();

export function createTextTexture(text) {
  if (TEXT_CACHE.has(text)) return TEXT_CACHE.get(text);
  const FONT = 'bold 36px "Segoe UI", system-ui, -apple-system, "Noto Sans", sans-serif';
  // Measure with a throwaway canvas first: setting canvas.width/height below
  // RESETS the 2d context, so the font must be set again AFTER resizing.
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = FONT;
  const w = Math.max(220, Math.ceil(measure.measureText(text).width) + 80);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.font = FONT;                 // set again after resize (critical)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffffff';
  // draw twice so the glyphs stay legible when the sprite is small
  ctx.fillText(text, w / 2, 40);
  ctx.fillText(text, w / 2, 40);
  const tex = new THREE.Texture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  // r149 uses encoding; newer builds use colorSpace. Support both.
  if (THREE.SRGBColorSpace !== undefined && 'colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  else if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
  tex.needsUpdate = true; // required to upload the canvas to the GPU
  TEXT_CACHE.set(text, tex);
  return tex;
}

// Geometry constants
const R_MAX = 6;        // max petal radius
const CUP = 1.2;       // petal cup amplitude
const STEM_H = 5;     // stem length
const LEAF_LEN = 3;   // leaf length
const LEAF_LIFT = 1.2;

class Particle {
  constructor(part, langIndex, base, phase, size, bobAmp) {
    this.part = part;       // 'petal' | 'stem' | 'leaf'
    this.langIndex = langIndex;
    this.base = base;       // THREE.Vector3 in "open" configuration
    this.phase = phase;
    this.size = size;
    this.bobAmp = bobAmp;
    this.sprite = null;
  }
}

export class ParticleField {
  constructor(scene, languages, counts) {
    // counts = [petalCount, stemCount, leafCount]
    this.scene = scene;
    this.languages = languages;
    this.counts = counts;
    this.particles = [];
    this.materials = []; // per language: { pink, green }
  }

  build() {
    const petalN = this.counts[0];
    const stemN = this.counts[1];
    const leafN = this.counts[2];
    const total = petalN + stemN + leafN;
    for (let i = 0; i < total; i++) {
      let part;
      let base;
      if (i < petalN) {
        part = 'petal';
        const phi = (i / petalN) * Math.PI * 2;
        const r = R_MAX * (i / petalN);
        const z = CUP * Math.sin(phi) * Math.sin(Math.PI * (i / petalN));
        base = new THREE.Vector3(r * Math.cos(phi), r * Math.sin(phi), z);
      } else if (i < petalN + stemN) {
        part = 'stem';
        const f = (i - petalN) / stemN;
        base = new THREE.Vector3((Math.random() * 2 - 1) * 0.4 * (1 - f),
                                   (Math.random() * 2 - 1) * 0.4 * (1 - f),
                                   -STEM_H * f);
      } else {
        part = 'leaf';
        const side = (i - petalN - stemN) % 2 === 0 ? -1 : 1;
        const u = (i - petalN - stemN) / leafN;
        base = new THREE.Vector3(side * LEAF_LEN * u,
                                 LEAF_LIFT * Math.sin(Math.PI * u),
                                 -STEM_H * 0.5 * u);
      }
      const langIndex = i % this.languages.length;
      let size, bobAmp;
      if (part === 'petal') { size = 0.6 + Math.random() * 0.8; bobAmp = 0.15; }
      else if (part === 'stem') { size = 0.35 + Math.random() * 0.3; bobAmp = 0.25; }
      else { size = 0.3 + Math.random() * 0.3; bobAmp = 0.2; }
      this.particles.push(new Particle(part, langIndex, base, Math.random() * 10, size, bobAmp));
    }
    this._createMaterials();
    for (const p of this.particles) {
      const mat = this.materials[p.langIndex][p.part === 'petal' ? 'pink' : 'green'];
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(p.base.x, p.base.y, p.base.z);
      sprite.scale.setScalar(p.size);
      this.scene.add(sprite);
      p.sprite = sprite;
    }
  }

  _createMaterials() {
    this.materials = this.languages.map((lang) => {
      const tex = createTextTexture(lang.translation);
      const mk = (color) => {
        const m = new THREE.SpriteMaterial({
          map: tex, transparent: true, depthWrite: false,
          blending: THREE.AdditiveBlending, side: THREE.FrontSide
        });
        m.color.set(color);
        return m;
      };
      return { pink: mk(0xff4d9d), green: mk(0x3dff7f) };
    });
  }

  update(dt, bloomT, energy) {
    const time = (this._time || 0) + dt;
    this._time = time;
    const glow = 1 + energy * 0.35;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      let x, y, z;
      if (p.part === 'petal') {
        const s = bloomT;
        x = p.base.x * s;
        y = p.base.y * s;
        z = p.base.z * s + Math.sin(time + p.phase) * p.bobAmp;
      } else {
        x = p.base.x + Math.sin(time + p.phase) * p.bobAmp;
        y = p.base.y + Math.cos(time + p.phase * 1.3) * p.bobAmp;
        z = p.base.z + Math.sin(time + p.phase * 0.7) * p.bobAmp;
      }
      p.sprite.position.set(x, y, z);
      p.sprite.scale.setScalar(p.size * glow);
    }
  }
}
