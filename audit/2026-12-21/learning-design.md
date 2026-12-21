REVISE

# Retrospective learning and content review

Reviewer: Learning Designer. Date: 2026-12-21. Scope: seven existing games, their homepage, and the bundled Letter Catcher variant. This is a source-based audit, not a release certification or a child learning-gain study. No production files were changed.

The new studio learning specs, approved target reading levels and explicit 1–3-goal briefs do not yet exist for these imported games. Goals below are inferred suggestions, not approved curriculum claims. Existing code and copy were still reviewed rather than treating missing new paperwork as a reason to stop. No child playtests, spoken audio listening tests, live browser or native-device tests were performed by this reviewer. Mathematical/content sampling and pure-function checks do not establish every generated item is correct.

## Highest priorities

1. **LD-MQ-01 (Major, confirmed): MathQuest can call hinted performance “Secure.”** Fix the mastery dashboard before using it to judge independent learning. The gradual-progression engine already protects advancement from hinted answers; preserve that working feature.
2. **LD-SB-01 (Major, confirmed): Sentence Bridge discounts natural unlisted Korean translations.** Preserve its honest teacher-review message, but separate pending review from confirmed errors and support teacher adjudication before mastery/progression decisions.
3. **LD-LC-01 (Major, source-confirmed; audible result untested): Letter Catcher consonant sounds use TTS syllables such as `buh`, `kuh`, `tuh`.** Use reviewed pure-phoneme recordings and word-level grapheme maps; do not present letter names as long-vowel blending instruction.
4. **LD-WG-01 (Major, confirmed): Word Garden's short-sentence option mixes basic be verbs with present-perfect constructions.** Add concept/prerequisite filters inside the existing categories, without adding a new category or removing teacher choice.

## Per-game recommendations and evidence

### MathQuest

**Working strengths to keep:** bilingual explanations explicitly distinguish a place digit from its value (`dist/mathquest/engine.js:5`); original misconception-based reasoning examples are in `authored.js`; geometric models validate angle data; topic exclusions and worked support exist. `progression.js:10–11` excludes hinted first answers from its five-in-a-row advancement, with small overlapping practice bands in `progression-engine.js:19–24`. Do not replace this with a claim that no gradual progression exists.

**LD-MQ-01 — mastery evidence inconsistency**

- Evidence: `games/moons-game-corner/.sites-checkout/dist/mathquest/expansion.js:58–60` sets `log.hinted` but increments `a.firstCorrect` whenever `log.tries===1`, even with hints. At `expansion.js:84`, `record()` uses `firstCorrect/encounters` and labels a value at least 85% “Secure” once there are five encounters.
- Reproduction: run `node audit/2026-12-21/tests/learning/content-diagnostics.cjs`. The script isolates the actual `xTrack` function with five distinct questions, sets `xHintLevel=3`, and submits each correct answer first time. Actual output: encounters=5, firstCorrect=5, hintedCorrect=5, dashboardSecure=true. No independent answer was needed.
- Expected: “Secure” requires enough independent unhinted evidence, while assisted correct work remains positively recognized as practice progress.
- Repair: store `independentFirstCorrect` separately and show assistance/first-attempt/independent metrics accurately. Existing records lack sufficient per-encounter reconstruction: label old values as historical first-response accuracy, rather than silently treating them as independent mastery. Keep current progression hint handling.
- Owner: Game Developer with Learning Designer; QA regression uses the five-hinted-answer case.

**LD-MQ-02 — prerequisite ladder and transfer evidence (Minor, improvement).** Supplementary coordinate rotations use negative coordinates and symbolic rules even in some lowest-difficulty extension pools (`expansion-engine.js:15`; authored coordinate entries in `authored.js:22–26`). These are mathematically valid but assume skills beyond simple shape sliding. Mark extension prerequisites, offer a first-quadrant picture route before signed coordinates/formulas, and show a small worked visual before asking the symbolic response. The chosen Korean grade 4-1 mapping was not available as an approved source, so this is not a finding of curriculum-code noncompliance.

**Suggested goals per selected lesson:** identify a digit versus its place value; model and solve the selected arithmetic/geometry relation; independently solve a changed example and explain the relationship. Use at least two item forms so a repeated template is not the only evidence. The whole adventure contains too many topics to claim one aggregate mastery percentage.

### Sentence Bridge (standalone and identical homepage bundle)

**Working strengths to keep:** clear Korean instructions, three response modes, teacher-editable alternate answers, placement described as a starting recommendation rather than a diagnosis, and an explicit warning that unlisted advanced answers need teacher review. Reviewed model translations sampled here are generally natural; do not claim the bank still contains already-corrected `행복한다` forms.

**LD-SB-01 — acceptable word order is not counted as accepted**

- Evidence: `games/sentence-bridge/.sites-checkout/dist/engine.js:5,8` removes punctuation/spacing but still compares exact normalized strings. Bank item b035 at `dist/bank.json:662–681` is “I was happy at home last night.” Model: `나는 어젯밤 집에서 행복했어요.` A natural equivalent, `어젯밤 나는 집에서 행복했어요.`, returns false in the diagnostic script.
- Actual behavior from `app.js:18–19`: the game correctly says it may be another valid expression and asks for teacher review, but stores `correct:false`, increments total, and excludes it from session accuracy used for auto-advancement. There is no on-result teacher confirmation action; the teacher can add alternatives for future play.
- Expected: distinguish `correct`, `incorrect`, and `needs-review`; unresolved natural alternatives should not be asserted wrong or used to lower a mastery claim. Do not claim that every free translation can be judged locally with a finite phrase list.
- Repair: add a teacher “accept this translation” control that updates the current result and, optionally, the local alternatives. Preserve exact checks for unambiguous choice/gap modes. Avoid sending child answers to a language model/service by default.
- Owner: Content Writer/Korean teacher review + Game Developer.

**LD-SB-02 — generic hints and shallow diagnosis (Minor, confirmed).** There are 84 bank items but only two distinct hint strings (diagnostic output). Distractors are drawn from other bank translations according to English word length (`engine.js:9`), and gaps use arbitrary chunks (`engine.js:10`), rather than items representing the same tense/subject/negation mistake. Provide a subject/verb/time/place tag, targeted hints and minimal-pair translations, such as present versus past, so success reflects the taught distinction. Both correct and incorrect feedback currently reuse the same generic item hint.

**LD-SB-03 — assisted success equals independent success (Minor/Major if used as mastery).** `app.js:15,18,26` lets a learner reveal a hint and use the full word bank, but these actions do not alter the correct/total data passed to `nextStage`. Track hint/bank use and distinguish scaffolded progress from a short unassisted check. Do not remove the useful beginner support.

**Suggested goals:** identify who does what and when; construct a meaning-preserving Korean translation; distinguish a targeted English tense/negation contrast. Word count alone is not a complete measure of sentence complexity.

### Little Word Garden

**Working strengths to keep:** mixed 10-question Skill Practice is already implemented in `dist/assets/continuous-practice.js`; do not recommend adding it as though absent. Many feedback strings explain the actual contrast. Teacher switches already select skills, syllable counts and sentence lengths. Quantifiers and helping verbs live in Tricky words as the owner requested.

**LD-WG-01 — concept level does not follow sentence length**

- Evidence: `games/little-word-garden/.sites-checkout/dist/assets/skill-options.js:15–17` classifies sentence difficulty solely as up to 5, up to 8, or more words. `dist/index.html:78` puts `I ___ happy.`, `She ___ finished her work.`, and `I ___ seen that bird.` in the same Tricky words bank; diagnostics confirm all pass the “short” filter. Basic agreement, present perfect, passive progressive and past perfect occur in the same default bank.
- Expected: a teacher choosing a short/simple practice route should be able to exclude unfamiliar grammatical constructions without manually deleting items.
- Repair: tag the existing Tricky words entries by concept and prerequisite (basic be; simple do/does/did; quantity/countability; modal/base verb; perfect; passive). Offer optional concept switches/presets inside the current category, independently of text length. Do not add a new category.
- Owner: Learning Designer/Content Writer + Game Developer.

**LD-WG-02 — completion is not independent mastery (Minor/Major if used diagnostically).** `index.html:66` disables wrong choices and permits retries until the remaining correct answer earns a seal; `continuous-practice.js:8,15` summarizes ten completed questions. This is kind practice behavior, not evidence of ten independently correct responses. Keep retries but add local first-attempt/hint/concept counters and a brief unassisted retry with a changed sentence. Suggested goals: count syllables, classify the selected word in context, and choose a target grammar form. Limit each session to the learner's selected objectives rather than averaging unrelated skills.

### Little Letter Catcher (standalone and homepage bundle)

**LD-LC-01 — phonics playback is not a dependable model**

- Evidence: standalone `dist/audio-player.js:12–18` maps many consonants to `buh`, `kuh`, `duh`, `puh`, `tuh` and speaks those strings with a device TTS voice. Only short vowels have dedicated recordings. `dist/app.js:33` switches the nominal “sounds” setting to letter names outside short-vowel groups; `word-lists.js:58` defines that group check. The homepage bundle uses a separate older map at `games/moons-game-corner/.sites-checkout/dist/letter-catcher/app.js:15`.
- Expected: phonics instruction models the intended phoneme/grapheme without an added vowel and treats `ai`, `ee`, split vowels and irregular portions of words appropriately.
- Repair: reviewed pure-consonant recordings plus explicit word-to-grapheme/phoneme data; retain whole-word speech. Label a letter-name/spelling mode honestly until long-vowel/vowel-team phonics is implemented. Verify both accents chosen by the teacher and the exact audio on Android, rather than relying on TTS spelling.
- Basis: Education Scotland's official early-reading glossary says clear isolated sounds avoid the added schwa that impedes phonics; its guidance is relevant to the existing `buh`-style strings. Audible outputs vary by voice and were not listened to here.
- Owner: Art & Audio Director + Learning Designer/Developer.

**LD-LC-02 — scaffold fade and meaningful spelling review (Minor).** Standalone defaults at `app.js:4` show the written target and reveal the next letter. Good beginner scaffolding, but a completion score mainly demonstrates following/copying when both remain enabled. Keep that entry route and add an untimed listen/meaning-to-spelling review with next-letter reveal off, a changed word, and no lives lost. Keep speed/motor-control performance separate from spelling evidence.

**LD-LC-03 — source variants teach different material (Major consistency risk).** The homepage variant lacks the standalone extra word-group file and real vowel audio assets, so the homepage route cannot provide all the standalone long-vowel, vowel-team and sight-word practice. Choose an authoritative version and make navigation/versioning explicit before evaluating learner outcomes across both.

**Suggested goals:** select graphemes in spelling order; blend the selected phonics pattern; spell a new pattern-matched word without displayed-letter support. Motor catching is a control requirement, not itself literacy mastery.

### Silly Story Builder

**Working strengths to keep:** 20 stories at each of three levels (four adventures × five) already exist in `dist/stories.js`, with 12–15 unique word choices and coherent repeated character references. The story output is intrinsically connected to word choice and has value as supported creative language play.

**LD-ST-01 — no check of the supposed grammar skill (Major if presented as grammar mastery; optional creativity enhancement otherwise).** `games/silly-story-builder/.sites-checkout/dist/index.html:69–71` checks only that blanks are nonempty; “Surprise me” fills every choice for the learner. A noun typed into an adjective slot can still complete the story. Do not claim completion proves noun/verb/adjective identification. Keep creative freedom and the random example, but offer a “spot and change a describing word/action/noun” follow-up, guided category choices at Beginner, and an optional teacher review. This should not be a brittle dictionary that rejects unfamiliar creative words.

**LD-ST-02 — a/an uses spelling, not pronunciation (Minor, confirmed).** `index.html:71` chooses `a`/`an` from the first written vowel. User entries such as “unicorn” or “hourglass” produce `an unicorn`/`a hourglass`. Use curated suggestions with known article metadata plus a teacher override for open input; broad automatic English pronunciation cannot be solved by the current regex. This is an article-generation limitation, not a reason to remove free choice.

**Suggested goals:** identify a word's role in its sentence, select an appropriate base-form verb/countable noun, and revise one word while explaining the effect on meaning. Story completion and a grammatically reviewed submission should have distinct labels.

### Piano Parade

**Working strengths to keep:** untimed practice waits for the learner (`dist/piano/engine.js:8`, `app.js:40`), mouse/touch/keyboard note controls exist, and the catalog contains short graded arrangements rather than asking the learner to play a full classical work.

**LD-PP-01 — caught-note score is not duration/rhythm evidence (Minor; confirmed).** `games/moons-game-corner/.sites-checkout/dist/piano/engine.js:5–7` increments hits on onset, even if an early release later marks the hold missed. `app.js:36` reports `hits/total` as “notes caught.” A pure-function reproduction with one two-beat C held for 0.1 sec yields 100% notes caught and holdMiss=true. The phrase “notes caught” is literally correct, so this is not mislabeled pitch data; it is incomplete learning feedback. Show pitch onsets, completed holds and rhythm accuracy separately; use wait-for-you practice to learn notes and Rhythm mode to evaluate timing. Practice currently awards “Perfect!” independent of onset timing; call this “Correct note!” in waiting mode.

**Suggested goals:** locate a named key; coordinate the required chord; sustain note lengths or follow onset timing in the explicitly selected rhythm task. Avoid implying that moving to the next song demonstrates all three.

### Mystery Rescue

**Working strengths to keep:** clue reading/inference and vocabulary recognition can directly drive finding the mystery word. Teacher word aliases are supported, item rotation avoids immediate repeats, and the answer mode can be chosen for the audience.

**LD-MR-01 — unrelated challenge bank dilutes the target (Major design alignment concern, not a runtime bug).** `games/moons-game-corner/.sites-checkout/dist/mystery-rescue/data.js:3` includes 46 generic syllable/spelling/grammar questions; `app.js:35,43` explains that answering those earns zoom-outs toward a different vocabulary word. If the goal is vocabulary inference, make challenges analyze the mystery's own sound, feature, category or word structure instead of using disconnected grammar as a payment. If the teacher selects mixed grammar review as the purpose, say so and track that evidence separately. Do not claim that recognizing a picture proves a grammar goal.

**LD-MR-02 — richer semantic clues and outcome labels (Minor).** In `data.js:2`, many five-clue sets end with the known category, number of letters and first letter, rather than additional meaning. Preserve those as optional spelling scaffolds but add discriminating meaning-based clues and misconception-linked sibling choices. With default six guesses and four answer options (`data.js:4`, `engine.mjs:16`, `app.js:47`), exhaustive choice elimination can eventually rescue every word. Keep safe retries, but summarize first unassisted identification separately from “rescued after help,” and use a changed example for vocabulary evidence.

**Suggested goals:** combine two meaningful clues to identify an object; distinguish it from related objects; retrieve/spell its word at the teacher-selected level. No learning-gain claim is established without a supervised playtest.

### Homepage

The homepage is a launcher, not an additional learning game. Help a teacher choose by skill/prerequisites/session length and show which Letter Catcher version opens. The source distinction matters more than adding visual rewards. Keep a one-click route back to each selected game.

## Checks, sources and handoff

Diagnostic command: `node audit/2026-12-21/tests/learning/content-diagnostics.cjs`. All diagnostics completed. They intentionally report current limitations; they are not a release PASS and do not cover browser behavior. The script executes actual isolated pure functions or data definitions in Node, with controlled state.

Primary teaching reference, opened 2026-12-21: Education Scotland, *Learning to read in the early years: Glossary*, https://education.gov.scot/resources/learning-to-read-early-years-plr/glossary/ (schwa and clear isolated sounds). DfE reading-framework overview also checked: https://www.gov.uk/government/publications/the-reading-framework-teaching-the-foundations-of-literacy . These provide teaching rationale, not evidence that this build improves a child's learning. No curriculum code or Korean curriculum alignment has been invented.

Next owners: Game Director prioritizes the confirmed mastery and phonics findings; Content Writer checks Korean variants and conceptual item tags; Game Designer plans skill-connected challenge changes; Developer implements only after the owner's change request. Learning Analyst should distinguish actual code evidence, simulations, practice completion and real-child effectiveness.

## Frozen inputs

Input file SHA-256 values are enumerated in `audit/2026-12-21/fingerprints.json`; report scope uses these exact repository snapshots.

| Repository | Git commit | SHA-256 source fingerprint |
|---|---|---|
| little-letter-catcher | 83de5689d3871cb68a8a458eb2997eabfb9a039e | 311e1eea0f999b84c94a6a75eed8c8f649c49e12250242e7f68c2540b8261a72 |
| little-word-garden | a96dc670dd8d28f1b5b12c5609d1ab335d041da6 | f0d506bd0e149d25f0334d9225b6f0344051428eeb29c854a919b769030377a6 |
| moons-game-corner | 5ee225592367771965e24b379232dca08f9be78d | 20d8ee30ddd435e0d6d8c33d3663be0a8c798ab5eec5357ea973b5e2f658309d |
| sentence-bridge | fa4794e887300edcc172dd6fbc0d42976b2a8bd0 | dff91ea3edf8eb2db67c3d599729e720d0cff51ca54d1377f9065ed0b89fa937 |
| silly-story-builder | 1f637619c6a2e8d0bafd5a0e824e17d0b9c6b0a6 | 175416c09fb2e60d946a6be226d12042525d190740933342d2b7e23a578023ad |
