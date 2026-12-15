# CYCLE_stage-triggers

Operating instructions for this run. One document; every iteration reads it and the ledger beside it.

Supersedes: no earlier PLAN_* or INST_* exists for this scope (probed by exact path: none). Frozen semantic authority: `ANALYSIS.md` + `terms_stage-triggers.txt` (hashes in `FREEZE_stage-triggers.md`).

## 1 WHO WRITES WHAT

| mode | writes | never writes |
|---|---|---|
| BLUEPRINTS | `PLAN_stage-triggers.md` — the task/subtask tree | source, scripts, JSON |
| INSTRUCTIONS | `INST_stage-triggers_<NN>.sh` — one file's operation spec, one per iteration | source, generators |
| EXECUTION | applies the one bash file, the change it makes, `TRACE_stage-triggers.md`, ledger rows | proposals, plans, a second instruction |

Standing order from the user (every instruction): correctness verification, dataflow audit, contract verification — gates 1, 3, 4 are present in every `INST_*.sh` regardless of its plan row; gates 2 (syntax) and 5 (suite/existing checks) as defined below.

## 2 THE SEQUENCE, PER FILE

```
BLUEPRINTS   subtasks, ranges, invariants, gates      → PLAN_stage-triggers.md
INSTRUCTIONS one bash file per blueprint subtask      → INST_stage-triggers_01.sh …
EXECUTION    bash INST_…; gates 1-4 on staged copy, single mv, readback, sha, ledger row
LEDGER       rows appended; file state updated
```

## 3 LEDGER

`LEDGER_stage-triggers.md` (markdown, hand-kept, appended every iteration).

| # | PROPOSAL | TASK | SUBTASK | INSTRUCTION | SCRIPT | file | sha before → after | lines | exit |
|---|---|---|---|---|---|---|---|---|---|

File state is in §4 of this document, updated in the same act as the ledger row.

## 4 FILE STATE

| file | lines | sha | state | closes when |
|---|---|---|---|---|
| `js/factory/blockcompilerstriggers.js` | 91 | 20a61e92eee8224b73fd0fc32e5e00b4b0912a139c4303a991584116e69789af | CLOSED INS-01 gates 1–4 green | — |
| `js/bootloader.js` | 634 | b07051a5241a97ffc7273836115bfc99d7566a29bfb96eef13f174c22903f928 | CLOSED INS-02 gates 1–4 green | — |
| `js/actors/renderactorprimitives.js` | 226 | d62c081ff60d218f2009832b477e965c62719461312ae9c44c9264c02c98a560 | CLOSED INS-03 gates 1–4 green | — |
| `js/actors/renderactorevents.js` | 186 | 30dc17eb348c3088d9978576843b1b4494fe41b0e97bf2734a95d293d8697999 | CLOSED INS-04 gates 1–4 green | — |
| `js/actors/renderactorhandlerio.js` | 400 | 8030c94c2e38d4eb25f43cd3e407e597cee5d11e0472844abb0a9b6e73c28146 | CLOSED INS-05 gates 1–4 green | — |
| `js/actors/renderactor.js` | 283 | 14765fadf4bc0e1c2bba5abb25243133f73262e00b2350a65be786c57a6fb873 | CLOSED INS-06 gates 1–4 green | — |
| `js/actors/hypervisoractor.js` | 470 | b0d4cb1e55b31d524fd27cb67c7de738c861bb139f4c6bdcf1f3626e2730a098 | CLOSED INS-07 gates 1–4 green | — |
| `js/factory/pipelineorchestration.js` | 583 | 72c2ef245ec5577a083605f0c82fdba19f26952c9fe9f5d3af8dc97e88444b03 | CLOSED INS-08 gates 1–4 green | — |
| `js/typesystem.js` | 434 | 1e5f532366713f4204f8c2514fe0e304dff84a9d4d4e3fdd6e200699c218461f | CLOSED INS-09 gates 1–4 green | — |
| `docs/DEV-ACTORS-RENDER.md` | 614 | e7a0e097d38dd0b31ab8dd1de1662648765a0a35f310868b3cb830b49b9b8464 | CLOSED INS-10 | — |
| `docs/SYSTEM-MAP.md` | 253 | d45cb75999acd1fe4faa33a43ea1c07156f8313aa6befd4da8242a877208b691 | CLOSED INS-11 | — |
| `docs/DEV-DECLARATION.md` | 727 | e87e6453a6183a7643bf6249e842781e500dce62882e2b6f984cc9868d82ec36 | CLOSED INS-12 | — |
| `docs/DEV-BOOTSTRAP.md` | 99 | 53441fc584b9cce8781fae89d75c26b1ab1eaab0bd03eacdaff2db798c91d900 | CLOSED INS-13 | — |
| `docs/COMPILER-PIPELINE.md` | 302 | 02668033725e81a57aff3704071dd9c01799fdf2fdc984644aebd1278cfeb7fe | CLOSED INS-14 | — |
| `docs/DEV-COMPILERS.md` | 361 | e25e89dc0ce8421f3db966db5c70f362e1b8e47148f9caf7a06fef24c4a6553e | CLOSED INS-15 | — |
| docs S1 set (6 files) | 6 files | — | CLOSED (all rows above) | cycle complete |

## 5 GATES, AS BASH, IN THIS ORDER

1 correctness — `sha256sum "$F"` equals EXPECTED_SHA256; boundary lines `cmp`'d against literal anchors (`awk 'NR==N'`); span sliced from disk and compared.
2 syntax — `node --check` on staged copy keeping `.js` suffix.
3 dataflow — top-level declaration inventory (column-0 `function `/`var ` names+kind): before vs staged; expected added/removed list.
4 contract — terminated-token census on the staged file vs baseline with predicted delta (terminated tokens, `grep -oF`).
5 suite — project verifier: no independent project verifier exists in this tree (docs/README §Source tree; framework loaded only in a browser); recorded NOT RUN, with the instruction's own postconditions as the only static evidence.

## 6 HALTS — exactly three

Unrecoverable error · a decision the artefacts do not settle · all tasks complete. Capacity measured with `/context` when available; not asserted here.

## 7 REMAINING WORK, IN ORDER

| id | file | proposal | subtask | depends on | state |
|---|---|---|---|---|---|
| T1 | js/factory/blockcompilerstriggers.js (new) | P1 | T1.1 | freeze | CLOSED INS-01 |
| T2 | js/bootloader.js | P8c, P1b | T2.1 | T1 | CLOSED INS-02 |
| T3 | js/actors/renderactorprimitives.js | P3 | T3.1 | — | CLOSED INS-03 |
| T4 | js/actors/renderactorevents.js | P4 | T4.1 | T1 | CLOSED INS-04 |
| T5 | js/actors/renderactorhandlerio.js | P2a, P5, P8a | T5.1 | T1, T3, T4 | CLOSED INS-05 |
| T6 | js/actors/renderactor.js | P8b | T6.1 | T5 | CLOSED INS-06 |
| T7 | js/actors/hypervisoractor.js | P6 | T7.1 | — | CLOSED INS-07 |
| T8 | js/factory/pipelineorchestration.js | P2b | T8.1 | T1, T5 | CLOSED INS-08 |
| T9 | js/typesystem.js | P9 | T9.1 | T1 | CLOSED INS-09 |
| T10 | docs S1 set | P1–P8 contract break refresh (CB1, CB2, CB3, CB6, CB10, CB12) | T10.1–T10.6 | T1–T9 | CLOSED INS-10..15 |

## 8 THE NEXT ACT

Cycle complete (halt 3): T1–T15 instructions ran with gates 1–4 green, node --check on all 9 S0 files, frozen semantic hashes verified. No next instruction. Residual notice CB12 (doc line citations in earlier doc sections) is recorded in each doc and the ledger.
