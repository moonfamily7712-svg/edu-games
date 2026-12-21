# MathQuest V0.4 — implemented update

This is a playable expansion of the existing /mathquest/ route on Moon’s Game Corner. It is not a separate website. Original mq-v1 local progress is extended in place. The 32-scene English/Korean story, 28 main missions, original generator mode, existing banks, village and story checkpoints remain.

## Reference inspection

- Primary book: 1009552792-기본응용-4-1.pdf, 119 image-based pages. Cover, instructional categories, contents including Units 4–6, and representative activity pages inspected visually. It is incomplete; full page alignment is not claimed.
- Supplementary answer/explanation book: 977831580-디딤돌수학-응용-4-1-정답및해설.pdf, 71 pages; text extracted and concept examples reviewed.
- 2025 기본+응용 answer key 1–40: 40 pages; extracted text covers large numbers, angles, multiplication/division, transformations and transition into graphs.
- 2025 answer key 41–80: 40 pages; reviewed graph scale/labels, horizontal/vertical charts, missing data, justified conclusions, predictions, number grids, patterns, equivalent expressions and equality.

All newly written content is original. No textbook question has been reproduced as an exact game item. Different editions are supplementary references, not authoritative page-for-page replacements. The math categories 개념 이해 / 기본기 다지기 / 응용력 기르기 / 단원 평가 are represented in new pool metadata and filters. Full curriculum certification remains open.

## What actually works

Six supplementary missions, each with difficulty settings and saved checkpoints:
1. Merchant’s Challenge: drag/drop or tap digit cards; validates digits, leading zero, even-number or nearest-target constraints.
2. Broken Clock Tower: clocks include moving hour hands; adjustable half-degree beam, physically rotated toward a target.
3. Missing Shipment: crate objects change as supplies are packed; quotient/remainder validation and visible supply conservation.
4. Enchanted Mosaic: translation, reflection, rotation and order-sensitive target manipulation.
5. Missing Evidence: labeled horizontal bar graph, slider-based missing-bar reconstruction, evidence-supported selection; distinguishes evidence from proof of guilt.
6. Chamber of Balance: editable number stones, drag/tap transfer between both pans, visual tilt and live totals; validates multiple arrangements, not one fixed answer.

Additional systems: six hand-drawn SVG environments, seven vector companions and animated actor, keyboard/touch platform trails, hidden portals leading to math mechanisms, clues, daily quests on Korea dates, market trades, equipment crafting, companion XP/levels, mathematical building upgrades, grid building relocation, new building items, achievements, progressive hints, optional adjustable synthesized music and sound effects.

Mode navigation: Story, Exploration, Lesson, Arcade, Challenge, Review, Daily Quests, Village. Existing story plot retained; supplementary local mysteries add clues. This is still an early RPG implementation, not a finished commercial-quality game.

Analytics: lesson × difficulty response counts, distinct question encounters, first-attempt accuracy, hinted correct responses, type-specific errors, cautious mastery labels requiring five encounters, due review records and recommendations. Main legacy aggregate records remain separate; past detailed data cannot be reconstructed. Spaced review follows a 1/3/7/14-day sequence after successful reviews and can be prioritized alongside unfamiliar questions. All new data is included in full progress export/import.

Teacher additions: adaptive setting (one level around manual baseline after five records), energy on/off, retry limit/unlimited retries, optional per-question timer, supplementary authored/generated selection, category/type filters, numerical answer ranges, due-review priority, effect/music volumes, companion names/avatars/voices, world-background uploads, supplementary question editing and bulk JSON import/export. Most labels are bilingual; some legacy teacher controls and technical editor labels remain English.

## Actual question counts

| Content | Count | Classification |
| --- | ---: | --- |
| Existing main questions | 8,400 | Deterministic generated variations, retained |
| New fixed reasoning items | 36 | Individually authored, six per world, two per difficulty per world |
| New procedural templates | 36 | Six topic-specific structures per world |
| New generated variations | 10,800 | 18 supplementary world/difficulty pools × 600, deduplicated within pool |

All items are accessible through practice, teacher browsing/export, and the retained main banks. Authored content is never counted as 8,400. The target of 100 authored questions per main lesson/difficulty and 200 templates remains unmet. New supplementary difficulty changes selected constraints (e.g. largest → even → nearest target; whole-hour → moving-hand clock), but full difficulty calibration of every main item remains unfinished.

## Validation and limits

- Tests cover all 10,800 new generated items, duplicate filtering, clock/angle/crate invariants, paired/numeric validation, explanations/hints, 36 authored record structures, and 1,800 solvable interactive puzzle configurations.
- Integration tests cover rewards, duplicate reward prevention, checkpoint restoration, analytics, mode isolation, question rotation, village relocation and local serialization.
- Existing 8,400-item tests and complete 32-scene story regression tests pass.
- Browser tests cover the balance, digit-card interaction, correct unlock, saved puzzle reload, teacher settings, analytics navigation, platform controls and prior story navigation. Device-specific mobile testing remains limited to responsive layout and browser-based input checks; native phones/tablets have not been exhaustively tested.

Known incomplete items: 8,400 authored questions, 200 templates, full per-page textbook alignment, all extended teacher filters applied to main banks, rich companion combat abilities, a complete equipment stat system, advanced NPC/pathfinding/physics, all bespoke boss/environment/victory audio, full removal of legacy emoji shop icons, full scene-by-scene game art, and universal device QA. The center house remains anchored; other buildings can move. New supplementary bank filters do not alter the original story curriculum.
