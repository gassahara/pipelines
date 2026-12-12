# REASONER — relayout crash and context (P13, P14, P15, P16, P22)

Method: each obligation is restated, instantiated on the smallest witness, searched for a counterexample,
checked against the transformation rules and the invariants, and only then given a verdict. `UNDECIDABLE`
is never treated as proven.

## 1 — Iteration 1

| id | verdict | witness or reason |
|---|---|---|
| O13.1 | PROVEN | TR13.3 with D13.1's three instantiations (500, 800, 80/120) |
| O13.2 | PROVEN | the third parameter is the only viewport the rules read (D13.2) |
| O13.3 | PROVEN | TR13.4 replaces the throw with `NOTFINITE` for every unit outside the table |
| **O13.4** | **VIOLATION** | see §2 |
| O13.5 | PROVEN | the four new keys are disjoint; existing factors are unary/binary and ignore the third argument |
| O13.6 | PROVEN | the parameter is trailing and optional; the two-argument call site is unchanged |
| O14.1 | PROVEN | TR14.1 replaces the escape with `EMPTY` |
| O14.2 | PROVEN | the guard is entered only on a throw (D14.3) |
| O14.3 | PROVEN (under an assumption) | `convergeloop`'s contract, unread lines 1-99; stated as an assumption, checked only by criterion (b) |
| O15.1 | PROVEN | TR15.1 for all five stages |
| O15.2 | PROVEN | the wrapper is entered only on a throw (D15.3) |
| O15.3 | PROVEN | the declined row carries `SKIPPED` naming the stage |
| O15.4 | PROVEN | TR15.3 around the frame runner |
| O16.1 | PROVEN | TR16.1; the env is returned unchanged (D16.2) |
| O16.2 | PROVEN | TR16.2 |
| O16.3 | PROVEN | the gate is in the hook, not in the handler (D16.3) |
| O16.4 | PROVEN | TR16.1; nothing is scheduled, so nothing runs |
| O22.1 | PROVEN | one resolution site (D22.2) |
| O22.2 | PROVEN | TR22.3 with D22.1's scrollbar counterexample |
| O22.3 | PROVEN | TR22.1 + `RELAYOUTCONTEXTFROMPIN` returns the same key set |
| O22.4 | PROVEN | the fallback is the current code (D22.4) |
| **O22.5** | **VIOLATION** | see §2 |
| O22.6 | PROVEN | trailing optional parameter |

Twenty-two PROVEN (one under a stated assumption), two VIOLATION.

## 2 — The two violations, with their counterexamples

**O13.4 — the finite guard does not reach the shorthand path.** Instantiate: an element carrying
`style="margin: 1vw 2px"` on a document where `parselength` returns `NOTFINITE` for `1vw` under the old
table. `SUBUILDLAYOUTPROPERTYMAP` (`renderactorstyle.js:311-318`) calls `parseshorthandlengths`, which
returns `{top: NOTFINITE, right: 2, …}`, and the caller assigns `props.margintop = sh.top` behind an
`if (sh)` guard that is *true*. The per-property guard added by P13 never runs for the shorthand, so
`props.margintop` is `NOTFINITE`, `availablewidth` becomes `NOTFINITE` (`:319-324`), and PC13.5 fails.
The proposal's guard covers one of the two routes into the map.

**O22.5 — the overflow stage receives a number, where the claim says an object.** Instantiate: the call
`LCCORRECTOVERFLOWDOC(ROOT, CTX.VIEWPORTWIDTH, {}, SC)` (`renderactorlayout.js:282`, as materialised).
The claim is that every stage receives the identical context; this one receives a scalar, so criterion (c)
is unsatisfiable as written and TR22.3 is false for `s = overflow`.

## 3 — Return to ANALYSIS and what changed

Both went back to ANALYSIS (Q13, Q14 in `ANALYSIS_RELAYOUT_BOOTCRASH.md` §12):

- **Q13** — `parseshorthandlengths` returns `null` when any component is non-finite, so the caller's
  existing `if (sh)` guard keeps the four properties at their defaults. `FORMAL_RELAYOUT_CRASH_P13.md`
  gains TR13.6 and derivation D13.5, and PC13.5 is restated to name **both** routes into the map.
- **Q14** — the pass resolves one viewport value `VP = { WIDTH, HEIGHT }` at entry and passes `VP` to
  every stage, overflow's second parameter included. `FORMAL_RELAYOUT_CRASH_P22.md`'s TR22.3 is restated as
  two values (context for the measurements, viewport for the stages), and P22's criterion (c) names both.

Grammars re-checked after the amendment: P13 and P22 `BNF CHECK: PASS`, exit 0 (EXTERNALLY-EXECUTED).

## 4 — Iteration 2

| id | verdict | reason |
|---|---|---|
| O13.4 | PROVEN | TR13.6 closes the shorthand route; PC13.5 now holds on both paths (D13.5) |
| O22.5 | PROVEN | TR22.3 restated over `VP`; overflow receives the same object as the other four |
| all others | PROVEN | unchanged; no amendment touched their premises |

Twenty-four of twenty-four PROVEN, one (O14.3) carrying a stated assumption.

## 5 — Evidence

- `LLM-EVALUATED`: every verdict and derivation, with the smallest witness instantiated for each violation.
- `EXTERNALLY-EXECUTED`: `bnf_check.py` — five runs before the amendment (P13, P14, P15, P16, P22; all
  exit 0, PASS; 28 term mappings) and two after (P13, P22; exit 0, PASS).
- Nothing executed the pass, the corrections, or the parser. No verdict here rests on a run.

## 6 — Freeze

No ledger exists for this scope, so the freeze is artefact identity plus hash, verified by `sha256sum -c`
over `FREEZE_RELAYOUT_CRASH.sha256`:

```
3b84ca3a4148f0ed4430f0ae54f99918a152ac13192520cd47f1247775f2a4c1  ANALYSIS_RELAYOUT_BOOTCRASH.md
1d1cdae9601f2b7932ebf9cfbe56b8d70778b595320cc2c12ae9e774d8d18db6  FORMAL_RELAYOUT_CRASH_P13.md
17f365ca1e14c94fe3045e8aaac738872e321e3bd094f7285022df886888bf36  FORMAL_RELAYOUT_CRASH_P14.md
83cfd0bdd51871b77999290de43c3b1b147ef19de58b59e106d172562368c086  FORMAL_RELAYOUT_CRASH_P15.md
1d82aaa8532df806e2a823726c0e61c18bddcd36dd1cf49ae0df74614ebe90bb  FORMAL_RELAYOUT_CRASH_P16.md
6fcd5ff0da87b08692c1c705e933bc54e6ff2baf0e0437aac87b4e4d52c4bc9c  FORMAL_RELAYOUT_CRASH_P22.md
b31c4be11d69a5e8eb942b08efdd5889e4f3dc6ae9aacaf1535e5942b3ef82fc  terms_P13.txt
0fbebcc5114711a8cbdcc4021477c1b7e4bca0c6f38bceb6e0ad718daf68d45f  terms_P14.txt
78ac4d39c578b0cc7b5e1ecfea01333b01ae5b6347716f79d21fd9aee3fb3bdc  terms_P15.txt
989d89d0f5b5d4b7e01e04949170da1a13c6f29a6a7dd5aaf4d290a7ea542452  terms_P16.txt
1fc6a6e97c36764ad1e59b9ef2111d8093065148aadd5ff0374e3dc1e3ae50d7  terms_P22.txt
0b840bb591307086dffc7230089b4cc3f251c81bf3beafceef29b0e06e421214  PROOF_RELAYOUT_CRASH.md
```

The digests were taken **after** Q13/Q14 amended the artefacts, so they describe the frozen state. The
iteration-1 verdicts stand as text above — the trail is the record, not a second hash.

## 7 — Residues carried into the freeze

1. **`convergeloop` is unread** (`renderactorcorrections.js:1-99`): O14.3 rests on its contract, and the
   acceptance criterion is the check that would settle it in the cycle.
2. **`document.readyState` is a proxy** for "assembled" (P16 §6). It is sufficient to decline; it is not a
   proof that the document is complete.
3. **P17-P21 (documentation) are outside this freeze**, per Q12, because their subject is the code these
   five proposals produce.
4. **The `relayout-wiring` freeze is untouched**: P13-P22 are new proposals, none amends P6-P12, and
   `FREEZE_RELAYOUT_WIRING.sha256` still verifies.
