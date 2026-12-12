# FORMALIZATION — P17 (the command catalogue names the command and the authority)

Proposal: P17 in `ANALYSIS_RELAYOUT_DOCUMENTATION.md` §7, with Q1, Q2 and Q5. Scope:
`docs/DOMQUERY-COMMANDS.md` §2 (`:18-24`), §4 authority paragraph (`:57-69`), §5 table (`:73-86`).

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| catalogue row | one command with its required properties and response | `CATALOGUE-ROW` |
| registry list | one of `messages`, `getters`, `setters`, `idexempt`, `setterreqs` | `REGISTRY-LIST` |
| authority claim | a sentence stating what admits a command | `AUTHORITY-CLAIM` |
| claim checkability | whether the claim names a symbol that exists | `CLAIM-CHECKABILITY` |
| command | the string a block puts in `COMMAND` | `COMMAND` |

## 2 — BNF

```bnf
<spec>        ::= <catalogue-row> <authority-claim> <claim-checkability>
<catalogue-row> ::= ROW <command> <required> <responseclass>
<command>     ::= <word>
<required>    ::= ID | IDANDOPTIONS
<responseclass> ::= REPORT | VIOLATIONS | APPLIED | COUNT
<authority-claim> ::= LISTS <registry-list> <authority-claim> | <registry-list>
<registry-list> ::= messages | getters | setters | idexempt | setterreqs
<claim-checkability> ::= CHECKABLE <symbol> | UNCHECKABLE
<symbol>      ::= <word>
<word>        ::= <letter> <wordrest>
<wordrest>    ::= <letter> <wordrest> | ε
<letter>      ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
```

Start symbol: `<spec>`; `<authority-claim>` is a Kleene closure; `<wordrest>` a right-recursive repetition.

## 3 — Declared decidable fragment of FOL

Sorts: `CMD` (finite), `LIST` (five constants), `SYMBOL` (the names the tree declares), `DOC`.
Predicates: `InDoc(d, c)` · `InList(c, l)` · `Accepted(c)` · `Names(d, s)` · `Exists(s)` ·
`Dispatched(c)` · `Claims(d, p)`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR17.1** `Dispatched(c) → InDoc(d, c)` — every command the compiler dispatches has a catalogue row
- **TR17.2** `Accepted(c) ↔ InList(c, messages) ∨ InList(c, getters) ∨ InList(c, setters)`
- **TR17.3** `Exempt(c) → Accepted(c) ∧ ¬RequiresId(c)`
- **TR17.4** a sentence asserting a list's contents is written from a read performed in the same cycle

Postcedents:
- **PC17.1** `∀c . Dispatched(c) → ∃row . InDoc(d, c)` — the catalogue is complete over the dispatch surface
- **PC17.2** `∀d . Claims(d, accepted-from-messages-alone) → ⊥` — no sentence states the superseded rule
- **PC17.3** `∀d . Names(d, s) → Exists(s)` — every symbol a sentence names is in the tree
- **PC17.4** `∀c . InDoc(d, c) → RequiresId(c) = ¬Exempt(c)`

Invariants:
- **INV17.1** the twelve existing §5 rows are unchanged
- **INV17.2** no line-number citation to `renderactorprimitives.js` remains
- **INV17.3** the §3, §6, §7, §8, §9 tables are untouched

## 5 — Derivations (LLM-EVALUATED)

**D17.1 — PC17.1 fails today and holds after TR17.1.** `relayout` is dispatched
(`blockcompilersblocks.js`, the `switch (cmd)` case) and absent from the table; the row is the whole of the
repair, and no other command is missing (the accepted set and the case set were reconciled in the wiring
cycle's gate5).
**D17.2 — PC17.2 needs TR17.2 and TR17.4 together.** The superseded sentence is not merely stale; it states
a rule that is now false, and its replacement may only be written from a read of the arrays, because the
list contents are the one thing this artefact must not assert from memory (Q5).
**D17.3 — PC17.4 is the id rule restated.** The command list carries commands that require an id; the
exemption list carries three that do not; a catalogue row that says otherwise contradicts
`VALIDATEDOMQUERYCOMMAND`.

## 6 — Decidability conditions and the residue

Decidable: PC17.1, PC17.2, PC17.4 and INV17.1-INV17.3 as finite membership checks over the command set and
the document's rows.
Not decided here: PC17.3 for every symbol in the file — it is decidable in principle (the tree is finite)
and is left to the cycle's own read, which is the only place the symbol set is in hand.
