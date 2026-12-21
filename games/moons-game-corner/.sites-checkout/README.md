# Moon’s Game Corner

Static homepage and Mystery Rescue, hosted with Sites. Existing Little Word Garden and Silly Story Builder links remain intact.

## Mystery Rescue

Entry: `dist/mystery-rescue/index.html`. Buildless JavaScript modules with no external game dependencies. Game, teacher editor, audio, and browser persistence are in `app.js`; editable seed content is in `data.js`; rotation, answer matching, and validation are in `engine.mjs`.

Includes 13 categories with 20 unique popular words each, 46 independent zoom challenges, descriptions / earned Zoom Reveal / combined modes, spelling / choices, quick / rescue play, shared / category stories, team turns, optional scoring, customizable narrator and browser voices, picture and background uploads, end-card edits, version copies, draft autosave, full JSON backups, separate progress and rotation resets, pause/resume, and missed-word practice.

Browser data uses localStorage key `moon.mystery-rescue.v1`. Teacher edits are local to each browser, never shared or account backed. Export backups before clearing browser storage. Images are resized on upload, and quota failures prompt export guidance. OS/browser English speech voices vary; silent text play works without speech support.

## Artwork

Generated storybook woodland scene, Scout narrator, and item atlas sheets. Atlas source images in `art-source/`; 260 individual item crops under `dist/mystery-rescue/assets/words/`. Original content was generated in exact category word order. Two corrected illustrations replace the marble and head cells. Picture crops are independently editable in the teacher editor.

## Validation

Run `node check-rescue.mjs` and `node --check dist/mystery-rescue/app.js`.

Browser QA completed: initial narrator; incorrect/correct zoom challenges (wrong retries earn no zoom); independent mystery guess accounting; word success and full reveal; next-round progression; persisted clues and score after reload; teacher tabs and category word selection; spelling settings; three-attempt failure; automatic clues; team turn changes; uppercase accepted alternatives (TROUSERS for pants, fridge for refrigerator); onscreen bus driver entry with automatic spacing; five-round completion and end card; targeted missed-word practice; version duplication; full backup export/import restoration; PNG upload and restored default picture; Home return and three-card homepage.

Logic checks cover all 260 unique items and 13 banks, all 46 challenge answers, full-cycle nonrepeat behavior through JSON serialization, category switching, alternative spelling normalization, choices, zoom stages, picture thresholds, and rejection of unsafe imported image URLs.
