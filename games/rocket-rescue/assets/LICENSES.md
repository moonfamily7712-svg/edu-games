# Asset register
Updated 2026-12-25. Everything in `assets/` was made for this project. Nothing in it was downloaded, traced or produced by an image generator. The pictures in the lesson questions are different: they came inside the owner's lesson file (the two rows for `../lessons/`).

| File | Author | Method/tool | Source | Exact license | Required attribution | Bytes |
|---|---|---|---|---|---|---|
| sprites.svg (62 symbols) | art-audio-director agent (Claude), for the project owner | Hand-written SVG, output by src/build-sprites.mjs | Self-made; no outside source | Self-made project asset; no public licence granted, owner decides | None | 143234 |
| lesson-sprites.svg (11 symbols: `lunar-1` to `lunar-4` and `planet-numbers`, with their gradients and clip path) | Same | Hand-written SVG, output by src/build-lesson-sprites.mjs | Self-made; no outside source | As above | None | 17492 |
| sling-sprites.svg (27 symbols: sling, shots, pirates, captain, tower blocks, cage, cloud, rock, impact star, `planet-angles`, `icon-sling`) | Same | Hand-written SVG, output by src/build-sling-sprites.mjs | Self-made; no outside source | As above | None | 83136 |
| evolve-sprites.svg (20 symbols: `alien-1-s2` to `alien-4-s6`, with their gradients and clip paths) | Same | Hand-written SVG, output by src/build-evolve-sprites.mjs | Self-made; no outside source | As above | None | 246721 |
| evolve-names.json (24 alien names, Korean and English) | Same | Written for this game; not checked against trademark registers | Self-made | As above | None | 1188 |
| preview/scene.png (review only, do not ship) | Same | Chromium screenshot of sprites.svg | Self-made | As above | None | 752080 |
| preview/sling-scene.png (review only, do not ship) | Same | Chromium screenshot of the three sprite files | Self-made | As above | None | 279313 |
| src/build-sprites.mjs, src/build-lesson-sprites.mjs, src/contact-sheet.cjs, src/build-sling-sprites.mjs, src/contact-sheet-sling.cjs, src/build-evolve-sprites.mjs, src/contact-sheet-evolve.cjs (source, do not ship) | Same | Hand-written code | Self-made | As above | None | — |
| `../lessons/4-1-U1.json`: 40 number-line pictures (SVG, in the `images` list; 20 questions, one Korean and one English picture each) | Not stated in the file | Imported by tools/import-lessons.mjs. Only the label size was changed (16 to 24 units) | Supplied by the owner in `rocket-rescue-grade-4-1.json` | Not stated. Private family use only, until the owner confirms who made them and on what terms | To be confirmed by the owner | inside the lesson file |
| `../lessons/4-1-U2.json`: 300 questions (Lessons 1 to 3, 100 each). 162 have a scene and 70 have four angles, all as numbers in degrees; the game draws them itself. 24 of the original pictures are shipped (fans and joined angles, all of Lesson 1); the thin lines of the fans are made thicker for small screens, nothing else is changed | Not stated in the file | Imported by tools/import-lessons.mjs. tools/sling-scenes.mjs and tools/angle-scenes.mjs read the angles out of the question pictures, or out of the text for questions without one | Questions and original pictures supplied by the owner in `rocket-rescue-grade-4-1.json` | Not stated. Private family use only, until the owner confirms who made them and on what terms | To be confirmed by the owner | inside the lesson file |
| `../build/js/angle-art.js`: Munchers, star fruit, plain angle drawings, square corner, overlaid angles, small protractor, fans, clocks, side lengths, joined angles, four drawing steps | Same | Hand-written code; every picture is drawn from numbers while the game runs | Self-made; no outside source | As above | None | — |

The question texts, choices and explanations come from the same owner file, and the same open question applies to them.

Fonts: the player's own system fonts; none bundled.
Sounds: synthesized while playing from the recipes in art-spec.md; no audio files.
