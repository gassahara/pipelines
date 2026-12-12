# PROOF-GENERATION — documentation (P17-P21)

Method: each obligation states what must hold, the result expected if the proposal is right, and the
counterexample condition that would falsify it.

## 1 — Grammar validation (EXTERNALLY-EXECUTED)

```
python3 .../modes-governance/scripts/bnf_check.py FORMAL_RELAYOUT_DOC_P<n>.md --terms terms_P<n>.txt
```

| proposal | exit | result | term mappings | cycles flagged (justified in the FORMAL) |
|---|---|---|---|---|
| P17 | 0 | `BNF CHECK: PASS` | 5 | `<authority-claim>`, `<wordrest>` |
| P18 | 0 | `BNF CHECK: PASS` | 4 | `<pass-subsection>`, `<wordrest>` |
| P19 | 0 | `BNF CHECK: PASS` | 4 | `<invariant>`, `<number>`, `<wordrest>` |
| P20 | 0 | `BNF CHECK: PASS` | 4 | `<number>`, `<provided-name>`, `<wordrest>` |
| P21 | 0 | `BNF CHECK: PASS` | 5 | `<number>`, `<wordrest>` |

22 term mappings, all resolving to symbols defined in their own grammar.

## 2 — Obligations

| id | from | obligation | expected result | counterexample condition |
|---|---|---|---|---|
| O17.1 | P17 / PC17.1 | `relayout` has a catalogue row with its required properties and response class | holds; the row is the whole repair | a dispatched command with no row |
| O17.2 | P17 / PC17.2 | no sentence states the messages-alone rule | holds once §4 is replaced | a sentence asserting `messages` alone admits |
| O17.3 | P17 / PC17.3 | every symbol a sentence names exists | holds if the sentences name `DOMQUERYCOMMANDREGISTRY`, `idexempt`, `setterreqs` | a sentence naming a function that is gone |
| O17.4 | P17 / INV17.1 | the twelve existing §5 rows are unchanged | holds; the new row is added after them | a changed existing row |
| O17.5 | P17 / Q5 | the `settransformations` sentence is written from a read performed in-cycle | holds as a *procedure*; the text is a read step, not a claim available to this artefact | a replacement written from memory |
| O18.1 | P18 / PC18.1 | `relayout` in F-10 and `RELAYOUT` in F-11 | holds; two additions | either missing |
| O18.2 | P18 / PC18.2 | nine pass clauses are stated | holds; the clause set is fixed by the BNF | a missing clause |
| O18.3 | P18 / PC18.3 | every clause names a symbol that exists | holds; `RELAYOUT`, `RELAYOUTOPTIONS`, `relayout` all exist | a clause naming nothing |
| O18.4 | P18 / PC18.4 | no internal guard vocabulary in the user reference | holds; the containment and readiness guards appear only as effects | the word `try` or a guard name in the section |
| O19.1 | P19 / PC19.1 | hook section 8, invariants 9, no duplicate ordinal | holds by TR19.1 | two sections numbered 8 |
| O19.2 | P19 / PC19.2 | the five hook clauses are stated | holds; signature, call site, env return, swallowed throw, thenable result | a missing clause |
| O19.3 | P19 / PC19.3 | `I-4` exists and says a hook never changes a response | holds; the invariant is quoted in the proposal | an invariants list without I-4 |
| O19.4 | P19 / PC19.4 | the clauses name `REGISTERACTORAFTERHOOK`/`DISPATCHAFTERHOOKS` and their call site | holds; both are declared in `actorcore.js` and called in `mailactor.js` | a clause naming a function that is not there |
| O20.1 | P20 / PC20.1 | `RELAYOUT` appears in the message vocabulary | holds once F-4 is read and extended | a vocabulary without the type |
| O20.2 | P20 / PC20.2 | every provided name has a row | **a six-family table leaves the module's own names without a row** | `RELAYOUTSTATE`, `RELAYOUTRECORD`, `RELAYOUTTRIGGERTYPES` absent |
| O20.3 | P20 / PC20.4 | the section carries no algorithm narrative | holds; table plus one pointer paragraph | a prose walkthrough of the pass |
| O21.1 | P21 / PC21.1 | six sections exist in the stated order | holds by TR21.1 | a missing section |
| O21.2 | P21 / PC21.2 | the printed unit table matches the materialised parser | holds **conditionally** on P13 (premise, Q2) | a unit in the doc that the parser lacks |
| O21.3 | P21 / PC21.3 | the document states inline-style reading and unknown-unit behaviour | holds; two sentences with named subjects | a document silent on either |
| O21.4 | P21 / PC21.4 | the index row exists and the file exists | holds by Q3's same-cycle rule | an unindexed document |
| O21.5 | P21 / PC21.5 | `STYLE-WALKER.md` cites the real path | holds; `js/actors/renderactorstyle.js` | the `js/factory/` path surviving |

Twenty-two obligations.

## 3 — What this does not cover

No document was written. O17.5 and O20.2 are stated as they are because the first is a procedure whose text
depends on a read and the second is a coverage claim over a list this artefact does not hold verbatim;
O21.2 carries P13 as an explicit premise. Everything else is a predicate over text and symbols that the
cycle can check.
