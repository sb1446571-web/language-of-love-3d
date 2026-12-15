import { ParticleField } from './particles.js?v=5';
import { Flower } from './flower.js?v=5';
import { Animation } from './animation.js?v=5';
import { AudioController } from './audio.js?v=5';
import { Controls } from './controls.js?v=5';
import { detectQuality, getTargetCount, computeCounts } from './performance.js?v=5';

// Show any runtime error on the page itself (useful on phones without devtools).
function showError(text) {
  let msg = document.getElementById('debug-error');
  if (!msg) {
    msg = document.createElement('div');
    msg.id = 'debug-error';
    msg.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#3b0011;color:#fff;padding:10px;border-radius:8px;font:12px monospace;white-space:pre-wrap;';
    document.body.appendChild(msg);
  }
  msg.textContent = text;
}
window.addEventListener('error', (e) => showError('JS error: ' + e.message));
window.addEventListener('unhandledrejection', (e) => showError('Promise error: ' + (e.reason && e.reason.message ? e.reason.message : e.reason)));

const container = document.getElementById('scene-container');
const btnBloom = document.getElementById('btn-bloom');
const btnBud = document.getElementById('btn-bud');
const btnAutorotate = document.getElementById('btn-autorotate');
const btnReset = document.getElementById('btn-reset');
const btnMusic = document.getElementById('btn-music');
const btnMute = document.getElementById('btn-mute');
const volumeInput = document.getElementById('volume');
const btnFullscreen = document.getElementById('btn-fullscreen');
const musicStatus = document.getElementById('music-status');

function setMusicStatus(text) {
  musicStatus.textContent = 'Music: ' + text;
}

async function init() {
  // 1. Load language data (must contain exactly 117 entries)
  const res = await fetch('data/languages.json');
  const data = await res.json();
  const languages = data.languages;
  if (!Array.isArray(languages) || languages.length !== 117) {
    throw new Error('data/languages.json must contain exactly 117 language entries');
  }

  // 2. Quality detection and particle counts
  const level = detectQuality();
  const total = getTargetCount(level);
  const counts = computeCounts(total);

  // 3. Renderer / scene / camera
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05010a);
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  // Fit the whole flower on narrow phone screens as well as desktops.
  const fitDistance = () => {
    const aspect = window.innerWidth / window.innerHeight;
    const halfFov = (camera.fov * Math.PI) / 360;
    const need = 7 / (Math.tan(halfFov) * aspect);
    return Math.max(10, Math.min(need, 50));
  };
  const defaultZ = fitDistance();
  camera.position.set(0, 0, defaultZ);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (err) {
    console.error('WebGL unavailable:', err);
    const msg = document.createElement('div');
    msg.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#05010a;color:#fff;font-size:18px;z-index:10;';
    msg.textContent = 'WebGL is not available in this browser. Please open the page in a desktop browser.';
    document.body.appendChild(msg);
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  // 4. Flower (starts as a bud) + particle field (root group carries the breathing motion)
  const flower = new Flower();
  flower.setMode('bud');
  const root = new THREE.Group();
  scene.add(root); // without this the particle sprites are not in the scene graph
  const particleField = new ParticleField(root, languages, counts);
  particleField.build();
  const boot = document.getElementById('boot');
  if (boot) boot.style.display = 'none';

  // 5. Controls
  const controls = new Controls(container, scene, camera, defaultZ);

  // 6. Audio
  const audio = new AudioController();
  audio.init().then(() => {
    // browsers may block the AudioContext until a user gesture
    audio.resume();
    if (audio.playing) {
      setMusicStatus('playing');
      btnMusic.textContent = 'Pause Music';
    } else {
      setMusicStatus('paused');
      btnMusic.textContent = 'Play Music';
    }
  }).catch((err) => {
    console.error('audio init failed:', err);
    setMusicStatus('unavailable');
    btnMusic.textContent = 'Play Music';
  });

  // First tap on a phone unlocks the AudioContext and starts the song.
  // If the user explicitly paused it, we do not restart it.
  window.addEventListener('pointerdown', async () => {
    await audio.resume();
    if (audio._ready && !audio.playing && !audio.userPaused) {
      await audio.play();
      if (audio.playing) {
        setMusicStatus('playing');
        btnMusic.textContent = 'Pause Music';
      }
    }
  });

  // 7. Animation loop
  const getEnergy = () => audio.getEnergy();
  const anim = new Animation(renderer, scene, camera, controls, flower, particleField, getEnergy, root);
  anim.start();

  // 8. UI wiring
  btnBloom.addEventListener('click', () => flower.setMode('bloom'));
  btnBud.addEventListener('click', () => flower.setMode('bud'));
  btnAutorotate.addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    btnAutorotate.textContent = 'Auto Rotate: ' + (controls.autoRotate ? 'ON' : 'OFF');
  });
  btnReset.addEventListener('click', () => controls.reset());
  btnMusic.addEventListener('click', async () => {
    await audio.toggle();
    if (audio.playing) { setMusicStatus('playing'); btnMusic.textContent = 'Pause Music'; }
    else { setMusicStatus('paused'); btnMusic.textContent = 'Play Music'; }
  });
  btnMute.addEventListener('click', () => {
    audio.setMuted(!audio.muted);
    btnMute.textContent = 'Mute: ' + (audio.muted ? 'ON' : 'OFF');
  });
  volumeInput.addEventListener('input', (e) => audio.setVolume(parseFloat(e.target.value)));
  btnFullscreen.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
  });

  // 9. Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    const newZ = fitDistance();
    camera.position.z *= newZ / controls.defaultZ;
    controls.defaultZ = newZ;
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

init().catch((err) => {
  console.error('init failed:', err);
  const msg = document.createElement('div');
  msg.textContent = 'Failed to start: ' + err.message;
  document.body.appendChild(msg);
});
