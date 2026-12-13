# FORMAL R2 — the round algebra with the A20-A26 amendments

Status: formalization, cycle iteration 4 for this scope. Amends `FORMAL_PANEL_ROUNDS.md`; sections not named here
stand unchanged.

---

## 2′ THE OPERATOR (replaces §2)

```
DEADLINE = min(600, mailboxwaittimeout − 250)          resolved once per build   (A26)

BUILD(ρ) =
  (m0,d0) := step(MEASURE, ρ)
  if winner(d0) = ⊥:
       a := stack                                       (A20: a legal surface, not a blank one)
       (m1,d1) := step(APPLY(a), apply(a,ρ))
       settle(<>, m1, d1, INFEASIBLE)                   reason fixed by A25 precedence
  else DRIVE(ρ, winner(d0), m0, d0, rounds=0, seen={}, gens=1)

DRIVE(ρ,a,m,d,rounds,seen,gens) =
  (m',d') := step(APPLY(a), apply(a, ρ))                write-then-read, as T1 requires
  rounds'  := rounds + 1
  R := REASON(m',d',a,rounds',seen,gens)                A25: the first clause that holds, in fixed order
  if R ≠ ⊥ then settle(hist, m', d', R)
  if winner(d') ≠ a then DRIVE(ρ, winner(d'), m', d', rounds', seen∪sig, gens)
  else (m'',d'') := step(CONFIRM, ρ)                    A23: APPLIED=false, no write
       DRIVE(ρ, a, m'', d'', rounds', seen∪sig, gens)

REASON(m',d',a,rounds,seen,gens) =
  ERROR                                    if the reply carried ERROR
  INFEASIBLE                               if survivors = ∅
  UNPINNED                                 if pinned(a) ∧ ¬feasible(a, m')
  GUARDHELD                                if col(winner) < minw(m') ∧ latch(winner) = feasible
  CYCLE                                    if sig ∈ seen
  EXHAUSTED:deadline                       if elapsed > DEADLINE
  EXHAUSTED:round-budget                   if rounds ≥ 5
  CONVERGED                                if P(m') = P(m) ∧ winner(d') = a
  ⊥                                        otherwise
```

`CONFIRM` is a step tag like the others; its reply is a measurement plus a decision with `APPLIED = false`
(A23).

## 3′ INVARIANTS

| # | statement |
|---|---|
| R1′ | one message per round; the round is tagged `APPLY` or `CONFIRM` |
| R2′ | per generation `≤ 1 + 5` messages; per build `≤ 2 × (1 + 5) = 12` (A21) |
| R3′ | a build always settles with a non-null reason |
| R4′ | `CONVERGED` implies the last two compared measurements are post-apply and were produced by the same layout |
| R5′ | `INFEASIBLE` still leaves `stack` applied (A20) |
| R6′ | the compiler's effects are unchanged; the loop is the object's verb |
| R7′ | geometry-only writes; parentage and order fixed |
| R8′ | one writer per surface: `PANELAPPLY` for decided layouts, `CONTAINERDISTRIBUTE` only behind `PANEBUILD.DISTRIBUTE` |
| R9′ | `reason` is authoritative and total; `history` is advisory and may be truncated to its last 8 entries (A24) |
| R10′ | a pane's build has a dependency edge on its panel's settle (A22), declared by the `panel:` property |

## 4′ THEOREMS

**T6 (reason determinism).** For one round, `REASON` yields at most one value.
*Argument.* `REASON` is written as a first-match over eight predicates in a fixed sequence; first-match over a
sequence is a function. Two implementations applying the same sequence to the same state return the same clause. ∎

**T7 (fallback legality).** The `stack` layout applied in the `INFEASIBLE` branch satisfies every invariant that a
chosen layout satisfies, except the column-minimum filter it is known to fail.
*Argument.* `stack` has one column of width `W` and no span arithmetic; the only predicate it can violate is
`W ≥ minw`, which is exactly the state that produced `INFEASIBLE`. All other invariants (order, parentage, one
writer) are independent of the candidate. ∎

**T8 (clamp soundness).** With `DEADLINE = min(600, mailboxwaittimeout − 250)`, a build never outlives a single
message wait.
*Argument.* A build issues messages sequentially and each waits at most `mailboxwaittimeout`. A build that would
exceed the deadline stops at the first check after the deadline; if `mailboxwaittimeout ≤ 850`, the deadline is
`mailboxwaittimeout − 250 < mailboxwaittimeout`, so the stop precedes the wait that would fail. ∎

**T9 (build is a shallow composition).** The build in a compiler is `send(build) → await settleNow() → write fields`;
no iteration appears in compiler code.
*Argument.* By R6′ and by the definition of `settleNow` as the object's verb; the recursion of `DRIVE` lives in
`reflectiveobject.js`. ∎

## 5′ WHAT REMAINS UNMODELLED

Unchanged from R1: the synchronous layout pass forced by every write-then-read, now bounded by 12 per build; and the
environmental quiescence assumption H1. The deadline clamp (A26) removes the timeout hazard but not the reflow cost.
