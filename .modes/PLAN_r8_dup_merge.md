# PLAN — revision 8 — consolidation audit merges

    SCOPE ID   pipelines-cleanup-v8
    PROPOSALS  P13 (duplicate declarations) · P14 (hasobj/wthasown) · P15 (SETPOSITION/SETSTYLE)
    SOURCES    FORMAL 20 · PROOF 20 · REASONED 20 · .modes/dup_audit.json
    ORDER      pipelinecompilers (row 52) → writertransformers (row 91) → setters (row ~164)

## FILE 1 of 3 — js/factory/pipelinecompilers.js

    | # | requirement                                             | source  | verification |
    |---|---------------------------------------------------------|---------|--------------|
    | 1 | remove the second MATCHESTYPES declaration              | P13     | absent count 0 |
    | 2 | remove the second DESCRIBEOBSERVED declaration          | P13     | absent count 0 |
    | 3 | both names stay bound (fnblock, row 12)                 | O9      | bootsim missing=0 |
    | 4 | 439 lines → ~424; file still parses                     | AC4     | node --check |
    OPS   2 SUBSTITUTE (block → empty), blocks sliced from disk by brace range

## FILE 2 of 3 — js/factory/writertransformers.js

    | # | requirement                                             | source  | verification |
    |---|---------------------------------------------------------|---------|--------------|
    | 1 | wthasown delegates to hasobj, arity unchanged           | P14, O10| occurs count 1 |
    | 2 | the call is inside the body (no load-time dependency)   | A10     | bootsim abort=0 |
    | 3 | hasobj is bound at call time (row 75 < 91)              | O10     | bootsim |
    OPS   1 SUBSTITUTE (body → single return)

## FILE 3 of 3 — js/actors/renderactorhandlersetters.js

    | # | requirement                                             | source  | verification |
    |---|---------------------------------------------------------|---------|--------------|
    | 1 | SETSTYLE forwards to SETPOSITION, same parameters       | P15, O11| occurs count 1 |
    | 2 | the returned promise is unchanged in shape              | O11     | read + node --check |
    | 3 | SETPOSITION keeps its own body                          | P15     | occurs applystylemap = 1 |
    OPS   1 SUBSTITUTE (body → single return)

## VERIFICATION LADDER

    V1  node --check per file and over the whole tree
    V2  contract: pipelinecompilers decls 29 → 27; writertransformers and setters unchanged in count
    V3  dataflow: bootsim — 56 rows, 0 aborts, 0 missing globals
    V4  audit re-run: duplicate_sites measured before 18 (9 groups) → 10 (5 groups): the two
        shadowed pairs vanish entirely (−4 sites, −2 groups) and the two delegating pairs stop being
        duplicates because their bodies now differ (−4 sites, −2 groups)
    V5  gates: cross-verify, coverage, release

## STOP RULE

    A file cycle ends on error or on completion.
