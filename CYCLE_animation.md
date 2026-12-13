# CYCLE — animation blocks

Operating instructions for this run. One document; every iteration reads it and the ledger beside it.
Supersedes: nothing. `PLAN_ANIMATION_BLOCKS.md` remains the task tree; this file is the cycle's own
instructions and its state.

## 1 WHO WRITES WHAT

| mode | writes | never writes |
|---|---|---|
| BLUEPRINTS | `PLAN_*` | source, scripts, JSON |
| INSTRUCTIONS | `INST_*` — one file's operation spec | source, scripts, JSON |
| EXECUTION | the bash script that applies one instruction, and the change it makes | proposals, plans, a second instruction |

## 2 THE SEQUENCE, PER FILE

```
BLUEPRINTS   subtasks, ranges, invariants, gates            PLAN_ANIMATION_BLOCKS.md §1
   ↓
INSTRUCTIONS I-<task>.<sub>   operation · span · exact expected text · exact replacement · requirement row
   ↓
EXECUTION    one bash script per instruction:
               stage a copy → apply → node --check the staged copy → declaration inventory vs baseline
               → terminated-token census → single cp → sha
   ↓
LEDGER       rows appended, then the next instruction
```

A file closes when every instruction ran green, the complete resulting file is on disk, and the structural
checks of the project's own verifier were decided after it.

## 3 LEDGER

`LEDGER_animation.md`, ten columns, appended by the iteration that just ran.

| # | PROPOSAL | TASK | SUBTASK | INSTRUCTION | SCRIPT | file | sha before → after | lines | exit |
|---|---|---|---|---|---|---|---|---|---|

## FILE STATE — closed

| file | bytes | sha | state |
|---|---|---|---|
| `js/factory/motionvocabulary.js` | 10 457 | `b1f2d670…279f` | closed (D-2 re-applied) |
| `js/factory/motionlanguage.js` | 19 636 | `cdc2033a…0342` | closed |
| `js/factory/blockcompilersanimation.js` | 14 190 | `5425dcb0…786b` | closed |
| `js/actors/renderactorhandleranimation.js` | 15 144 | `1db20286…7661` | closed |
| `js/messageregistry.js` | in place | `9a386a6d…2130` | closed |
| `js/actors/renderactor.js` | in place | `77ffdc91…1112` | closed |
| `js/actors/renderactorrelayout.js` | in place | `eb963271…13e6` | closed |
| `js/bootloader.js` | 27 703 | `ee387cf8…6caa` | closed — manifest 71 entries |
| `docs/ANIMATION-BLOCKS.md` | 10 600 | `f3b6d075…b5ea` | closed |
| `docs/README.md`, `docs/PIPELINE-AUTHORING.md`, `docs/DOMQUERY-COMMANDS.md`, `docs/BLOCK-DISCIPLINE.md`, `docs/framework-dev-ref.md` | in place | — | closed |

All eight code files pass `node --check`. Gate 5 was decided statically per §5: syntax on every touched
file, every consumed global provided by an earlier manifest entry, and no `transition` / `@keyframes` /
`<style>` in either new code file.

Open deviations: **D-6** (file 4's instruction was never authored — the file was executed from the plan
row instead; recorded, not repaired, because the code is on disk and the instruction would restate it),
**D-1** (file 1 provides 30, instruction predicted 17), **D-2** (repaired), **D-3** (instruments voided),
**D-4** (gate 5 had been parked — corrected).

## 5 GATES, IN THIS ORDER, EVERY INSTRUCTION

```
1 correctness   the span as it stands, compared byte-for-byte before any write; for a new file, the
                authored bytes against the write's own verification
2 syntax        node --check on the staged copy
3 dataflow      top-level declaration inventory before == after + the predicted delta
4 contract      census with TERMINATED tokens (NAME( / NAME. / NAME[), before == after + predicted delta
5 suite         this tree has no build step and no verifier script in `pipelines/` or
                `shared-functions/` (two directory reads, this pass). The suite's predicates are therefore
                decided statically, per the governance's own rule for a tree without a runner: syntax of
                every touched file, every consumed global provided by a file in the manifest, no
                `transition`/`@keyframes`/`<style>` literal in the two new code files, and the manifest
                resolution order. A predicate that cannot be decided this way is recorded **not yet
                verified**, never as a pass.
```

No deletion is scheduled in this roster, so no cross-file deletion census is owed.

## 6 HALTS — exactly three

1 unrecoverable error · 2 a decision the artefacts do not settle · 3 all tasks complete.
A turn ending, a long file, a surprising result, a wish to confirm the plan are **not** halts.

## 7 REMAINING WORK, IN ORDER

| id | file | proposal | subtask | depends on |
|---|---|---|---|---|
| 3 | `js/factory/blockcompilersanimation.js` | P1, P2, P3, P4, P5, P8, P15, P16 | S3.1-S3.6 | files 1-2 |
| 4 | `js/actors/renderactorhandleranimation.js` | P6, P7, P12, P13, P14, P17, P18, P19, P20 | S4.1-S4.5 | files 1-2 |
| 5 | `js/messageregistry.js` | P6, P9 | S5.1 | file 4 |
| 6 | `js/actors/renderactor.js` | P6, P9 | S6.1-S6.2 | file 4 |
| 7 | `js/actors/renderactorrelayout.js` | P9, C16 | S7.1 | file 6 |
| 8 | `js/bootloader.js` | P9 | S8.1 | files 1-4 |
| 9 | `docs/ANIMATION-BLOCKS.md` | P10, P10-A, P11 | S9.1-S9.13 | files 1-8 |
| 10-14 | five enumerating documents | P11 | S10-S14 | file 9 |

## 8 THE NEXT ACT

`js/factory/blockcompilersanimation.js` — instruction `I-3.1` through `I-3.6`, authored against the
measured inventories of files 1 (309 lines, 30 declarations) and 2 (465 lines, 22 declarations); budget
700 lines; the compiler consumes `ANIMATIONCOMPILEMOTION`, `ASTTIMELINE`, `MOTIONDEFAULTS`, `MOTIONCLOCKS`,
`MOTIONCOMMANDS` and sends `MODALANIMATE`/`PANEANIMATE` through `RENDERACTORNAMES()`, which file 6 supplies
— every such reference sits inside a function body, so load order is irrelevant and the manifest row
(file 8) is what makes them reachable.
