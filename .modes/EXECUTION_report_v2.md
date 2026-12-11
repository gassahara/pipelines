# EXECUTION report — pipelines-cleanup, ledger v2 (run 144)

    64/64 file cycles COMPLETE · 0 unresolved deviations · freeze intact

## 1. Tree state, measured

    comments      0 runs, 0 lines, 0 files (jscheck comments, exit 0)
    syntax        64/64 files, node --check exit 0
    ceiling       largest file 828 lines (renderactorstyle); nothing over 1000
    manifest      56 rows, missing_src=0, drift_rows=0
    splits        blockcompilers 19 = 12 + 2 + 5, style 59 = 47 + 12, no duplicate, none lost

    file sizes after the pass
      828 renderactorstyle       627 blockcompilersblocks    480 blockcompilers
      321 blockcompilerstheory   192 renderactorcorrections  139 txtransformset
        1 context, callwithstack, renderactormetrics, pipelinecompiler, tuning/limits (tombstones)

## 2. What each proposal got

    P1  comments         MET in the tree: 0 runs anywhere. The instructions that removed them sit
                         in the archived ledger, so this ledger's coverage check cannot see P1 —
                         the only unmet line in verify-cross, and a bookkeeping gap, not a code one.
    P2  ceiling          MET. parser 1246→909 (earlier), blockcompilers 1428→480 + 627 + 321,
                         style 1020→828 + 192. Every part ≥100 lines except corrections (192, fine).
    P3  floor            MET. Merges complete: callwithstack→evalstack, context→worldmapactor,
                         renderactormetrics→primitives, tuning/limits→mailboxconfig,
                         txtypes→txtransformset; pipelinecompiler empty and unrowed.
    P4  facades          MET. makeactorfacade/makebehaviour adopted by api, db, debug, execution,
                         hypervisor, mail, render, worldmap.
    P5  factories        PARTIAL. makeenqueue declared in apiactor and adopted by ENQUEUEAPI and
                         ENQUEUEFETCH; the other actors' enqueue bodies were left as they are.
                         Five registry families, five log levels and five DB verbs are collapsed
                         (earlier pass).
    P6  render tools     PARTIAL. requireelement + getstylizercore declared in handlerio and
                         adopted at 39 sites (io 1, layout 20, queries 6, theme 19 minus overlap →
                         measured: 15 stylizercore probes + 19 element guards). applystylemap in
                         setters. convergeloop NOT declared: the LC fixers would need their control
                         flow rewritten, which is a semantic change no proposal authorised.
    P7  primitives       PARTIAL. colorutils (one ishexdigit, linearchannel unified) and
                         writertransformers (trampoline, iswhitespace) delegate; stylizerutilities
                         now calls iswhitespace. cloneobject→cloneobj NOT adopted: cloneobj is a
                         shallow own-key copy, cloneobject walks entries, so delegation would change
                         behaviour. Recorded as a rejected consolidation, not a missing one.
    P8  manifest         MET. Four rows deleted, three added, 56 rows, no drift.

## 3. Deviations in this ledger

    D1  js/context.js, op I001    an empty file cannot carry `expected`; re-issued as APPEND "\n"
    D2  renderactorcorrections    file_checks keyed on a name occurring six times inside the moved
                                  block; re-keyed on two unique declaration lines
    both RECOVERED; no source was hand-edited at any point

## 4. The one gate line still red

    CROSS-FILE VERIFICATION  "proposal P1 is not materialised by any executed instruction"
    cause: P1's operations ran in the previous ledger. This ledger re-verified those files; a
    verification-only group carries no proposal, so the coverage set has no P1 member. The tree
    satisfies P1 (0 comment runs); the ledger's record cannot show it without a new P1 instruction,
    and a COMPLETE file cannot be reopened. Fixing it would mean a third pass whose only purpose is
    bookkeeping — left visible rather than papered over.
