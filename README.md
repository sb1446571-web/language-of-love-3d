# The language of love — 3D flower

Uses the clean upstream build from
[Argupta99/creative-code-reels](https://github.com/Argupta99/creative-code-reels)
→ `love-words-flower/love-flower-standalone.html`.

A peony-rose made entirely of sentences meaning “I love you” in **117
languages**, each in its own script. About 23,000 sentences gather out of the
dark, form a bud, rise on a growing stem and bloom above a glossy black mirror.
React Three Fiber + custom GLSL shaders; no images or 3D models.

> Original code: **Arpita Tech AI**. Shout-out appreciated. Fonts keep their
> own licenses (SIL Open Font License).

## Local changes

- `index.html` — upstream standalone build plus:
  - a tiny DPR cap (`max 1.5`) for smoother rendering on phones;
  - `<script src="audio-overlay.js"></script>` before `</body>`.
- `audio-overlay.js` — soundtrack controller:
  - auto-starts at **02:20.1** (the “love you love you” line);
  - loops back to that same point;
  - bottom-left **🔊 Music ON / 🔇 Music OFF** switch + volume;
  - if a mobile browser blocks unmuted autoplay, the first tap restores
    sound at the same line.
- `assets/audio/angel.mp3` — the supplied soundtrack.

## Controls

- The growth/bloom animation plays itself first (like the reel).
- When it finishes, **drag** to rotate, **scroll / pinch** to zoom.
- Press **R** to replay the animation.
- Bottom-left switch turns the music off/on.

## Live

https://sb1446571-web.github.io/language-of-love-3d/
