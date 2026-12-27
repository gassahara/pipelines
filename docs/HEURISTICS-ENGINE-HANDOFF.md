# HEURISTICS ENGINE — HANDOFF

Ledger for consolidating the layout heuristics behind one theory table (who wins a collision),
per `docs/HEURISTICS-ENGINE-REQUIREMENTS.md`. Astro frontend work stays paused until this task is
green, pushed, and recorded.

## State (2026-12-27)

Complete on top of `2d606d6` (fit push rule). Engine consolidated in observe mode: behaviour and
every probe outcome unchanged; collisions now visible and arbitrable per target.

## What was built

### Theory table (`js/actors/layoutrules.js`)

- `LAYOUTRULESORIGINS`: draw · fit · fixers · proposals · arrange; new closed kind `cascade`
  (`order` enumlist, `mode` observe/enforce, defaults draw-first and observe) — so the table is
  ordinary rules data on any board/card/element, updated at runtime via `LAYOUTSETRULES`.
- `LAYOUTRULESHIERARCHY` closure: claim registry (element → property → origin), clash ledger
  (400-entry cap), sequence counter. Public verbs: `LAYOUTRULESHIERCLASH(ID, PROPS, ORIGIN)` →
  `{ALLOWED, DENIED, CLASHED, MODE}`; `LAYOUTRULESHIERRELEASE`, `LAYOUTRULESHIERSEED`,
  `LAYOUTRULESHIERRESET`, `LAYOUTRULESHIERCLASHES`, `LAYOUTRULESHIERCLAIMCLEAR`.
- Clash resolution: unheld → claim+allow; same origin → allow; challenger rank ≤ holder → takeover
  (logged); else allow in observe, deny in enforce. `ID` accepts element or id; the cascade used is
  the TARGET's own EFFECTIVE (containment walk), so a card can enforce while its board observes.
- The arbitrator lives in the rules file deliberately: it loads before every consumer (manifest
  row 4), fixing the renderactorhandlers→renderactor back-reference a renderactor-side design
  would have created.

### Instrumented sites

- relayout (`renderactor.js`): pass start resets the ledger and seeds every CARDACTOR-drawn id
  with draw claims; `RELAYOUTAPPLYFIT` claims its property (`cascade-held:<origin>` on denial,
  release on rollback); `FITAUTOFIT`/`FITREFIT` claim every write including sibling
  push-down/reflow/resize (denials appear as `push-denied:`/`resize-denied:`); `REPORT.COLLISIONS`
  drained per pass; `RELAYOUTRECORDCLEAR` also clears claims.
- draw (`renderactorhandlers.js`): `DRAWWRITE` claims left/top/width/height/z on the drawn element.
- arrange (`layoutengine.js`): `BOARDLAYOUTGRID` claims display/gap/grid-template-columns; denied
  props skipped without disturbing the decision.

### Load-order and roster

- Manifest still 13 rows; `actors/layoutrules.js` now provides the hierarchy verbs and
  `LAYOUTRULESORIGINS`; renderactor requires the six verbs, renderactorhandlers and layoutengine
  require `LAYOUTRULESHIERCLASH`. `checkrequirements` 0 failures.

## Known boundaries (deliberate)

- Fixers (`fixers` origin) are ranked but not instrumented — their style writes sit deep in the
  LCCORRECT* helpers (renderactors.js). Observe mode's ledger currently reports draw/fit/proposals/
  arrange clashes; wiring fixer writes through the same verb is the next increment and a
  prerequisite before enforcing any order that ranks fixers above others.
- Frontend styler writes (display/width from astrochain/astrocards) live outside the engine pass;
  the collision history there was resolved by single-authority ownership (§1.129), not by this
  table. The `cascade` kind governs the engine; the chain governs its own styler order.
- Enforce mode is not yet declared anywhere (defaults everywhere). Astro board decisions should
  come from its live COLLISIONS evidence once fixers are instrumented.

## Gate results (2026-12-27)

- `node --check`: layoutrules/renderactor/renderactorhandlers/layoutengine/bootloader PASS.
- bootprobe: `BOOT OK: 13 programs, existence tests passed` + `cascade rule lifecycle PASS`
  (defaults observed → enforce installed → EFFECTIVE query confirms order+mode → drop restores)
  alongside the unchanged card/message chain.
- boardpositionprobe: 19/19 including six new hierarchy checks — observe writes-and-logs, enforce
  denies lower rank, higher rank takes over, self rewrite clean, claim-clear empties ledger,
  per-target table resolution through the store.
- reportprobe: seven original outcomes byte-identical (`place 0 / sky 0 / bodies 550 / craft 350 /
  board 950`), COLLISIONS array present, runtime-reshaping rules still PASS.
- layoutprobe exit 0 · wireregression PASS · astrocheck `29 / 574 / 78 / 60 / 38` · asciidesign
  36/36 · roster 13 entries 0 failures.

## Files

`js/actors/layoutrules.js` · `js/actors/renderactor.js` · `js/actors/renderactorhandlers.js` ·
`js/actors/layoutengine.js` · `js/bootloader.js` · `docs/HEURISTICS-ENGINE-REQUIREMENTS.md` ·
this document · `docs/LAYOUT-RULES-REQUIREMENTS.md` (kinds roster line).

## Next (in order)

1. Commit + push this pass (framework `main`) — this task ends with the push.
2. Instrument fixer writes (LCCORRECT* helpers) through `LAYOUTRULESHIERCLASH` — the last origin
   before any board flips to enforce.
3. Astro resume (paused): reload the live board, read `REPORT.COLLISIONS` from relayout reports,
   then decide the boardroot/inspect-board cascade rows from evidence and set enforce where it
   earns its keep.
