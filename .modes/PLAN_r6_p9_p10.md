# PLAN — revision 6 — materialise P9, P10, P11

    SCOPE ID   pipelines-cleanup
    PROPOSALS  P9 (one home for the actor tools) · P10 (claim what is provided) · P11 (dependency table)
    SOURCES    REASONED_pipelines-cleanup_19.md · PROOF_19 · FORMAL_19 · ANALYSIS_19/20
    ORDER      actorcore → mailactor → bootloader (declarer before releaser before manifest)

## FILE 1 of 3 — js/actors/actorcore.js

    REQUIREMENTS TABLE
    | # | requirement                                            | source        | verification |
    |---|--------------------------------------------------------|---------------|--------------|
    | 1 | declare makebehaviour at top level, verbatim from      | P9.2(a), O5   | occurs count 1 |
    |   | mailactor.js:739-745, after the last existing construct|               |                |
    | 2 | keep makeactorfacade unchanged at 748                  | P9.3          | occurs count 1 |
    | 3 | introduce no file-scope call                           | O6            | bootsim abort=0|
    | 4 | file stays inside the size band and parses             | C1, AC4       | node --check   |
    OPERATIONS   1: APPEND the moved function at end of file
    POSTCONDITION occurs 'function makebehaviour(ACTORNAME) {' = 1

## FILE 2 of 3 — js/actors/mailactor.js

    REQUIREMENTS TABLE
    | # | requirement                                            | source        | verification |
    |---|--------------------------------------------------------|---------------|--------------|
    | 1 | the seven-line declaration is removed exactly          | P9.2(b)       | absent count 0 |
    | 2 | nothing else in the file changes                        | P9.3          | occurs MAILCONSUMERSCHEDULE = 1 |
    | 3 | INVOKEHANDLER stays where it is (call-time use only)    | O5            | bootsim        |
    OPERATIONS   1: SUBSTITUTE the block (sliced) with the empty string
    POSTCONDITION absent 'function makebehaviour(ACTORNAME) {'

## FILE 3 of 3 — js/bootloader.js

    REQUIREMENTS TABLE
    | # | requirement                                                    | source  | verification |
    |---|----------------------------------------------------------------|---------|--------------|
    | 1 | actorcore's row claims both tools                               | P10.2   | occurs count 1 |
    | 2 | each actor row claims its own facade binding                    | P10.2   | occurs count 1 ×7 |
    | 3 | row count and row order unchanged (56 rows)                     | O7      | bootsim rows=56 |
    | 4 | no provider claim is false (every claimed name is declared)      | O3      | bootsim missing=0 |
    OPERATIONS   8 SUBSTITUTE ops, one per row
    POSTCONDITION each of the eight names occurs exactly once

## PROPOSAL P11 — not a ledger proposal

    P11 produces no string operation. Its materialisation is the table below, held in this plan and
    checked by reading it. Registering it as a ledger proposal would require an instruction that
    changes code to satisfy a coverage rule — ceremony, not verification — so it is deliberately
    kept out of the ledger and verified here.

    DEGREE-0 DEPENDENCY TABLE (holds = row(declarer) < row(consumer))

    | consumer              | line | symbol           | declarer        | row(d) | row(c) | holds |
    |-----------------------|------|------------------|-----------------|--------|--------|-------|
    | worldmapactor.js      | 220  | makebehaviour    | actorcore.js    | 43     | 111    | true  |
    | worldmapactor.js      | 260  | makeactorfacade  | actorcore.js    | 43     | 111    | true  |
    | debugactor.js         | 508  | makeactorfacade  | actorcore.js    | 43     | 121    | true  |
    | renderactor.js        |  99  | makebehaviour    | actorcore.js    | 43     | 179    | true  |
    | renderactor.js        | 163  | makeactorfacade  | actorcore.js    | 43     | 179    | true  |
    | apiactor.js           | 195  | makeactorfacade  | actorcore.js    | 43     | 116    | true  |
    | dbactor.js            | 423  | makeactorfacade  | actorcore.js    | 43     | 100    | true  |
    | executionactor.js     | 671  | makeactorfacade  | actorcore.js    | 43     | 126    | true  |
    | hypervisoractor.js    | 466  | makeactorfacade  | actorcore.js    | 43     | 265    | true  |

    After P9 both rows that previously cited mailactor (105) cite actorcore (43); the two
    worldmap/renderactor makebehaviour rows above already show the post-P9 declarer.

## VERIFICATION LADDER (run after every file, and again over the whole tree)

    V1 correctness     node --check on the file
    V2 contract        declaration counts measured before the pass:
                       actorcore 87 → 88 (+makebehaviour), mailactor 52 → 51 (−makebehaviour),
                       bootloader 8 → 8 (data edit only)
    V3 dataflow        bootsim.js: 56 rows, 0 aborts, 0 missing globals (the sequential loader,
                       reproduced in a sandbox — this is the suite that makes the ReferenceErrors go)
    V4 syntax/tree     0 comment runs, no file over 1000 lines
    V5 gates           cross-verify monotone, coverage of the ledger's proposals, release gate

## STOP RULE

    A file cycle ends on error or on completion. No stop between files, no capacity claim.
