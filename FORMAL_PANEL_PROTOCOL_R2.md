# FORMAL R2 — panel protocol, revised for the amendment set

Status: formalization, cycle iteration 2. Amends `FORMAL_PANEL_PROTOCOL.md` for A2, A4, A5, A6, A9, A10, A11, A14.
Sections not named here stand unchanged.

---

## 4′ CLASSIFICATION (replaces §4)

```
area(p) = p.intrinsicW * p.intrinsicH   (or p.minWidth * p.intrinsicH when intrinsicW = 0)
kindOf   as before
kind     = k  iff  2 * Σ area(p : kindOf(p)=k) >= Σ area(p)          INTEGER test (A9)
         = mixed otherwise
SP       = (styliser spacing) when defined, else 16 with context.spacingfallback := true   (A8)
```

**Confirmation** (replaces the expiry rule, A4). With `mem = (class, count)`:

```
wc0 = wcOf(W) unless |W − boundary| < SP and mem.class defined, in which case mem.class
step(mem, wc0) = (mem.class, 0)                     if wc0 = mem.class
               = (mem.class, mem.count + 1)         if wc0 ≠ mem.class and mem.count + 1 < 2
               = (wc0, 0)                           otherwise
```

**I2′ (totality).** `step` is total on `Cls × Nat`; it never returns an undefined class, and `mem.count ∈ {0,1}`.

## 5′ MESSAGING (replaces the `PANELEDIT` row and §9's slot paragraph, A6)

```
PANELEDIT { ACTION:'INSERT', ID, ENTRY, REPLACE?: true }
        → { …, CHANGED[ids], DESTROYED[ids] }        one message performs remove-then-insert inside the handler
```

**I1′.** The one-message law holds for `INSERT` including the `REPLACE` case: the handler performs both DOM
operations within a single dispatch. `DESTROYED` names the replaced resident.

## 6′ CONVERGENCE (replaces §6)

```
P(M) = (W, H, N, SP, MINW, MAXW)                                  the projection (A2)
CONV(s0) with budget 4 rounds per generation, generations ≤ 2, and a DEADLINE = max(4 rounds, 600 ms)
  stop CONVERGED   if P(M_r) = P(M_{r−1}) and name_r = name_{r−1}
  stop CYCLE       if key ∈ seen
  stop EXHAUSTED   ('round-budget')  if rounds = 4
  stop EXHAUSTED   ('deadline')      if elapsed > DEADLINE
  stop INFEASIBLE  if survivors(V) = ∅
  guard GUARDHELD  as before, with the generation restart
  post-condition UNPINNED (A10): if the applied layout was pinned and later fails a hard filter,
                   layout.pinned := false, layout.reason := 'pinned "<name>" infeasible at <col>px',
                   REASON := 'UNPINNED'
```

**Reservation** (A3): `reserve := (maxw > W₀)` decided once at build; `W` in every subsequent measurement is
`clientWidth − (reserve ? gutter : 0)`.

**T2′ (termination under two resources).** Every iteration consumes either a round, or a generation, or wall
time. At most `2 × 4 = 8` rounds and at most `DEADLINE` ms can elapse, and the deadline clause returns on the
iteration that crosses it. Hence `CONV` terminates. ∎

**T3′ (determinism).** As T3, with the projection substituted: the state sequence depends on `P(M)` and the
applied layout, not on scroll. Two runs with the same `P` trajectory and the same quiescence produce the same
`(layout, settle)`.

## 7′ INVARIANTS (additions and replacements)

| # | statement |
|---|---|
| I2′ | classification total; `step` total; `SP` never undefined (§4′) |
| I15 | `objectname` is bound at most once per pipeline; a second binding is refused at compile time, symmetrically with `startname` (A11) |
| I16 | `settle.history` has length ≤ 8, drop-oldest (A14) |
| I17 | `insert` preserves the moved node's identity, subtree, ids and timers (A16) |
| I4′ | after a verb resolves, `object.layout` equals the applied layout, or the settle record names the reason (`GUARDHELD`, `UNPINNED`, `EXHAUSTED('deadline')`, `EXHAUSTED('round-budget')`) |
| I18 | the projection is the only measurement used in a stop test; scroll and parent bottom are context only (A2) |

## 8′ COMPILER BOUNDARY

I14 unchanged, and now with a companion clause: a compiler may construct the object and bind `objectname`; it may
not bind the same `objectname` twice, which is decidable by reading the block's declared outputs (I15).

## 9′ WHAT REMAINS UNFORMALIZED

The two modal lifecycles (A13) are a documentary table, not a formal object; `describe()`'s snapshot loss (A15
E21) is a property of another subsystem; and the aesthetic question of whether `h2`'s constants produce good
layouts stays outside the model, as §9 of the original said.
