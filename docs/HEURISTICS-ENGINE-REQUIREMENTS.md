# HEURISTICS ENGINE — REQUIREMENTS

The relayout engine's several optimizers will collide — several origins want the same element
property in the same pass. Collisions are NOT the bug; undeclared winning rules are. This task
consolidates the engine around a theory table that declares who wins, per target, at runtime.
Follows `CARDACTOR-REQUIREMENTS.md` and `LAYOUT-RULES-REQUIREMENTS.md`.

## R1 — One arbitrator, one table

- Every instrumented engine write goes through `LAYOUTRULESHIERCLASH(ID, PROPS, ORIGIN)`
  (`js/actors/layoutrules.js`) — claims, precedence, and the clash ledger live in one closure
  beside the rules language, not inside any single optimizer.
- Origins: `draw` (declared design geometry), `fit` (content honesty: autofit/refit), `fixers`
  (safety stages: overflow/overlay/overlap/spacing/scrollability), `proposals` (opportunistic
  gain-based changes), `arrange` (board organizer container styles).
- The theory table is the `cascade` rule kind: `{ order: [origins], mode: 'observe'|'enforce' }`
  — ordinary LAYOUT RULES data on any target, installed by `LAYOUTSETRULES`, resolved per element
  through containment (a card's own cascade beats its board's), closed validation, defaults
  `order: draw → fit → fixers → proposals → arrange`, `mode: observe`.

## R2 — Semantics of a clash

- First writer claims each (element, property). A same-origin rewrite never clashes.
- A challenger with EQUAL OR HIGHER rank (earlier in the order) takes the claim over and writes —
  takeover is logged.
- A lower-rank challenger: in `observe` it writes anyway and the clash is logged (today's
  temporal behaviour, fully visible); in `enforce` the write is denied and denied in the report.
- Every clash logs `{ELEMENT, ORIGIN, MODE, PROPS:[{PROPERTY, HELDBY, WANTS}], APPLIED, DENIED,
  SEQ}` — drained into `REPORT.COLLISIONS` per pass.

## R3 — Behavior preservation until declared

- Default mode `observe` means adopting this consolidation changes no outcome: probes must show
  byte-identical geometry, with the collision ledger populated as evidence.
- `enforce` flips per target by message only. The decision of who wins is made from recorded
  clashes, never silently in code.
- Rollback (guard failures) releases the rolled-back origin's claims; root replacement
  (`HTML/SETHTML/RESTOREBODYHTML/CLEAR/REMOVE`) clears the whole claim registry alongside the
  write record. Draw claims seed from `CARDACTOR`'s drawn set at every pass start, so declared
  geometry is protected even if claims were cleared.

## R4 — Instrumented sites

- `draw`: `DRAWWRITE` claims left/top/width/height/z at draw time.
- `fit`: `FITAUTOFIT` and `FITREFIT` claim every property they write — own width/height, and
  sibling top/left/width for push-down/reflow/resize (subject to `fit.push`).
- `proposals`: `RELAYOUTAPPLYFIT` claims the property before mutating, returns
  `REASON:'cascade-held:<origin>'` when denied, releases on rollback.
- `arrange`: `BOARDLAYOUTGRID` claims display/gap/grid-template-columns; denied props are skipped
  while the arrangement decision itself stays intact.
- `fixers` are RANKED in the table but not yet instrumented (they write deep inside
  renderactors.js helpers); their current protection remains the drawn/fixed vetoes. Instrumenting
  them is the follow-up that `enforce` mode requires before any safety-critical ordering flip.

## R5 — Honesty surfaces

- `LAYOUTRULESQUERY` already answers EFFECTIVE per kind — cascade included — so an operator can
  read the governing table before deciding.
- The relayout report carries COLLISIONS; the fit actions name denials (`push-denied:<id>`,
  `resize-denied:<id>`) in their own entries. Nothing is silently dropped.

## R6 — Gate set

1. `node --check` all touched files.
2. bootprobe: cascade lifecycle over the mailbox (defaults → enforce set → effective query → drop
   → observe) + full boot existence/vocabulary/roster aggregates.
3. boardpositionprobe: hierarchy unit semantics — observe writes+logs, enforce denies lower rank,
   higher-rank takeover, self-rewrite unaffected, claim clear, per-target table resolution.
4. reportprobe: original seven outcomes byte-identical under observe, plus COLLISIONS array.
5. layoutprobe, wireregression, astrocheck, asciidesign 36/36.
