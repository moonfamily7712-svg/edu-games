REVISE

# Learning effectiveness review

Role: Learning Analyst. Date: 2026-12-21 (Asia/Seoul). Scope: seven existing games, both Letter Catcher implementations and the homepage. **This is a source-based design/evidence review, not a real-child learning or enjoyment study.** No production code, content, saved learner data or deployments were changed by this reviewer.

## Conclusion

All seven games contain useful opportunities to practise a skill. The most valuable improvements are to make the evidence honest, protect the quality of the language models, and keep the learner's action tied to the intended objective. Current completion, scores and dashboard labels cannot all be treated as independent mastery. They should not be combined into one cross-game learning percentage.

Most urgent learning changes:

1. Fix MathQuest's dashboard so five hinted answers cannot be labelled **Secure**, while preserving its already-correct hint-aware gradual progression.
2. Treat Sentence Bridge's unlisted free translations as **needs teacher review**, not confirmed errors; improve distractors so success requires the targeted meaning distinction.
3. Deliver the maintained Letter Catcher from the homepage, then distinguish spelling/phonics skill from visual copying and motor catching.
4. Keep supportive retries, but report **completed with help** separately from an independent changed-item check. Do not remove hints merely to make a score look cleaner.
5. Add a small revision/explanation activity to Story Builder and connect Mystery Rescue's zoom challenges to its actual mystery word.

QA's existing 24 scripts passing is useful correctness evidence, not proof that children learn. The coordinator's browser smoke review is useful interaction evidence, not a completed learner trial. No measured learning gains, motivation rates or difficulty success rates are available.

## Reviewed versions and evidence

Exact file SHA-256 values for source/content/assets are in `fingerprints.json`. The table below pins each repository; findings apply to these snapshots only. Reports consulted are listed with hashes at the end. The final synthesis also incorporates the completed Game Designer, Content Writer and Art & Audio reports, with their evidence limits preserved.

| Repository | Reviewed commit | Aggregate source SHA-256 |
|---|---|---|
| little-letter-catcher | 83de5689d3871cb68a8a458eb2997eabfb9a039e | 311e1eea0f999b84c94a6a75eed8c8f649c49e12250242e7f68c2540b8261a72 |
| little-word-garden | a96dc670dd8d28f1b5b12c5609d1ab335d041da6 | f0d506bd0e149d25f0334d9225b6f0344051428eeb29c854a919b769030377a6 |
| moons-game-corner | 5ee225592367771965e24b379232dca08f9be78d | 20d8ee30ddd435e0d6d8c33d3663be0a8c798ab5eec5357ea973b5e2f658309d |
| sentence-bridge | fa4794e887300edcc172dd6fbc0d42976b2a8bd0 | dff91ea3edf8eb2db67c3d599729e720d0cff51ca54d1377f9065ed0b89fa937 |
| silly-story-builder | 1f637619c6a2e8d0bafd5a0e824e17d0b9c6b0a6 | 175416c09fb2e60d946a6be226d12042525d190740933342d2b7e23a578023ad |

Direct source inspection included the actual answer/feedback/progression paths in Garden, Story Builder, Bridge, Catcher, MathQuest, Piano and Mystery Rescue. I inspected and reran `node audit/2026-12-21/tests/learning/content-diagnostics.cjs`; it corroborated the existing Learning Designer findings. This is a repeated audit diagnostic, not a new independent child experiment.

Diagnostic results: five first responses after hints gave `encounters=5, firstCorrect=5, hintedCorrect=5, dashboardSecure=true`; a natural reordered Korean answer returned false; one short-held long Piano note had `hits=1,total=1,holdMiss=true`; Garden's short bank includes both `I ___ happy.` and `I ___ seen that bird.`; Story completion validates nonempty blanks and there are 20 stories at each of three levels.

## Goal-by-goal alignment and practical changes

Goals below are **retrospective suggestions**, not approved specifications or curriculum certification. A teacher should select 1–3 per session, with appropriate prerequisite knowledge. Separate supported practice from an independent, changed-item follow-up.

| Game | Observable suggested goals | What the core action establishes now | Best next learning improvement |
|---|---|---|---|
| Little Word Garden | Count syllables in a new word; identify a word's role in context; choose the selected grammatical form | Choices, spelling and syllable actions directly practise selected skills. However, retries can eliminate alternatives and still earn a seal; ten completed items are not ten first-attempt correct items. | Retain existing mixed/single Skill Practice; add concept tags/presets within Tricky words, first-attempt/help flags and a short changed-item check. Keep short text and simple grammar as separate filters. |
| Silly Story Builder | Supply a word for a stated role; explain its effect in the resulting sentence; revise one word for meaning or grammar | Creating a story directly uses choices, but the game validates only nonempty input. “Surprise me” can create a complete story without identifying a grammatical category. | Keep surprise examples/creative freedom, then ask the learner to choose and revise one noun/action/describing word. Beginner category chips/examples should support independent choices. Label completion as story creation, not grammar mastery. |
| Little Letter Catcher | Select graphemes in spelling order; blend the selected pattern; spell a new pattern-matched word without shown spelling | Guided defaults show both target word and next letter, so a learner can succeed by matching/copying. Moving a basket tests visual/motor control as well as literacy. The hub variant is older and has duplicate completion. | Make one maintained route; retain the gentle scaffolded entry, then offer an untimed, no-next-letter transfer task. Use reviewed phoneme/grapheme audio, and score spelling separately from falling-letter speed. |
| Sentence Bridge | Identify agent/action/time/negation; select a meaning-preserving Korean translation; create and revise a translation | Choice/gap modes give objective local checks; advanced responses use a finite list. Word-length-matched unrelated distractors can be solved by matching one noun rather than the sentence relation. | Use contrastive same-vocabulary distractors, specific hints, a pending-review state and teacher adjudication of current advanced answers. Scaffold use should not be indistinguishable from unaided evidence. |
| MathQuest | Identify digit versus place value; solve/model the chosen lesson relation; solve a changed example independently | Many tasks require actual arithmetic/geometry; existing tests and browser example are strengths. The progression wrapper correctly excludes hint-assisted answers. A separate dashboard still counts hinted first responses towards Secure. | Correct the dashboard numerator/legacy labels; retain current progression and worked support. Use a changed visual or representation before drawing an independent-transfer conclusion. |
| Piano Parade | Locate a key; play a specified chord; sustain duration or follow timing in the selected mode | Practice waits for the learner and supports pitch/key learning. “Notes caught” counts onsets, not successful holds; practice Perfect is not rhythm evidence. | Preserve wait-for-you practice; separately show correct keys, completed holds and rhythm timing. Fix pause/hold and Space-key defects before interpreting performance. Expose a named target note/chord beyond glow. |
| Mystery Rescue | Combine clues to identify a word; distinguish related objects; retrieve/spell its name | Clue inference and naming are well aligned. Unrelated grammar quizzes currently buy picture zoom-outs; brute-force choice elimination can still lead to a rescue. | Make zoom challenges use this mystery's meaning/sounds/word structure. Keep help/retries, but separate first unassisted identification, assisted discovery and spelling in the summary. |

The homepage is a launcher, not an eighth learning game. Its strongest learning improvement is opening the intended current build and telling teachers the skill, prerequisites and suggested session length. Compare results only from the same version and task mode.

## Priority findings, evidence and closure tests

### LA-01 — Major, confirmed — MathQuest labels assisted answers as secure knowledge

- Source: `games/moons-game-corner/.sites-checkout/dist/mathquest/expansion.js:58–60,84`; compare the working hint exclusion in `dist/mathquest/progression.js:11`. Cross-reference LD-MQ-01.
- Actual: the executed diagnostic's five correct first responses after level-3 hints increment firstCorrect to5 and meet the dashboard Secure rule. This is not a claim that advancement ignores hints: the progression wrapper handles them separately and correctly.
- Expected: assistance is successful practice, while a secure/independent claim requires enough independent evidence.
- Repair/owner: Developer + Learning Designer add an independent-first-correct field, surface help separately, and label historical aggregate data honestly where hints cannot be reconstructed.
- Closure: the five-hinted case cannot show independent Secure; five unhinted cases update the independent field; a mixed case preserves meaningful progress and does not unexpectedly erase old saves. A teacher approves the displayed interpretation. A small task count alone is not a validated mastery instrument.

### LA-02 — Major, confirmed logic plus linguistic judgment — Bridge's pending review is included as failure

- Source: `games/sentence-bridge/.sites-checkout/dist/engine.js:5,8–12`, `dist/app.js:18–20,27`; item b035 `dist/bank.json:662–681`. Cross-reference LD-SB-01/02.
- Actual: model `나는 어젯밤 집에서 행복했어요.` accepts only listed normalized forms. Natural reorder `어젯밤 나는 집에서 행복했어요.` returns false. The UI responsibly says it may be another valid expression, but correct:false affects total/session accuracy and automatic progression. Arbitrary unlisted advanced responses are not necessarily correct; they need review.
- Expected: pending teacher review remains distinct from known incorrect and is not a confident negative learning judgment.
- Repair/owner: Developer + Content Writer/teacher create correct/incorrect/needs-review states, teacher accept/reject for the current result and optional local variant updates. Preserve local checking rather than adding a remote answer service by default.
- Closure: approved reorder updates the current session appropriately; invalid tense/negation is not broadly accepted; unresolved responses are shown honestly; no named/typed answers leave the device automatically.
- Related improvement: choose distractors differing in the intended subject/tense/negation. The coordinator actually saw “Kids play games.” contrasted against unrelated birds/happiness/bag sentences. Those are valid beginner vocabulary choices, but not evidence that all sentence meaning was processed.

### LA-03 — Major consistency, confirmed — Letter Catcher outcomes depend on entry route

- Source: homepage `games/moons-game-corner/.sites-checkout/dist/index.html:6`, hub `dist/letter-catcher/app.js:15,25`, maintained standalone `games/little-letter-catcher/.sites-checkout/dist/app.js:33,39–54`; see QA-001 and variant-comparison.json.
- Actual: the homepage variant differs, lacks newer word/audio files and can count one accepted word twice in QA's shipped-code reproduction. Standalone has the corresponding duplicate guard. Its default shown word/next-letter support also means points can reflect visual following rather than recall.
- Repair/owner: Director selects authoritative implementation, Developer/QA align routed build; Learning Designer/Art & Audio validate phoneme/grapheme models and provide optional untimed transfer after supported play.
- Closure: one word creates one learning result; actual homepage journey uses expected reviewed sound/list data; a supported completion is labelled as practice. Do not assume re-pointing to a different origin preserves locally saved teacher settings.

### LA-04 — Major if used as mastery, otherwise improvement — Success after help is useful practice, not independent evidence

- Source: Garden `dist/index.html:66` and `dist/assets/continuous-practice.js:9–18`; Catcher defaults `dist/app.js:4`; Bridge hint/word-bank handling `dist/app.js:18,27`; Mystery `dist/mystery-rescue/engine.mjs:16` and `app.js:47`.
- Actual: Garden disables wrong alternatives until a correct choice earns a seal; Mystery choice mode can exhaust alternatives; Catcher can reveal the next letter; Bridge's hints/bank do not alter accuracy/progression treatment. These are intentional scaffolds, not automatically defects. Current Garden summary says “completed,” which is accurate and should be retained.
- Repair/owner: Designer/Analyst define practice completion, first response, assistance and a brief changed-item check separately. Do not award a new mastery badge merely for replaying the same exposed answer.
- Closure: supported success remains celebrated; first-attempt and assistance counts are accurate; a changed task can be attempted independently; no punitive lockout or forced timer is introduced.

### LA-05 — Major design alignment opportunity — Story completion can bypass the advertised grammar skill

- Source: `games/silly-story-builder/.sites-checkout/dist/index.html:69–71`. Cross-reference LD-ST-01.
- Actual: nonempty blanks or fully automatic Surprise me words produce a finished story, with no check that a chosen word fits the requested grammatical role. This is a reliable bypass of a **grammar-mastery interpretation**, but not a flaw in a game whose explicit goal is creative story making.
- Repair/owner: Game Designer/Content Writer add a short “find and change one describing/action/naming word” activity, guided choices at Beginner and a human review path for open creative language. Do not implement a fragile dictionary that rejects valid unfamiliar words.
- Closure: completion and grammar-review labels differ; an automatically generated example is not scored as independent; learner can make one supported revision and explain its effect. Known a/an pronunciation exceptions should be reviewed as content, not taken as evidence of learner error.

### LA-06 — Minor metric issue plus Major interaction defects — Piano separates pitch, duration and rhythm poorly

- Source: hub `dist/piano/engine.js:5–8`, `app.js:36,38,40,42`; QA-002 and coordinator browser-smoke.md.
- Actual: early release can mark a hold missed after hits has increased; “100% notes caught” remains onset-only. Practice Perfect is based on correct note and is not a timing judgment. The pause bug can manufacture an error unrelated to skill; Space on a focused piano button pauses instead of activating it in the coordinator's browser test.
- Repair/owner: Developer fixes pause/keyboard first; Designer/Analyst show separate key, hold and rhythm measures and mode-appropriate feedback (“Correct note” in waiting mode). Accessibility Reviewer provides non-glow target cues.
- Closure: using pause does not lower results; correct onsets with short holds have separate honest values; rhythm claims only arise in rhythm tasks; target note/chord can be identified without vision/color alone.

### LA-07 — Major design alignment opportunity — Mystery clues should earn their own reveal

- Source: hub `dist/mystery-rescue/data.js:3`, `app.js:35,43,47`, `engine.mjs:16–17`; coordinator observed a vehicle mystery rewarding a parts-of-speech question about bird.
- Expected/repair: if vocabulary inference is the session objective, earn a zoom-out by analyzing this word's category, clue, initial sound, syllables or spelling pattern. Keep teacher-selected mixed review if intended, but name it explicitly and maintain separate evidence. Add semantic sibling alternatives rather than random objects when discriminating meaning is the goal.
- Closure: teacher can identify which goal each reveal task practices; a correct unrelated grammar answer is not reported as knowing the mystery vocabulary; assisted rescues remain positively described without becoming independent word mastery.

## Hypothetical learner walkthroughs

These are **reasoned scenarios from source**, not observed children, usability test results or statistical predictions. They identify what a supervised test should examine.

| Game | Struggling learner scenario | Typical learner scenario | Advanced learner scenario |
|---|---|---|---|
| Garden | Uses elimination and completes a seal; may confuse perfect auxiliaries in a short-text bank | Benefits from varied practice but cannot tell which concept needed help | Exhausts supported choices quickly; needs targeted conceptual stretch rather than longer text only |
| Story Builder | Needs examples to tell a noun from an adjective and may choose Surprise me | Enjoys seeing personal word choices in context; a revision prompt could deepen use | Can write all fields quickly but gets no meaningful language-quality challenge or revision goal |
| Letter Catcher | Can know the word but miss its moving letters; optional slow/no-lives still requires catching | Copies next-letter cues successfully; transfer is unknown | Can follow quickly, yet extra speed mostly tests motor skill rather than richer spelling patterns |
| Bridge | Needs a targeted time/subject hint rather than one of two generic hints | Can solve by one shared noun when other options are unrelated | Writes a correct alternative word order and is diverted to review while automatic accuracy falls |
| MathQuest | Benefits from worked visual/hints; dashboard may overstate independent security | Existing gradual band progression supports the next step | Needs unfamiliar representations/extension prerequisites instead of only more examples of the same form |
| Piano | Wait-for-you mode helps find a key, but a pause or Space conflict can penalize/interrupt | Can locate notes and progress, while sustained duration still needs separate feedback | Chords and holds add genuine challenge, but onset-only accuracy hides the distinction between advanced skills |
| Mystery Rescue | Can request help and guess successfully; meaningful clue discrimination remains uncertain | Combines clues, but unrelated quizzes interrupt the investigation | Needs subtle sibling distinctions/word-structure challenges rather than more unrelated review questions |

Enjoyment is unknown for every row. A child may prefer variety or teacher-led cooperation; source alone cannot establish boredom, pressure, retention or a 70–85% success rate. See playtest-plan.md for an efficient way to collect this evidence without identifying children.

## Cross-specialist refinements

The completed Game Designer, Content Writer and Art & Audio reports support the recommendations above. Preserve the owner-requested classroom complexity and customization: use optional student presets/steppers rather than deleting story blanks, teacher modes, avatars or MathQuest exploration. A teacher-led creative activity and independent practice have different demands.

The coordinator subsequently smoke-checked all seven games, including Garden's existing ten-question Tricky words practice and its specific piece/peace feedback, a maintained Catcher non-CVC target, and Story Builder's visible “a honest penguin” article error. These are concrete examples and useful source corroboration, not complete game/device playthroughs. In particular, the Story article is the program's error, not evidence that the child supplied the wrong adjective. The word should remain a valid creative choice; improve article metadata or human override.

Art & Audio measured large Garden room and MathQuest atlas payloads. Loading friction could prevent reaching the learning action, but no cold-load phone timing or resulting learning loss is established. Compress targeted assets before adding more rewards/art, and measure whether actual route startup improves. Accessibility barriers likewise can confound apparent learning errors; a child unable to control a basket or identify a visual-only note target must not be reported as lacking literacy or music skill.

## Minimal local evidence plan

Default to in-memory, nonidentifying per-session summaries. Do not add analytics, cookies or external sinks. Retain/export only if the owner explicitly chooses that workflow after the privacy review. Suggested fields: game/build, item/goal/concept ID, task mode, first-response outcome (`correct/incorrect/needs-review`), assistance flags and eventual completion. For Piano add onset/hold/timing outcomes; for Catcher keep motor misses separate from spelling mistakes. Coarse elapsed-time buckets are optional and should not become a speed goal.

Do not log names, free-text translations/stories, teacher media, IP/device IDs, exact timestamps or persistent learner/session identifiers. A random ID can still be a persistent identifier; it is unnecessary here. Teacher-reviewed task sheets can use aggregate tick counts. For small classes, avoid reporting categories that could identify one child.

Useful measures: first independent changed-item success; which misconceptions occur before help; whether the child can explain/correct a new example; whether errors came from controls/reading rather than the target skill; and voluntary replay choice with a neutral invitation. Report the actual denominator, assistance and pending-review count. Small before/after samples show a signal to investigate, not causal proof that the game taught the skill.

## Limits, verdict and handoff

**Verdict: REVISE.** This means current design/evidence issues need attention before making the promised independent-learning claims. It is not a conclusion that every game lacks value or must be removed. Existing math/answer checks, helpful feedback, untimed Piano mode, editable teacher support and varied content are strengths to preserve.

Missing: approved per-game goals/age/prerequisite specs; real child/teacher playtests; direct reading/phonics audio evaluation; full physical touch/keyboard/screen-reader completion; delayed retention/transfer; matched pre/post data; actual item response data and statistical power. Browser smoke observations cannot fill these gaps. No current item difficulty percentages, unused-distractor rates or learning effects were fabricated.

Next owner: Director compiles ranked changes with the other specialists. Developer/Content/Design should implement only within a subsequent authorized change scope; QA rechecks fixes and revised learning evidence on the new fingerprint. No source or release approval is granted by this report.

## Consulted report fingerprints

- `scope.md`: SHA-256 `faa6196b924315c2768cacb329a26595ba53c568d1bda958cc23d628111b774a`.
- `qa.md`: SHA-256 `b44da40f85c26c7fe2ab61c92858acc967f58dc39a6834a78f08dbbb9c7a1cbb`.
- `accessibility.md`: SHA-256 `0880168d37a812ad94c0127b0c257e0f1f20e4b3038360aabba1609b7c8bc5e6`.
- `safety-privacy.md`: SHA-256 `2b58dc430951776e6b923bf411afd2f8576ea2441f8d4ba841e56f5e96e75470`.
- `developer.md`: SHA-256 `20f3a07a1e4fd1d8371ea5fc84c4eb7acb29f3220e09a6dcb6e9c857cf90d388`.
- `learning-design.md`: SHA-256 `2e1742c47fbfca4e12ac88f81942d42ba78e2c48055df0c29dcce1fc81e05509`.
- `game-design.md`: SHA-256 `10d51957031ed1053abf3cd2b2bc6aee48380df56bbc74beac78d6cb07c68d29`.
- `content.md`: SHA-256 `ba7b003c72a24c11649805c1210c86d331dcc9f171bced878a7e093b4a1edd9a`.
- `art-audio.md`: SHA-256 `0c81c38c9a723d590f8a828292613ad593e76b7029927e50361f7514494eb5c2`.
- `browser-smoke.md`: SHA-256 `84bbd403ad64cbb96146ad7835bf575cfc1055d85c66d366f0039fd076be7406`.
