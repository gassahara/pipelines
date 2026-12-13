# REASONER — audit of the context specification, and its amendments

Status: reasoning, iteration 4. Audits K1-K8 against `FORMAL_CONTEXT.md` and `PROOF_CONTEXT.md`. Two amendments
(K9, K10), two documentation obligations (K11, K12), one accepted limit. Cycle closed.

---

## 1 THE FAILED PROOF WAS DOING ITS JOB

Q4 failed on hidden children, and the failure compounds the very number K3 introduced: a panel of previews whose
images have not loaded yet reports `MINW = 0`, hence `available = 5`, hence "five usable layouts" for a surface with
nothing on it. The availability inequality is honest about width and dishonest about visibility unless hidden children
are excluded.

**K9 (amendment, closes Q4).**
- a child is admitted to `Content` iff `INTW > 0 ∨ INTH > 0`; otherwise it is counted in `HIDDEN`;
- `COUNT` means measured children; `HIDDEN` is reported alongside it and is never summed into `TOTAL`;
- when `COUNT = 0 ∧ HIDDEN > 0`, the record sets `measured: false`, and `available` is reported as `null` rather than
  a number — a null that says "cannot be counted", in the same spirit as `settle.reason` being non-null.

That last choice matters: `5` would be a lie, `0` would be a different lie (it would read as "nothing fits", which is
`INFEASIBLE`), and `null` is the only value that cannot be misread. The documentation must show all three: a real 3, a
real 0, and a null.

## 2 THE CLASSIFICATION WAS WRONG, AND THE MODEL FOUND IT

**R-K1.** K1's formula — `abovefold if PB ≤ VH` — misclassifies two ordinary cases: a panel taller than the viewport
is never above the fold, and a panel scrolled past is always above it. Both are in `FORMAL_CONTEXT.md` §2.2 as
counterexamples, and the corrected algebra (five classes, half-panel threshold) replaces K1's three. I found this by
writing the guard conditions out and asking which pairs could both hold, not by reading the requirement — which is
the second time in two cycles that formalizing beat thinking.

**R-K2 — the half-panel threshold is a judgement, and is labelled as one.** `PT ≥ −(H/2)` says "density helps while
at least half the panel is still ahead of the reader". No data supports the half; a third would be equally arguable.
It is written in the formalization as a judgement with its rationale, not as a derived constant, so that the first
person with a real page can move it without having to discover that it was arbitrary.

## 3 THE FOLD IS NOT STABLE, AND THE CONVERGENCE DOES NOT KNOW

**R-K3 — position has no hysteresis.** Width classification is banded (`PANELINBAND`, one spacing unit) precisely
because a panel sitting on 880 px otherwise flips class on every relayout. Position has the same problem and no
banding: a panel whose top is at `VH − 1` is `abovefold`, at `VH + 1` it is `belowfold`, and an insert that pushes it
one pixel changes the winning layout with no geometry change at all. Worse, the convergence's memory stores width and
height classes only, so position churn re-opens no convergence but does change the score of the next one.

**K10 (amendment).** Position is classified through the same step function as width: a change of class is held until
it has been observed twice, and the band around the half-panel threshold is one spacing unit, not one pixel. The
`POSITIONMEMORY` travels in the same memory record as `WIDTHMEMORY`/`HEIGHTMEMORY`, so a panel does not flip its
layout because the reader scrolled 40 px.

**Consequence for E39.** The witness in `FORMAL_CONTEXT.md` §5 is a single-shot computation with no memory, so it
still holds; but the example must say the panel has not been previously classified, otherwise a reader will try to
reproduce it on a page that already settled and get `grid-2` for both.

## 4 TWO DOCUMENTATION OBLIGATIONS THE SPEC LEFT IMPLICIT

**K11 — the examples must quote `PANELORDER`.** E38 and E39 differ by a tie broken by the name order. If the order
ever changes — and it is a free choice — both examples invert, and a reader comparing a live page with the doc sees a
contradiction that looks like a bug. Each example states the order it was computed under, in one line.

**K12 — `available` needs a refresh rule, not just a field.** `settle` is written once per convergence. After an
`insert` that raises `MINW`, the stored `available` is stale until the next convergence — and `insert` *opens* one, so
the window is one round rather than indefinite. The rule: `available` is recomputed on every `MEASURE` reply and
copied into `settle` at the stop; `reflect()` refreshes `layout.available` but never touches `settle`. Documented,
because a stale number that looks live is the failure mode this feature keeps producing.

## 5 VERDICTS

| proposal | verdict |
|---|---|
| K1 | **corrected** by the model (R-K1), then proved (Q1) |
| K2 | proved as arithmetic (Q2); witness depends on `PANELORDER`, now documented (K11) |
| K3 | proved (Q3); corrupted by hidden children until K9 |
| K4 | proved (Q6); the `h2` column is mandatory, not optional |
| K5, K6 | specification-only, no obligations needed; K6's probe stays in the gate |
| K7 | extended by K11 and K12 |
| K8 | extended: **E46** (hidden children, `available: null`) and **E47** (fold hysteresis band) → count **47** |

## 6 WHAT REMAINS OPEN, AND WHY IT STAYS OPEN

1. **L1 — position is not live.** No scroll observer. A panel that settles above the fold keeps that classification
   until something re-opens a convergence. Named, not fixed: a listener per panel is a design decision with a cost
   that belongs in its own analysis.
2. **L2 — `12n` reads per build.** Arithmetic, unmeasured.
3. **The half-panel threshold.** A judgement with a rationale, deliberately not a derived constant (R-K2).
4. **Sidebar's extra conditions under measured content.** With measured `NONDOMMIN`, `sidebar` may become feasible
   where it was not, and the benchmark cases were computed with metadata supplied by hand. No example yet exercises
   measured content *and* sidebar; E41-E43 cover the first, not the second. Recorded rather than papered over.

## 7 THE CYCLE'S PRODUCT

- `ANALYSIS_CONTEXT_SPEC.md` — K1-K8, each with site, arithmetic, acceptance; amended by K9-K12.
- `FORMAL_CONTEXT.md` — the five-class position algebra, the intake rules, `available` as an inequality with a proof
  of its threshold, the sensitivity witness in real constants, and the invariants S-P1…S-L1.
- `PROOF_CONTEXT.md` — Q1-Q9 with one failure that produced K9.
- Documentation: `PANEL-BLOCKS.md` §16-§18 new, §15 two-column, plus four single-line corrections across
  `REFLECTIVE-OBJECTS.md`, `DOMQUERY-COMMANDS.md`, `framework-dev-ref.md`. Examples **E38-E47**.

**Closing statement.** The intention review said position was measured and discarded, mixed content was invisible,
and "three available" was a slogan. Position now has five classes, a bounded contribution, hysteresis and a witness
in shipped constants; mixed content is measured, with hidden children excluded and a null that cannot be misread;
availability is an inequality with a proof and a threshold a caller can test before building. None of that has run —
the page still does not boot, and C1 remains the first act of the next cycle.
