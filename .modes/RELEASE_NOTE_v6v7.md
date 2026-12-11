# RELEASE NOTE — load-time binding defect (P9, P10, P11, P12)

    SCOPE       pipelines-cleanup (ledgers v6 and v7)
    TRIGGER     Uncaught ReferenceError: makebehaviour is not defined
                  worldmapactor.js:220 · Uncaught ReferenceError: makeactorfacade is not defined
                  debugactor.js:508

## 1. What was wrong

    Both call sites are file-scope bindings (`var X = tool(...)` at top level), so the binding must
    exist before the file is evaluated. Both tools were declared at the end of another file —
    makebehaviour in mailactor.js:739, makeactorfacade in actorcore.js:748 — and neither name was
    claimed in any manifest row's `provides`.

    Row order in this tree was already correct (actorcore 43 < mailactor 105 < worldmap 111 <
    debug 121 < renderactor 179), and a faithful reproduction of the loader (bootsim.js: sequential
    insertion, onload before the next) loads all 56 rows with zero aborts. The published page was
    therefore running a tree in which the two tool-defining files were older than the actors that
    consume them — a partial deployment — and nothing in the boot reported it, because unclaimed
    names are invisible to `checkexistence`.

## 2. What changed

    P9   one home: makebehaviour moved verbatim from mailactor.js:739-745 into actorcore.js, after
         makeactorfacade. Reduces from two to one the files whose staleness can break the actors.
    P10  eight manifest rows now claim what they provide: makeactorfacade and makebehaviour in
         actorcore's row; APIFACADE, DBFACADE, WORLDMAPFACADE, DEBUGFACADE, EXECUTIONFACADE,
         RENDERFACADE, HYPERVISORFACADE in their own rows. A missing definiens is now a boot
         failure that names the symbol.
    P11  the degree-0 dependency table (nine instances, every producer row < consumer row) is held
         in PLAN_r6_p9_p10.md. It is not a ledger proposal: it produces no string operation.
    P12  base parity. Measured this run: /pipelines/js/actors/worldmapactor.js = 200,
         /pipelines/FRAMEWORK/js/actors/worldmapactor.js = 404, and no FRAMEWORK directory exists
         in the repository. The loader's base becomes "js/".

## 3. Verification actually run

    correctness   node --check: 0 failures across all 64 files
    contract      declarations actorcore 87 → 88, mailactor 52 → 51, bootloader 8 → 8; the moved
                  function is byte-identical to the one removed
    dataflow      bootsim.js (new): 56 rows loaded, 0 aborts, 0 missing globals
    dataflow/neg  negative_control.py (new): with makebehaviour removed from a scratch copy, the
                  simulation reports 2 aborts — "ReferenceError: makebehaviour is not defined" at
                  worldmapactor (row 24) and renderactor (row 38) — plus
                  "MISSING actors/actorcore.js -> makebehaviour". The gate can go red; the same
                  run against the real tree is green. This is the reproduction of the reported
                  error and the proof that P10 makes it nameable.
    gates         cross-file verification PASS · RELEASE GATE ALLOWED (both ledgers)
    tree          0 comment runs · no file over 1000 lines

## 4. What this does NOT fix

    The published page. It serves js/actors/worldmapactor.js at line 220, which is the current
    source, while the two tool files there are older. Until actorcore.js and mailactor.js are
    re-published alongside the actors, the console will keep showing the two ReferenceErrors —
    but after this change the boot report will also name the missing symbol instead of passing
    silently.

    Order of publication matters only for the first load: actorcore.js before the actors that bind
    facades, mailactor.js before renderactor/worldmapactor. The manifest already enforces that.

## 5. Outstanding, by earlier cycles

    Five 1-byte tombstones wait for a manual removal (the executor is string-only):
        js/context.js · js/factory/callwithstack.js · js/actors/renderactormetrics.js
        js/factory/pipelinecompiler.js · js/factory/tuning/limits.js
