# FORMAL — THE ROUND ALGEBRA of a build-time convergence

Status: formalization for `ANALYSIS_PANEL_SPEC_R6.md`. Plain ASCII. No code, no execution.

---

## 1 TYPES

```
Msg      = MEASURE | APPLY(Name)
Step     = (tag, Measure, Decision)              tag ∈ {m0, a, c}     a = apply, c = confirm
Meas     = (W,H,N,SP,MINW,MAXW)                  the projection P
Dec      = (winner:Cand ∪ ⊥, options, content, signature, pinned:Bool)
Settle   = (rounds, generations, converged:Bool, reason, signature, history)
Reason   = CONVERGED | CYCLE | EXHAUSTED:round-budget | EXHAUSTED:deadline | INFEASIBLE | UNPINNED | GUARDHELD | ERROR
```

`read : ρ → Meas` is a pure read of the surface after whatever writes precede it. `apply : Cand → ρ → ρ` mutates
geometry only (§I7 of `FORMAL_PANEL_PROTOCOL.md`).

## 2 THE OPERATOR

```
BUILD(ρ) =
  let (m0, d0) = step(MEASURE, ρ)
  if winner(d0) = ⊥ then settle(<>, m0, d0, INFEASIBLE)
  else DRIVE(ρ, winner(d0), m0, d0, rounds=0, seen={}, gens=1)

DRIVE(ρ, a, m, d, rounds, seen, gens) =
  let (m', d') = step(APPLY(a), apply(a, ρ))           -- one message, and the write precedes the read
  let rounds'  = rounds + 1
  if P(m') = P(m) ∧ winner(d') = a     then settle(hist, m', d', CONVERGED)
  if sig(m',d') ∈ seen                 then settle(hist, m', d', CYCLE)
  if rounds' ≥ 5                       then settle(hist, m', d', EXHAUSTED:round-budget)
  if elapsed > 600                     then settle(hist, m', d', EXHAUSTED:deadline)
  if pinned ∧ infeasible(winner(d'))   then settle(hist, m', d', UNPINNED)
  if winner(d') ≠ a                    then DRIVE(ρ, winner(d'), m', d', rounds', seen ∪ {sig}, gens)
  else let (m'', d'') = step(MEASURE, ρ)               -- confirm without writing
       DRIVE(ρ, a, m'', d'', rounds', seen ∪ {sig}, gens)
```

`step(APPLY(a), ρ_a)` is defined as **measure-after-write**: the reply's measurement is `read(apply(a, ρ))`, never
`read(ρ)`. This single line is the whole of R-build-3.

**T1 (no fiction).** In `DRIVE`, no comparison of two measurements ever involves a measurement taken before the
layout under test. *Argument.* The only comparisons are `P(m')` vs `P(m)`, where `m` is the measurement carried by
the step that produced the applied layout `a` (`m0` from `MEASURE` before the first apply, or a later `m` that was
also produced by an `APPLY`), and `m'` is produced by `APPLY(a)`. Because `step(APPLY(a),·)` reads after the write,
`m'` describes the surface with `a` applied. `m0` is never compared with anything: it appears only as the antecedent
of the first `DRIVE` call's pair, and that pair's consequent is produced after applying. ∎

## 3 INVARIANTS

| # | statement |
|---|---|
| R1 | a round is exactly one message: `APPLY` in the changed case, `MEASURE` in the confirm case |
| R2 | `steps ≤ 1 + 5` per generation: one initial `MEASURE`, at most five `DRIVE` messages |
| R3 | a build returns `SETTLE` with a non-null `reason` on every path, including the error path |
| R4 | `CONVERGED` implies the last two compared measurements are equal and were produced by the same applied layout |
| R5 | `EXHAUSTED` leaves the last applied layout in place and reports it; it does not roll back |
| R6 | the compiler's only effects are `resolveProperty`, `send`, `await`, `writeEnvField`, `bumpRevision` — build-time convergence adds `await settleNow()` and nothing else |
| R7 | `apply` writes geometry only; parentage and sibling order are unchanged (§I7 of the base model) |
| R8 | at most one writer of geometry exists per surface: `PANELAPPLY` for decided layouts, `CONTAINERDISTRIBUTE` only behind `PANEBUILD.DISTRIBUTE` |

## 4 THEOREMS

**T2 (termination).** `BUILD` terminates for every `ρ` trajectory. *Argument.* `DRIVE` recurses at most five times
per generation (`rounds'` strictly increases and the clause `rounds' ≥ 5` returns), and the deadline clause returns
on the first message that crosses 600 ms. There is no other recursion. ∎

**T3 (build-settles-or-reports).** `BUILD` returns a `Settle` whose `reason` names one of eight values, and the
caller can distinguish "settled" (`CONVERGED`, `UNPINNED`) from "not settled" (`EXHAUSTED:*`, `CYCLE`,
`INFEASIBLE`, `GUARDHELD`, `ERROR`) without inspecting history. *Argument.* Every terminal clause of `DRIVE` and the
`INFEASIBLE` branch of `BUILD` constructs a `Settle` with an explicit reason; there is no fall-through path. ∎

**T4 (containment preserved).** `BUILD` is a composition of `MEASURE`/`APPLY` messages under the object's own verb;
the block compiler invokes one verb and awaits one promise. Therefore `reads(Comp) ∩ {read, measure}` remains empty.
*Argument.* By R6: the compiler's effect set is unchanged; the loop lives in the object, which is not a compiler. ∎

**T5 (staleness is visible).** After `BUILD(PANE)`, `pane.settle.signature` describes the panel width in force at
settle time; if the panel later re-applies a layout, the pane's recorded signature differs from its current
projection, and `reflect()` can detect the difference with one comparison. *Argument.* `signature = P(measure)` and
`P` contains `W`; a panel re-apply changes children widths, hence `W` for the pane. ∎

## 5 WHAT THE MODEL DOES NOT COVER

The cost of `read` after a write: in a browser, reading `clientWidth` after mutating styles forces a synchronous
layout pass. The model counts messages, not reflows, and a five-round build therefore costs up to five forced
layout passes. That is a real cost the algebra cannot see, recorded here so the proof does not imply a performance
property it never established.

Also uncovered: `mailboxwaittimeout`, the per-message wait. If it is shorter than the build envelope, a slow
convergence fails as a message timeout rather than an `EXHAUSTED`. The specification must state the ordering
requirement — `mailboxwaittimeout > 600 ms` — as an assumption, and the proof records it as H2.
