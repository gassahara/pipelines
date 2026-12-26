# WIRE-READER — handoff (running log, framework task 2026-12-26)

Task contract: `docs/WIRE-READER.md` (R1–R7, gates G1–G5, non-goals).
Origin: the 2026-12-26 G3 session; the user ruled the sheet must be read as one character stream —
the current `asciiwiresplit` reads rows as units, silently swallowing side-by-side directives and
leaving `:` residue (verified empirically on a live probe before this task opened).

## Decisions

- The fix is confined to the sensing stage (`asciiwiresplit` + two dead helpers deleted); parse
  records, hulls, bind, typing and generate keep their shapes — the stream model changes WHERE facts
  come from, not what they are (R4).
- Terminator = standalone vertical-family character (previous char is whitespace), or row end. This is
  the character-level form of the rule `asciiwirecutwall` already encoded at word level — R6 retires
  the helper in favour of the scanner using the rule directly.
- When a row records no directive at all, the retired-vocabulary lint still reads its ORIGINAL text
  (R5), preserving every WIRE_VOCAB message the astro battery depends on.

## Log

- [open] task created; requirements written; call-site census confirms `asciiwiretrimwall`/
  `asciiwirecutwall` are used only inside the split pass and can be deleted with the manifest updated.
- [done] `asciiwiresplit` rewritten as the stream scanner (R1–R3): `nextglyph` finds directives at ANY
  column, `postat` ends content at the next structural character, `blanks` erases exactly the consumed
  span, the scan resumes AT the terminator so walls survive byte-identical. Recursion only, no
  comments, ES5 (R7).
- [done] terminator rule settled by evidence, not by the first draft: the plain "vertical preceded by
  whitespace" boundary failed flush-drawn posts (`"button:Sign in|`) — a row-unit leftover assumption
  in the test sheets proved a space is NOT required for a wall to be a wall. Final rule (R2 corrected):
  `|` and the box-drawing verticals ALWAYS terminate (they are never directive syntax); `!` and `:` —
  the verticals that legitimately appear inside stamp faces and text — terminate only when
  whitespace-preceded. Battery: 8 regressions before the rule, 24/24 after.
- [done] R6: both dead helpers deleted; `bootloader.js` provides for `factory/ascii.js` now 32 names
  (the two removed), re-derived via `/tmp/opencode/v2requires.js`.

## Verification results (2026-12-26)

- G1 `node --check` clean (`ascii.js`, `bootloader.js`).
- G2 stream probes (`/tmp/opencode/v2stream.js`): two stamps one row → BOTH recorded
  (`button:go@5`, `label:ok@22`), cleaned row has ZERO `:`/`"` residue; glyph-free rows byte-unchanged;
  `@state` still reports its `WIRE_VOCAB` replacement; flush post (`click|`) terminates (battery row 4
  hulls: section/ signin/ houses boxes exact, one label each).
- G3 existing battery 24/24 unchanged; astro `[shell]` sheet re-verified UNSTACKED — four nav buttons
  side-by-side in one stamp row, PLAN OK, 11 gated routes + layout as designed (the stacked
  workaround is no longer needed).
- G4 browser: fwcheck 0 page errors · compilegate 21/21 · hello `errs: []` · waveboot T6a/T6b +
  "all 12 programs loaded" · compose arrange `APPLIED: true` (14 error-class lines = the known 13
  designed refusals + favicon 404, unchanged) · wire live example: both portals fire, 0 page errors.
- G5 requires graph: zero missing-requires on every row; no provides entry for deleted names.

## State / next

- Task CLOSED pending commit split (code: `ascii.js` + `bootloader.js`; docs: this pair +
  FRAMEWORK-PASS §3 reading-law sentence). Astro side follows: REBUILD-G3 §8.6 debt marked paid,
  F16 deviation note closed, the interim "directive owns its row" authoring rule lifted, and the
  `[shell]` sheet in the rebuild plan stays unstacked as design.
