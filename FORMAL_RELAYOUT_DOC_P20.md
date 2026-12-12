# FORMALIZATION — P20 (the dev reference: the type, the module, its provided names)

Proposal: P20 in `ANALYSIS_RELAYOUT_DOCUMENTATION.md` §7. Scope: `docs/framework-dev-ref.md` — the message
vocabulary (F-4, to be read first) and a new layout-pass section.

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| message vocabulary | the type list the dev ref attests | `VOCABULARY` |
| table row | one function family with its file | `TABLE-ROW` |
| provided name | a name the manifest expects the module to declare | `PROVIDED-NAME` |
| citation | a file or symbol a row names | `CITATION` |

## 2 — BNF

```bnf
<spec>     ::= <vocabulary> <table-row> <provided-name>
<vocabulary> ::= TYPE <typename>
<typename> ::= <word>
<table-row> ::= ROW <family> <file> <citation>
<family>  ::= PASS | MEASURE | FIT | GUARD | SCHEDULE | REPORT
<file>    ::= <path>
<citation> ::= SYMBOL <name> | LINE <number>
<provided-name> ::= PROVIDES <name> <provided-name> | <name>
<name>    ::= <word>
<path>    ::= <word>
<number>  ::= <digit> <number> | <digit>
<word>    ::= <letter> <wordrest>
<wordrest> ::= <letter> <wordrest> | <digit> <wordrest> | ε
<letter>  ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>   ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`; `<provided-name>` is a Kleene closure over the twelve names; `<wordrest>` and
`<number>` are right-recursive.

## 3 — Declared decidable fragment of FOL

Sorts: `DOC`, `FAMILY` (six constants), `FILE`, `SYMBOL` (the names the tree declares), `TYPE`.
Predicates: `Lists(d, t)` · `RowFor(d, f)` · `Declared(f, s)` · `InFile(s, file)` · `Provides(m, s)` ·
`Cites(d, LINE)` · `Narrative(d)`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR20.1** `Materialised(RELAYOUT) → Lists(d, RELAYOUT)`
- **TR20.2** `Provides(module, s) → ∃row . RowFor(d, s)` — the table is keyed by the manifest's `provides`
  list, one row per name (Q6); families group rows only where the grouping is read from the file
- **TR20.3** a row cites a symbol; a line citation is written only if derived in the same cycle
- **TR20.4** the section carries no algorithm narrative

Postcedents:
- **PC20.1** `Lists(d, RELAYOUT)`
- **PC20.2** `∀s . Provides(module, s) → ∃row . RowFor(d, s)` — every provided name has a row of its own,
  which is the only form of coverage a reader can check against the boot gate's own message.
- **PC20.3** `InFile(s, js/actors/renderactorrelayout.js)` for every row's symbol
- **PC20.4** `Narrative(d) = false` — tables and one paragraph, no prose walkthrough

Invariants:
- **INV20.1** the existing F-1..F-N sections are unchanged apart from the new one's ordinal
- **INV20.2** the file:line citation style of the document is respected where a line is used
- **INV20.3** the F-4 vocabulary gains one entry and loses none

## 5 — Derivations (LLM-EVALUATED)

**D20.1 — PC20.2 is the check that makes the section useful.** A reader arriving at `provides_missing` in a
boot failure needs to find, for any missing name, the family row that declares it. Twelve names across six
families is the coverage claim; the boot gate's own `provides` list is the authority, not this artefact.
**D20.2 — PC20.3 follows from the module being one file.** Every function the pass uses is declared in
`js/actors/renderactorrelayout.js` except the correction helpers it calls; those belong to
`renderactorcorrections.js` and are named as callees, not as rows of this module.
**D20.3 — PC20.4 is the anti-narrative rule.** The document's own pattern is a table per construct; a
section that explains the algorithm instead would duplicate `ANALYSIS_RELAYOUT_FRAMEWORK.md` and go stale
the first time the algorithm moved.

## 6 — Decidability conditions and the residue

Decidable: PC20.1-PC20.3 as finite checks over the provides list and the table's rows.
Not decided here: whether six families is the right decomposition of twelve names — a presentation choice,
recorded rather than proven.
