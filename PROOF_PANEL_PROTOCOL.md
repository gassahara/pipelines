# PROOF — PANEL PROTOCOL: obligations and discharges

Status: proof generation. Each obligation is stated against `FORMAL_PANEL_PROTOCOL.md` only. Sketches are
complete enough to be attacked; where a proof has a gap it is marked **OPEN**, not rounded up. No code.

---

## A. CORE THEOREMS

**O1 — Determinism of ranking (discharges T1).**
*Statement.* For fixed `(M, C, K, l)`, `rank` returns one ordering, and `winner` is unique if the feasible set is
non-empty.
*Sketch.* `score` is a finite integer sum (§5) — total, no side effects. `key = (−score, cols, index_ORDER)`:
`index_ORDER` is injective on `Cand`, so two distinct candidates differ in the third component at worst; hence
`key` is injective and the lexicographic order is total on a finite set. Total order ⇒ unique minimum of `key` ⇒
unique head. Nothing in `key` reads clock, randomness or iteration order.
*Status.* **PROVED** modulo the tables being finite, which they are by inspection (5 candidates, ≤ 5 terms each).

**O2 — Termination (discharges T2).**
*Statement.* `CONV` terminates on every input.
*Sketch.* The loop body either returns (five stop clauses) or increments `rounds`; the guard clause either
increments `generation` (bounded by 2) or returns. Therefore iterations ≤ `2 × 4 = 8`. No assumption on `read`.
*Status.* **PROVED.** Note this proves termination, not convergence: an oscillating environment yields
`EXHAUSTED`, which is a legal result.

**O3 — No silent infeasible application (discharges T4, I6).**
*Statement.* If the applied layout's column is below the content minimum, the reply carries `GUARDHELD = true`.
*Sketch.* `hard()` returns `l(a)` before evaluating geometry, so a below-minimum candidate can only reach apply
through the latch. The only latch-respecting path that reaches apply with `col < minw` is the guard clause, whose
body sets `GUARDHELD` and either restarts or returns; it never falls through to a silent apply.
*Status.* **PROVED.**

**O4 — Loop determinism given a fixed trajectory (discharges T3).**
*Statement.* If `read ∘ ρ_a` is a function of `a` alone, `CONV` is deterministic.
*Sketch.* By induction on rounds: the state is a tuple of total functions of the previous state (I2, T1), the
stop predicates read only the current round's values, and `seen` is append-only and order-preserving.
*Status.* **PROVED — conditionally.** The hypothesis is environmental, not structural: see O11.

## B. INVARIANTS

**O5 — I1 (one message per verb).**
*Sketch.* Each verb body is `send(action).then(write fields)`; the only loop is `CONV`, whose message count is
bounded by O2. `settle` is the sole caller of `CONV`.
*Status.* **PROVED by construction**, except for `insert` — see **O12**.

**O6 — I2 (classification total and closed).**
*Sketch.* Every branch of `kindOf`, `shares`, `classify` is guarded by an explicit comparison on integers from
`M`; the only external value is `prev`, admitted by the statement. Absence of a threshold match falls to the
`prose` / `wide` default.
*Status.* **PROVED**, except that `SP` may be `⊥` (the styliser can return `null`); a `⊥` spacing makes the
hysteresis band undefined. **OPEN — see O14.**

**O7 — I5 (latch constant within a generation).**
*Sketch.* `latch` is written only at generation start (`latch := {}`) and during the round's `hard()` pass over
candidates, in the order of `ORDER`; the guard restart replaces it wholesale. Within a generation no clause
re-admits a discarded candidate.
*Status.* **PROVED.**

**O8 — I7 (no parentage or order change).**
*Sketch.* The only DOM operations modelled are `applyLayout` (writes `box`/`attrs`), `INSERT` (adds a child at a
declared position), `REMOVE`/`REMOVETAG` (removes). `LAYOUT` appears in no clause that adds, moves or removes a
node. Therefore order is preserved by layout.
*Status.* **PROVED for `LAYOUT`; OPEN for `sidebar` — see O13.**

**O9 — I9 (removal guard).**
*Sketch.* `remove`/`removeByTag` compute the target set, test membership of live surfaces (phase `settling` or
`live`, or non-empty `parts.children`), and return the refusal when the intersection is non-empty and
`force ≠ true`. `force` is the only way past, and its path appends to `DESTROYED`.
*Status.* **PROVED** given the surface registry is consulted synchronously inside the handler, which the message
boundary guarantees.

**O10 — I11 (`describe()` is data).**
*Sketch.* `describe` composes the reflective fields and `settle.history`; every field is produced from replies.
No field is a function or a node; `parts` holds ids, not elements.
*Status.* **PROVED by construction.**

## C. GAPS THE PROOF FOUND

**O11 — the environmental hypothesis of O4 is not structural.** `read(ρ_a)` depends on font metrics, image
decode, and ancestor scrollbars — not on `a` alone. A webfont landing between round 1 and round 2 changes the
measurement without any layout change, which the model cannot see. *Consequence:* O4 must be restated with the
hypothesis "the environment is quiescent during a convergence", and the system must supply quiescence: the
convergence **reopens** on `load`/`resize` and a settle deadline reports `EXHAUSTED` if it does not quiesce.
*Status.* **OPEN — requires an ANALYSIS amendment** (an environment assumption plus the deadline).

**O12 — `insert` can need two messages.** Spec §9 says a pane's single-slot insert replaces the resident, which
is `remove` then `insert`. That contradicts I1/O5. *Repair shape:* `PANELEDIT INSERT` carries `REPLACE: true` and
the handler removes-and-adds inside one message, reporting the replaced id in `DESTROYED`. *Status.*
**OPEN — requires an ANALYSIS amendment** (one clause in §5 and §9).

**O13 — `sidebar` may require a visual reorder, which I7 forbids.** The sidebar places the dominant pane in the
wide column. If a non-dominant pane precedes the dominant one in DOM order, the narrow column would have to come
second — which is a reorder. Either `sidebar` is refused unless the dominant pane is first or last among its
siblings, or `sidebar` is dropped. *Status.* **OPEN — requires an ANALYSIS decision**; the constraint is a
sibling-position predicate, and it is checkable from `parts.children` order.

**O14 — `SP = ⊥` makes the hysteresis band undefined.** `CONTAINERCONTEXT` carries `SPACING: null` when the
styliser fails. A `⊥` band must degrade to a declared default (16) rather than an undefined comparison.
*Status.* **OPEN — requires an ANALYSIS amendment** (a default and its record).

**O15 — exact 0.5 shares are a knife-edge.** With integer areas, `shares(k) ≥ 0.5` must be decided as
`2 · area_k ≥ total` in integers; a float division makes the boundary depend on rounding. *Status.*
**OPEN — requires an ANALYSIS amendment** (integer comparison).

## D. COVERAGE OF THE ANALYSIS CLAIMS

| analysis row | discharged by | note |
|---|---|---|
| E-1 (member contract) | O10 + I12/I13 | absent-verb rule is a documentation obligation, not provable |
| E-2 (insert moves; timers survive) | O8 partially | movement of a whole subtree is not modelled; owed to the handler |
| E-3 (removal guard) | O9 | — |
| E-4 (`h2` reproduces the benchmarks) | arithmetic in ANALYSIS v2 §7-§9 | reproducible by reading; no harness exists in this mode |
| E-5 (sidebar competitive) | blocked by O13 | cannot be claimed until O13 is decided |
| E-6 (`UNPINNED`) | not yet stated formally | **owed**: a clause defining unpinning as a post-condition of `LAYOUT` |
| E-7 (example coverage) | documentary | audited in the REASONER phase |
| E-8 (compiler containment) | I14 | decidable on text; not exercised here |

## E. OBLIGATIONS CARRIED INTO THE NEXT ROUND

1. Amend ANALYSIS with O11 (environment assumption + settle deadline), O12 (`REPLACE`), O13 (sidebar sibling
   predicate or drop), O14 (`SP` default), O15 (integer threshold), and E-6 (`UNPINNED` post-condition).
2. Restate O4 with the quiescence hypothesis and note that it is not implied by O2.
3. Add an obligation that the settle deadline is reported as `EXHAUSTED('deadline')`, distinct from the round
   budget.
