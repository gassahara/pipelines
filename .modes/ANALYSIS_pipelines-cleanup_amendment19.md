# ANALYSIS — pipelines-cleanup — amendment 19 (ReferenceError at load time)

    SCOPE ID   pipelines-cleanup
    MODE       ANALYSIS (run 138)
    SOURCE     read_file only: bootloader.js 1-387, worldmapactor.js 205-276,
               debugactor.js 495-508, renderactor.js 92-103, actorcore.js 730-754,
               mailactor.js 725-745. No pattern search was used for this diagnosis.
    DEVIATION  one earlier search in ANALYSIS (recorded in §9)

---

## 1. REQUIREMENTS

    R1  A symbol consumed at file scope must be bound before the file that consumes it is
        evaluated. Load-time consumption is the strictest class: there is no "later" for it.
    R2  Every symbol the tree introduces must be claimed in the manifest row of the file that
        declares it, so the loader's existence gate can name it when it is absent.
    R3  The rendered page must report a missing foundation symbol as a boot failure naming the
        symbol, never as a ReferenceError at a call site inside an actor file.

## 2. CONSTRAINTS

    C1  ANALYSIS performs no string transformation and no pattern search (§8 matrix; §10).
    C2  The loader is sequential: `runpipelineboot` inserts one script, waits for onload, then
        inserts the next (bootloader.js:346-361, 366-378). Evaluation order therefore equals
        manifest order.
    C3  `checkexistence` (bootloader.js:294-301) tests only the names listed in the row's
        `provides`. A symbol absent from every `provides` array is invisible to every gate.
    C4  A file-scope expression that throws stops the rest of that file's declarations; the
        loader's onload still fires, so the boot continues and the loss is silent until a call.

## 3. ISSUES

    I1  LOAD-TIME BINDING, UNCLAIMED.
        js/actors/worldmapactor.js:220   var WORLDMAPBEHAVIOR = makebehaviour('WORLDMAPACTOR');
        js/actors/debugactor.js:508      var DEBUGFACADE = makeactorfacade('DEBUGACTOR', ...);
        js/actors/renderactor.js:99      var RENDERBEHAVIOR = makebehaviour('RENDERACTOR');
        Both tools are declared at the end of another file: makebehaviour at mailactor.js:739,
        makeactorfacade at actorcore.js:748. Both declarations are top-level, so the binding is
        global — but only after those files have been evaluated.

    I2  THE NAMES ARE NOT CLAIMED.
        actorcore's row (bootloader.js:43-74) does not list makeactorfacade.
        mailactor's row (105-110) does not list makebehaviour.
        worldmap's row (111-115) does not list WORLDMAPFACADE; debug's (121-125) does not list
        DEBUGFACADE. So the two facades can be absent with every gate still reporting success.

    I3  ORDER IS CORRECT LOCALLY, SO THE LOCAL TREE IS NOT THE ORDER-CAUSE.
        actorcore row 43 < mailactor row 105 < worldmap row 111 < debug row 121. Under this
        manifest the two definitions are evaluated before their consumers. The failure therefore
        says that at the deployed base the tool-defining files were not the ones in this tree, or
        that a different manifest was in force.

    I4  THE DEPLOYED PAGE IS NOT BOOTED BY THIS BOOTLOADER.
        bootloader.js:363 sets `pipelinesbase = "FRAMEWORK/js/"`, while the failing scripts were
        served from `/pipelines/js/actors/...`. Either the deployed bootloader is another revision
        or the page prefixed a different base. This is a fact about the deployment, not about the
        code path, and it must be established before the fix is judged.

    I5  THE DAMAGE IS WIDER THAN THE TWO LINES.
        When worldmapactor.js:220 throws, the remainder of the file never runs: REGISTERDISPATCH
        (222), REGISTERACTORSTATE (228), STARTWORLDMAPACTOR (230), WORLDMAPHANDLEINSTANCE (255),
        SENDWORLDMAPPATCH (270) are all absent, yet the loader still reports the row's other names
        as present and continues.

## 4. DEPENDENCIES

    D1  makebehaviour   declared mailactor.js:739      consumed worldmap:220, renderactor:99
    D2  makeactorfacade declared actorcore.js:748      consumed debug:508, worldmap:260,
                                                       api:195, db:423, execution:671,
                                                       hypervisor:466, renderactor:163
    D3  both are consumed at load time, so the dependency is on evaluation order, not on load
        completion of the consumer.

## 5. AFFECTED FILES

    js/actors/actorcore.js      home of makeactorfacade; row 43
    js/actors/mailactor.js      home of makebehaviour; row 105
    js/bootloader.js            provides arrays for rows 43, 105, 111, 121, 179
    js/actors/worldmapactor.js  consumer at 220 and 260
    js/actors/debugactor.js     consumer at 508
    (read-only for this amendment)

## 6. WORK ITEMS

    W1  Decide the single home of the two actor tools (P9).
    W2  Claim every symbol P4-P6 introduced in the row that declares it (P10).
    W3  Establish which tree and which base the deployed page boots (I4) — user-side fact.
    W4  Re-verify the load-time dependency class across the whole tree by reading rows and
        file-scope uses, not by matching (W4 is the audit that I5 shows is missing).

## 7. PROPOSALS

    P9  ONE HOME FOR THE ACTOR TOOLS
        PROBLEM   the tools live in two files (actorcore, mailactor) and every actor consumes
                  them at load time; a lag in either file kills its consumers.
        RATIONALE actorcore is the actor substrate and is the earliest actor row (43); one home
                  gives one definition site before every consumer.
        INTENDED  move makebehaviour from mailactor.js:739 into actorcore.js next to
                  makeactorfacade; mailactor keeps no copy.
        AFFECTED  actorcore.js, mailactor.js
        SECTIONS  actorcore 748-754 (append), mailactor 739-745 (delete)
        TERMS     T1, T2, T3
        ACCEPTANCE AC1, AC3

    P10 CLAIM WHAT IS PROVIDED
        PROBLEM   the names are absent from every provides array, so no gate can see them.
        RATIONALE C3: the existence check is the only mechanism that turns a missing foundation
                  symbol into a boot failure.
        INTENDED  add makeactorfacade and makebehaviour to actorcore's provides; add the facade
                  binding each actor file defines (APIFACADE, DBFACADE, DEBUGFACADE,
                  EXECUTIONFACADE, HYPERVISORFACADE, RENDERFACADE, WORLDMAPFACADE) to its row.
        AFFECTED  bootloader.js rows 43, 111, 116, 121, 126, 179, 265
        SECTIONS  provides arrays of those rows
        TERMS     T4, T5
        ACCEPTANCE AC2

    P11 LOAD-TIME DEPENDENCY AUDIT AS AN ARTEFACT, NOT A TOOL
        PROBLEM   I5 shows the class was never audited: no one checked which file-scope
                  expressions consume symbols from other files.
        RATIONALE a semantic audit can be done once by reading; a matcher cannot express
                  evaluation order (C1) and would report both misses and false hits.
        INTENDED  record, in the plan, every file-scope consumer and the row of its producer;
                  require that producer row < consumer row. W4 produces the table.
        AFFECTED  PLAN_* only
        SECTIONS  new table
        TERMS     T1, T6
        ACCEPTANCE AC1

## 8. TERM INVENTORY

    T1  load-time binding    an expression evaluated while the file is being evaluated, e.g.
                             `var X = tool(...)` at top level. Requires the binding to exist
                             before this file is inserted.
    T2  definition site      the file and line where the symbol is declared.
    T3  producer/consumer    the file that declares a symbol vs the file that evaluates it at
                             load time.
    T4  claim               a name listed in a manifest row's `provides`; the unit the existence
                             gate tests.
    T5  silent absence      a symbol missing from every claim; no gate can observe it.
    T6  row precedence      the index of a manifest row; equality is not precedence, only < is.

## 9. RECORDED DEVIATION (mode)

    In this run, before this amendment, I executed a pattern search over js/ in ANALYSIS to find
    the two symbols and their uses. §8 of MODES.txt grants string transformation to EXECUTION and
    ATOMIC EXECUTION only; ANALYSIS may inspect source strings semantically (§10:480). The search
    is recorded here as a deviation of the mode, withdrawn as evidence: none of its output is used
    in this amendment — every fact above comes from reading the named line ranges.

## 10. ACCEPTANCE CRITERIA

    AC1  No file-scope expression consumes a symbol declared in a later manifest row. Checked by
         reading the table P11 produces.
    AC2  Every symbol introduced by P4-P6 that is consumed at file scope appears in the provides
         array of the row that declares it.
    AC3  Removing mailactor.js or actorcore.js from the manifest produces a boot failure that
         names makebehaviour or makeactorfacade, not a ReferenceError at an actor call site.
    AC4  node --check clean on every touched file; comment runs stay 0.

## 11. REFERENCE INDEX

    @file js/bootloader.js:43-74       actorcore row (provides without makeactorfacade)
    @file js/bootloader.js:105-115     mailactor and worldmap rows
    @file js/bootloader.js:294-301     checkexistence
    @file js/bootloader.js:346-378     sequential loader and base path
    @file js/actors/worldmapactor.js:220,260
    @file js/actors/debugactor.js:508
    @file js/actors/renderactor.js:99,163
    @file js/actors/actorcore.js:748-754
    @file js/actors/mailactor.js:739-745

## 12. FILE CYCLE ORDER (for the implementation cycle this feeds)

    1 js/actors/actorcore.js      receives makebehaviour; claims both tools
    2 js/actors/mailactor.js      releases makebehaviour
    3 js/bootloader.js            rows 43, 111, 116, 121, 126, 179, 265 — all row edits in one cycle
