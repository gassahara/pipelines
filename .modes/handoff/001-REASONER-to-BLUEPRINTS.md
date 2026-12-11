# HANDOFF — REASONER → BLUEPRINTS

## 1. Position

    leaving      REASONER
    entering     BLUEPRINTS (not yet authorised: needs an explicit directive)
    run          4, meta-cycle ANALYSIS-REASONER-CYCLE (semantic cycle complete)
    scope id     pipelines-cleanup
    directive    "ANALYSIS - REASONCER CYCLE <-- al iterations until all proposals are fully
                 specified, fully formalized and fully reasoned"
    ledger       .modes/state.json — MODE: REASONER | SEMANTIC: CLEAN | FREEZE: ESTABLISHED
    context      budget not measured by /context in this CLI session; artefacts are on disk and
                 referenced by path, so the next mode can start without the conversation

## 2. Authority (frozen; do not re-decide)

    .modes/ANALYSIS_pipelines-cleanup.md   d36d1d83dba4
    .modes/FORMAL_pipelines-cleanup.md     dc947231cda2   (revision 2)
    .modes/PROOF_pipelines-cleanup.md      b402dbb88991
    .modes/REASONED_pipelines-cleanup.md   e276a05afff3

## 3. Proposal state

    P1  FROZEN  comment elimination: 71 runs / 183 lines / 14 files; lexer-driven; blank collapse
    P2  FROZEN  ceiling: blockcompilers split 760+331+333; style split 829+192; parser −337 → 909
    P3  FROZEN  floor: 5 merges into lower rows; orphan deleted; 7 retained with reasons
    P4  FROZEN  makeactorfacade / makebehaviour / startactorverbosity over 7 actor files
    P5  FROZEN  5 wrapper factories (bool-set registry, config setter, log level, enqueue, mapper)
    P6  FROZEN  requireelement, getstylizercore, applystylemap, convergeloop, stepfields
    P7  FROZEN  trampoline, cloneobj, iswhitespace, scannumber, ishexdigit, linearchannel
    P8  FROZEN  manifest rows for P2/P3 + tools/manifestaudit.py (report-only)

## 4. File state

61 files S0, all PENDING; 0 executed; no deviation open. 6 files are removed by P3
(callwithstack, context, renderactormetrics, txtypes, tuning/limits, pipelinecompiler) and 3
are created by P2 (blockcompilersblocks, blockcompilerstheory, renderactorcorrections), so the
executed roster is 58 (59 with the conditional parser split).

## 5. Term state

    resolved   comment token, comment run, blank collapse, concern, file ceiling (1000),
               file floor (100), merge direction, row index, contract name, tool function,
               named wrapper, guard prologue, convergence loop, trampoline, declared behaviour
               change, drift
    resolved   the six tool names of P4-P7 and their homes: actorcore (makeactorfacade,
               makeboolsetregistry), mailactor (makebehaviour, makeenqueue), mailboxconfig
               (makeconfigsetter), verbosity (makeloglevel), blockcompilers (makemapper),
               primitives (requireelement, getstylizercore), setters (applystylemap),
               corrections (convergeloop), style (stepfields), tokenscanner (trampoline,
               cloneobj, iswhitespace, scannumber), colorutils (ishexdigit, linearchannel)
    unresolved OUT OF SCOPE this cycle: ownership of SUBMIT/EXPECT/GETACTIONRESULT and the five
               messagetype globals (ISSUE I2); tx merge keying (I9)

## 6. Decisions and deviations

    D-analysis-1  C2 was FALSE (five sources reported absent; they exist). Corrected in
                  ANALYSIS iteration 3; five files read whole (1 132 lines).
    D-analysis-2  parser layer range widened 4 spans → 171-507 after O-P2-3 failed.
    D-analysis-3  P6(d) rewritten after O-P6-4 failed (axisstep ≠ buildstep).
    D-analysis-4  P7 rewritten after O-P7-2/O-P7-3 failed (trampoline fallback; wtisws \ufeff).
    deviations    none open; the four violations are recorded in REASONED §2 as resolved.

## 7. Evidence (EXTERNALLY-EXECUTED only)

    bnf_check.py FORMAL --terms terms  → exit 0, BNF CHECK: PASS, 62 non-terminals,
                                          91 terminals, 28 term mappings
    jscheck comments  js/**/*.js        → exit 1 (14 files, 71 runs, 183 lines)
    jscheck closure   parser 171-507    → exit 0, 23 declarations, LEAKED_REFERENCES=0
    jscheck cmpdecls  orphan pair       → shared=27, only_in_first=0, only_in_second=2
    jscheck drift     bootloader.js js  → rows=58, missing_src=0, drift_rows=0
    jscheck refs      "factory/pipelinecompiler.js" → HITS=0
    jscheck compare   ×14 pairs         → 11 equal-but-name, 3 not equal (recorded)

## 8. Settled facts (do not re-derive)

    F1  pipelinesmanifest: 58 rows, all sources exist; bootloader.js:1-276.
    F2  provides: no false claim today; several hundred declared-but-unclaimed names.
    F3  three files >1000: blockcompilers 1435, parser 1246, renderactorstyle 1021.
    F4  parser's tentative-kind layer is exactly 171-507 and is unreferenced outside itself.
    F5  pipelinecompiler.js is an unreferenced older revision; 27/27 names shared.
    F6  the render handler family has 60 distinct RENDERHANDLER_* names and no name collision;
        the duplication is in shapes (16+8 guard prologues, 15 stylizercore probes, 5 loops).
    F7  trampoline is called by five CORRECT* loops and declared in tokenscanner.js.
    F8  ES5 discipline: var/function only; no regex literal anywhere in the tree.

## 9. Next legal acts

    enter BLUEPRINTS (needs the directive) →
      read ANALYSIS §5, §11 and the eight frozen proposals;
      map each proposal to files, order and sections; do not locate anything semantic.
    Then INSTRUCTIONS per file in the roster order of ANALYSIS §11, EXECUTION per file, and the
    release gate. A discovery that changes meaning returns to ANALYSIS as a DEVIATION.

## 10. Erratum (post-freeze, immaterial)

Two late distiller reports (`.modes/raw/FACTS_A.md`, `FACTS_B.md`, produced from the same read
reports) surfaced arithmetic inconsistencies in the *read reports*, not in the frozen artefacts:

    E1  READ_G1's ten per-file line counts sum to 1 975, not its stated 1 974. The per-file
        numbers come from read_file's own total_lines and are authoritative, so the tree total
        is 19 970, not the 19 969 written in ANALYSIS §0. No proposal uses the total; every
        bound check (1 000 / 100) uses per-file counts and is unaffected.
    E2  READ_G6's aggregate "43 comment runs" disagrees with its per-file sum (46); READ_G4's
        oversized-function count is labelled inconsistently (7 / 8 / 9 names). The comment
        census that P1 rests on was measured by `jscheck.py` (71 runs / 183 lines / 14 files),
        which supersedes both hand counts.

Neither is corrected in the frozen artefacts: a hash change would unfreeze eight proven
proposals for a ±1-line total and two superseded hand counts. Recorded here so BLUEPRINTS does
not inherit them as facts.
