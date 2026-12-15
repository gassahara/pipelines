# LEDGER_stage-triggers.md (summary record — root artefacts were removed externally; restored summary)

Scope stage-triggers. The full cycle artefacts written earlier at repository root — `ANALYSIS.md`, `terms_stage-triggers.txt`,
`FREEZE_stage-triggers.md`, `PLAN_stage-triggers.md`, `CYCLE_stage-triggers.md`, `TRACE_stage-triggers.md`, the
`INST_stage-triggers_01..15.sh` files and the earlier full ledger — are no longer present on disk (root directory cleaned
between turns). Source files and `docs/` changes remain.

## S0 source cycles (all closed, gates 1–4 green, node --check v25.9.0 OK)

| # | proposal | file | lines | sha256 (final) |
|---|---|---|---|---|
| 1 | P1 | js/factory/blockcompilerstriggers.js (new) | 91 | 20a61e92eee8224b73fd0fc32e5e00b4b0912a139c4303a991584116e69789af |
| 2 | P1,P8 | js/bootloader.js | 634 | b07051a5241a97ffc7273836115bfc99d7566a29bfb96eef13f174c22903f928 |
| 3 | P3 | js/actors/renderactorprimitives.js | 226 | d62c081ff60d218f2009832b477e965c62719461312ae9c44c9264c02c98a560 |
| 4 | P4 | js/actors/renderactorevents.js | 186 | 30dc17eb348c3088d9978576843b1b4494fe41b0e97bf2734a95d293d8697999 |
| 5 | P2,P5,P8 | js/actors/renderactorhandlerio.js | 400 | 8030c94c2e38d4eb25f43cd3e407e597cee5d11e0472844abb0a9b6e73c28146 |
| 6 | P8 | js/actors/renderactor.js | 283 | 14765fadf4bc0e1c2bba5abb25243133f73262e00b2350a65be786c57a6fb873 |
| 7 | P6 | js/actors/hypervisoractor.js | 470 | b0d4cb1e55b31d524fd27cb67c7de738c861bb139f4c6bdcf1f3626e2730a098 |
| 8 | P2 | js/factory/pipelineorchestration.js | 583 | 72c2ef245ec5577a083605f0c82fdba19f26952c9fe9f5d3af8dc97e88444b03 |
| 9 | P9 | js/typesystem.js | 434 | 1e5f532366713f4204f8c2514fe0e304dff84a9d4d4e3fdd6e200699c218461f |

## Documentation cycles (INS-10..15, closed)

| # | file | lines | sha256 |
|---|---|---|---|
| 10 | docs/DEV-ACTORS-RENDER.md | 614 | e7a0e097d38dd0b31ab8dd1de1662648765a0a35f310868b3cb830b49b9b8464 |
| 11 | docs/SYSTEM-MAP.md | 253 | d45cb75999acd1fe4faa33a43ea1c07156f8313aa6befd4da8242a877208b691 |
| 12 | docs/DEV-DECLARATION.md | 727 | e87e6453a6183a7643bf6249e842781e500dce62882e2b6f984cc9868d82ec36 |
| 13 | docs/DEV-BOOTSTRAP.md | 99 | 53441fc584b9cce8781fae89d75c26b1ab1eaab0bd03eacdaff2db798c91d900 |
| 14 | docs/COMPILER-PIPELINE.md | 302 | 02668033725e81a57aff3704071dd9c01799fdf2fdc984644aebd1278cfeb7fe |
| 15 | docs/DEV-COMPILERS.md | 361 | e25e89dc0ce8421f3db966db5c70f362e1b8e47148f9caf7a06fef24c4a6553e |

## Post-cycle documentation extension (explicit user request: examples in the cookbook + full DEV/USER reference)

| file | change | sha256 after |
|---|---|---|
| docs/AUTHORING-COOKBOOK.md | §7 EVENT rewritten for trigger block + legacy; §7b TRIGGERS rewritten with five-type table, worked examples (element hover, time repeat, viewport threshold, location/window), payload delivery, release, failure messages | ce7a55c9dba72f3df4acba6156c9b483079a71fd566f46181e7ea62666835478 |
| docs/USER-APP-GUIDE.md | new §9 STAGES AND TRIGGERS — USER REFERENCE: stage classes table, five trigger types table, full example using all five, `triggerevent` payload table, registration/release/error reference | 7959eece5668f5a0ae9694c10b98c0a79a1d0529f82251316744bb0eb66f393a |
| docs/DEV-STAGES.md (new) | full DEV reference: stage model/dispatch, EVENT registration, trigger compiler surface, runtime (slice/observers/registry/handler/timers), payload table, contracts/failure surfaces, cross-references | ed83ec6290bfc47e737faaee8288ca3c049f7fca63f8c6bca3897221371cc7fc |
| docs/README.md | index: SYSTEM-MAP 75 entries, DEV-COMPILERS six, DEV-STAGES row, USER/COOKBOOK subjects, reading path | 68cb33e6bde94dcba685e430e99c02df3ba02433dbe3e093883b02a7eea20ba8 |

Deviation D9 (recorded): the post-cycle documentation extension was applied with the `patch` tool directly (no INST_*.sh
file) because the cycle had reached halt 3 before the request arrived; SOLUTION PATH: INSTRUCTIONS. No `js/` source file was
changed by the extension. Example code uses only `makeblock`, `makestage`, `appendblock`, `appendstage`, `pipeline`, `run`;
MATCHESTYPES accepts `string`, `number`, `object` output specs (`js/factory/fnblock.js:265-274`). `node --check` re-run on all
9 S0 files: all OK.
