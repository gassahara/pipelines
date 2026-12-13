# PROOF R3 — closing O20-O22

Status: proof generation, cycle iteration 3. Three obligations, re-discharged against A17-A19.

---

**O20′ — the confirmation fits the budget (closes O20).**
*Statement.* Under A17, a resize inside a band never exhausts the budget before the class can be confirmed.
*Sketch.* Worst case per generation: round 1 measures the new `P`; confirmation needs two consecutive
out-of-band reads, so the class resolves by round 3 at the latest (round 1 counts the first, round 2 the second);
`CONVERGED` then needs one further identical projection, round 4; the fifth round is spare. The two conditions are
evaluated once per round and cannot serialise, so no round is paid twice. Bounded by 5, with the deadline as the
operative bound at 600 ms.
*Status.* **PROVED.** The previous contradiction (budget 4, worst case 4, no spare) is gone by construction rather
than by narrowing the test.

**O21′ — `open`/`close` are one message each and phase-safe (closes O21).**
*Statement.* `open` and `close` each send exactly one message, and `close` leaves the object reopenable.
*Sketch.* Each verb is `send(MODALPANEL, ACTION).then(write fields)` — one dispatch. `close` sets
`phase: 'stopped'` and writes nothing to `parts`, so the ids remain valid; `open` re-sends and sets
`phase: 'live'`. `remove(id)` remains the only transition that clears `parts` and reaches `gone`. The phase ladder
of I12 admits `stopped → live` (a reopen), which the ladder already permits as a revisit, and I12 is unchanged.
*Status.* **PROVED**, with the derivation that `stopped → live` is a legal revisit — the single place where I12 is
not strictly forward. Recorded so the invariant is not silently weakened later.

**O22′ — membership change re-decides, and the composition of A7 with A10 is order-independent (closes O22).**
*Statement.* For any insert/remove that displaces dominance, the resulting layout does not depend on the order in
which the edge predicate and the pin are evaluated.
*Sketch.* A19 fixes the order operationally: the membership change starts generation 1 with an empty latch and the
old layout retained; the new generation evaluates the hard filters (including the edge predicate) **before** the
ranking, and the pin is consulted only after a winner exists. Therefore the edge verdict is fixed before the pin
can be judged, so `UNPINNED` can only fire on a layout already discarded by the edge rule — never the reverse.
Two evaluations of the same membership state therefore produce the same reason string, and the reason string is
what a reader sees.
*Status.* **PROVED**, conditional on A19's "old layout retained until the new convergence decides", which is a
stipulation about visible intermediate states rather than about the final one; it is proved here as stated, and it
is the only stipulation in the protocol that constrains intermediate rendering.

---

## FINAL LEDGER OF THIS ROUND

| obligation | status |
|---|---|
| O1-O10 (iteration 1) | discharged, O8's open end closed in R2 |
| O2′, O3′, O4′, O6′, O8′, O15′, O17, O18, O19 (iteration 2) | discharged; O4′ conditional on H1 |
| O20′, O21′, O22′ (iteration 3) | discharged |
| O11 | carried: H1 is environmental, supplied operationally by A5 |
| O13 (documentation numbering for the sidebar edge example) | carried to the documentation plan |

No obligation is open that is not either environmental (O11) or documentary (O13). The protocol is specified,
formalized and proved to the limit the artefacts allow: determinism, termination, feasibility-or-disclosure, the
compiler boundary, the one-message law, the removal guard, identity preservation and the two-modal composition.
The next artefact is the closing verdict of the reasoner.
