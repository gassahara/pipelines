# HANDOFF — pipelines refactor (session-managed; docs/ is readonly design reference)

Mode: IMPLEMENTATION. Only `js/**` is edited by the session; `docs/**` is never edited.
Gate: `node check/bootcheck.js` (static manifest load) and `node check/bootcheck.js --boot`
(real `boot()` E2E: manifest -> worldmap -> frontmodule -> root program -> `run()` -> fn block
through EXECUTIONACTOR -> env assertion). Both must exit 0 before any hand-off.

## 0. Design constraints (binding, from the operator)

CODE: functional recursive/declarative; no OO-isms; **no regex** (already 0 in the tree — keep 0);
consumer identifiers lowercase with no dashes/underscores, ACTOR identifiers UPPERCASE with no
dashes/underscores; files <=2000 lines but consolidated as large as possible; descent parsers and
function application preferred to JSON objects transmitting values; no backchannel (values not
references, no globals, no `data-*`), functions fully decoupled; pipelines use only deps/inputs/
outputs; when a global is unavoidable it is encapsulated in a block.
ACTORS speak only through messages (MAILACTOR): RENDERACTOR (DOM draw/maintain, screen ids),
EVENTACTOR (event registration + a monitor table/stack of events feeding dispatchers),
STYLERACTOR (style application, element<->style table, sees context + content of the styled
element for conditional/context-aware rules), LAYOUTACTOR (same for layout).
COMPILER: one single descent-parser BLOCKCOMPILER file holding parser + translation + message
orchestration; blocks are function application; two parametrizations — single OBJECT (named) or
ARRAY (ordered); parameter values are OBJECT/STRING/NUMBER only (no referencing); registration is
done once, strongly type validated: actors own their own tables, the blockcompiler owns block
registration, everything else has a single registration path (kills the extension +
MESSAGETYPE registration sprawl).
BOOT: `appinit` must not be necessary; the bootloader exposes a parametrized `boot(...)`.
TARGETS: 800 KB total (baseline 1 081 987 B), abstraction, sparsity/readability, fewer LOC
(baseline 28 265 lines), decoupling (functions know nothing about each other).

## 1. Baseline measured (2026-12-19)

- 83 JS files, 28 265 lines, 1 081 987 bytes; largest file `renderactorhandlercontainers.js` 1050.
- 0 regex literals, 0 `new RegExp`, 0 classes, 0 user prototypes (only `Object.prototype.*`).
- 76 manifest rows; 6 one-line stub files (`context.js`, `renderactormetrics.js`, `callwithstack.js`,
  `pipelinecompiler.js`, `factory/tuning/limits.js`, `nodes/txtypes.js`).
- No tests/CI/build: `check/bootcheck.js` was written by this session as the gate.
- Known manifest drift (pre-existing, 4 rows): `BROADCAST:BLOCKEXECUTED`, `BROADCAST:BLOCKFAILED`,
  `WORLDMAPACTOR:GETENV`, `DEBUGACTOR:GETLOGS` — all registry-only (registered by actors, absent
  from manifest `owner/types` rows). Workstream 2 removes this class of drift by construction.

## 2. Workstreams

### W1 BOOT — DONE
- `js/bootloader.js`: entry is now `boot(config, ondone)` (IIFE result), `var bootapplication = boot`
  keeps the host alias; `bootpipeline(ondone, options)` unchanged in shape.
- appinit removed: no `window.APPINIT*`, no `window.APPINITBOOTLOADERMAILBOXCONFIG`, no
  `window.APPINITINITLOADER` roster read; `appinitmailboxconfig` deleted from manifest row 1.
- `js/factory/mailboxconfig.js` rewritten (83 -> 45 lines): one encapsulated block
  `MAILBOXCONFIGBLOCK {current}` + `mailboxconfigapply(cfg)` copy-on-write; `mailboxresolve` reads
  the block only. Defaults live in exactly one place (`MAILBOXCONFIG`, pollinterval 100 preserved
  from the old bootpipeline override). No window writes/reads.
- `pipelinesbase` bare global replaced by `PIPELINESBASEBLOCK` + `getframeworkbase()` /
  `setframeworkbase()` (initial value still honours a host-set `window.pipelinesbase`);
  `pipelineorchestration.js` reads the accessor.

### W2 MESSAGE REGISTRATION — DONE
Single strongly typed registration path is in place and enforced by the gates:

- `REGISTERACTORMESSAGE(actor, type, handler)` (`js/actors/mailactor.js`) is THE entry point:
  it registers the type globally (`REGISTERMESSAGETYPE`), binds it into
  `MAILACTORVOCABULARY[actor][type]`, and when `handler === null` registers it as a broadcast
  type (`REGISTERBROADCASTTYPE`). 118 standalone `REGISTERMESSAGETYPE(<var>)` calls for
  actor-bound types were deleted; only protocol/reply/db types (`APIRESULT`, `FETCHRESULT`,
  `TASKRESULT`, `DBRESULT`, `RESPONSE`, `SEND`, `ACK`, `DOMRESULT`, `EVENTLISTENERREGISTERED`,
  `SCRIPTLOADED`, `STORE`, `RESTORE`, `LIST`, `DELETE`) remain globally registered because no
  actor handles them.
- `ACTORTYPEBOUND(actor, type)` added; senders (`ANIMATIONSEND`, `CONTAINERSEND`,
  `DOMQUERYMSGTYPEFOR`, debug guards) validate against the vocabulary instead of a name table.
- Deleted the double-spelled tables: `RENDERACTORNAMES`, `APIACTORNAMES`, `DEBUGACTORNAMES`,
  `EXECUTIONACTORNAMES`, `BROADCASTNAMES` (35 static uses rewritten to literals, all tables
  were identity maps); deleted real `MESSAGEREGISTRY`/`MESSAGETYPES`/`MAILBOXFILTERTYPES`
  (`js/messageregistry.js` removed; it was dead code with `owner:TYPE` + lowercase duplicate).
- Manifest `owner:`/`types:` declarations deleted from all 6 rows (49 lines), and from the
  bootloader: `checkregistration`/`checkmanifesttypes` replaced by one `checkvocabulary()` gate
  (every binding must carry a strongly typed `type` with `.iface` object + handler function, or
  be a broadcast type) and `checkworldmapstate()`.
- Dead registration primitives removed from `actorcore.js`: `ACTORSURFACEREGISTRY`,
  `REGISTERACTORSURFACE`, `GETACTORSURFACE`, `REGISTERACTORHANDLER`, `AGGREGATEBEHAVIOR`,
  `GETAGGREGATEBEHAVIOR` (never called; `ACTORCONSUMERS` is the one dispatch table).
- Gates now FAIL on drift: `check/bootcheck.js` static run exits non-zero on any drift and
  boot E2E asserts `manifestdrift.length === 0`. Both gates green: 75 rows, 75 loaded,
  0 failures, 0 drift, `{ok:true, answer:42}`.

### W3 ACTOR SPLIT — DONE (EVENTACTOR / STYLERACTOR / LAYOUTACTOR)
- `js/actors/eventactor.js` (new): trigger registry, window/document observers, trigger fire,
  GC scheduling, the event monitor block `EVENTMONITORBLOCK` (stack of fired events, capped at
  256, `EVENTMONITOR()` accessor), own slice `ENSUREEVENTSLICE(env,'events')`, handlers
  `EVENTHANDLER_REGISTEREVENTLISTENER` / `EVENTHANDLER_UNREGISTERTRIGGER`, dispatch
  `EVENTBEHAVIOR`, facade `EVENTFACADE`. `renderactorevents.js` deleted; its two handlers and
  types moved out of `renderactorhandlerio.js`. Sends to HYPERVISORACTOR now carry sender
  `EVENTACTOR`. State is persisted in EVENTACTOR's own actor state (`{ENV: NEXTENV, RESPONSE}`),
  no WORLDMAPACTOR UPDATE backchannel. `pipelineorchestration.registereventstage` sends to
  `EVENTACTOR`; `EVENTLISTENERREGISTERED` reply type moved here.
- `js/actors/styleractor.js` (new): element -> style table in `STYLETABLEBLOCK`
  (`STYLETABLE`, `STYLETABLEGET`, `STYLETABLERECORD`, `STYLETABLECLEAR`), context/content
  descriptor `styledcontextofl(EL)` (tag/id/class/parent tag+id/text content), slice
  `ENSURESTYLESLICE`, `STYLEBEHAVIOR` + `REGISTERDISPATCH('STYLERACTOR', ...)`, `STYLEFACADE`.
  Style table is written from `applystyle` (rule application) and `applystylemap` (direct sets).
  17 messages re-bound to STYLERACTOR: REWRITESTYLEATTRS, CONSOLIDATESTYLES, SETSTYLES, SETSTYLE,
  GETSTYLE, PALETTEGENERATE, SETACCENT, OPTIMIZECONTRAST/HARMONY/TEXTVISIBILITY/BUTTONVISIBILITY,
  VERIFYCONTRAST/TEXTVISIBILITY/BUTTONVISIBILITY/HARMONY, CHECKFOCUSVISIBILITY, LEGIBILITYAUDIT.
- `js/actors/layoutactor.js` (new): element -> layout table in `LAYOUTTABLEBLOCK`
  (`LAYOUTTABLE`, `LAYOUTTABLEGET`, `LAYOUTTABLERECORD`, `LAYOUTTABLECLEAR`), `layoutcontextofl`,
  `ENSURELAYOUTSLICE`, `LAYOUTBEHAVIOR`, `LAYOUTFACADE`. 18 messages re-bound to LAYOUTACTOR:
  CHECK*/CORRECT* overflow/spacing/overlap/scrollability/controlledoverlay, PANELAYOUT,
  LAYOUTRECTIFY, ELEMENTCENSUS, GETLAYOUT, GETPOSITION, SETPOSITION, SETLAYOUT, RELAYOUT,
  PANELMEASURE. Table recorded by PANELAYOUT and applystylemap('self').
- Routing is vocabulary-derived: `ACTORFORTYPE(type)` (mailactor) returns the unique owner actor
  from `MAILACTORVOCABULARY` (null if unbound or ambiguous); `DOMQUERYACTORFOR(msgtype)`
  (blockcompilersblocks) routes DOMQUERY sends; LAYOUTSEND/ASCIISEND/CONTAINERSEND resolve
  actor via ACTORFORTYPE; LEGIBILITYSEND targets STYLERACTOR, ELEMENTCENSUS targets LAYOUTACTOR,
  SETACCENT targets STYLERACTOR. `DOMQUERYMSGTYPEFOR` now validates via ACTORFORTYPE.
- RENDERACTOR slice shrunk to `{HTML, VIEWPORT, ACTORREGISTRY, SCRIPTTAGS}` (event fields moved
  to EVENTACTOR); the response-shape guard in sendandawait and blockcompilersblocks updated to
  those keys.
- Gate proof: bootcheck fixture now sends SETSTYLES to STYLERACTOR and asserts the style table
  recorded `color:red` plus ACTORFORTYPE maps SETSTYLES->STYLERACTOR, SETLAYOUT->LAYOUTACTOR,
  REGISTEREVENTLISTENER->EVENTACTOR, RENDER->RENDERACTOR. Both gates green (77 rows).

### W4 COMPILER CONSOLIDATION — PARTIAL
Done:
- `blockcompiler.js`: `registerblockcompiler(type, compiler, analyzer)` — one call registers the
  block type + its compiler (+ optional analyzer); replaced `registerblockcompilerextension`
  (three-kind registry) and the 30 call sites collapsed to 15 single calls in the 6
  blockcompiler files. Manifest provides/requires renamed to `registerblockcompiler`.
- Block-type validation list in `typesystem.js` deleted (`validateblocktype` and 14 sibling
  dead validators); block vocabulary duplicate (`blockvocabulary.js`) deleted.
Still to do:
- Inline `parser.js` + `tokenscanner.js` into one descent-parser compiler file and re-express
  blocks as plain function application with named-object / ordered-array parametrisation
  (values only: object/string/number, no referencing).
- Collapse `blockcompilers*.js` orchestration into the single compiler file.

### W5 SIZE / LOC — IN PROGRESS
- Baseline 1,081,987 B / 28,265 lines / 83 files.
- Now 998,761 B / 25,700 lines / 80 files (target 800,000 B).
- Cut so far: dead declarations (81 functions, 58 manifest entries), `typesystem.js` dead
  validators, `blockvocabulary.js`, `domqueryconstants.js`, `closureconsolidator.js`,
  `layoutdirectives.js` (hasobj moved into writertransformers), `renderactorevents.js`,
  `messageregistry.js`, 118 duplicate `REGISTERMESSAGETYPE` calls, 6 manifest `owner/types`
  blocks, 5 duplicate name tables, 4 duplicate broadcast-type registrations, dead
  `ACTORSURFACEREGISTRY`/`AGGREGATEBEHAVIOR` primitives.
- Remaining gap requires W4's parser/compiler collapse and compaction of the large handler
  files; `check/deadscan.js` lists the remaining unreferenced declarations (consumer API such
  as `ENQUEUE*`/`make*`/`START*` is intentionally kept).
- Tooling: `check/deadscan.js` (unreferenced declarations), `check/dropsyms.js` (declaration +
  manifest entry remover), `check/bootcheck.js` (static + `--boot` gates).

## 3b. NEW REQUIREMENTS (this pass) — implemented

### STAGES / SUBSTAGES
- **RUN TYPES**: `stageruntype(stage)` (pipelineorchestration.js) — `sync` (default; the stage
  blocks until its blocks finish) and `async` (`stage.run === 'async' | stage.async === true |
  control.run === 'async'`; starts detached, does not block the pipeline).
- **TRIGGERS**:
  - `BOOT` (`command: 'BOOT'` or `stage.boot === true`) — runs sequentially at initialization.
  - DOM triggers — `EVENT` (alias `DOM`) with a trigger block or `sourceid`+`event`; the allowed
    events are the DOM event vocabulary `DOMEVENTVOCABULARY` / `DOMEVENTALLOWED` owned by
    EVENTACTOR (click, change, focus, blur, input, submit, keydown, hover, mouseexit, ...);
    registration rejects events outside the vocabulary. Trigger block `triggerelement` accepts
    any vocabulary event now.
  - VARIABLE monitoring — `EVENT`/`VARIABLE` stage with `control.variable`+`control.condition`
    or trigger block `triggervariable` (`variable`, `condition(value, env) => bool`, optional
    `delay`). Pipeline sends `REGISTERVARIABLEMONITOR` to EVENTACTOR with `VARIABLE`,
    `CONDITION` and a `READ` function (function passing, no backchannel). EVENTACTOR stores the
    watch in its monitor table (`ENV.events.MONITORS`), polls at `delay` (default 50 ms),
    fires `EVENTTRIGGERED` to HYPERVISORACTOR on a falsy->truthy edge and records in the
    event monitor stack (`EVENTMONITOR()`).
  - DOM/event monitors and the variable monitor are all EVENTACTOR tables (MONITORS ARE ACTORS).
- **REF for STAGES and BLOCKS**: `REFREGISTRYBLOCK` + `registerref(name, stageOrBlock)`,
  `getref`, `hasref`, `makeblockref(id, name, attrs)`, `makestageref(id, name, attrs)`
  (pipelinecompilers.js). `compileblock` merges a referenced BLOCK with the referencing block's
  overrides (`resolveblockref`); `runstage` resolves a referenced STAGE
  (`resolvestageelement`). Verified with fixtures: block ref and stage ref both execute.

### RENDERACTOR LIVE DOM OBJECT
- New message `GETELEMENT { ID }` (renderactorhandlerqueries.js) returns the live DOM element
  as the response value (not a descriptor). Registered as a DOMQUERY command `getelement`
  (renderactorprimitives.js) so a `domquery` block can bind the DOM object into an output.
- `DOMWALKELEMENTS` / `DOMDESCENDANTS` helpers normalise DOM object / id / array of either.
- Container blocks (`panelcontainer`, `panecontainer`, `modalpanel`, `modalform`) now also
  return `<kind>dom` = the live DOM object (via `GETELEMENT`, `CONTAINERLIVE`); MODALFORM keeps
  all its existing outputs (object, id, element id, layout, settle, parts) and adds `modalformdom`.
- `writerapply` returns `{ dom, targetid, written, style, layout }` (live DOM object included).

### STYLE / LAYOUT / OPTIMIZATION / WRITER BLOCKS
New file `js/factory/blockcompilersstyle.js`, block parametrisation by named OBJECT or ordered
ARRAY of objects (`PARAMORDERS`, `PARAMSTONAMED`, `BLOCKPARAMS`; array entries either carry known
parameter names or are positional value objects):
- `styler` — takes `dom` (DOM object/id/array), `env`, `fn(el, env)`, `rules` (DSL), `axes`;
  dispatches `APPLYSTYLE` to STYLERACTOR, which runs the JS function and/or
  `SUREWRITESTYLEATTRS` and records element->style in `STYLETABLEBLOCK`.
- `layout` — same shape via `APPLYLAYOUT` to LAYOUTACTOR; applies fn and/or layout rules
  (`{id,tag,class,props}` or `{...,fn}`) over the element subtree and records in
  `LAYOUTTABLEBLOCK`.
- `styleoptimize` / `layoutoptimize` — take `dom` + `goals` DSL (command strings or
  `{goal, options, ...}`); goals map to STYLERACTOR/LAYOUTACTOR DOMQUERY messages (defaults:
  optimizecontrast/harmony/textvisibility/buttonvisibility; correctoverflow/spacing/overlap/
  scrollability/controlledoverlay); returns `{ scheduled, goals, results, count }`. `mode:
  'async'` (or `run: 'async'`) makes it an actor-controlled async optimization (fire-and-forget,
  returns `scheduled: true`); sync is the default.
- `optimizecontrast`, `optimizeharmony`, `optimizelayout` — specific optimization blocks
  (DOM object -> a particular optimization result).
- `writerapply` — takes `html`/`id`/`transforms`/`style`/`layout`; writes via RENDERACTOR HTML,
  then applies STYLERACTOR/LAYOUTACTOR rules, fetches GETELEMENT, returns live DOM + reports.
- All registered through `registerblockcompiler` (single registration path).

### STUBS / ATAVIC CODE ELIMINATED
- Deleted 6 empty stub files (`context.js`, `renderactormetrics.js`, `callwithstack.js`,
  `pipelinecompiler.js`, `tuning/limits.js`, `txtypes.js`) and the no-op `scheduleexecution`
  wrapper in pipelinecompilers.js.
- Fixture `check/fixtures/rootprogram.js` now asserts: actor routing + style table, block ref,
  stage ref, BOOT stage, async run type, triggervariable compile, variable monitor registration
  + fire (EVENTMONITOR), live DOM via domquery `getelement`, `styler` block (named params),
  `layout` block (ordered array params), `styleoptimize` goals DSL, `writerapply`.
  Both gates green (74 rows).

### STILL OPEN
- Size target 800 KB: currently 1,032,509 B / 26,415 lines / 75 files after the new features
  (from 1,081,987 B baseline; W1-W5 dead-code/dup cleanup reached 998,761 B before this pass).
  Remaining: W4 single descent-parser block compiler collapse (parser.js 32 KB + tokenscanner.js
  12 KB + blockcompilers*.js consolidation) and compaction of large handler files.
- Consumer-identifier lowercase rule: legacy APIs still use UPPER_SNAKE-style function names
  (e.g. `SENDINSTRUCTION`, `REGISTERACTORMESSAGE`); new code follows lowercase keys. A full
  rename is a separate mechanical pass.

## 3g. UNIFIED OPTIMIZER GRAMMAR (instances: legibility, contrast/harmony/visibility, layout organizers/rectifiers)

- Added the optimizer grammar to `js/parser.js`: `optimizertype(name, spec)` registers typed optimizer
  instances in `OPTIMIZERBLOCK` built on the same `blockparams(...)` parametrization grammar:
  `{ NAME, domain, actor, commands:{check,apply}, params, check(root,args,sc), apply(root,args,sc) }`.
  Runners: `getoptimizer`, `optimizerlist`, `optimizercheck`, `optimizerapply`,
  `optimizerforcommand`, `OPTIMIZERCOMMANDHANDLER` / `OPTIMIZERHANDLERFOR(command)`
  (generates actor message handlers from the optimizer table).
- Optimizer instances:
  - style/colour domain (STYLERACTOR): `contrast` (apply `SUOPTIMIZECONTRAST`, check
    `SUVERIFYCONTRAST`), `harmony` (`SUOPTIMIZEHARMONY`/`SUVERIFYHARMONY`), `textvisibility`
    (`SUOPTIMIZETEXTVISIBILITY`/`SUVERIFYTEXTVISIBILITY`), `buttonvisibility`
    (`SUOPTIMIZEBUTTONVISIBILITY`/`SUVERIFYBUTTONVISIBILITY`), `focusvisibility`
    (`SUCHECKFOCUSVISIBILITY`), `stylerules` (`SUREWRITESTYLEATTRS`), `styleconsolidate`
    (`SUCONSOLIDATESTYLES`).
  - layout domain (LAYOUTACTOR): `layoutoverflow` (`LCCHECKOVERFLOWDOC`/`LCCORRECTOVERFLOWDOC`),
    `layoutspacing`, `layoutoverlap`, `layoutscrollability`, `layoutcontrolledoverlay`,
    `layoutrectify` (`layoutviolationsof`/`layoutpassonce`).
  - organizer domain: `panelorganizer` (`PANELDECIDE`) used by `PANELDECISIONOF`.
  - legibility domain (STYLERACTOR): `legibility` (`SULEGIBILITYCHECK`/`SULEGIBILITYCORRECT`
    with profile rows and band report) used by `RENDERHANDLER_LEGIBILITYAUDIT`.
- Refactored handlers to dispatch through the unified grammar:
  `renderactorhandlers.js` colour/visibility/verify/checkfocus handlers + `layoutengine.js`
  overflow/spacing/overlap/scrollability/controlledoverlay check/correct + rewrite/consolidate
  style handlers are generated by `OPTIMIZERHANDLERFOR(command)`;
  layoutrectify and legibility audit call `optimizercheck`/`optimizerapply`; panel heuristics
  calls `optimizerapply('panelorganizer', ...)`.
- Dead helpers removed (`CORRECTIONRESPONSE`, `MISSINGCORE`, old `LAYOUTWITHROOT` family).
- Fixture adds `optimizergrammar` probe: `optimizecontrast` -> contrast/apply,
  `checkoverflow` -> layoutoverflow/check, plus `legibility`, `panelorganizer`,
  `layoutrectify` present in `optimizerlist()`. Gates green (12 rows, 17/17 probes true).
- Size: 1,009,824 B / 25,571 lines / 13 files.

## 3f. BLOCK/OPTIMIZER ABSTRACTIONS + SINGLE PARSER/COMPILER MERGE

- **Typed block interface abstractions** (`js/parser.js`, moved from foundation):
  `objectblock(TYPE, ORDER, TYPES, COMPILE)`, `bothblock(...)` and
  `optimizerblock(TYPE, ORDER, TYPES, DEFAULTGOALS)` now build typed block interfaces for
  triggers, containers, animations, legibility/layout blocks, styler/layout, optimizers and
  writerapply. `optimizerblock` couples the typed parametrization with the shared goal runner
  (`OPTIMIZEBLOCKCOMPILER` + `STYLEOPTIMIZEGOALS` / `LAYOUTOPTIMIZEGOALS`).
- **Single parser/compiler for stages, blocks and TX** (`js/parser.js`, intentionally >2k
  lines per operator instruction allowing the compiler to exceed the file-size rule):
  merged into one module:
  - tokenizer + JS descent parser (`tokenize`, `parsesource`, `detectfreeidentifiers`),
  - typed block interface layer (`blockparams`, `blockinterface`, `validateblockparams`,
    `getblockinterface`, ...),
  - fn/block analyzer (`analyzefnblock`, `compilefnblock`, ...),
  - TX grammar (`tx*`, `TXVERBS`, `TXNORMAL`, ...),
  - stage/block builders + REF registry + persistent element wrapper,
  - typed-interface dispatch (`makecompilerconstants`, `resolveblockref`, `compileblock`),
  - core and domain block translators (fn, writer, api/fetch, io, domquery, crypto, wait,
    loader, canonical, theory, assertion, captureerror, triggers, containers, animation,
    legibility, layout, style/optimize/writerapply, ascii, ...),
  - orchestration and consumer runner accessors (`run`, `compile`, `sendandawait`,
    `wrapcompiledfn`, `runstage`, `orchestratestage`, `registereventstage`, loading, ...).
  Remaining `js/factory/foundation.js` config was folded into `js/parser.js`; old modules
  deleted (`foundation.js`, `fnblock.js`, `nodes/tx.js`, `blockcompilers.js`,
  `blockcompilersdomains.js`).
  Manifest: 12 rows / 13 files (12 modules + bootloader); parser row provides its declared
  symbols.
- Gates green: static 12 rows, 0 failures; `--boot` 16/16 probes true.
- Size: 1,001,122 B / 25,442 lines / 13 files. Further compaction remains open; the single
  compiler file is now the place for the next compaction pass.

## 3e. COMPACTION ITERATION (data + handler consolidation)

- Compacted LEGIBILITYPROFILE (`core.js`): rows/families/extra/notes/excluded are stored as
  compact value arrays and expanded at load by `legibilityrowsfrom(FIELDS, ROWS)` —
  22,657 -> 14,230 bytes.
- Compacted DOMQUERYCOMMANDS (`renderactors.js`): 40 command rows rebuilt by `domquerycmd(...)`
  from typed tuples — 9,925 -> 5,534 bytes.
- Consolidated layout check/correct handlers (`layoutengine.js`): `LAYOUTWITHROOT`,
  `LAYOUTVIEWPORT`, `LAYOUTMINGAP` + `REGISTERLAYOUTCHECK` replace repeated root/option/core
  preambles and 10 duplicated REGISTER calls (1474 -> 1441 lines).
- Consolidated `ISSETTLED`/`ISSETTLEDTASK` (identical task settle predicate) in
  `runtimeactors.js`.
- Removed remaining dead TX exports (`txismembertext`, `txismdline`, `txdoc`, `txfieldwhy`,
  `txlistfromtree`, `txheadingvalue`, `txlisttexts`, `txclonefield`, `txpicktext`,
  `TXENTITIES`) and unused `maybealgebra`, `MOTION*VALUES`, `YJRULEEFFECTS`,
  `blockinterfacetypes`.
- Size: 996,835 B / 25,194 lines / 18 files. Gates green (17 rows, 16/16 boot probes).

## 3d. TYPED BLOCK INTERFACES + PARSER/RUNNER CONSOLIDATION (function-level)

- **Typed block interfaces replace registration** (`factory/foundation.js`):
  `blockparams(mode, order, types)`, `makeblockinterface`, `blockinterface`, `getblockinterface`,
  `getblockinterfaces`, `blockinterfacetypes`, `validateblockparams`, `BLOCKINTERFACESBLOCK`.
  A block type is a frozen typed interface descriptor `{ TYPE, params:{mode,order,types},
  analyze, compile, sync }` — no `registerblockcompiler` side-effect registry
  (`blockcompilerextensionsref`/`getblockcompilerextensions` deleted).
  - Domain block types (triggers, containers, animation, legibility, layoutrectify,
    styler/layout/optimize/writerapply, asciilayout) declare their typed interfaces with
    parameter modes ('object' | 'array' | 'both'), ordered parameter names and parameter types.
  - Core block types (`COREBLOCKPARAMS` in `parser.js`) declare typed parameter specs; core
    compilers are pure translators `(block, id, io, inherited, options)` (options no longer
    captured in a closure).
  - `validateblockparams(iface, block)` enforces parametrization mode and parameter value types
    (object/string/number/boolean/function when declared); default `block.params` parametrization
    is validated on compile.
- **Single stage/block parser + runner module** (`js/parser.js`, 1953 lines):
  stage/block language builders (`pipeline`, `makestage`, `makeblock`, `append*`, REF registry,
  `createpersistentelementwrapper`), typed-interface dispatch (`COREBLOCKPARAMS`,
  `makecompilerconstants`, `resolveblockref`, `compileblock`), TX block commands (`tx*`, TXVERBS,
  TXNORMAL), and orchestration/runner accessors (`run`, `compile`, `sendandawait`,
  `wrapcompiledfn`, `runstage`, `orchestrat*`, `registereventstage`, loading).
  Core translator implementations remain in `js/factory/blockcompilers.js` (1241 lines).
- **Function-level consolidation / dedup**:
  - shared immutable node helpers `shallowclone` + `appendelement` replace repeated copy/concat
    blocks across `pipelinewith`, `appendat`, `appendstage`, `execappend`, `insertchildbytoken`,
    `appendblock`, `appendlib`, `appendprogram`.
  - `RESOLVEDEPSLIST` replaces duplicated dependency-resolution recusion in
    `buildblockproperties` and fnencapsulation; native `slice`/`every`/`reduce` replace
    recursive `fncopyarray`/`fncopyobject`/`fncheckinputarray`/`fncheckreturns`/`buildinputs`.
  - `APPLYBLOCKCOMPILER` unifies the duplicated `STYLERBLOCKCOMPILER`/`LAYOUTBLOCKCOMPILER`.
  - `GOALPAYLOAD` unifies sync/async goal payload building in `GOALPAYLOADSEND`/`RUNGOALS`.
  - diagnostic field copying loop replaces 11 hand-written `if` copies in
    `createpersistentelementwrapper`.
  - removed dead TX exports and internal dead helpers (18 declarations, manifest updated).
  - whitespace compaction: max one consecutive blank line, trailing whitespace trimmed
    (-928 lines).
- Gates green: static 17 rows; boot 16/16 probes incl. new `typedinterface` probe (invalid
  parametrization rejected with BLOCKPARAMS).
- Size: 1,014,994 B / 25,365 lines / 18 files (17 modules + bootloader). 800 KB target still
  open; remaining reduction requires compaction of large handler/engine bodies.

## 3c. CONSOLIDATION ITERATION (files packed to <=2k lines)

Consolidated 75 files -> 18 files (17 manifest modules + bootloader.js), 74 manifest rows -> 17.
Every adjacent pair of manifest modules now exceeds 2000 lines (nothing mergeable remains
under the <=2k rule); largest file is `js/core.js` 1954 lines, smallest `js/factory/fnblock.js`
603 lines.

Merges (all preserves load order; concatenation in manifest order):
- `factory/foundation.js`: mailboxconfig + contract + theory + pipelinediagnostics + blockparser
  (tokenscanner + parser) = 1724 lines.
- `core.js`: messagetypes + verbosity + maybe + evalstack + colorutils + legibilityprofile +
  frameworkblocks + ruleblocks = 1954 lines.
- `support.js`: actorcore + domref + typesystem + stylizerutilities + debugformatter + utils +
  writertransformers = 1906 lines.
- `actors/mailactor.js`: dbactor + mailactor = 1100 lines.
- `actors/runtimeactors.js`: worldmapactor + apiactor + debugactor + executionactor = 1578.
- `actors/renderactors.js`: renderactorprimitives + eventactor + styleractor + layoutactor +
  renderactorstyle + renderactorcorrections = 1898.
- `actors/renderactorhandlers.js`: handlers(queries+setters+theme+io+canonical+panelmeasure) +
  handleranimation = 1669.
- `actors/layoutengine.js`: renderactorhandlerlayout + renderactorlegibility = 1488.
- `actors/renderactor.js`: renderactorrelayout + renderactor = 800.
- `nodes/tx.js`: txnode + txcanonical + txdetect + txentry + txtransformset + txconvert +
  txprojection = 1512.
- `factory/blockcompilercore.js`: pipelinecompilers + blockcompilers + blockcompilersblocks +
  blockcompiler = 1918.
- `factory/pipelineorchestration.js`: txblocks + pipelineorchestration = 1467.
- `factory/design.js`: panelheuristics + reflectiveobject + motionvocabulary + motionlanguage = 1713.
- `factory/ascii.js`: asciidesign + asciirelate = 804.
- `factory/blockcompilersdomains.js`: 8 domain compilers (theory, triggers, containers,
  animation, legibility, layout, style, ascii) = 1672.
- `actors/containers.js`: renderactorhandlercontainers + hypervisoractor = 1452.

Dedup inside consolidated modules:
- `DOMAINRESOLVESUBJECT` (new shared subject resolver) replaced the three `*RESOLVESUBJECT`
  twins in blockcompilersdomains.js (legibility/layout/ascii).
- `DOMAINSEND` shared send/await helper replaced duplicated `ASCIISEND`/`LAYOUTSEND` tails.
- Removed dead facade apparatus: `CREATEACTORHANDLE`, `makeactorfacade`, all actor
  `*HANDLEINSTANCE`/`*FACADE` globals and the 21 one-line `SUBMIT`/`EXPECT`/`GETACTIONRESULT`
  wrappers (all self-referential, zero callers; several were shadowing each other globally).
- Removed shadowed duplicate `SWEEPSETTLEDTASKS` from worldmapactor (executionactor's global
  definition was the only live one).
- Removed no-op `scheduleexecution` wrapper.
- Manifest provides refreshed: frameworkblock/yj*/ruleblock names moved to `core.js`,
  blockcompiler provides merged into `blockcompilercore.js`.

Size after consolidation: 1,020,466 B / 26,601 lines / 18 files (baseline 1,081,987 B /
28,265 lines / 83 files). Target 800 KB still open: byte reduction now needs code-level
compaction (parser grammar/pruning, large handler bodies), not file consolidation or dead code.

## 3. Session decisions taken

1. Behaviour-preserving first: every workstream must keep `check/bootcheck.js` and `--boot` green.
2. `MAILBOXCONFIG.pollinterval` stays 100 (the effective pre-refactor value), so the duplicate
   defaults table could be deleted without changing runtime behaviour.
3. `window.pipelinesbase` is read once at load as a host handshake, then never again; the block is
   the only channel (no writes back to window).
4. Drift rows are recorded, not silently patched: W2 removes the `owner/types` declaration rather
   than adding four more hand-maintained rows.

## 3h. FRAMEWORK MODALFORM ABSTRACTION + FRONTEND MIGRATION (2026-12-19)

- **MODALFORM abstraction** (`js/actors/containers.js`, `js/parser.js`):
  - No implicit submit button; modalform renders its spec into a `role=form` container, keeps
    the close/status parts, and gives every spec element an id (title `<formid>-title`,
    field row `<fieldid>-row`, label `<fieldid>-label`, control `<fieldid>`).
  - The response returns BOTH the general object and the configured elements: `FIELDIDS`,
    `ELEMENTIDS`, `ELEMENTS` (id -> live DOM element), `FIELDS`, `LABELS`, `ROWS`,
    `ELEMENTLIST`, `FORMELEMENT`, `HOSTELEMENT`, `BACKDROPELEMENT`, `CLOSEELEMENT`,
    `STATUSELEMENT`. `OBJECT` carries `fieldids`, `elementids`, `elements`, form/host ids.
  - Block outputs: `<objectname>` (general object), `modalformobject`, `modalformid`,
    `modalformelement`, `modalformlayout`, `modalformsettle`, `modalparts`, plus unique
    keys prefixed by the objectname: `<name>fields`, `<name>elements`, `<name>elementids`,
    `<name>all`, `<name>labels`, `<name>rows`, `<name>formid`, `<name>titleid`,
    `<name>hostelement`, `<name>backdropelement`, `<name>formelement`, `<name>closeelement`,
    `<name>statuselement`.
  - Container outputs now include unique `<objectname>dom` live DOM for every container
    (panel/pane/modal) and `<objectname>element` for panes; pane/modal elements can be passed
    directly to styler/layout/optimizer blocks.
- **Stage wiring of objects** (`js/parser.js`, `js/actors/renderactors.js`):
  - `triggerelement` accepts `source`/`sourceid` as an env path (resolves a live element
    object, e.g. `authmodalfields.authregister`), not only a literal id; direct listeners are
    attached for every DOM event in the vocabulary (including keydown/focus/blur), carrying
    `KEY`, `VALUE`, `SHIFT`, `TARGETID` in `triggerevent`. click/input/change keep the global
    observer with lazy lookup.
  - DOMQUERY block `id` resolves env paths (to a string id or element.id); domain block
    subjects (`asciilayout`, `layoutrectify`, `legibilityaudit`) resolve element objects to
    their id.
  - Optimizer blocks accept an array of live elements in `dom` and run the goals per element
    (sync aggregates results; async schedules each).
- **API config block** (`js/support.js`, `js/bootloader.js`): `APICONFIGBLOCK` +
  `setapiconfig` encapsulate descriptor `apiconfig`/`baseenv.apicfg`; `createapiconstants`
  prefers it and keeps the legacy `window.__API_CONFIG__` fallback. Both hosts now use
  inline `boot(...)` descriptors without `appinit.js`.
- **Astro frontend rewritten on the new framework**: `index.html` inline `boot` with
  frontmodules `astroview.js`/`astroanim.js`; `astro.js` root; `astroview.js` 2000 lines
  (6 plain stages + 15 EVENT stages, substage ledger rows, auth/site/theme/relayout/status,
  modalforms wired to triggers/optimizers, pane containers collected into a `layout` block,
  36 ASCII drawings, 9 goal-call variants); `astroanim.js` 23 verbatim glyphs validated by
  `ANIMATIONCOMPILEMOTION` (23/23) and verbatim diff (0), registered in a variable-trigger
  stage so no hosts are fabricated at rest.
- **Kitchen frontend migrated**: removed obsolete `appendlib`/`appendprogram` and
  `window.__API_CONFIG__`, added frontend compatibility deps (`transduce`, `apidebugsites`,
  `debugactorlogs`, `apidebugdisplayplan`), event keydown payload wiring, sheet newline fix,
  auth portal rebuilt on three modalforms (`authidentify`/`authprove`/`authregister`) wired
  via `authidentifyfields.*`/... and fed to `styleoptimize`, shell panel container element
  wired into domquery/domain/panelayout stages, recipe panecontainers wired into a `layout`
  block.
- Gates green: framework `bootcheck.js` static 12 rows + `--boot` PASS; jsdom boot harness
  astro (`nonLogCount 0`, `windowErrors []`) and kitchen (`nonLogCount 0`, `suspectCount 0`,
  `windowErrors []`) PASS; all pipeline files `node --check` PASS.
- Still open: animation glyphs are declared but not yet fired contextually from in-flight
  call state; parser/W5 size target (800 KB) unchanged by this pass.

## 4. Next act

1. W4 finish: collapse `parser.js` + `tokenscanner.js` + block compilation into one
   descent-parser compiler file; re-express block parametrisation as named object / ordered
   array with value-only parameters (object/string/number, no referencing); fold
   `blockcompilers*.js` orchestration into it.
2. W5 finish toward 800 KB: the remaining gap is in bespoke handler/compiler code, not
   duplication (`check` duplicate-window scan found only 39 repeated 5-line windows in the whole
   tree). Highest-yield remaining candidates: `parser.js` (32 KB) collapse, the
   `*RESOLVESUBJECT` twins (`blockcompilers{ascii,layout,legibility}.js`), repeated
   `WITHELEMENTRETRY(...).then/.catch` boilerplate in `renderactorhandlersetters.js` /
   `renderactorhandlerqueries.js`, and the legacy `GC`/`CREATEEVENTPRODUCERCONSUMER` path in the
   render/event actors.
3. Optional file renames for clarity: `renderactorstyle.js` -> styler engine file,
   `renderactorhandlerlayout.js`/`renderactorrelayout.js` -> layout engine files (behaviour
   already lives behind STYLERACTOR/LAYOUTACTOR).
4. Frontends are explicitly OUT OF SCOPE for now (no work outside this `pipelines` repo).
