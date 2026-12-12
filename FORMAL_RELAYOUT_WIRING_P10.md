# FORMALIZATION — P10 (non-overlapping dead-space measure)

Proposal: P10 in `ANALYSIS_RELAYOUT_WIRING.md` §7 (amended by Q3). Scope:
`js/actors/renderactorrelayout.js` — `RELAYOUTMEASURE` (`:192-254`, accumulation at `:235`, totals at
`:246-253`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| measure walk | the depth-first traversal of the subtree | `MEASURE-WALK` |
| count rule | which rows contribute to the total | `COUNT-RULE` |
| clipped union | the on-screen area of the root's own children | `CLIPPED-UNION` |
| accumulated area | the running total the rule adds to | `ACCUMULATOR` |
| totals | the four figures the report publishes | `TOTALS` |
| utilisation | used area as basis points of the viewport, clamped | `UTILISATION` |
| dead space | viewport area minus used area | `DEAD-SPACE` |

## 2 — BNF

```bnf
<spec>       ::= <walk> <rule> <accumulate> <totals>
<walk>       ::= WALK <node> <depth>
<node>       ::= NODE <address>
<depth>      ::= DEPTH <number>
<address>    ::= <word> | NOID
<rule>       ::= COUNTALL | COUNTTOP
<accumulate> ::= <clip> | SKIP
<clip>       ::= CLIP <w> <h> <left> <top>
<w>          ::= <number>
<h>          ::= <number>
<left>       ::= <number>
<top>        ::= <number>
<totals>     ::= TOTALS <used> <area> <util> <deadspace>
<used>       ::= USED <number>
<area>       ::= AREA <number>
<util>       ::= UTIL <number>
<deadspace>  ::= DEADSPACE <number>
<number>     ::= <digit> <number> | <digit>
<word>       ::= <letter> <wordrest>
<wordrest>   ::= <letter> <wordrest> | <digit> <wordrest> | ε
<letter>     ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>      ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`. `<number>` and `<wordrest>` are right-recursive with terminating alternatives.

## 3 — Declared decidable fragment of FOL

Sorts: `ELEM` (finite, the subtree), `BOX` (rectangles), `PASS` (finite).
Predicates: `InRoot(x)` · `Depth(x, d)` · `Box(x, b)` · `Displays(x)` · `Area(b, a)` ·
`Clip(b, v, a')` · `Contributes(x)` · `Sum(a)`
No function symbols. Arithmetic appears only as a comparison between accumulated naturals and is
handled in the metatheory (see §6), not as a theory of arithmetic inside the fragment.

## 4 — Precedents, rules, postcedents, invariants

Rules:
- **TR10.1** `¬Displays(x) ∨ Area(x) = 0` → `¬Contributes(x)`
- **TR10.2** `Depth(x, 0) ∧ Displays(x) ∧ Area(x) > 0` → `Contributes(x)` with `Clip(b, v, a')`
- **TR10.3** `Depth(x, d) ∧ d > 0` → `¬Contributes(x)` (the row is still reported)
- **TR10.4** `USED = Σ { a' : Contributes(x) }`; `UTIL = round(10000 · min(1, USED / (VW·VH)))`;
  `DEADSPACE = max(0, VW·VH − USED)`

Postcedents:
- **PC10.1** `∀x . InRoot(x) ∧ Depth(x, d) ∧ d > 0 → ¬Contributes(x)`
- **PC10.2** `∀x . Contributes(x) → Depth(x, 0)`
- **PC10.3** `UTIL ≤ 10000`
- **PC10.4** `DEADSPACE ≥ 0`
- **PC10.5** `∀pass . Disjoint(depth0(root)) → (headroom > 0 → gain > 0 possible)` — the acceptance test
  is not vacuous while headroom exists **and the root's own children do not overlap**. Stated with the
  condition because a sum over depth-0 children can reach the viewport area when two siblings overlap
  (Q8); "overlap cannot inflate" is not claimed, only "nesting cannot".
- **PC10.6** `∀f . ¬Kept(f) → Reported(gain(f)) = measured gain` — a rolled-back fit reports the gain it
  actually produced, so a pass never claims an improvement it did not make

Invariants:
- **INV10.1** the reported row set is unchanged (the change is to the total, not to the walk)
- **INV10.2** `UTIL` remains the same key with the same scale, so no consumer changes
- **INV10.3** nesting cannot inflate the total (the metatheorem of §5)

## 5 — Derivations (LLM-EVALUATED)

**D10.1 — nesting no longer inflates.** Let `x` have `k` ancestors inside the root, `k ≥ 1`. Under
`COUNTALL`, `USED` contains `Area(x)` and also `Area(y)` for every ancestor `y`, so `USED ≥ Area(x) +
Area(y)` although `x` is contained in `y` and covers no additional screen. Under `COUNTTOP`, `x`
contributes nothing and only `y` (or its depth-0 ancestor) contributes, so `USED` counts each screen
region at most once per depth-0 sibling.
**D10.2 — the clamp is still needed, and that is stated.** Two depth-0 siblings may overlap (an
absolutely positioned child over a flow child). Their clipped areas then sum above `VW·VH`, so
`UTIL ≤ 10000` rests on `min(1, ·)` and not on disjointness. The improvement is precisely "nesting
cannot inflate"; "overlap cannot inflate" is **not** claimed.
**D10.3 — PC10.5 holds whenever headroom exists.** If some depth-0 child is narrower than the root,
`USED < VW·VH` after clipping, so `UTIL < 10000` and a stretch that widens it raises `USED` by the
added area, giving `gain > 0` for a sufficient widening. Before the change, `USED` could already equal
`VW·VH` from nesting alone, which is why the same tree produced `gain = 0`.

## 6 — Decidability conditions and the residue

Decidable: PC10.1-PC10.4 as finite case splits over `Depth` and `Displays`; D10.1 is a counting
argument over a finite tree.
Not decided here: the arithmetic of `Σ` and `min` is evaluated in the metatheory; the fragment does not
axiomatise arithmetic, so PC10.3 is proven from the definition of `UTIL` (a clamp) rather than derived
inside the logic. That is stated rather than hidden.

Grammar validation: `PROOF_RELAYOUT_WIRING.md` §2.
