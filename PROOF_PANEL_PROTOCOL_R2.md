# PROOF R2 — re-run of the affected obligations

Status: proof generation, cycle iteration 2. Re-discharges the obligations touched by the amendment set and adds
the four new ones (A6, A11, A14, A16). Obligations not listed stand as discharged in
`PROOF_PANEL_PROTOCOL.md`.

---

## DISCHARGED IN ITERATION 2

**O2′ — termination under two resources (replaces O2).**
*Statement.* `CONV` terminates.
*Sketch.* Each iteration either returns through one of the six stop clauses or consumes exactly one round. Rounds
are bounded by 4 per generation and generations by 2, so at most 8 iterations can pass without a stop; the
deadline clause tests wall time each iteration and returns `EXHAUSTED('deadline')` on the first iteration that
crosses `max(4 rounds, 600 ms)`. Two independent bounded resources, either of which ends the loop.
*Status.* **PROVED.**

**O3′ — no silent infeasible application (re-examined under I4′).**
*Sketch.* Unchanged: `hard()` reads the latch first, so a below-minimum apply is reachable only through the guard
clause, which sets `GUARDHELD` before either restarting or returning. I4′ requires the settle record to name the
reason, and the guard's three exits all do.
*Status.* **PROVED.**

**O4′ — determinism, now conditional on quiescence (replaces O4).**
*Statement.* Given hypothesis **H1**: within one convergence, `read(ρ_a)` depends only on `a` and the projection
`P` is stable; then `CONV` is deterministic.
*Sketch.* By induction on rounds using I2′ (total, single-valued classification) and T1 (unique winner). With H1,
`P(M_r)` is a function of the applied layout sequence, which is a function of the previous round; stop predicates
read only the round's own values. `seen` is append-only.
*Status.* **PROVED, CONDITIONALLY ON H1.** H1 is not implied by the model; A5 supplies it operationally (re-open
on resize/load, deadline on non-quiescence). This is the one place where the proof rests on an environmental
assumption, and it is stated rather than assumed away.

**O6′ — classification totality with the fallbacks (replaces O6).**
*Sketch.* `SP` is defined everywhere by A8's default; the kind test is an integer comparison (A9) with a defined
`mixed` default; `step` returns a member of `Cls × {0,1}` on every branch (A4). No branch is undefined.
*Status.* **PROVED.**

**O8′ — no reorder, restored for `sidebar` (replaces the open end of O8).**
*Sketch.* A7 discards `sidebar` unless the dominant pane is first or last among the siblings. In that case the
wide column is the edge column, so the required visual order is a prefix or suffix of the DOM order: widths and
gaps change, order does not. For all other candidates the columns follow DOM order by construction.
*Status.* **PROVED** given A7.

**O15′ — one message for `INSERT … REPLACE` (new, discharges I1′).**
*Sketch.* The handler receives one `PANELEDIT INSERT` with `REPLACE` and performs both DOM operations inside the
dispatch; the compiler sends once. Message count for the verb is one.
*Status.* **PROVED by construction** (structural, as O5).

**O17 — `objectname` single binding (new, discharges I15).**
*Sketch.* The compiler checks `env[objectname] === undefined` before writing and refuses otherwise, exactly as
`ANIMATIONSTART` does for `startname`. Two blocks declaring the same name therefore cannot both bind.
*Status.* **PROVED for a single pipeline**; across pipelines the check is per-env, which is the intended scope.

**O18 — history cap (new, discharges I16).**
*Sketch.* The append function pushes and then, if length > 8, drops the oldest. Length is invariant-bounded.
*Status.* **PROVED.**

**O19 — insert preserves identity, subtree, ids and timers (new, discharges I17 and E-2).**
*Statement.* Inserting an existing node into a panel leaves the node's identity, its descendants, their ids, and
any live state attached to the producer object unchanged.
*Sketch.* Insertion is `appendChild`/`insertBefore` of an existing node, which by the DOM specification moves the
node with its subtree rather than copying it. Ids are attributes on the moved nodes, so they travel. Timers and
the animation record live on the producer's object and in `env['<id>animation']`, not on the nodes, and the
insert message does not touch them; the reply's `CHANGED` names ids, so the producer's record is updated by id and
not rebuilt. Therefore identity and state survive.
*Status.* **PROVED**, with the residual that a handler that re-created markup instead of moving the node would
violate it — which is why the obligation is stated: it constrains the handler's implementation, not only the
protocol.

## STILL OPEN AFTER ITERATION 2

| id | obligation | why it stays open |
|---|---|---|
| O11 | quiescence is environmental | discharged operationally by A5, not structurally; H1 remains a hypothesis |
| O13 | sidebar reorder | closed by A7/O8′, but the *documentation* example E17b (sidebar refused by edge rule) is not yet numbered |
| O20 | class-change latency | A4 needs two measurements, so a resize costs one extra round; with budget 4 and the confirmation state, the worst case is 4 rounds used — no spare. **Owed:** either budget 5 or a clause permitting the second confirmation to share the round in which `P` stabilises. |
| O21 | `modalpanel` open/close verbs | A13's table names `open()` and the contract in §4 has no such verb. **A contradiction, found by the audit of R2, not by the proof.** |
| O22 | `UNPINNED` interacts with `sidebar`'s edge predicate | inserting a pane can make the previously dominant pane non-edge, discarding `sidebar` and unpinning a pinned layout. The composition of A7 and A10 is stated but not proved. |

## VERDICT OF THIS ROUND

Eleven obligations discharged, four new ones stated, three carried (O20-O22). The set is **not yet closed**: O20
is a budgeting contradiction, O21 is a contract contradiction, and O22 is an unproved composition. The cycle
therefore does not stop here; the next artefact is a third ANALYSIS amendment closing O20-O22, then a PROOF
re-run for those three alone.
