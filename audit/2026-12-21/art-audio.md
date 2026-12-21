# Art and audio improvement review

Date: 2026-12-21. Scope: source/asset audit of seven games plus homepage, including standalone and bundled Letter Catcher. Review only; no assets, code, Site settings or production files changed. This is not a visual/device accessibility certification or audio listening test.

## Inputs and evidence

Read `AGENTS.md`, `studio/POLICY.md`, `.claude/agents/art-audio-director.md`, `scope.md`, `fingerprints.json`, `developer.md`, `accessibility.md` and `safety-privacy.md`. Approved per-game art specifications and a shared style guide do not yet exist; this limits formal design alignment checks but does not prevent reviewing existing files. All source paths and SHA-256 values are recorded in the audit-wide `fingerprints.json`; `art-audio-source-evidence.json` records this review's source hashes, measured byte totals and image dimensions.

Measured by Python `Path.rglob`, `stat().st_size`, SHA-256 and Pillow image-header reads. These are uncompressed-on-disk distribution footprints, **not** measured transferred bytes, cold-load times, or memory usage. A file's presence does not establish that it loads at startup; byte totals do not imply every asset downloads in a single session. No browser, network waterfall, physical device, sound playback or color-perception tests were run by this reviewer. Existing accessibility contrast calculations are explicitly credited to the Accessibility Reviewer rather than duplicated as an independent result.

| Game/surface | Total distribution bytes | Art/audio asset bytes | Interpretation |
|---|---:|---:|---|
| Little Word Garden | 23,797,729 | 23,615,159 | Five uniform room PNGs alone exceed 11 MB; biggest optimization opportunity. |
| Silly Story Builder | 454,125 | 270,217 | Already compact; prioritize readable instructional text and narration choices. |
| Letter Catcher, standalone | 188,678 | 127,893 | Already lightweight, including both MP3 and OGG vowel recordings. |
| Sentence Bridge | 148,078 | 0 external art/audio files | Lightweight DOM/CSS; typography and feedback clarity matter more than more artwork. |
| MathQuest | 10,453,665 | 10,084,804 | Three PNG atlases account for almost all asset weight. |
| Piano Parade | 36,112 | 0 external art/audio files | Lightweight canvas/DOM and synthesized tones; retain this advantage. |
| Mystery Rescue | 2,990,107 | 2,802,138 | 267 files, mostly small word images; individual image loading matters more than whole-library size. |
| Homepage HTML alone | 12,472 | 0 files inside this total | References a 3,567,298-byte MathQuest world atlas for one card. This referenced asset is excluded from this HTML-only total. |

These figures confirm the Developer's Garden and MathQuest size findings. The studio's approximate 2 MB asset target is a design budget, not a measured load-time threshold; adaptive loading can preserve rich content without downloading a whole library initially.

## Priority findings

### AA-01 — Major: oversized room backgrounds and atlas use deserve a targeted optimization pass

**Evidence:** Garden `dist/index.html:11` defaults to a uniform PNG room background; lines 172–178 select all five room files. The five files total 11,300,997 bytes. Individually: `uniform-library.png` 2,557,343 bytes; `uniform-kitchen.png` 2,452,841; `uniform-garden.png` 2,195,639; `uniform-potting.png` 2,142,786; `uniform-moon.png` 1,952,388. Library image is 1835×857 RGB. MathQuest `dist/mathquest/painted-art.js:8,12` renders a cell from whole world/character atlases. `worlds-a.png` is 3,596,816 bytes, `worlds-b.png` 3,567,298, `characters.png` 2,919,306; world sheet B is 1536×1024 RGB. Homepage `dist/index.html:6` references the whole world sheet B for its MathQuest card.

**Expected/actual:** visually clear teaching art should load efficiently on school/mobile networks; actual source points to multi-megabyte PNG resources even where only one card/cell is visible. This establishes transfer opportunity, not a measured slow device result.

**Recommendation:** preserve the existing illustrations, make appropriately sized WebP/AVIF derivatives with a compatible fallback, and use a small dedicated homepage thumbnail. Split world sheets or supply per-world derivatives if a waterfall confirms unused cells download early; lazy-load later rooms/worlds. Audit older Garden room/sprite files for actual references before deleting any. Use visual comparison to protect compound-picture cues and transparent edges. **Owner:** Art & Audio + Developer. **Effort:** medium. **Closure:** record per-route first-load request bytes and a cold phone/emulated-network measurement after optimization, with visual regression checks.

### AA-02 — Major: typography can stay attractive without cosmetic third-party font requests

**Evidence:** Google Fonts imports appear in homepage `dist/index.html:2`, Story Builder `dist/index.html:2`, standalone Catcher `dist/style.css:1`, bundled Catcher `dist/letter-catcher/style.css:1`, MathQuest `dist/mathquest/style.css:1`. Existing fallback stacks are present. Garden already uses a local system rounded stack (`dist/index.html:2`); Mystery Rescue uses Trebuchet/Verdana (`dist/mystery-rescue/style.css:1`).

**Recommendation:** choose a small common system-font pairing or self-host an appropriately licensed font; preserve familiar game-specific colors/art. This removes an unnecessary network dependency and improves visual consistency. Do not add a consent popup merely to preserve cosmetic font imports. **Owner:** Art & Audio + Developer. **Effort:** small. **Closure:** request capture confirms no external font dependency and screens remain readable with fallback fonts. See SP-02 for data-flow limits; no ad tracking allegation is made here.

### AA-03 — Major: synchronize the intended phonics assets and make consonant playback dependable

**Evidence:** standalone Catcher `dist/audio-player.js:12–17` maps vowels to recorded clips and falls back on spoken examples. Line 13 maps consonants to text such as `buh`, `kuh`, `duh`, `puh`, `tuh`. Bundled `dist/letter-catcher/app.js:15` uses a different older TTS mapping, including `a:'ah'` and `o:'ah'`; it lacks the standalone recordings. The homepage routes to this bundled game (`dist/index.html:6`). Whether a particular device voice renders an inaccurate sound has **not** been listened to or measured here; source string spelling is not a phoneme recording guarantee.

**Recommendation:** first synchronize the full maintained build or route to the authoritative game. Then use teacher-reviewed recordings for phonemes as well as vowels, separating letter-name mode from sound mode. Avoid relying on synthesizer pronunciation of arbitrary consonant spellings; a recorded sound should model the intended phoneme rather than an extra spoken syllable where possible. Keep optional teacher-owned pronunciation clips, visibly adult-only, with easy clip removal and clear local-storage notice. Preserve visual word/letter cues and sound-off play. **Owner:** Art & Audio + Learning Designer + Developer. **Effort:** small for routing, medium for a reviewed recording bank. **Closure:** intended vowels/consonants checked by a teacher on Android/iOS/desktop, quiet mode unaffected, credits verified. Do not delete requested teacher customization without the owner's decision.

### AA-04 — Major: Piano's teaching target needs a non-color/non-canvas identity

**Evidence:** Piano `dist/piano/app.js:19` gives the instruction “Play the glowing key”; `app.js:40–42` draws note names/highlights on the roll and keys. `index.html:1` labels the canvas only “Falling musical notes.” The existing DOM piano keys have accessible note labels, and default practice waits for the player—good foundations. This issue matches Accessibility findings; it is not a new independent screen-reader test.

**Recommendation:** show/announce the required note or chord as text outside canvas, such as “C — hold” or “C + E together,” and retain distinguishable shape/position cues on notes. Let the user choose quieter visuals/reduced falling motion without losing the next-target information. Keep the current gentle synthesized sound system (`app.js:12–13`) and optional sound/volume controls; avoid adding heavy song audio files just to improve visual polish. **Owner:** Developer + Art & Audio. **Effort:** medium. **Closure:** a task can be understood from the note/chord text with color/sound disabled; screen-reader completion tested separately.

### AA-05 — Minor/Major by reading demand: strengthen secondary text rather than adding more decoration

**Evidence:** the Accessibility Reviewer computed Story Builder muted text at 3.801:1 and field-hint text at 3.271:1, and Sentence Bridge level descriptions at 4.094:1, below 4.5:1 for their reported normal-text cases. See `accessibility.md` for the exact foreground/background pairs, selectors and reproducible calculation. Story `dist/index.html:3,6` mixes body text, narrator copy and smaller labels; Bridge `dist/style.css` defines the secondary descriptive copy. These are source-based static color calculations, not screenshots sampled across all dynamic backgrounds.

**Recommendation:** darken instructional/helper text, keep reading tasks visually dominant, and establish a shared minimum body/helper size and contrast token. Preserve appealing illustration areas, but do not let low-contrast interface copy carry necessary directions. **Owner:** Art & Audio + Developer. **Effort:** small. **Closure:** remeasure all actual rendered states and verify large-text/mobile layouts.

### AA-06 — Major release-documentation gap: complete an asset and arrangement register

**Evidence:** no reviewed checkout has a complete `assets/LICENSES.md`. Partial existing provenance includes Catcher `dist/audio-credits.html:1–7`, MathQuest `dist/mathquest/assets/painted/prompts.json`, homepage README's generated-art notes, Garden `PICTURE-COMPOUNDS.md:5`, and Piano `dist/piano/songs.js:1,4` original/public-domain arrangement comments. Catcher's recordings are expressly CC BY-SA 3.0, outside the studio's narrower current CC0/CC-BY/self-made list, but credits do exist. This is not evidence of illegal audio use.

**Recommendation:** build one concise register with filename, author, tool/method, exact license, source and required attribution, covering generated art, recorded phonemes, song compositions and newly authored arrangements. Preserve the existing credits. Either use allowlisted/original audio or document an owner-approved asset-policy expansion after checking the actual obligations. Do not assume “traditional” is global rights clearance or that an audio license automatically relicenses the whole application. **Owner:** Art & Audio with Safety & Privacy. **Effort:** medium. **Closure:** distributed files map to real provenance entries and player/teacher credits are reachable.

### AA-07 — Minor: shared presentation rules should preserve useful differences between games

**Evidence:** Garden's system-rounded green layout, Story's purple Fredoka/Nunito layout, Bridge's Korean UI, Rescue's storybook Trebuchet layout, and Piano's compact stage are intentionally different implementations. There is no verified shared style-guide file. Garden `dist/index.html:11` stretches room art with `background-size:100% 100%`; the source's room backgrounds have a different aspect ratio from some responsive scene containers. Visual distortion is a risk to inspect, not a proven overlap or usability failure.

**Recommendation:** share home/settings/audio/pause labels, focus and text tokens, teacher-mode affordances and quiet-mode behavior; preserve each game's identity and Korean typography needs. Use aspect-ratio-aware room art or responsive derivatives after inspecting phone/tablet screenshots. Keep instructional text out of replacement artwork. **Owner:** Art & Audio + Developer. **Effort:** small/medium. **Closure:** compare representative screens at phone/tablet/desktop widths; teacher controls feel consistent without expanding menus unnecessarily.

## Game-by-game next improvements

| Game/page | Preserve | Best next art/audio change |
|---|---|---|
| Little Word Garden | Uniform illustrated-room identity, local fonts and selectable room/ending art | Compress/right-size five room backgrounds; check aspect ratio at narrow widths; retain crisp compound-picture clues. |
| Silly Story Builder | Lightweight assets, narrator personality and teacher avatar options | Improve helper-copy contrast; local-only voice option with visible fallback; familiar fictional-character suggestions instead of reliance on children entering names. |
| Little Letter Catcher | Small recorded vowel bank, quiet mode and adult pronunciation customization | Serve the maintained phonics build from the homepage; teacher-review a dependable consonant bank and finish audio-license documentation. |
| Sentence Bridge | Lightweight art-free sentence focus and readable Korean text | Strengthen level-description contrast; highlight meaningful phrase/word-order differences without making color the only cue; avoid adding decorative art around long sentences. |
| MathQuest | Original storybook worlds, visual worked examples and explicit enable-audio controls | Compress/split atlases as justified by request evidence; keep music quiet and distinct from clear Korean/English narration. |
| Piano Parade | Very small self-contained build, optional synthesized piano sound, default wait-for-you mode | Expose next note/chord as text/announcement and reinforce duration cues; fix functional pause problems before extra visual effects. |
| Mystery Rescue | Compact per-word image library, clear picture/clue focus, quiet mode and image cropping controls | Preserve per-item loading, crop clarity and text-free word pictures; avoid downloading all 260 item images initially if a future waterfall finds eager loading. Total library slightly exceeds budget but is not proof of slow initial load. |
| Homepage | Recognizable game cards and explicit game names | Replace full MathQuest atlas with a small card derivative; remove remote fonts; visibly route to the maintained Catcher version. |

## Handoff

Prioritize route/phonics correctness and readable learning cues, then lightweight image derivatives, then shared presentation/provenance work. No wholesale redesign or asset regeneration is needed to gain these improvements. Required follow-up evidence: real-device speech/audio, cold route loading, contrast/rendering across states, nonvisual completion and owner decisions for retained adult media features. Director owns status integration; Developer/Content/Learning specialists should coordinate only after an implementation request.
