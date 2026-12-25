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

## Addendum: angle slingshot (2026-12-25)
Status: COMPLETE for accessibility design review. Not owner-approved. Input: design-slingshot.md, SHA-256 `5774fb5b4925653eb019a8a893473e46c017fec012019a4a52f14f6a229d2ab9`. The budget and symbol count above cover sprites.svg only.

File: `assets/sling-sprites.svg`, 27 symbols, 83,136 bytes (12 KB gzipped, limit 90 KB). SHA-256 `e07d3eeee564648984726c83db630d301b49e337a9c2819dff94cac3569d54c1`. Source: `assets/src/build-sling-sprites.mjs`. Sheets, shallow-angle check and mock: `assets/src/contact-sheet-sling.cjs`. Mock: `assets/preview/sling-scene.png`. To ship it, `tools/build.mjs` must append this file to build/sprites.svg. Ids do not clash with the other two files. Clone symbols with `RR.art` and `RR.artInto`, as before.

### Symbols
| Symbol | viewBox | States and hooks | Smallest size used |
|---|---|---|---|
| `sling` | 240 × 240 | `is-pulled`; `--sl-angle`; slots `.sl-shot`, `.sl-shot-pulled` | 120 px |
| `shot-1` to `shot-3` (centre 30,32; radius 24) | 60 × 60 | none | 18 px |
| `pirate-1` dumpling with bandana, `pirate-2` tall loaf with fins and cocked hat, `pirate-3` onion with paper boat hat | 160 × 180, feet y 170 | idle, `is-giggle`, `is-surprised`, `is-floating` (bubble and white flag) | 38 px |
| `captain` | 320 × 300, feet y 286 | idle, `is-giggle`, `is-surprised`, `is-pout`, `is-broom` (happy, holding the broom) | 84 px |
| `block-plank-*` | 160 × 20 | `*` is `biscuit` (ship's biscuit) or `tin` (biscuit tin) | See scale below |
| `block-post-*`, `block-cube-*` | 20 × 80, 40 × 40 | | |
| `block-roof-*`, `block-barrel-*` | 80 × 40, 40 × 50 | | |
| `cage` | 120 × 120 | `is-open`; alien goes in `.cg-slot` | 34 px |
| `rubble` | 160 × 70 | `.rb-puff`, `.rb-bits` | 56 px |
| `tower-rock` (floating floor, top at y 10), `tower-flag` | 200 × 60, 50 × 60 | | 56, 14 px |
| `cloud` | 240 × 220 | `is-thin`, `is-gone` | 90 px |
| `rock` | 120 × 110 | `is-hit` | 46 px |
| `impact-star` | 120 × 120 | none | 40 px |
| `planet-angles` | 200 × 200 | same body circle as `planet-numbers` | 72 px |
| `icon-sling` | 24 × 24 | `currentColor`, works with `<use>` | 24 px |

Use only one state class at a time on a character. No art contains text. Pirates have no weapons, skulls or snouts and are never green.

### Sling
- **Pivot: 120,110.** Put it exactly on the protractor centre. The arm is drawn pointing right, at 0°.
- Set `--sl-angle` on the cloned `<svg>` in degrees, anticlockwise from the right (120 points up and left). Step it from script during the swing. The shot's face stays upright.
- If the base side is on the left 0, the resting angle is 180 and the target is `180 − number`.
- **Leave `--sl-angle` on the base side until she fires.** Only the number changes.
- Put the number in page text over the cream plate: x 58–182, y 176–214 of the symbol, at least 16 px.
- Fork tips (band ends): 206,62 and 206,158. Shot centre: 197.6,110 at rest and 79.6,110 when pulled.
- Live pull by `d` units, 0 to 118: set `x2 = 175 - d` on every `line` inside `.sl-rest` (four of them) and `translate(-d 0)` on `.sl-rest .sl-pouch`. Or just switch on `is-pulled`.
- Fire from the shot centre along the arm. Hide the shot in the slot once it leaves.

### Tower
One grid step is 20 units, and block edges are flush with the viewBox, so blocks stack without gaps. Use one scale for the whole tower: about 0.29 px per unit on phones, 0.62 on a wide screen. Pirate width is 125–140 tower units.

Standard tower, in units from the bottom centre: rock 0–60 (floor at 50), tin plank 50–70, cage 70–190, a tin cube with a biscuit post on it at each side (70–110, 110–190), biscuit plank 190–210, pirate standing on top. It is about 98 px tall and 58 px wide at 0.29. `tower()` in contact-sheet-sling.cjs builds it. For the boss, repeat cage and plank three times and put the captain on top.

### Protractor layout
| | Phone, 360 px, angle 47–133° | Phone, other angles | Wide |
|---|---|---|---|
| Radius | 167, centred | 146, moved 26 px away from the tower's side | 300 |
| Number size | 12.5 px | 12 px | 21 px |
| Three-digit numbers narrowed to | 84% | 75% | 84% |
| Outer / inner number radius | R − 1.8 × size / outer − 1.6 × size | same | same |
| Sling width | 140 px | 120 px | 250 px |

- Numbers turn to follow the arc. Shallow angles are the tightest case: the inner row nearly touches near 90–100. Do not go below R 146 with both rows.
- **Draw numbers last, each with a `#17474C` outline 0.42 × its size (`paint-order: stroke`).** Lines then break around every number the same way, which hides nothing and hints at nothing.
- Wedge radius: inner number radius − 1.15 × size, so it never reaches the numbers.
- The tower stands wholly outside the rim. Rock and number tags do too. The board stays plain, with no stars.
- The baseline side and the far side are 3.5 px on phones, 5 px on wide screens.

### Colours and measured contrast
Board `--deep` #0F3236. Protractor face #17474C, rim #8FB8AF.

| Item | Hex | On face | On board |
|---|---|---|---|
| Outer row, 바깥쪽 | #8EDBE0 | 6.54 | n/a |
| Inner row, 안쪽 | #FFC94A | 6.71 | n/a |
| Two sides of the angle, ticks | #FFF4DE | 9.43 | 12.58 |
| Her own shot: wedge edge, line, ghost | #FF9A82 | 4.99 | 6.67 |
| Right-angle glow (after the second miss, or a hit) | #B9E86B | 7.26 | 9.69 |
| Rim | #8FB8AF | 4.72 | 6.30 |

- **Wedge:** #FF9A82 at 50% over the face, which gives #8B7067. The fill is only 2.26 on the face, so the 2 px solid #FF9A82 edge is required. A cream line over the fill is 4.17.
- **The two rows have almost the same brightness (1.03 apart).** Position and the words 안쪽 and 바깥쪽 must carry the difference, not colour alone.
- **Ghost line:** #FF9A82, dashes `11 7`, over a solid #0F3236 line 3 px wider, plus a tag with her number: #16363A on #FF9A82, 6.28. Keep the ghost at full opacity; the dashes show it is old. Against the cream sides it is only 1.89, so never make it solid.
- **Right angle:** solid 5 px #B9E86B line, a tick icon and the number tag (#16363A on it, 9.13). Its row's numbers also grow bolder or get a pill.
- Number on the sling plate: 12.32.

### Motion
| Moment | Full motion | Reduced motion |
|---|---|---|
| Pull and release | Band follows the finger, then springs back in 0.12 s | `is-pulled`, then rest |
| Swing | 0.5–1.2 s; wedge grows and the number counts | Arm and wedge appear at her angle |
| Shot | 0.6 s straight flight | Line fades in over 0.2 s |
| Hit | `impact-star` for 0.4 s, one fade; blocks fall one by one; `rubble` | Tower fades to `rubble` |
| Pirate | `is-surprised`, then `is-floating`, drifts up over 3 s | `is-floating`, still |
| Cage | `is-open`, alien hops out | Alien stands free, happy |
| Miss | `rock` `is-hit`, `puff`; pirate `is-giggle` | Same faces, still |
| Cloud | `is-thin` or `is-gone`, 0.6 s fade | Changes at once |

Keep falling blocks and the bubble off the numbers. The idle loops need `data-motion="full"`, like all others. Nothing flashes.

### Sounds
Same chain, envelope and limits as above.

| Sound | Recipe | Seen instead |
|---|---|---|
| Stretch | triangle 140→230 through low-pass 700, 0.25 s, 0.18; once per pull, same pitch at any length | Band stretches |
| Twang | triangle 294→196, 0.22 s, 0.35, with 14 Hz vibrato fading out; sine 588→392, 0.10 s, 0.1 | Band springs back |
| Swing | white noise through band-pass 350→600, Q 1, swing length, 0.10, 0.1 s fade in; no clicks per degree, no pitch tied to the angle | Wedge and counting number |
| Topple | 4 knocks 0.11 s apart: sine 220→120, 190→105, 165→95, 145→85, 0.09 s, 0.35; each with noise low-pass 900, 0.04 s, 0.12; last, triangle 1175, 0.12 s, 0.06 (a tin tinkle) | Blocks fall, rubble |
| Bubble pop | The existing boss bubble pop at half peak | Bubble gone |
| Pirate giggle | 4 triangles 620→760, 0.06 s, 0.09 s apart, each 3% lower, through low-pass 1800, 0.18 | Giggle face |
| Captain giggle | Same, 260→330, 0.09 s, 0.13 s apart, 0.22 | Giggle face |

The existing landing notes play when the alien is freed. A miss is a soft puff, then the giggle, and is never louder than a hit.

### Checks and limits
Looked at in Chromium: every symbol and state, characters at 42 and 84 px, sling at 0, 45, 90 and 120°, and phone scenes at 20, 120, 135 and 170°. The XML parses, ids are unique across all three sprite files, and every gradient reference resolves. Not checked: motion, other browsers, real phones, sounds by ear, colour-blind simulation, or with children. The boss fort was not mocked up.

Next owner: accessibility-reviewer for this addendum, then game-developer.

## Addendum: evolved aliens (2026-12-25)
Input: design-evolve.md, SHA-256 `e9bdf01480dd4fef076db02b4854aace6f4d45d469b2b0c5e32570e03085bbe7`. Stage 1 is the unchanged `alien-1` to `alien-4`. Stages 2 to 6 are `alien-F-sN` in assets/evolve-sprites.svg (247 KB). Names: assets/evolve-names.json. Not owner-approved.

| Family (what grows) | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| 1 blue, one eye (antenna light) | Side tufts, puff tail | Two lights, cloud scarf, long tail | Cloud wings, star | Rides a whirlwind, planet light | Sky wings, ring with moons, star crown |
| 2 yellow, three eyes (petals) | Petal ruff, leaf tail | Four arms, stripes | Butterfly wings | Open sunflower | Star-tipped rays, ribbon tails, star crown |
| 3 orange cap (cap) | Two-storey cap | Onion dome, lamp, bead braids | Star tent, lanterns, cape | Balloon | Three-roof lantern tower, golden ribbons, star crown |
| 4 green sprout (ears) | One ear flops, bud | Split-leaf ears, ruff | Ears are wings | Four-leaf clover, two blossom tails | Four leaf wings, blossom and star crown |

- Same 160 × 180 canvas, `al-*` parts and `is-happy` / `is-waving` states as stage 1: `RR.art('alien-2-s4', 'is-happy')`. Keep `overflow: visible`.
- `is-shape` on the `<svg>` gives the black silhouette, stage 1 included; it drops the ground shadow and glow. Show it on a light panel (paper), because black on deep green is hard to see.
- All stages fill the same canvas. To make later stages feel bigger, scale the wrapper, for example 4% more per stage.
- Load it after sprites.svg, which holds the shared idle loops. Wings also sway 2.5° over 2.8 s, only with `data-motion="full"`. The glow is still; nothing flashes.
- Show the name and stage number in text beside the picture, never inside it.

Checked in Chromium: all 24 idle, happy, as silhouettes, at 48 px and at one moment of the happy loop; both states resolve on all 20; ids are unique across the four sprite files; nothing passes the canvas edge by more than 1 unit when still. Not checked: other browsers, real phones, colour-blind simulation, or with children.

Assets now total about 491 KB of SVG, within the 2 MB limit. Next owner: accessibility-reviewer, then game-developer.

## Provenance and credits
All art is hand-written SVG made for this game. No outside images, icons, fonts, sounds or image generators. No credit line is needed. Register: assets/LICENSES.md.

## Checks done and limits
Rendered in Chromium and looked at: every sprite and state, all idle loops at one moment, a base scene, and a phone-size grid and track. The XML parses, and there are no duplicate ids. Not checked: Safari and Firefox, real phones, animation smoothness, the sound recipes by ear, colour-blind simulation, or with children.

## Handoff
Outputs: art-spec.md, assets/sprites.svg, assets/LICENSES.md, studio/style-guide.md. Blockers: none.
Next owner: accessibility-reviewer (reviews/accessibility-design.md), then game-developer.
