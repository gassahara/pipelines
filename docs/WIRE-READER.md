# WIRE-READER — requirements: the design is a character stream (framework task, 2026-12-26)

> Note: the unified specification for the wiring language is [docs/WIRING-LANGUAGE.md](WIRING-LANGUAGE.md).

Task: rebuild the wire layer's design reading in `js/factory/ascii.js` from a line-unit model
(one leading glyph per line, consumed to end-of-line) to the character-stream model. The task is defined,
implemented, and closed entirely by framework artifacts; its verification lives in
`check/wirestream.js` and the existing gates below. Running log: `docs/WIRE-READER-HANDOFF.md`.

## 1. The ruling

> the design is one character string read character by character, giving information about the diagram

There is no "line to process." Walls, bracketed ids, dimension markers and wire glyphs are ONE class of
positional observation gathered in a single scan. A directive's content runs to the next STRUCTURAL
character — the wall the stream is itself reading — not to end-of-line. Ownership of a fact is decided
at commit, by hull containment (F15), never by which line it began on. Side-by-side boxes are native.

Defects this ends (each demonstrated on the old reader before the task opened):
1. a second directive on a row is silently swallowed as face-text of the first (no diagnostic);
2. `:` and other vertical-family characters from consumed ARGS survive blanking as fake posts;
3. `asciiwirecutwall` knew the boundary rule and was never called (dead code);
4. "one directive per row" — a bug promoted to authoring law.

## 2. Requirements (binding for the implementation)

- **R1 Stream scan.** One recursive pass per row, position-driven: every glyph character ANYWHERE in
  the row opens a directive; content runs to the next terminator or row end; the scan resumes AT the
  terminator. N directives per row.
- **R2 Terminator rule.** `|` and the box-drawing verticals ALWAYS end content (they are never
  directive syntax); `!` and `:` end it only when whitespace-preceded (that is what keeps the
  `TYPE:text` colon of a stamp inside while a wall still closes the fact).
- **R3 Exact blanking.** Only the consumed span [glyph, terminator) is replaced with spaces — the
  terminator and every structural character stay in the grid; no residue anywhere.
- **R4 Same record.** Directive records keep their shape (KIND, GLYPH, ROW, COL, parsed arguments);
  `asciiwireparseargs`, the hull reader, `asciiwirebind`, the typing pass and the generator are
  untouched — the fix is the sensing stage only.
- **R5 Loud failures stay loud.** A glyph whose arguments fail to parse raises the positioned defect it
  did before; when a row records NO directive, the retired-vocabulary lint (`WIRE_VOCAB`) runs over
  its original text exactly as before.
- **R6 Dead code dies.** `asciiwiretrimwall` / `asciiwirecutwall` are removed; the manifest `provides`
  for `factory/ascii.js` is recomputed truthfully.
- **R7 Style.** ES5, no comments (F10), no regex, recursion + map/reduce only (no for/while in the new
  code), consistent with the file's existing voice.

## 3. Acceptance gates (all pass; results in the handoff)

- G1 `node --check` clean on `js/factory/ascii.js` + `js/bootloader.js`.
- G2 `node check/wirestream.js` ALL PASS: side-by-side stamps both recorded with clean ARGS; zero
  residue; walls intact at content end; a flush post terminates; three portals on one row recorded
  left-to-right; glyph-free rows byte-unchanged; `WIRE_VOCAB` replacement still reported.
- G3 Existing reading battery unchanged: 24/24 (structure, refusals, positioned typing, measure
  theory committed after the full read) — `/tmp/opencode/v2wiretest.js` style battery re-run, and the
  framework's own wire sheet example `/tmp/opencode/v2wiresheet.js` PLANs OK.
- G4 Browser: fwcheck 0 page errors; compilegate 21/21; hello `errs: []`; waveboot T6a/T6b; compose
  verdict unchanged; `docs/example/wire/` live: both portals fire, 0 page errors.
- G5 Manifest: `v2requires.js` zero missing-requires on every row; no provides entry for deleted names.

## 4. Non-goals

- No grammar changes: markers, portals, stamps, typing stay as the language rules them (F16).
- No changes to any other framework file.
