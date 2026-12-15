# The language of love — 3D flower

Clean source from [Argupta99/creative-code-reels](https://github.com/Argupta99/creative-code-reels)
→ `love-words-flower/love-flower-standalone.html`.

A peony-rose made only of sentences meaning “I love you” in **117 languages**
(~23,000 sentences). Bud → growing stem → layered bloom above a glossy black
mirror, then free drag/zoom. React Three Fiber + GLSL; no images or 3D models.
Original code: **Arpita Tech AI**. Fonts keep their SIL Open Font License.

## This build (`?v=7`)

- `index.html` — upstream standalone with only two safe changes:
  - `dpr:[1,2]` → `dpr:[1,1.5]` for smoother phones;
  - boot indicator + two tiny scripts before `</body>`.
- `flower.html` — **byte-for-byte pristine** upstream standalone. Open this if
  you ever want the pure version with no audio/loader.
- `audio-overlay.js` — starts automatically at **02:20.1** (“love you, love
  you”), loops a 30-second segment in step with the growth timeline, and has a
  bottom-left **🔊 Music ON / 🔇 Music OFF** switch + volume. If a mobile browser
  blocks unmuted autoplay, the first tap restores sound from the same line.
- `boot.js` — small “LANGUAGE OF LOVE / loading…” overlay that fades when the
  canvas is ready; shows a clear message if WebGL is unavailable.
- `assets/audio/angel.mp3` — supplied soundtrack.

## Controls

- 0–30 s: the reel-like sequence plays itself (bud → stem → bloom → mirror).
- After it completes: **drag** to rotate, **scroll / pinch** to zoom, slow
  auto-orbit continues.
- **R** replays the animation.
- Bottom-left switch turns the music off/on.

## Live

- Main: https://sb1446571-web.github.io/language-of-love-3d/?v=7
- Pure fallback: https://sb1446571-web.github.io/language-of-love-3d/flower.html
- Short: https://sb1446571-web.github.io/
