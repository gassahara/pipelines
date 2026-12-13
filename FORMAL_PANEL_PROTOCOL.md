# FORMAL — PANEL PROTOCOL: model, functions, invariants

Status: formalization. Every definition here is derived from `ANALYSIS_PANEL_SPEC.md` and nothing else. ASCII
notation, deliberately plain. No code, no execution.

---

## 1 DOMAINS

```
Id        = String \ {""}
Act       = {INSERT, REMOVE, REMOVETAG, OPTIONS, LAYOUT}
Cand      = {stack, split, grid2, grid3, sidebar}          ORDER = <stack, split, grid2, grid3, sidebar>
Cls       = {narrow, medium, wide} × {short, medium, tall} × {abovefold, belowfold}
            × {empty, few, many}
Kind      = {prose, form, drawing, tabular, mixed}
Phase     = {idle, building, settling, live, stopped, gone}
Measure   = (W,H, PB, VW,VH, SX,SY, N, G, SP, INT, CEN, MINW, MAXW)      all integers; SP = spacing unit
Content   = (kind, dom, minw, maxw, count, scroll, text, buttons, images)
                                        shares: Kind -> [0,1]  with  sum_shares <= 1
Geom      = (cols, colw, narrow?)       cols ∈ 1..3, colw ∈ Nat, narrow ∈ Nat ∪ {⊥}
Verdict   = {feasible, discarded(reason)}
Latch     = Cand -> Verdict
Bool      = {true,false}
```

## 2 THE ABSTRACT SURFACE

The DOM is modelled as one total function:

```
ρ : Id -> { box: Nat × Nat, children: seq Id, attrs: AttrMap }
```

An applied layout `a` yields `ρ_a`, with the constraint (§I7):

```
∀ id. parent_a(id) = parent(id) ∧ order_a(children(parent(id))) = order(children(parent(id)))
```

i.e. a layout may change `box` and `attrs`, never parentage or sibling order. Measurement is a pure read of ρ:

```
read : ρ -> Measure
```

and the circularity that motivates the loop is exactly `read(ρ_a) ≠ read(ρ)` when `a ≠ current`.

## 3 MESSAGES AND THE ONE-MESSAGE LAW

```
send : (Act, Id, Payload) -> Promise Reply
Reply = { OK, ACTION, ID, PHASE, GENERATION, ROUNDS, CONVERGED, REASON, SIGNATURE,
          LAYOUT, OPTIONS, CONTENT, CONTEXT, CHANGED, DESTROYED, GUARDHELD }
```

**I1 (one message per verb).** For each verb `v` of the object and each call, the number of `send` invocations
attributable to that call is exactly one, except `settle`, which is exactly one per round with rounds ≤ 4 per
generation and generations ≤ 2. Measured by counting `send` calls, not by inspecting state.

## 4 CLASSIFICATION

```
area(p)      = p.intrinsicW * p.intrinsicH            (or p.minWidth * p.intrinsicH when intrinsicW = 0)
kindOf(p)    = form     if p.buttons >= 1
             = drawing  if p.images >= 1 and p.text < 40
             = tabular  if p.text > 200
             = prose    otherwise
content(M)   = let shares(k) = Σ area(p) over p with kindOf(p)=k  /  Σ area(p)
               kind = k  if shares(k) >= 0.5  else mixed
               dom  = max_p area(p) / Σ area(p)
               minw = max_p p.minWidth ; maxw = max_p p.intrinsicW
               count = |panes| ; scroll = Σ p.scroll; text/buttons/images summed
```

**Hysteresis:**

```
classify(M, prev) =
  let wc = narrow  if W < 520
         = medium  if 520 <= W < 880
         = wide    otherwise
      if prev ≠ ⊥ and |W - boundary(wc)| < SP then wc := prev.wc
      (height identical at 480 / 800; position and siblings have no band)
```

**I2 (classification is total and single-valued):** for every `M` and `prev`, `classify` and `content` return
exactly one value; no branch is undefined, and no branch reads anything outside `M ∪ {prev}`.

## 5 GEOMETRY, HARD FILTERS, SCORES

```
geom(stack,  W,G) = (1, W,      ⊥)
geom(split,  W,G) = (2, f((W-G)/2),   ⊥)
geom(grid2,  W,G) = (2, f((W-G)/2),   ⊥)
geom(grid3,  W,G) = (3, f((W-2G)/3),  ⊥)
geom(sidebar,W,G) = let narrow = min(f(0.35 W), max{ p.minWidth : p ≠ dominant })
                        wide   = W - narrow - G
                    (2, wide, narrow)
```

**Hard filter** `hard : Cand × Geom × Content × Latch -> Verdict`:

```
hard(a,g,K,l) = l(a)                                    if l(a) defined      (latch dominates)
              = discarded("column<narrow-minimum")      if col(a) < K.minw and a ≠ sidebar
              = discarded("narrow<side-minimum")        if a = sidebar and narrow < maxSideMin(K)
              = discarded("sidebar<two-panes")          if a = sidebar and K.count < 2
              = feasible                                otherwise
```

**Scores** `pre : Cand × Cls × Content -> Int` and `post : Cand × Geom × Content × Nat -> Int` are the tables of
`ANALYSIS_PANEL_SPEC.md` §6, each a finite sum of integer terms; `score = pre + post`.

**Ranking:**

```
rank(M, C, K, l) = sort_{key} [ (a, score(a)) | hard(a) = feasible ]
key(a) = ( -score(a), cols(a), index_ORDER(a) )                     lexicographic
winner = head(rank)                                                 or ⊥ when empty
```

**T1 (totality and determinism).** `rank` is a total function on its domain and returns the same ordering for the
same arguments. *Argument.* `score` is an integer sum over a finite term list, so it is total; `key` is a
lexicographic tuple over integers, so the induced order is total (no two distinct candidates share all three
components, since `index_ORDER` is injective); a total order on a finite set has a unique head. No component of
`key` depends on iteration order, time or randomness, so equal arguments give equal results. ∎

## 6 THE CONVERGENCE OPERATOR

```
CONV(s0, budget) = iterate
  s = (M, latch, applied, rounds, generation, seen, history, prevcls)
  V  = hard(·, geom(M.W), content(M), latch)                     verdicts for this round
  R  = rank(M, classify(M, prevcls), content(M), V)
  key= (cls(M), survivors(V), name(winner(R)))
  stop if (M = prevM ∧ name(winner) = name(applied)) → CONVERGED
  stop if key ∈ seen                                 → CYCLE
  stop if rounds = budget                            → EXHAUSTED
  stop if survivors(V) = ∅                           → INFEASIBLE
  stop if col(winner) < content(M).minw ∧ latch(winner)=feasible
       → GUARDHELD ; generation < 2 → restart with generation+1, latch := {}, seen := []
       → generation = 2 → EXHAUSTED("generation-budget")
  otherwise apply winner, M' := read(ρ_applied), rounds += 1
```

with `budget = 4` per generation, `generations <= 2`.

**T2 (termination).** `CONV` terminates for every state and every ρ. *Argument.* Every iteration either stops
explicitly or increments `rounds`; the guard restart resets `rounds` but increments `generation`, and
`generation ≤ 2`. Therefore the total number of iterations is bounded by `2 · budget = 8`, independently of any
monotonicity of `read`. Termination is by construction, not by a decreasing measure over layout quality. ∎

**T3 (determinism of the loop).** For a fixed `ρ` trajectory — that is, `read(ρ_a)` a function of `a` only — `CONV`
returns the same `(layout, settle record)` on every run. *Argument.* Each round is a composition of total
deterministic functions (T1, I2) plus `read`, which is a function of `a`; the stop tests are predicates on the
round's own values; `seen` is append-only. By induction on rounds, the state sequence is unique. ∎

**T4 (no silent infeasible application).** If an applied layout violates the dominant minimum, then the round's
reply carries `GUARDHELD = true`. *Argument.* The only way to apply below `minw` is via the latch (hard() returns
`l(a)` first), and that branch is reachable only through the guard clause, which sets `GUARDHELD` and does not
fall through to a plain apply. ∎

## 7 INVARIANTS

| # | statement |
|---|---|
| I1 | one message per verb; `settle` one per round; rounds and generations bounded (§3, T2) |
| I2 | classification total, single-valued, reads only `M ∪ {prev}` (§4) |
| I3 | `revision` strictly increases on each accepted change; the object's identity is stable for its lifetime |
| I4 | after a verb resolves, `object.layout` equals the surface's applied layout, or `settle.reason` records why it does not (`GUARDHELD`, `UNPINNED`, `EXHAUSTED`) |
| I5 | within one generation, `latch` is constant: no candidate is re-admitted or discarded by a later round |
| I6 | an applied layout either satisfies the hard filters or the round reports `GUARDHELD` (§T4) |
| I7 | no action changes parentage or sibling order (§2) — layout may change `box` and `attrs` only |
| I8 | `1 ≤ span ≤ columns` for every resident pane, after clamping |
| I9 | a removal either leaves every live surface intact, or has `force = true` and reports what it destroyed in `DESTROYED` |
| I10 | status lines are live regions with `role`, `aria-live`, `aria-atomic`; the moving subtree is `aria-hidden`; a `modalpanel` moves focus in on open and restores it on close |
| I11 | `describe()` returns a value containing no function and no DOM node |
| I12 | `phase` follows `idle → building → settling → live → stopped → gone`, with `live → settling` permitted when a change re-opens convergence |
| I13 | absent capabilities are absent: a verb listed as `—` for a kind is not a property of that object's interface |

## 8 THE COMPILER BOUNDARY, FORMALLY

Let `Comp` be the set of block-compiler functions and `Handler` the render-actor handler functions. Define
`reads(f)` = the set of abstract operations `f` may perform.

```
Admits(Comp) ⊆ { resolveProperty, sendMessage, writeEnvField, bumpRevision, constructObject }
Admits(Handler) ⊇ Admits(Comp) ∪ { read, applyLayout, createNode, removeNode, measure }
```

**I14 (compiler containment).** `∀ f ∈ Comp. reads(f) ∩ {read, measure, applyLayout, createNode, removeNode} = ∅`.
This is decidable on the file text: the tokens `document.`, `clientWidth`, `clientHeight`, `getBoundingClientRect`,
`scrollHeight`, `appendChild`, `removeChild` do not occur in a compiler file. The formal content is that no
compiler function is in the dependency cone of `read`.

## 9 WHAT THE MODEL DOES NOT COVER

Explicitly out of scope, and therefore owed by the later modes rather than assumed here: the handler's internal
measurement code; the styliser's spacing computation; the bootloader's load order; and the empirical question of
whether `h2`'s constants produce layouts a person finds good — the model guarantees determinism, feasibility and
termination, not taste.
