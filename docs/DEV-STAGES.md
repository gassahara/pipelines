# DEV-STAGES — stages, the stage classes, and the trigger subsystem

Audience: the framework developer who reads, extends or audits stage execution and trigger delivery.
Authority: `js/parser.js` (stage/pipeline construction, orchestration, and the six trigger block compilers),
`js/actors/renderactors.js` (`EVENTACTOR` trigger observers, firing, and watch monitor),
`js/actors/drawing.js` (`HYPERVISORACTOR` `EVENTTRIGGERED` handler), and `js/bootloader.js`. See `docs/FILEMAP.md`.
## 1 STAGE MODEL AND DISPATCH

**Surface.** `makestage(id, control)` returns `{ element: 'STAGE', id, control, elements: [], token }`
(`js/parser.js`). `makeblock(id, type, behaviour, attrs)` returns `{ ...attrs, element: 'BLOCK',
id, type, token }` plus `behaviour` only when `behaviour` is neither `null` nor `undefined`
(`js/parser.js`).

**Workings.** `runstage(stage, pipelinename, stagepath, env, options, runblocks)`
(`js/parser.js`) dispatches on `kind = (stage.control && stage.control.command) || null`:

- `kind === 'EVENT' || kind === 'DOM' || kind === 'VARIABLE'` → `registereventstage(...)` then resolves with the env unchanged.
- `kind === 'LOOP'` → `runloop(...)` (predicate `stage.control.fn(stage.control, state)`).
- `kind === 'RECOVERY'` → `runrecovery(...)`.
- `stageruntype(stage) === 'async'` (`stage.run === 'async' || stage.async === true || stage.control.run === 'async'`) → detached `orchestratestage` with failure logged and dropped.
- `kind === 'BOOT' || stage.boot === true` or anything else → `orchestratestage(...)`, the ordered walk.

**Stage classes and control fields.**

| class | control keys | behaviour |
|---|---|---|
| ordinary | `{}` | elements run in order, env mutated |
| EVENT | `command: 'EVENT'` plus either `trigger: <block value>` or legacy `sourceid` + `event` | registers with RENDERACTOR and returns at once |
| LOOP | `command: 'LOOP'`, `inputs: [names]`, `fn(control, state) -> boolean` | repeats the stage while the predicate is truthy |
| RECOVERY | `command: 'RECOVERY'`, `inputs: [names]`, `fn(control, state) -> 'retry' | 'continue' | 'abort'` | retries on failure; predicate also runs after a clean pass with `error: null` |
| async | `async: true` on a plain stage | fire-and-forget walk; failure only logged |

**EVENT registration contract.** `registereventstage(stage, pipelinename, stagepath, env, options)`
(`js/parser.js`):

- With `control.trigger` present: it must be an object with `element === 'BLOCK'`; the trigger block is compiled by
  `compileblock(DECL, {}, makecompilerconstants(options || {}), options || {})` and the compiled function is called
  with the env; the result must carry `TRIGGER`, else the promise rejects.
- Without `control.trigger` (legacy): `control.sourceid` and `control.event` are required (or `control.variable`
  for `VARIABLE`), and a trigger descriptor is built (`DOMEVENT = TRIGGEREVENTALIASES[event] || event`).
- Payload fields: `PIPELINEID`, `STAGEID`, `STAGEPATH`, `SOURCEID` (string or `''`), `EVENT` (declared
  event, or `TRIGGER.KIND` when the kind has no event), `TRIGGER` (descriptor), `CONTROL`, `ELEMENTS`, `STAGE`,
  `ENV`, `BRIEFCASE`, `OPTIONS`.
- Reply handling: sends `EVENTACTOR` `REGISTEREVENTLISTENER` (or `WATCHVARIABLE` when `TRIGGER.KIND === 'variable'`)
  via `sendandawait`, rejects on `response.error` as `[registereventstage] Registration failed for <stageid>: <error>`,
  else resolves `response.RESULT`, `response.result` or `true`.

---

## 2 TRIGGER BLOCK TYPES — COMPILER SURFACE

**Surface.** `js/parser.js` defines the six sync trigger compilers and registers them via `objectblock`:

```
TRIGGERBLOCKKINDS TRIGGERELEMENTEVENTS TRIGGERWINDOWEVENTS TRIGGEREVENTALIASES
TRIGGERLISTCONTAINS TRIGGERFAIL
TRIGGERELEMENTCOMPILER TRIGGERWINDOWCOMPILER TRIGGERLOCATIONCOMPILER
TRIGGERVIEWPORTCOMPILER TRIGGERTIMECOMPILER TRIGGERVALUECOMPILER
```

`TRIGGERBLOCKKINDS` maps each block type to its `KIND`. `TRIGGERELEMENTEVENTS` is
`['click','input','change','hover','mouseexit']`; `TRIGGERWINDOWEVENTS` is
`['resize','orientationchange','popstate','hashchange']`; `TRIGGEREVENTALIASES` is
`{ hover: 'mouseenter', mouseexit: 'mouseleave' }`. Six `objectblock` calls register the six trigger types
with `.sync = true`.

**Workings — per-type attribute validation.** Every compiler has the four-argument shape
`(MERGED, ID, SIG, INHERITED)` and returns `function(env) { return { TRIGGER: SPEC }; }`.

| block type | required | optional (default) | legal values | SPEC |
|---|---|---|---|---|
| `triggerelement` | `sourceid` or `source`; `event` | `source` | element events (or `DOMEVENTALLOWED`) | `{ KIND:'element', SOURCEID, EVENT, DOMEVENT, ELEMENT? }` |
| `triggerwindow` | `event` | — | window events above | `{ KIND:'window', EVENT }` |
| `triggerlocation` | — | — | — | `{ KIND:'location' }` |
| `triggerviewport` | — | `minwidthdelta` (8), `minheightdelta` (0) | finite numbers >= 0 | `{ KIND:'viewport', MINWIDTHDELTA, MINHEIGHTDELTA }` |
| `triggertime` | `delay` finite number > 0 | `repeat` (false) | `repeat` boolean | `{ KIND:'time', DELAY, REPEAT }` |
| `triggervalue` | `variable` non-empty string, `interval` finite > 0 | `timeout` | finite > 0 | `{ KIND:'variable', VARIABLE, INTERVAL, TIMEOUT? }` |

Invalid attributes throw `TRIGGERFAIL(KIND, MESSAGE)` (`js/parser.js`), an `Error` whose message is
`'[trigger:' + KIND + '] ' + MESSAGE` and whose `diagnostic` is `{ KIND: 'trigger-invalid', TRIGGERKIND: KIND }`.
Exact messages:

- `[trigger:element] sourceid must be a non-empty string`
- `[trigger:element] event must be one of click, input, change, hover, mouseexit`
- `[trigger:window] event must be one of resize, orientationchange, popstate, hashchange`
- `[trigger:viewport] minwidthdelta must be a finite number >= 0`
- `[trigger:viewport] minheightdelta must be a finite number >= 0`
- `[trigger:time] delay must be a finite number > 0`
- `[trigger:time] repeat must be a boolean`
- `[trigger:value] variable must be a non-empty string`
- `[trigger:value] interval must be a finite number > 0`

No analyzer is registered for these types; `compileblock` dispatches on `block.type` and looks the compiler up in the
interfaces table (`js/parser.js`). The compiler is pure: it reads attrs and returns a spec
value; no DOM, timer or message is touched during compilation.

**Contract.** Adding a trigger block requires the block value to be built with `makeblock(id, type, null, attrs)` so
that `element: 'BLOCK'` is stamped (`js/parser.js`). The block is not a stage element to
run; it is carried only inside `stage.control.trigger`.

---

## 3 TRIGGER RUNTIME — SLICE, OBSERVERS, REGISTRY, HANDLER

**Slice state.** `js/actors/renderactors.js` initialises the render slice with `TRIGGERS` (a `CREATETRIGGERREGISTRY()`
value when available) and `TRIGGEROBSERVERS` (`{}`).

**Registry key.** `TRIGGERKEY(PIPELINEID, STAGEID, BLOCKID)` (`js/actors/renderactors.js`) joins the three strings with NUL characters. Registration looks the block id up as
`control.trigger.id` and falls back to the stage id. One record per key; a second registration cancels the previous
record's `CANCEL()` first, so re-registration is replacement, not addition.

**Observers (`js/actors/renderactors.js`).**

- `TRIGGERKINDOBSERVERS` fixes the window-bound event names per kind: `window` — `resize`,
  `orientationchange`, `popstate`, `hashchange`; `location` — `popstate`, `hashchange`; `viewport` — `resize`,
  `orientationchange`.
- `ENSUREWINDOWKINDS(RENDERSLICE, KIND)` installs one `window.addEventListener(EVENTNAME, ...)` per
  listed event through `ENSUREWINDOWTRIGGEROBSERVER`, guarded by `RENDERSLICE.TRIGGEROBSERVERS['window:' + EVENTNAME]`.
- `TRIGGERMATCHING(RENDERSLICE, KIND, EVENTNAME, TARGETID)` matches records by `KIND`; for `element`,
  `RECORD.DOMEVENT === EVENTNAME` and `RECORD.SOURCEID === TARGETID`; for `window`, `RECORD.EVENT === EVENTNAME`;
  for `location` and `viewport`, the event must belong to that kind's observer list.
- `TRIGGERFIRE(RECORD, PAYLOAD)` sends exactly one `SENDINSTRUCTION('HYPERVISORACTOR','EVENTTRIGGERED',
  { PIPELINEID, STAGEID, STAGEPATH, EVENTPAYLOAD: PAYLOAD, STAGE, ENV, OPTIONS }, null, 'EVENTACTOR')`.
- `TRIGGERWINDOWDISPATCH` builds the per-kind payload: location reads `window.location.href` under
  `LOCATION: { HREF }`; viewport reads `SUDETECTVIEWPORTWIDTH()` / `SUDETECTVIEWPORTHEIGHT()`, stores `LASTVIEWPORT`
  on the record, and fires when `|Δw| >= MINWIDTHDELTA` or `|Δh| >= MINHEIGHTDELTA` (the first event only seeds
  `LASTVIEWPORT` and fires nothing); window sends `{ KIND:'window', TYPE: EVENTNAME, TIMESTAMP }`.
- `ENSUREEVENTOBSERVER(RENDERSLICE)` keeps the three document capture listeners `click`, `input`,
  `change`. In its handler the legacy GC `domevent` path still runs first (producer `TYPE` `'domevent'`
  or `'dom-event'`, `ID` = target id, `EVENT` = event type); then registry records for `KIND:'element'` whose `EVENT`
  is not `hover`/`mouseexit` fire. `hover` and `mouseexit` are never handled here because `mouseenter`/`mouseleave`
  do not bubble.

**Handlers (`js/actors/renderactors.js`, registered on `EVENTACTOR`).** `RENDERHANDLER_REGISTEREVENTLISTENER(ENV, ARGS)`:

- Resolves the descriptor from `ARGS.TRIGGER`; if absent but `ARGS.SOURCEID` and `ARGS.EVENT` are present, builds a
  legacy element descriptor (`DOMEVENT = ARGS.EVENT`); if neither, returns `{ RESPONSE: { error:
  '[registereventstage] trigger descriptor absent' } }`.
- Builds the record with fields `KEY, PIPELINEID, STAGEID, STAGEPATH, KIND, SOURCEID, EVENT, DOMEVENT, DELAY, REPEAT,
  MINWIDTHDELTA, MINHEIGHTDELTA, LASTVIEWPORT, STAGE, ENV, OPTIONS, FIRECOUNT`; cancels the previous record for the
  same key.
- Kind branches: `element` installs the document observer; `hover`/`mouseexit` resolve
  `document.getElementById(SOURCEID)` and bind `ELEMENT.addEventListener(DOMEVENT, LISTENER)`; the element missing
  returns `{ RESPONSE: { error: 'element not found: ' + SOURCEID } }` with nothing registered. `window`,
  `location`, `viewport` call `ENSUREWINDOWKINDS`. `time` uses `setTimeout`: on fire it increments `FIRECOUNT`, sends
  the time payload, and either unregisters (one-shot) or re-registers the record and reschedules with the same
  `DELAY`.
- Every branch sets `RECORD.CANCEL` that clears the timer and/or removes the element listener and calls
  `UNREGISTERTRIGGER(RENDERSLICE.TRIGGERS, KEY)`; the record is registered with `REGISTERTRIGGER`, the GC cycle is
  scheduled, the slice is pushed to `WORLDMAPACTOR` (`UPDATE` `RENDER`), and the reply is
  `{ RESPONSE: { REGISTERED: true, SOURCEID: <id or null>, EVENT, KIND, KEY } }`.

**Release command.** `UNREGISTERTRIGGER` is a message type `{ PIPELINEID, STAGEID, BLOCKID }` (`js/actors/renderactors.js`),
registered on `EVENTACTOR` and handled by `RENDERHANDLER_UNREGISTERTRIGGER`: it looks the key
up, calls `RECORD.CANCEL()`, removes the key with `UNREGISTERTRIGGER`, publishes the slice, and replies
`{ RESPONSE: { RELEASED, KEY } }` (`RELEASED: false` when the record or slice is absent).

---

## 4 EVENTPAYLOAD FIELD TABLE

`EVENTTRIGGERED` (`js/actors/drawing.js`) keeps its open `EVENTPAYLOAD` object; producers set per-kind fields:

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
- Impurity is confined to `EVENTACTOR` / `RENDERACTOR`: DOM listeners, `window` listeners and
  `setTimeout`/`clearTimeout` live in the render slice's records and closures; compilers and `registereventstage` do
  no DOM or timer work.
- Trigger blocks are values, not elements: they are never appended to `stage.elements` and never executed by the walk.
- Actual compile-time refusals are
  `[compileblock] unknown block type "<type>" in block "<id>" — known types: <list>`
  (`js/parser.js`) and, per kind, `[trigger:<kind>] <reason>` with
  `diagnostic {KIND:'trigger-invalid', TRIGGERKIND:<kind>}` (`TRIGGERFAIL`, `js/parser.js`);
  there is no `validateeventstage`, no `validateblocktype`, and no `js/typesystem.js` (`docs/FILEMAP.md` §3).
- Boundaries: `history.pushState` / `replaceState` fire neither `popstate` nor `hashchange`; a `triggerlocation` fires
  only on the two observable events. `triggerviewport` with the default `minheightdelta: 0` fires on every resize
  because `|Δh| >= 0` holds for any height delta including zero; set an explicit threshold when gating on height.
- Message-type closure: `REGISTEREVENTLISTENER` and `UNREGISTERTRIGGER` are registered on `EVENTACTOR`
  (`js/actors/renderactors.js`).
- No regular-expression literal or `RegExp` appears in the six compilers or the trigger runtime (project rule).

---

## 6 CROSS-REFERENCES

- Compiler extension mechanics: `docs/COMPILER-PIPELINE.md` §3, §7, §9.
- Declaration/compiler host: `docs/DEV-DECLARATION.md` (block types table and `registereventstage` paragraph).
- Render actors: `docs/DEV-ACTORS-RENDER.md` trigger section and io member section.
- Boot path: `docs/DEV-BOOTSTRAP.md` §The trigger path and §Trigger block types.
- Worked examples: `docs/AUTHORING-COOKBOOK.md` §7, §7b and `docs/USER-APP-GUIDE.md` §9.
