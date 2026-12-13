# CYCLE — pane measure root (BLUEPRINT-EXECUTION-CYCLE)

Scope: materialise P1-P5 from `ANALYSIS_PANE_MEASURE_ROOT-r2.md` into three files.
Mode of this run: BLUEPRINT-EXECUTION-CYCLE. Steps are named as steps (FILE 1 BLUEPRINTS, FILE 1 INSTRUCTIONS, FILE 1 EXECUTION), never as a mode transition.
Reset executed before this document: the previous iterations' BLUEPRINTS / INSTRUCTIONS / EXECUTION artefacts were deleted in one act (§0). See TRACE, "reset".

## Roster

| order | file | proposals | line ceiling | pre-image lines |
|---|---|---|---|---|
| 1 | `js/actors/renderactorhandlercontainers.js` | P3, P2.2, P2.1, P1, P5 | 1 000 | 991 |
| 2 | `js/factory/blockcompilerscontainers.js` | P4.1 | none stated | 190 |
| 3 | `astro/frontend/pipelines/astro-panels.js` | P4.2 | none stated | 155 |

File 1 closes the reported failure. Files 2-3 are additive and may not start until file 1 is green.

## Per-file sequence

```
read whole file  →  resolve the file's instructions  →  apply each operation descending by line
→  construct and verify the complete resulting file  →  gates 1-4  →  close file  →  next file
```

## Ledger columns

`PROPOSAL | TASK | SUBTASK | INSTRUCTION | SCRIPT | file | lines before → after | exit`

## File-state table

| file | state |
|---|---|
| `js/actors/renderactorhandlercontainers.js` | APPLIED — 999 lines, parse green, gates 1-4 green |
| `js/factory/blockcompilerscontainers.js` | APPLIED — 191 lines, parse green, gates 1-4 green |
| `astro/frontend/pipelines/astro-panels.js` | APPLIED — 156 lines, parse green, gates 1-4 green |
| deployment of `js/` to the loaded base | PENDING — the operator's act (no git, no sync from this side) |
| the app's boot | PENDING — the operator's act; decides AC12-AC14 |

## Gate order, every operation

1. **correctness** — the span byte-for-byte as it stands before the write.
2. **syntax** — `node --check` on the complete resulting file.
3. **dataflow** — top-level declaration inventory before → after; every new name traced to its own file, every consumed name traced to a declaration that loads earlier.
4. **contract** — arity and name census: every caller of a changed signature updated; `provides` / `requires` matched against what the manifest states.
5. suite — no project verifier exists in either tree; the five-gate row for file 1 records that gap rather than inventing one.

## Halts

1. Unrecoverable: a span that is not on disk, a parser refusal that is not a typo, a proposal that cannot be materialised as written.
2. Cannot continue without the user: deleting a file, a change outside the roster, a path that does not resolve.
3. All tasks complete: three files closed, gates green, trace and ledger written.

A resolvable deviation is not a halt: it is recorded with its path (EXECUTION / BLUEPRINT / ANALYSIS) and repaired in the same cycle.

## Remaining work

Files 1-3 (this run). Deployment and the boot are the operator's, by standing instruction: no git, no sync, no browser automation from this side.

## First act

FILE 1 BLUEPRINTS.
