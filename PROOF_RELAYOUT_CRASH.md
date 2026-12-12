# PROOF-GENERATION — relayout crash and context (P13, P14, P15, P16, P22)

Method: each obligation states what must hold, the result expected if the proposal is right, and the
counterexample condition that would falsify it. Nothing here executes the program.

## 1 — Grammar validation (EXTERNALLY-EXECUTED)

```
python3 .../modes-governance/scripts/bnf_check.py FORMAL_RELAYOUT_CRASH_P<n>.md --terms terms_P<n>.txt
```

| proposal | exit | result | term mappings | cycles flagged (all justified in the FORMAL) |
|---|---|---|---|---|
| P13 | 0 | `BNF CHECK: PASS` | 7 | `<number>`, `<unknownrest>` |
| P14 | 0 | `BNF CHECK: PASS` | 5 | `<number>` |
| P15 | 0 | `BNF CHECK: PASS` | 5 | `<number>` |
| P16 | 0 | `BNF CHECK: PASS` | 5 | `<number>` |
| P22 | 0 | `BNF CHECK: PASS` | 6 | `<distribution>`, `<number>`, `<wordrest>` |

28 term mappings, all resolving to symbols defined in their own grammar.

## 2 — Obligations

| id | from | obligation | expected result | counterexample condition |
|---|---|---|---|---|
| O13.1 | P13 / PC13.3 | `vw`, `vh`, `vmin`, `vmax` resolve against the supplied viewport | holds by TR13.3 | a viewport unit returning the reference instead of the axis |
| O13.2 | P13 / PC13.1 | no parse reads `document` | holds; the third parameter is the only source | a `document` reference inside `parselength` |
| O13.3 | P13 / PC13.2 | the parser is total over strings | holds by TR13.4 | any input for which it throws |
| O13.4 | P13 / PC13.5 | the property map never holds a non-finite length | **the property loop's guard does not cover the shorthand path** | a shorthand (`margin`, `padding`) carrying an unknown unit |
| O13.5 | P13 / INV13.1 | existing units return the same numbers | holds; the new entries are disjoint and the factors ignore the third argument | a unit whose result changes |
| O13.6 | P13 / INV13.2 | `parseshorthandlengths` keeps working with two arguments | holds; the parameter is optional | a call that breaks |
| O14.1 | P14 / PC14.1 | a throwing build is contained | holds by TR14.1 | a throw leaving the stage |
| O14.2 | P14 / PC14.2 | a clean document yields the same candidates | holds; the guard is entered only on a throw | a candidate list that changes |
| O14.3 | P14 / PC14.3 | an empty map means "no candidates", and the loop terminates | holds under `convergeloop`'s stated contract (§6) | a loop that continues on an empty list |
| O15.1 | P15 / PC15.1 | every stage is contained | holds by TR15.1 | a stage that escapes |
| O15.2 | P15 / PC15.2 | a stage that returns normally is unchanged | holds; the wrapper is entered only on a throw | a drifted row on the success path |
| O15.3 | P15 / PC15.3 | a failure is visible in the report | holds; `SKIPPED` names the stage | a failure reported as success |
| O15.4 | P15 / PC15.4 | the frame can never see an escape | holds by TR15.3 | an uncaught error from a scheduled pass |
| O16.1 | P16 / PC16.1 | a boot write declines and leaves the env unchanged | holds by TR16.1 | a schedule created while `loading` |
| O16.2 | P16 / PC16.2 | a post-ready hook schedules | holds by TR16.2 | a message after `interactive` that schedules nothing |
| O16.3 | P16 / PC16.4 | the explicit command is ungated | holds; the gate is in the hook | a `relayout` command declined by readiness |
| O16.4 | P16 / PC16.3 | nothing runs on a boot write | holds by TR16.1 | a pass whose trigger is a loader write |
| O22.1 | P22 / PC22.1 | one context resolution per pass | holds by TR22.2 | two `RELAYOUTCONTEXT` calls in one pass |
| O22.2 | P22 / PC22.2 | BEFORE and AFTER share a denominator | holds by TR22.3 | a scrollbar changing `clientWidth` between the two |
| O22.3 | P22 / PC22.3 | a pinned message reports the pinned dimensions | holds by TR22.1 | a report whose `CONTEXT` disagrees with the pin |
| O22.4 | P22 / PC22.4 | the unpinned path is unchanged | holds; the fallback is the current code | any difference on the default path |
| O22.5 | P22 / criterion (c) | every stage receives the identical context object | **the overflow stage receives a number, not the context** | `LCCORRECTOVERFLOWDOC(ROOT, CTX.VIEWPORTWIDTH, …)` |
| O22.6 | P22 / INV22.3 | a stage that derives nothing accepts and ignores the argument | holds; the parameter is trailing and optional | a stage that breaks on the extra argument |

Twenty-four obligations across five proposals.

## 3 — What this does not cover

Nothing here ran. O13.1's arithmetic and O22.2's scrollbar consequence are metatheory; O14.3 rests on
`convergeloop`'s contract in `renderactorcorrections.js:1-99`, which this analysis did not read and states
as an assumption. O13.4 and O22.5 are stated so that their mechanism gaps are visible to REASONER.
