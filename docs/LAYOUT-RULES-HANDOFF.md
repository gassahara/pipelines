# LAYOUT RULES — HANDOFF

Ledger for expressing the layout policies as one declared, runtime-updatable language consumed by
`asciilayout`, `relayout`, `wire` and the fit/arrange engines. Requirements:
`docs/LAYOUT-RULES-REQUIREMENTS.md`.

## State (2026-12-27)

Built on top of `07ac6f4` (CARD actor + mailbox-only messaging). The rules store, kinds table,
validation, and LAYOUTACTOR messages are new; every consumer was threaded through declared
arguments, never ambient reads.

### Fit push (added after the live astro board audit)

The browser dump (compare-p5-landscape) showed flow-model cards with runaway relative offsets
(tops > 12000px, negative lefts, board grown to 14154px): refit monitors were pushing siblings in
a flex board where flow ALREADY repositions neighbours, and every pass compounded. Fixed as
language, not new code paths: `fit` gained `push: 'siblings' | 'flow'` (default `siblings` —
nothing changes until declared). `RELAYOUTFITPASS` resolves fit rules PER TARGET via
`LAYOUTRULESfor`, and `FITREFIT` with `push:'flow'` grows its own box and answers
`SIBLINGS:'flow'` without ever writing sibling top/left/width. The astro shell now declares
`{kind:'fit', push:'flow'}` on boardroot with `LAYOUTSETRULES` in its BOOT stage.
boardpositionprobe covers both branches (13/13); reportprobe confirms the default is
byte-identical to the old behaviour.

## What exists now

### The language (`js/actors/layoutrules.js`)

- `LAYOUTRULESKINDS`: read, reading, relation, ladder, budget, veto, guard, fit, arrange.
- `LAYOUTRULESPEC`: closed param table per kind (numbers with bounds, booleans, enums, enum-lists,
  ascending number-lists, sparse shape-weight objects). Defaults reproduce the historical
  constants exactly.
- `LAYOUTRULESTATE`: target-keyed closure table. `LAYOUTRULESvalidate` answers
  `{APPLIED, REJECTED[]}` with per-item reasons; `LAYOUTRULESmerge(TARGET)` walks the DOM parent
  chain (element → card → board, innermost wins, stops at 64 ancestors) over the defaults;
  `LAYOUTRULESfor(TARGET, KIND)` narrows it; `LAYOUTRULESasciiview` folds read+reading into the
  `cells`-shaped object the ascii compiler takes.
- Messages on LAYOUTACTOR: `LAYOUTSETRULES`, `LAYOUTDROPRULES`, `LAYOUTRULESQUERY` (shapes in the
  requirements doc, R3/R5).
- The manifest is 13 rows: `actors/layoutrules.js` loads directly after `actors/mailactor.js`.

### Threading

- relayout (`js/actors/renderactor.js`): `RELAYOUTRUN` merges `LAYOUTRULESmerge(ROOT)` once per
  pass — `budget` fills any `OPTS` numeric the caller left undefined (explicit per-pass arguments
  still win), `ladder.stages` drives `RELAYOUTLADDER(STAGES)` (unknown stage names dropped,
  roster order honoured), `RULES.fit` feeds `RELAYOUTFITPASS(CTX, FITLIST, FITRULES)` where
  `FITAUTOFIT` honours `clampviewport` and `FITREFIT` honours `beside` (`adaptive` keeps the old
  bothRefit/avail<1 behaviour; `reflow` forces reflow-below, `shrink` forces resize-beside) and
  `reflowgap` replaces the hardcoded 8. Per element: `veto.fixed`/`veto.control` gate proposal
  skips, `veto.drawn` gates the drawn-geometry veto, `guard.keep` selects the keep-rule
  (`gain-and-violations` default, `violations-only` skips the gain floor).
- arrange (`js/actors/layoutengine.js` + `js/factory/design.js`): the arraced pass resolves
  `LAYOUTRULESfor(EL, 'arrange')`, uses `gap` as the last gap fallback, and hands the whole object
  as the new transparent `RULES` argument through `optimizerapply('boardorganizer', …, {rules})`
  into `BOARDDECIDE(MEASURE, CARDS, LATCH, MEMORY, W, G, RULES)`. design.js threads it through
  `BOARDCLASSIFY`/`BOARDBOUNDARYWIDTH/HEIGHT` (widthedges/heightedges), `BOARDSTEPCLASS` (sticky),
  `BOARDSPACING` (gap fallback), `BOARDRANK` (order — custom order also renumbers the tie-break
  INDEX), `BOARDGEOM` (narrowcap) and `BOARDPRE` (sparse per-shape `bases` overrides).
- asciilayout (`js/parser.js` + `js/factory/ascii.js`): `compileasciilayoutblock` now QUERYs
  `LAYOUTRULESQUERY` for the subject (element id, or block `id`) when `cells`/`relations` were not
  given as chain values; explicit chain values still win untouched. `asciiproposals` takes the
  `prefer` list and re-ranks the reading families (unbound always last); `ASCIIDEFAULTS` gained
  `prefer` with the historical order.
- wire (`factory/ascii.js` generate path): unchanged by design — the `fitmonitor`/`boardlayout`
  blocks the sheet emits resolve their rules from the store at execution, so sheets move with
  live policy without a new glyph.

## Deliberate non-goals

- `BOARDPRE` content-kind affinities (prose/form/tabular bonuses), `BOARDPOST` tight penalties,
  and `BOARDHARD` feasibility reasons remain algorithm structure, not first-pass knobs; `bases`
  covers the tuning an operator actually reaches for. If affinity tables prove needed at RT they
  enter as further `arrange` params, same closed-validation discipline.
- `layoutrules(rules)` (lowercase, layoutengine.js) is the older rectify-constraint normalizer.
  Different name, different job; untouched.
- No rule text enters the ascii/wire drawing language; rules are values (messages/chain objects),
  keeping the sheet gates byte-stable.

## Gate results (2026-12-27)

- `node --check` all seven touched files PASS.
- jsdom boot: `BOOT OK: 13 programs, existence tests passed`.
- Rules lifecycle over the mailbox: `LAYOUTSETRULES` applied 2, rejected 2 with reasons
  (`unknown kind`, `mingap below minimum 0`); `LAYOUTRULESQUERY` EFFECTIVE merged
  (`passes:1`, `veto.drawn:false` over defaults), DECLARED listed only installed kinds;
  `LAYOUTDROPRULES` → defaults restored. PASS.
- reportprobe: original 7/7 byte-identical outcomes (defaults == old constants), plus runtime
  proof — installed `ladder ['spacing','overflow']` + `budget passes:1` re-shaped the next pass
  (2 stage rows vs 14 = 7×2 rounds), drop restored the seven-stage ladder. `RESULT runtime rules
  PASS`.
- wireregression PASS · layoutprobe PASS · astrocheck PASS stages 29 blocks 572 fn 78 writer 60
  io 36 · asciidesign 36/36 · roster checkrequirements 13 entries 0 failures.

## Files

`js/actors/layoutrules.js` (new) · `js/actors/renderactor.js` · `js/actors/layoutengine.js` ·
`js/factory/design.js` · `js/factory/ascii.js` · `js/parser.js` · `js/bootloader.js` ·
`docs/LAYOUT-RULES-REQUIREMENTS.md` · this document.

## Next

1. Commit + push framework `main` after this pass.
2. Astro frontend: register per-board default rules at boot in astrochain if the floating designs
   need board-level budgets (e.g. tighter `mingain` on INSPECT spreads); the right-rail
   compositions owed in §1.125 may now be expressible as board `arrange`/`veto` rules rather than
   new code.
3. Fix `layoutflowfn` per-card `<NN%>` extraction (frontend draft bug, unchanged by this pass).
4. Consider a `reading` demo on one master once the frontend reconciles (prefer `own` first to
   bind measures to inner boxes).

## Later note (2026-12-29, `policy` block subtask)

The install surface closed here as "actor conversation, no block parsing surface" is now
`objectblock('policy', ...)` in `js/parser.js` (`kind: 'layout'` speaks these verbs —
`LAYOUTSETRULES`/`LAYOUTDROPRULES`/`LAYOUTRULESQUERY`; `kind: 'style'` speaks the symmetric
`STYLE*` verbs on STYLERACTOR). Compile-time rule validation (`LAYOUTRULESvalidate` on literal
`rules`), board-not-found refusals, `mode: 'install' | 'drop' | 'query'` and the re-apply stage
(style policies re-applied before the ladder in every relayout pass, hard floors untouched) are
documented in `docs/BLOCK-CONTRACTS.md` Part D and `docs/USER-APP-GUIDE.md`. The R1–R6 store
honesty contract above is unchanged and mirrored by the style store.
