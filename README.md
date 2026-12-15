# LANGUAGE OF LOVE — Immersive 3D Particle Flower

An interactive 3D website: a flower built from thousands of glowing text
particles. Each particle shows "I Love You" translated into 117 languages.
The flower starts as a closed bud and can be "bloomed" with a button.
The supplied soundtrack (Massive Attack – Angel) plays on loop; its audio
energy drives the glow of the particles.

## Project structure

```
language-of-love-3d/
├── index.html               # UI shell, control buttons, import of three.js
├── style.css                # dark cinematic theme, glass controls
├── src/
│   ├── main.js              # wiring: renderer, scene, buttons, resize
│   ├── flower.js            # bud <-> bloom transition state
│   ├── particles.js         # text-particle system (sprites per particle)
│   ├── animation.js         # render loop, idle motion, breathing, auto-rotate
│   ├── audio.js             # song playback + RMS energy analysis
│   ├── controls.js          # drag rotate, wheel/pinch zoom, reset
│   └── performance.js       # quality detection and particle count scaling
├── data/
│   └── languages.json       # exactly 117 language entries
├── assets/
│   ├── audio/angel.mp3      # the supplied song (Massive Attack – Angel)
│   └── vendor/three.min.js  # three.js r149 (UMD, single file)
└── README.md
```

## The 117 languages

`data/languages.json` contains an array `languages` with exactly 117 entries
(`{ "language": "...", "translation": "..." }`). Translations were taken
from public "I love you in N languages" lists; the song's own lyrics are
NOT reproduced (the song is copyrighted; only the audio file is used as
provided).

## Controls

- **Bloom** / **Bud** — trigger the petal open/close transition (1.6 s).
- **Auto Rotate: ON/OFF** — toggle continuous rotation.
- **Reset Camera** — restore camera and scene rotation.
- **Play Music** / **Pause** — music playback toggle.
- **Mute: ON/OFF** — mute/unmute.
- **Volume** slider — music volume.
- **Fullscreen** — request fullscreen.

Interaction: drag (mouse/touch) rotates the flower, mouse wheel or pinch
zooms the camera.

## Performance levels

Particle counts: low ≈ 5000, medium ≈ 12000, high ≈ 22000
(recommended split: petals ≈ 18 500, stem ≈ 2 400, leaves ≈ 1 100 at high).

## Running locally

Any static server works, e.g.:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Or simply open `index.html` in a browser (the three.js script tag and ES
module script work from file:// as well).

## Deployment (GitHub Pages)

The site is static; push the folder to a GitHub repository named
`language-of-love-3d` and serve it with GitHub Pages (root). No build step.

## Notes / limitations

- The audio is decoded with `decodeAudioData` and played through an
  `AudioBufferSourceNode`; the AudioContext may require a user gesture
  (the page resumes it on the first pointer down).
- WebGL is required; a fallback message is shown if the context cannot be
  created.
- The reference video was used only as a creative reference analysis;
  it is not embedded in the site.
