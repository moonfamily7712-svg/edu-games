# Little Letter Catcher asset provenance

## Short-vowel sounds (dist/audio/short-{a,e,i,o,u}.{mp3,ogg}) — replaced 2026-12-21
- Source: AI voice generation, Seed Audio 1.0 (ByteDance) via the owner's Higgsfield account, generated 2026-12-21 17:39–17:40 UTC. Owner approved spending ~12 credits (quote: "Yes spend 12 credits"). 15 candidates (3 per vowel) at about 0.8 credits each.
- Chosen takes (Higgsfield job ids): a 40171596-234d-492c-96be-81b7cbedcb71 (owner rejected first pick ed9f79cb…; 3 more short-a clips generated with owner approval, ~2.4 credits; owner chose this one by ear) · e 974bfbbe-ce4c-45d5-8741-7d78ce6a68ef (owner rejected first pick 2826def6…; swapped to option 2 on 2026-12-21) · i 42b30d89-db0c-4a97-adab-680d6341a28d · o 513154ae-b5eb-4e1b-9296-c2a7d1e7f0d3 · u 7ed4bd42-f284-4139-b187-e5ce523aff55.
- Selection method: automatic formant (F1/F2) estimate closest to the target vowel and a single voiced segment; Owner listened and approved e (option 2) and a (new 1) on 2026-12-21; i, o, u not yet confirmed by ear. All 15 candidates are in the project files (claude-pass-2026-12-21/vowel-candidates/) for the owner/teacher to swap.
- Processing: ffmpeg silence trim, loudness normalise (−18 LUFS), mono 44.1 kHz, MP3 128 kbps + Ogg Vorbis q4.
- License status: studio-owned generated assets, used under the generator's terms of service for the owner's account (terms not independently reviewed here). Treated as "self-made" for the studio allowlist; record any terms review here.
- Replaces: CC BY-SA 3.0 Wikimedia Commons recordings (Denelson83/Terfili), which conflicted with the CC0/CC-BY/self-made allowlist (SP-C-10). Those files are no longer in the build (still in git history).
- Required before release: a teacher listens to each sound and confirms it is the correct short vowel without an added "uh".
