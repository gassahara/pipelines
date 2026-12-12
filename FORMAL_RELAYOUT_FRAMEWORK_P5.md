# FORMAL — P5 (safety: no re-entry, bounded work, serialisable evidence)

Scope: proposal P5 of `ANALYSIS_RELAYOUT_FRAMEWORK.md`, amended in iteration 2 so the overflow
wrapper is marked at insertion (`data-relayout="wrapper"`), which is what P3's `unwrap` rule reads.

## 1 — Term inventory

| analysis term | symbol | sort |
|---|---|---|
| pass state | `st = ⟨PASS, SCHEDULED, INPASS⟩` | State |
| pass counter | `PASS` | Nat |
| scheduled token | `SCHEDULED` | Token ∪ {⊥} |
| re-entry latch | `INPASS` | Bool |
| frame boundary | `frame(k)` | Bool |
| report | `r` | Report (P1) |
| element reference | `ref` | Element (never in `r`) |
| wrapper marker | `marked(k)` | Bool |
| structural correction | `wrap(k, e)` | Bool |

## 2 — Grammar

```bnf
<spec> ::= <state> <transition>
<state> ::= state <counter> <sched> <latch>
<counter> ::= passno <nat>
<sched> ::= scheduled <token> | idle
<latch> ::= inp <bool>
<transition> ::= <schedule> | <fire> | <refuse> | <complete>
<schedule> ::= schedule <token> <state>
<fire> ::= fire <token> <state>
<refuse> ::= refuse <reason>
<complete> ::= complete <state> <report>
<reason> ::= <reentry> | <noframe>
<reentry> ::= "reentry"
<noframe> ::= "noframe"
<report> ::= report <nat> <bool>
<token> ::= token <nat>
<nat> ::= "0" | <nat> "1"
<bool> ::= "true" | "false"
```

## 3 — BNF validation

Cyclic production is intended and justified: `<nat>` is the unary counter. No production is
left-recursive.

`bnf_check.py` result in `PROOF_RELAYOUT_FRAMEWORK.md` §2. Derivation of one cycle:

```
<transition> ⇒ <schedule> ⇒ schedule token 1 state passno 0 scheduled token 1 inp false
<transition> ⇒ <fire>     ⇒ fire token 1 state passno 1 idle inp true
<transition> ⇒ <complete> ⇒ complete state passno 1 idle inp false report 1 true
<transition> ⇒ <refuse>   ⇒ refuse "reentry"
```

## 4 — Declared decidable FOL fragment

The state space is finite and small: `PASS ∈ Nat` (compared only by `+1` and `≤`), `SCHEDULED ∈
Token ∪ {⊥}` with tokens drawn from a monotonically increasing counter, `INPASS ∈ Bool`. The
specification is stative — "for any state, if a schedule arrives with a token equal to the live one,
exactly one fire occurs" — so no temporal operator is needed and none is declared. Reachability over
this transition system is decided by bounded enumeration of the three-state product with a bounded
counter (33 steps: one pass at most per frame, `LCCORRECTIONMAXITER` bounded loops).

## 5 — Precedents, rules, postcedents, invariants

Precedents
 - A1 `RELAYOUTSCHEDULE` called while `SCHEDULED = ⊥`.
 - A2 `RELAYOUTPASS` called while `INPASS = false`.
 - A3 `unwrap(k)` called while `marked(k)`.

Rules
 - R5.1 `A1 ⟹ SCHEDULED := token, PASS unchanged`; a second call in the same frame returns the live
       token and changes nothing.
 - R5.2 `frame(token) ∧ SCHEDULED = token ⟹ SCHEDULED := ⊥ ∧ INPASS := true` (fire), then
       `INPASS := false` on completion.
 - R5.3 `INPASS = true ⟹ refuse("reentry")` and the DOM is not touched.
 - R5.4 `report` is built by mapping violations to `⟨kind, tag#id, detail⟩`; `ref` never enters `r`.
 - R5.5 `wrap(k, e) ⟹ marked(k)`; `unwrap(k) ⟹ marked(k)`.

Postcedent P5.post: after a fire completes, `INPASS = false ∧ SCHEDULED = ⊥ ∧ PASS` incremented once.

Invariants
 - I5.1 No nesting: `∀ s · INPASS(s) ⟹ ¬∃ pass inside pass`.
 - I5.2 At most one fire per token: `∀ k · fires(k) ≤ 1`.
 - I5.3 Monotone counter: `PASS` strictly increases per fire and never resets within a load.
 - I5.4 Serialisable: no element-sort term occurs in `r` (decided syntactically, P1 I1.1).
 - I5.5 Marker discipline: a wrapper the pass did not create has `marked = false` and is never
       removed by `unwrap`; `renderactorcorrections.js:157-160` inserts an unmarked `div`, so the
       marker is a new obligation, not an inherited one.
 - I5.6 Bounded work: `LCCORRECTIONMAXITER = 32` per guard stage (`renderactorcorrections.js:1`) and
       `OPTIONS.passes ≤ 2` by default, so one fire is bounded independent of the document.

## 6 — Decidability conditions

D1. Finite state (three components, bounded counter) → reachability decidable by enumeration.
D2. `serialisable` is structural, not semantic.
D3. Bounded work makes "the pass terminates" a bound on iterations rather than a liveness claim; no
   liveness property is declared, because none is needed for the guarantees above.

Verdict on completeness: every P5 term has a symbol and a production. The re-entry latch, the
coalescing token, the monotone counter, the descriptor report and the wrapper marker are each
represented by a rule and an invariant.
