# ANALYSIS — PANEL SPEC, ITERATION 2: the amendment set

Status: analysis (cycle iteration 2). Closes the reasoner's agenda A1-A15 against
`ANALYSIS_PANEL_SPEC.md`; each item states the clause it replaces. No code, no execution.

---

## A1 — CONTRACT: IDENTICAL IN SHAPE, NOT IN MEMBERSHIP

Replaces §4's opening sentence. The four producers share one contract **shape**: the same member names with the
same semantics, the same phase ladder, the same absence rule. They do **not** share membership: a verb listed
`—` for a kind is absent from that object. `typeof board.insert === 'function'` is therefore the honest test,
and documentation must never present the four as interchangeable. "Same protocol, different capabilities."

## A2 — CONVERGE ON A PROJECTION, NOT THE WHOLE MEASUREMENT

Replaces §7's stop test. Define

```
P(M) = (W, H, N, SP, MINW, MAXW)          the convergence projection
```

`CONVERGED` iff `P(M_r) = P(M_{r−1})` and `name(winner_r) = name(winner_{r−1})`. Page scroll (`SX`, `SY`), parent
bottom (`PB`) and anything else outside the projection belong to **context**: they inform classification, never
the stop test. A user scrolling the page cannot consume a panel's budget.

## A3 — CONDITIONAL GUTTER RESERVATION

Replaces §7's unconditional `RESERVE: true`. Reservation is decided once, at build, from the first measurement:

| condition | behaviour | consequence |
|---|---|---|
| `maxw > W₀` (content admits horizontal overflow) | reserve the scrollbar | `W` stable across rounds; 2-round convergence; usable width permanently smaller by the gutter |
| `maxw ≤ W₀` | no reservation | full width; one extra round is possible when scrolling appears anyway |

Both branches are documented, with the widths they produce for the same page, because the layouts differ by the
gutter. The trade-off is stated in `PANEL-BLOCKS.md` §6 rather than hidden in a default.

**Benchmark re-check under A3.** Dashboard reserves (900 > 1180? no — 900 ≤ 1180 ⇒ **no reservation**), so W stays
1180 and the v2 numbers stand: `grid-2` at 8. The drawing panel reserves (960 ≤ 1000? no ⇒ **no reservation**) —
the drift case is then the one A5's deadline and the guard exist for.

## A4 — CLASS CHANGE BY CONFIRMATION, AND NO EXPIRY

Replaces §8's hysteresis-with-expiry. A class change requires **two consecutive measurements outside the band**:

```
classify(M, memory) =
   wc0 = band(|W − boundary| < SP ? memory.class : wcOf(W))
   if wc0 ≠ memory.class:
        memory.count += 1
        return memory.count >= 2 ? wc0 : memory.class
   memory.count := 0; return memory.class
```

No expiry, no staleness: memory is only ever confirmed forward, so the band cannot outlive its evidence and the
flap cannot return. **Cost, stated:** after a resize, the first round keeps the old class, so the new layout
arrives one round later. That latency is the price of stability, and it is documented.

## A5 — QUIESCENCE AND THE SETTLE DEADLINE

New clause. A convergence assumes the environment is still: fonts, images and ancestor scrollbars do not move
between rounds. That assumption is not implied by termination, so it is enforced:

- convergence **re-opens** on window `resize`, on `load` of an image or font inside the panel, and on any
  `RELAYOUT` trigger;
- a settle **deadline** of `max(4 rounds, 600 ms)` ends the loop, reporting `EXHAUSTED('deadline')` — distinct
  from `EXHAUSTED('round-budget')`, because one means "no stable answer yet" and the other "the answer kept
  moving".

## A6 — `INSERT` REPLACES IN ONE MESSAGE

Replaces §5's payload and §9's pane-slot paragraph. `PANELEDIT { ACTION:'INSERT', ENTRY, REPLACE?: true }`
performs remove-then-insert **inside the handler**, reporting the replaced id in `DESTROYED`. One verb, one
message, as I1 requires. A pane's single slot always sets `REPLACE`, since a second resident is by definition a
replacement.

## A7 — `sidebar` REQUIRES THE DOMINANT PANE AT AN EDGE

New hard filter, replacing the unqualified sidebar. `sidebar` is discarded unless the dominant pane is **first or
last** among the panel's children — otherwise the wide column could only be produced by a visual reorder, which
I7 forbids. Reason string: `discarded("sidebar<dominant-not-edge")`. Consequence for E-5: sidebar's competitiveness
is conditional on DOM order, and the documentation must say so with an example where it is refused.

## A8 — `SP = ⊥` DEGRADES TO A RECORDED DEFAULT

New clause. When the styliser yields no spacing, `SP := 16` and `context.spacingfallback := true`. The band is
never undefined, and the fallback is visible to a reader of the decision trace.

## A9 — THE SHARE THRESHOLD IS AN INTEGER TEST

Replaces §8's `shares(k) ≥ 0.5`. Decide in integers: `kind = k` iff `2 · area_k ≥ total`, else `mixed`. No float
division touches a decision boundary.

## A10 — `UNPINNED` AS A POST-CONDITION OF `LAYOUT`

New post-condition. If the applied layout is `pinned` and a hard filter for it later fails, the panel sets
`layout.pinned = false`, `layout.reason = 'pinned "<name>" infeasible at <col>px (minimum <minw>)'`, and reports
`REASON: 'UNPINNED'` in the settle record. It never keeps an infeasible pinned layout and never switches silently.

## A12 — ANIMATION RE-BASE: ADDITIVE COMPATIBILITY

New clause in §9. The re-base is additive and must be documented as such: `startname` retained; `env['<id>animation']`
retained; the object's existing members unchanged in meaning; `parts` gains the panel id; the surface is built by
`PANEBUILD`. `ANIMATION-BLOCKS.md` §2 gains one paragraph naming the change, and its §7 ("why JavaScript and not
CSS") is unaffected.

## A13 — TWO MODAL LIFECYCLES, ONE TABLE

New §1 table, because two modal shapes now exist and conflating them is the likely documentation failure:

| | `modalanimation` | `modalpanel` |
|---|---|---|
| builds through | `PANEBUILD` inside a modal host | `PANELBUILD` + modal host |
| status line | required | none (content is panes) |
| closes on | condition false → `STOP` → completion line → host removed after `dwell` | `closeon` paths (`escape`, backdrop, close) → host hidden, focus restored |
| survives close | no — the host leaves the document | yes — hidden, reopenable |
| repeat opens | re-run the starter | `open()` verb |

## A14 — `settle.history` IS CAPPED

Replaces §4's unbounded history. Eight entries, drop-oldest, each `{ round, generation, name, column, score,
reason }`. A long-lived panel must not accumulate a recorder.

## A15 — DOCUMENTATION EXTENDED: 22 EXAMPLES, THREE NEW SECTIONS

Adds to §12:

| new section | page | content |
|---|---|---|
| diagnosing a decision | `PANEL-BLOCKS.md` §12 | reading `contributions`, `reason`, `heuristicrevision`, `settle.history` |
| keyboard and focus | `PANEL-BLOCKS.md` §9 | tab order, `Escape`, focus trap and restore, why layout cannot reorder |
| cost and coalescing | `PANEL-BLOCKS.md` §13 | reserve-or-not, one convergence per frame, the deadline |

| # | added example | aspect |
|---|---|---|
| E19 | spanning pane clamped from `span: 3` to a two-column panel | I8 clamping |
| E20 | `typeof pane.insert` on an object that has no `insert` | absence rule (A1) |
| E21 | `describe()` before and after a state snapshot | what a snapshot loses |
| E22 | two inserts in one frame | coalescing, one convergence |

E1-E18 stand as listed in §12 of the specification.

## A16 — NEW OBLIGATION FOR THE PROOF

`insert` on an existing node preserves the node's identity, its subtree, its ids and any timers attached to it.
This is owed as a proof obligation (E-2); the formal model does not currently imply it.

## STATUS AFTER THIS ITERATION

Closed here: A1-A10, A12-A15. Carried: A11 (`objectname` invariant — formal side), A16 (obligation). The cycle
continues with the FORMAL revision for A2, A4, A5, A6, A9, A10, A14 and A11, then the PROOF re-run including
A16. No mode transition is proposed; the cycle's next artefact is `FORMAL_PANEL_PROTOCOL_R2.md`.
