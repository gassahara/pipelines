# PLAN — pipelines-cleanup — revision 2 (new ledger, run 5)

    SCOPE ID   pipelines-cleanup
    AUTHORITY  ANALYSIS amendment18 (3dce276a352b) · FORMAL (167b8f0c5e0a, §12-§13) ·
               PROOF (6f4da109c085, §6-§7) · REASONED (955a9285ef53, §5-§6)
    PROPOSALS  P1-P8 FROZEN, semantic CLEAN

## 1. Order rules this roster obeys

    H1  every tool home precedes every user of that tool
    H2  a split target follows its parent in the same pass
    H3  the manifest's owner is last and carries all of its row edits at once (SKILL.md:93)

    consequence: tokenscanner (home of trampoline/cloneobj/iswhitespace) is scheduled before
    pipelinecompilers and stylizerutilities, so amendment 17's withdrawal of those two
    delegations is UN-WITHDRAWN — P7 is restored to its full extent. P3.4 (txtypes) is restored
    too: both files are PENDING on this ledger, so the merge is materialisable.

## 2. Stop rules

    The pass continues file by file until all 64 are COMPLETE. A file cycle stops only on an
    error (precondition, postcondition, syntax). No stop for capacity, no stop between batches,
    no "next:" announcements. Gates are evaluated at the end of the pass, not after each file.

## 3. Per-file requirements (the table every cycle is worked against)

    code  V verify-only (register the group, sha unchanged, node --check)
          T tool declared   U uses the tool   F facade   S split source   C created file
          A merge target    M merge source (emptied)   R manifest rows

    01  js/context.js                              V    P3       tombstone: 0 bytes, row removed; verify it stays empty
    02  js/debugformatter.js                       V    -        no comment, no duplicate; verify only
    03  js/evalstack.js                            V    P3a      holds callwithstack's declaration; verify it stays
    04  js/factory/callwithstack.js                V    P3a      tombstone: 0 bytes, row removed
    05  js/frameworkblocks.js                      V    -        verify only
    06  js/messageregistry.js                      V    -        verify only
    07  js/messagetypes.js                         V    -        verify only
    08  js/typesystem.js                           V    P4       holders already collapsed; verify only
    09  js/utils.js                                V    P1       comment removed; verify only
    10  js/verbosity.js                            V    P5       log levels collapsed; verify only
    11  js/actors/actorcore.js                     V    P5       five registries collapsed; verify only
    12  js/actors/apiactor.js                      T+U  P5       declare makeenqueue(ACTION,PAYLOAD); ENQUEUEAPI and ENQUEUEFETCH call it
    13  js/actors/dbactor.js                       V    P5       five verbs collapsed; verify only
    14  js/actors/debugactor.js                    V    -        verify only
    15  js/actors/executionactor.js                V    -        verify only
    16  js/actors/hypervisoractor.js               V    -        verify only
    17  js/actors/mailactor.js                     V    P4       holds makeactorfacade/makebehaviour/makeloglevel; verify only
    18  js/actors/renderactorevents.js             V    -        verify only
    19  js/actors/renderactorhandlercanonical.js   V    P1       comments removed; verify only
    20  js/actors/renderactorhandlerio.js          T+U  P6       declare requireelement/getstylizercore; the 15 stylizercore probes call the helper
    21  js/actors/renderactorhandlerlayout.js      U    P6       guard prologue -> requireelement
    22  js/actors/renderactorhandlerqueries.js     U    P6       guard prologue -> requireelement
    23  js/actors/renderactorhandlersetters.js     V    P6       applystylemap materialised; verify only
    24  js/actors/renderactorhandlertheme.js       U    P6       guard prologue -> requireelement
    25  js/actors/renderactor.js                   V    P4       facade + behaviour materialised; verify only
    26  js/actors/renderactormetrics.js            V    P3c      tombstone: 0 bytes, declarations live in primitives
    27  js/actors/renderactorprimitives.js         V    P3c      holds metrics' declarations; verify only
    28  js/actors/renderactorstyle.js              S+U  P2b,P6   cut 829-1020 into the corrections file; probes -> getstylizercore
    29  js/actors/renderactorcorrections.js        C    P2b,P6   create from style 829-1020; declare convergeloop
    30  js/actors/worldmapactor.js                 F    P4       facade trio -> makeactorfacade; behaviour -> makebehaviour
    31  js/factory/blockcompiler.js                V    -        verify only
    32  js/factory/blockcompilers.js               S    P2a      cut 481-801 and 802-1428 into the two parts
    33  js/factory/blockcompilersblocks.js         C    P2a      create from blockcompilers 802-1428 (the compilers registry)
    34  js/factory/blockcompilerstheory.js         C    P2a      create from blockcompilers 481-801 (theories + fixpoints)
    35  js/factory/closureconsolidator.js          V    -        verify only
    36  js/factory/colorutils.js                   V    P7       ishexdigit/linearchannel unified; verify only
    37  js/factory/tokenscanner.js                 V    P7       home of trampoline/cloneobj/iswhitespace; verify only
    38  js/factory/contract.js                     V    -        verify only
    39  js/factory/domqueryconstants.js            V    -        verify only
    40  js/factory/fnblock.js                      V    -        verify only
    41  js/factory/layoutdirectives.js             V    -        verify only
    42  js/factory/mailboxconfig.js                V    P3e      holds fnmaxsourcechars; verify only
    43  js/factory/parser.js                       V    P2c      tentative layer removed, 909 lines; verify only
    44  js/factory/pipelinecompiler.js             V    P3f      tombstone: 0 bytes, no row
    45  js/factory/pipelinecompilers.js            U    P7       cloneobject -> cloneobj
    46  js/factory/pipelinediagnostics.js          V    -        verify only
    47  js/factory/pipelineorchestration.js        V    -        verify only
    48  js/factory/stylizerutilities.js            U    P7       inline whitespace test -> iswhitespace
    49  js/factory/theory.js                       V    -        verify only
    50  js/factory/writertransformers.js           V    P1,P7    delegations materialised; verify only
    51  js/nodes/txcanonical.js                    V    P1       comments removed; verify only
    52  js/nodes/txconvert.js                      V    P1       comments removed; verify only
    53  js/nodes/txdetect.js                       V    P1       comments removed; verify only
    54  js/nodes/txentry.js                        V    P1       comments removed; verify only
    55  js/nodes/txnode.js                         V    -        verify only
    56  js/nodes/txprojection.js                   V    P1       comments removed; verify only
    57  js/nodes/txtransformset.js                 A    P3d      append txtypes' five declarations
    58  js/nodes/txtypes.js                        M    P3d      emptied after the append; row deleted
    59  js/blocks/txblocks.js                      V    P1       comments removed; verify only
    60  js/blocks/ruleblocks.js                    V    -        verify only
    61  js/functorial/maybe.js                     V    -        verify only
    62  js/fundamental/domref.js                   V    -        verify only
    63  js/factory/tuning/limits.js                V    P3e      tombstone: 0 bytes, row removed
    64  js/bootloader.js                           R    P3,P8    manifest: delete 4 rows, insert 3, total 56

## 4. Gates for this pass

    G1  comments      jscheck comments over the tree: 0 runs, 0 lines, 0 files
    G2  syntax        node --check on every file, exit 0 each
    G3  ceiling       no file over 1000 lines; expected max 828 (style) and 627 (blocks)
    G4  floor         no new file under 100 lines; smallest new file 192 (corrections)
    G5  manifest      56 rows, missing_src=0, drift_rows=0
    G6  declarations  parent = parts (check_bands.py, re-run after the splits)
    G7  order         cross-verify PASS: monotone seqs in roster order
