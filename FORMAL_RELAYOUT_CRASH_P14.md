# FORMALIZATION — P14 (the map build is guarded where it throws)

Proposal: P14 in `ANALYSIS_RELAYOUT_BOOTCRASH.md` §7. Scope: `js/actors/renderactorcorrections.js`,
`LCCHECKOVERFLOWDOC` (`:131-148`): the build at `:139`, the existing guard at `:145-146`.

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| map build | the one call that can throw | `MAP-BUILD` |
| input source | where the values come from | `INPUT-SOURCE` |
| guard placement | which call the `try` encloses | `GUARD-PLACEMENT` |
| candidate list | the elements the stage reports | `CANDIDATE-LIST` |
| stage totality | the stage returns a value for every input | `STAGE-TOTAL` |

## 2 — BNF

```bnf
<spec>          ::= <map-build> <guard-placement> <candidate-list>
<map-build>     ::= BUILD <map> <input-source>
<map>           ::= MAP <number>
<input-source>  ::= INLINE | COMPUTED
<guard-placement> ::= ENCLOSESBUILD | ENCLOSESCOMPUTE
<candidate-list> ::= CANDIDATES <number> | EMPTY
<number>        ::= <digit> <number> | <digit>
<digit>         ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`; `<number>` is a right-recursive repetition.

## 3 — Declared decidable fragment of FOL

Sorts: `STAGE` (the five correction stages), `STATE` (guarded/unguarded), `NAT`.
Predicates: `Builds(s, m)` · `Encloses(s, call)` · `Throws(m)` · `Escapes(s)` · `Returns(s, l)` ·
`DerivesNothing(s)` · `Unchanged(s, s')`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR14.1** `Encloses(s, build) ∧ Throws(m) → Returns(s, EMPTY)`
- **TR14.2** `Encloses(s, compute) ∧ Throws(m) → Escapes(s)`
- **TR14.3** `Returns(s, EMPTY) → DerivesNothing(s)`

Postcedents:
- **PC14.1** `∀s . Encloses(s, build) → ¬Escapes(s)` — the stage is total
- **PC14.2** `∀s, n . ¬Throws(map) → Returns(s, CANDIDATES n)` — a clean document yields the same list
- **PC14.3** `∀s . DerivesNothing(s) → Returns(s, EMPTY)` — an unknown is "no overflow", not "no stage"

Invariants:
- **INV14.1** the intrinsic-size guard stays where it is; the new guard encloses the build as well
- **INV14.2** the warning is emitted once per call, not once per element
- **INV14.3** no change to the candidate filter that follows

## 5 — Derivations (LLM-EVALUATED)

**D14.1 — the escape path.** Today `Encloses(s, compute)` and not the build, so by TR14.2 a throw in the
build is `Escapes(s)`; nothing between the stage and the frame catches it (I4), so the frame sees an
uncaught error. After P14 `Encloses(s, build)` holds and TR14.1 replaces the escape with `EMPTY`.
**D14.2 — PC14.3 isolates the change.** Returning `EMPTY` says "no candidates", which the convergeloop
reads as converged with zero applied — the same outcome as a document with no overflowing element. A
reader of the report therefore sees `APPLIED: 0, CONVERGED: true`, which is the truthful reading of "we
could not compute the map", and the warning carries the reason.
**D14.3 — PC14.2 keeps the clean case byte-identical.** The guard is only entered on a throw, so a document
whose values all parse cannot reach the new branch.

## 6 — Decidability conditions and the residue

Decidable: PC14.1-PC14.3 as finite case splits over guard placement and throw occurrence.
Not decided here: `convergeloop`'s own iteration contract, which lives in `renderactorcorrections.js:1-99`
— not read in this analysis — so the claim "`EMPTY` terminates the loop with zero applications" is carried
as an assumption, and the acceptance criterion names it as a check rather than a fact.
