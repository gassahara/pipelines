# REASONER — relayout wiring (P6-P12)

Method: every obligation in `PROOF_RELAYOUT_WIRING.md` §3 is evaluated through the 16-step procedure:
restate, instantiate on the smallest witness, search for a counterexample, check the postcedent against
the transformation rules, check the invariants, and only then return `PROVEN`, `VIOLATION` or
`UNDECIDABLE`. `UNDECIDABLE` is never treated as proven.

## 1 — Iteration 1 (obligations as generated)

| id | verdict | witness or reason |
|---|---|---|
| O6.1 | PROVEN | TR6.1 fires for every supported, unsuppressed type; the trigger set is a literal membership test |
| O6.2 | PROVEN | the two orderings of resolution and frame are exhaustive (derivation D6.1); rests on the stated event-loop assumption |
| O6.3 | PROVEN | both token-setters are guarded by `Pending(null)` (D6.2) |
| O6.4 | PROVEN | both arms of the thenable are attached, so no rejection escapes |
| O6.5 | PROVEN | the hook body returns `ENV` and assigns to nothing but locals |
| O9.1 | PROVEN | TR9.1 empties the record on every replacing type |
| **O9.2** | **VIOLATION** | see §2 |
| O9.3 | PROVEN | after TR9.1 the existential in PC9.3 is empty, so `Authored` alone decides `Fixed` |
| O9.4 | PROVEN | truncation runs on every append |
| O10.1 | PROVEN | TR10.2/TR10.3 keep descendants out of the accumulator |
| O10.2 | PROVEN | `UTIL` is defined with `min(1, ·)`; the clamp, not disjointness, carries it |
| **O10.3** | **VIOLATION** | see §2 |
| O10.4 | PROVEN | the walk is untouched; only the accumulator changes |
| O11.1 | PROVEN | TR11.1 fixes the subject to `Root(p)` |
| O11.2 | PROVEN | arity is quoted at both sites; a mismatch is a materialisation defect the criterion names |
| O11.3 | PROVEN | `Root(p) = body` degenerates to the old behaviour |
| O12.1 | PROVEN | with the skip list deleted, `<kind>` equals `<dispatch>` |
| **O12.2** | **VIOLATION** | see §2 |
| O12.3 | PROVEN | TR12.4 refuses focus, form controls and parent crossings |
| O12.4 | PROVEN | `<kind>` has five alternatives and none is `unwrap` |
| O12.5 | PROVEN | `Role` excludes wrappers via `RELAYOUTWRAPPER` |
| O12.6 | PROVEN | TR12.3 routes `reflow` to the shrink branch, so the behaviour is one |
| O7.1 | PROVEN | the union covers every dispatched case: `getters` adds the three, `messages` adds `palettegenerate` |
| O7.2 | PROVEN | the three exemptions are all in `getters` |
| O7.3 | PROVEN | `relayout` stays out of `getters`, `setters` and `idexempt` |
| O7.4 | PROVEN | TR7.5 puts `palettegenerate` in `messages` |
| O8.1 | PROVEN | TR8.1/TR8.4 make the baseline the cycle's own pre-image |
| O8.2 | PROVEN | TR8.2 emits a message rather than substituting silently |
| O8.3 | PROVEN | with a per-cycle baseline a removal cannot be masked by an earlier addition |

Seven PROVEN per proposal class, twenty-seven in total, and three VIOLATION.

## 2 — The three violations, with their counterexamples

**O9.2 — the skip and the warning cannot share a site.** Instantiate: a root with one id-less child
that has headroom. `RELAYOUTPROPOSALS` hits `if (!R.EL || !R.EL.id) { continue; }` and returns a list
without that row. `RELAYOUTPASS` iterates *that list*, so the row it must warn about is not in its
hands and `WARNINGS` stays empty. PC9.6 fails on the smallest witness. The proposal as written promises
"skipped but reported" and supplies a mechanism for one half.

**O10.3 — "not vacuous" is false under overlap.** Instantiate: `body` with child A at 50% × 100% and
child B absolutely positioned at 100% × 100% over it. `USED = 0.5·VA + 1.0·VA`, so `UTIL` clamps to
10000 although A has headroom; every proposal for A yields `gain ≤ 0` and is rolled back. The
postcedent holds only for a root whose depth-0 children do not overlap, which is not what it says.

**O12.2 — a style snapshot cannot undo a move.** Instantiate: two children, `reorganise` swaps their
order, the re-measure shows `gain < mingain`, `RELAYOUTRESTORE(EL, SNAPSHOT)` restores the `style`
attribute — and the element stays where it was moved. The old order is not recoverable from any value
the fit holds. The criterion "rolled back exactly as a resize is" is unsatisfiable by the mechanism
proposed.

## 3 — The return to ANALYSIS and what changed

The cycle returns to ANALYSIS for all three (Q7, Q8, Q9 in `ANALYSIS_RELAYOUT_WIRING.md` §13):

- **Q7** moved the warning to `RELAYOUTPASS`, scanning `MEASURED.ROWS` after `REPORT.CENSUS = CENSUS;`,
  leaving the skip in `RELAYOUTPROPOSALS`. Two sites, because the two facts live in different places.
- **Q8** restated PC10.5 with the disjointness condition and added PC10.6 (a rolled-back fit reports its
  true gain), so the claim is as strong as the mechanism supports.
- **Q9** gave the `reorganise` arm its own snapshot — `previousElementSibling` taken before the move,
  restored by re-insertion — and made the fit result carry `ORDER: { FROM, TO }`.

P9, P10 and P12 in `ANALYSIS_RELAYOUT_WIRING.md` §7 were amended accordingly; `FORMAL_RELAYOUT_WIRING_P9`,
`_P10` and `_P12` were amended in their postcedents (PC9.6, PC10.5/PC10.6, TR12.6/PC12.6). The grammars
were re-checked after the edits: P9, P10 and P12 each `BNF CHECK: PASS`, exit 0 (EXTERNALLY-EXECUTED).

## 4 — Iteration 2 (amended obligations)

| id | verdict | reason |
|---|---|---|
| O9.2 | PROVEN | PC9.6 now has a site: the pass scans the measurement it owns, so the row is skipped by the proposer and named by the reporter |
| O10.3 | PROVEN (conditional) | PC10.5 holds under its stated disjointness premise; PC10.6 covers the overlapping case by forbidding a false gain |
| O12.2 | PROVEN | PC12.6 with TR12.6: the previous sibling is the snapshot, and re-insertion restores the order exactly |
| all others | PROVEN | unchanged by the amendments; no amendment touched their premises |

Thirty of thirty PROVEN, two of them carrying an explicitly stated premise (event-loop ordering for
O6.2; disjoint depth-0 children for O10.3). No `UNDECIDABLE` remains, and none was quietly promoted.

## 5 — Evidence

- `LLM-EVALUATED`: every verdict in §1 and §4, and derivations D6.1-D12.4. Explicit instantiation on
  the smallest witness for each violation, and a counterexample search for each PROVEN row.
- `EXTERNALLY-EXECUTED`: `bnf_check.py` — seven runs before the amendments (P6-P12, all exit 0, PASS)
  and three after (P9, P10, P12, all exit 0, PASS). The command is recorded in
  `PROOF_RELAYOUT_WIRING.md` §2; the check covers symbol closure, productivity and term-to-symbol
  existence only.
- Nothing executed the pass, the validator or the audit. No verdict here rests on a run.

## 6 — Freeze

No ledger exists for this scope (the tree's only ledger belongs to `pipelines-cleanup-c35`, which this
cycle does not touch), so the freeze is **artefact identity plus hash**: the sixteen semantic artefacts
below, at the digests recorded here, are the frozen state. Verification is `sha256sum -c` over
`FREEZE_RELAYOUT_WIRING.sha256`.

```
f8c8a60ba9fb79a092d8a35a5af0b727d63040337f923aa92419b2c362c53c20  ANALYSIS_RELAYOUT_WIRING.md
e8bf791f7bd5c89efd2e5120ef40fe68ed3337f153bc2faa2783aed0aa4c54f1  FORMAL_RELAYOUT_WIRING_P6.md
15a0331c8fbcfb6bfb926a3d68581170aea4aa549e76c49944dc148ce649e2c4  FORMAL_RELAYOUT_WIRING_P7.md
87d4dcceb7492cd18f9ccd463a0173ef9149c08ca782864c92ca2ba8a31d5231  FORMAL_RELAYOUT_WIRING_P8.md
3aec80368ec362558ea8b7aa21e215d684f1277968f8206c7ba7cbb97da98c8e  FORMAL_RELAYOUT_WIRING_P9.md
ad789ec53f1ee73cc565e5ed72119b0ed23ee1bc2d312d27594173b7b82e677d  FORMAL_RELAYOUT_WIRING_P10.md
97c199cdefe8c7cb334cb21822eb43d3a9e50f7034580a86cf3a0532dce97330  FORMAL_RELAYOUT_WIRING_P11.md
e9c7a9253a1cde9a60abbec47d58e23c3f1bc8b499d11b37a6abb8f40496097d  FORMAL_RELAYOUT_WIRING_P12.md
2791a07ba60566cfa8f25533571495fa1f39cf72514b5e03e0f27fc4d3bd6696  terms_P6.txt
fcf65bd334366df43381a1087fc841b163785a3effa3c0211e3f34ce38ee7525  terms_P7.txt
d3d3ff8ef08469cd122ca20b96231a9661b823a9edc8d956d651b2832fa1db27  terms_P8.txt
6a742111ac3cfd7d68a8e8ba54e5b379a87f0c29a1bac60730e3668133af4853  terms_P9.txt
dd30f5be969441ec51c921ea4175bfa011c5a8575ad0d71f1f692e1b77ff8e1e  terms_P10.txt
34da263d89a601ca2b5c6e2dd478e4f4fc23a09bc62961638859849b85762d97  terms_P11.txt
a4ccdd7ef970e74ba995095c48c279cb4f6507fba0d4309ffd877a36dc2fc748  terms_P12.txt
2a0ae02449b3b1d1217ef4b27fd49c83c874e06069c8891f6d7dd228c697eedd  PROOF_RELAYOUT_WIRING.md
```

Note on the digests: they were taken **after** the Q7/Q8/Q9 amendments, so they describe the frozen
state and not the state iteration 1 was evaluated against. The iteration-1 verdicts are preserved above
as text — the trail is the record, not a second hash.

**Freeze re-taken once, for one file, for an immaterial correction.** After the first verification the
ANALYSIS artefact still carried four stale spans that contradicted its own Q1: W6 asked the user to take
the scope decision, P12's RATIONALE said the proposal "cannot be resolved in a materialisation mode",
D7 called branch B a semantic deviation, and the iteration's closing sentence said "these six
decisions". Each was text written before Q1 existed. They were replaced in place, and only
`ANALYSIS_RELAYOUT_WIRING.md` changed (`9cfa0767…` → `f8c8a60b…`); the fifteen other artefacts verified
unchanged, and the freeze file was updated for that one line.

Why this is a correction and not a semantic deviation: no premise moved. Q1 had already decided branch A
before any formalisation, so `FORMAL_RELAYOUT_WIRING_P12.md`, the obligations O12.1-O12.6 and the
verdicts always described branch A. The corrected sentences were a record that disagreed with the
decision it belonged to — correcting a record is not re-deciding, and re-deciding would have required
the freeze to come down deliberately, which it did not.

## 7 — Assumptions and residues carried into the freeze

1. **Event-loop ordering** (O6.2): a promise resolution is totally ordered with an animation frame. True
   of every browser event loop; not proven here, and if it were false the verdict would be `UNDECIDABLE`.
2. **Disjointness of depth-0 children** (O10.3): stated as the premise PC10.5 carries.
3. **`FIXED` is an under-approximation**: a size set by a stylesheet is invisible to it. Recorded in
   `FORMAL_RELAYOUT_WIRING_P9.md` §6 rather than repaired.
4. **`reorganise` is occupancy-neutral by construction** when the parent is block flow with fixed
   heights: the move changes order, not area, so `gain = 0` and P6's acceptance test rolls it back. The
   transformation is effective only where reordering changes packing. Stated in P12 §6.
5. **P3 remains PARTIAL** (`ANALYSIS_RELAYOUT_WIRING.md` §3 I10, A6) regardless of this freeze: these
   seven proposals repair and complete the wiring, they do not retroactively materialise P3.
