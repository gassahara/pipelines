# FORMAL — P3 (the fit policy: score, grow, contract, guard)

Scope: proposal P3 of `ANALYSIS_RELAYOUT_FRAMEWORK.md` with both iteration-2 corrections (`.stretch`
share on a shared row; rollback by style-attribute snapshot).

## 1 — Term inventory

| analysis term | symbol | sort |
|---|---|---|
| container | `k, k'` | C (finite: the census) |
| rect width / height | `w(k), h(k)` | Nat |
| intrinsic minimum | `mw(k), mh(k)` | Nat |
| parent content box | `pw(k), ph(k)` | Nat |
| headroom | `hx(k) = pw(k) − w(k)`, `hy(k) = ph(k) − h(k)` | Nat |
| fill | `fill(k)` | Nat (basis points) |
| growable / spannable / fixed | `g(k), s(k), f(k)` | Bool |
| sole on row / shares row | `sole(k), shares(k)` | Bool |
| holds focus / holds control | `hf(k), hc(k)` | Bool |
| columns of a parent | `cols(k)` | Cols = {1,2,3,4} |
| viewport area | `VA` | Nat |
| used area | `UA` | Nat |
| utilisation | `U = UA / VA` | Ratio, compared in basis points |
| dead space | `DS = VA − UA` | Nat |
| transformation | `τ ∈ T` | T = {stretch, extend, reorganise, shrink, reflow, unwrap} |
| gain | `gain(τ)` | Nat |
| min gain | `m` | Nat (default 2% of VA) |
| framed (written by a previous pass) | `fr(k, p)` | Bool |
| marked wrapper | `mk(k)` | Bool |

## 2 — Grammar

```bnf
<pass> ::= pass <measure> <propose> <apply> <guard> <report>
<measure> ::= measure <rows> <totals>
<rows> ::= <empty> | <row> <rows>
<row> ::= row <ident> <nat> <nat> <nat> <nat> <nat> <nat> <bool> <bool> <bool>
<totals> ::= totals <nat> <nat> <nat> <nat> <nat> <nat>
<propose> ::= propose <proposals>
<proposals> ::= <empty> | <proposal> <proposals>
<proposal> ::= proposal <kind> <ident> <nat> <nat>
<apply> ::= apply <steps>
<steps> ::= <empty> | <step> <steps>
<step> ::= step <kind> <ident> <bool> <state>
<state> ::= snap <ident> <ident>
<guard> ::= guard <stagelist>
<stagelist> ::= <empty> | <stageref> <stagelist>
<stageref> ::= stage <ident> <nat> <bool>
<kind> ::= <stretch> | <extend> | <reorganise> | <shrink> | <reflow> | <unwrap>
<stretch> ::= "stretch"
<extend> ::= "extend"
<reorganise> ::= "reorganise"
<shrink> ::= "shrink"
<reflow> ::= "reflow"
<unwrap> ::= "unwrap"
<report> ::= report <nat> <bool> <nat>
<ident> ::= <letter> <identtail>
<identtail> ::= <empty> | <letter> <identtail> | <digit> <identtail>
<letter> ::= "a" | "b"
<digit> ::= "0" | "1"
<nat> ::= "0" | <nat> "1"
<bool> ::= "true" | "false"
<empty> ::= ""
```

## 3 — BNF validation

Cyclic productions are intended and justified: `<nat>` is the unary counter, `<identtail>` closes the
identifier alphabet, and `<rows>`, `<proposals>`, `<steps>`, `<stagelist>` are Kleene closures of
their element productions. No production is left-recursive.

`bnf_check.py` result in `PROOF_RELAYOUT_FRAMEWORK.md` §2. Derivation of one kept step:

```
<pass> ⇒ pass <measure> <propose> <apply> <guard> <report>
       ⇒ … apply step stretch arribapane true snap arriba "width:480px" <steps> …
```

## 4 — Declared decidable FOL fragment

Sorts: C finite (the census), Cols finite {1,2,3,4} (**declared bound**, see below), Nat (linear
only), Bool, Kind finite, Ident finite.

Predicates: `g, s, f, sole, shares, hf, hc, fr, mk` (all monadic, each decided by one measurement of
the element at the moment of the pass), and `≤` on Nat.

Function symbols: `w, h, mw, mh, pw, ph, fill` (measurement, total), `hx, hy` defined as differences
(`hx = pw − w` is only used under the hypothesis `pw ≥ w`, so the difference is total on the
quantified domain), `UA, VA` (totals), and the arithmetic operations `+`, `−`, `min`, `max`,
multiplication **by a literal only**.

Decidability condition, stated as the reason this fragment is decidable and not general FOL:
 1. every quantifier ranges over C, Cols, Kind or Ident, all finite;
 2. Nat occurs only linearly;
 3. the one product that would be nonlinear — `cols × mw` in the reflow rule — is linearised by the
    declared finite domain `Cols = {1,2,3,4}`, which turns the test into four ground comparisons
    rather than a product of two variables. Without that bound the obligation would be nonlinear
    integer arithmetic and **the fragment would not be decidable**; the bound is therefore part of
    the specification, exposed as `OPTIONS.maxcolumns` (default 4), not an implementation detail.

## 5 — Precedents, rules, postcedents, invariants

Precedents (all read from the same single measurement, so a rule cannot contradict another rule's
antecedent within one pass):
 - A1 stretch(k): `g(k) ∧ ¬f(k) ∧ hx(k) > 0 ∧ w(k) ≥ mw(k)`
 - A2 stretch-shared(k): `shares(k) ∧ hx(k) > 0` ⟹ the transformation is `flexGrow = 1/n` of the
   remaining headroom, never a fixed width (iteration-2 correction).
 - A3 extend(k): `hy(k) > 0 ∧ sole(k) ∧ h(k) ≥ mh(k) ∧ ¬scrolls(k)`
 - A4 reorganise(k, p): `p ∈ parents(k) ∪ movable ∧ sameparent(k, p) ∧ ¬hf(k) ∧ ¬hc(k)`
 - A5 shrink(k): `fr(k, p) ∧ w(k) > max(mw(k), pw(k))`
 - A6 reflow(k): `fr(k, cols) ∧ cols × mw(children) > pw(k) ∧ cols > 1`
 - A7 unwrap(k): `mk(k) ∧ fits(inner(k))`

Transformation rules (each writes one style attribute per element, applied one at a time)
 - R3.1 `A1 ⟹ w'(k) = min(pw(k), mw(k) + hx(k))` and `w'(k) ≤ pw(k)`.
 - R3.2 `A2 ⟹ Σ_{s ∈ row(k)} w'(s) ≤ pw(k)` (share, not fixed width).
 - R3.3 `A3 ⟹ h'(k) = min(ph(k), mh(k) + slack)`.
 - R3.4 `A4 ⟹ order'(k) ∈ order(k)` — the relative order of same-parent siblings is preserved.
 - R3.5 `A5 ⟹ w'(k) = max(mw(k), pw(k))` and `w'(k) ≤ w(k)` (shrink only shrinks).
 - R3.6 `A6 ⟹ cols' < cols` and `cols' × mw ≤ pw(k)`.
 - R3.7 `A7 ⟹ inner(k)`'s parent becomes the wrapper's parent and `mk(k)` is consumed.
 - R3.8 reject: `gain(τ) < m ∨ newviolation(τ) ⟹ style(k) := SNAPSHOT(k)` by `setAttribute`.

Postcedent P3.post: `U' ≥ U + m` for every kept transformation, and `U' ≥ U` for the pass as a whole.

Invariants
 - I3.1 Bounds: after any kept transformation, `mw(k) ≤ w'(k) ≤ pw(k)` and `mh(k) ≤ h'(k) ≤ ph(k)`.
 - I3.2 No manufacture: a kept transformation never increases the guard's violation count.
 - I3.3 No stale fit: every property written by a previous pass on a surviving element is either
   refreshed or withdrawn in this pass; `fr` entries whose element is gone are dropped.
 - I3.4 Idempotence: `U'' = U'` and no transformation has `gain ≥ m` on the immediately following
   pass over an unchanged document.
 - I3.5 Termination: proposals are finite (`|C| × 6`), each pass applies at most `|C| × 6`
   transformations, each kept one raises `U` by at least `m > 0`, and `U ≤ VA`, so the pass
   terminates in at most `VA / m` steps; the guard's own loops are bounded by
   `LCCORRECTIONMAXITER = 32` per stage (`renderactorcorrections.js:1`).
 - I3.6 Rollback exactness: for a rejected transformation, `style(k)` after equals the recorded
   snapshot string exactly; per-property restoration is insufficient and is excluded by the rule.
 - I3.7 Fixed safety: `f(k) ⟹ w'(k) = w(k)` — an app-authored inline size is never shrunk.
 - I3.8 Focus and control safety: `A4` requires `¬hf(k) ∧ ¬hc(k)`.

## 6 — Decidability conditions (summary)

D1. C is the census: finite by measurement.
D2. Cols is bounded to {1,2,3,4} so reflow's product is a finite disjunction.
D3. All Nat arithmetic is linear; the only multiplication is by a literal (or eliminated by D2).
D4. Predicates are monadic and decided by one measurement, so no predicate depends on a value the
    pass changes within the same rule application.
D5. Termination is proved by a strictly increasing bounded measure (`U`), not by an assumption about
    convergence of the underlying correctors.

Verdict on completeness: every P3 term has a symbol and a production; the two iteration-2 corrections
are represented as A2/R3.2 and R3.8 respectively.
