# FORMALIZATION — P21 (a document for the measurement helpers)

Proposal: P21 in `ANALYSIS_RELAYOUT_DOCUMENTATION.md` §7, with Q2 and Q3. Scope: new
`docs/LAYOUT-MEASUREMENT.md`, a row in `docs/README.md`, and one path correction in `docs/STYLE-WALKER.md:6`.

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| document | the new file | `DOCUMENT` |
| section | one helper's page | `SECTION` |
| unit table | the parser's unit-to-factor map | `UNIT-TABLE` |
| index row | the entry in `docs/README.md` | `INDEX-ROW` |
| source path | the file a doc says a helper lives in | `SOURCE-PATH` |

## 2 — BNF

```bnf
<spec>     ::= <document> <section> <index-row> <source-path>
<document> ::= DOC <path>
<section>  ::= SECTION <ordinal> <subject>
<subject>  ::= PARSELENGTH | SHORTHAND | FONTSIZE | PROPERTYMAP | INTRINSIC | INVARIANTS
<ordinal>  ::= <number>
<index-row> ::= INDEXROW <path> | NOINDEXROW
<source-path> ::= SOURCE <path>
<path>     ::= <word>
<number>   ::= <digit> <number> | <digit>
<word>     ::= <letter> <wordrest>
<wordrest> ::= <letter> <wordrest> | <digit> <wordrest> | ε
<letter>   ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>    ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`; `<subject>` is a finite alternation of six; `<ordinal>` ranges over 1-6.

## 3 — Declared decidable fragment of FOL

Sorts: `DOC`, `SUBJECT` (six constants), `UNIT` (finite), `PATH`.
Predicates: `Has(d, s)` · `Ordered(d, s1, s2)` · `ListsUnit(d, u, f)` · `ReadsInline(d)` ·
`StatesUnknown(d, x)` · `Indexed(p)` · `Exists(p)` · `Premise(d, p)`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR21.1** six sections, in the order named in the proposal
- **TR21.2** `Materialised(P13) → ∀u ∈ lengthfactors . ListsUnit(d, u, factor(u))`
- **TR21.3** `StatesUnknown(d, NOTFINITE) ∧ ReadsInline(d)`
- **TR21.4** `Indexed(docs/LAYOUT-MEASUREMENT.md)` and `SOURCE` corrected to the file's real path

Postcedents:
- **PC21.1** `∀s ∈ {PARSELENGTH, SHORTHAND, FONTSIZE, PROPERTYMAP, INTRINSIC, INVARIANTS} . Has(d, s)`
- **PC21.2** `∀u . ListsUnit(d, u, f) → f = factor(u)` — the table matches the materialised parser
- **PC21.3** `ReadsInline(d) ∧ StatesUnknown(d, NOTFINITE)`
- **PC21.4** `Indexed(d) ∧ Exists(docs/LAYOUT-MEASUREMENT.md)`
- **PC21.5** `SOURCE(STYLE-WALKER) = js/actors/renderactorstyle.js`

Invariants:
- **INV21.1** the new document follows the existing docs' shape (title, project line, Source, numbered
  sections, invariants)
- **INV21.2** no algorithm beyond the unit table and the property list
- **INV21.3** `docs/README.md` keeps its other rows

## 5 — Derivations (LLM-EVALUATED)

**D21.1 — PC21.2 carries P13 as a premise (Q2).** The table the document prints is the one P13 produces;
written before P13 lands, it would describe eleven units and a throw. The formalisation therefore proves
`Materialised(P13) → PC21.2`, which is true, rather than the unconditional claim, which is false today.
**D21.2 — PC21.3 is the sentence the crash needed.** "This map reads inline style, and a length it cannot
parse leaves the property unknown rather than throwing" is precisely the knowledge whose absence made the
boot failure illegible; it is a statement about `SUBUILDLAYOUTPROPERTYMAP` and `parselength` respectively.
**D21.3 — PC21.4 is Q3's ordering.** A document nobody can find is not documentation, so the index row is
part of the same cycle, and it is the table's owner being edited with the entry it records.
**D21.4 — PC21.5 is drift correction, not a new claim.** `STYLE-WALKER.md:6` names `js/factory/…`; the file
is `js/actors/…`. The rule that follows (I6) is that the cycle derives a path from the tree rather than
copying its neighbour.

## 6 — Decidability conditions and the residue

Decidable: PC21.1, PC21.3-PC21.5 and INV21.1-INV21.3 as finite checks over sections, paths and the index.
Not decided here: PC21.2 without P13 materialised; it is a conditional and is recorded as such.
