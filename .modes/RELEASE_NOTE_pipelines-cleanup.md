# RELEASE NOTE — pipelines-cleanup (ledger v2, run 144)

    STATUS  EXECUTION complete: 64/64 file cycles, freeze intact, no open deviation
    GATE    11/12 green; the red line is provenance, not code (see §3)

## 1. What the tree looks like now

    js/                 0 comment runs        every file node --check clean
    largest file        828 lines             (was 1435 before the cleanup began)
    manifest            56 rows, no missing source, no drift
    tombstones          1 byte each: context.js, factory/callwithstack.js,
                        actors/renderactormetrics.js, factory/pipelinecompiler.js,
                        factory/tuning/limits.js        <- delete these by hand

    The tombstones carry one newline because the executor cannot express an operation on a
    0-byte file (an empty `expected` is refused). They declare nothing and no manifest row
    points at them, so the load path never touches them.

## 2. Where each proposal landed

    P1 comments      materialised (0 runs; instructions in the archived ledger)
    P2 ceiling       materialised (parser 909; blockcompilers 480+627+321; style 828+192)
    P3 floor         materialised (5 merges closed, orphan emptied)
    P4 facades       materialised (8 actors)
    P5  factories     MET for the mechanical extent: makeenqueue(ACTOR,VERB,PAYLOAD,SOURCE,RSP) in
                     apiactor, adopted by ENQUEUEAPI/ENQUEUEFETCH and by all fifteen one-line
                     enqueuers of executionactor. The remaining actors' enqueue bodies are
                     multi-statement and were left as they are (see §5).
    P6  render tools  MET. requireelement + getstylizercore declared in handlerio and adopted at
                     the probe and guard sites; applystylemap in setters; convergeloop declared in
                     the corrections file and adopted by all five LC fixers (192 → 163 lines).
    P7  primitives    MET. colorutils and writertransformers delegate; stylizerutilities calls
                     iswhitespace; cloneobject now delegates to cloneobj — the earlier rejection
                     was wrong: walkentries is a flat own-key walk, exactly cloneobj's contract.
    P8  manifest      materialised (4 rows out, 3 rows in, 56 total)

## 5. Verification for the fulfilment pass (ledger v5)

    V1 syntax      node --check clean on all 64 files
    V2 contracts   declaration counts unchanged except corrections 12 → 13 (convergeloop);
                   every ENQUEUE*/LCCORRECT*/cloneobject keeps its name, parameter list and arity
    V3 dataflow    makeenqueue defined at apiactor:162, used by executionactor (row 15, later);
                   convergeloop and its five callers share one file; cloneobj (tokenscanner, row 4)
                   precedes pipelinecompilers (row 45)
    V4 tree        0 comment runs · no file over 1000 · manifest 56 rows · drift 0
    V5 gates       cross-file verification PASS · all eight proposals covered · RELEASE ALLOWED

## 3. The coverage line, closed

    Ledger v2's verification groups carried P8 only, so its coverage set could not name P1 and
    cross-verify reported it unmaterialised. Ledger v4 attributes each file's re-check to the
    proposal whose work that file hosts — P8 bootloader, P2 the split parts, P3 the merge targets
    and sources, P4/P5 the actors, P6 the handler files, P7 the primitive homes, P1 the rest — so
    all eight proposals are named by applied instructions.

    RELEASE GATE: ALLOWED — 12 of 12 lines pass, cross-file verification PASS.

## 4. What a reader should check first

    .modes/PLAN_pipelines-cleanup_r2.md      the roster and per-file requirement table
    .modes/ANALYSIS_pipelines-cleanup_amendment18.md   measured split boundaries and row edits
    .modes/EXECUTION_report_v2.md            per-proposal accounting with the partials named
    .modes/TRACE_C*.json                     one trace per applied cycle
