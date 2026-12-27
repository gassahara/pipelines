# BOARD POSITION — REQUIREMENTS

Position is a first-class part of a composed design. Boards, cards and elements must be placeable
where the design drew them, not only where document order drops them. This binds the design/wire
language and the composition insert path. Follows `CARDACTOR-REQUIREMENTS.md`; position stays
relative (R4) — a resolved offset, never absolute.

## R1 — Insert already carries position; designs must emit it

- `insertelement` passes each object's `place` to `COMPPLACEONINSERT`, which already writes a
  parent-relative `left`/`top` offset (position `relative`) when x/y are present. Width/height
  already flow as strings. The gap was authoring: the design language stated size but never
  position. So extending the language is the fix, not new plumbing.

## R2 — Position units and resolution

- `place.x`/`place.y` accept a number (px) or a percentage string (`"51%"`, `"25%"`).
- A percentage resolves against the MEASURED parent box at insert time (the parent node the object
  is being appended into), never against a hard-coded frame. Numeric px is honoured unchanged so
  every existing design behaves identically.
- Resolution is px-accurate and relative: `COMPRESPCT` turns `"51%"` of a 1000px parent into 510,
  then the same relative-offset path (`COMPOFFSET`, `position:relative`) places it. Never absolute.

## R3 — Opt-in, derived from the drawn spot

- A box states `float` (a bare word inside it) to claim its drawn position. Absent the word, the
  box flows exactly as before — nothing in a design moves unless authored.
- `float` position is DERIVED from the box's own drawn geometry: its top-left cell relative to its
  parent box's cell, as a percentage (the same column the ascii shows). A complex composition
  therefore positions boards and cards by drawing them where they belong — the wire language needs
  no per-box pixel math.
- A root section box (no parent) gets no offset from `float` (it has nothing to sit inside); the
  shell attaches it. Only nested boards/cards are positioned.

## R4 — Wire-language compatibility

- The `wire` language reserves `%` for the style pass (`% ruleset`); design widths in the wire path
  use drawn columns or `<NNpx>`, while the `asciilayout` path uses `<NN%>` measures. The `float`
  position word lives in the box interior (a bare word) and is orthogonal to both, so it never
  collides with the `%` directive.

## R5 — Gate set

1. `node --check` on every touched file.
2. boardpositionprobe — `float` recognized, drawn-column origin derived (left ≠ right), `%`→px
   resolved against measured parent as a `relative` offset, numeric px still honoured.
3. asciidesign 36/36 (additive: existing designs unchanged), wireregression (wire example compiles).
4. reportprobe, layoutprobe, boot probe + rules lifecycle, astrocheck, roster checkrequirements.
