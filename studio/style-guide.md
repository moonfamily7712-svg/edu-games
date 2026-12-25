# Studio style guide
Version 1, 2026-12-25. First written for games/rocket-rescue. Later games follow this and may add their own palette. Not owner-approved. It does not change games that already exist.

## Look
- Glossy toys: chunky rounded shapes, a soft gradient, one white highlight at top left, shade at lower right.
- Outlines are a darker shade of the object's own colour, about 4 units on a 160–200 unit canvas. Never black.
- Characters have big eyes with two highlights, small mouths and pink cheeks. Villains are cheeky, never frightening.
- Give each character its own silhouette, so it is recognisable without colour.
- Avoid navy with neon, purple gradients, and characters that resemble existing brands.

## Shared colours
Ink #16363A, paper #FFF4DE, tomato #B5332D (the main action), mustard #FFC94A (progress and focus). Each game picks its own background world. Rocket Rescue uses spruce #1B4F50 and #0F3236 with apricot.
Measured: ink on paper 11.86, white on tomato 6.04, ink on mustard 8.45, paper on spruce 8.44.

## Learning comes first
- The maths, letters or notes are the largest and highest-contrast thing on screen, on a plain solid board.
- Scenery stays off the board. Nothing hints at the answer before the player commits.
- No text inside images. No text directly on illustrated backgrounds.

## Interface
- System fonts only: `ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", Quicksand, Nunito, "Segoe UI", system-ui, sans-serif`. Body text at least 16 px.
- Targets at least 44 px. Focus ring: 3 px mustard plus 3 px ink.
- Text contrast at least 4.5:1; controls and essential graphics at least 3:1. Measure and record it.
- Never use colour or sound as the only cue: add shape, text or position.

## Motion and sound
- Idle movement runs only with `data-motion="full"` on `<html>`. Every animation has a still version. No flashing.
- Sounds are short, soft and optional, made with WebAudio. No music by default. A miss never sounds harsh.

## Files
- One `assets/sprites.svg` per game, under 150 KB, with `<symbol>` ids, `is-*` state classes and unique `g-*` gradient ids. Total assets under 2 MB.
- Only self-made, CC0 or CC-BY assets, each recorded in `assets/LICENSES.md`.
