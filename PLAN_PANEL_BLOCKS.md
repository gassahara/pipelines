# PLAN — panel handles and reflective objects

Source of truth: `ANALYSIS_PANEL_SPEC.md` + `_R2` + `_R3`; `FORMAL_PANEL_PROTOCOL.md` + `_R2`;
`PROOF_PANEL_PROTOCOL.md` + `_R2` + `_R3`. Nothing here may exceed those; where this plan is silent, they govern.

## 1 ROSTER — consumer-last, 14 rows

| # | file | P-rows it lands | budget | subtasks | depends on |
|---|---|---|---|---|---|
| 1 | `js/factory/panelheuristics.js` | A9, h2 tables, geometry, hard filter, ranking, projection, edge test | 700 | S1.1-S1.6 | nothing |
| 2 | `js/factory/reflectiveobject.js` | object contract, verbs as one message, `lastresult`, `describe`, convergence driver with latch/generations/deadline | 700 | S2.1-S2.6 | 1 |
| 3 | `js/factory/blockcompilerscontainers.js` | properties (`objectname`), object construction, messenger rule | 400 | S3.1-S3.3 | 1, 2 |
| 4 | `js/actors/renderactorhandlercontainers.js` | `PANELEDIT`, `MODALPANEL`, `GETLAYOUT`, registry, guard, conditional reserve, heuristics call site | 900 | S4.1-S4.6 | 1 |
| 5 | `js/factory/blockcompilersanimation.js` | A12 additive rebase: object gains members, `startname` retained | 400 | S5.1-S5.2 | 2, 3 |
| 6 | `js/actors/renderactorhandleranimation.js` | surface built through `PANEBUILD` (P22) | 700 | S6.1-S6.3 | 4 |
| 7 | `js/messageregistry.js`, `js/actors/renderactor.js` | `PANELEDIT`, `GETLAYOUT`, `MODALPANEL` names + owner types | in place | S7.1 | 4 |
| 8 | `js/bootloader.js` | manifest rows 1, 2; `requires` on 3, 4, 5, 6 | in place | S8.1 | 1-6 |
| 9 | `docs/PANEL-BLOCKS.md` | 13 sections, examples E1-E19, E22 | — | S9.1-S9.13 | 1-8 |
| 10 | `docs/REFLECTIVE-OBJECTS.md` | 8 sections, examples E3, E9, E20, E21 | — | S10.1-S10.8 | 1-8 |
| 11 | `docs/ANIMATION-BLOCKS.md` | §2 lifecycle paragraph, §3 object cross-reference (A12, A13) | in place | S11.1 | 9, 10 |
| 12 | `docs/DOMQUERY-COMMANDS.md` | §12 `PANELEDIT`, `GETLAYOUT`, `MODALPANEL` | in place | S12.1 | 9 |
| 13 | `docs/BLOCK-DISCIPLINE.md`, `docs/PIPELINE-AUTHORING.md` | compiler-messenger rule §9; authoring §11 | in place | S13.1-S13.2 | 9 |
| 14 | `docs/framework-dev-ref.md`, `docs/README.md` | heuristics + object factory + convergence; two index rows | in place | S14.1-S14.2 | 9, 10 |

## 2 PER-FILE INVARIANTS

| file | must hold |
|---|---|
| 1 | pure: no `document.`, no clock, no randomness, no message; integer arithmetic only; deterministic ranking |
| 2 | one message per verb; no measurement; the convergence driver holds the latch, generations and deadline; `describe()` data-only |
| 3 | no `document.`, no measurement; `objectname` required in outputs, duplicate refused; constructs the object and sends the build message only |
| 4 | the only file that measures; `PANELEDIT` actions all implemented; the removal guard; conditional reserve |
| 5, 6 | animation semantics unchanged; `startname` and `env['<id>animation']` retained; surface built by `PANEBUILD` |
| 7, 8 | names spelled exactly; manifest order = dependency order |
| 9-14 | every example mapped to a section; refusal strings verbatim; no claim the artefacts do not make |

## 3 COVERAGE MATRIX — specification row → landing file

| spec | lands in |
|---|---|
| §2 Q1-Q4 decisions | 2 (`lastresult`), 4 (refusal shape, `UNPINNED`), 3 (`modalpanel` type) |
| §3 properties + refusals | 3 |
| §4 object contract, phases, absence | 2 |
| §5 messages, `PANELEDIT`, `GETPOPULATE` no | 3, 4, 7 |
| §6 heuristics `h2` | 1 |
| §7 convergence, latch, generations, projection, deadline, reserve | 2 (driver), 4 (measurement) |
| §8 classification, hysteresis/confirmation, `SP` default | 1, 4 |
| §9 integration (writer, animation, pane slot) | 3, 4, 5, 6 |
| §10 removal guard | 4 |
| §11 accessibility | 4, 6, 9 |
| §12 documentation, 22 examples | 9-14 |
| A17 budget 5, A18 open/close, A19 membership→generation | 2, 4 |
| A11 `objectname` invariant | 2, 3 |
| A14 history cap | 2 |
| A16 identity preservation | 4, 6 |

## 4 AUDITS, PER ROW

The three audits of `CYCLE_panel_handles.md` §3 run per file: correctness, dataflow, contract. Deletions are
scheduled in rows 5 and 6 only (`ANIMATIONSURFACEBUILD` disappears), so those two rows carry a cross-file
deletion census: no consumer of the deleted names may remain, and the check is done by reading the two files that
could consume them.

## 5 WHAT THIS PLAN REFUSES

No new block type beyond `modalpanel`. No change to `PANEBUILD`'s payload. No change to the animation's
documented behaviour. No third heuristic revision — `h2` is the one that ships.
