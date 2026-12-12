# REASONER — documentation (P17-P21)

Method: restate, instantiate on the smallest witness, search for a counterexample, check the postcedent
against the rules and the invariants, then verdict. `UNDECIDABLE` is never treated as proven.

## 1 — Iteration 1

| id | verdict | witness or reason |
|---|---|---|
| O17.1 | PROVEN | the row is the whole repair; `relayout` is dispatched and absent |
| O17.2 | PROVEN | §4's replacement states the union (TR17.2) |
| O17.3 | PROVEN | the sentences name `DOMQUERYCOMMANDREGISTRY`, `idexempt`, `setterreqs`, all declared |
| O17.4 | PROVEN | the row is added after the existing twelve |
| O17.5 | PROVEN (as a procedure) | the text is a read step; the obligation is that the read happens in-cycle, which the instruction requires |
| O18.1 | PROVEN | two additions, both naming existing symbols |
| O18.2 | PROVEN | the nine clauses are fixed by the BNF |
| O18.3 | PROVEN | `RELAYOUT`, `RELAYOUTOPTIONS`, `relayout` all exist |
| O18.4 | PROVEN | the guards appear only as effects (`DECLINES`) |
| O19.1 | PROVEN | TR19.1 yields 8 and 9, and the ordinals are unique by construction |
| O19.2 | PROVEN | the five clauses are the ones an author cannot infer (D19.2) |
| O19.3 | PROVEN | `I-4` is quoted in the proposal and lands with the renumber |
| O19.4 | PROVEN | both functions are declared in `actorcore.js`; the call site is `mailactor.js:131-152` |
| O20.1 | PROVEN | `RELAYOUT` is a registered type in `messageregistry.js` |
| **O20.2** | **VIOLATION** | see §2 |
| O20.3 | PROVEN | table plus one pointer paragraph |
| O21.1 | PROVEN | TR21.1's six sections |
| O21.2 | PROVEN (conditional) | on P13, as stated in the premise |
| O21.3 | PROVEN | two sentences whose subjects are `SUBUILDLAYOUTPROPERTYMAP` and `parselength` |
| O21.4 | PROVEN | Q3 puts the index row in the same cycle |
| O21.5 | PROVEN | the path is a single correction with the file's real location |

Twenty-one PROVEN (one conditional, one procedural), one VIOLATION.

## 2 — The violation

**O20.2 — a six-family table does not cover the module's own names.** Instantiate: the manifest row
declares the module's `provides`; those names include the state, the record, the trigger set, the message
type and the schedule entry points. A table keyed by the six families I proposed — pass, measure, fit,
guard, schedule, report — has rows for the *functions the pass calls* and none for `RELAYOUTSTATE`,
`RELAYOUTRECORD` or `RELAYOUTTRIGGERTYPES`, which are exactly the names a boot failure reports as missing.
The coverage claim is therefore false against the list it claims to cover, and the section would have
shipped looking complete.

## 3 — Return to ANALYSIS and what changed

Q6 in `ANALYSIS_RELAYOUT_DOCUMENTATION.md` §12: the table is keyed by the manifest row's `provides` list,
one row per name, with families as a reading aid rather than the skeleton. P20's INTENDED CHANGE was
replaced accordingly and `FORMAL_RELAYOUT_DOC_P20.md` gained TR20.2 and PC20.2 in that form; the grammar was
re-checked after the edit (`BNF CHECK: PASS`, exit 0, EXTERNALLY-EXECUTED).

A second, smaller correction in the same pass: P19's start-symbol sentence now names `<invariant>` as the
Kleene closure the checker flagged, instead of describing it in prose.

## 4 — Iteration 2

| id | verdict | reason |
|---|---|---|
| O20.2 | PROVEN | keyed by `provides`, one row per name; enforcement is reading the list at edit time, which the instruction requires |
| all others | PROVEN | unchanged; no amendment touched their premises |

Twenty-two of twenty-two PROVEN, one conditional on P13 and one procedural.

## 5 — Evidence

- `LLM-EVALUATED`: every verdict and derivation, with the smallest witness instantiated for the violation.
- `EXTERNALLY-EXECUTED`: `bnf_check.py` — five runs (P17-P21, all exit 0, PASS, 22 term mappings) and one
  re-run after the P20 amendment (exit 0, PASS).
- No document was written; no verdict here rests on a run.

## 6 — Freeze

Artefact identity plus hash, verified with `sha256sum -c FREEZE_RELAYOUT_DOC.sha256` (no ledger exists for
this scope):

```
17bd82f0dd75e9f2c0e8956a762d5f90ef2863b7663756e0376602bed277237a  ANALYSIS_RELAYOUT_DOCUMENTATION.md
01fbfbe14eda4fa14e370ab519b25b1627621aff140f709a47597ee401383950  FORMAL_RELAYOUT_DOC_P17.md
004604844d867aeda03ffba3de7e95254603a5bdf62376cf77ba9cad1be746f6  FORMAL_RELAYOUT_DOC_P18.md
085d8f029d4d0f3288a17928816b85a60e4c95a0af8276e98abcedde39be2134  FORMAL_RELAYOUT_DOC_P19.md
ee70f75bdb02139de915a050439de49a0656bcbc38670fd35f1b0c4e643ed090  FORMAL_RELAYOUT_DOC_P20.md
c1ffbb2cecfb0a783d6050b6bb216f4aef0726d4a6e05e2746d53887b2e8d896  FORMAL_RELAYOUT_DOC_P21.md
3032daba9e881728216f2a2506d083bbcce7b4195b8ac1d36d0d42401e8ba6d8  terms_P17.txt
ceebba41412d4c5284025a4181bba1ba0baabb12fdd90c1809388c916104a032  terms_P18.txt
dc2b82b7b68bcf6635df6a6dc5e5b2124d7be0bb3cebd267ec04d92c37d38c4a  terms_P19.txt
770983b9f9da20c03241b88338ac05e50c052f2f190ef38dd2abcd4f91e91e01  terms_P20.txt
e1b9f01831d8e07f3c486a91a1a54f18da44f6e2b62f59afe1fca44a77c85c2b  terms_P21.txt
6bf9213ba5490aedd9c15a283248a0733f5f77ef2341d51f40d81ff0f1c645af  PROOF_RELAYOUT_DOC.md
```

## 7 — Residues

1. **P21's unit table is conditional on P13** — written before it lands, the document would print eleven
   units and a throw.
2. **P20's section number is derived at edit time**; this cycle knows only that F-4 exists and the file
   runs to 460 lines.
3. **P17's replacement sentence for `settransformations`** comes from a read in the cycle, not from here.
4. **Ordering, not independence.** The three freezes are separate artefacts, but only the first is
   free-standing. The crash order amends functions the wiring order created — `RELAYOUTAPPLYFIT`,
   `RELAYOUTAPPLYROW`, `RELAYOUTTYPE` and the record invalidation all exist because that cycle landed — and
   the documentation order describes what the crash and wiring orders produce. The chain is
   wiring → crash → documentation: each freeze is valid on its own, and each materialisation depends on the
   one before it. A freeze whose subject is an amendment cannot be materialised before the freeze whose
   subject is the code it amends.
