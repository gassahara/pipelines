# HEURISTICS ENGINE — HANDOFF

Ledger for consolidating the layout heuristics into one language where objects negotiate, boards
permit, and hard rules stand above everything. Requirements: `docs/HEURISTICS-ENGINE-REQUIREMENTS.md`.

## State (2026-12-27)

FINAL MODEL SHIPPED on top of `6a5711e`. The intermediate iterations of this same task — the fixed
`observe/enforce` seniority modes and the `sequence/ranked` statement-stack modes — were REMOVED,
not left patched-in; ranks are gone entirely. What remains is weights + signals + the rule stack.

## Architecture

### layoutrules.js — the language owns the table

- Kinds roster: read, reading, relation, ladder, budget, veto, guard, fit, arrange, **weights**,
  **bounds**, **placement** (`cascade` removed; `LAYOUTRULESORIGINS` removed).
- `weights`: per-origin numbers (draw 100, fit 90, fixers 80, flowmove 70, proposals 60, arrange 50).
- `bounds`: growcap (0 uncapped) / overflow allow|clamp / overlap allow|ban — the board envelope.
- `placement`: `rules: [{tag, span, gap, cap, margin}]` with closed validation
  (`placementrules` param kind: lowercase tags or `*`, span 1..100, non-negative numbers);
  `LAYOUTPLACEMENTFOR(EL)` finds the nearest declaring ancestor's matching rule.
- `LAYOUTHARDRULES` = {MINPX 1, TARGETPX 44, FONTMINPX 12} + `LAYOUTHARDINTERACTIVE` — NOT a rule
  kind; unreachable by `LAYOUTSETRULES`, enforced last in the applier.
- Signal registry (closure): per (target, property) statements {ORIGIN, VALUE, NEED, STAMP};
  verbs LAYOUTSIGNALPOST / LAYOUTSIGNALCLAIM / LAYOUTSIGNALRESOLVE / LAYOUTSIGNALFORGET /
  LAYOUTSIGNALVIEW / LAYOUTSIGNALIDS / LAYOUTSIGNALREPORT / LAYOUTSIGNALRESET; winner =
  WEIGHT(origin) + NEED, tie newer. `LAYOUTRULESmerge` also reads own declarations when the target
  element is not yet in the DOM (a board's rules exist before its mount).
- Messages on LAYOUTACTOR: `LAYOUTSIGNAL` (post + verdict), `LAYOUTSIGNALS` (read table),
  `LAYOUTFORGET` (withdraw). CARDACTORRELEASE now also sends LAYOUTFORGET for the released card.

### renderactor.js — recast, negotiate rounds, apply winners

- `RELAYOUTRUN` is no longer a solver: it measures context, sends `CARDDIMENSION` to CARDACTOR
  (cards REASSERT their design statements with drift pressure = negotiation under new dimensions),
  then loops up to 4 { monitors POST → `RELAYOUTAPPLY` } rounds to quiescence — the board's autofit
  therefore measures the real post-move layout (this fixed the probe failure where the board
  measured stale children and never grew).
- `RELAYOUTAPPLY` is the single writer for table winners. Per move: resolve → PLACEMENT (span →
  cap, gap, margin) → BOUNDS (growcap clamp, overlap ban returns the write) → HARD floor
  (interactive 44px raise after every layer). MOVEMENT entries carry ORIGIN, VALUE, SCORE and the
  chained POLICY (`span-clamped+cap-clamped`, `overlap-denied`, `…+hard-floor`).
- Monitors only post: FITAUTOFIT/FITREFIT emit `fit` claims (own box) and `flowmove` claims on
  siblings (the moved object's own policy — the grower commands nothing; `fit.push:'flow'` still
  suppresses sibling posts entirely). `RELAYOUTAPPLYFIT` proposals claim through the table and
  release their signal on guard rollback. `DRAWWRITE` registers the design as draw claims.
  `BOARDLAYOUTGRID` claims its container properties as `arrange`.
- `RELAYOUTRECORDCLEAR` (root replacement) also forgets all signals. Reports add MOVEMENTS,
  NEGOTIATIONROUNDS, COLLISIONS.

### drawing.js — the card actor moves cards

- `CARDDIMENSION {BOARDWIDTH,BOARDHEIGHT,VIEWPORTWIDTH,VIEWPORTHEIGHT}`: for every owned record
  present in the DOM, recomputes the design's intended style-space offset and posts `draw` signals
  with NEED = current drift px (design reclaims by pressure under new dimensions, the same-origin
  statement refreshes). Answers {RECAST, POSTED, dims}.

## Removed in this consolidation (not patched over)

- `cascade` kind, `LAYOUTRULESORIGINS`, the entire hierarchy-claim block (SEED/CLASH/RELEASE/
  RESET/CLASHES/CLAIMCLEAR + modes sequence/ranked/observe/enforce), per-write array-claim call
  styles in fit/proposals/arrange. `grep LAYOUTRULESHIER` → 0 hits.

## Gate results (2026-12-27)

- boardpositionprobe 28/28: pressure-based wins, live weight flips, recency ties, design reclaims,
  post/read/forget, ledger; plus stack checks — span+cap chained clamp of a fit winner, bounds
  clamp to container, overlap ban returns the move, hard 44px floor over everything, uppercase
  tag rejected by closed validation.
- bootprobe: BOOT OK 13 programs + lifecycle — set (3 applied, 3 honestly rejected incl. placement
  validation), effective query (weights, placement rules, bounds defaults), signal post→table→
  forget→drop-restore.
- reportprobe PASS: monitor outcomes intact AND the board now grows through negotiation rounds
  (content 950 measured after children applied). layoutprobe, wireregression, astrocheck
  `29 / 574 / 78 / 60 / 38`, asciidesign 36/36, roster 13/0.

## Files

`js/actors/layoutrules.js` · `js/actors/renderactor.js` · `js/actors/renderactorhandlers.js` ·
`js/actors/layoutengine.js` · `js/actors/drawing.js` · `js/bootloader.js` · this document ·
`docs/HEURISTICS-ENGINE-REQUIREMENTS.md` · `docs/LAYOUT-RULES-REQUIREMENTS.md` (roster line).

## Next

1. Fixer origins (`fixers`) still write un-instrumented inside LCCORRECT helpers — posting their
   shifts through the table is the remaining voice to enroll.
2. Astro: boards can now declare `bounds {overlap:'ban', growcap:1}` and `placement` rules for
   card families; reload dumps will show MOVEMENTS POLICY chains for tuning weights.

## Live adoption increment — hidden objects have no voice (2026-12-27)

The first live astro dump on the negotiated engine proved the engine healthy (board grew to
1008px, no runaway offsets, design-absent card hidden correctly) but exposed that monitors and
the applier trusted hidden elements: a `display:none` card measures a zero rect, so `FITCONTENT`
returned border-only content (2px) and refit POSTed "width: 2" with need — which the applier
obeyed, crushing the card. An object hidden by the design/data gates has nothing to negotiate.

- `FITAUTOFIT` and `FITREFIT` now return `element-hidden` (KEPT false) when both measured
  content dimensions are zero — no post, no claim.
- `RELAYOUTAPPLY` skips targets whose inline or computed display is `none` — even a won signal
  cannot write geometry into a hidden element; the claim stays in the ledger, invisible until the
  object is shown again, when the next pass re-measures it honestly.
- `renderactor.js` was already 1082 lines at this commit (over the 1000 limit before this
  increment); splitting it (monitors vs negotiation loop) is framework debt, recorded here.

Gates: bootprobe lifecycle · reportprobe 8/0 (board grows 600→950 through rounds) ·
boardpositionprobe 28/0 · layoutprobe · wireregression · astrocheck `29 / 574 / 78 / 60 / 38` ·
asciidesign 36/36 · boot --boot silent PASS.

