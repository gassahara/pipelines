# WIRE-READER — handoff (running log, framework task 2026-12-26)

Task contract: `docs/WIRE-READER.md` (R1–R7, gates G1–G5, non-goals).
Origin: the user ruled on 2026-12-26 that the sheet is one character stream read cell by cell; the
old `asciiwiresplit` read rows as units — silently swallowing side-by-side directives and leaving
`:` residue (each defect demonstrated on a live probe before this task opened). This task closed
entirely inside the framework; nothing here depends on any consumer's state.

## Decisions

- The fix is confined to the sensing stage (`asciiwiresplit` + two dead helpers deleted); parse
  records, hulls, bind, typing and generate keep their shapes — the stream model changes WHERE facts
  come from, not what they are (R4).
- Terminator rule is character-level, not word-level: the retired `asciiwirecutwall` encoded the
  boundary at word granularity; the scanner applies it per cell instead (R6).
- When a row records no directive at all, the retired-vocabulary lint still reads its ORIGINAL text
  (R5), preserving every `WIRE_VOCAB` replacement message the reading battery depends on.
- The stream gate lives at `check/wirestream.js` (repo convention: `check/` holds untracked standing
  harnesses, like `routeemulation.sh`); docs record its results.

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
- [done] R6: both dead helpers deleted; `bootloader.js` provides for `factory/ascii.js` corrected
  (111 names total, 28 wire-family — the two removed; a live page census on 2026-12-26 confirms both
  gone; earlier line in this file claiming "32 names" was itself an unverified claim — corrected here
  by measurement, the rule this task exists to enforce).
- [done] `check/wirestream.js` written as the permanent stream gate (7 assertions) after the first
  draft's two harness bugs (wrong wall count expectation; a diagnostic sink that swallowed the very
  messages it asserted) — fixed, ALL PASS.

## Verification results (final, re-run 2026-12-26 on committed code)

- G1 `node --check` clean (`js/factory/ascii.js`, `js/bootloader.js`).
- G2 `node check/wirestream.js` → ALL PASS: two stamps on one row recorded with clean ARGS and ZERO
  `:`/`"` residue; all six walls of the doubled boxes stand where content ended; a flush post
  terminates the stamp (`"button:go|` → TEXT `go`); three portals on one row collected left-to-right;
  glyph-free rows byte-unchanged; the retired `->` arrow still names its replacement.
- G3 reading battery 24/24 unchanged (structure, refusals, positioned typing, measure theory after
  the full read); the framework wire example `/tmp/opencode/v2wiresheet.js` PLANs OK (all 10
  directives, portals gated, measures committed).
- G4 browser: fwcheck 0 page errors · compilegate 21/21 · hello `errs: []` · waveboot T6a/T6b +
  "all 12 programs loaded" · compose arrange `APPLIED: true` (14 error-class lines = the known 13
  designed refusals + favicon 404, unchanged) · `docs/example/wire/` live: both portals fire,
  0 page errors.
- G5 requires graph: zero missing-requires on every row; no provides entry for deleted names.

## State

- CLOSED. Commits: `03faabd` (reader code + manifest), `de76fbb` (task docs + FRAMEWORK-PASS §3.3
  reading law), and this docs-final commit (self-contained contract/handoff + `check/wirestream.js`).
- The reading law now stated in `docs/FRAMEWORK-PASS.md` §3.3 is the shipped behaviour; authors of
  wire sheets note one consequence: glyphs are language ANYWHERE, so decorative prose must avoid
  `"@?()$&^%` or the sheet refuses loudly (which is the point).
- Nothing is owed by this task. Any downstream ledger updates are that downstream's own work.
