# ANALYSIS — pipelines-cleanup — amendment 18 (measured facts for the resumed run)

    SCOPE ID   pipelines-cleanup
    MODE       ANALYSIS (run 127, D3 open)
    SOURCE     every number below was read from disk or from .modes/state.json this run

---

## 18.1 Roster, measured (position → file → status)

    01 bootloader BLOCKED   02 context STALE      03 debugformatter C   04 evalstack STALE
    05 frameworkblocks C    06 messageregistry C  07 messagetypes C     08 typesystem C
    09 utils C              10 verbosity STALE    11 actorcore STALE    12 apiactor STALE
    13 dbactor STALE        14 debugactor STALE   15 executionactor S   16 hypervisoractor S
    17 mailactor STALE      18 renderactorevents C 19 canonical C       20 handlerio C
    21 handlerlayout C      22 handlerqueries C   23 handlersetters S   24 handlertheme C
    25 renderactor STALE    26 metrics STALE      27 primitives STALE   28 style C
    29 worldmapactor STALE  30 blockcompiler C    31 blockcompilers C   32 callwithstack S
    33 closureconsolidator C 34 colorutils STALE  35 contract C         36 domqueryconstants C
    37 fnblock C             38 layoutdirectives C 39 mailboxconfig S    40 parser STALE
    41 pipelinecompiler S   42 pipelinecompilers C 43 pipelinediagnostics C 44 orchestration C
    45 stylizerutilities C  46 theory C           47 tokenscanner C     48 writertransformers S
    49 txcanonical C        50 txconvert C        51 txdetect C         52 txentry C
    53 txnode C             54 txprojection C     55 txtransformset C   56 txtypes C
    57 txblocks C           58 ruleblocks C       59 maybe C            60 domref C
    61 tuning/limits STALE  62 blockcompilersblocks PENDING
    63 blockcompilerstheory PENDING              64 renderactorcorrections PENDING

    Corrigendum to amendment 17 §17.3 (the positions there were estimates):
        E1'  makeenqueue home is `js/actors/apiactor.js`, roster 12 — not worldmapactor (29).
             apiactor already declares ENQUEUEAPI (162) and ENQUEUEFETCH (173); every other
             enqueuer is at roster 13-29.
        E2'  requireelement / getstylizercore home is `js/actors/renderactorhandlerio.js`,
             roster 20; users are layout 21, queries 22, theme 24, style 28, corrections 64.

## 18.2 The ordering consequence that decides the run shape

    cross_verify compares completion `seq` in ROSTER order and requires it monotone. A partial
    re-run cannot be monotone: a STALE file at roster 10 would receive a higher seq than the
    COMPLETE files at roster 18-60 that kept their old seqs. Therefore the resumed run is a
    FULL PASS: all 64 files, in roster order, each with a registered instruction group — real
    operations where §18.4 needs them, verification-only otherwise. 40 files that are already
    correct re-run as `n_ops=1, sha unchanged`.

## 18.3 Split boundaries, measured against the declaration tables

    blockcompilers.js (1428 lines, 20 top-level declarations)
        keeps  1-480    buildproperties … compileloaderblock          (12 decls, 480 lines)
        ->  blockcompilersblocks.js   802-1428  buildtheoriesdebug_full, createblockcompilers
                                                (the `compilers[...]` registry, 627 lines)
        ->  blockcompilerstheory.js   481-801   buildtheoriesdebug, removenodefromast,
                                                countnodes, runregionfixpoint, runnamefixpoint
                                                (5 decls, 321 lines)
        Both boundaries fall exactly on a top-level function start (802 and 481 are declaration
        lines from `jscheck decls`), so no body is cut.

    renderactorstyle.js (1020 lines)
        keeps  1-828    … SUCHECKFOCUSVISIBILITY (818-828)
        ->  renderactorcorrections.js 829-1020  LCCORRECTIONMAXITER + 11 LC* functions
                                                (192 lines, 12 decls; 829 is the var line)

    Sizes after the pass: 480 / 627 / 321 / 828 / 192 — every part above the 100-line floor
    except the corrections file, which is accepted because it is one concern (layout-correction
    checks and their fixers) and is created by a split, not by an author choosing a small file.

## 18.4 Manifest edits, with the exact rows they touch (read from bootloader.js)

    delete  39      { src: 'factory/callwithstack.js', provides: ['callwithstack'] },
    delete  140     { src: 'context.js', provides: ['createinitialworldmap','updateworldmap','select'] },
    delete  147-149 { src: 'actors/renderactormetrics.js', source:'actors/renderactor.js', provides: [] },
    delete  214     { src: 'nodes/txtypes.js', provides: ['TXTYPES', …] },
    (the tuning/limits row was removed in run 7 and is already gone)

    insert after 229  blockcompilersblocks.js  provides: ['buildtheoriesdebug_full','createblockcompilers']
    insert after that blockcompilerstheory.js  provides: ['buildtheoriesdebug','removenodefromast',
                                               'countnodes','runregionfixpoint','runnamefixpoint']
    insert after 155  renderactorcorrections.js provides: ['LCCORRECTIONMAXITER',
                      'LCGETCANDIDATEELEMENTS','LCCHECKSPACINGDOC','LCCORRECTSPACINGDOC',
                      'LCCHECKOVERLAPDOC','LCCORRECTOVERLAPDOC','LCCHECKSCROLLABILITYDOC',
                      'LCCORRECTSCROLLABILITYDOC','LCCHECKCONTROLLEDOVERLAYDOC',
                      'LCCORRECTCONTROLLEDOVERLAYDOC','LCCHECKOVERFLOWDOC','LCCORRECTOVERFLOWDOC']

    Row count: 57 - 4 + 3 = 56. Drift after the pass: 0 (every remaining row's provides are
    declared in the file it names; the emptied sources no longer have rows).

## 18.5 P3.4 withdrawal — txtypes

    txtypes.js is 61 lines, 5 declarations (TXTYPES, txtypeschema, txtypewhy, txtypevalidate,
    txtypecheck), one concern: the type vocabulary for the tx nodes. The merge into
    txtransformset is NOT materialisable: both files are COMPLETE, their file records carry only
    P1, so D3 does not stale them, and the ledger does not reopen a COMPLETE file. P3.4 is
    withdrawn and the file is retained under the floor exception (single concern, consumed by
    txtransformset and txblocks). This is the one place where the reasoned plan is not fulfilled,
    and the reason is the ledger's, not the code's.

## 18.6 Runnable set, measured

    Non-COMPLETE (enterable today): 24 files — bootloader, context, evalstack, verbosity,
    actorcore, apiactor, dbactor, debugactor, executionactor, hypervisoractor, mailactor,
    handlersetters, renderactor, metrics, primitives, worldmapactor, callwithstack, colorutils,
    mailboxconfig, parser, pipelinecompiler, writertransformers, tuning/limits, plus the three
    PENDING creations.

    COMPLETE (not enterable): 40 files. Measured: `enter EXECUTION --file <complete file>`
    returns "FATAL: <file> status is COMPLETE, expected PENDING/OPEN".

## 18.7 Blocker that survives amendment 18

    The full pass required by §18.2 starts at roster 1 and must continue through roster 60,
    but roster 3 (debugformatter) is COMPLETE and not enterable, and the seq check demands
    monotonicity across ALL files. So no run shape satisfies both rules while two-thirds of the
    roster is COMPLETE.

    Two ledger-level remedies, both outside what ANALYSIS may do:
        (a) relax the seq rule for files whose content is unchanged since their last cycle, or
        (b) reopen every proposal (P1-P8) so that D3 stales all 64 files and the pass is
            monotone by construction — which needs D3 to be re-issued, and the forward-edge
            defect of §17/§18 to be fixed first.

