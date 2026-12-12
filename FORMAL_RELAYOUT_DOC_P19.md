# FORMALIZATION — P19 (the hook contract, and the renumbering it forces)

Proposal: P19 in `ANALYSIS_RELAYOUT_DOCUMENTATION.md` §7, with Q4. Scope: `docs/ACTOR-MODEL.md` — new §8
before the invariants (`:62-66`), invariants move to §9 and gain `I-4`.

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| section | a numbered heading | `SECTION` |
| hook clause | one stated property of the mechanism | `HOOK-CLAUSE` |
| invariant | a numbered guarantee at the end of the document | `INVARIANT` |
| section number | the ordinal a heading carries | `SECTION-NUMBER` |

## 2 — BNF

```bnf
<spec>      ::= <section> <hook-clause> <invariant>
<section>   ::= SECTION <section-number> <title>
<section-number> ::= <number>
<title>     ::= HOOKS | INVARIANTS
<hook-clause> ::= <clause>
<clause>    ::= SIGNATURE | CALLSITE | RETURNSENV | SWALLOWED | THENABLE
<invariant> ::= INVARIANTS <section-number> <inv> <invariant> | <inv>
<inv>       ::= INV <word>
<number>    ::= <digit> <number> | <digit>
<word>      ::= <letter> <wordrest>
<wordrest>  ::= <letter> <wordrest> | ε
<digit>     ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
<letter>    ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
```

Start symbol: `<spec>`; `<invariant>` is a Kleene closure over `<inv>`; `<number>` and `<wordrest>` are
right-recursive repetitions with terminating alternatives.

## 3 — Declared decidable fragment of FOL

Sorts: `SEC` (section ordinals), `CLAUSE` (five constants), `INV` (finite).
Predicates: `Numbered(s, n)` · `States(d, k)` · `Names(k, sym)` · `Exists(sym)` · `Unique(n)` ·
`Declares(k, x)` · `Returned(x)`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR19.1** the hook section is numbered one past the last non-invariant section; the invariants section
  takes the next ordinal
- **TR19.2** `States(d, k)` for all five clauses
- **TR19.3** the invariants section gains `I-4`
- **TR19.4** every clause names a function or a field that exists

Postcedents:
- **PC19.1** `Numbered(hooks, 8) ∧ Numbered(invariants, 9)` and `∀n . Unique(n)`
- **PC19.2** `States(d, SIGNATURE) ∧ States(d, CALLSITE) ∧ States(d, RETURNSENV) ∧ States(d, SWALLOWED) ∧ States(d, THENABLE)`
- **PC19.3** `Declares(invariants, I-4) ∧ I-4 = "a hook never changes a message's response"`
- **PC19.4** `∀k . States(d, k) → Names(k, s) ∧ Exists(s)`

Invariants:
- **INV19.1** §1-§7 are unchanged except for the invariants heading's ordinal
- **INV19.2** no duplicate ordinal appears
- **INV19.3** the document's existing style (numbered sections, short paragraphs) is kept

## 5 — Derivations (LLM-EVALUATED)

**D19.1 — the renumber is part of the change, not a side effect.** A section inserted before the
invariants leaves two sections numbered 7 unless the ordinal moves; PC19.1 is therefore a condition on the
same edit, and Q4 puts it in the same cycle.
**D19.2 — PC19.2's five clauses are the ones an author cannot infer.** `SIGNATURE` gives the two argument
lists; `CALLSITE` says the hook runs *after* the handler and before the dispatch returns; `RETURNSENV`
says a non-undefined return replaces the env; `SWALLOWED` says a throw does not stop the remaining hooks;
`THENABLE` says `OUT.result` may be a promise, so a hook that touches the document must handle both cases.
Without the last, an author writes a hook that reads a DOM that has not been written.
**D19.3 — PC19.4 binds the doc to the tree.** `DISPATCHAFTERHOOKS` and `REGISTERACTORAFTERHOOK` are
declared in `actorcore.js` and called in `mailactor.js:131-152`; the section cites the symbol and the file,
never a line that moves.

## 6 — Decidability conditions and the residue

Decidable: PC19.1, PC19.3, PC19.4 and INV19.1-INV19.2 as finite checks over ordinals and clause membership.
Not decided here: whether §8 is the right *place* rather than a section of its own document — a placement
judgement, recorded as a decision (Q4) rather than proven.
