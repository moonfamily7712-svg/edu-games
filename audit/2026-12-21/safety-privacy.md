FAIL

# Safety and privacy source review

Review date: 2026-12-21 (Asia/Seoul). Scope: existing source only, seven games, homepage, and bundled/standalone variants. This is a studio-contract review, not a legal-compliance certification or a finding that any child data has been transmitted. Production files were not changed. No live-site logs, network capture, host policies, real child sessions, microphone recordings, or exported personal data were examined.

## Version and evidence

| Repository | Reviewed commit |
|---|---|
| Sentence Bridge | fa4794e887300edcc172dd6fbc0d42976b2a8bd0 |
| Little Letter Catcher | 83de5689d3871cb68a8a458eb2997eabfb9a039e |
| Moon’s Game Corner, including MathQuest/Piano/Mystery Rescue and bundled games | 5ee225592367771965e24b379232dca08f9be78d |
| Silly Story Builder | 1f637619c6a2e8d0bafd5a0e824e17d0b9c6b0a6 |
| Little Word Garden | a96dc670dd8d28f1b5b12c5609d1ab335d041da6 |

Input rules: `AGENTS.md`, `studio/POLICY.md`, `.claude/agents/safety-privacy-reviewer.md`. The audit-wide `fingerprints.json` records the frozen source. `privacy-source-evidence.json` records matching file SHA-256 hashes and source line numbers for this review's automated source scan. Commands included Python traversal of every dist `.html/.css/.js/.mjs` file and targeted numbered source reads. The scan found five Google Fonts import locations, two relative fetch locations, two teacher microphone locations, fourteen speech-construction locations, and seventeen storage-write locations. Counts are source locations, not runtime requests or exhaustive semantic proof.

## What is already good

- No account creation, advertising integration, chat, geolocation API, camera request, application analytics sender, or explicit remote POST/WebSocket/beacon sink was found in the reviewed application source.
- The two fetch call sites load Sentence Bridge banks by relative URL. They are not evidence of off-site answer transmission.
- Main progress and teacher edits are stored locally. Piano uses synthesized tones rather than loading song recordings.
- Mystery Rescue validates imported picture/background/avatar values against embedded PNG/JPEG/WebP data URLs (`dist/mystery-rescue/engine.mjs:29,33`), so arbitrary external artwork URLs are rejected. Story Builder similarly restricts narrator images (`dist/narrator.js:7–11`).
- Story Builder escapes player words before displaying stories (`dist/index.html:71`). Fictional writing is not equivalent to a chat or public sharing platform.
- No payment, loot box, external sharing feed, or paid currency purchase was found. MathQuest's market exchanges earned in-game materials, not money (`dist/mathquest/expansion.js:88–90`).

## Per-project result

These are provisional source-review verdicts under the new shared studio rules. They do not imply the existing hosted games were previously approved under those rules.

| Game/page | Verdict | Principal improvement |
|---|---|---|
| Little Word Garden | FAIL for uncompleted studio gate | Document asset provenance; make voice locality explicit; retain existing teacher customization with a clear local-data notice. No app data sender found. |
| Silly Story Builder | FAIL | Remove external font calls; use fictional character names and local-only speech for player-created stories; document image handling. |
| Little Letter Catcher, standalone and bundled | FAIL | Decide/document teacher-only microphone and media exception, default to no recording, add local-data removal, remove external fonts, reconcile audio-license policy. |
| Sentence Bridge, standalone and bundled | FAIL | Replace actual-name prompt/persistent named profiles with anonymous slots; make deleting/exporting learner records explicit. |
| MathQuest | FAIL | Remove external font calls; document generated art and local avatar/progress handling; provide a clear whole-game erase control. |
| Piano Parade | FAIL for incomplete provenance/hosting checks | Minimal app privacy surface; add asset/song arrangement register and a clear best-score reset. No extra data collection found. |
| Mystery Rescue | FAIL for policy alignment and incomplete provenance/hosting checks | Keep teacher-only image/custom-lesson controls distinct from student play; explain local retention, exports and speech locality; complete asset register. |
| Moon’s Game Corner homepage | FAIL | Remove Google Fonts calls; add a clear parent/teacher privacy and credits entry, accurately describing each game's separate storage/origin. |

“FAIL for incomplete gate” is not a claim of a discovered malicious feature. Required evidence and policy conflicts remain unresolved; only the owner can accept a precisely scoped safety/privacy exception.

## Findings and proposed improvements

### SP-01 — Major: Sentence Bridge invites a real name and retains named learning records

**Observed:** `games/sentence-bridge/.sites-checkout/dist/index.html:2` labels an input `내 이름` (“My name”). `dist/app.js:10` uses that value as the profile key, saves it as `lastName`, and invokes local persistence at line 6. Home reads names and scores at line 11. `exportBackup()` at line 26 serializes the full state, including profile names and learning records. The bundled `games/moons-game-corner/.sites-checkout/dist/sentence-bridge/` has the same behavior.

**Reproduction from code:** enter a name, begin/continue practice, reload, or use teacher Export. The state-writing paths retain the name or include it in a local download. No upload endpoint was found; the sharing exposure is a named record left on a shared browser or carried in a downloaded backup.

**Expected under studio rules:** no player names; minimal nonidentifying progress.

**Recommendation:** anonymous visual learner slots or “this device” progress by default. If multiple slots are necessary, use game-generated labels without a real-name field. Provide individual/all-record deletion, optional session-only mode for classroom devices, and export content/settings separately from learning records. Clearly label any deliberate record export and prevent accidental inclusion.

**Owner:** Developer with Learning Designer; owner decides whether an existing named-classroom-profile feature is truly required. **Evidence type:** high-confidence source finding, not a confirmed server leak. **Rule:** studio/POLICY.md no-names/local nonidentifying-progress contract; legal applicability requires data-flow and jurisdiction review.

### SP-01B — Major policy mismatch, lower exposure: Catcher also invites a player name

**Follow-up prompted by root browser smoke:** both standalone `games/little-letter-catcher/.sites-checkout/dist/index.html:1` and bundled `games/moons-game-corner/.sites-checkout/dist/letter-catcher/index.html:1` show “Your name” with a `playerName` text input, default “Little explorer.” Root observed the standalone welcome screen; no real child name was entered.

**Verified data flow:** the only JavaScript use of `playerName` in each variant is escaped interpolation into the local completion message: standalone `dist/app.js:56`; bundled `dist/letter-catcher/app.js:26`. The source does **not** add this field to `cfg`, presets, localStorage, a backup, speech output, or a network payload. The field therefore has a materially narrower exposure than Bridge's deliberately persisted named profiles. Browser form-state restoration and shared-screen visibility were not tested; no actual personal-information transmission is established.

**Recommendation:** remove the player-name input and keep “Little explorer,” or replace it with a small choice of invented explorer titles/avatars. The existing character selector already provides personalization without inviting identifying text. This is a direct mismatch with the studio no-player-names default, rather than evidence of server-side collection. Developer owns the repair; preserve completion scoring and teacher configuration.

### SP-02 — Major: external Google Fonts calls contradict the quiet-network default

**Observed locations:**

- `games/silly-story-builder/.sites-checkout/dist/index.html:2`
- `games/little-letter-catcher/.sites-checkout/dist/style.css:1`
- `games/moons-game-corner/.sites-checkout/dist/index.html:2`
- `games/moons-game-corner/.sites-checkout/dist/letter-catcher/style.css:1`
- `games/moons-game-corner/.sites-checkout/dist/mathquest/style.css:1`

**Reproduction:** a normal online page load evaluates these CSS imports and ordinarily requests the remote stylesheet; it may then request font files depending on use, browser and cache. Live transmission details were not captured. These are unnecessary external requests, not proof of ad tracking.

**Recommendation:** prefer the existing system-font fallback or self-host appropriately licensed font files. A future runtime network check should allow only the documented first-party static resources. Do not add consent dialogs just to keep cosmetic font calls.

**Owner:** Art & Audio Director/Developer. **Rule:** studio/POLICY.md no external fonts/third-party runtime dependencies by default. External requests also need review of what the receiving service sees; no specific Google data-retention claim is asserted here.

### SP-03 — Major, strongest for Story Builder: browser speech is not guaranteed to stay on-device

**Observed:** no reviewed source checks `SpeechSynthesisVoice.localService`. Story Builder selects the requested/default English voice without checking locality (`dist/speech.js:47–53,67–74,97`), then sends `storyText()` including player-entered words to speech (`dist/index.html:71`; `dist/speech.js:100–102`). Garden selects arbitrary saved browser voices (`dist/index.html:138–141`). Sentence Bridge reads bank text (`dist/app.js:13`); Catcher uses browser word/consonant speech (`dist/audio-player.js:10–17`); Mystery Rescue reads teacher-configured text (`dist/mystery-rescue/app.js:19,68`). MathQuest voice settings similarly enumerate available voices (`dist/mathquest/adventure.js:52`).

**Risk, not observed leak:** some browser/OS voices may be remote. A browser-provided API is not sufficient evidence for “no text ever leaves the device,” especially with a player-created story or personalized narrator. Fixed bank text has less content sensitivity but still needs an honest service description.

**Recommendation:** default to an explicitly local voice (`localService === true`), clearly label locality and unavailable-local-voice fallback, and retain silent/visual play or first-party recordings. Do not silently fall back to a remote voice when no local one exists. If remote speech is deliberately retained, review/approve that outside service and explain its data flow first. For Story Builder, rename “A person’s name” to “A made-up character name,” offer fictional suggestions, and remind players not to enter private information; do not remove the core writing mechanic merely because it uses text.

**Owner:** Developer/Content Writer; owner approval only if remote service use is wanted. **Rule/source:** studio external-player-data approval contract; Web Speech API voice attributes distinguish local and remote synthesizers [S5]. No device-specific remote voice was tested.

### SP-04 — Major policy mismatch: teacher uploads and microphone tools need an explicit adult workflow

**Observed:** standalone Catcher's PIN gate and initial setup are at `dist/app.js:144`; uploads resize images locally at lines 151–152; teacher `Record pronunciation` requests microphone access, records up to 10 seconds and saves data locally at line 153. Bundled Catcher has the older equivalent at lines 40,43–45. Story Builder narrator upload is local and size-limited (`dist/narrator.js:100–117`). Mystery Rescue and MathQuest accept teacher artwork; Mystery export includes artwork and drafts (`dist/mystery-rescue/app.js:74`); MathQuest stores resized data URIs (`dist/mathquest/expansion.js:96`).

**Distinction:** these are teacher configuration tools, several explicitly requested in prior game development. No evidence shows automatic uploading to a server, camera access, public sharing, or recordings starting during ordinary student play. A local teacher PIN is a usability boundary, not a legal consent mechanism or secure identity system. Existing owner requests must be considered when reconciling the stricter new studio policy.

**Recommendation:** make student mode the default; place media customization behind an explicit adult setup flow; tell adults where images/recordings are stored and what backups contain; use original character art rather than child photos by default. Disable the microphone feature unless the owner chooses to keep this adult-only exception. If retained, recording should stop immediately on dialog close/page hide and every error path, visibly show recording state, and allow easy deletion of each clip/photo plus a whole-game erase. Do not turn a useful teacher customization feature into a mandatory sign-up/consent system without need.

**Owner:** Developer; Game Director documents the intended adult-only policy/owner decision. **Rule:** new studio no uploads/no microphone defaults; conditional legal review only if identifiable children’s media is collected/transmitted in a covered setting. Browser permission is not parental consent.

### SP-05 — Major release-documentation gap: no complete per-asset provenance register; Catcher uses a license excluded by the current allowlist

**Observed:** no checkout contains `assets/LICENSES.md`. Some provenance exists: Garden's `PICTURE-COMPOUNDS.md:5` identifies generated compound art; homepage `README.md:15` describes generated Mystery artwork; MathQuest's `assets/painted/prompts.json:2` records prompts; Piano `songs.js:1,4` claims original/public-domain arrangements and records composer/source strings. These do not cover every asset and license. Standalone Catcher's `dist/audio-credits.html:1–7` explicitly distributes local short-vowel recordings under **CC BY-SA 3.0**, whereas studio/POLICY.md currently allows only self-made, CC0 and CC-BY.

**Not a copyright infringement finding:** CC BY-SA permits redistribution/adaptation subject to conditions [S6]; the existing credits acknowledge authors, sources, conversion and license. There is a narrower studio-allowlist mismatch, not evidence that ShareAlike content is illegal. Do not claim the entire application must automatically inherit that audio license.

**Recommendation:** build one concise provenance manifest per repository, including generation tool/method, self-made code/art, bundled recordings/fonts, arrangement authorship, original composition sources and required credits. Either replace Catcher's recordings with teacher-owned/original/allowlisted recordings or explicitly approve an expanded asset policy after checking the actual license obligations. For public-domain songs, document the source composition and newly authored arrangement; “traditional” alone is not a worldwide legal clearance.

**Owner:** Art & Audio Director; qualified review if ownership/rights remain uncertain. **Rule:** studio license/provenance gate.

### SP-06 — Major unresolved evidence: no verified site-wide privacy story or easy cross-game erasure

**Observed:** source is static with local progress, but no complete plain-language privacy notice or verified hosting-log/analytics retention configuration was found in the imported repositories. Games use multiple separate Site origins; Garden/Story/standalone Catcher/standalone Bridge storage is separate from the homepage origin that contains MathQuest/Piano/Mystery/bundled games. Mystery has useful backup/storage explanations and separate resets (`dist/mystery-rescue/app.js:63,74,83–85`). Sentence Bridge retains names, while Piano stores preferences/best scores (`dist/piano/app.js:3,6,36`). None of this establishes the host's logging behavior.

**Recommendation:** add a parent/teacher “Privacy and saved progress” entry explaining local storage, which site controls which data, uploaded-media/backup cautions, optional speech services and deletion. Give each game an explicit, confirmed “Erase this game's local data” control; a shared-device session option would reduce accidental persistence. Verify platform logging/analytics/service-provider settings with the hosting owner before claiming the entire service collects no personal information. Do not add tracking to measure whether this recommendation worked.

**Owner:** Developer and website owner; hosting provider evidence needed. **Rule/source:** studio no-data claim must cover actual hosting; FTC guidance discusses persistent identifiers/IPs and internal-operation exceptions [S1]. This is an evidence gap, not proof that hosting violates law.

## Legal and technical sources checked online

Access date for every source: 2026-12-21. Jurisdictional assumption: games may be used by under-13s globally, but the operator is in South Korea and actual target markets/commercial status are not established. This review does not determine Korean-law compliance; broader publication/data-processing choices may require qualified jurisdiction-specific advice. Do not add an age gate that collects more data merely because the audience is young.

- **S1 — FTC, Complying with COPPA FAQ:** https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions . COPPA applicability depends on covered operators and online personal-data collection/use/disclosure; examples include persistent identifiers and identifiable image/voice. Its adult-provided-information distinction is relevant to teacher tools. The FAQ itself directs readers to the amended rule for current requirements. We do not conclude that local-only storage alone establishes a COPPA violation.
- **S2 — 2025 final rule, official Federal Register text via GovInfo:** https://www.govinfo.gov/content/pkg/FR-2025-04-22/pdf/2025-05904.pdf . The rule lists **June 23, 2025** as effective date and **April 22, 2026** as the general compliance date, with enumerated exceptions. Calling April 22, 2026 the rule's initial effective date would be inaccurate. No later general change to that deadline was established by this search.
- **S3 — ICO, Children's code best interests framework:** https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/how-to-use-our-guidance-for-standard-one-best-interests-of-the-child/best-interests-framework/ . It addresses online services likely accessed by children and makes children's best interests the primary design consideration when processing their data. Territorial applicability here remains unresolved.
- **S4 — European Commission, safeguards for children's data:** https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/legal-grounds-processing-data/are-there-any-specific-safeguards-data-about-children_en . For relevant consent-based processing, national thresholds vary between 13 and 16, and child-facing information should be clear and age-appropriate. This does not imply parental consent is the only GDPR lawful basis or that every game needs a sign-up.
- **S5 — Web Speech API, SpeechSynthesisVoice attributes:** https://webaudio.github.io/web-speech-api/#speechsynthesisvoice-attributes . `voiceURI` can identify local or remote services; `localService` distinguishes local and remote synthesis. A positive device/offline test and an explicit local-voice setting are stronger evidence than simply using `window.speechSynthesis`.
- **S6 — Creative Commons CC BY-SA 3.0 deed:** https://creativecommons.org/licenses/by-sa/3.0/ . It permits sharing/adaptation with attribution, license notice and ShareAlike conditions where applicable. It is outside this studio's present allowlist, even though it is a legitimate open license.

## Evidence still needed before release sign-off

- Actual runtime request capture with browser/OS speech services considered; no unsupported “zero network” claim.
- Hosting logs, analytics, access controls and retention settings for each origin, plus a plain-language notice matching reality.
- Confirmed adult-only media workflow and handling of shared classroom devices; any exact owner-accepted policy exceptions in status.md.
- Complete asset registers and license checks for the actual distributed assets.
- Review of any future data export/integration destination before enabling it; currently no automatic learning-event export was found.

## Handoff

Recommended order: anonymous Bridge profiles and Catcher explorer choices → remove remote fonts → local-only speech option and fictional-name copy → adult media/deletion controls → provenance/credits and clear privacy notice. These improvements preserve the educational mechanics. Game Director should combine this report with QA/accessibility/learning findings and seek implementation choices only where needed. This report changes no current release or access setting and requests no deployment.
