# CONTEXT-LIMIT CHECKPOINT — BLUEPRINT-EXECUTION-CYCLE

## Completed scope

    plan              .modes/PLAN_pipelines-cleanup.md (57c4a390) — all 8 proposals mapped,
                      61 files rostered, four gates defined, escape prevention stated
    file cycles done  1 of 61
    last file         js/bootloader.js
                      sha256 e6e33011… → b7741df6…  (−412 bytes)
                      I001 delete the factory/tuning/limits.js manifest row (P8)
                      I002 delete the 3-line comment in checkexistence (P1)
                      trace .modes/TRACE_C8_js__bootloader.js.json

## Verification of the completed cycle (all four gates)

    G1 correctness   apply_instructions exit 0; all_instructions_applied=True;
                     no_unauthorised_operation=True; file_checks=PASS; readback=PASS
    G2 syntax        node --check js/bootloader.js → exit 0
    G3 dataflow      declarations unchanged and in order (pipelinesmanifest, getroot,
                     checkexistence, checkregistration, checkstateregistration,
                     runpipelineboot, pipelinesbase, bootpipeline); manifest rows 58 → 57
    G4 contract      jscheck drift: rows=57 missing_src=0 drift_rows=0;
                     jscheck comments: 0 runs

## Deviations

    D1  mechanical, js/bootloader.js I002 — the transcribed comment text differed from the
        file by one character (a missing closing parenthesis). Source untouched, instruction
        re-derived from the text on disk, re-applied, RESOLVED.

## Next file

    position 2 of the roster   js/context.js
    plan reference             PLAN-B (P3b): its three declarations
                               (createinitialworldmap, updateworldmap, select) append after
                               GETWORLDMAP (line 297) of js/actors/worldmapactor.js, and its
                               row (30) is deleted; worldmapactor's row (26) stays.
    needs                      read js/actors/worldmapactor.js whole (297 lines) and
                               js/context.js whole (29 lines) to derive the exact anchors.

## Blocker requiring an explicit directive

P3 deletes six files: `js/context.js`, `js/factory/callwithstack.js`,
`js/actors/renderactormetrics.js`, `js/nodes/txtypes.js`, `js/factory/tuning/limits.js`,
`js/factory/pipelinecompiler.js`. The executor's string model has no file deletion and the
materialization rules require an explicit user directive for it:

    "File deletion and rename are outside the string model: they need an explicit user
     directive and a recorded decision upstream."  (materialization-modes.md §4)

Until that directive exists, a merge can be applied (append + row deletion) but the source file
stays on disk unreferenced — bootable, but the floor rule is not met. The affected packages are
B (four merges) and F (orphan).

## Resumption

    resume at  js/context.js (INSTRUCTIONS → EXECUTION), then continue the roster:
               debugformatter, evalstack, frameworkblocks, messageregistry, messagetypes,
               typesystem, utils, verbosity, actors/*, factory/*, nodes/*, blocks/*,
               functorial/*, fundamental/*, tuning/limits.
    package rule  a package that changes a `src` carries its manifest rows in the same atomic
               commit, so the tree is bootable at every package boundary.
