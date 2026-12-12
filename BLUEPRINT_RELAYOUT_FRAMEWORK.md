# BLUEPRINT — relayout framework capability (materialisation of P1-P5)

Mode: BLUEPRINTS, inside BLUEPRINT-EXECUTION-CYCLE. Frozen semantics:
`REASONED_RELAYOUT_FRAMEWORK.md` §7 (hashes verified). This plan may read source only to find *where*
a frozen proposal lands. It decides nothing new: every operation below carries the proposal it
materialises, and the file cycle order is fixed here because the edges out of INSTRUCTIONS never come
back.

Gates run for **every** file cycle, in this order, and recorded in the trace:

| gate | what it establishes | how |
|---|---|---|
| G1 correctness | every instruction applied, no unauthorised operation, complete resulting file on disk | `apply_instructions.py` exit 0, `on_disk_readback=PASS` |
| G2 syntax | the file still parses | `node --check <file>` exit 0 |
| G3 dataflow | the declaration inventory changed only by the declared additions, and nothing removed is referenced | `audit_relayout.py` inventory diff against the pre-cycle backup |
| G4 contract | every name the manifest claims for a file is declared in it; the new type is in both name tables and in the manifest `types`; the new file's manifest row precedes `renderactor.js` | `audit_relayout.py` contract section |

A gate that cannot run is recorded as *not yet verified*, never as a pass. The compiler-side row
(G4 as it applies to `blockcompilersblocks.js`) cannot run while that file is unread, and is marked so.

## 1 — Roster, in cycle order

| # | file | proposals | state |
|---|---|---|---|
| F1 | js/messageregistry.js | P4 (name table) | COMPLETE |
| F2 | js/actors/actorcore.js | P2 (after-hook registry) | COMPLETE |
| F3 | js/actors/renderactorrelayout.js | P1, P3, P5, message of P4 | COMPLETE (created) |
| F4 | js/actors/renderactor.js | P2 (name + registration), P4 | COMPLETE |
| F5 | js/factory/domqueryconstants.js | P4 (command list) | COMPLETE |
| F6 | js/bootloader.js | P4 (manifest row), P2 (type in `types`) | COMPLETE |
| F7 | js/actors/mailactor.js | P2 (the one hook call at `INVOKEHANDLER`) | COMPLETE |
| F8 | js/actors/renderactorprimitives.js | P4 (validator list — site moved from `typesystem.js`) | COMPLETE |
| F9 | js/factory/blockcompilersblocks.js | P4 (dispatch case) | COMPLETE |

Order constraints that decided it: F2 declares the registry F4 registers into, so F2 precedes F4;
F3 must load before F4 because F4's registration block names `RENDERRELAYOUTAFTER` at load time, and
the manifest row (F6) is what makes F3 load, so F6's *row order* must place F3 before the
`renderactor.js` row — which the instructions do; F1 precedes everything because the dispatch key is
the uppercase type string (`messageregistry.js:164-165`); F5 and F6 are rows in tables consumed at
compile/boot, so they follow the code that they name.

## 2 — Per-file requirements tables

Each table is what the instruction group carries, so the cycle reads its own context instead of
re-deriving it from the analysis.

### F1 — js/messageregistry.js

| item | requirement |
|---|---|
| proposals | P4 (R4.6: `RELAYOUT` must be named in `MESSAGETYPES`) |
| invariant to preserve | `MAILBOXFILTERTYPES` unchanged; the literal stays a single `Object.freeze({...})` |
| operation | `INSERT_AFTER "  LOADINGINDICATOR: 'LOADINGINDICATOR',\n"` → `  RELAYOUT: 'RELAYOUT',\n` |
| verification | G1 exit 0; G3 inventory unchanged (no declarations added or removed); G4 `RELAYOUT` present once |
| gate risk | none: an added key cannot remove a name |

### F2 — js/actors/actorcore.js

| item | requirement |
|---|---|
| proposals | P2 (R2.1 seam; I2.1 totality) |
| invariant to preserve | the five existing registries and `makebehaviour` byte-identical; the new registry uses the tree's `copykeys` + `Object.freeze` idiom |
| operation | `INSERT_BEFORE "function REGISTERACTORSTATE(ACTORNAME, INITIAL) {\n"` → the block declaring `ACTORAFTERHOOKSREF`, `REGISTERACTORAFTERHOOK`, `GETACTORAFTERHOOKS`, `DISPATCHAFTERHOOKS` |
| verification | G1; G2 `node --check`; G3 inventory delta = exactly 4 additions (`ACTORAFTERHOOKSREF`, three functions), nothing removed; G4 the manifest's `actorcore` provides list is unchanged and still resolves |
| gate risk | `copykeys` is defined later in the same file (function declaration, hoisted) — legal, and G2 confirms |

### F3 — js/actors/renderactorrelayout.js (new)

| item | requirement |
|---|---|
| proposals | P1 (pass, report, exports), P3 (measure, fit, guard ladder), P5 (latch, coalescing, descriptors, marker), P4 (message type + handler + registrations) |
| invariant to preserve | no regex; no application vocabulary; every DOM read through guardable helpers |
| operation | `create:true` + `PREPEND` of the staged content (24 803 bytes) |
| verification | G1; G2 `node --check`; G3 n/a (new file, inventory is the declared set); G4 every `provides` name in F6's entry is declared here |
| gate risk | `requireelement`/`SKIPPEDELEMENT` are resolved at call time, not load time, so a missing helper surfaces on first message rather than at boot — recorded, and F6's load order keeps the handler file after the helpers |

### F4 — js/actors/renderactor.js

| item | requirement |
|---|---|
| proposals | P2 (R2.1 registration; I2.5 one watch), P4 (R4.6 second name table) |
| invariant to preserve | `RENDERBEHAVIOR`, `CREATEENQUEUER` and every enqueuer untouched |
| operations | (1) `INSERT_AFTER "    PANELAYOUT: 'PANELAYOUT',\n"` → `    RELAYOUT: 'RELAYOUT',\n`; (2) `INSERT_AFTER "REGISTERDISPATCH('RENDERACTOR', RENDERBEHAVIOR);\n"` → `REGISTERACTORAFTERHOOK('RENDERACTOR', RENDERRELAYOUTAFTER);` + `RENDERRELAYOUTWATCH();` |
| verification | G1; G2; G3 inventory unchanged; G4 `RELAYOUT` in `RENDERACTORNAMES`, hook registration present once |
| gate risk | both names are resolved at load; F2 and F3 precede this row in the manifest, which F6's row order guarantees |

### F5 — js/factory/domqueryconstants.js

| item | requirement |
|---|---|
| proposals | P4 (R4.1 message-only membership; I4.1 partition) |
| invariant to preserve | `domquerygetters` and `domquerysetters` byte-identical; `relayout` appears in `domquerymessages` only |
| operation | `REPLACE` of the `messages` list's last line + closing `]);` with the same line carrying `, 'relayout'` |
| verification | G1; G3 inventory unchanged (three `var` declarations, same order); G4 `relayout` absent from the setters list |
| gate risk | the setter rule would refuse every well-formed call if this row landed in `domquerysetters`; the audit asserts its absence there |

### F6 — js/bootloader.js

| item | requirement |
|---|---|
| proposals | P4 (manifest row + `provides`), P2 (`RELAYOUT` in the renderactor `types` array) |
| invariant to preserve | every existing entry, and `runpipelineboot`/`bootpipeline` untouched |
| operations | (1) `INSERT_BEFORE "  { src: 'actors/renderactor.js', provides: [\n"` → the new entry with 12 `provides` names; (2) `REPLACE "'LOADSCRIPT', 'LOADINGINDICATOR'"` → the same with `, 'RELAYOUT'` |
| verification | G1; G2; G3 inventory unchanged; G4 row order (new entry index < `renderactor.js` index), every `provides` name declared in F3, `RELAYOUT` in the type list |
| gate risk | a `provides` name that F3 does not declare fails the boot existence test at runtime; that is exactly what G4 checks statically |

### F7 — js/actors/mailactor.js (complete)

| item | requirement |
|---|---|
| proposals | P2 (R2.1: the single call site) |
| target | after a handler has been invoked inside `INVOKEHANDLER`, before the dispatch returns — one statement |
| verification | G1; G2; G3 inventory unchanged; G4 `DISPATCHAFTERHOOKS` is declared in F2 and called here exactly once |
| resolution | located at `mailactor.js:131-145` (`INVOKEHANDLER` is provided by this file, manifest:112). The result is bound to `OUT` and returned, so the hook cannot change a message's response |

### F8 — js/actors/renderactorprimitives.js (complete)

| proposals | P4 (R4.1-R4.4) |
| site | the plan first named `typesystem.js`; reading it showed `validatedomqueryblock` delegates to `VALIDATEDOMQUERYCOMMAND` (`typesystem.js:338-351`), provided by this file, so the row lands in `DOMQUERYCOMMANDREGISTRY.messages` |
| operation | `REPLACE "'canonical'"` → `"'canonical', 'relayout'"`; `idexempt` and `setters` untouched |

### F9 — js/factory/blockcompilersblocks.js (complete)

| proposals | P4 (R4.5 dispatch case) |
| resolution | the domquery dispatch is the `switch (cmd)` at `blockcompilersblocks.js:261-302`; one case added. This is the row that carried **O4.5 UNDECIDABLE**, now established |

## 3 — What the cycle must not do

- No file-cycle operation touches a file outside this roster.
- No operation renames or deletes anything; the only structural write in the tree remains the
  overflow wrapper the corrector already performs.
- No semantic choice is made in an instruction. Where a shape was unknown (F7, F8, F9), the cycle
  stops at that file and records it, rather than guessing — an instruction authored from a guess is
  the wall crossed from the materialisation side.

## 4 — Requirements table for each executed file (outcome)

Recorded in `.modes/TRACE_C0_*.json` per file: instruction ids, sha256 before/after, byte delta,
`all_instructions_applied`, `no_unauthorised_operation`, `file_checks`, `on_disk_readback`. The gates
G2-G4 are recorded in `BLUEPRINT_RELAYOUT_FRAMEWORK.md` §5 after the audit run.

## 5 — Gate results

| gate | result | evidence |
|---|---|---|
| G1 | PASS x9 | nine `TRACE_C0_*.json`, exit 0 each |
| G2 | PASS x9 | `node --check` on every changed `.js` and the new module, exit 0 |
| G3 | PASS x8 | `.modes/AUDIT_relayout.json`: `removed: []`, `order_preserved: true`; only F2 added declarations (4) |
| G4 | PASS x18 rows | manifest row, row order, twelve `provides` resolved, both name tables, manifest `types`, message-only membership in both command lists, hook registered, watch installed, validator row, dispatch case, hook call site |
| behaviour | PASS (26 checks) | `.modes/SMOKE_relayout.txt`, exit 0 |

The compiler row that `PROOF_RELAYOUT_FRAMEWORK.md` §5 held as O4.5 UNDECIDABLE is now established by
F9; the note lives in `EXECUTION_RELAYOUT_FRAMEWORK.md` §5 rather than as an edit to the frozen
REASONED artefact.
