# PLAN — pass 5 (fulfil the remaining reasoned extent)

    SCOPE ID   pipelines-cleanup
    PURPOSE    materialise the parts of P5, P6 and P7 that the previous passes left open:
                 P5  one enqueue tool, adopted by the 15 one-line enqueuers of the execution actor
                 P6  convergeloop declared in the corrections file and adopted by all five fixers
                 P7  cloneobject delegates to cloneobj (the two were measured identical this run:
                     walkentries is a flat own-key walk, exactly cloneobj's contract)
    ORDER      the roster of PLAN revision 2, unchanged: tool homes before users, split parts after
               their parent, bootloader last
    FILES WITH OPERATIONS
               js/actors/apiactor.js            1 op   tool reshaped to (ACTOR,VERB,PAYLOAD,SOURCE,RSP)
               js/actors/executionactor.js     15 ops  one-liners -> makeenqueue
               js/actors/renderactorcorrections.js 6 ops convergeloop + five fixers
               js/factory/pipelinecompilers.js  1 op   cloneobject -> cloneobj
    EVERY OTHER FILE
               verification-only, attributed to the proposal it hosts (pass 4 attribution)

## Verification this pass runs

    V1 correctness     node --check on every file after its cycle
    V2 contract        declaration counts per file unchanged except the intended additions:
                       corrections 12 -> 13 (convergeloop), others equal. Names, parameter lists
                       and arity of every ENQUEUE*/LCCORRECT*/cloneobject stay as they were.
    V3 dataflow        no new global is read before its producer loads: makeenqueue is defined in
                       apiactor (row 12) and used by executionactor (row 15); convergeloop and
                       trampoline live in the same file as their callers; cloneobj is defined in
                       tokenscanner (row 4) and used by pipelinecompilers (row 45).
    V4 syntax/tree     comments 0, no file over 1000, manifest 56 rows, drift 0
    V5 gates           cross-verify monotone, coverage P1..P8, release gate

## Stop rule

    A file cycle stops on an error only. No stop between files, no capacity claim, no "next:".
