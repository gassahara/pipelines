# PLAN_stage-triggers

Scope: stage-triggers. Authority: frozen `ANALYSIS.md` (sha256 3ce13aaac76d92f3d7ae0f17fe37e5d265198c3ff78b1ab5b1e0507e76f27022) and `terms_stage-triggers.txt` (sha256 fca6ff9f58c2c987fcf67da6e22c7f86a8889df56bcece8867855b93e55587b8). Plan only: no semantic content is added or altered here.

## 1 ROSTER AND ORDER

Read boundary: file sizes/hashes measured at plan time (instruction header). Roster order = file-cycle order (consumer last; shared manifest edits on bootloader in its single cycle).

| # | file | tier | proposals | plan-time lines | plan-time sha |
|---|---|---|---|---|---|
| 1 | `js/factory/blockcompilerstriggers.js` (new) | S0 | P1 | 0 | — |
| 2 | `js/bootloader.js` | S0 | P1, P8 | 626 | 8596a3d6da53344cb44aa599721d04cc163c8bc108bd2ff2b47a2d40ca4f50a1 |
| 3 | `js/actors/renderactorprimitives.js` | S0 | P3 | 224 | de347ad2c1aea6a0a995b75af5e4fcd44304fade5fa1e79d5e2c4720b404d4df |
| 4 | `js/actors/renderactorevents.js` | S0 | P4 | 97 | c75c869a1be599a7869a33f263ac982962aa3b75c715da796b4417a418dc7d67 |
| 5 | `js/actors/renderactorhandlerio.js` | S0 | P2, P5, P8 | 315 | 3391f1a7d85af6b700ad2f50105a04546bf5d0508b075326a0ab7ba3403260b4 |
| 6 | `js/actors/renderactor.js` | S0 | P8 | 282 | 802df97dd66504873c38adbe3b33f5fb9e702a872e420cd3bf8d15496a1bebd3 |
| 7 | `js/actors/hypervisoractor.js` | S0 | P6 | 466 | 1da05ca63452746c121a944e4679134b3b93ed8dd32bb96e3069fa84e56c2efc |
| 8 | `js/factory/pipelineorchestration.js` | S0 | P2 | 562 | 567798dfd235efba35feb515067388f40a76a80e2655ab718b8fa0fdf45fa07e |
| 9 | `js/typesystem.js` | S0 | P9 | 421 | e451da6670685207100a9dbbf98f8abf2a51b8d299860433fa265400bc90fd7d |
| 10 | `docs/DEV-ACTORS-RENDER.md` | S1 | contract refresh CB3, CB6, CB10, CB12 | 610 | — |
| 11 | `docs/SYSTEM-MAP.md` | S1 | CB1, CB10, CB12 | 250 | — |
| 12 | `docs/DEV-DECLARATION.md` | S1 | CB2, CB12 | 730 | — |
| 13 | `docs/DEV-BOOTSTRAP.md` | S1 | CB12 (trigger path) | 90 | — |
| 14 | `docs/COMPILER-PIPELINE.md` | S1 | CB2, CB12 | 290 | — |
| 15 | `docs/DEV-COMPILERS.md` | S1 | CB12 (not opened in semantic pass; refresh after T1) | — | — |

## 2 PROPOSAL → FILE / FILE → PROPOSAL

- P1 → file 1 (new trigger block types+compilers), file 2 (manifest row).
- P2 → file 5 (`REGISTEREVENTLISTENERTYPE` widening), file 8 (`registereventstage`).
- P3 → file 3 (slice `TRIGGERS`/`TRIGGEROBSERVERS`).
- P4 → file 4 (helpers + `ENSUREEVENTOBSERVER`).
- P5 → file 5 (`RENDERHANDLER_REGISTEREVENTLISTENER`).
- P6 → file 7 (`HYPERVISORBEHAVIOREVENTTRIGGERED`).
- P7 → payload field table carried by P4/P5 literals (file 4, file 5); no separate edit; `EVENTTRIGGEREDTYPE` unchanged (file 7 lines 50-58 untouched).
- P8 → file 5 (`UNREGISTERTRIGGER` type+handler), file 6 (`RENDERACTORNAMES`), file 2 (manifest `types` row).
- P9 → file 9 (`validateeventstage`, `validateblocktype`).

## 3 PLAN OPERATIONS (subtask = one instruction)

| plan id | file | cycle | proposal | operations | order (descending) |
|---|---|---|---|---|---|
| PLAN-st/1 | js/factory/blockcompilerstriggers.js | 1 | P1 | APPEND whole new file | 1 |
| PLAN-st/2a | js/bootloader.js | 2 | P8 | REPLACE line 259 (`'RECOVER'…` line gains `'UNREGISTERTRIGGER'`) | 2 (after 2b, lower line) |
| PLAN-st/2b | js/bootloader.js | 2 | P1 | INSERT_AFTER line 335 (`  ] }` of blockcompiler row) the new manifest row | 1 |
| PLAN-st/3 | js/actors/renderactorprimitives.js | 3 | P3 | REPLACE lines 99-109 (`ENSUREENVSLICE` init literal) | 1 |
| PLAN-st/4 | js/actors/renderactorevents.js | 4 | P4 | REPLACE lines 36-97 with helpers block + new `ENSUREEVENTOBSERVER` | 1 |
| PLAN-st/5a | js/actors/renderactorhandlerio.js | 5 | P5 | REPLACE lines 230-269 `RENDERHANDLER_REGISTEREVENTLISTENER` | 2 (after 5b content-anchored) |
| PLAN-st/5b | js/actors/renderactorhandlerio.js | 5 | P8 | INSERT_AFTER closing of new handler the `UNREGISTERTRIGGER` type+handler block | 1 |
| PLAN-st/5c | js/actors/renderactorhandlerio.js | 5 | P2 | REPLACE lines 51-63 `REGISTEREVENTLISTENERTYPE` | 3 |
| PLAN-st/6 | js/actors/renderactor.js | 6 | P8 | REPLACE line 60 (add UNREGISTERTRIGGER name line) | 1 |
| PLAN-st/7 | js/actors/hypervisoractor.js | 7 | P6 | REPLACE lines 280-300 `HYPERVISORBEHAVIOREVENTTRIGGERED` | 1 |
| PLAN-st/8 | js/factory/pipelineorchestration.js | 8 | P2 | REPLACE lines 193-226 `registereventstage` | 1 |
| PLAN-st/9 | js/typesystem.js | 9 | P9 | REPLACE lines 380-390 `validateeventstage`; REPLACE line 325 whitelist | 2 then 1 (descending: 380 then 325) |
| PLAN-st/10.1–10.6 | docs S1 files | 10–15 | refresh owed | count/citation edits (CB1, CB2, CB3, CB6, CB10, CB12) | per doc |

Subtasks 5.1 (P2a+P5+P8a) and 2.1 (P1b+P8c) are declared atomic per file: the spans are disjoint but the same file cycle must not take multiple sha transitions in one run ("a file closes in one cycle"); one instruction bash file per file carries the ordered operations inside one precheck/stage/single-mv.

## 4 REQUIREMENTS TABLE PER FILE CYCLE

### File 1 — `js/factory/blockcompilerstriggers.js` (cycle 1)
| field | content |
|---|---|
| proposal | P1 (PROVEN) |
| file | new, target 0 lines at plan time; result expected 83 lines |
| sections/ranges | whole file (APPEND), `test ! -e "$FILE"` precondition |
| must declare | TRIGGERBLOCKKINDS, TRIGGERELEMENTEVENTS, TRIGGERWINDOWEVENTS, TRIGGEREVENTALIASES, TRIGGERLISTCONTAINS, TRIGGERFAIL, TRIGGERELEMENTCOMPILER, TRIGGERWINDOWCOMPILER, TRIGGERLOCATIONCOMPILER, TRIGGERVIEWPORTCOMPILER, TRIGGERTIMECOMPILER (11, each once); 10 `registerblockcompilerextension(` occurrences |
| must not | `RegExp`, `document`, `window`, `module.exports`, `require(` |
| invariants | if kind=element then DOMEVENT alias computed; if time then delay>0 required, repeat default false |
| gates | 1 file absent + content hash of new file; 2 `node --check`; 3 expected declaration set equals diff (added = 11 names; removed = none); 4 terminated tokens: `registerblockcompilerextension(` count 10, `function TRIGGER` count 7 |
| exit condition | all gates green, file present, sha recorded in ledger |

### File 2 — `js/bootloader.js` (cycle 2)
| field | content |
|---|---|
| proposal | P8 (manifest types row), P1 (new manifest row) |
| file | 626 lines, sha 8596a3…50a1 |
| sections/ranges | descending: line 335 post-insert (INSERT_AFTER `  ] }` closing blockcompiler row before line 336 blank+panelheuristics), then line 259 REPLACE |
| must declare | no new function/var; array rows: one new row object `blockcompilerstriggers.js`; `types` array gains `'UNREGISTERTRIGGER'` |
| must not | row inserted before `factory/blockcompiler.js` row; `provides` list mismatch (must be the 11 names); remove `'REGISTEREVENTLISTENER'` |
| invariants | manifest stays an array of objects; requires provided earlier (`registerblockcompilerextension` row :327 precedes new row) |
| gates | 1 sha + boundary lines (`  ] },` at 335? exact line `  ] }` at 335; 336 `  { src: 'factory/panelheuristics.js',`), line 259 exact; 2 `node --check`; 3 decl inventory identical; 4 terminated token counts: `  { src: 'factory/blockcompilerstriggers.js',` =1, `'UNREGISTERTRIGGER',` =1, `src: '` rows = 74+1=75 (measured via `grep -cF "  { src: '"` expected 75 after) |
| exit condition | gates green, 75 `src:` rows? (note manifest row objects use `{ src: '` at col indent 2) |

### File 3 — `js/actors/renderactorprimitives.js` (cycle 3)
| field | content |
|---|---|
| proposal | P3 |
| file | 224 lines sha de347a…4df; range 99-109 |
| must declare | no new top-level name |
| must not | drop any of HTML, VIEWPORT, ACTORREGISTRY, GC, TRIGGEROBSERVERINSTALLED, TRIGGERGCSCHEDULED, SCRIPTTAGS |
| invariants | `TRIGGERS` guarded by `typeof CREATETRIGGERREGISTRY === 'function'` |
| gates | 1 sha + lines 99/109 exact boundaries; 2 node --check; 3 decls identical; 4 terminated: `TRIGGERS:` 1, `TRIGGEROBSERVERS:` 1, `CREATETRIGGERREGISTRY()` 1 |
| exit condition | all green |

### File 4 — `js/actors/renderactorevents.js` (cycle 4)
| field | content |
|---|---|
| proposal | P4 |
| file | 97 lines sha c75c86…7d67; range 36-97 replaced, new helpers placed before function |
| must declare | TRIGGERKINDOBSERVERS (var), TRIGGERKEY, TRIGGERMAPOF, TRIGGERFIRE, TRIGGERMATCHING, ENSUREWINDOWTRIGGEROBSERVER, TRIGGERWINDOWDISPATCH, ENSUREWINDOWKINDS, ENSUREEVENTOBSERVER (9 names) |
| must not | remove click/input/change binds; remove GC domevent path; add regex |
| invariants | hover/mouseexit skipped in document handler; single SENDINSTRUCTION in TRIGGERFIRE |
| gates | 1 sha + line 36/97 exact; 2 node --check; 3 added decls exactly the 9 names, removed none; 4 terminated: `document.addEventListener('click'` 1, `ENSUREWINDOWKINDS` 1 occurrence as declaration `function ENSUREWINDOWKINDS(` 1, `SENDINSTRUCTION('HYPERVISORACTOR', 'EVENTTRIGGERED'` 2 (legacy GC path + TRIGGERFIRE) |
| exit condition | all green |

### File 5 — `js/actors/renderactorhandlerio.js` (cycle 5)
| field | content |
|---|---|
| proposal | P2(a), P5, P8(a) — one atomic instruction, operations in descending order: P5 (230-269), P8a insert after new handler close, P2a (51-63) |
| file | 315 lines sha 3391f1…60b4 |
| must declare | UNREGISTERTRIGGERTYPE (var), RENDERHANDLER_UNREGISTERTRIGGER, RENDERHANDLER_REGISTEREVENTLISTENER (existing name kept) |
| must not | leave old REGISTEREVENTLISTENERTYPE; add `RegExp`; add a second observer installer |
| invariants | reply object has REGISTERED,SOURCEID,EVENT,KIND,KEY; legacy GC path untouched; `TRIGGERKEY` called with 3 args |
| gates | 1 sha + boundary lines 51/63, 230/269, insertion anchor unique; 2 node --check; 3 added decls = UNREGISTERTRIGGERTYPE, RENDERHANDLER_UNREGISTERTRIGGER (+ existing names retained; register event handler name appears in before and after); removed none; 4 terminated: `TRIGGER: optionaltype(objecttype())` 1, `function RENDERHANDLER_UNREGISTERTRIGGER(` 1, `RENDERHANDLER_REGISTEREVENTLISTENER(` 1 (was 1), `REGISTEREVENTLISTENER',` 1, `REGISTERMESSAGETYPE(UNREGISTERTRIGGERTYPE)` 1 |
| exit condition | all green |

### File 6 — `js/actors/renderactor.js` (cycle 6)
| field | content |
|---|---|
| proposal | P8(b) |
| file | 282 lines sha 802df9…ebd3; range line 60 replace |
| must declare | no new top-level (object entry only) |
| must not | duplicate REGISTEREVENTLISTENER line |
| invariants | RENDERACTORNAMES remains one frozen object literal |
| gates | 1 sha + line 60 exact; 2 node --check; 3 decls identical; 4 terminated `    UNREGISTERTRIGGER: 'UNREGISTERTRIGGER',` 1 |
| exit condition | all green |

### File 7 — `js/actors/hypervisoractor.js` (cycle 7)
| field | content |
|---|---|
| proposal | P6 |
| file | 466 lines sha 1da05c…c2efc; range 280-300 replace |
| must declare | no new top-level (name retained) |
| must not | alter EVENTTRIGGEREDTYPE lines 50-58; mutate ARGS.ENV |
| invariants | ISOLATEDENV gains own key triggerevent = shallow copy; returned env new object |
| gates | 1 sha + lines 280/300 exact; 2 node --check; 3 decls identical; 4 terminated: `ISOLATEDENV.triggerevent = COPY;` 1, `Object.keys(PAYLOAD).forEach` 1 |
| exit condition | all green |

### File 8 — `js/factory/pipelineorchestration.js` (cycle 8)
| field | content |
|---|---|
| proposal | P2(b) |
| file | 562 lines sha 567798…fa07e; range 193-226 replace |
| must declare | no new top-level (registereventstage retained) |
| must not | drop legacy literal `[registereventstage] EVENT stage missing sourceid/event`; introduce sync throw |
| invariants | block branch validates `DECL.element === 'BLOCK'`, compiles via compileblock, rejects on error; payload has TRIGGER |
| gates | 1 sha + lines 193/226 exact; 2 node --check; 3 decls identical; 4 terminated: `function registereventstage(` 1, `TRIGGER: TRIGGER,` 1, `makecompilerconstants(options || {})` 1 |
| exit condition | all green |

### File 9 — `js/typesystem.js` (cycle 9)
| field | content |
|---|---|
| proposal | P9 |
| file | 421 lines sha e451da…fd7d; ranges descending: 380-390 replace, then 325 replace |
| must declare | no new top-level |
| must not | remove legacy error literals `requires control.sourceid (non-empty string)` / `requires control.event (non-empty string)` |
| invariants | TRIGGERBLOCKKINDS guarded by typeof; validators remain string-array reporters |
| gates | 1 sha + lines 380/390 and 325 exact; 2 node --check; 3 decls identical; 4 terminated: `TRIGGERBLOCKKINDS` count 1 (only new reference), `'triggerelement', 'triggerwindow', 'triggerlocation', 'triggerviewport', 'triggertime'` line present once |
| exit condition | all green |

### Files 10–15 — docs S1 (cycles 10–15, after all S0)
Gate row: 1 document structure (headings count table); 2 no code parser (structure gate: markdown headings preserved; counts quoted in docs updated: RENDERACTOR types 73 entries/72 distinct → 74/73, RENDERACTORNAMES 74/73 → 75/74, manifest rows 74 → 75, block types 14 → 19); 3 cross-references to source line numbers refreshed after the S0 cycles; 4 two checks: every cited `js/`-style path exists and every symbol attributed to a file is declared there (census pair per file); 5 none. Each doc is its own instruction cycle.

## 5 FILE-LEVEL GATE MATRIX (closes each cycle)

| gate | instrument | acceptance rows |
|---|---|---|
| 1 correctness | sha256 + awk line cmp | expected spans exact |
| 2 syntax | `node --check "$STAGED"` | parses |
| 3 dataflow | column-0 decl inventory name+kind diff | matches expected added/removed |
| 4 contract | terminated-token census on staged vs baseline | predicted delta |
| 5 suite | none exists in tree; NOT RUN | instruction postconditions only |

## 6 CROSS-FILE VERIFICATION (after all S0/S1)

- `[ -e js/factory/blockcompilerstriggers.js ]` and node --check on all 9 S0 files.
- Manifest invariants: 75 `src:` rows; `'UNREGISTERTRIGGER'` in manifest and in RENDERACTORNAMES; `TRIGGERBLOCKKINDS` in new file; `TRIGGERKEY` in events file; `registereventstage` calls `compileblock`.
- Frozen semantic files unchanged: `sha256sum -c` over the FREEZE_stage-triggers.md table.
- Roster order preserved: cycles 1–9 closed in order; docs cycles 10–15 follow.

## 7 FILE-CYCLE ORDER (final)

1 blockcompilerstriggers.js · 2 bootloader.js · 3 renderactorprimitives.js · 4 renderactorevents.js · 5 renderactorhandlerio.js · 6 renderactor.js · 7 hypervisoractor.js · 8 pipelineorchestration.js · 9 typesystem.js · 10–15 docs S1.

## 8 FINAL FILE REQUIREMENT

After its instructions, each file exists complete on disk; the complete resulting file string is the materialised artefact (not a diff); TRACE_stage-triggers.md records sha transitions and gate outcomes per file.
