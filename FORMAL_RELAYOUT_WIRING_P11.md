# FORMALIZATION — P11 (score the root the pass was given)

Proposal: P11 in `ANALYSIS_RELAYOUT_WIRING.md` §7 (amended by Q4). Scope:
`js/actors/renderactorrelayout.js` — `RELAYOUTAPPLYFIT` (`:336-366`) and its single call site in
`RELAYOUTPASS` (`:426`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| pass root | the element the pass was asked to optimise | `MEASURE-ROOT` |
| fit call | the invocation of the fit application | `APPLYFIT-CALL` |
| arity | the number of parameters the call passes | `ARITY` |
| before score | utilisation measured before the write | `BEFORE-SCORE` |
| after score | utilisation measured after the write | `AFTER-SCORE` |
| guard count | violations measured around the write | `GUARD-COUNT` |

## 2 — BNF

```bnf
<spec>    ::= <pass> <call> <score>
<pass>    ::= PASS <root> <opts>
<root>    ::= ROOT <address>
<address> ::= <word> | NOID
<opts>    ::= OPTS <trigger>
<trigger> ::= TRIGGER <word>
<call>    ::= CALL <fn> <arity>
<fn>      ::= APPLYFIT
<arity>   ::= ARITY <number>
<score>   ::= <before> <after> <guard>
<before>  ::= BEFORE <util>
<after>   ::= AFTER <util>
<util>    ::= UTIL <number>
<guard>   ::= GUARD <violations>
<violations> ::= VIOLATIONS <number>
<number>  ::= <digit> <number> | <digit>
<word>    ::= <letter> <wordrest>
<wordrest> ::= <letter> <wordrest> | ε
<letter>  ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>   ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`. All non-terminals are reachable from `<spec>` and productive; `<number>` and
`<wordrest>` are right-recursive repetitions with terminating alternatives, which is the only cycle in
the grammar.

## 3 — Declared decidable fragment of FOL

Sorts: `PASS` (finite), `ELEM` (finite), `NAT` (scores, finite because they are basis points ≤ 10000).
Predicates: `Root(p, x)` · `Body(x)` · `Called(f, p)` · `Scored(p, x)` · `Guarded(p, x)` ·
`Kept(f)` · `Gain(f, g)`
No function symbols.

## 4 — Precedents, rules, postcedents, invariants

Rules:
- **TR11.1** `Called(f, p)` → `Scored(p, Root(p))` (the score is taken on the pass's own root)
- **TR11.2** `Called(f, p)` → `Guarded(p, Root(p))`
- **TR11.3** `Kept(f) ↔ Gain(f) ≥ mingain ∧ Guarded(after) ≤ Guarded(before)`
- **TR11.4** `arity(APPLYFIT) = 4`

Postcedents:
- **PC11.1** `∀p, f . Called(f, p) → ∃x . Root(p, x) ∧ Scored(p, x)`
- **PC11.2** `∀p . ¬∃x . Body(x) ∧ Scored(p, x)` — the body is never the score's subject
- **PC11.3** `arity` is four at the single call site and in the definition
- **PC11.4** a `body` pass behaves as before (PC11.1 degenerates to `Root(p) = body`)

Invariants:
- **INV11.1** no caller can retarget the objective without passing a root (it is a parameter, not an
  option field)
- **INV11.2** the guard and the score always share one subject

## 5 — Derivations (LLM-EVALUATED)

**D11.1 — the divergence is removed.** Before the change `Scored(p, body)` held for every `p`,
including `p` with `Root(p) ≠ body`. A fit that improved `Root(p)` and perturbed `body` satisfied
`Gain < mingain` and was reverted, although `UTIL` on the pass's own subject rose; a fit that improved
`body` while damaging `Root(p)` was kept. With TR11.1 both readings are taken on one subject, so
`Kept` is a statement about the tree the pass was asked to change.
**D11.2 — INV11.2.** `Scored` and `Guarded` are both applied to `Root(p)` by TR11.1/TR11.2, so no
formula in the fragment can relate a score on one element to a guard on another.
**D11.3 — PC11.3.** The arity is asserted at both sites; a mismatch would be a materialisation defect,
which is why the criterion names the call site rather than the definition alone.

## 6 — Decidability conditions and the residue

Decidable: PC11.1-PC11.4 as finite case splits over `Root` and `Called`.
Not decided here: whether the caller's choice of root is the *right* one for the application. The
proposal makes the objective honest about its subject; it cannot make the subject well chosen, and the
artefact says so rather than treating the pass as self-validating.

Grammar validation: `PROOF_RELAYOUT_WIRING.md` §2.
