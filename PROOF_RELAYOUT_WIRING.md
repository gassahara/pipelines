# PROOF-GENERATION — relayout wiring (P6-P12)

Method: each obligation states what must hold, the result expected if the proposal is right, and the
counterexample condition that would falsify it. Generation does not modify a proposal; an obligation
that cannot be stated from the frozen text is returned to ANALYSIS.

## 1 — What is proven where

- `LLM-EVALUATED`: derivations, instantiation, counterexample search. That is what `PROVEN` rests on.
- `EXTERNALLY-EXECUTED`: the grammar check below. It covers symbol closure, productivity and
  term-to-symbol existence only.

## 2 — Grammar validation (EXTERNALLY-EXECUTED)

Command, run once per proposal:

```
python3 .../modes-governance/scripts/bnf_check.py FORMAL_RELAYOUT_WIRING_P<n>.md --terms terms_P<n>.txt
```

| proposal | exit | result | non-terminals | term mappings resolved | cycles flagged |
|---|---|---|---|---|---|
| P6 | 0 | `BNF CHECK: PASS` | 19 | 9 | `<cmdrest>` |
| P7 | 0 | `BNF CHECK: PASS` | 17 | 6 | `<fields>`, `<lists>`, `<members>`, `<wordrest>` |
| P8 | 0 | `BNF CHECK: PASS` | 13 | 5 | `<number>`, `<wordrest>` |
| P9 | 0 | `BNF CHECK: PASS` | 16 | 8 | `<number>`, `<record>`, `<wordrest>` |
| P10 | 0 | `BNF CHECK: PASS` | 22 | 7 | `<number>`, `<wordrest>` |
| P11 | 0 | `BNF CHECK: PASS` | 20 | 6 | `<number>`, `<wordrest>` |
| P12 | 0 | `BNF CHECK: PASS` | 18 | 8 | `<census>`, `<dispatch>`, `<number>`, `<proposals>`, `<wordrest>` |

Every flagged cycle is a Kleene closure or a right-recursive repetition and is justified in its FORMAL
file beside the start-symbol sentence. All 49 term mappings resolve to a symbol defined in the same
grammar. Nothing in this table says a derivation is correct; that is §3.

## 3 — Obligations

| id | from | obligation | expected result | counterexample condition |
|---|---|---|---|---|
| O6.1 | P6 / PC6.1 | every supported, unsuppressed message schedules a pass | holds by TR6.1 | a message in the trigger set whose hook returns without a token |
| O6.2 | P6 / PC6.3 | some pass observes the settled tree, in both orderings | holds; the two cases are exhaustive | a resolution that lands after the frame with no further schedule |
| O6.3 | P6 / INV6.1 | at most one pending token | holds; both setters are guarded by "no token" | two frames scheduled for one dispatch |
| O6.4 | P6 / PC6.4 | a rejected write produces no unhandled rejection | holds; both arms are attached | a promise rejection with no handler attached |
| O6.5 | P6 / INV6.3 | the hook mutates neither `ENV` nor `OUT` | holds | a statement in the hook assigning to `ENV` or `OUT` |
| O9.1 | P9 / PC9.1 | a replacing write empties the record | holds by TR9.1 | a replacement that leaves an entry standing |
| O9.2 | P9 / Q2 | an id-less row is neither a fit target nor silently dropped: it must appear in `WARNINGS` | the proposal must name a site that can both skip and report | a skip that leaves no trace in the report |
| O9.3 | P9 / PC9.3 | `FIXED` follows from an authored size once the record is clear | holds; the existential is empty | an authored size that stays unprotected after a replacement |
| O9.4 | P9 / INV9.2 | the record stays bounded | holds; truncation runs on append | unbounded growth |
| O10.1 | P10 / PC10.1 | descendants contribute nothing to the total | holds by TR10.2/TR10.3 | a nested element that moves `USED` |
| O10.2 | P10 / PC10.3 | `UTIL ≤ 10000` | holds by the clamp; **not** by disjointness | a reported value above 10000 |
| O10.3 | P10 / PC10.5 | the acceptance test is not vacuous while headroom exists | holds; `USED < VA` when a depth-0 child is narrower | `gain = 0` on a tree with visible headroom |
| O10.4 | P10 / INV10.1 | the reported row set is unchanged | holds; the change is to the accumulator | a row that disappears from the report |
| O11.1 | P11 / PC11.1 | the score's subject is the pass's root | holds by TR11.1 | a before/after pair taken on `body` while optimising a subtree |
| O11.2 | P11 / PC11.3 | the fit has arity four at definition and call site | holds; both quoted in the proposal | a call with three arguments |
| O11.3 | P11 / PC11.4 | a `body` pass is unchanged | holds; `Root(p) = body` degenerates | a body pass whose verdict changes |
| O12.1 | P12 / PC12.1 | no emitted kind is dropped by the dispatcher | holds once the skip list is deleted | a kind produced and then skipped |
| O12.2 | P12 / criterion (b) | a reorganisation is rolled back like a resize | **requires an order snapshot the proposal does not yet name** | a reverted move that leaves the element in its new position |
| O12.3 | P12 / PC12.2/PC12.3 | no move crosses a parent, or involves focus or a form control | holds by TR12.4 | a move across parents, or of a focused element |
| O12.4 | P12 / PC12.4 | `unwrap` is absent from vocabulary and grammar | holds; `<kind>` has five alternatives | an `unwrap` emitted or a sixth kind dispatched |
| O12.5 | P12 / PC12.5 | a wrapper is not counted as a sibling | holds by `RELAYOUTWRAPPER` in `Role` | a single-child wrapper making its child non-sole |
| O12.6 | P12 / criterion (c) | `reflow` and `shrink` produce the same result on the same tree | holds; TR12.3 routes to the shrink branch | a tree where the two differ |
| O7.1 | P7 / PC7.1 | every dispatched command is acceptable | holds by the union | a command the compiler dispatches and the validator refuses |
| O7.2 | P7 / PC7.2 | an exemption implies acceptance | holds; all three exemptions are in `getters` | an exempt command the acceptance set lacks |
| O7.3 | P7 / PC7.4 | `relayout` still requires an id | holds; it stays out of `getters`/`setters`/`idexempt` | a `relayout` call accepted without `properties.id` |
| O7.4 | P7 / TR7.5 | `palettegenerate` is acceptable | holds once added to `messages` | the compiler dispatching a command the validator refuses |
| O8.1 | P8 / PC8.1 | a cycle's delta is that cycle's own work | holds by TR8.1/TR8.4 | a second cycle whose delta includes the first's additions |
| O8.2 | P8 / PC8.2 | a fallback baseline is reported, not implied | holds by TR8.2 | a fallback that leaves no message |
| O8.3 | P8 / PC8.3 | a removal is never masked by an addition | holds once the baseline is the pre-image | a removal reported as clean |

Thirty obligations across seven proposals.

## 4 — What this does not cover

Nothing here executes the program: O6.2's "settled tree" and O10's arithmetic are statements about
text and about the host event loop, not observations of a rendering browser. O12.2 and O9.2 are stated
so that a mechanism contradiction becomes visible in REASONER rather than at instruction-writing time;
whether they are *met* is REASONER's verdict, not this file's.
