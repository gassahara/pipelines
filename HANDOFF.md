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

## 3. Session decisions taken

1. Behaviour-preserving first: every workstream must keep `check/bootcheck.js` and `--boot` green.
2. `MAILBOXCONFIG.pollinterval` stays 100 (the effective pre-refactor value), so the duplicate
   defaults table could be deleted without changing runtime behaviour.
3. `window.pipelinesbase` is read once at load as a host handshake, then never again; the block is
   the only channel (no writes back to window).
4. Drift rows are recorded, not silently patched: W2 removes the `owner/types` declaration rather
   than adding four more hand-maintained rows.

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
