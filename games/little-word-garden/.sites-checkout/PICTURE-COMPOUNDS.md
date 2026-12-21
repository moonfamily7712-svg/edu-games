# Picture compound puzzles

Compound questions now show only two component illustrations with a plus sign. Choices are written compound words. The correct whole-word illustration is never used as a clue. Generic hint and read-aloud text do not name the components; the decomposition and meaning appear after a correct answer. Accessible image labels identify each component for screen-reader users.

45 hand-painted component pictures were generated with the built-in image generator as five transparent 3×3 sprite sheets (`dist/assets/compound-parts-0.webp` through `compound-parts-4.webp`). Prompt: nine isolated, recognizable literal objects in fixed equal cells, friendly painted storybook style, no letters or labels. Components include a yellow butter stick and a housefly as distinct pictures.

29 of the existing 42 compound vocabulary entries have complete built-in picture pairs. Other entries remain available for spelling and syllable vocabulary. Teacher rows may optionally append two picture emojis as fields seven and eight, supporting additional/custom compounds without falling back to written part names. Old six-field settings and backups still work. All syllable filters and active-skill gate requirements remain effective.

Validation: `node check-picture-compounds.cjs`, `node check-skill-options.cjs`, and `node check-feedback.cjs`. Browser QA verified an illustrated water + melon question, hidden written components, generic hints, retry after wrong answer, and explanation after correct answer. All five generated sprite sheets were visually inspected.

## Complete illustration cropping
The source drawings are not all confined to exact thirds of the sprite sheets. The man and lady illustrations extend above their old row boundaries. Replaced fixed 300% backgrounds and inset clipping with 45 measured content rectangles plus 14px source padding. Each rectangle is fitted proportionally to 90% of a square clue box, using an overflow-hidden viewport and a positioned source image. No original image pixels were edited. `compound-crops.js` must load before `compound-words.js`.

Validation: `python check-compound-crops.py` verifies every substantial source-alpha component is fully enclosed with at least 10px margin, and proportional fits at 72, 120, and 180 pixels. All 45 crops were visually reviewed in the browser after the images finished loading, with no neighboring images visible. Temporary QA gallery was removed before packaging. Existing gameplay, picture-only question, and sound/confetti checks passed.
