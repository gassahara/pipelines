# BOARD POSITION — HANDOFF

Ledger for making the design/wire language state position so composed boards and cards land where
they were drawn, converging through the existing insert path. Requirements:
`docs/BOARD-POSITION-REQUIREMENTS.md`.

## State (2026-12-27)

Built on `fcf2869` (LAYOUT RULES language). Additive and opt-in: no existing design, wire sheet, or
flow layout changes behaviour until an author writes `float`.

## What exists now

### Position resolution (`js/actors/composition.js`)

- `COMPPLACEONINSERT` now accepts `place.x`/`place.y` as a number (px) or a `"NN%"` string. New
  helper `COMPRESPCT(VALUE, SPAN)` resolves a percentage against the parent's measured
  `getBoundingClientRect().width/height` at the moment of insertion (parent = `NODE.parentNode`,
  already in the document by then). The value still flows through `COMPOFFSET` → `position:relative`
  + `left`/`top`. Numeric px behaves exactly as before (numbers pass through `COMPRESPCT`).
- The build stage (`COMPGEOATTRS`) still writes only width/height, so position is resolved at
  insert time when the parent box is known — correct for percentage sizing.

### Design language (`js/factory/ascii.js`)

- `ASCIIWIREFLOATWORD = 'float'`; `asciiwirefloat(B)` scans a box's bare words and marks
  `B.POS = { ABSENT: false, ROW, COL }` when present. Set in `asciiwirebind` alongside `B.FIT`.
- `asciiwireorigin(B, COMMIT)` derives the parent-relative percentage offset from the box's drawn
  cell vs its parent cell (both in grid coords), returning `{ X, Y }` (each `null` when ≤ 0). A
  box with no parent (the section frame) returns null — no offset.
- `asciiwiregenerate.buildbox → placevalues` now folds the origin into the block's `place` as
  `"NN%"` strings alongside width/height, so the generated `makecard`/`board` object carries it and
  `insertelement` positions it. Blocks that don't opt in emit no x/y → unchanged.
- Extra `B.POS` field does not disturb `asciivalidate('wirebox', …)` (the checked record is built
  explicitly and does not include POS).

## Terminology

These inputs are DESIGNS (drawn compositions), not sheets. The wire generator and asciilayout both
consume a design; the `float` position word is a design-level claim on a box.

## Deliberate non-goals / follow-ups

- Root-section offset: not positioned by `float` (nothing to sit inside); the shell mounts it. If a
  design needs the whole board nudged, that is a shell/host concern, not this word.
- Percentage of the OUTER frame vs the immediate parent: derived against the immediate parent cell
  (what a designer sees for a nested board). Revisit if cross-board absolute anchoring is wanted.
- The frontend's astrochain flow model (`layoutflowfn`) currently applies widths only and does not
  yet go through `wire`-generated `insertelement`; adopting positioned boards there means either
  composing those boards through the wire language (recommended, since it now carries position) or
  adding a `margin-left %` path to the flow model. Deferred to the frontend pass.

## Gate results (2026-12-27)

- `node --check js/factory/ascii.js js/actors/composition.js` PASS.
- boardpositionprobe: 10/10 — `float` recognized; origins `left X 8.2% / right X 51%` (drawn columns,
  distinct); `place x:'50%' y:'25%'` on a 1000×600 parent → `left:500px top:150px`, `position:relative`;
  numeric `{x:40,y:20}` → `40px/20px` (backward compatible).
- asciidesign 36/36 · wireregression PASS · boot `BOOT OK: 13 programs, existence tests passed` ·
  rules lifecycle PASS · reportprobe PASS · layoutprobe PASS · astrocheck stages 29 blocks 572
  fn 78 writer 60 io 36 · roster checkrequirements 0 failures.

## Files

`js/factory/ascii.js` · `js/actors/composition.js` · `docs/BOARD-POSITION-REQUIREMENTS.md` · this
document.

## Next

1. Commit + push framework `main`.
2. Frontend: reconcile the astro board — decide flow-model widths vs composing boards through the
   wire language with `float` for the far-positioned cards (the §1.125 rail approximation the new
   position word can now express).
3. Influences "replaced-instead-of-added" — awaiting a headless repro target (live DOM snapshot of
   the influences card after a chart load); diagnosis is data-driven, not guessed.
