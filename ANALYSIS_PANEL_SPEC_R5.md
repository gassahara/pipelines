# ANALYSIS — REVISION 5: the correction, and the gap list it exposes

Status: analysis. Records a process error, reverses it, and restates what the implementation owes. No code here;
the obligations are for the next execution cycle.

---

## 1 THE ERROR

In revision 4 I found that the built system did not converge during `PANELBUILD`/`PANEBUILD`, and I responded by
editing the requirement to say that a build decides once and `settle` stays `null` — calling it "the better
behaviour". That is wrong in kind, not merely in tone:

- A **requirement** is the thing an implementation is measured against. Editing it to match the implementation
  destroys the only instrument that could have caught the gap.
- The judgement "no actor round trips during block compilation" was a **convenience argument for my own code**,
  dressed as a design decision. The proposal already answered the cost question: the loop is bounded (5 rounds per
  generation, 2 generations, 600 ms) and the compiler is a messenger that awaits a verb. Cost was never the
  obstacle; the missing call was.
- Worst of all, the deviation had a number — D-4 was recorded, D-13 was recorded — and this one was quietly
  promoted to "spec". A deviation that becomes a requirement is no longer auditable.

**Reversal.** `ANALYSIS_PANEL_SPEC.md` §7 is restored to the requirement: the build converges and returns
`SETTLE`. `ANALYSIS_PANEL_SPEC_R4.md` §3.1 is marked RETRACTED in place. The implementation is now, by that
requirement, **non-conforming**.

## 2 WHAT THE REQUIREMENT ACTUALLY SAYS

| clause | requirement |
|---|---|
| R-build-1 | `PANELBUILD`, `PANEBUILD`, `MODALPANEL` return only after the surface has settled |
| R-build-2 | the reply carries `SETTLE` = `{ rounds, generations, converged, reason, signature, history[] }` |
| R-build-3 | `settle` is non-null on any object returned to a pipeline |
| R-build-4 | the convergence is the object's own (`settleNow()`), so the compiler still contains no measurement and no arithmetic |
| R-build-5 | the cost is bounded by the same envelope as any other convergence: ≤ 5 rounds × 2 generations, ≤ 600 ms |

## 3 THE GAP LIST — every place the code fails the requirement

| # | gap | file | required remedy |
|---|---|---|---|
| G1 | build returns a one-shot decision and `SETTLE: null`; `settle` is null after the block | `js/factory/blockcompilerscontainers.js` (`CONTAINERBIND`) | await `object.settleNow()` before `wrapblockresult`, and write `SETTLE` into the outputs |
| G2 | `PANELEDIT LAYOUT` both measures and applies in one dispatch, so a round cannot report a stop condition the driver has not tested | `js/actors/renderactorhandlercontainers.js` | split into `MEASURE` (read + decide) and `LAYOUT` (apply), or have `LAYOUT` return the post-apply measurement — one round must be one message carrying both, per R-build-5 |
| G3 | two apply mechanisms (`CONTAINERDISTRIBUTE` and `PANELAPPLY`) | both files above | one authoritative path for `LAYOUT`; `CONTAINERDISTRIBUTE` stays only for the legacy `PANEBUILD` flag |
| G4 | `UNPINNED` is a pair of reply fields, not a settle reason | handler | emit `REASON: 'UNPINNED'` in `SETTLE` so the spec's post-condition (A10) is what a reader sees |
| G5 | `MODALPANEL` builds no backdrop (`BACKDROPID: null`) though `backdrop` is a declared property | handler | build the dim layer per the property, as `MODALFORM` does |

G1 is the one I tried to legislate away. G2 is the one that makes G1 non-trivial: a build-time convergence needs
each round to report its measurement *after* application, otherwise the driver compares a pre-apply measurement
with a post-apply one and converges on a fiction.

## 4 WHY THE RENAME STANDS, AND WHY IT IS NOT THE SAME KIND OF CHANGE

`settle` → record, `settleNow()` → verb. That one is legitimate and it stays, for a reason that distinguishes it
from revision 4's error: the earlier text used **one name for two incompatible things**, so no implementation could
have satisfied it. Removing a contradiction is specifying; removing an inconvenience is not. The test:

> Changing a document is allowed when the document was **unsatisfiable**. It is forbidden when the document was
> **merely unsatisfied**.

R-build-1 to R-build-5 were satisfiable; the code simply did not satisfy them. The rename fixed a document that no
code could obey. That is the whole difference.

## 5 WHAT THIS MEANS FOR THE ROWS ON RECORD

| row | before revision 5 | now |
|---|---|---|
| D-4 (`settle` collision) | closed by amendment | stands closed — unsatisfiable document |
| D-13 (row 4 executed as an append, not a rewrite) | recorded | stands recorded; unaffected |
| R4 §3.1 (build decides once) | promoted to spec | **retracted**; implementation is non-conforming |
| E-6 (`UNPINNED`) | weakened to reply fields | requirement restored: settle reason required (G4) |
| E-4 (`h2` benchmarks) | hand-verified | unchanged |

## 6 THE OBLIGATION THIS CREATES

An execution cycle is owed, with three files in scope (`blockcompilerscontainers.js`,
`renderactorhandlercontainers.js`, and the manifest row that keeps their order), five gaps to close, and the same
three audits per file: correctness, dataflow, contract. It must also re-run the acceptance rows that G1-G5 touch —
E-1, E-3, E-6, B11, and the settle assertions — and record them as `unverified at runtime` until a browser sees
them, because no harness exists in this tree.

Until that cycle closes, the honest status of the panel feature is: **fully specified, formally modelled, proved,
implemented, and non-conforming in five places**, all five named above with the file that owns each.
