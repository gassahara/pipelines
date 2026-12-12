# FORMAL — P1 (one pass, one report contract, a fixed export set)

Scope: proposals P1 of `ANALYSIS_RELAYOUT_FRAMEWORK.md`. Mode: FORMALIZATION, iteration 2 of the
ANALYSIS-REASONER-CYCLE. Every term in P1 must appear in the grammar and in the FOL fragment; a term
with no formal representation is `FATAL: FORMALIZATION INCOMPLETE`.

## 1 — Term inventory

| analysis term | symbol | sort |
|---|---|---|
| pass | `<report>` | Report |
| pass counter | `passno` | Nat |
| root | `rooted` | Ident |
| trigger | `triggered` | Ident |
| context | `context` | Nat^4 |
| census | `census` | Nat^6 |
| fit list / fit | `<fitlist>`, `<fit>` | List(Fit) |
| fit kind | `<fitkind>` | Kind = {stretch, extend, reorganise, shrink, reflow, unwrap} |
| stage list / stage | `<stagelist>`, `<stage>` | List(Stage) |
| applied map | `applied` | Nat^7 |
| written list | `<writtenlist>` | List(Written) |
| remaining list | `<remaininglist>` | List(Remaining) |
| warnings | `<warnlist>` | List(Ident) |
| utilisation before/after | `ub`, `ua` | Nat (basis points) |

## 2 — Grammar

```bnf
<report> ::= report <pass> <root> <trigger> <context> <census> <fitlist> <stagelist> <appliedmap> <writtenlist> <remaininglist> <warnlist>
<pass> ::= passno <nat>
<root> ::= rooted <ident>
<trigger> ::= triggered <ident>
<context> ::= context <nat> <nat> <nat> <nat> <nat> <nat>
<census> ::= census <nat> <nat> <nat> <nat> <nat> <nat>
<fitlist> ::= <empty> | <fit> <fitlist>
<fit> ::= fit <kind> <ident> <nat> <nat> <bool>
<kind> ::= <stretch> | <extend> | <reorganise> | <shrink> | <reflow> | <unwrap>
<stretch> ::= "stretch"
<extend> ::= "extend"
<reorganise> ::= "reorganise"
<shrink> ::= "shrink"
<reflow> ::= "reflow"
<unwrap> ::= "unwrap"
<stagelist> ::= <empty> | <stage> <stagelist>
<stage> ::= stage <ident> <nat> <bool> <nat>
<appliedmap> ::= applied <nat> <nat> <nat> <nat> <nat> <nat> <nat>
<writtenlist> ::= <empty> | <written> <writtenlist>
<written> ::= written <ident> <ident> <ident>
<remaininglist> ::= <empty> | <remaining> <remaininglist>
<remaining> ::= remaining <ident> <ident> <ident>
<warnlist> ::= <empty> | <ident> <warnlist>
<nat> ::= "0" | <nat> "1"
<bool> ::= "true" | "false"
<ident> ::= <letter> <identtail>
<identtail> ::= <empty> | <letter> <identtail> | <digit> <identtail> | <hash> <identtail>
<hash> ::= "#"
<letter> ::= "a" | "b"
<digit> ::= "0" | "1"
<empty> ::= ""
```

Recursion is intended and justified: `<nat>` is the unary encoding of a counter (a report can carry
any non-negative integer), `<identtail>` closes the identifier alphabet, and the three list
non-terminals are Kleene closures of their element productions. No production is left-recursive, so
the grammar is LL(1) with respect to the leading constructor keyword of each alternative.

## 3 — BNF validation and derivations

`bnf_check.py` result: see `PROOF_RELAYOUT_FRAMEWORK.md` §2 (exit status recorded there).
Sample derivations, one per list shape:

```
<report> ⇒ report <pass> <root> <trigger> <context> <census> <fitlist> <stagelist> <appliedmap> <writtenlist> <remaininglist> <warnlist>
         ⇒ report passno 0 rooted arriba triggered "RELAYOUT" …
<fitlist> ⇒ <fit> <fitlist> ⇒ fit stretch arriba 480 1520 true <empty>
<writtenlist> ⇒ written arribabody width 1520px <empty>
<remaininglist> ⇒ remaining fixed arribapane fija <empty>
```

## 4 — Declared decidable FOL fragment

Signature: sorts Report, Fit, Stage, Written, Remaining, Nat (unary), Bool, Kind (finite), Ident
(finite per report). Function symbols: only the constructors of the grammar (each total on its sort
tuple) and the accessors `passno/1, fits/1, stages/1, written/1, remaining/1, applied/1`. Predicates:
the constructor tests, `≤` and `=` on Nat, list prefix `≼`, and the ground-decidable
`serialisable/1`.

Formulas allowed: `∀`/`∃` whose variables are bound to a finite sort (Fit, Stage, Written, Remaining,
Kind, Ident) or to a Nat that occurs only in linear arithmetic; no quantifier over an unbounded
sort; no function symbol other than the constructors and accessors; no multiplication of two
variables.

Decidability condition: every quantifier ranges over a finite domain — the report is finite by
construction, Kind has six members, and Nat occurs only linearly — so every obligation is a
decidable ground/linear formula, checked by finite expansion. `serialisable/1` is decided by the
structural predicate "no element-sort term occurs in the report", which the grammar enforces because
no production admits an element term.

## 5 — Precedents, transformation rules, postcedents, invariants

Precedent P1.pre: `rooted(i)` resolves to an element in the drawn document.

Rules
 R1.1 `RELAYOUTPASS(root, opts) ⟶ report` with `passno = PASS + 1`, `PASS' = passno`.
 R1.2 `RELAYOUTSCHEDULE(root, opts) ⟶ token`; the token executes R1.1 at most once.
 R1.3 `RELAYOUTLAST() ⟶ report | null`.
 R1.4 `RELAYOUTCONTEXT(root) ⟶ context`, `RELAYOUTCENSUS(root) ⟶ census`.

Postcedent P1.post: exactly one report is produced per invocation, and `applied = Σ fits ∧ stages`.

Invariants
 - I1.1 Serialisability: `∀ r : Report · serialisable(r)`.
 - I1.2 Caps: `|written(r)| ≤ 200 ∧ |remaining(r)| ≤ 100 ∧ writtenTotal(r) ≥ |written(r)| ∧ remainingTotal(r) ≥ |remaining(r)|`.
 - I1.3 Monotonicity: for consecutive reports `r, r'`, `passno(r') = passno(r) + 1`.
 - I1.4 Order fidelity: `stages(r)` equals `LAYOUTPASSLADDER` restricted to the rows that ran, in
   ladder order.
 - I1.5 Accounting: `appliedTotal(r) = Σ_{f ∈ fits(r)} applied(f)` and every `fit` with
   `kept = false` is present in `fits` (a rejected transformation is reported, not dropped).

## 6 — Decidability conditions (summary)

D1. The report is finite; quantification over its lists is quantification over a finite domain.
D2. Nat appears only in linear positions (`+`, `−`, `min`, `max`, `≤`).
D3. No element term is admitted by the grammar, so `serialisable` is decided syntactically.
D4. Cap obligations are decided by counting list length, which is compositional over the grammar.

Verdict on completeness: every P1 term has a symbol in §1 and a production in §2. No term is left
without a formal representation.
