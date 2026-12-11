# RELEASE NOTE — call-site consolidation (P16-P20), ledgers v9 and v10

    MEASURE  .modes/tools/call_audit.py — repeated statements (>=60 chars, >=3 occurrences)
             dup_audit.py — duplicated function bodies

## Trajectory, measured at each step

    before v9   statements 2473 · repeated_groups 28 · repeated_sites 157
                duplicate_groups 9 · duplicate_sites 18
    after v9    statements 2427 · repeated_groups 23 · repeated_sites 108   (−49 sites)
    after v10   statements 2419 · repeated_groups 21 · repeated_sites  97   (−11 sites)
                duplicate_groups 5 · duplicate_sites 10

## Materialised

    P16  FAILEDELEMENT(ID) / SKIPPEDELEMENT(ID) in renderactorhandlerio.js; 28 guards across
         layout (12), theme (9), queries (6), io (1) now call them. The element-missing wording is
         one literal again.
    P17  PUBLISHHYPERSLICE(SLICE) in hypervisoractor.js; 9 three-line SENDINSTRUCTION blocks that
         rebuilt the same envelope (and generated their own tag) are one call.
    P18  copykeys(SRC, DST) in actorcore.js; 12 own-key copy statements across actorcore (8),
         mailactor (2), messageregistry (1), messagetypes (1) now call it.
    P19  verbositylevel(OPTIONS) in verbosity.js; 5 actors share one reader. The falsy-OPTIONS corner
         is preserved exactly (the trailing `return OPTIONS && OPTIONS.VERBOSITYLEVEL;`), which is
         where a careless rewrite would have returned undefined instead of null.
    P20  colorcoreof(SC) in colorutils.js; 6 style routines share one fallback rule.

## Verification, each cycle

    syntax      node --check, 0 failures across the tree
    contract    declaration counts rose by exactly the helpers added (copykeys, FAILEDELEMENT,
                SKIPPEDELEMENT, PUBLISHHYPERSLICE, verbositylevel, colorcoreof = +6)
    dataflow    bootsim: 56 rows, 0 aborts, 0 missing globals after both cycles
    comments    0 runs
    gates       cross-file verification PASS · RELEASE GATE ALLOWED (v9 and v10)

## What the audits say is left

    21 repeated statement groups (97 sites) — mostly two-line response literals whose keys differ per
    handler, plus argument lists that are already tool calls.
    5 duplicate function groups (10 sites) — the four deferred in REASONED 20 plus
    GETDYNAMICMESSAGETYPES, which needs a proposal about DYNAMICMESSAGETYPESREF before either copy can
    go.
