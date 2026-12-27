# CARDACTOR + MESSAGING — REQUIREMENTS

Binding rules for drawn geometry and actor coordination in this framework. They exist because a
design may target a single card, boards may nest, and a coordinate owned by two places is a bug
waiting for the second owner.

## R1 — Closed state, no globals

- Every actor keeps its mutable state in its own closure. `CARDSSTATE` lives in
  `js/actors/drawing.js`; `LAYOUTSTATE` (pass, scheduled, inpass, watched, record, fit) lives in
  `js/actors/renderactor.js`. No file may reach into another actor's table.
- The only real global is the world ENV owned by the worldmap actor (`WORLDMAPACTOR`), reached
  through declared messages, never by direct reference.
- Functional, recursive, declarative style; arguments transparent at access. A helper that reads a
  module-level mutable is not acceptable where an argument or a message reply is possible.

## R2 — Messages are the only coordination

- Actors coordinate through the existing mailbox only:
  - tell (no reply needed): `SENDINSTRUCTION(recipient, type, payload, tag, sender)`;
  - ask (reply needed): `sendandawait(recipient, type, payload, timeout, 'RESPONSE')` (or
    `exchange`), which rides the direct promise path for registered response types.
- No parallel message APIs. The ad-hoc `POSTMESSAGE` helper (sync invoke + response unwrap) is
  retired and must not be reintroduced. A second transport with its own semantics invites callers
  to bypass strategy, validation, and timing of the real one.
- Every message field is declared in a `messagetype` with honest types (`stringtype`,
  `arraytype`, `optionaltype`, …). Undeclared keys are stripped by payload extraction.
- Response types used across actors are registered (`REGISTERRESPONSETYPE`) so the mailbox can
  fast-path them; `DOMRESULT`, `SCRIPTLOADED` and the generic `RESPONSE` are the registered set.

## R3 — Actors are async by nature

- An ask never freezes the caller's tick. Callers that need another actor's answer return promises
  and continue in `.then`; dispatch (`DISPATCHTOACTOR`) already awaits handler results.
- The relayout pass is the reference shape: the re-entry guard and pass marking are synchronous,
  the drawn snapshot is an ask, and the run body executes only when the reply arrives.
- Scheduled work (rAF/setTimeout relayout, monitors) must tolerate the async gap and must not spin
  waiting for a reply.

## R4 — DRAW IS RELATIVE, NEVER ABSOLUTE

- Drawn cards are positioned `relative` with flow-slot offsets computed against the
  `offsetParent` anchor (`DRAWWRITE`). `absolute`/`fixed` are reserved for overlays (modals).
- The card table records each drawn entry (id, x, y, width, height, z, parent board, declared) so
  fixers reason about targets from declared facts, not from CSS guesses.
- Content asks, container places; parents never own children's coordinates.

## R5 — Vocabulary and file discipline

- Only boards, cards, elements, bays. No panes, panels, rows, columns, pagers, tables. No emojis
  (SVG glyphs). Ids lowercase. No comments. Files ≤1000 lines.

## R6 — Gate set for any change under these rules

1. `node --check` on every touched file.
2. reportprobe — relayout runs a real `CARDLIST` ask through the mailbox (7 checks).
3. wireregression and layoutprobe (wire example + ascii/draw flow).
4. astrocheck against the astro frontend pipelines (compile of all stage programs).
5. bootloader `checkrequirements` over the manifest (requires/provides roster parity) plus a real
   boot report (`ok: true`).
