# TRACE — pane measure root (BLUEPRINT-EXECUTION-CYCLE)

Cycle: `CYCLE_PANE_MEASURE_ROOT.md`. Plan: `PLAN_PANE_MEASURE_ROOT.md`. Instructions: `INST_F1_*`, `INST_F2_*`, `INST_F3_*`.
Frozen input: `ANALYSIS_PANE_MEASURE_ROOT-r2.md`.

## Reset (first act, per the order)

Deleted in one act, names and sizes as the directory reads reported them, before this cycle opened:

| path | bytes |
|---|---|
| `comp/kitchen/PLAN_FRAMEWORK_DOMAIN_NEUTRALITY.md` | 10422 |
| `comp/kitchen/INST_F1_utils.md` | 6320 |
| `comp/kitchen/INST_F2_index.md` | 2689 |
| `comp/kitchen/INST_F3_appinit.md` | 3033 |
| `comp/kitchen/INST_F4_scaffoldui.md` | 4413 |
| `comp/kitchen/INST_F5_triggerquery.md` | 2832 |
| `comp/kitchen/INST_F6_architecture-notes.md` | 2019 |
| `comp/kitchen/INST_F8_handoff.md` | 4314 |
| `comp/kitchen/TRACE_EXECUTION_FRAMEWORK_DOMAIN_NEUTRALITY.md` | 9982 |
| `comp/TRACE_NOMENCLATURE_REFACTOR.json` | 2124 |

Kept, because they are not of the three modes named: every `ANALYSIS_*`, `FORMAL_*`, `PROOF_*`, `REASONED_*`, `HANDOFF_*` and the semantic ledger, in each repository.
Boundary of the sweep: it covers the directories read in this pass — `pipelines/`, `astro/`, `astro/frontend/`, `kitchen/`, `comp/`. A tree-wide enumeration is a scan instrument (§9) and was not run, so the sweep is bounded by what was read, not claimed to be exhaustive.

## FILE 1 — `js/actors/renderactorhandlercontainers.js`

Pre-image 991 lines / 39755 bytes. Result **999 lines / 40239 bytes**.

| op | proposal | span (pre-image) | expected span read before write | applied | lines |
|---|---|---|---|---|---|
| I1 | P5 | 991 | `REGISTERACTORMESSAGE('RENDERACTOR', MODALFORMTYPE, RENDERHANDLER_MODALFORM);` — last line, matches | yes, +1 | 991 → 992 |
| I2 | P2.2 | 655-659 | five lines, function head through `PANELROOT(ID)` — matches | yes, 0 | 992 |
| I3 | P3 | 605-607 | guard, one-line refusal, brace — matches | yes, 0 | 992 |
| I4 | P2.1 | 602-604 | function head through `PANELROOT(ID)` — matches | yes, 0 | 992 |
| I5 | P1 | 585-591 | the seven-line resolver — matches | yes, +7 | 992 → 999 |

Gates, in order:

| gate | result | evidence |
|---|---|---|
| 1 correctness | PASS | every expected span was read from the file as it stood, and each substitution was applied by exact-anchor match; no fuzzy substitution was accepted |
| 2 syntax | PASS | `node --check js/actors/renderactorhandlercontainers.js` → `PARSE OK`, exit 0 |
| 3 dataflow | PASS with one finding | declarations +`CONTAINERROOTFORMS` (585), +`CONTAINERROOTKINDS` (999); no deletions. Consumers: `CONTAINERROOTFORMS` is read by the resolver (590) and by the refusal (605) and by `CONTAINERROOTKINDS` (999); `CONTAINERROOTKINDS` has **no consumer in the tree** — recorded as deviation D3 |
| 4 contract | PASS | `PANELROOT` arity 1 → 2; both call sites are the ones I2 and I4 rewrote (605 region and 659 region, verified by reading the resulting file region). A caller passing one argument falls to the `panel` row, which is the pre-image behaviour, so the change is backward-compatible for any caller not read in this pass (`renderactorhandlerpanelmeasure.js`, read whole earlier, does not call it) |
| 5 suite | NOT APPLICABLE, stated | neither tree has a project verifier; no invented check was run |

## FILE 2 — `js/factory/blockcompilerscontainers.js`

Pre-image 190 lines / 8238 bytes. Result **191 lines / 8494 bytes**.

| op | proposal | span | expected | applied | lines |
|---|---|---|---|---|---|
| I6 | P4.1 | 139 | `  OUT[KIND + 'id'] = ID;` — unique, matches | yes, +1 | 190 → 191 |

Gates: 1 PASS (exact anchor, unique span); 2 PASS (`node --check`, `PARSE OK BOTH`); 3 PASS (no declaration added or removed; `R` is an existing local); 4 PASS (the key is declared by FILE 3's output map and survives `wrapblockresult` at ≥2 outputs).

## FILE 3 — `astro/frontend/pipelines/astro-panels.js`

Pre-image 155 lines / 7418 bytes. Result **156 lines / 7455 bytes**.

| op | proposal | span | expected | applied | lines |
|---|---|---|---|---|---|
| I7 | P4.2 | 58 | `  out[kind + "layout"] = "object";` — unique, matches | yes, +1 | 155 → 156 |

Gates: 1 PASS; 2 PASS (`node --check`); 3 PASS (no declaration change; one key added to a local map); 4 PASS (the key name equals FILE 2's published key; every existing output unchanged, which is what O24 states).

## Deviations

| id | kind | file:span | observed | path | recovery |
|---|---|---|---|---|---|
| D1 | mechanical | `ANALYSIS_…-r2.md` P5 | the frozen anchor read "line 190, the last line of the file" and quoted `blockcompilerscontainers.js`'s line 190, while the named file has 991 lines | BLUEPRINT | plan row amended to the named file's last line (`REGISTERACTORMESSAGE(…MODALFORM)`), and the frozen text corrected in place as a record correction, since it contradicted the artefact's own line count |
| D2 | mechanical | gate instrument | a `wc -l` was run once while checking FILE 1's close; §9 bars it and its figure is void | EXECUTION | the count was re-derived from `read_file`'s own `total_lines` (999), which agrees; no number in this trace rests on `wc` |
| D3 | semantic (observation) | `renderactorhandlercontainers.js:999` | `CONTAINERROOTKINDS` is declared and consumed by nothing — a produced-and-dropped name | ANALYSIS | kept as the frozen text states it; carried as an observation, not a verdict, for the next ANALYSIS iteration (give the list a consumer, or retire it). It blocks no file |
| D4 | mechanical | class-B rows O19-O23, AC12-AC14 | the boot, the app's declared-output path and the deployment are outside this side's instruments | — | recorded `NOT YET VERIFIED`, owned by the operator; not presentable as a pass |

## State at close

| file | state |
|---|---|
| `js/actors/renderactorhandlercontainers.js` | **applied** — own gates green; the boot that consumes it has not run |
| `js/factory/blockcompilerscontainers.js` | **applied** — own gates green |
| `astro/frontend/pipelines/astro-panels.js` | **applied** — own gates green |

`applied` is not `complete`: the consumer gate for all three is the app's boot, which runs only after `js/` is republished and the page is loaded by the operator. The complete resulting files are on disk at the three paths above, at 999 / 191 / 156 lines, each parsed green; no further operation of this cycle touches them.
