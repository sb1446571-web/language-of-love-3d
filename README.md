# Suraj Studio

The root `index.html` is a YouTube-style, vertically scrolling project hub with numbered cards, thumbnails, and playable video previews. Add projects in `projects.js`; each card opens its own page while the root stays on the project list.

## The Language of Love

The flower project opens from the hub at `love-flower.html`. It keeps the source 3D flower, bud-to-bloom animation, reflections, and music. Its dashboard shows the sentence count, 117 languages, and the 10 characters in “I love you”. Choose a language and use **Previous** or **Next** to step through every sentence instance on the petals, center, sepals, stem, and leaves. **Zoom to Phrase** focuses the camera on that exact 3D position and shows its English meaning. Drag to rotate and scroll or pinch to zoom further.

The soundtrack in `assets/audio/angel.mp3` matches the supplied MP3. It starts at 02:20.1 (“love you, love you”) and loops a 90-second section. Bengali's phrase is set to the English text “I love you”.

## Code Sakura

Project 02 in the same hub is `code-sakura.html`, a live WebGL scene rather than a prerecorded video. Its twilight grove has a moonlit sky, stars, rolling meadow, thousands of grass blades, eight smaller blossom trees, a stream, fireflies, and falling petals. The animated hero tree carries one glowing “I love you” inscription in each of the 117 languages in `data/languages.json`. Select a language, step through the list, and zoom to its exact branch location. Drag to orbit, right-drag to pan, and scroll or pinch to explore all sides of the grove. It also includes the supplied reel soundtrack, live branch, blossom, and language counts, timeline scrubbing, tree/canopy/forest camera presets, auto orbit, replay, pause, and full-screen controls. **All Projects** returns to the hub.

The Flower project lets visitors choose either the original 90-second Angel section or the 16-second supplied reel soundtrack from its music selector.

## Project files

- `index.html` — numbered project hub.
- `projects.js` — project titles, summaries, thumbnails, video previews, categories, and page links.
- `love-flower.html` — the high-detail 3D flower project.
- `code-sakura.html` — interactive cherry-blossom tree project.
- `assets/audio/sakura-theme.m4a` — audio extracted from the supplied Instagram reel; the original video was left untouched.
- `language-explorer.js` — English language picker, phrase details, and zoom view.
- `src/` — alternate Three.js flower renderer, animation, music, and pointer controls.
- `data/languages.json` — 117 language entries.

Serve this directory with any static web server and open its root page. WebGL and module support are required for the flower experience.
