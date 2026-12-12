# FORMALIZATION — P9 (record invalidation)

Proposal: P9 in `ANALYSIS_RELAYOUT_WIRING.md` §7 (amended by Q2). Scope:
`js/actors/renderactorrelayout.js` — `RELAYOUTRECORDWRITE` (`:73-79`), `RELAYOUTAPPLYFIT` (`:363`),
`RELAYOUTPROPOSALS` (`:312-334`), `RENDERRELAYOUTAFTER` (`:500-510`), with the writer facts from
`renderactorhandlersetters.js:80-88, 116-134, 191-198`.

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| write | a dispatched message whose handler mutates the document | `WRITE` |
| replacement | whether the write replaces the subtree rather than adjusting it | `REPLACEMENT` |
| record prune | clearing entries when a subtree is replaced | `RECORD-PRUNE` |
| record entry | one `{ELEMENTID, PROPERTY, WRITTEN, PASS}` fact | `RECORD-ENTRY` |
| fixed marking | the predicate that protects an application-authored size | `FIXED-MARKING` |
| address | an element's id, or the absence of one | `ADDRESS` |
| property | the inline property a fit writes | `PROPERTY` |
| authored value | the inline value the application wrote | `AUTHORED-VALUE` |

## 2 — BNF

```bnf
<spec>     ::= <write> <replace> <prune> <record> <fixed>
<write>    ::= WRITE <cmd> <address>
<cmd>      ::= <word>
<replace>  ::= REPLACES | PRESERVES
<prune>    ::= PRUNE | KEEP
<record>   ::= EMPTY | <entry> <record>
<entry>    ::= ENTRY <address> <property> <value>
<fixed>    ::= FIXED | NOTFIXED
<address>  ::= <word> | NOID
<property> ::= WIDTH | HEIGHT
<value>    ::= <number>
<number>   ::= <digit> <number> | <digit>
<word>     ::= <letter> <wordrest>
<wordrest> ::= <letter> <wordrest> | <digit> <wordrest> | ε
<letter>   ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
<digit>    ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
```

Start symbol: `<spec>`. `<record>` is the Kleene closure of `<entry>` (justified in the term map);
`<number>` and `<word>` are right-recursive with a terminating alternative, so every non-terminal is
productive.

## 3 — Declared decidable fragment of FOL

Sorts: `ELEM` (elements in the document, finite), `ENTRY` (record entries, finite and bounded by the
2000-entry truncation), `PROP` (two values), `PASS` (finite).

Predicates: `Write(m)` · `Replaces(m)` · `InRecord(e, x)` · `Authored(x, p)` · `Fixed(x)` ·
`Target(f, x)` · `HasId(x)`

No function symbols; guarded quantifiers; at most two alternations. Finite sorts ⇒ decidable by
enumeration.

## 4 — Precedents, rules, postcedents, invariants

Precedents: `Write(m)` holds and `m.TYPE` names a document write; the record holds entries from
earlier passes.

Rules:
- **TR9.1** `Replaces(m) ∧ Write(m)` → `record' = ∅`
- **TR9.2** `¬Replaces(m) ∧ Write(m) ∧ kept(fit)` → `record' = record ∪ {entry(target)}`
- **TR9.3** `read(e)` → resolves `e.address` in the live document (`document.getElementById`)
- **TR9.4** `¬HasId(x)` → `x` is not a target of any fit

Postcedents:
- **PC9.1** `Replaces(m) → record' = ∅`
- **PC9.2** `¬Replaces(m) → ∀e . e ∈ record' → e ∈ record ∨ e = new`
- **PC9.3** `Fixed(x) ↔ Authored(x, p) ∧ ¬∃e ∈ record . e.address = id(x)`
- **PC9.4** `∀f . Target(f, x) → HasId(x)`
- **PC9.6** `∀x . Measured(x) ∧ ¬HasId(x) → ∃w . Warned(w, x)` — an unaddressable row is skipped *and*
  reported, from the pass's own measurement rather than from the proposal list it was dropped from
- **PC9.5** no entry has a `PREVIOUS` component

Invariants:
- **INV9.1** every recorded address names an element that exists at read time, by construction of TR9.3
- **INV9.2** `|record| ≤ 2000` after truncation
- **INV9.3** an entry is never the basis of a rollback (the record's `WRITTEN` value is evidence, not a
  restore point)

## 5 — Derivations (LLM-EVALUATED)

**D9.1 — the inversion is removed.** Before the change, `Replaces(m)` left `record` unchanged, so for an
element `x` that reappears under the same id, `∃e . e.address = id(x)` held with `e` describing a
destroyed node; by PC9.3's right-to-left direction `Fixed(x)` then evaluated false although
`Authored(x, width)` held. With TR9.1, `record' = ∅` after the replacement, the existential is empty and
`Fixed(x)` follows from `Authored(x, width)`.
**D9.2 — PC9.4 is enforced by construction.** TR9.4 excludes every id-less element from the proposal
set, so no fit can reach `RELAYOUTRECORDWRITE` with an empty id — the guard at `:74` becomes
unreachable rather than load-bearing.
**D9.3 — INV9.2 survives.** The truncation at `:77` runs on every append; TR9.1 only shrinks the list.

## 6 — Decidability conditions and the residue

Decidable: PC9.1/PC9.2/PC9.4/PC9.5 and INV9.1-INV9.3 — finite case splits over `Replaces`, `HasId` and
entry membership.
Not decided here: whether an application *intends* a size to be fixed. `Authored(x, p)` reads the
inline style attribute only; a size set through a stylesheet is invisible to it, so `FIXED` is a sound
under-approximation and is recorded as such rather than proven complete.

Grammar validation: `PROOF_RELAYOUT_WIRING.md` §2.
