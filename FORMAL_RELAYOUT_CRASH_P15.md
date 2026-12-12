# FORMALIZATION — P15 (a stage failure is declined work, never an escape)

Proposal: P15 in `ANALYSIS_RELAYOUT_BOOTCRASH.md` §7, amended by Q9. Scope:
`js/actors/renderactorrelayout.js` — `RELAYOUTAPPLYROW` (`:279-300`), `RELAYOUTSCHEDULE`'s `RUN`
(`:515-525`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| stage | one of the five correction passes | `STAGE` |
| containment | a `try` around the stage call | `CONTAINMENT` |
| declined row | `{APPLIED: 0, SKIPPED: '…'}` | `DECLINED-ROW` |
| escape | an exception leaving the frame | `ESCAPE` |
| report | the pass's returned object | `REPORT` |

## 2 — BNF

```bnf
<spec>          ::= <stage> <containment> <outcome>
<stage>         ::= STAGE <name>
<name>          ::= overflow | overlay | overlap | spacing | scrollability
<containment>   ::= TRY | NOTRY
<outcome>       ::= <row> | <escape>
<row>           ::= ROW <applied> <reason>
<applied>       ::= APPLIED <number>
<reason>        ::= STAGEERROR | SKIPPEDREASON
<escape>        ::= ESCAPE
<number>        ::= <digit> <number> | <digit>
<digit>         ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`; `<number>` is a right-recursive repetition.

## 3 — Declared decidable fragment of FOL

Sorts: `STAGE` (five constants), `OUT` (row | escape), `PASS` (finite).
Predicates: `Contained(s)` · `Throws(s)` · `Declines(s)` · `Escapes(s)` · `Runs(s, p)` ·
`Reported(p, r)` · `Unchanged(r, r')`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR15.1** `Contained(s) ∧ Throws(s) → Declines(s)` with `APPLIED 0` and `STAGEERROR`
- **TR15.2** `Contained(s) ∧ ¬Throws(s) → Unchanged(row)`
- **TR15.3** the frame runner contains `RELAYOUTPASS`: `Throws(pass) → Reported(p, LAST) ∧ ¬Escapes`

Postcedents:
- **PC15.1** `∀s . Contained(s) → ¬Escapes(s)`
- **PC15.2** `∀s, r . Contained(s) ∧ ¬Throws(s) → Unchanged(r)`
- **PC15.3** `∀p . Throws(stage) → Report(p).APPLIEDTOTAL = 0 ∨ Report(p) carries the declined row`
- **PC15.4** `∀p . Throws(pass) → ¬Escapes(frame) ∧ Report(p) exists`

Invariants:
- **INV15.1** the row shape is the one the file already emits (`APPLIED`, `CONVERGED`, `ITERATIONS`,
  `SKIPPED`)
- **INV15.2** the report key set is unchanged, so no consumer of the `relayout` response moves
- **INV15.3** a contained failure adds one `WARNINGS` entry naming the stage

## 5 — Derivations (LLM-EVALUATED)

**D15.1 — the escape today.** `¬Contained(s)` for all five stages, so a throw is `Escapes(s)`; the pass's
`try` is a `finally` for `INPASS`, which restores state and re-throws; `RUN` has no `catch`; the frame
therefore receives the throw (the supplied trace). After P15, `Contained(s)` for every stage.
**D15.2 — PC15.3 is weaker than it looks, deliberately.** It does not claim the pass continues to a useful
result: it claims the failure is *visible* — either nothing applied, or a declined row naming the stage.
A caller can act on that; a caller cannot act on an uncaught error.
**D15.3 — PC15.2.** The wrapper is entered only on a throw, so a stage that returns normally produces the
identical row.
**D15.4 — INV15.2.** The declined row uses the existing five keys, so `REPORT.STAGES` keeps its shape and
the `relayout` response's `STAGES` array remains readable by a block that declared it as an `array`.

## 6 — Decidability conditions and the residue

Decidable: PC15.1-PC15.4 as finite case splits over containment and throw occurrence.
Not decided here: whether a declined stage should also *retry* on the next pass. The proposal deliberately
declines rather than retries: a retry inside a pass would make the pass unbounded, and the next scheduled
pass is the framework's existing retry.
