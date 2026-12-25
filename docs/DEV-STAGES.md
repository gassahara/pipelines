# DEV-STAGES — stages, the stage classes, and the trigger subsystem

Audience: the framework developer who reads, extends or audits stage execution and trigger delivery.
Authority: `js/factory/pipelineorchestration.js`, `js/factory/blockcompilerstriggers.js`, `js/actors/renderactorevents.js`,
`js/actors/renderactorhandlerio.js`, `js/actors/renderactorprimitives.js`, `js/actors/hypervisoractor.js`,
`js/typesystem.js`, `js/bootloader.js`.

This document is the full developer reference for stages and the six trigger block types added by P1–P9 of
`ANALYSIS.md` (frozen cycle `ANALYSIS_stage-triggers`).

---


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## 1 STAGE MODEL AND DISPATCH

**Surface.** `makestage(id, control)` returns `{ element: 'STAGE', id, control, elements: [], token }`
(`js/factory/pipelinecompilers.js:9-11`). `makeblock(id, type, behaviour, attrs)` returns `{ ...attrs, element: 'BLOCK',
id, type, token }` plus `behaviour` only when `behaviour` is neither `null` nor `undefined`
(`js/factory/pipelinecompilers.js:14-24`).

**Workings.** `runstage(stage, pipelinename, stagepath, env, options, runblocks)`
(`js/factory/pipelineorchestration.js:382-417`) dispatches on `kind = (stage.control && stage.control.command) || null`:

- `kind === 'EVENT'` → `registereventstage(...)` then resolves with the env unchanged (`:386-389`).
- `kind === 'LOOP'` → `runloop(...)` (`:391-393`, recursion at `:419-431`; predicate `stage.control.fn(stage.control, state)` at `:424`).
- `kind === 'RECOVERY'` → `runrecovery(...)` (`:395-397`).
- `stage.async === true` → detached `orchestratestage` with failure logged and dropped (`:399-414`).
- anything else → `orchestratestage(...)`, the ordered walk (`:416`).

**Stage classes and control fields.**

| class | control keys | behaviour |
|---|---|---|
| ordinary | `{}` | elements run in order, env mutated |
| EVENT | `command: 'EVENT'` plus either `trigger: <block value>` or legacy `sourceid` + `event` | registers with RENDERACTOR and returns at once |
| LOOP | `command: 'LOOP'`, `inputs: [names]`, `fn(control, state) -> boolean` | repeats the stage while the predicate is truthy |
| RECOVERY | `command: 'RECOVERY'`, `inputs: [names]`, `fn(control, state) -> 'retry' | 'continue' | 'abort'` | retries on failure; predicate also runs after a clean pass with `error: null` |
| async | `async: true` on a plain stage | fire-and-forget walk; failure only logged |

**EVENT registration contract.** `registereventstage(stage, pipelinename, stagepath, env, options)`
(`js/factory/pipelineorchestration.js:193-247`):

- With `control.trigger` present: it must be an object with `element === 'BLOCK'`; the trigger block is compiled by
  `compileblock(DECL, {}, makecompilerconstants(options || {}), options || {})` and the compiled function is called
  with the env (`:197-208`); the result must carry `TRIGGER`, else the promise rejects (`:209-211`).
- Without `control.trigger` (legacy): `control.sourceid` and `control.event` are required (reject with
  `[registereventstage] EVENT stage missing sourceid/event`, `:212-217`), and a frozen element trigger descriptor is
  built with `DOMEVENT = TRIGGEREVENTALIASES[event] || event` (`:218-221`).
- Payload fields (`:223-236`): `PIPELINEID`, `STAGEID`, `STAGEPATH`, `SOURCEID` (string or `''`), `EVENT` (declared
  event, or `TRIGGER.KIND` when the kind has no event), `TRIGGER` (frozen descriptor), `CONTROL`, `ELEMENTS`, `STAGE`,
  `ENV`, `BRIEFCASE`, `OPTIONS`.
- Reply handling (`:237-246`): sends `RENDERACTOR` `REGISTEREVENTLISTENER` via `sendandawait`, rejects on
  `response.error` as `[registereventstage] Registration failed for <stageid>: <error>`, else resolves
  `response.RESULT`, `response.result` or `true`.

---

## 2 TRIGGER BLOCK TYPES — COMPILER SURFACE

**Surface.** `js/factory/blockcompilerstriggers.js` (manifest row `js/bootloader.js:336-343`, requires
`registerblockcompilerextension`; 11 advertised globals):

```
TRIGGERBLOCKKINDS TRIGGERELEMENTEVENTS TRIGGERWINDOWEVENTS TRIGGEREVENTALIASES
TRIGGERLISTCONTAINS TRIGGERFAIL
TRIGGERELEMENTCOMPILER TRIGGERWINDOWCOMPILER TRIGGERLOCATIONCOMPILER
TRIGGERVIEWPORTCOMPILER TRIGGERTIMECOMPILER
```

`TRIGGERBLOCKKINDS` (`:1-7`) maps each block type to its `KIND`. `TRIGGERELEMENTEVENTS` (`:9`) is
`['click','input','change','hover','mouseexit']`; `TRIGGERWINDOWEVENTS` (`:10`) is
`['resize','orientationchange','popstate','hashchange']`; `TRIGGEREVENTALIASES` (`:11`) is
`{ hover: 'mouseenter', mouseexit: 'mouseleave' }`. Ten `registerblockcompilerextension` calls (`:82-91`) register
five `blocktypes` and five `compilers`.

**Workings — per-type attribute validation.** Every compiler has the four-argument shape
`(MERGED, ID, SIG, INHERITED)` and returns `function(env) { return { TRIGGER: SPEC }; }` with `SPEC` frozen.

| block type | required | optional (default) | legal values | frozen SPEC |
|---|---|---|---|---|
| `triggerelement` | `sourceid` non-empty string; `event` | — | element events above | `{ KIND:'element', SOURCEID, EVENT, DOMEVENT }` |
| `triggerwindow` | `event` | — | window events above | `{ KIND:'window', EVENT }` |
| `triggerlocation` | — | — | — | `{ KIND:'location' }` |
| `triggerviewport` | — | `minwidthdelta` (8), `minheightdelta` (0) | finite numbers >= 0 | `{ KIND:'viewport', MINWIDTHDELTA, MINHEIGHTDELTA }` |
| `triggertime` | `delay` finite number > 0 | `repeat` (false) | `repeat` boolean | `{ KIND:'time', DELAY, REPEAT }` |

Invalid attributes throw `TRIGGERFAIL(KIND, MESSAGE)` (`:18-22`), an `Error` whose message is
`'[trigger:' + KIND + '] ' + MESSAGE` and whose `diagnostic` is `{ KIND: 'trigger-invalid', TRIGGERKIND: KIND }`.
Exact messages:

- `[trigger:element] sourceid must be a non-empty string`
- `[trigger:element] event must be one of click, input, change, hover, mouseexit`
- `[trigger:window] event must be one of resize, orientationchange, popstate, hashchange`
- `[trigger:viewport] minwidthdelta must be a finite number >= 0`
- `[trigger:viewport] minheightdelta must be a finite number >= 0`
- `[trigger:time] delay must be a finite number > 0`
- `[trigger:time] repeat must be a boolean`

No analyzer is registered for these types; `compileblock` dispatches on `block.type` and looks the compiler up in the
extension table (`js/factory/blockcompiler.js:140-146`). The compiler is pure: it reads attrs and returns a frozen
value; no DOM, timer or message is touched during compilation.

**Contract.** Adding a trigger block requires the block value to be built with `makeblock(id, type, null, attrs)` so
that `element: 'BLOCK'` is stamped (`js/factory/pipelinecompilers.js:14-24`). The block is not a stage element to
run; it is carried only inside `stage.control.trigger`.

---

## 3 TRIGGER RUNTIME — SLICE, OBSERVERS, REGISTRY, HANDLER

**Slice state.** `ENSURERENDERSLICE` initialises the render slice with `TRIGGERS` (a `CREATETRIGGERREGISTRY()`
value when available) and `TRIGGEROBSERVERS` (`{}`) beside the seven original keys
(`js/actors/renderactorprimitives.js:98-112`). `TRIGGERS` and `TRIGGEROBSERVERS` are additive keys; older persisted
slices are tolerated by lazy creation in the handler and event helpers.

**Registry key.** `TRIGGERKEY(PIPELINEID, STAGEID, BLOCKID)` joins the three strings with NUL characters
(`js/actors/renderactorevents.js:36-127` helper block; key helpers live there). Registration looks the block id up as
`control.trigger.id` and falls back to the stage id. One record per key; a second registration cancels the previous
record's `CANCEL()` first, so re-registration is replacement, not addition.

**Observers (`js/actors/renderactorevents.js`).**

- `TRIGGERKINDOBSERVERS` (`:36-40`) fixes the window-bound event names per kind: `window` — `resize`,
  `orientationchange`, `popstate`, `hashchange`; `location` — `popstate`, `hashchange`; `viewport` — `resize`,
  `orientationchange`.
- `ENSUREWINDOWKINDS(RENDERSLICE, KIND)` (`:123-132`) installs one `window.addEventListener(EVENTNAME, ...)` per
  listed event through `ENSUREWINDOWTRIGGEROBSERVER` (`:99-107`), guarded by `RENDERSLICE.TRIGGEROBSERVERS['window:' + EVENTNAME]`.
- `TRIGGERMATCHING(RENDERSLICE, KIND, EVENTNAME, TARGETID)` (`:65-87`) matches records by `KIND`; for `element`,
  `RECORD.DOMEVENT === EVENTNAME` and `RECORD.SOURCEID === TARGETID`; for `window`, `RECORD.EVENT === EVENTNAME`;
  for `location` and `viewport`, the event must belong to that kind's observer list.
- `TRIGGERFIRE(RECORD, PAYLOAD)` (`:51-64`) sends exactly one `SENDINSTRUCTION('HYPERVISORACTOR','EVENTTRIGGERED',
  { PIPELINEID, STAGEID, STAGEPATH, EVENTPAYLOAD: PAYLOAD, STAGE, ENV, OPTIONS }, null, 'RENDERACTOR')`.
- `TRIGGERWINDOWDISPATCH` (`:109-131`) builds the per-kind payload: location reads `window.location.href` under
  `LOCATION: { HREF }`; viewport reads `SUDETECTVIEWPORTWIDTH()` / `SUDETECTVIEWPORTHEIGHT()`, stores `LASTVIEWPORT`
  on the record, and fires when `|Δw| >= MINWIDTHDELTA` or `|Δh| >= MINHEIGHTDELTA` (the first event only seeds
  `LASTVIEWPORT` and fires nothing); window sends `{ KIND:'window', TYPE: EVENTNAME, TIMESTAMP }`.
- `ENSUREEVENTOBSERVER(RENDERSLICE)` (`:134-186`) keeps the three document capture listeners `click`, `input`,
  `change` (`:182-184`). In its handler the legacy GC `domevent` path still runs first (producer `TYPE` `'domevent'`
  or `'dom-event'`, `ID` = target id, `EVENT` = event type); then registry records for `KIND:'element'` whose `EVENT`
  is not `hover`/`mouseexit` fire. `hover` and `mouseexit` are never handled here because `mouseenter`/`mouseleave`
  do not bubble.

**Handler (`js/actors/renderactorhandlerio.js`).** `RENDERHANDLER_REGISTEREVENTLISTENER(ENV, ARGS)` (`:231-306`):

- Resolves the descriptor from `ARGS.TRIGGER`; if absent but `ARGS.SOURCEID` and `ARGS.EVENT` are present, builds a
  legacy element descriptor (`DOMEVENT = ARGS.EVENT`); if neither, returns `{ RESPONSE: { error:
  '[registereventstage] trigger descriptor absent' } }` (`:234-239`).
- Builds the record with fields `KEY, PIPELINEID, STAGEID, STAGEPATH, KIND, SOURCEID, EVENT, DOMEVENT, DELAY, REPEAT,
  MINWIDTHDELTA, MINHEIGHTDELTA, LASTVIEWPORT, STAGE, ENV, OPTIONS, FIRECOUNT`; cancels the previous record for the
  same key (`:241-262`).
- Kind branches: `element` installs the document observer; `hover`/`mouseexit` resolve
  `document.getElementById(SOURCEID)` and bind `ELEMENT.addEventListener(DOMEVENT, LISTENER)`; the element missing
  returns `{ RESPONSE: { error: 'element not found: ' + SOURCEID } }` with nothing registered (`:270-286`). `window`,
  `location`, `viewport` call `ENSUREWINDOWKINDS`. `time` uses `setTimeout`: on fire it increments `FIRECOUNT`, sends
  the time payload, and either unregisters (one-shot) or re-registers the record and reschedules with the same
  `DELAY` (`:287-326`).
- Every branch sets `RECORD.CANCEL` that clears the timer and/or removes the element listener and calls
  `UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY)`; the record is registered with `REGISTERTRIGGER`, the GC cycle is
  scheduled, the slice is pushed to `WORLDMAPACTOR` (`UPDATE` `RENDER`), and the reply is
  `{ RESPONSE: { REGISTERED: true, SOURCEID: <id or null>, EVENT, KIND, KEY } }` (`:292-304`).

**Release command.** `UNREGISTERTRIGGER` is a message type `{ PIPELINEID, STAGEID, BLOCKID }` (`:331-335`),
registered as `REGISTERMESSAGETYPE` and handled by `RENDERHANDLER_UNREGISTERTRIGGER` (`:339-351`): it looks the key
up, calls `RECORD.CANCEL()`, removes the key with `UNREGISTERTRIGGER`, publishes the slice, and replies
`{ RESPONSE: { RELEASED, KEY } }` (`RELEASED: false` when the record or slice is absent). The name is declared in
`RENDERACTORNAMES` (`js/actors/renderactor.js:61`) and in the manifest `types` array (`js/bootloader.js:259`).

---

## 4 EVENTPAYLOAD FIELD TABLE

`EVENTTRIGGERED` (`js/actors/hypervisoractor.js:50-58`) keeps its open `EVENTPAYLOAD` object; producers set per-kind
fields (`ANALYSIS.md` §7 P7):

| block type | KIND | TYPE | DOMEVENT | TARGETID | LOCATION | VIEWPORT | DELAY | FIRECOUNT | TIMESTAMP |
|---|---|---|---|---|---|---|---|---|---|
| `triggerelement` click/input/change | element | declared event | DOM name | nearest id-bearing ancestor-or-self of the target | — | — | — | — | ms |
| `triggerelement` hover/mouseexit | element | `hover`/`mouseexit` | `mouseenter`/`mouseleave` | `SOURCEID` | — | — | — | — | ms |
| `triggerwindow` | window | declared event | — | — | — | — | — | — | ms |
| `triggerlocation` | location | `popstate`/`hashchange` | — | — | `{ HREF }` | — | — | — | ms |
| `triggerviewport` | viewport | `resize`/`orientationchange` | — | — | — | `{ WIDTH, HEIGHT }` | — | — | ms |
| `triggertime` | time | `time` | — | — | — | — | `DELAY` | from 1 | ms |
| `triggervalue` | variable | `variable` | — | — | — | — | — | — | ms |

`triggervalue` adds `VARIABLE` and `VALUE` (the sampled value from the pipeline's env slot —
`worldmap.PIPELINES.<pipeline>`, the slot the block compiler keeps current). `interval` is required; `timeout`
cancels the monitor; the monitor's `setTimeout` is armed by the registration itself, never at boot. Conditions
and stamp bodies are self-contained (see the value-driven redraw recipe in docs/AUTHORING-COOKBOOK.md): keys
and paths are literals in the block's own body, and trigger conditions are not purity-gated, so the
self-containment is on the author.

**Fired walk and env channel.** `HYPERVISORBEHAVIOREVENTTRIGGERED` (`js/actors/drawing.js`)
shallow-copies the current world map into `ISOLATEDENV`, shallow-copies `ARGS.EVENTPAYLOAD` into `COPY`, sets
`ISOLATEDENV.triggerevent = COPY`, walks `orchestratestage(ARGS.STAGE, ARGS.PIPELINEID || 'event', ISOLATEDENV,
ARGS.STAGEPATH || [], ARGS.OPTIONS || {}, true)`, and returns the resolved env, which the dispatcher publishes back
to the world map. Blocks in the fired stage read the payload from `inputs.triggerevent`. Trigger records hold no
env copy: `TRIGGERFIRE` reads the world map at fire time.

---

## 5 CONTRACTS, INVARIANTS, AND FAILURE SURFACES

- Legacy compatibility: an EVENT stage without `control.trigger` still requires `sourceid`/`event` and keeps the
  document capture semantics and the GC `domevent` path; the reply gains `KIND` and `KEY`, and `SOURCEID` is `null`
  for non-element kinds.
- One block type per kind; no kind parameter inside a single block type. Validation is per-compiler, pure, and throws
  `TRIGGERFAIL` with the exact messages in §2.
- Impurity is confined to RENDERACTOR: DOM listeners, `window` listeners and `setTimeout`/`clearTimeout` live in the
  render slice's records and closures; compilers and `registereventstage` do no DOM or timer work.
- Trigger blocks are values, not elements: they are never appended to `stage.elements` and never executed by the walk.
- Validator surface: `validateeventstage` accepts `control.trigger` block values with a known trigger type, reports
  `EVENT stage "<id>" control.trigger must be a block value` or `EVENT stage "<id>" control.trigger has unknown trigger
  block type: <type>`, and keeps the legacy `requires control.sourceid (non-empty string)` /
  `requires control.event (non-empty string)` messages when `trigger` is absent. The actual refusals are
  `[compileblock] unknown block type "<type>" in block "<id>" — known types: <list>`
  (`js/parser.js:4043`) and, per kind, `[trigger:<kind>] <reason>` with
  `diagnostic {KIND:'trigger-invalid', TRIGGERKIND:<kind>}` (`TRIGGERFAIL`, `js/parser.js:7085-7089`);
  there is no `validateblocktype` and no `js/typesystem.js` (`docs/FILEMAP.md` §3).
- Boundaries: `history.pushState` / `replaceState` fire neither `popstate` nor `hashchange`; a `triggerlocation` fires
  only on the two observable events. `triggerviewport` with the default `minheightdelta: 0` fires on every resize
  because `|Δh| >= 0` holds for any height delta including zero; set an explicit threshold when gating on height.
- Message-type closure: `REGISTEREVENTLISTENER` gained optional `TRIGGER` and shed required `SOURCEID`/`EVENT`
  (`js/actors/renderactorhandlerio.js:51-63`); `UNREGISTERTRIGGER` is declared once
  (`js/actors/renderactorhandlerio.js:331-337`) and listed once in `RENDERACTORNAMES` and in the manifest `types`.
- No regular-expression literal or `RegExp` appears in the five compilers or the trigger runtime (project rule).

---

## 6 CROSS-REFERENCES

- Compiler extension mechanics: `docs/COMPILER-PIPELINE.md` §3, §7, §9.
- Declaration/compiler host: `docs/DEV-DECLARATION.md` (block types table and `registereventstage` paragraph).
- Render actors: `docs/DEV-ACTORS-RENDER.md` trigger section and io member section.
- Boot path: `docs/DEV-BOOTSTRAP.md` §The trigger path and §Trigger block types.
- Worked examples: `docs/AUTHORING-COOKBOOK.md` §7, §7b and `docs/USER-APP-GUIDE.md` §9.
