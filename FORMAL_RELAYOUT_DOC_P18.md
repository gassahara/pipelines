# FORMALIZATION — P18 (what an author must be told about the pass)

Proposal: P18 in `ANALYSIS_RELAYOUT_DOCUMENTATION.md` §7, with Q1 and Q2. Scope:
`docs/framework-user-ref.md` — F-10 `domquery` bullet (`:192-197`), F-11 message types (`:253-262`), new
subsection in F-10.

## 1 — Term inventory

| term | informal reading | formal symbol |
|---|---|---|
| command bullet | the command list inside F-10 | `COMMAND-BULLET` |
| message entry | one line of the F-11 type list | `MESSAGE-ENTRY` |
| pass clause | one stated property of the automatic pass | `PASS-CLAUSE` |
| pass subsection | the clause set, in the order stated | `PASS-SUBSECTION` |

## 2 — BNF

```bnf
<spec>        ::= <command-bullet> <message-entry> <pass-subsection>
<command-bullet> ::= BULLET <command>
<command>     ::= <word>
<message-entry> ::= TYPE <typename>
<typename>   ::= <word>
<pass-subsection> ::= <pass-clause> <pass-subsection> | <pass-clause>
<pass-clause> ::= AUTOMATIC | COALESCED | POSTRESPONSE | TRANSFORMS | REFUSES | DECLINES | OPTOUT | OPTIONS | INLINE
<word>        ::= <letter> <wordrest>
<wordrest>    ::= <letter> <wordrest> | ε
<letter>      ::= a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z
```

Start symbol: `<spec>`; `<pass-subsection>` is a Kleene closure over nine clauses, `<wordrest>` right-recursive.

## 3 — Declared decidable fragment of FOL

Sorts: `DOC` (the user reference), `CMD`, `TYPE`, `CLAUSE` (nine constants).
Predicates: `Lists(d, c)` · `Lists(d, t)` · `States(d, k)` · `Premise(k, p)` · `Materialised(p)` ·
`Nodec(d, guard)` · `Audience(d, author)`
No function symbols.

## 4 — Rules, postcedents, invariants

Rules:
- **TR18.1** `Dispatched(c) → Lists(d, c)`
- **TR18.2** `Materialised(RELAYOUT) → Lists(d, RELAYOUT)`
- **TR18.3** `States(d, DECLINES) → Premise(DECLINES, P16) ∧ Materialised(P16)` — a conditional (Q2)
- **TR18.4** `States(d, TRANSFORMS) → Premise(TRANSFORMS, P12)`

Postcedents:
- **PC18.1** `Lists(d, relayout) ∧ Lists(d, RELAYOUT)`
- **PC18.2** `∀k ∈ {AUTOMATIC, COALESCED, POSTRESPONSE, TRANSFORMS, REFUSES, DECLINES, OPTOUT, OPTIONS, INLINE} . States(d, k)`
- **PC18.3** `∀k . States(d, k) → Names(k, s) ∧ Exists(s)` — every clause names a symbol that exists
- **PC18.4** `Nodec(d, internalguard)` — the user reference describes behaviour, never a guard

Invariants:
- **INV18.1** F-10's other fourteen commands stay listed
- **INV18.2** F-11's five existing entries stay
- **INV18.3** ES5 examples, no application vocabulary

## 5 — Derivations (LLM-EVALUATED)

**D18.1 — PC18.2 is a completeness claim over a fixed set.** Nine clauses is not "some prose about the
pass": it is the set a reader needs to act — what triggers it, how often, when it lands, what it may change,
what it refuses, when it declines, how to switch it off, how to tune it, and how to call it synchronously.
**D18.2 — PC18.3 forces the vocabulary to be the tree's.** `OPTOUT` names the message field `RELAYOUT`
(via `'off'`), `OPTIONS` names `RELAYOUTOPTIONS`, `INLINE` names the `relayout` handler — none of which an
author could guess.
**D18.3 — PC18.4 keeps the audiences apart.** The containment guard (P15) and the readiness test (P16) are
implementation; the user reference states their *effect* (`DECLINES`) and cites nothing internal.

## 6 — Decidability conditions and the residue

Decidable: PC18.1-PC18.3 as finite membership checks over commands, types and the nine clauses.
Not decided here: whether nine clauses is *pedagogically* sufficient — a judgement about readers, not a
predicate over the text.
