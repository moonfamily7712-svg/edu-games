# Story Builder improvements — 2026-12-21

- Article selection uses common sound exceptions (honest/hour/heir, useful/unicorn/university, one/euro), with teacher word/phrase `=a`/`=an` overrides. Rules are intentionally bounded: spelling alone cannot determine all English pronunciations, accents, names or abbreviations. Test unusual vocabulary with a teacher.
- Browser-local drafts retain the exact plot, word choices and revealed/revision state independently for each adventure and level. Switching contexts and refreshing restore that context's draft. Clear this draft asks before replacing its work. Browser-denied storage leaves the game usable, with an explicit visit-only notice. Fictional character names are requested; no draft is sent to a server.
- Optional Word Detective follow-up checks the selected word's role against its prompt and lets the learner revise the story, then explain the effect aloud. A matching prompt role is not presented as grammar mastery, nor is arbitrary open text claimed to have been grammatically validated. Creative input and Surprise me remain available.
- Helper copy has stronger contrast, focus moves deliberately after major screen changes, and reduced motion is respected.

Run `node tests/improvements.test.cjs` from this repository. It executes the shipped inline renderer in a lightweight DOM VM and validates actual rendered examples, drafts and revision handlers; it does not replace browser/screen-reader/device checks. All 60 stories retain their 14/16/18 sentences and 12/14/15 unique prompt counts.

No publication performed. Teacher/narrator/avatar settings preserved. Speech still depends on the browser/device voice implementation; offline-only speech is not established by this change.
