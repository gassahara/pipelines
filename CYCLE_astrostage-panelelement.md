# CYCLE — astrostage-panelelement

Operating instructions for this run. Every iteration reads this file and the ledger beside it.

Supersedes: nothing found. The order to delete earlier BLUEPRINT/INSTRUCTIONS/EXECUTION artefacts was checked by
`ls -1 PLAN_* INST_* TRACE_* CYCLE_* LEDGER_*` in the tree root — no such file exists, so there was nothing to
delete and no destructive act was taken. (The re-sent order omitted that line; the check is recorded here so the
absence is a fact, not an omission.)

Governing frozen artefacts: `ANALYSIS_astrostage-panelelement-r2.md` (P1, P2), `FORMAL_…`,
`PROOF_…`, `REASONED_…`. This cycle materialises them and decides nothing semantic.

## 1 WHO WRITES WHAT

| mode | writes | never writes |
|---|---|---|
| BLUEPRINTS | `PLAN_*` — the task/subtask tree | source, scripts, JSON |
| INSTRUCTIONS | `INST_*` — one file's operation spec | source, scripts, JSON |
| EXECUTION | the change it makes, and the gate output | proposals, plans, a second instruction |

Executors are agents. The parent authors every instruction, re-runs CV/DA/CT itself, and writes the ledger row.
A child's report is an input, never a verdict.

## 2 THE SEQUENCE, PER FILE

```
PLAN     T1 (source) → T2 (doc, consumer-last: its paragraph names a symbol P1 creates)
INST     I-1.1 one region · I-2.1 one insertion
EXEC     executor agent applies the instruction; parent re-slices the span, re-parses, re-censuses, then closes
LEDGER   one row per instruction, appended
```

## 3 LEDGER

`LEDGER_astrostage-panelelement.md` — five columns, appended by the iteration that ran.

## 4 FILE STATE

| file | lines | bytes | sha256 | closes when |
|---|---|---|---|---|
| `js/factory/pipelinecompilers.js` | 441 (was 421) | 15498 | `8151aafc88c6d007591d1e4ee501a9df3df970a4a3188d2f9c980cbf67b0e737` (was `0bf1787f…`) | CLOSED — I-1.1 green, gates 1-4 green, gate 5 not yet verified |
| `docs/PIPELINE-AUTHORING.md` | 185 (was 175) | 9908 | `c47505fa6d4869a290e8243f56fb7428084a7ce09a35d803522d643c1b75e21c` (was `cf832269…`) | CLOSED — I-2.1 green, gates 1-4 green, gate 5 not yet verified |

## 5 GATES, IN THIS ORDER, EVERY INSTRUCTION

```
1 correctness  the span as it stands, compared byte-for-byte before any write
2 syntax       node --check on the staged copy; never recorded as green when it could not run
3 dataflow     top-level declaration inventory against the baseline (pipelinecompilers.js = 27)
4 contract     terminated-token census against the baseline
               baseline: mapoutputs(=1 wrapblockresult(=0 createpersistentelementwrapper(=1
               predicted: mapoutputs(=1 (same count, new arguments) wrapblockresult(=1 (+1)
               plus the no-regex gate: grep -c '\.replace(\|RegExp\|/\^' = 0 (baseline 0)
5 suite        no in-tree verifier and no package.json exist (checked: ls *.py package.json verify* → none),
               so gate 5 is recorded NOT YET VERIFIED for both files. The cross-file instrument this task
               actually has is the boot, which is class-B gate B4 and is run by the operator: the frontend,
               consumer unmodified, must advance past `astrostage`.
```

Gates 1-4 read one file. A gate that cannot run is recorded as such, never as a pass.

## 6 HALTS — exactly three

Unrecoverable error · a decision the artefacts do not settle · all tasks complete. A deviation inside a file is
recovered in the same cycle (re-slice, re-derive, re-run) and recorded as a deviation row — it is not a halt.

### 6a Reply shape

Inside this cycle the reply is the ledger row plus at most one line of deviation text.

## 7 REMAINING WORK, IN ORDER

| id | file | proposal | subtask | depends on |
|---|---|---|---|---|
| T1.1 | `js/factory/pipelinecompilers.js` | P1 | seam region 389-391 | — |
| T2.1 | `docs/PIPELINE-AUTHORING.md` | P2 | insert paragraph after §7's last sentence | T1.1 verified (its text names `output-carrier-not-object`) |
| B4 | frontend boot | P1/P2 | gate | operator |

## 8 THE NEXT ACT

T1.1 on `js/factory/pipelinecompilers.js`, sha `0bf1787f…`, 421 lines, span 389-391.
