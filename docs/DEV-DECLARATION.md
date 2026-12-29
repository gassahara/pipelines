# DEV-DECLARATION — the declaration layer

Audience: the framework developer reading or extending pipeline construction, block compilation, stage
orchestration, diagnostics, or theories.

All declaration-layer symbols live in `js/parser.js` (manifest row 2), with composition block interfaces
registered in `js/actors/composition.js` (row 13) and ASCII/wire block interfaces in `js/factory/ascii.js`
(row 11). See `docs/FILEMAP.md` for the full file map.

---

## 1. Block compiler seam & interfaces (`js/parser.js`)

**Surface**: `BLOCKINTERFACESBLOCK`, `blockinterface`, `getblockinterface`, `getblockinterfaces`, `objectblock`,
`bothblock`, `optimizerblock`, `blockparams`, `validateblockparams`, `makecompilerconstants`, `compileblock`,
`resolveblockref`, `createblockcompilerconstants`, `createblockanalyzers`, `createblockcompilers`,
`blockcompilerstate` (initialized to `createverbosityconstants().INFO`).

**Workings**:
- `createblockcompilerconstants()` defines the **14 base block types**: `fn`, `fnencapsulation`, `api`, `fetch`,
  `writer`, `io`, `domquery`, `crypto`, `wait`, `executionquery`, `loader`, `captureerror`, `theory`,
  `assertion`.
- `blockinterface(type, spec)` (and wrappers `objectblock`, `bothblock`, `optimizerblock`) registers extension
  types into `BLOCKINTERFACESBLOCK`.
- `makecompilerconstants(options)` merges the 14 base interfaces (`COREBLOCKPARAMS` + `createblockanalyzers` +
  `createblockcompilers`) with `getblockinterfaces()`, returning `{ blocktypes, inheritedkeys, interfaces }`
  (**48 interfaces total**).
- `compileblock(block, inherited, constants, options)`:
  1. Resolves `block.ref` via `resolveblockref`.
  2. Under `strictrefonly`, requires `typeof block.fn === 'function'` (`[compileblock] P5 violation`).
  3. Looks up `constants.interfaces[block.type]`; unknown types throw
     `[compileblock] unknown block type "<type>" in block "<id>" — known types: <list>`.
  4. Validates parameters via `validateblockparams` against `blockparams` declarations.
  5. Runs `iface.analyzer` if present (`[compileblock] analysis failed for block "<id>" of type "<type>": ...`).
  6. Invokes `iface.compiler(block, block.id, blockio, inherited, options)` (5 arguments).
  7. Wraps non-sync results once with `wrapcompiledfn(compiled, kind, id)` where `kind = compiled.kind || block.type`.
     Trigger compilers set `iface.sync = true` and return raw `{ TRIGGER }` specs.

---

## 2. Pipeline, stage, and block constructors (`js/parser.js`)

**Surface**: `pipeline`, `makestage`, `makeblock`, `makepipelineelement`, `makelib`, `makeprogram`, `appendblock`,
`appendstage`, `appendpipelineelement`, `registerref`, `getref`, `makeblockref`, `makestageref`, `compile`, `run`.

**Workings**:
- All constructors return plain frozen/copied objects; `appendblock` and `appendstage` are pure (no side effects).
- `makestage(id, control)` returns `{ element: 'STAGE', id, control, elements: [], token }`.
- `makeblock(id, type, behaviour, attrs)` returns `{ ...attrs, element: 'BLOCK', id, type, token }` (attaching
  `behaviour` when non-null).
- `compile(pipeline, options)` compiles all stages and blocks without executing them.

---

## 3. Core block compilers (`js/parser.js`)

- **`fn`** (`compilefnblock`): returns raw `blockfn(env)`; behaviour receives `(inputs, deps, properties)` and
  maps via `mapoutputs`. CCC arms `fn:<id>` object-carrier check.
- **`fnencapsulation`** (`compilefnencapsulationblock` / `makefncapsulecallable`): publishes frozen
  `{ contract, call }` under the single declared output key; `call(...values)` checks arity and validates
  returns with `mapoutputs`.
- **`api` / `fetch`** (`compilehttpblock`): dispatches `API` / `FETCH` to `APIACTOR`.
- **`writer`** (`compilers[blocktypes.writer]`):
  - In-place (default): resolves `target = result.id || targetlabel || env.approot`, sends `HTML` to
    `RENDERACTOR` with optional `opts.writertransformers` / `merged.transformers`, and verifies `WRITEPROOF`.
  - Detached (`merged.detached === true`): sends `WRITERDETACH` to `RENDERACTOR` and publishes
    `{ [DNAME], [DNAME + 'id'], [DNAME + 'html'] }`.
- **`io`**: calls `io(inputdata, env)` directly (no `callwithstack` or `createerrorcontext` wrapper) and wraps
  with `wrapblockresult`.
- **`domquery`**: validates `COMMAND` via `DOMQUERYMSGTYPEFOR(cmd)` and properties against
  `DOMQUERYBLOCKPROPERTIES`, projects `DOMQUERYMESSAGEFIELDS`, sends to `DOMQUERYACTORFOR(msgtype)`, and checks
  `HTML, VIEWPORT, ACTORREGISTRY, SCRIPTTAGS` for `RESPONSE-SHAPE-VIOLATION` (both in `domquery` and
  `sendandawait`).
- **`crypto`, `wait`, `executionquery`, `loader`, `captureerror`, `theory`, `assertion`**: each has its own
  compiler in `createblockcompilers`.
- **`theory` (`runtheories` / `runnamefixpoint`)**: binds theory functions by value (`props.fn`, not `fnname`
  resolved from `deps`). `runnamefixpoint` runs a single pass per region (`iteration: 0`, `consumed_count: 0`,
  no node removal).

---

## 4. Stage orchestration & diagnostics (`js/parser.js`)

**Surface**: `runstage`, `orchestratestage`, `orchestratepipeline`, `registereventstage`, `runloop`,
`runrecovery`, `stageruntype`, `createpersistentelementwrapper`, `sendandawait`, `wrapblockresult`,
`makecaptureerror`.

**Workings**:
- `runstage(stage, pipelinename, stagepath, env, options, runblocks)` dispatches on `stage.control.command`:
  - `'EVENT'`, `'DOM'`, `'VARIABLE'` → `registereventstage` (sends `REGISTEREVENTLISTENER` or `WATCHVARIABLE`
    to `'EVENTACTOR'`), resolves with env unchanged.
  - `'LOOP'` → `runloop` while `stage.control.fn(stage.control, state)` is truthy.
  - `'RECOVERY'` → `runrecovery` (`'retry' | 'continue' | 'abort'`).
  - `stageruntype(stage) === 'async'` (`stage.run === 'async' || stage.async === true || stage.control.run === 'async'`)
    → detached `orchestratestage`.
  - `'BOOT'` (`stage.boot === true`) or plain → `orchestratestage`.
- `createpersistentelementwrapper` enforces object carriers at the element seam and propagates `triggervalue`
  watches (`MONSTACK[WNAME] === true` when `mapped[WNAME] === true`).
- `sendandawait(actor, type, payload, options)` sends via `SENDINSTRUCTION`, awaits mailbox/promise reply, and
  checks `RESPONSE-SHAPE-VIOLATION` for `HTML, VIEWPORT, ACTORREGISTRY, SCRIPTTAGS`.

---

## 5. Trigger block compilers (`js/parser.js`)

Six sync trigger types registered via `objectblock` with `.sync = true` (`docs/DEV-STAGES.md`):
`triggerelement` (`sourceid` / `source` / `event`), `triggerwindow` (`event`), `triggerlocation`,
`triggerviewport` (`minwidthdelta`, `minheightdelta`), `triggertime` (`delay`, `repeat`), and `triggervalue`
(`variable`, `interval`, `timeout`).
