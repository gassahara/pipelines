# LAYOUT RULES — REQUIREMENTS

The language that lets `asciilayout`, `relayout`, `wire`, and the fit/arrange engines speak one
policy vocabulary, so heuristics are live data instead of baked-in constants. Follows the actor
constitution in `docs/CARDACTOR-REQUIREMENTS.md`; this document binds the rules language itself.

## R1 — Heuristics belong to the things being laid out

- There is no global ruleset. Rules attach to targets: a board id, a card id, an element id.
- Effective policy for an object = the object's own rules, overridden by its containers walking
  the DOM parent chain inward: nearest declarer wins; the kind's default table sits under
  everything as language semantics (not a scope someone can write to).
- Precedence in any single decision: explicit per-pass argument (block `options`, `cells`,
  `relations`, `gap`) > nearest target rule > kind default.

## R2 — The table is closed

- Kinds are a fixed roster: `read`, `reading`, `relation`, `ladder`, `budget`, `veto`, `guard`,
  `fit`, `arrange`, `weights`, `bounds`, `placement` (the heuristics-engine tiers —
  `docs/HEURISTICS-ENGINE-REQUIREMENTS.md`). A rule item is `{ KIND, PARAMS }`.
- Every kind declares its params with types, enums, bounds and defaults
  (`LAYOUTRULESPEC`); unknown kinds and unknown params are REJECTED with a reason, never thrown
  away silently and never partially applied by magic.
- The defaults equal the historical constants exactly (slack 24, mingap 12, mingain 200,
  minfill 5000, passes 2 clamped 1–4, ladder roster, reading preference subject→own→side→frame→
  over, adjacentgap 2, tolwidth 1, tolcenter 1, reflowgap 8, gap 16, narrowcap 35, sticky 2,
  widthedges 520/880, heightedges 480/800, the shape bases table). Installing no rules must
  change no behaviour — regression suites prove it on every pass.

## R3 — Updates are messages

- The store lives closed in `js/actors/layoutrules.js`, read and written only as LAYOUTACTOR
  through the mailbox: `LAYOUTSETRULES {TARGET, RULES}` answers `{APPLIED, REJECTED[]}`,
  `LAYOUTDROPRULES {TARGET}` answers `{APPLIED}`, `LAYOUTRULESQUERY {TARGET}` answers
  `{DECLARED, EFFECTIVE}`.
- Runtime update means the next relayout/arrange/read behaves differently with no reload: a pass
  re-reads `EFFECTIVE` per run (asked at the boundary, merged from the store).
- No other module mutates the store; consumers resolve through `LAYOUTRULESfor`/`LAYOUTRULESmerge`
  inside the layout side, or the QUERY message outside it (block compiler).

## R4 — Consumers translate rules into transparent arguments

- relayout: the pass resolves `ladder`/`budget` for its root and threads them into
  `RELAYOUTRUN`/`PASSOPTS`; per-element `veto`/`guard` decide skips and keep-rules at proposal and
  apply time; `fit` governs autofit clamping, refit reflow gap, beside policy, and `push` —
  `siblings` (default: today's behaviour — a grown box pushes/reflows its siblings) or `flow`
  (grown boxes only size themselves; the CSS flow keeps neighbours in place, the right declaration
  for flow-model boards). Fit rules resolve PER TARGET inside the monitor pass, so a card may push
  and its board may not, or the reverse.
- boardlayout arrange: `arrange` rules (order, gap, narrowcap, sticky, edges, bases) enter
  `BOARDDECIDE` as one declared `RULES` argument — the scoring functions never reach for globals.
- asciilayout: when a block omits `cells`/`relations`, the compiler QUERYs the subject's effective
  rules; `read` params map to cell rules, `reading.prefer` reweights the measure-reading theory,
  `relation` maps to relation tolerances.
- wire sheets need no new glyph: generated `fitmonitor`/`boardlayout`/relayout blocks consult the
  same store at execution, so a sheet's behaviour moves with the rules declared on its board,
  cards and elements.

## R5 — Honesty of effect

- A rejected rule never half-applies: per-item accounting lists every rejection with the exact
  param and fault; applied items install per kind (whole-kind replace at the target).
- QUERY answers distinguish `DECLARED` (only what that target installed) from `EFFECTIVE`
  (what a pass will actually use), so an operator sees cause and result separately.

## R6 — Gate set

1. `node --check` on every touched file.
2. jsdom full boot via `runpipelineboot` + existence/vocabulary/requirements aggregates.
3. Boot message chain: set (2 applied, 2 honestly rejected) → query effective merge → drop →
   defaults.
4. reportprobe: baseline behaviour identical to pre-rules constants, then a live `ladder` rule
   re-shapes a pass (2 stages vs 7 distinct), `budget.passes: 1` truncates rounds, drop restores.
5. wireregression, layoutprobe, astrocheck (frontend compile), asciidesign 36/36.
