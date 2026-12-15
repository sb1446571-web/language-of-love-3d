# The language of love — 3D flower

This site uses the **clean source code** from
[Argupta99/creative-code-reels](https://github.com/Argupta99/creative-code-reels)
→ `love-words-flower/love-flower-standalone.html`.

A peony-rose made entirely of sentences that mean “I love you” in **117
languages**, each in its own script. About 23,000 sentences gather out of the
dark, form a bud, rise on a growing stem and bloom above a glossy black mirror.
React Three Fiber + custom GLSL shaders; no images or 3D models.

> Original code: **Arpita Tech AI** (Instagram: Arpita Tech AI). Shout-out
> appreciated. Fonts keep their own licenses (SIL Open Font License).

## What is included here

- `index.html` — the unmodified standalone build from the upstream repo, with
  one added `<script src="audio-overlay.js"></script>` before `</body>`.
- `audio-overlay.js` — small controller for the supplied soundtrack.
- `assets/audio/angel.mp3` — the supplied song (Massive Attack – Angel).
- `src/`, `data/`, `style.css` — earlier experimental build, no longer used by
  `index.html`. Kept for reference only.

## Controls

- **Drag** — rotate the flower.
- **Scroll / pinch** — zoom.
- **R** — replay the growth animation.
- Bottom-left **▶ Music / ❚❚ Music**, mute and volume — soundtrack controls.
  On mobile, the first tap on the flower also unlocks and starts the song.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

No `npm install` is required: the standalone HTML contains React, Three.js,
GSAP, fonts and shaders already.

## Live

https://sb1446571-web.github.io/language-of-love-3d/
