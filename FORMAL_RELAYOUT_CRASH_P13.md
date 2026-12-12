# FORMALIZATION — P13 (viewport units, and a parser that cannot throw)

Proposal: P13 in `ANALYSIS_RELAYOUT_BOOTCRASH.md` §7, amended by Q7 and Q8. Scope:
`js/factory/stylizerutilities.js` (`parselength`, `:99-142`) and its one caller
`js/actors/renderactorstyle.js:308-310` inside `SUBUILDLAYOUTPROPERTYMAP` (`:301-330`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| parsing call | one `parselength(value, reference, viewport)` | `PARSING-CALL` |
| value | a number with a unit, or a keyword | `VALUE` |
| reference length | the pixel basis for `%`/`em` | `REFERENCE` |
| viewport reference | the dimensions a viewport unit resolves against | `VIEWPORT` |
| classification | whether the unit has a factor | `CLASSIFICATION` |
| outcome | a finite length, or "not computable" | `OUTCOME` |
| finite guard | the caller's refusal to store a non-finite length | `FINITE-GUARD` |

## 2 — BNF

```bnf
<spec>         ::= <parsing-call> <classification> <outcome> <finite-guard>
<parsing-call> ::= PARSE <value> <reference> <viewport>
<value>        ::= <number> <unit> | <keyword>
<unit>         ::= px | percent | em | rem | pt | pc | in | cm | mm | q | vw | vh | vmin | vmax | <unknown>
<unknown>      ::= <letter> <unknownrest>
<unknownrest>  ::= <letter> <unknownrest> | ε
<keyword>      ::= auto | medium | large | small | tiny
<number>       ::= <digit> <number> | <digit>
<reference>    ::= REFERENCE <number>
<viewport>     ::= VIEWPORT <number> <number> | VIEWPORT <number>
<classification> ::= KNOWN | UNKNOWN
<outcome>      ::= LENGTH <number> | NOTFINITE
<finite-guard> ::= STORE <number> | DROP
<digit>        ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
<letter>       ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
```

Start symbol: `<spec>`. `<unknownrest>` and `<number>` are right-recursive repetitions with terminating
alternatives; `<viewport>` has a two-number and a one-number form, which is Q7's compatibility case.

## 3 — Declared decidable fragment of FOL

Sorts: `VALUE` (finite: the strings the parser is called with in one walk), `UNIT` (finite), `LEN`
(the rationals actually reached), `BOOL`.
Predicates: `HasUnit(v, u)` · `Known(u)` · `Ambient(v)` · `Finite(l)` · `Stored(p, l)` · `Threw(p)`
No function symbols. The arithmetic of `n * vw / 100` is evaluated in the metatheory and appears in the
fragment only as a comparison between lengths (§6).

## 4 — Precedents, rules, postcedents, invariants

Rules:
- **TR13.1** `Known(u) ∧ u ∈ {px,''}` → `LENGTH(n * 1)`
- **TR13.2** `Known(u) ∧ u ∈ {%,em,rem,pt,pc,in,cm,mm,q}` → `LENGTH(f(n))` with the table's factor, unchanged
- **TR13.3** `Known(u) ∧ u ∈ {vw,vh,vmin,vmax}` → `LENGTH(n · axis(vp) / 100)`, where `axis` is `WIDTH`,
  `HEIGHT` (falling back to `WIDTH`), `min`, `max`
- **TR13.4** `¬Known(u)` → `NOTFINITE ∧ ¬Threw(p)` (Q8)
- **TR13.5** `NOTFINITE → DROP` and `LENGTH(l) ∧ Finite(l) → STORE(l)`

Postcedents:
- **PC13.1** `∀v . ¬Ambient(v)` — no parse reads `document`
- **PC13.2** `∀p . ¬Threw(p)` — the parser is total over strings
- **PC13.3** `∀p, u ∈ {vw,vh,vmin,vmax} . LENGTH(parse(p)) = n · axis(vp) / 100`
- **PC13.4** `∀p . UNIT(p) ∉ table → NOTFINITE(p)`
- **PC13.5** `∀prop . Stored(prop) → Finite(prop)` — the map never holds a non-finite length, on **either**
  path: the per-property loop and the shorthand (`margin`, `padding`) that reaches `parselength` through
  `parseshorthandlengths` (Q13)
- **TR13.6** `parseshorthandlengths: any component NOTFINITE → null`, and the caller's `if (sh)` guard
  then keeps the property unknown

Invariants:
- **INV13.1** every unit in the table before the change returns the same number after it
- **INV13.2** `parseshorthandlengths` (`:190-201`), which calls with two arguments, keeps working: the
  third parameter is optional
- **INV13.3** the keyword lengths are unchanged

## 5 — Derivations (LLM-EVALUATED)

**D13.1 — PC13.3 from TR13.3.** For `width:50vw` at `{WIDTH:1000, HEIGHT:800}`: `axis = 1000`,
`50 · 1000 / 100 = 500`. For `100vh`: `axis = HEIGHT = 800`, `100 · 800 / 100 = 800`. For `10vmin` at
`{1200, 800}`: `min = 800`, `10 · 800 / 100 = 80`; `10vmax` gives `120`.
**D13.2 — PC13.1 holds by construction.** The third parameter is the only viewport the rules read; no rule
mentions any other source, so no derivation can introduce ambient state. This is the formal counterpart of
C5 in the analysis.
**D13.3 — PC13.5 needs TR13.5, and Q8 is why.** Without `DROP`, `NOTFINITE` would enter `props` and every
descendant's `availablewidth` (`renderactorstyle.js:319-324`) would become `NOTFINITE`, so PC13.5 would
fail for a property the parser never saw. The guard is part of the proposal, not an optimisation.
**D13.4 — INV13.1.** The four new entries are disjoint from the eleven existing unit keys, and the factor
call gains a third argument that the existing factors ignore (they are unary or binary). No existing
result moves.
**D13.5 — PC13.5 needs TR13.6 (Q13).** The shorthand path assigns `sh.top` … `sh.left` straight into
`props` (`renderactorstyle.js:311-318`), so a `NOTFINITE` component would enter the map through a route the
per-property guard never sees. With `parseshorthandlengths` returning `null` on a non-finite component,
`if (sh)` is false, the four properties keep their `0` defaults, and PC13.5 holds on both paths.

## 6 — Decidability conditions and the residue

Decidable: PC13.1-PC13.5 and INV13.1-INV13.3 as finite case splits over unit membership and finiteness.
Not decided here: the numeric correctness of `n · axis / 100` against a real browser's rounding — that is a
property of the host's layout engine, evaluated in the metatheory as exact rational arithmetic, and the
acceptance criteria state the expected integer for the cases that matter.
