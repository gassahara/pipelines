# CARDACTOR + MESSAGING — HANDOFF

Ledger for the framework constitution task: a CARD actor that owns drawn-card state, coordination
only through typed mailbox messages, and an async-by-nature relayout path. Requirements live in
`docs/CARDACTOR-REQUIREMENTS.md`.

## State (2026-12-27)

Built and gated on top of `33e089f` (relative draw + pane→card/panel→board rename). All changes are
in this working tree, pending the commit of this pass.

## What exists now

### CARDACTOR (`js/actors/drawing.js`)

- `CARDSSTATE` — the drawn-card table, closed in the module (records: ID, X, Y, WIDTH, HEIGHT, Z,
  PARENT, DECLARED). Declared draws (from `DRAW`) may not be downgraded by flow draws; enforced in
  `CARDACTORBUILD`.
- Messagetypes `CARDBUILD {DRAWN, OBJECTS?, DECLARED?}`, `CARDASK {ID, BOARD?}`,
  `CARDLIST {BOARD?}`, `CARDRELEASE {ID}` — registered on `CARDACTOR` with
  `CARDBEHAVIOR`/`REGISTERDISPATCH`; `STARTCARDACTOR` exposes GETSTATE/DISPATCH.
- Tell path: `DRAWOBJECTS` and `RENDERHANDLER_DRAW` send `CARDBUILD` via `SENDINSTRUCTION`
  (direct dispatch ⇒ the table is already updated when the draw call returns).

### LAYOUTSTATE (`js/actors/renderactor.js`)

- Relayout bookkeeping (PASS/SCHEDULED/INPASS/WATCHED/LAST/LASTROOT/RECORD/FITMONITOR list) lives in
  one closure with accessors; `FITMONITORTYPE`/`FITLISTTYPE` messages registered on `LAYOUTACTOR`
  (`fitmonitor` domquery unchanged for the frontend).
- `RELAYOUTPASS` is a promise chain: sync re-entry guard + pass bump, then
  `sendandawait('CARDACTOR','CARDLIST',{},2000,'RESPONSE')`; the reply builds the `DRAWN` map and
  `RELAYOUTRUN` executes the pass body with `DRAWN`/`FITTED` snapshots threaded into
  `RELAYOUTPROPOSALS`, `RELAYOUTAPPLYFIT`, `APPLYROW`, `FITPASS/FITREFIT` and the fixers in
  `renderactors.js` (they take snapshots as arguments — no ambient reads).
- `RELAYOUTSCHEDULE` records async pass failures through `LAYOUTSTATE.last`; `RENDERHANDLER_RELAYOUT`
  returns the chained `{RESPONSE}` (dispatch awaits handler promises).

### Mailbox only (`js/actors/mailactor.js` + `js/parser.js`)

- The ad-hoc sync `POSTMESSAGE` helper never survives this pass: removed from the file and the
  bootloader roster. Coordination uses the existing verbs — `SENDINSTRUCTION` tells and
  `sendandawait`/`exchange` asks over the registered `RESPONSE` type (promise fast path; no mailbox
  polling needed for known actors).
- `OPTIMIZERCOMMANDHANDLER` now awaits thenable optimizer check/apply results, so
  `layoutoverflow/layoutspacing/layoutoverlap` applies answer their snapshots asynchronously
  (`LAYOUTCORRECTSNAPS` = `Promise.all` of `CARDLIST` + `FITLIST` asks).
- `RENDERHANDLER_BOARDLAYOUTARRANGE` asks `CARDLIST` first and defers to
  `RENDERHANDLER_BOARDLAYOUTARRACED(ARGS, EL, DRAWNSET)` for the measured decision body.

## Files touched in this pass

`js/actors/drawing.js` · `js/actors/renderactor.js` · `js/actors/renderactorhandlers.js` ·
`js/actors/layoutengine.js` · `js/actors/renderactors.js` · `js/parser.js` · `js/bootloader.js`
(roster: `POSTMESSAGE` out; `sendandawait` into renderactor/layoutengine requires) ·
`docs/CARDACTOR-REQUIREMENTS.md` · this document.

## Gate results (2026-12-27)

- `node --check` all touched files PASS.
- jsdom full boot via `runpipelineboot` with the real manifest: `BOOT OK: 12 programs, existence
  tests passed` (existence checks catch any undeclared global reference).
- Live mailbox chain in the booted page: `CARDBUILD` tell → `CARDLIST` `COUNT:1` → `CARDASK`
  `FOUND:true X:5` → `FITLIST` `COUNT:0` → `CARDRELEASE` `APPLIED:true`. PASS.
- reportprobe (floating cards + fit monitors, relayout through the real `CARDLIST` ask): 7/7 PASS.
- wireregression PASS · layoutprobe exit 0 · astrocheck PASS stages 29 blocks 572 fn 78 writer 60
  io 36 (numbers identical to the pre-messaging state).
- `checkrequirements(pipelinesmanifest)`: 12 entries, 0 failures.

## Ordering facts that keep async safe

- Direct dispatch runs the handler synchronously inside `SENDINSTRUCTION`/`sendandawait`; only the
  result handoff is a microtask. So a `CARDBUILD` told during DRAW is visible to a `CARDLIST` asked
  by the next scheduled relayout.
- The re-entry guard is set before the ask, so scheduled passes cannot overlap; the flag clears in
  both settle branches.

## Next

1. Commit + push this pass (framework `main`).
2. Frontend: fix `layoutflowfn` per-card `<NN%>` extraction (side-by-side cards on one wall row must
   read their own marker, not the row's first); reconcile the astro board in the browser; verify the
   36 floating masters render without cards disappearing; right-rail compositions owed per §1.125.
3. Keep `docs/AUTOFIT-REFIT.md` in sync if the monitor contract grows (it needs no change for this
   pass — `fitmonitor`/`autofit`/`refit` wire verbs are untouched).
