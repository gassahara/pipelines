# PROOF R2 — obligations for the amended round algebra

Status: proof generation, cycle iteration 5. Re-discharges what A20-A26 touched; O1-O6, O8-O12 stand.

---

**O13 — the fallback is legal and its reason is honest (discharges R5′, T7, A20).**
*Sketch.* `INFEASIBLE` is only reached when `survivors(V) = ∅`, i.e. every candidate's column is below
`max(minw)`. `stack` is applied anyway: one column of `W`, no spans, no reorder, one writer. The settle reason stays
`INFEASIBLE` and `layout.reason` names the cause, so the record does not claim a fit that did not happen.
*Status.* **PROVED.**

**O14 — precedence is a function (discharges T6, A25).**
*Sketch.* `REASON` is a first-match over eight predicates in a fixed written order. For a given state the predicate
vector is fixed, so the first true index is unique. The order is also *sensible* rather than arbitrary: fatal
(`ERROR`), structural (`INFEASIBLE`, `UNPINNED`, `GUARDHELD`), pathological (`CYCLE`), exhausted (`deadline`,
`round-budget`), success (`CONVERGED`) — a state that is both pathological and exhausted reports the pathology,
which is the more actionable fact.
*Status.* **PROVED.**

**O15 — the clamp removes the timeout hazard (discharges T8, A26).**
*Sketch.* As T8. Note the degenerate case: a caller who sets `mailboxwaittimeout ≤ 250` yields `DEADLINE ≤ 0`, so
the first round reports `EXHAUSTED:deadline` immediately. That is a bad configuration surfacing as a bad result,
which is better than a message timeout with no diagnosis.
*Status.* **PROVED**, with the degenerate case recorded rather than hidden.

**O16 — a confirmation cannot be mistaken for an apply (discharges A23).**
*Sketch.* The `CONFIRM` step carries `APPLIED = false`, `CHANGED = []`, and appends `reason: 'confirmed'`. The
history therefore contains at most five entries with any other reason, and `rounds − applies ≤ 1`.
*Status.* **PROVED.**

**O17 — truncation cannot change the reason (discharges R9′, A24).**
*Sketch.* `reason` is computed by `REASON` from the current round's state and written once at the stop; `history`
is an append-only log with a drop-oldest cap. No clause reads `history`.
*Status.* **PROVED.** The consequence for readers is documented: reason first, history second.

**O18 — pane ordering is acyclic (discharges R10′, A22).**
*Sketch.* A pane declares `panel: <id>`; a panel declares no `panel`. The dependency graph is therefore a
depth-2 forest (panels, then their panes), and no cycle is expressible in the block language. A build awaits its
dependencies' settles, so a pane's first measurement is taken against a settled panel.
*Status.* **PROVED**, conditional on the compiler honouring the declared dependency; if it instead compiled panes
concurrently, the staleness rule would still detect the discrepancy but the pane's *build* would settle against a
moving width, which is what A22 forbids.

**O19 — a pane records its panel's non-convergence instead of failing (A22, second half).**
*Sketch.* The pane writes `context.panelreason` from the panel's settle and proceeds. Failure is not propagated: a
soft failure of the parent becomes a recorded fact of the child, which is the only way a pipeline can inspect a
partially-settled layout rather than losing it.
*Status.* **PROVED by construction.**

---

## LEDGER

| obligation | status |
|---|---|
| O1-O6, O8-O12 (iteration 1) | discharged |
| O7/H2 (mailbox timeout) | **discharged by reading** — 25 000 ms default; residual handled by A26's clamp |
| O13-O19 (iteration 2) | discharged |
| reflow cost of write-then-read | carried as a documented cost, not an obligation |
| H1 quiescence | carried, supplied operationally by re-open + deadline |

No obligation is open that is not environmental, economic, or aesthetic. The protocol is specified, formalized and
proved to the limit these artefacts allow.
