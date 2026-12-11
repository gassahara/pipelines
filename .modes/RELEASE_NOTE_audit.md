# RELEASE NOTE — consolidation audit cycle (P13, P14, P15)

    LEDGER  pipelines-cleanup-v8 · 3 file cycles · RELEASE GATE ALLOWED · cross-verify PASS

## The audit, measured

    /modes/tools/dup_audit.py isolates every top-level function body by quote-aware brace counting,
    normalizes whitespace and groups identical bodies. First run:

        functions=988  unique=979  duplicate_groups=9  duplicate_sites=18

    After this cycle:

        functions=986  unique=981  duplicate_groups=5  duplicate_sites=10

    Two functions left the tree (the shadowed copies) and four pairs stopped being duplicates because
    one side now delegates.

## Merged

    P13  js/factory/pipelinecompilers.js  removed MATCHESTYPES (299-308) and DESCRIBEOBSERVED
         (310-315). Both were byte-identical to fnblock.js:265 and :276, which load earlier (row 12
         vs 52) and therefore already won. Declarations 29 → 27, file 439 → 421 lines.
         The hazard removed is drift: before, an edit to fnblock's copy was silently overridden.
    P14  js/factory/writertransformers.js  wthasown now returns hasobj(obj, key). Same arity, same
         value; the call sits inside the body so no load-time dependency is created.
    P15  js/actors/renderactorhandlersetters.js  SETSTYLE now forwards to SETPOSITION. Same promise
         shape; SETPOSITION keeps the implementation.

## Examined and deliberately not merged

    makelib / makeprogram            differ by a literal; sharing them adds a parameter to both
                                     contracts
    CREATEACTORREGISTRY / CREATETRIGGERREGISTRY   one-line bodies, distinct purposes
    *BEHAVIORPING / BEHAVIORLOAD / BEHAVIORACTIVATEACTORS   placeholder returns at distinct endpoints
    GETDYNAMICMESSAGETYPES (messageregistry:153, messagetypes:4)   identical text, but each reads a
        DYNAMICMESSAGETYPESREF declared in its own file. The duplicated thing is the state. Removing
        either function would hide that, so it is recorded for a separate proposal instead.

## Verification

    syntax       node --check, 0 failures over the tree
    contract     pipelinecompilers 29 → 27 declarations; writertransformers 51 and setters 29 unchanged
    dataflow     bootsim: 56 rows, 0 aborts, 0 missing globals
    comments     0 runs
    gates        cross-file verification PASS · RELEASE GATE ALLOWED

## Operational note

    .modes is being pruned externally during the run — state.json, the pass scripts and the earlier
    artefacts disappeared twice mid-cycle, and bootsim.js had to be rewritten to finish the ladder.
    The source tree is unaffected; each cycle's evidence is therefore restated inside the artefact
    the ledger registers rather than cross-referenced.
