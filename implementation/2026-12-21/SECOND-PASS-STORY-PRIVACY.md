# Additional story recovery/privacy improvements

- Teacher-only Clear all saved story drafts removes saved words/revisions across adventure/reading contexts while preserving teacher settings. Confirmation and honest storage-failure feedback prevent false deletion claims. Current empty draft may be recreated; prior text is removed.
- Voice selection now explicitly lists browser-marked installed local voices. When none is available, the game explains how to install one and keeps text available rather than suggesting an automatic fallback voice.
- The shared checker now asserts the speech guard is actually the first loaded script, exactly once, in all six relevant entry points; this catches implicit-head HTML pages previously missed by an injection.
- Browser Chrome smoke: entered honest/penguin as fictional exercise words, refreshed and skipped intro, then observed both words and2/15progress restored. Inspected teacher Clear all saved story drafts control without deleting existing drafts. Current tests/improvements.test.cjs includes actual-handler all-context deletion and storage-denial cases and passes.

No publication, audio-network trace, screen-reader or real-device certification is claimed.
