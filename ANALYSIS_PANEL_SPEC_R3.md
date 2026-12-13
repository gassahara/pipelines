# ANALYSIS — PANEL SPEC, ITERATION 3: closing O20-O22

Status: analysis, cycle iteration 3. Three clauses, no more: the proof's remaining three obligations.

---

## A17 — ROUND BUDGET 5, AND THE CONFIRMATION SHARES THE STABILISING ROUND (closes O20)

Replaces the `budget = 4` of A2/A5. Two facts force it: a class change needs two consecutive out-of-band
measurements (A4), and `CONVERGED` needs two identical projections (A2). They can coincide, but not always — a
resize inside a band consumes a round before the projection can stabilise.

- round budget **5 per generation**, generations ≤ 2, so at most 10 rounds;
- the confirmation counter advances on the same round that tests `P`, so the two conditions are evaluated once per
  round and never serialise into two separate waits;
- the **deadline** (`max(5 rounds, 600 ms)`) remains the operative bound; the round budget is the formal one.

Worst case stated plainly: 10 rounds, 2 applies, at most 2 generations, one deadline at 600 ms.

## A18 — `modalpanel` GAINS `open()` AND `close()` (closes O21)

The contract of §4 was written for panels and panes; a modal has a lifecycle of its own, and A13's table named
verbs the contract did not have. Added to the verb table for kind `modalpanel` only:

| verb | message | effect |
|---|---|---|
| `open(options)` | `MODALPANEL { ACTION:'OPEN', ID, FOCUS? }` | host shown, `aria-hidden` cleared, focus moved in |
| `close(options)` | `MODALPANEL { ACTION:'CLOSE', ID, REASON? }` | host hidden, focus restored to the opener, `phase: 'stopped'` |

Both are one message. `close` sets `phase: 'stopped'` and leaves `parts` intact so `open` can be called again;
`remove(id)` is the only way to take the host out of the document. The refresh of A13's table: the modalpanel row
gains `open`/`close` under verbs, and `close` writes `lastresult` like every other verb.

## A19 — A STRUCTURAL CHANGE STARTS A NEW GENERATION (closes O22)

The composition of A7 (`sidebar` needs the dominant pane at an edge) and A10 (`UNPINNED`) needs an ordering rule,
not a proof of good luck:

**Any change to panel membership — `insert`, `remove`, `removeByTag` — opens a new convergence with
`generation := 1` and an empty latch, and the currently applied layout is retained until that convergence
decides.**

Consequences, stated so they can be documented:

1. the edge predicate is re-evaluated in the new generation, so an insert that displaces dominance discards
   `sidebar` there and not inside the old one;
2. if `sidebar` was pinned, the new generation's hard filter discards it and `UNPINNED` fires with
   `reason: 'pinned "sidebar" infeasible: discarded("sidebar<dominant-not-edge")'`;
3. the applied layout is never rolled back mid-change: a panel that is being edited keeps its current layout until
   the next convergence says otherwise, so a pipeline never sees a flash of the default.

This is the only clause in the specification that resets a generation outside the `GUARDHELD` path, and it exists
because membership changes invalidate the measurement the latch was fixed against.

## STATUS

O20, O21, O22 are closed by A17, A18, A19. The proof owes three re-discharges (`PROOF_PANEL_PROTOCOL_R3.md`),
after which the artefact set is: ANALYSIS (spec + R2 + R3), FORMAL (v1 + R2), PROOF (v1 + R2 + R3), REASONED
(audit + final verdict). No mode transition is proposed.
