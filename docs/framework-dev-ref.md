# FRAMEWORK — DEV REFERENCE

> **Audience.** Authors of the framework itself.
> **Companion documents.** `framework-user-ref.md` (how to *use* the
> constructs), `frontend-dev-ref.md`, `frontend-user-ref.md`.
> **Scope.** How each construct is built, in which file, at which
> function, and (where visible in the loaded artefacts or in runtime
> tracebacks) at which line.

This document describes the internal construction of the FRAMEWORK
package. It is the reference for anyone editing the framework, extending
it, or understanding a runtime traceback.

## F-0. File-map corrections

Three statements below name the wrong file. Verified against `js/bootloader.js` (the manifest) and the
sources, not against the prose:

- `pipeline()`, `makelib`, `makeprogram`, `makestage`, `makeblock`, `appendlib`, `appendprogram`,
  `appendstage`, `appendblock`, `appendpipelineelement` and `createpersistentelementwrapper` live in
  **`js/factory/pipelinecompilers.js`** (manifest row: `{ src: 'factory/pipelinecompilers.js',
  source: 'factory/blockcompiler.js', provides: [...] }`), not in `js/factory/blockcompiler.js`.
- `js/factory/blockcompiler.js` as it stands holds `createblockcompilerconstants`,
  `blockcompilerstate`, `blockcompilerextensionsref`, the extension registry
  (`registerblockcompilerextension` / `unregisterblockcompilerextension`), `makecompilerconstants` and
  `compileblock`.
- `createblockanalyzers` lives in **`js/factory/fnblock.js:564-579`** and defines analysers for
  `fn` and `writer` only; `compileblock` runs one only `if (analyzer)`.

A caveat that has cost real time: several `src` files in this tree are currently 1-byte placeholders
whose content sits in `.fuse_hidden*` inodes beside them (`factory/pipelinecompiler.js`,
`factory/callwithstack.js`, `context.js`, `actors/renderactormetrics.js`, `nodes/txtypes.js`, and
several empty directories). A directory listing therefore understates the tree, and **the manifest is
the authority for what a `src` provides** — read it before concluding a symbol does not exist.


---

## F-1. PIPELINES

### Construct

A pipeline is a value of the shape:

```javascript
{
  type: 'shell' | 'oracle' | ...,
  name: string,
  libs: [ { src, provides } ],
  programs: [ { src, provides } ],
  elements: [ STAGE | BLOCK | PIPELINE, ... ],
  env: object,
  compileonly: boolean,
  pending: Promise|null,
  compilerconstants: { blocktypes, inheritedkeys, analyzers, compilers },
  dnaconstants: object,
  compileroptions: object
}
```

### Built by

`pipeline(type, name, options)` in `js/factory/pipelinecompilers.js`.

### Semantics

- `env` is the pipeline's sole state object. It is created once at
  construction and mutated in place throughout the pipeline's lifetime
  (invariant established by P-AR, refined by P-AV).
- `compileonly` selects between two execution paths, and it is read by the
  caller, not by the framework:
  - `false` — the caller appends and then calls `run(p, options)`, which
    loads resources and walks the pipeline; appending executes nothing.
  - `true` — blocks execute during the walk performed by
    `run(p, options)`.
- `pending` is the pipeline's own chain of scheduled work; it records the
  order in which appended elements will run when the walk reaches them.
- `compilerconstants` carries the per-type compilers and analysers
  resolved at construction.
- `compileroptions` holds the options passed to the pipeline; used later
  by `compileblock` and the trigger path.

### Where implemented

| Concern | File | Function / site |
|---|---|---|
| Construction | `js/factory/pipelinecompilers.js` | `pipeline()` |
| Env initialisation | `js/factory/pipelinecompilers.js` | `env: opts.baseenv \|\| {}` in `pipeline()` |
| Env mutation on block execution | `js/factory/pipelinecompilers.js` | `createpersistentelementwrapper` (tail: `execenv[k] = mapped[k]`) |
| Env threading through the walk | `js/factory/pipelineorchestration.js` | `orchestratepipeline`, `orchestratestage` (env param) |
| Env inheritance for child pipelines | `js/factory/pipelineorchestration.js` | `processpipelineelement.innerfn` (P-AV) |
| Pending chain | `js/factory/pipelinecompilers.js` | `appendblock` |

### Rationale

The env-as-single-object invariant keeps the pipeline a Kleisli morphism
chain: each block is `env -> Promise<env>`, and the pipeline as a whole
composes them. Under P-AV, nested pipelines inherit the caller's env by
reference at child-creation time.

---

## F-2. STAGES

A stage is a value of the shape:

```javascript
{ element: 'STAGE', id: string, control: object|null, elements: [ ... ] }
```

Built by `makestage(id, control)` in `js/factory/pipelinecompilers.js`.

The stage's kind is determined by `control.command`:

| Kind | Discriminator | Purpose |
|---|---|---|
| NULL | `control === null` | walk elements unconditionally during the current walk |
| EVENT | `control.command === 'EVENT'` | register a DOM listener; walk elements on firing |
| LOOP | `control.command === 'LOOP'` | iterate elements per the control's `fn` |
| RECOVERY | `control.command === 'RECOVERY'` | run elements under a recovery predicate; retry, continue or abort on a thrown error |

The unified dispatcher `runstage(stage, pipelinename, stagepath, env, options, runblocks)` in `js/factory/pipelineorchestration.js` dispatches by kind at every depth — NULL, EVENT, LOOP and RECOVERY.

### F-2.1 NULL stages

**Parameters.** None — `control === null`.

**Semantics.** The stage's elements are walked in order during the
current walk. Each BLOCK executes (subject to `runblocks`); each nested
STAGE dispatches via `runstage`; each PIPELINE element constructs and
runs its child.

**Async variant.** `control === null` and `stage.async === true` — the
stage's elements are walked via `callwithstack` in an async branch,
allowing the enclosing walk to proceed without awaiting.

**Where implemented.**

| Concern | File | Function |
|---|---|---|
| Dispatch | `js/factory/pipelineorchestration.js` | `runstage`, NULL branch |
| Element iteration | `js/factory/pipelineorchestration.js` | `orchestratestage` |
| Async branch | `js/factory/pipelineorchestration.js` | `runstage`, `stage.async === true` case |

### F-2.2 EVENT stages

**Parameters.**

```javascript
{
  command: 'EVENT',
  sourceid: string,    // DOM element id
  event: string        // 'click' | 'change' | 'input' | ...
}
```

**Semantics.** At walk time, `runstage` calls
`registereventstage(stage, pipelinename, stagepath, env, options)`, which
sends a `REGISTEREVENTLISTENER` message to RENDERACTOR. The stage's
elements are **not** walked at this point.

At firing time, RENDERACTOR's global event observer emits
`EVENTTRIGGERED` with the compiled stage value, the env reference, and
options. HYPERVISOR's handler invokes
`orchestratestage(MESSAGE.STAGE, PIPELINEID, MESSAGE.ENV,
MESSAGE.STAGEPATH, MESSAGE.OPTIONS, true)`, walking the stage's elements
against the env by reference.

**Where implemented.**

| Concern | File | Function |
|---|---|---|
| Dispatch | `js/factory/pipelineorchestration.js` | `runstage`, EVENT branch |
| Registration emitter | `js/factory/pipelineorchestration.js` | `registereventstage` |
| Registration receiver | `js/actors/renderactorhandlerio.js` | `RENDERHANDLER_REGISTEREVENTLISTENER` |
| DOM observer installation | `js/actors/renderactorevents.js` | `ENSUREEVENTOBSERVER` |
| Firing emitter | `js/actors/renderactorevents.js` | the observer's `HANDLER` |
| Firing receiver | `js/actors/hypervisoractor.js` | `HYPERVISORBEHAVIOREVENTTRIGGERED` |

**Rationale.** The registration carries the compiled stage value and
the env reference. On firing, the walker runs the received stage
directly. No STAGEID-based lookup occurs.

### F-2.3 LOOP stages

**Parameters.**

```javascript
{
  command: 'LOOP',
  fn: function(properties, state) -> boolean,
  inputs: [ name, ... ]
}
```

**Semantics.** `runstage` calls
`runloop(stage, pipelinename, stagepath, env, options, 0, runblocks)`.
Each iteration:

1. resolves `state = { k: env[k] for k in control.inputs }`;
2. invokes `control.fn(control, state)` — the control object
   serves as the `properties` argument;
3. if the fn returns falsy, the loop terminates and the current env is
   returned;
4. otherwise, the stage's elements are walked once, then the loop
   recurses with `loopcount + 1`.

**Where implemented.**

| Concern | File | Function |
|---|---|---|
| Dispatch | `js/factory/pipelineorchestration.js` | `runstage`, LOOP branch |
| Iteration | `js/factory/pipelineorchestration.js` | `runloop` |
| Termination | `js/factory/pipelineorchestration.js` | `if (!proceed) return Promise.resolve(env)` inside `runloop` |

**Termination responsibility.** The framework iterates until
`control.fn` returns falsy. Program authors are responsible for
providing a terminating condition, and the predicate sees only the stage's
declared `inputs` — the framework does not pass an iteration counter. The yj
LOOP stages read their own env keys (for example `loopcount`, `inglen`,
`havenames`).

### F-2.4 RECOVERY stages

**Parameters.**

```javascript
{
  command: 'RECOVERY',
  predicate: function(control, state) -> 'retry' | 'continue',
  retryinputs: [ name, ... ]      // optional; resolved into `state` beside the error fields
}
```

**Semantics.** `runstage` calls `runrecovery(...)`. Each element is walked under `try`; the first throw
records an error state and calls the predicate with `(control, state)`, where `state` carries the error:

```javascript
{ BLOCKID, ELEMENTID, PIPELINEID, STAGEPATH, KIND, MESSAGE }
```

**Decision values.** `'retry'` — the stage re-runs from its first element (the failing element's
`retrycount` is incremented on `env` first); `'continue'` — the walk resumes with the env as it stands;
anything else, including a predicate that throws — abort: the error is rethrown with the recorded
message.

**CCC dispatch.** When the error arrived through a capture (a `captureerror` continuation), the stage
emits `CCCRETRY`, `CCCCONTINUE` or `CCCABORT` before acting, carrying the pipeline, stage path,
element id and continuation.

**Where implemented.** `js/factory/pipelineorchestration.js` — `runrecovery`, `buildrecoveryerrorstate`,
`evaluate`, `dispatchcccrecovery`.

---

## F-3. BLOCKS

A block is a value of the shape:

```javascript
{
  element: 'BLOCK',
  id: string,
  type: 'fn' | 'writer' | 'api' | 'fetch' | 'io'
        | 'domquery' | 'crypto' | 'wait' | 'executionquery'
        | 'loader' | 'captureerror' | 'canonical' | 'theory' | 'assertion'
        | 'panelcontainer' | 'panecontainer' | 'modalform'
        | 'legibilityaudit' | 'layoutrectify' | 'asciilayout',
  behaviour: function | undefined,
  inputs: [ name, ... ],
  outputs: { name: type, ... },
  deps: [ name, ... ],
  ... other per-type fields
}
```

Built by `makeblock(id, type, behaviour, attrs)` in
`js/factory/pipelinecompilers.js`.

Per-type compilers live in `createblockcompilers` in
`js/factory/blockcompilersblocks.js`, keyed by `blocktypes`.

| Type | Builder | Behaviour signature | Notes |
|---|---|---|---|
| `fn` | `compilers.fn` → `compilefnblock` (in `js/factory/fnblock.js`) | `(inputs, deps, properties) -> any` | purity analysis via `analyzefnblock` |
| `writer` | `compilers.writer` | `(inputs, deps, properties) -> { id, timeout, html }` | renders HTML into an element |
| `api` | `compilers.api` → `compilehttpblock` | (no behaviour; uses `endpoint` / `method` / `mapping`) | POST to APIBASE |
| `fetch` | `compilers.fetch` → `compilehttpblock` | (no behaviour; same shape as `api`) | textual fetch |
| `io` | `compilers.io` | `(inputdata, env) -> any` | DOM-free I/O |
| `domquery` | `compilers.domquery` | (no behaviour; uses `command.COMMAND` / `command.properties`) | proxies to RENDERACTOR |
| `crypto` | `compilers.crypto` | (no behaviour; uses `bytes`) | proxies to RENDERACTOR |
| `wait` | `compilers.wait` | (no behaviour; uses `ms`) | `setTimeout` delay |
| `executionquery` | `compilers.executionquery` | (no behaviour; uses `command.COMMAND` / `command.args`) | proxies to EXECUTIONACTOR |
| `canonical` | `compilers.canonical` | `(inputs, deps, properties) -> { values: [...] }` | canonical value set handed to RENDERACTOR |
| `theory` | `compilers.theory` | `(inputs, deps, properties) -> any`; reads `command.COMMAND` / `command.properties` | theory evaluation over the declared inputs |
| `assertion` | `compilers.assertion` | (no behaviour; uses `assertions` from `makecontract(...)`) | per-field contract assertions |
| `loader` | `compilers.loader` → `compileloaderblock` (in `js/factory/blockcompilers.js`) | (no behaviour; uses `src`) | source loading; see BLOCK-DISCIPLINE §3.7 |
| `captureerror` | `compilers.captureerror` → `wrapcompiledfn` | `(inputs, deps, properties) -> any` | converts a thrown error into a captured error |
| `panelcontainer` | `compilers.panelcontainer` → `CONTAINERCOMPILER('PANELBUILD', …)` | (no behaviour; property→field map) | construction message; see DOMQUERY-COMMANDS §11 |
| `panecontainer` | `compilers.panecontainer` → `CONTAINERCOMPILER('PANEBUILD', …)` | (no behaviour; property→field map) | construction message; see DOMQUERY-COMMANDS §11 |
| `modalform` | `compilers.modalform` → `CONTAINERCOMPILER('MODALFORM', …)` | (no behaviour; property→field map) | construction message; see DOMQUERY-COMMANDS §11 |
| `legibilityaudit` | `compilers.legibilityaudit` → `compilelegibilityauditblock` (in `js/factory/blockcompilerslegibility.js`) | `(env) -> Promise` | rectifies one subject against the 55-row `LEGIBILITYPROFILE`; terminates CONVERGED, UNRECTIFIED, STALLED or EXHAUSTED (bound `LEGIBILITYMAXPASSES` = 8); results are fields of the returned object, never element attributes; scope from `ELEMENTCENSUS` when supplied |
| `layoutrectify` | `compilers.layoutrectify` → `compilelayoutrectifyblock` (in `js/factory/blockcompilerslayout.js`) | `(env) -> Promise` | rectifies one rect against a layout rule set; asks `ELEMENTCENSUS` first, then one `LAYOUTRECTIFY` per pass; terminates CONVERGED, STALLED or EXHAUSTED (bound `LAYOUTMAXPASSES` = 32); the returned object is never written to the element |
| `asciilayout` | `compilers.asciilayout` → `compileasciilayoutblock` (in `js/factory/blockcompilersascii.js`) | `(env) -> Promise` | parses a character design, finds the enclosed container each label sits in (a bounded 4-connected flood, never rays), places the caller's objects and returns the relation graph; one `ELEMENTCENSUS` with `CHILDREN:true` for the `id:` form, none of it measured twice; terminates PLACED, PARTIAL or EMPTY; writes nothing. See `ASCII-LAYOUT.md` |

### Fields

| Field | Meaning |
|---|---|
| `inputs` | array of names; each name is resolved against env; keys become the behaviour's `inputs` bag |
| `outputs` | object of name -> type; the framework extracts the values under these keys from the behaviour's return value and writes them into env |
| `deps` | array of names; each name is resolved against the global scope (window / globalThis) |
| `allowundefinedinputs` | optional; when `true`, the framework's required-inputs guard does not fire |
| `targetlabel` (writer) | the id of the element the writer targets |
| `replace` (writer) | if `true`, replaces content; otherwise appends |
| `command` (domquery, executionquery) | `{ COMMAND, properties }` or `{ COMMAND, args }` |
| `endpoint`, `method`, `mapping` (api / fetch) | HTTP parameters |

### Where implemented

| Concern | File | Function |
|---|---|---|
| Block value | `js/factory/pipelinecompilers.js` | `makeblock` |
| Per-type compiler registry | `js/factory/blockcompilersblocks.js` | `createblockcompilers` |
| Injection of resolved inputs / deps | `js/factory/blockcompilers.js` | `buildblockproperties` |
| Apply | `js/factory/blockcompilersblocks.js` | inside each compiler's `innerfn`; for `fn`, via `compilefnblock` (in `js/factory/fnblock.js`) |
| Purity analysis (fn / writer only) | `js/factory/fnblock.js` | `analyzefnblock`, `assertdefinedinputs` |
| Legibility heuristic table | `js/factory/legibilityprofile.js` | `LEGIBILITYPROFILE`, `legibilityrows`, `legibilityisrow`, `legibilityisclaimed` |
| Legibility audit reply | `js/actors/renderactorlegibility.js` | `RENDERHANDLER_LEGIBILITYAUDIT` |

---

## F-4. MESSAGES (MAILBOX SYSTEM)

### Message shape

Flat envelope:

```javascript
{
  TYPE: string,        // uppercased
  SENDER: string,      // actor name or 'system'
  TAG: string,         // correlation id
  RECIPIENT: string,   // actor name the instruction is addressed to
  WAITMODE: 'mailbox' | 'promise',   // how SENDINSTRUCTION waits
  RESPONSESPEC: { responsetype: string } | undefined,
  CONTEXT: object | undefined,
  ... payload fields, uppercased
}
```

The seven reserved keys — `TYPE`, `SENDER`, `TAG`, `RECIPIENT`, `WAITMODE`, `RESPONSESPEC`, `CONTEXT` —
may not be used as payload names. `WAITMODE` is the only key whose value changes the delivery path, and
`direct` is not one of its values: it names a route, not a wait mode.

### Vocabulary

`MESSAGETYPES` in `js/messageregistry.js` — a frozen object with one
entry per message name (e.g. `EVENTTRIGGERED: 'EVENTTRIGGERED'`,
`EXECUTEELEMENT: 'EXECUTEELEMENT'`, `TASKRESULT: 'TASKRESULT'`).
`LEGIBILITYAUDIT` is a member of the same object and of the render
actor's types; its reply is the only one audited against a table
(`LEGIBILITYPROFILE`) and the only one that rectifies its subject.

### The census vocabulary

`ELEMENTCENSUS` and `LAYOUTRECTIFY` are RENDERACTOR messages reached only through a block compiler:
`ELEMENTCENSUS` (handler `RENDERHANDLER_ELEMENTCENSUS`, `js/actors/renderactorhandlerqueries.js`) answers
`CONTENT`, `CONTEXT` and `RELATIONS` as plain records; `LAYOUTRECTIFY` (handler
`RENDERHANDLER_LAYOUTRECTIFY`, `js/actors/renderactorhandlerlayout.js`) applies one pass of a rule set
against the census it is handed and answers the rectified object. Neither is a `domquery` command.

`MAILBOXFILTERTYPES` — the subset of types that can satisfy a
`WAITFORMAILBOX` expectation (responses: `RESPONSE`, `APIRESULT`,
`FETCHRESULT`, `TASKRESULT`, `DOMRESULT`, `DBRESULT`,
`EVENTLISTENERREGISTERED`, `SCRIPTLOADED`).

### Public API

| Function | Purpose |
|---|---|
| `GENERATETAG()` | return a fresh correlation tag |
| `SENDINSTRUCTION(recipient, type, payload, tag, sender, responsespec, context)` | deliver an instruction |
| `SENDRESPONSE(recipient, tag, result, sender, responsetype)` | send a response; wraps `{ RESULT: result }` |
| `QUERYMAILBOX(filter)` | non-blocking read of matching envelopes; marks them READ |
| `WAITFORMAILBOX(filter, timeout)` | promise; resolves on a matching envelope or rejects on timeout |
| `MAILGETACTIONSTATUS(id)` | non-blocking query for the status of an action |

### Where implemented

| Concern | File |
|---|---|
| Mailbox storage (envelope array; indices by tag / sender / type) | `js/actors/mailactor.js` |
| Message routing (SEND -> DISPATCHTOACTOR) | `js/actors/mailactor.js` `MAILBEHAVIOR` |
| Expectation registry | `js/actors/mailactor.js` (`EXPECTATIONS`, `CREATEEXPECTATION`, `RESOLVEEXPECTATION`, `REJECTEXPECTATION`) |
| Message vocabulary | `js/messageregistry.js` |
| Per-actor interface map | `js/messageregistry.js` `MESSAGEREGISTRY`; registrations via `REGISTERACTORMESSAGE` in each actor's own file |

### Convention

Writers emit uppercase keys. Readers read uppercase keys. No
case-aliasing is performed.

---

## F-5. ACTORS

### Actors present

| Actor | File | Behaviour |
|---|---|---|
| `MAILACTOR` | `js/actors/mailactor.js` | mailbox, expectations |
| `WORLDMAPACTOR` | `js/actors/worldmapactor.js` | env storage, update dispatch, persistence |
| `APIACTOR` | `js/actors/apiactor.js` | HTTP `api` / `fetch` execution |
| `RENDERACTOR` | `js/actors/renderactor.js` | DOM operations, event observation, script loading |
| `EXECUTIONACTOR` | `js/actors/executionactor.js` | element task scheduling |
| `DEBUGACTOR` | `js/actors/debugactor.js` | error overlay, log viewer |
| `DBACTOR` | `js/actors/dbactor.js` | localStorage persistence |
| `HYPERVISORACTOR` | `js/actors/hypervisoractor.js` | pipeline registry, event firing walk entry (P-BA) |

### Actor contract

```javascript
BEHAVIOR(ENV, MESSAGE) -> ENV | Promise<ENV>
```

Registered per actor via
`REGISTERACTORMESSAGE(owner, type, iface, handler)` in the actor's own file
(`js/actors/mailactor.js` holds the registry and the kernel helpers). The actor kernel dispatches:

```javascript
DISPATCHTOACTOR(ACTORNAME, BEHAVIOR, MESSAGE, INSTALLER) {
  var ENV = GETACTORSTATE(ACTORNAME);
  if (ENV === undefined) ENV = {};
  return Promise.resolve(BEHAVIOR(ENV, MESSAGE)).then(function (RESOLVED) {
    var OUT = DISPATCHPROJECT(RESOLVED, MESSAGE, ACTORNAME);
    DISPATCHPUBLISH(ACTORNAME, OUT.ENV);
    DISPATCHINSTALL(INSTALLER, MESSAGE);
    DISPATCHRESPOND(MESSAGE, OUT.RESPONSE, ACTORNAME);
    return RESOLVED;
  });
}
```

### Where implemented

| Concern | File | Function |
|---|---|---|
| Actor kernel | `js/actors/actorcore.js` | `DISPATCHIMMUTABLE`, `DISPATCHTOACTOR`, `REGISTERACTORSTATE`, `GETACTORSTATE`, `SETACTORSTATE` |
| Env slice helper | `js/actors/actorcore.js` | `ENSUREENVSLICE` |
| Message validator | `js/actors/actorcore.js` | `CREATEMESSAGEVALIDATOR` |
| Actor handle surface | `js/actors/actorcore.js` | `CREATEACTORHANDLE` (SUBMIT / EXPECT / GETACTIONRESULT) |
| Registrations | each actor's own file | `REGISTERACTORMESSAGE`, one block per actor / type |

---

## F-6. ELEMENT COMPILATION

### What an element is

A stage's `elements` array contains one of:

- a BLOCK value,
- a nested STAGE value,
- a PIPELINE element (a stage-spawn descriptor).

### Per-element dispatch

`orchestratestage` (`js/factory/pipelineorchestration.js`) walks
`stage.elements` and dispatches on `elementdef.element`:

| Element kind | Handling |
|---|---|
| `'BLOCK'` | `processelement` -> `compileblock` -> `compilers[type]` -> `createpersistentelementwrapper` -> SENDINSTRUCTION EXECUTEELEMENT to EXECUTIONACTOR |
| `'PIPELINE'` | `processpipelineelement` -> resolve childstate thunk -> inherit env (P-AV) -> `run(childstate, childoptions)` |
| `'STAGE'` | `processnestedstage` -> delegates to `runstage` (P-BA) |

### Execution flow for a block (fn / writer)

1. `buildblockproperties(merged, inherited, sig, env)` resolves inputs
   (env) and deps (global) into bags.
2. The behaviour is invoked with `(inputs, deps, properties)`.
3. The return value is mapped by the declared output keys via
   `mapoutputs`.
4. Each mapped value is written into env under its key.

### Where implemented

| Concern | File | Function |
|---|---|---|
| Block compilation | `js/factory/blockcompiler.js` | `compileblock` |
| Element wrapping | `js/factory/pipelineorchestration.js`, `js/factory/pipelinecompilers.js` | `processelement`, `createpersistentelementwrapper` |
| Env write-back | `js/factory/pipelinecompilers.js` | `createpersistentelementwrapper` tail |
| Output extraction | `js/factory/fnblock.js` | `mapoutputs` |
| Task scheduling | `js/actors/executionactor.js` | `RUNELEMENTTASK` |
| Fn apply | `js/factory/fnblock.js` | `compilefnblock` -> `fn.apply(null, [inputs, deps, properties])` |

---

## F-7. VAR VALUE PASSING (INPUTS / OUTPUTS CHAINING)

### Contract

The env is the sole carrier of inter-block values within a pipeline. A
block's contribution to the env is its return object, mapped by its
declared `outputs`. A block's read of env is its `inputs`, resolved by
the framework at apply time.

### Producer side

The behaviour's returned object is walked by
`mapoutputs(result, outputkeys)`. For each `key` in `outputkeys`, the
value `result[key]` is written into `execenv[key]`. If
`result[key] === undefined`, `mapoutputs` raises a hard error.

### Consumer side

`buildblockproperties` iterates `io.inputs`. For each name `k`, it
evaluates `compilepathaccessor(k)(env)` and writes the result to
`inputsobj[k]`. The behaviour receives `inputsobj` as its first
parameter.

### Assertion

Unless `merged.allowundefinedinputs === true`, `assertdefinedinputs`
runs first: for each declared input, if `env[k] === undefined`, it
collects `k` into a missing list and throws
`[BLOCK_INPUT_UNDEFINED]` after the walk.

### Cross-reference

| Direction | File | Function |
|---|---|---|
| Producer | `js/factory/pipelinecompilers.js`, `js/factory/fnblock.js` | `createpersistentelementwrapper` (tail), `mapoutputs` |
| Consumer | `js/factory/blockcompilers.js` | `buildblockproperties` |
| Input guard | `js/factory/fnblock.js` | `assertdefinedinputs` |
| Path resolution | `js/factory/pipelinecompilers.js` | `compilepathaccessor` |
| Dep resolution | `js/factory/blockcompilers.js` | `buildblockproperties` (deps branch) |

### Deps vs inputs

`inputs` are resolved against env (the pipeline's state). `deps` are
resolved against the global scope (window / globalThis) at apply time.
Deps are the framework's designated channel for functions and other
globals that block behaviours consume without reading them out of env.

---

## Animation blocks — the internal construction

| Concern | File | Entry point |
|---|---|---|
| Kind/command/clock vocabulary, easing, phase, frame index, clock read, desugaring, AST constructors | `js/factory/motionvocabulary.js` | `MOTIONDESUGAR`, `ANIMATIONEASE`, `ANIMATIONPHASE`, `MOTIONSTEP`, `MOTIONFRAMEINDEX`, `MOTIONCLOCKREAD`, `ASTTIMELINE` |
| Front end: stamps, the value descent, normalise, check, freeze | `js/factory/motionlanguage.js` | `ANIMATIONCOMPILEMOTION(MOTION, SVGIDS)` → `{ OK, VALUE }` or `{ OK:false, PATH, DETAIL }` |
| Block compilers, the record, the named starter, the poll | `js/factory/blockcompilersanimation.js` | `compilemodalanimationblock`, `compilepaneanimationblock`, `compileanimationupdateblock` |
| Surface construction, id walk, frame writer, STOP/UPDATE | `js/actors/renderactorhandleranimation.js` | `RENDERHANDLER_MODALANIMATE`, `RENDERHANDLER_PANEANIMATE` |

Load order in `pipelinesmanifest`: `motionvocabulary.js` → `motionlanguage.js` →
`blockcompilersanimation.js`, all after `factory/blockcompiler.js` and `factory/blockcompilerscontainers.js`;
`renderactorhandleranimation.js` sits with the other `renderactor.js` handlers and registers
`MODALANIMATETYPE` and `PANEANIMATETYPE` through `REGISTERACTORMESSAGE`. The two names are also in
`RENDERACTORNAMES()` and in the `RENDERACTOR` owner's `types` list, which is what makes the messages
dispatchable.

Four invariants the construction depends on:

1. `ANIMATIONCOMPILEMOTION` is the only validator. Nothing downstream re-checks the AST; a refusal is a
   diagnostic with a path, and the compiler turns it into the `[ANIMATION] ` string.
2. The predicate is read from the live record (`env['<id>animation'].condition`) on every tick, so
   `animationupdate` needs no new timer and no restart.
3. `ANIMATIONWRITERECORD` is the single writer of that record; the returned object is the same identity,
   mutated in place, and carries no function or element.
4. The modal's host removal is scheduled with `dwell` **after** the reply, never awaited in the handler.

---

## Panel handles and the reflective object

| Concern | File | Entry point |
|---|---|---|
| candidate space, classification, geometry, hard filter, pre/post scores, ranking, projection | `js/factory/panelheuristics.js` | `PANELDECIDE(MEASURE, PANES, LATCH, MEMORY, W, GAP)` |
| the object, its verbs, `lastresult`, `describe()`, the convergence driver | `js/factory/reflectiveobject.js` | `REFLECTIVEOBJECT(KIND, ID, SEND, SEED)`, `REFLECTIVECONVERGE(OBJECT, OPTIONS)` |
| block compilers: `objectname`, object construction, one sender | `js/factory/blockcompilerscontainers.js` | `compilepanelcontainerblock`, `compilepanecontainerblock`, `compilemodalpanelblock` |
| measurement, decision, application, `PANELEDIT`/`GETLAYOUT`/`MODALPANEL`, the surface registry and the removal guard | `js/actors/renderactorhandlercontainers.js` | `RENDERHANDLER_PANELEDIT`, `RENDERHANDLER_GETLAYOUT`, `RENDERHANDLER_MODALPANEL` |

Load order in `pipelinesmanifest`: `panelheuristics.js` → `reflectiveobject.js` → `blockcompilerscontainers.js`;
the container handler sits with the other `renderactor.js` handlers. `PANELEDIT`, `GETLAYOUT` and `MODALPANEL` are
in `RENDERACTORNAMES()`, in `MESSAGETYPES`, and in the `RENDERACTOR` owner's `types` list.

The convergence loop holds the latch, the generation counter and the deadline; it sends one message per round and
never a timer. Termination is by two bounded resources (rounds 5 per generation, 2 generations, 600 ms deadline),
not by a decreasing measure over layout quality — which is why an unstable environment reports `EXHAUSTED` rather
than looping.

Five invariants the construction depends on:

1. Only the handler measures; the compilers contain no `document.` and no measurement member (decidable on text).
2. Hard-filter verdicts are latched for a generation, so a convergence cannot reverse itself.
3. A layout that would reorder nodes is not in the candidate space at all.
4. Removal refuses when the subtree holds a registered live surface, and `force` records what it destroyed.
5. `objectname` is bound once per pipeline, refused on collision, exactly as `startname` is.

## Panel heuristics: versions and gates

`PANELREVISION` is `h3`. It moves whenever the score tables, the position weights or the tie-break change, and it
travels into `layout.heuristicrevision`, so a layout complaint can be answered by naming the revision it was produced
under. The `h3` change: position classes (`abovefold`, `straddling`, `belowfold`, `passed`, `unknown`) contribute at
most one point per candidate, `available` is reported as a count (or `null` when nothing was measurable), and hidden
children are excluded from the content model rather than counted as zero-area panes.

The tie-break is three keys, in this order: **score descending, column count ascending, name order**. The middle key
is not decoration — `stack` has one column and therefore wins any three-way score tie before the name order is
consulted.

Two gates guard the message namespace, asymmetrically: `REGISTERMESSAGETYPE` is identity-strict and throws on a
different object under an existing name; `REGISTERACTORMESSAGE` overwrites silently. The first stops a boot, the
second changes every caller of a command. See `BLOCK-DISCIPLINE.md` for the census that keeps both quiet.

Message fields have a direction. A request is validated strictly — an unknown key throws, and so does a key declared
`replyonlytype` — and then projected to the declared fields; a reply is neither validated nor projected, so every field
a handler may emit is declared reply-only and `GETTYPESTRUCTURE` reports `required`, `optional` and `replyonly` for the
type. A field that belongs to the report never travels back as an instruction.

---

*End of FRAMEWORK — DEV REFERENCE.*
