# WIRE-READER — requirements for the character-stream fix (framework task, 2026-12-26)

Task: rebuild the wire layer's sheet reading in `js/factory/ascii.js` from the row-unit model
(`leadof` + `blankfrom`) to the character-stream model ruled by the user. Tracked here, not in the
consumer repo: this is a framework correctness fix, not a frontend accommodation (M11 unaffected).
Running log: `docs/WIRE-READER-HANDOFF.md`.

## 1. The ruling (verbatim basis)

> the sheet is one character string read character by character, giving information about the diagram

There is no "row to process." Walls, bracketed ids, dimension markers and wire glyphs are ONE class of
positional observation gathered in a single scan. A directive's content runs to the next STRUCTURAL
character — a standalone box post (a vertical-family character preceded by whitespace), the wall the
stream is itself reading — not to end-of-row. Ownership of a fact is decided at commit, by hull
containment (F15), never by which row it began on. Side-by-side boxes are native.

Consequences the current code violates and this fix must end:
1. a second directive on a row is silently swallowed as face-text of the first (no diagnostic);
2. `:` and other vertical-family characters from consumed ARGS survive blanking as fake posts;
3. `asciiwirecutwall` knows the correct boundary rule and is never called (dead code);
4. "one directive per row" was wrongly promoted from bug to authoring law.

## 2. Requirements (binding for the implementation)

- **R1 Stream scan.** One recursive pass per grid row, position-driven: every glyph character anywhere
  in the row opens a directive; its content runs to the next standalone post or row end; after the
  terminator the scan resumes. N directives per row.
- **R2 Standalone test.** A vertical-family character terminates content only when the previous
  character is whitespace (that is the difference between the `:` in `"button:go` and the box's `|`).
- **R3 Exact blanking.** Only the consumed span [glyph, terminator) is replaced with spaces — the
  terminator and every structural character stay in the grid; no `:` residue anywhere.
- **R4 Same record.** Directives keep the existing record shape (KIND, GLYPH, ROW, COL, parsed
  arguments); `asciiwireparseargs`, the hull reader, `asciiwirebind`, the typing pass and the
  generator are untouched — the fix is the sensing stage only.
- **R5 Loud failures stay loud.** A glyph whose arguments fail to parse raises the positioned defect it
  does today; when a row records NO directive, the retired-vocabulary lint (`WIRE_VOCAB`) runs over
  its original text exactly as today.
- **R6 Dead code dies.** `asciiwiretrimwall` / `asciiwirecutwall` are removed (their rules live in the
  stream scanner); the manifest `provides` for `factory/ascii.js` is recomputed truthfully.
- **R7 Style.** ES5, no comments (F10), no regex, recursion + map/reduce only (no for/while in the new
  code), consistent with the file's existing voice.

## 3. Acceptance gates (all must pass; results go to the handoff)

- G1 `node --check` clean on `ascii.js` + `bootloader.js`.
- G2 New stream tests: two stamped boxes side-by-side → both stamps recorded with clean ARGS; the
  cleaned row contains no `:` inside the consumed spans; a four-button nav row yields four stamp
  records; `@state` still reports its `WIRE_VOCAB` replacement; glyph-free rows byte-unchanged.
- G3 Existing battery unchanged: `/tmp/opencode/v2wiretest.js` 24/24; `/tmp/opencode/v2wiresheet.js`
  PLAN OK; the `[shell]` sheet re-verified UNSTACKED (four nav buttons side by side — the exact case
  the row model lost).
- G4 Browser gates: fwcheck 0 page errors, compose verdict unchanged (its 13 designed refusals
  included), hello `errs: []`, compilegate 21/21, waveboot T6a/T6b, wire live example green.
- G5 Manifest truth: `/tmp/opencode/v2requires.js` zero missing-requires on every row; no provides
  entry for deleted names.

## 4. Non-goals

- No grammar changes (markers, portals, stamps, types stay as F16 rules them).
- No astro sheet edits beyond the verification harness; the `[shell]` un-stack in `frontend/` is
  consumer work that follows.
- No other framework files touched.
