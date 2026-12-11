# BLUEPRINT — pipelines-cleanup

    SCOPE ID   pipelines-cleanup
    MODE       BLUEPRINTS (run 5, meta-cycle BLUEPRINT-EXECUTION-CYCLE)
    AUTHORITY  ANALYSIS d36d1d83 · FORMAL dc947231 · PROOF b402dbb8 · REASONED e276a05a
               (eight proposals FROZEN; semantic state CLEAN)
    RULE       this plan materialises the frozen proposals and decides nothing semantic

---

## 1. Coverage — every reasoned proposal, in order

    order  proposal  extent                                                    files
    1      P1        strip 71 comment runs / collapse blanks                     14
    2      P3        five merges into lower rows, one orphan deletion            11
    3      P2        three splits / one range deletion                           7
    4      P4        actor facade tool                                           9
    5      P5        five wrapper factories                                      12
    6      P6        five render tools                                           8
    7      P7        six shared primitives                                       6
    8      P8        manifest rows for P1-P7 + audit tool                        2

Structural work (P2/P3) runs before the wrapper work (P4-P7) so that the tool homes exist in
their final files; P8 closes the table last, in the same atomic package as any run that changes
a `src`.

Every proposal is covered; no operation in this plan lacks a proposal reference, and no
proposal lacks an operation. Coverage is checked by `$M verify-cross` at the end of the cycle.

---

## 2. Verification protocol (applied to every file cycle, all four gates)

**G1 correctness.** `apply_instructions.py` verifies every operation's `expected` count and every
`post` predicate; after the last operation it verifies the complete resulting string, writes it
atomically, and records a trace. A file cycle is complete only when exit code is 0.

**G2 syntax.** For every `.js` file in the cycle:

    node --check <file>          → exit 0, no output

Recorded `EXTERNALLY-EXECUTED` in the trace. A file that fails `node --check` is not complete;
the cycle stops and the failing operation is re-derived from the text on disk.

**G3 dataflow audit (definition before use, no later definition).**
Two mechanical parts:
 (a) `jscheck.py closure <file> <ranges>` for any file where a range was removed or moved —
     `LEAKED_REFERENCES=0`;
 (b) `jscheck.py cmpdecls <file> <file>` / `decls` — the declaration set of the resulting file is
     identical to the planned set (moved declarations present exactly once, no name lost).
For the manifest, `jscheck.py manifest` must report the planned row count and order.

**G4 contract verification (framework and block calls).**
 (a) framework surface: `jscheck.py drift js/bootloader.js js` — `missing_src=0`,
     `drift_rows=0`; every name a row claims is declared by that row's file;
 (b) block calls: every `fn`/`writer` block call in the tree is a `(inputs, deps, properties)`
     call whose free identifiers resolve against `inputs`/`deps`/builtins — the analyser's own
     contract (`docs/ANALYSERS.md` §2). It is checked by reading the affected blocks; the
     analyser itself runs at boot and cannot be executed here, so this gate is
     `LLM-EVALUATED` over the affected regions and is recorded as such, not as a pass from a
     tool that never ran;
 (c) every wrapper keeps its global name, parameter list and arity: `jscheck.py decls` before
     and after, diffed by name and arity.

**Mode-escape prevention (every iteration).**
Before each file cycle the plan's requirements table is re-read; the operations are searched for
a choice the frozen proposal does not already contain. A cycle that would need one is stopped
and recorded as a DEVIATION naming the proposal — never resolved in place. No file cycle reads
source to decide anything; it reads only to locate the exact string the plan names.

---

## 3. File roster and requirements table

Legend: `ops` = operations of this file's group; `contracts` = global names that must exist
unchanged after the cycle; gates = which of G1-G4 apply beyond G1.

### 3.1 Package A — boot configuration (atomic, manifest-coupled)

    file                          ops                                     contracts
    js/factory/mailboxconfig.js   append fnmaxsourcechars (P3e)            MAILBOXCONFIG,
                                                                          mailboxresolve,
                                                                          bootloadermailboxconfig,
                                                                          appinitmailboxconfig,
                                                                          MAILBOXCONFIGFIELDORDER,
                                                                          fnmaxsourcechars (new)
    js/factory/tuning/limits.js   whole file removed (P3e)                 fnmaxsourcechars (moved)
    js/bootloader.js              row 2 deleted (P8)                       pipelinesmanifest,
                                                                          runpipelineboot,
                                                                          bootpipeline,
                                                                          checkexistence,
                                                                          checkregistration,
                                                                          checkstateregistration,
                                                                          pipelinesbase

    gates: G1, G2, G3(b), G4(a). Invariant: row 1 still precedes every consumer of
    `fnmaxsourcechars` (parser row 5).

### 3.2 Package B — functional core (atomic, manifest-coupled)

    file                            ops                                   contracts
    js/evalstack.js                 append 4 declarations from callwithstack (P3a)
    js/factory/callwithstack.js     removed (P3a)
    js/actors/worldmapactor.js      append 3 declarations from context (P3b)
    js/context.js                   removed (P3b)
    js/actors/renderactorprimitives.js  append 3 declarations from metrics (P3c)
    js/actors/renderactormetrics.js removed (P3c)
    js/nodes/txtransformset.js      append 4 declarations from txtypes (P3d)
    js/nodes/txtypes.js             removed (P3d)
    js/bootloader.js                rows for the five removed files deleted (P8)

    gates: G1, G2, G3(a,b), G4(a,c). Invariant: every appended block is byte-identical to the
    removed file's text (Q3.3).

### 3.3 Package C — block compiler split (atomic, manifest-coupled)

    file                                  ops                                    lines
    js/factory/blockcompilersblocks.js    create: 148-478 moved (P2a)            331
    js/factory/blockcompilerstheory.js    create: 484-816 moved (P2a)            333
    js/factory/blockcompilers.js          remove both ranges; keep 1-142+818-1435 760
    js/bootloader.js                      two rows inserted before row 54        —
    js/factory/blockcompilers.js          P1: comments 34-36, 930-933 removed    —

    gates: G1, G2, G3(a,b), G4(a,c). Invariant: `createblockcompilers` still resolves
    `makecaptureerror`, `compilehttpblock`, `compileloaderblock`, `buildtheoriesdebug` as
    globals (D2) — the new rows load before the parent.

### 3.4 Package D — render style split (atomic, manifest-coupled)

    file                                  ops
    js/actors/renderactorcorrections.js   create: 830-1021 moved (P2b), then P6 loop tool
    js/actors/renderactorstyle.js         remove 830-1021; P1 comment 332; P6 probes/loop
    js/bootloader.js                      one row inserted after style, before layout
    js/actors/renderactorhandlerlayout.js P6 guard prologues, loop call sites

    gates: G1, G2, G3(a,b), G4(a,c). Invariant: every `LC*`/`SU*` name still resolves at a row
    ≤ the layout row.

### 3.5 Package E — parser range deletion (atomic, manifest-coupled)

    file                    ops                                          result
    js/factory/parser.js    delete 171-507 (P2c)                          909 lines
    js/bootloader.js        no row change (only if the conditional split fires)

    gates: G1, G2, G3(a), G4(c). Invariant: 23 declarations removed, 0 external references
    (verified before the cycle; re-verified after).

### 3.6 Package F — orphan deletion (single file, no manifest row exists)

    file                                ops
    js/factory/pipelinecompiler.js       removed (P3f)

    gates: G1, G3(b). Invariant: `pipelinecompilers.js` still declares all 27 names.

### 3.7 Packages G-M — comment removal, one file per cycle

Fourteen files, one cycle each, in this order (largest last so an interrupted cycle leaves the
small files done): `js/utils.js`, `js/actors/apiactor.js`,
`js/actors/renderactorhandlercanonical.js`, `js/factory/writertransformers.js`,
`js/nodes/txconvert.js`, `js/nodes/txdetect.js`, `js/nodes/txtransformset.js`,
`js/nodes/txprojection.js`, `js/nodes/txcanonical.js`, `js/nodes/txentry.js`,
`js/blocks/txblocks.js`, `js/factory/blockcompilers.js` (already covered in C),
`js/bootloader.js` (already covered in A/B), `js/actors/renderactorstyle.js` (covered in D).

    ops      strip each comment run, then collapse the blank run it leaves (P1)
    gates    G1, G2. Invariant: token stream minus comments unchanged (Q1.4); the three
             `https://` literals in utils.js intact.

### 3.8 Packages N-Q — wrapper tools (one file per cycle, tool first)

    package  proposal  files (tool home first)
    N        P4        actorcore (tool) → an actor per cycle: api, db, debug, execution,
                       hypervisor, render, worldmap
    O        P5        actorcore (registry tool), mailactor (enqueue), mailboxconfig
                       (config setter), verbosity (log level), blockcompilers (mapper),
                       then the call sites in the actor files that carry families
    P        P6        primitives (requireelement, getstylizercore) → setters (applystylemap)
                       → queries, layout, theme, io (call sites) → corrections (convergeloop)
    Q        P7        tokenscanner (trampoline, cloneobj, iswhitespace, scannumber) →
                       writertransformers, pipelinecompilers, stylizerutilities,
                       colorutils (ishexdigit, linearchannel)

    gates: G1, G2, G3(b), G4(b,c). Invariant: every wrapper keeps name, params, arity and
    return shape; each behaviour has exactly one implementation.

### 3.9 Verified-only files (no operations)

The remaining files carry no comment, no duplicate the plan unifies, and no size violation.
Each is walked in its roster position and closed by verification only:

    messageregistry.js, messagetypes.js, typesystem.js, frameworkblocks.js, debugformatter.js,
    contract.js, domqueryconstants.js, fnblock.js, layoutdirectives.js, theory.js,
    pipelinediagnostics.js, closureconsolidator.js, pipelineorchestration.js, package files
    not otherwise touched, dbactor.js (only P4/P5 wrappers — listed there), renderactor.js,
    renderactorevents.js, txnode.js, blocks/ruleblocks.js, functorial/maybe.js,
    fundamental/domref.js, renderactorhandlerqueries.js, renderactorhandlertheme.js,
    renderactorhandlerio.js, renderactorhandlersetters.js (P6), actorcore.js (P4/P5)

    gates: G1 (nothing to apply), G2 (node --check), G4(a) as part of the final cross-file gate.

---

## 4. Final cross-file verification

    $M verify-cross
    jscheck.py drift js/bootloader.js js      → missing_src=0, drift_rows=0
    jscheck.py comments js/**/*.js            → 0 runs, exit 0
    jscheck.py closure for every removed range → 0 leaks
    node --check on every file                 → 0 failures
    per-file line counts                       → max ≤1000; sub-100 files = the seven retained
    name inventory before/after                → only added tool names and moved declarations

---

## 5. Escape prevention, per iteration

Every file cycle carries its requirements table (§3) into INSTRUCTIONS, and the instruction
group repeats the proposal and plan reference per operation. A cycle stops with a DEVIATION
when: an `expected` string does not occur exactly as written; a postcondition fails; a wrapper
would need a name/arity/return change the plan does not state; a tool would need a placement
the row table forbids; or a moved block would have to be edited to fit. In each case the source
stays untouched and the cycle returns upstream rather than choosing.

## 6. Resumption protocol

A cycle that cannot finish in the current context stops at a file boundary (never inside a
file) and names: the last completed file, its hash, the next file, its instruction group and
the first operation not yet applied. The tree is left bootable at every package boundary
because each package that changes a `src` carries its manifest rows in the same atomic commit.
