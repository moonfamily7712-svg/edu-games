# Art Spec: Rocket Rescue (sample)

Status: COMPLETE for accessibility design review, 2026-12-25. Not owner-approved.
Inputs and SHA-256: brief.md `d01b8d04f97b5473a224e5432be435a2ae0da00128d0ba617d6c45f842166315`; learning-spec.md `287c5a30cf1be5eae0071f9839686db27f6fb2fd4e655d00ddf8fecc2620883d`; design.md `2be9984e83e115e408e7dc094de262b7cc4d4d26be313435fb03d939f7200e14`; studio/POLICY.md `a1584bef8740cd22efda9fd52c19d41a4fe3b73cfb8da98489f0696e7e1e8b47`
Not read: content.json and copy.md (being written at the same time; no art depends on them).

## Shared style guide reference
studio/style-guide.md (first version, written with this game). Look: **a glossy toy box in a deep spruce-green sky with a warm apricot nebula.** Cream, tomato and mustard for things the player uses.

## Palette and measured contrast
| Token | Hex | Use |
|---|---|---|
| `--ink` | #16363A | Text and icons on light |
| `--paper` | #FFF4DE | Panels, cards, header; text on dark |
| `--plate` | #FFF9EA | Number plates on moon and cells |
| `--deep` | #0F3236 | Maths board: grid and track background |
| `--spruce` | #1B4F50 | Page background |
| `--soft` | #BFD9CF | Secondary text on dark |
| `--muted` | #41605F | Secondary text on paper |
| `--tomato` / hover | #B5332D / #9A2925 | Lever button only |
| `--mustard` | #FFC94A | Flight path, combo, Next button |
| `--sky` | #8EDBE0 | Ghost paths |
| `--gap` / `--gap-ink` | #FF9A82 / #A93228 | Gap marks on dark / on paper |
| `--hit-ink` | #2B6B34 | Success text on paper, always with a tick icon |
| `--grid` | #527F7C | Grid lines |
| `--edge` | #5E7F7B | Borders of controls on paper |

WCAG 2.x ratios, computed from the hex values. Text needs 4.5; graphics and control edges need 3.

| Pair | Ratio | Pair | Ratio |
|---|---|---|---|
| ink / paper | 11.86 | white / tomato | 6.04 |
| ink / plate | 12.32 | white / tomato hover | 7.73 |
| muted / paper | 6.28 | ink / mustard | 8.45 |
| paper / deep | 12.58 | gap-ink / paper | 6.06 |
| paper / spruce | 8.44 | hit-ink / paper | 5.91 |
| soft / deep | 9.18 | edge / paper (graphic) | 4.01 |
| soft / spruce | 6.16 | grid / deep (graphic) | 3.06 |
| mustard path / deep | 8.96 | sky ghost / deep | 8.73 |
| gap / deep | 6.67 | muted / disabled #D9DCC9 | 4.91 |

**Two failing pairs to avoid:**
- Paper text on the brightest nebula is 2.72. Never put text straight on `bg-sky`; use a paper panel or a solid `--deep` pill.
- Tomato on spruce is 1.52. The lever button needs a 3 px paper border (8.44).

**Focus ring:** 3 px mustard, then 3 px ink outside it. One of the two is at least 6:1 on every panel colour above. Never rely on the mustard ring alone on paper.

## Fonts and original characters
Font: `ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", Quicksand, Nunito, "Segoe UI", system-ui, sans-serif`. System only, no downloads. Weights 600 and 800. Body at least 16 px, buttons 18, cell numerals 24/800, moon numeral 20–32/800. Use `font-variant-numeric: tabular-nums`.

| Character | Look |
|---|---|
| Pilot | Small honey-coloured cub in a teal flying cap, seen through the porthole |
| `alien-1` | Round blue fluff ball, one big orange eye, one antenna |
| `alien-2` | Tall yellow pear shape, three eyes on stalks, paw hands |
| `alien-3` | Little cream body under a striped orange lantern cap with glowing beads |
| `alien-4` | Green sprout with long leaf ears and a curly tail |
| Octopus | Giant, raspberry, crooked crown, raised eyebrows: cheeky, never menacing |

More than four rescues repeat these four. To vary the crowd, flip them or change size by up to 15%; no colour filters.

## Asset list, formats, dimensions and byte budget
One file: `assets/sprites.svg`, 62 symbols, 143,234 bytes (about 31 KB gzipped; limit 150 KB). SHA-256 `fa82e49294626db9ad2c90859c262ff7f623b6cb9aa7b85d4ec7b80e0c492652`. No text is drawn in any image.
Source, not shipped: `assets/src/build-sprites.mjs`. Preview, not shipped: `assets/preview/scene.png`. `assets/src/contact-sheet.cjs` renders every sprite and state.

| Symbols | viewBox | Smallest useful size |
|---|---|---|
| `rocket`, `rocket-ghost` (upright; nozzle at 100,256) | 200 × 350 | 48 px wide |
| `rocket-mini` (points right; for the grid) | 80 × 48 | 36 px wide |
| `alien-1` to `alien-4` | 160 × 180 | 44 px wide |
| `octopus` | 640 × 400 | 220 px wide |
| `octopus-strip` (phone boss strip) | 360 × 72 | 280 px wide |
| `moon` (centre 100,106; number plate radius 40) | 200 × 200 | 80 px with a numeral, 40 px on the grid |
| `star-gate` (centre 70,70) | 140 × 160 | 42 px wide |
| `fuel-cell` (number plate centre 28,41) | 56 × 72 | 56 px |
| `fuel-tank` (5 slots, 50 wide, from x = 36, every 55) | 360 × 92 | 320 px |
| `lever`, `chain-lamp` | 120 × 120, 48 × 56 | 48, 28 px |
| `planet-1`, `planet-2` (playable); `planet-3` to `planet-6` (asleep, cloud and Zs) | 200 × 200 | 88 px |
| `base-1` to `base-7`: home dome, greenhouse, observatory, radio tower, cupcake bakery, slide, fountain (unlock at 1, 5, 10, 15, 20, 30, 40) | 200 × 200 | 90 px |
| `base-ground` | 1200 × 500, slice | Full width |
| `bg-sky`, `bg-stars-far`, `bg-stars-near` | 1200 × 800, slice | Full size, in that order |
| `meteor`, `ghost-hand`, `star-link`, `star-link-empty`, `spark`, `puff`, `confetti` | See file | 24 px and up |
| `icon-*`: play pause next back map base sound mute hint read restart settings lock check close plus minus up down left right help launch | 24 × 24 | 24 px, `currentColor` |

### How to use it
1. Inline the whole file once at the start of `<body>`. Do not set `display:none` on it; gradients would break.
2. For anything with states, **clone the symbol's children into a new `<svg>`** with the same viewBox (and `preserveAspectRatio` if present), then put state classes on that `<svg>`. State classes do not reach inside `<use>`. `<use>` is fine for icons and other still art. `art()` and `into()` in contact-sheet.cjs are working examples.
3. Set `overflow: visible` on characters so hops are not cut off.
4. Move a sprite with a wrapper element, not its inner groups.

| Class on the `<svg>` | Effect |
|---|---|
| `is-happy`, `is-waving` | Alien: happy face and hop; right arm waves |
| `is-flying`, `is-sputter` | Rocket: flame; smoke puffs |
| `is-giggle`, `is-tickled`, `is-dizzy` | Octopus: after a miss; after hits 1–2; after hit 3 (swirly eyes, silly smile) |
| `is-lit` | Gate or lamp on: filled stars and glow, not just a colour change |
| `is-loaded` | Cell: tick badge |
| `is-pulled` | Lever down |

| Inner hook | Use |
|---|---|
| `.rk-slot-1` to `-5` + `on` | Tank window: one equal bar per loaded cell. It shows how many cells, never the total |
| `.rk-passenger` | Append a rescued alien; it peeks out from behind the rocket |
| `.oc-slot-1` to `-3` | Append an alien inside a bubble |
| `.oc-hold-1` to `-3` + `free` | Pops that bubble. Move the alien out first |
| `.lid`, `.pupil`, `.gate-point`, `.moon-plate` | Blink, look around, exact gate point, number plate |

### Placement rules that protect the maths
- The board under the grid and track is solid `--deep`; nebula, stars and meteors stay outside it.
- **Grid:** centre the moon and gate exactly on their points. Draw the path **above** the gate and moon art, 4 px wide with a 2 px `--deep` outline, then a 6 px paper dot with an ink outline on each required point. Moon 40 px and gate 42 px at 16 px per unit; scale with the unit.
- **Track:** the rocket sits on the track. The moon floats above it with a thin stem down to its exact tick, so they do not collide at short distances. Moon 80 px on phones.
- **Gap squares:** short = hollow, 3 px outline; over = solid. Both also have the arrow and number.
- **Ghost paths 1–3:** dashes `10 6`, `3 6`, `14 5 3 5`, plus the number tag.
- Cells look identical whether or not they are a good choice.
- **Boss:** show the full `octopus` for the intro and finale, before and after the puzzle. During a puzzle use `octopus-strip` on phones and the full one in its strip on desktop.

## Animations and reduced motion
CSS idle loops are in sprites.svg and run only when an ancestor has `data-motion="full"`. Set `data-motion` on `<html>` to `full` or `reduced` from the device setting or the Settings screen. With `reduced` or no value, all sprites are still. Pausing: also set `animation-play-state: paused`.

| Moment | Full motion | Reduced motion |
|---|---|---|
| Launch rumble, 0.3 s | Rocket shakes up to 2 px; lever drops | Lever changes position; no shake |
| Flight, up to 2.5 s | Hops or line drawing, flame, puffs | Fade to end point over 0.2 s; full path appears |
| Short | Sputter puffs, small wobble | Still puffs and the gap |
| Hit | Alien hops aboard, dust, combo trail | Alien appears aboard, happy face |
| Octopus hit | Head bounces 4 times in 1.6 s; bubble pops in 0.3 s | Face changes; bubble is gone |
| Boss finish | One spin over 1.5 s, up to 40 confetti pieces falling 2 s | Dizzy face, stars, one still confetti cluster |
| Combo 1 / 2 / 3+ | Sparks / star trail / five-stripe trail | Same number of still star links |
| Background | Stars twinkle over 5–6 s; at most 3 meteors, each over 6 s | Still; no meteors |

Nothing flashes. Opacity changes are slower than one per second, apart from single fades.

## Gentle optional audio and visual equivalents
WebAudio only, created after the first tap. Chain: voice gain → master gain 0.35 → limiter (`DynamicsCompressor`, threshold −12 dB, ratio 12). Each voice: 8 ms attack, then exponential decay to 0.001 at the stated length, then stop. At most 6 voices; new sounds of the same kind replace the old one. No music. Mute is remembered with the other settings. A tone is `type start→end Hz, length, peak`.

| Sound | Recipe | Seen instead |
|---|---|---|
| Load cell | sine 420→640, 0.09 s, 0.5; triangle 1280, 0.05 s, 0.1 | Cell moves to tank, tick badge |
| Remove cell | sine 560→360, 0.10 s, 0.4 | Cell returns |
| Stepper | triangle 700, 0.04 s, 0.2. Same pitch every time, so it hints nothing | Number changes |
| Lever and rumble | square 150→90 through low-pass 500, 0.06 s, 0.25; then brown noise through low-pass 120, 0.3 s, 0.4 | Lever drops |
| Flight | white noise through band-pass 300→1100→500, Q 0.8, flight length, 0.18, 0.15 s fade in | Rocket moves |
| Hop | sine 330→440, 0.10 s, 0.3. Same pitch each hop | Hop and cell number |
| Short | 4 noise puffs, low-pass 400, 0.07 s each, 0.13 s apart, 0.35→0.12 | Puffs and hollow squares |
| Over | sine 700→350, 0.45 s, 0.25 | Passes moon, solid squares |
| Path miss | sine 392 then 330, 0.16 s each, 0.25 | Gap bar and label |
| Gate crossed | triangle 988 and 1319, 0.35 s, 0.2 | Gate stars fill |
| Landing | sine 160→70, 0.18 s, 0.5; then triangle 523, 659, 784, 0.18 s each, 0.09 s apart, 0.3 | Landing, happy alien, sum |
| Combo 2 / 3+ | Add 1047 / 1047 and 1319 to the landing notes | Star links |
| Octopus giggle | 5 sines 480→600, 0.07 s, 0.1 s apart, each 4% higher, 0.22 | Giggle face |
| Bubble pop | sine 300→1200, 0.06 s, 0.4; noise high-pass 2000, 0.03 s, 0.15 | Bubble gone, lamp lit |
| Boss finish | triangle 523, 659, 784, 1047 at 0.14 s apart, 0.3 s each, 0.3; then all four together 0.8 s, 0.12 each | Dizzy octopus, confetti |

A miss sound is never a buzzer and never louder than a hit.

## Provenance and credits
All art is hand-written SVG made for this game. No outside images, icons, fonts, sounds or image generators. No credit line is needed. Register: assets/LICENSES.md.

## Checks done and limits
Rendered in Chromium and looked at: every sprite and state, all idle loops at one moment, a base scene, and a phone-size grid and track. The XML parses, and there are no duplicate ids. Not checked: Safari and Firefox, real phones, animation smoothness, the sound recipes by ear, colour-blind simulation, or with children.

## Handoff
Outputs: art-spec.md, assets/sprites.svg, assets/LICENSES.md, studio/style-guide.md. Blockers: none.
Next owner: accessibility-reviewer (reviews/accessibility-design.md), then game-developer.
