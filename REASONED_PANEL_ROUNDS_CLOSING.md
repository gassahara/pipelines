# REASONER — closing verdict on the build-time round protocol

Status: reasoning phase, iteration 6 (final for this scope). Audits R6 → FORMAL R2 → PROOF R2 and asks whether
"fully specified, fully formalized, fully reasoned" now holds — and for what it does not.

---

## 1 THE AMENDMENTS SURVIVE

| amendment | re-read against the set | verdict |
|---|---|---|
| A20 `stack` fallback | consistent with T7 and with the accessibility invariant (order unchanged); `INFEASIBLE` stays the reported reason, so nothing is claimed that did not happen | holds |
| A21 message bound 12 | follows from R2′ and the two-generation cap; the deadline clamp keeps it inside one message wait | holds |
| A22 pane-after-panel | depth-2 forest, no expressible cycle; the pane records `panelreason` instead of failing | holds |
| A23 confirmation is not an apply | `rounds − applies ≤ 1`, both visible | holds |
| A24 reason authoritative, history advisory | `REASON` never reads history; truncation is harmless by construction | holds |
| A25 precedence | first-match over eight predicates is a function, and the order is defensible on its merits | holds |
| A26 clamp | `min(600, mailboxwaittimeout − 250)`, degenerate case recorded | holds |

## 2 WHAT IS NOW CLOSED, PRECISELY

Specified: **R-build-1 … R-build-14** and **A20-A27**, covering the build/round protocol, the fallback, the bound,
the clamp, ordering, the confirm semantics, the precedence and the documentation set.
Formalized: **T1-T9** over one operator definition, with the stop clause written as a total function.
Proved: **O1-O19**; the only discharged-by-reading item (O7) is discharged by a file that was read, quoted by line.
Documented: **30 examples** and 7 sections across 5 documents, with two examples added for exactly the aspects this
iteration introduced.

## 3 THE THREE THINGS THAT REMAIN, AND WHY THEY ARE NOT GAPS

1. **The reflow cost.** Write-then-read forces a synchronous layout pass, up to 12 per build. No specification
   removes it; a batching strategy would, and that is a different design. It is recorded in FORMAL R2 §5′ so that no
   reader mistakes termination for cheapness.
2. **H1, quiescence.** The environment can move between two messages. The system re-opens, deadlines and reports;
   it cannot promise that a page with a webfont landing mid-build converges to the same layout every time.
3. **`h2`'s constants.** Determinism, feasibility and explainability are proved; *good taste* is not a theorem. The
   first person to look at the dashboard benchmark may disagree with `grid-2`, and the honest response is a revision
   bump with a new table.

## 4 THE HONEST STATE OF THE FEATURE

- Specification: complete for this scope, after seven revisions and four cycles of corrections.
- Formal model: complete, with its assumptions named (H1, H2-clamped, quiescence, integer scoring).
- Proof: complete except for the two environmental/economic items above.
- Implementation: **still non-conforming in five named places** (`ANALYSIS_PANEL_SPEC_R5.md` §3) plus A20-A26. The
  code was written before the round protocol existed; it now has a standard to be measured against.
- Runtime: **nothing verified**. No browser has run any of this, and every acceptance row that depends on a live
  surface remains `unverified`.

## 5 WHAT THE NEXT CYCLE IS, AND WHAT IT IS NOT

An execution cycle over three files — `blockcompilerscontainers.js`, `renderactorhandlercontainers.js`, and the
manifest row — implementing R-build-1 … R-build-14 and A20-A26, with the same three audits per file and a
cross-file check that the pane's build dependency is honoured. It is not an analysis cycle: there is nothing left to
decide, only to implement and measure.

I will not add a further revision to this specification without a failing observation to justify it. A document that
keeps growing in the absence of evidence is a document that has stopped being checked against reality, and the last
three iterations have produced requirements, not findings.

**Cycle state:** ANALYSIS (R5, R6, R7), FORMAL (R1, R2), PROOF (R1, R2), REASONER (R1, closing) — all closed. The
only open items are the two named in §3, and neither belongs to this cycle.
