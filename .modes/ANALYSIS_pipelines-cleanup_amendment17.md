# ANALYSIS — pipelines-cleanup — amendment 17 (semantic deviation D3)

    SCOPE ID   pipelines-cleanup
    MODE       ANALYSIS (returned upstream by D3, run 127)
    DEVIATION  D3: the blueprint ordered work by LOAD order; the ledger executes by ROSTER
               (scope) order and refuses to reopen a COMPLETE file
    PROPOSALS  P2-P7 reopened (DRAFT); P1 and P8 remain FROZEN

---

## 17.1 What failed, measured

    observed  bootloader.js closed in its first cycle with 1 of its 6 planned row edits;
              worldmapactor, renderactorprimitives, renderactorstyle, blockcompilers,
              txtransformset and txtypes closed before their planned operations could run;
              cross-verify: "file cycles completed out of roster order" (atomic package
              completed roster position 30 while 3-29 were pending).
    cause     the plan's ordering was load order (manifest rows). The ledger's ordering is
              scope insertion order, it never reopens a COMPLETE file, and `scope order` is
              only writable in ANALYSIS/BLUEPRINTS. Load order and execution order are
              independent axes; I conflated them.
    effect    P2 splits not materialised (blockcompilers 1428, style 1020 > ceiling),
              P3 rows not removed (drift_rows=2), P4 worldmap facade missing,
              P6 two of three tools missing, P5 enqueue family missing,
              P7 two delegations impossible.

## 17.2 Correction — the ordering rule (replaces the plan's §3 assumptions)

    O1  A tool lives in the file with the LOWEST ROSTER POSITION among its users, not the
        lowest manifest row. A re-run must preserve monotonic completion order, so a file may
        never depend on a later roster position.
    O2  Manifest rows are written by `js/bootloader.js` in ONE cycle, and bootloader is roster
        position 1, so that cycle runs FIRST in the resumed set; rows may reference files that
        are created later in the run (existence is checked at the end, not per row).
    O3  Every re-run proceeds in roster order; no atomic package may span a position gap.
    O4  A file emptied by a merge stays on disk as a 0-byte tombstone until the user's manual
        sync removes it; its manifest row is deleted so nothing loads it.

## 17.3 Amended tool homes (these are the only semantic changes)

    P5  makeenqueue          → js/actors/worldmapactor.js (roster 13, earliest enqueuer)
    P5  makeconfigsetter     → js/factory/mailboxconfig.js (unchanged, roster 39; its only users
                               are its own two setters)
    P5  makemapper           → js/factory/blockcompilers.js (unchanged, only user)
    P6  requireelement       → js/actors/renderactorhandlerio.js (roster 21, earliest user)
    P6  getstylizercore      → js/actors/renderactorhandlerio.js (same home, same reason)
    P6  applystylemap        → js/actors/renderactorhandlersetters.js (unchanged, materialised)
    P6  convergeloop         → js/actors/renderactorcorrections.js (created by the P2b split)
    P7  trampoline, cloneobj,
        iswhitespace          → js/factory/tokenscanner.js (unchanged home); the copying sites in
                               stylizerutilities (roster 45) and pipelinecompilers (42) keep
                               their own copies: they execute BEFORE the home, so delegating
                               would invert the ordering rule. Withdrawn from P7's extent and
                               recorded as accepted duplication.
    P3  txtypes → txtransformset: both files are STALE, so the merge is materialised in roster
        order (txtransformset receives, txtypes is emptied).

## 17.4 Resumed work list (roster order)

    1  js/bootloader.js       all row edits: delete context, callwithstack, renderactormetrics,
                              txtypes, tuning/limits; add blockcompilersblocks,
                              blockcompilerstheory, renderactorcorrections
    2  js/actors/worldmapactor.js  makeenqueue + P4 facade/behaviour
    3  js/actors/renderactorhandlerio.js  requireelement + getstylizercore, then use them
    4  js/actors/renderactorhandlerqueries.js, layout, theme  guard sites → requireelement
    5  js/actors/renderactorhandlersetters.js  unchanged (already materialised)
    6  js/actors/renderactorprimitives.js  unchanged (metrics append already materialised)
    7  js/actors/renderactorstyle.js  split 830-1021 into corrections
    8  js/factory/blockcompilers.js   split 148-478 and 484-816 into the two new files
    9  js/nodes/txtransformset.js     append txtypes; js/nodes/txtypes.js emptied
   10  the three new files           created by 7 and 8
   11  js/factory/pipelinecompilers.js, js/factory/stylizerutilities.js  verification only

## 17.5 Acceptance for the resumed run

    AC3  every file ≤1000 lines (blockcompilers ~780, style ~830)
    AC11 manifest rows: 57 − 3 (merged-away) + 3 (new files) = 57 rows, missing_src=0,
         drift_rows=0
    AC5  every merged block appears exactly once, byte-identical
    AC13 the four 0-byte tombstones are recorded for the user's manual deletion
