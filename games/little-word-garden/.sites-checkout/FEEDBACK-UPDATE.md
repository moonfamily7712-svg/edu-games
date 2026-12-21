# Escape-room feedback update

Pip’s default avatar is the supplied mouse image, converted to WebP with transparency preserved. Custom teacher-uploaded avatars retain priority; Restore default mouse selects the new artwork. Idle and talking motion apply to image avatars. Device reduced-motion preferences still suppress motion.

Local PCM sound assets: correct-answer bell, short wrong-answer buzzer, victory fanfare with synthesized applause. Both spelling checks (including the sixth incorrect attempt) and all four language puzzle types invoke answer feedback. Empty spelling submissions do not buzz. A persistent Effects toggle and Teacher options sound tests control effects independently of narrator speech.

Final-gate opening triggers a bounded 180-piece canvas confetti burst inside the winning dialog’s top layer. It cannot intercept clicks. Closing/replaying cleans up both animation and playing audio. The fanfare fires once per opening. Quiet effects leave confetti active; reduced motion omits confetti while retaining audio.

Validation: `node check-feedback.cjs` checks all inline script syntax, answer hooks, sound routing, single-fire win, canvas rendering, cleanup, muted sound, reduced motion, WAV headers, and default/custom avatar logic. Browser QA confirmed the supplied image loads and has idle animation, exercised incorrect and correct spelling and syllable answers, completed a controlled five-room/25-puzzle adventure through normal UI controls, observed final confetti, and restored the preview’s prior lesson backup afterward. No default question-bank changes were made.

## Discovery cards

Look here now opens an accessible picture-clue dialog in each room. It explains how the picture connects the word chest and clap book, the five-seal key, and the basket. Players can reopen it and jump to the word chest. The secret basket opens a five-category hint card, with starting guidance before the picture is found, first-letter and length support, syllable-counting guidance, parts-of-speech definitions, and the actual selected room question and hint for tricky words and verb tense. Existing cached room questions ensure the basket’s sentence stays the same when opening its puzzle. Read-aloud, close/Escape, focus return, completed-seal status, and puzzle shortcuts are included. Browsing hints does not award seals.

Browser QA: basket before discovery; basket-to-picture shortcut; picture popup artwork and explanation; chest shortcut; all five hint buttons present; tricky-word hint sentence matched the actual opened question; reopening the picture card preserved the discovered clue and room progress. Existing sound and avatar checks also pass.
