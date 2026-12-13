# PROOF — obligations for the build-time round protocol

Status: proof generation for `ANALYSIS_PANEL_SPEC_R6.md` against `FORMAL_PANEL_ROUNDS.md`. Sketches only; a marked
OPEN stays open.

---

**O1 — no fiction (discharges T1, R-build-3).**
*Sketch.* `step(APPLY(a))` reads `read(apply(a,ρ))`. The only comparisons in `DRIVE` are between a measurement that
accompanied an applied layout and the measurement produced by the next apply of that layout. `m0` never enters a
comparison. Hence every compared pair is post-apply.
*Status.* **PROVED** on the model. Depends on the handler implementing `APPLY` as write-then-read; if it read first
and wrote after, the model would be satisfied vacuously and the system would converge on a fiction. The obligation
therefore binds the handler's implementation order, not just its semantics.

**O2 — one message per round (discharges R1, F-3).**
*Sketch.* `DRIVE` calls `step` exactly once per iteration, with tag `APPLY` or `MEASURE`. No other message is sent
inside a round.
*Status.* **PROVED by construction.**

**O3 — bounded rounds (discharges R2, R-build-5).**
*Sketch.* `rounds'` increases by one per iteration and the clause `rounds' ≥ 5` returns. At most five `DRIVE`
messages plus the initial `MEASURE`.
*Status.* **PROVED.**

**O4 — termination (discharges T2).**
*Sketch.* As O3, plus the deadline clause which returns on the first message crossing 600 ms. Two bounded resources;
no unbounded recursion.
*Status.* **PROVED**, conditional on H2 (see O7).

**O5 — a build always reports (discharges T3, F-2).**
*Sketch.* Every terminal clause constructs a `Settle` with an explicit reason; the `INFEASIBLE` branch in `BUILD`
does so before any apply. There is no path that returns without a reason.
*Status.* **PROVED.**

**O6 — `EXHAUSTED` is legal (discharges R5, F-4).**
*Sketch.* The `EXHAUSTED` clauses do not unwind the applied layout; they settle with `converged: false` and the
history of rounds. The surface remains a candidate layout, so I7/I10 of the base model hold unchanged.
*Status.* **PROVED.**

**O7 — envelope vs message timeout (H2, OPEN).**
*Statement needed.* `mailboxwaittimeout > 600 ms`, otherwise a slow convergence surfaces as a message timeout
rather than `EXHAUSTED:deadline`, and the reason a reader sees is wrong.
*Status.* **OPEN.** The value lives in `factory/mailboxconfig.js` and has not been read in this cycle. Until it is,
the claim "a build reports its own non-convergence" is conditional. The remedy is a read, not a proof.

**O8 — one apply path (discharges R8, G3).**
*Sketch.* `PANELAPPLY` is the sole writer for decided layouts; `CONTAINERDISTRIBUTE` is reachable only from
`PANEBUILD` when `DISTRIBUTE` is true. Two call sites, disjoint guards.
*Status.* **PROVED by construction**, with the residual that a future handler could add a third writer — hence the
obligation is recorded as a discipline, not only as a fact.

**O9 — `UNPINNED` surfaces once (discharges G4).**
*Sketch.* The round sets `layout.pinned := false` and the settle `reason`. Because the pin is cleared, no later
round of the same generation can fire `UNPINNED` again; and the settle record is written once, at the stop.
*Status.* **PROVED.**

**O10 — backdrop is decorative (discharges G5 and §6).**
*Sketch.* The layer is a sibling of the host with `aria-hidden="true"` and no focusable content, so it is outside
the dialog's accessible subtree; `backdrop: false` builds none and returns `BACKDROPID: null`.
*Status.* **PROVED by construction**; the accessibility consequence follows from the sibling relation, which is the
reason it is specified rather than left to the builder.

**O11 — stale panes are detectable (discharges T5, F-7).**
*Sketch.* `signature = P(measure)` includes `W`; a panel re-apply changes child widths, so a pane's current
projection differs from its recorded signature and one comparison detects staleness without a message.
*Status.* **PROVED**, with the caveat that `reflect()` must recompute the projection locally — which requires the
pane's measurement to be carried in its `context`, and that is an implementation detail the model leaves open.

**O12 — containment survives build-time convergence (discharges R6, T4, F-5).**
*Sketch.* The compiler's effect set is unchanged: it awaits the object's verb. The loop is inside
`reflectiveobject.js`, which is not a compiler and may call `PANELDECIDE` freely.
*Status.* **PROVED**, conditional on the compiler not inlining the loop. The static check (no `document.`, no
measurement member in either compiler file) remains the observable witness.

---

## OPEN LIST AFTER THIS ROUND

| id | item | owner |
|---|---|---|
| O7/H2 | `mailboxwaittimeout` must exceed the 600 ms envelope | one read of `factory/mailboxconfig.js`, then ANALYSIS records the assumption as a stated invariant |
| — | synchronous layout cost of write-then-read, ≤ 5 forced reflows per build | ANALYSIS §5 already records it; nothing to prove |

Everything else in the round protocol is discharged. The protocol is ready to be implemented, and the five gaps of
revision 5 are now five requirements with proofs rather than five wishes.
