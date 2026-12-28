# DEV-DECLARATION — the declaration layer (L2)

Audience: the developer who adds a block type, a stage class or a pipeline form. This document describes what
each element declares, how the declaration is turned into a running element, and what the declaration may not
say. It is the dictionary to `COMPILER-PIPELINE.md`'s narrative; where that document tells the story of one
compile, this one gives the fields, the merge order and the refusal sentences.

**This document covers 8 elements:** `factory/blockcompiler.js`, `factory/pipelinecompilers.js`,
`factory/blockcompilers.js`, `factory/blockcompilersblocks.js`, `factory/blockcompilerstheory.js`,
`factory/pipelineorchestration.js`, `factory/pipelinediagnostics.js`, `factory/theory.js`. The coverage claim is
the heading count: eight `###` sections, one per `src`, in manifest order.

Message literals are quoted with the interpolation site written `<name>`; every one carries the line that raises
it. Every other claim carries `path:line` as well.


> **Path note (2026-12-25).** This document cites a source layout this checkout does not have:
> `js/factory/blockcompilers*.js`, `js/factory/fnblock.js`, `js/factory/pipeline*.js`, `js/typesystem.js`,
> `js/evalstack.js`, `js/actors/renderactorprimitives.js`, `js/utils.js`. The code was consolidated into
> `js/parser.js`, `js/core.js`, `js/factory/design.js`, `js/factory/ascii.js` and `js/actors/*`.
> Use **`docs/FILEMAP.md`** §2 for the current home of any symbol cited below; §3 lists the names that were
> never implemented. Actor names are cited as files in the DEV-ACTORS-* documents
> (`js/actors/actorcore.js`, `executionactor.js`, `worldmapactor.js`, `renderactorhandlerio.js`, …): those
> files do not exist either — the ten actors are mapped in **`docs/FILEMAP.md` §2b**. Symbol names in this
> document are trustworthy, paths and line numbers are not.
## One script, one symbol table

Six of the eight rows declare `source: 'factory/blockcompiler.js'` — `js/bootloader.js:283`, `:292`, `:297`,
`:302`, `:308`, `:317` — and the seventh is the host row itself (`js/bootloader.js:322-333`). Those seven files
are not modules: they are the members of one script, so a top-level `function` in `blockcompilers.js` is the same
binding as one named at a call site in `pipelineorchestration.js`. The evidence is mechanical and twofold:

- **None of the six declaring rows has a `requires:` key** (`js/bootloader.js:282-321`), yet each calls names
  defined in a sibling. `factory/blockcompiler.js:103` calls `createblockanalyzers` and `:106` calls
  `createblockcompilers` (`js/factory/blockcompilersblocks.js:14`); `factory/blockcompilersblocks.js:6` calls
  `buildtheoriesdebug` (`js/factory/blockcompilerstheory.js:1`); `factory/pipelinecompilers.js:405` calls
  `wrapblockresult` (`js/factory/blockcompilers.js:130`); `factory/pipelineorchestration.js:124` calls
  `createpersistentelementwrapper` (`js/factory/pipelinecompilers.js:314`) and `:93` calls `createerrorcontext`
  (`js/factory/blockcompilers.js:102`). A row with no `requires` may only call what the same script defines —
  `checkrequirements` fails a row whose `requires` names a host global (`js/bootloader.js:515-518`), so the absent
  key is a positive declaration that these calls are intra-script.
- **The group advertises 54 names and defines more.** `exchange` (`js/factory/pipelineorchestration.js:1`) is
  called from `js/factory/pipelinecompilers.js:349` and appears in no `provides` list; `compilepathaccessor`
  (`js/factory/pipelinecompilers.js:277`) is called from `js/factory/blockcompilers.js:23` and
  `js/factory/blockcompilersblocks.js:284`; `createerrorcontext` (`js/factory/blockcompilers.js:102`) is called
  from `js/factory/pipelineorchestration.js:93`; `makegenerator` (`js/factory/pipelinecompilers.js:27`) from
  `js/factory/blockcompilers.js:255`. Advertised names are what the boot checks (`checkexistence`,
  `js/bootloader.js:473-480`), not the whole surface.

The eighth element, `factory/theory.js`, is the exception: its row (`js/bootloader.js:21-24`) carries no
`source:`, so it is its own script at its own manifest position, and it is the only one of the eight that a
`source:` row does not absorb. It is therefore documented as a library whose consumers are read, not as a member.

| file | advertised names | the names it defines that the group calls |
|---|---|---|
| `factory/blockcompiler.js` | 10 (`:322-333`) | `blockcompilerstate`, `compileblock`, `makecompilerconstants`, `blockcompilertools` |
| `factory/pipelinecompilers.js` | 13 (`:284-289`) | `exchange` is not here; `compilepathaccessor`, `makegenerator`, `nodeatat`, `pipelinewith`, `appendat` |
| `factory/blockcompilers.js` | 2 (`:293-295`) | `createerrorcontext`, `buildpayload`, `buildresponse`, `unwrap`, `compilehttpblock`, `compileloaderblock`, `makecaptureerror` |
| `factory/blockcompilersblocks.js` | 2 (`:298-300`) | `createblockcompilers` is the registration table itself |
| `factory/blockcompilerstheory.js` | 5 (`:303-306`) | `buildtheoriesdebug`, `countnodes`, `removenodefromast` |
| `factory/pipelineorchestration.js` | 12 (`:309-315`) | `exchange`, `tagfn`, `runstage`, `runrecovery`, `runloop`, `orchestratestage` |
| `factory/pipelinediagnostics.js` | 3 (`:318-321`) | `emitinitializationroster` |
| `factory/theory.js` | 7 (`:22-23`) | `isvalidtheory*`, `failtheorycontract` (called only inside its own file) |

---

### factory/blockcompiler.js

**Surface.** Ten advertised names (`js/bootloader.js:322-333`): `createblockcompilerconstants`,
`blockcompilerstate`, `blockcompilerextensionsref`, `getblockcompilerextensions`, `registerblockcompilerextension`,
`unregisterblockcompilerextension`, `makecompilerconstants`, `compileblock`, `blockcompilertools`, `frontendbase`.
This is the host row: every other row in the group is a continuation of this script.

**Workings.** Five pieces, in the order the file defines them.

*State.* `blockcompilerstate` is one object literal allocated at load, `{ level: createverbosityconstants().DEBUG }`
(`js/factory/blockcompiler.js:1`). It is the log target for the whole group (`:325`, `js/factory/blockcompilers.js:14`,
`js/factory/pipelineorchestration.js:459`) and the verbosity carrier `actorcore` reads
(`js/actors/actorcore.js:617`).

*The extension reference.* `blockcompilerextensionsref.current` starts as a frozen triple of three empty frozen
objects — `blocktypes`, `compilers`, `analyzers` (`js/factory/blockcompiler.js:38-44`). Three kinds, no others:
the validator refuses anything else with `[REGISTERBLOCKCOMPILEREXTENSION] KIND must be blocktypes, compilers, or
analyzers` (`:51-53`) and refuses a non-string or empty KEY with `[REGISTERBLOCKCOMPILEREXTENSION] KEY must be a
non-empty string` (`:54-56`). Registration is copy-on-write: the current kind map is copied key by key (`:58-60`),
one key is added, the three maps are re-frozen and the whole record is swapped in (`:61-67`). `unregister` is the
same construction inverted, and returns `false` rather than throwing for a bad kind, a bad key or an absent key
(`:71-74`), `true` after a removal (`:85`).

*The merge order.* `makecompilerconstants(options)` (`:94-115`) is the one place the built-in tables and the
extension tables meet, and it merges in three ordered pairs:

```
1  blocktypes   built-in   createblockcompilerconstants()                  :95, :99-100
   blocktypes   extension  Object.keys(extensions.blocktypes)             :101
2  analyzers    built-in   createblockanalyzers(blocktypes, dnaconstants)  :103
   analyzers    extension  Object.keys(extensions.analyzers)              :104
3  compilers    built-in   createblockcompilers(blocktypes, inheritedkeys) :106
   compilers    extension  Object.keys(extensions.compilers)              :107
```

The order is the contract in two directions. Because each extension write is applied *after* the built-in write
(`:100` then `:101`; `:103` then `:104`; `:106` then `:107`), an extension for an existing key replaces a
built-in silently — a duplicate `fn` compiler registered by a later script wins, and nothing warns. And because
step 1 completes before step 3 begins, `createblockcompilers` is handed the *merged* `blocktypes` map (`:106`),
so an extension block type is visible as a key while its compiler still comes from the extension table at `:107`.
The `options` object is passed whole into `createblockcompilers` (`:106`) and never merged, so an option reaches
every built-in compiler and no extension compiler.

*The dispatch.* `compileblock(block, inherited, constants, options)` (`js/factory/blockcompiler.js:121-149`) runs
five gates in a fixed order and returns whatever the compiler returns:

| gate | line | behaviour |
|---|---|---|
| `inherited` default | `:122` | `{}` |
| tool injection | `:123` | `options.tools` → `setblockcompilertools` |
| P5 ref-only | `:125-133` | `strictrefonly === true` and a `fn`/`ref` and no `behaviour` → throw `[compileblock] P5 violation: block "<id>" uses inline fn: or ref:; the target program model requires behaviour: <exposed function>` (`:130-131`) |
| `ref` resolution | `:135-138` | a string `ref` is looked up on `window`/`globalThis` and becomes `block.behaviour` if it is a function |
| compiler lookup | `:140-141` | `constants.compilers[block.type]`, else `[compileblock] Unknown block type: <type>` (`:141`) |
| analyzer | `:142-146` | if `constants.analyzers[block.type]` exists it is called; `!check.valid` → `[compileblock] Analysis failed: <errors joined by ", ">` (`:145`) |

The signature handed to the compiler is built fresh — `{ inputs: block.inputs || [], outputs: block.outputs || {} }`
(`:147`) — and the call is `compiler(block, block.id, blockio, inherited)` (`:148`). Note that the P5 gate at
`:125-133` is dead as written: its outer condition is `typeof block.behaviour !== 'function'` and its inner
`hasbehaviour` is that same test (`:125`, `:126`), so `!hasbehaviour` is always true and the branch reduces to
"`fn` or `ref` present". The message is still the only statement in the tree of what `strictrefonly` forbids.

*The tools.* `blockcompilertools` (`:5-16`) holds exactly one member, `parsesource`, chosen by a three-step
ladder at load: the real `parsesource` if it is already a function (`:6`), else an adapter that calls
`detectfreeidentifiers` and normalises the result into `{ ok, identifiers, errors }` (`:7-12`), else a constant
refusal `{ ok: false, identifiers: [], errors: ['no free variable parser available'] }` (`:13-15`).
`setblockcompilertools` (`:289-292`) replaces that member only when the replacement is a function (`:291`);
nothing else can be swapped, and there is no way to read the previous value back.

*`frontendbase`* is a load-time string: `window.location.origin + '/'` where a `window` exists, `''` otherwise
(`:3`). It is the default base for frontend program URLs (`js/factory/pipelineorchestration.js:131`) and can be
overridden per call through `options.frontendbase` (`:131`).

**Contract.** The two registries and their reset paths are asymmetric, and the asymmetry is the whole surface:

| registry | declared | reset path | consequence |
|---|---|---|---|
| state | `blockcompilerextensionsref.current` (`:38-44`) | `unregisterblockcompilerextension(KIND, KEY)` (`:70-86`), one key at a time; returns `false` for a missing key (`:74`) | there is no clear-all and no reset-to-empty; a test that registers a type must unregister it by name |
| state | `blockcompilerstate` (`:1`) | none — no setter, no reset, allocated once at load | `level` is writable by any script that names the global, and nothing in the tree writes it except the literal at `:1` |

`getblockcompilerextensions()` returns `current` itself, not a copy (`:46-48`), so the freeze at `:66` is what
makes handing out the reference safe; a caller cannot add a key, and must go through `register` to change one.

**Arguments.** Two choices are recorded in branches here. *Copy-on-write rather than mutation*: the getter
returns the live object (`:46-48`), so the alternative — mutating `current` in place — would let any reader hold a
half-updated triple; the freeze-and-swap at `:61-67` is the branch that prevents it. *Extensions merged last*
(`:101`, `:104`, `:107`) rather than first: first-wins would make the built-in the effective definition whenever
a later script re-registers a type, and the tree's own five compiler extension files depend on replacement —
`js/factory/parser.js:186-193` registers four types at load time, and the same mechanism is the
documented way to add a type (`COMPILER-PIPELINE.md:140`). The cost is stated plainly: a duplicate registration
is silent, and no line in this file refuses it.

---

### factory/pipelinecompilers.js

**Surface.** Thirteen advertised names (`js/bootloader.js:284-289`): `pipeline`, `makelib`, `makeprogram`,
`makestage`, `makeblock`, `makepipelineelement`, `appendlib`, `appendprogram`, `appendstage`, `appendblock`,
`appendpipelineelement`, `nodeat`, `createpersistentelementwrapper`. The file also defines four helpers the
group uses and the manifest does not advertise: `makegenerator` (`:27`), `pipelinewith` (`:84`), `appendat`
(`:91`), `execappend` (`:137`), `insertchildbytoken` (`:166`), `nodeatat` (`:111`), `compilepathaccessor`
(`:277`) and `setblockcompilertools` (`:289`).

**Workings.** The makers are pure; each returns a fresh object and never reads the value it is given except to
copy fields.

| maker | line | produced value, field by field |
|---|---|---|
| `makelib(src, provides)` | `:1-3` | `{ src, provides }` |
| `makeprogram(src, provides)` | `:5-7` | `{ src, provides }` — identical shape; the two differ only in which pipeline array they append to |
| `pipeline(type, name, options)` | `:65-82` | `{ type, name, libs: [], programs: [], elements: [], env, compileonly, pending: null, compilerconstants, dnaconstants, compileroptions }` |
| `makestage(id, control)` | `:9-11` | `{ element: 'STAGE', id, control, elements: [], token: GENERATETAG() }` |
| `makeblock(id, type, behaviour, attrs)` | `:14-24` | attrs copied first (`:16-17`), then `element: 'BLOCK'`, `id`, `type`, `token` (`:18-21`), `behaviour` only when not `null`/`undefined` (`:22`) |
| `makegenerator(type, wrapped, behaviour, attrs)` | `:27-51` | attrs, `element: 'BLOCK'`, `id: wrapped.id + type`, `type`, `token`, `behaviour`, `wrapped`, `outputs: wrapped.outputs` (`:49`) |
| `makepipelineelement(id, childstate, attrs)` | `:53-58` | `{ element: 'PIPELINE', id, childstate, ...attrs }` |

Two field facts matter more than the rest. `pipeline`'s `env` is `opts.baseenv || {}` (`:75`) and
`compilerconstants` is built eagerly at construction (`:68`) — so a pipeline value carries a constants snapshot
taken before any later registration, while `run` rebuilds constants per stage anyway
(`js/factory/pipelineorchestration.js:419`). And `makeblock` copies `attrs` *before* overwriting the reserved keys
(`:17` then `:18-21`), so an author cannot smuggle a different `token` or `element` through attrs, whereas
`makepipelineelement` copies attrs *after* (`:55` then `:56`) and can.

`compileonly` (`:76`) and `pending` (`:77`) are written here and read nowhere in the tree; `nameoverride` is read
at `js/factory/pipelineorchestration.js:166` and set nowhere.

*The append family.* Every append returns a new value; none mutates its input.

| function | line | rule it enforces |
|---|---|---|
| `appendstage(stage, child)` | `:116-130` | both must be `element === 'STAGE'` (`:120-125`); appends to a copy (`:126-129`) |
| `appendstage(p, parentref, stage)` | `:131-133` | three arguments delegate to `execappend` (`:132`) |
| `execappend(p, parentref, stage)` | `:137-164` | `parentref === null` appends at the root (`:146-151`); otherwise it must carry a `token` (`:153-155`) and is found by identity of that token (`:156-159`); ends in `scheduleexecution` (`:163`) |
| `appendblock(stage, block)` | `:190-201` | stage and block values, copy-and-concat (`:197-200`) |
| `appendpipelineelement(p, level, child)` | `:203-211` | `level` may not be empty (`:204-206`), child must be `PIPELINE` (`:207-209`), then `pipelinewith` (`:210`) |
| `appendlib(p, parent, child)` | `:213-221` | `parent` must be `null` — libs attach only at pipeline level (`:214-216`) |
| `appendprogram(p, parent, child)` | `:223-231` | same rule for programs (`:224-226`) |

`appendat` (`:91-105`) is the path walker behind `appendpipelineelement`: an index past the end of `level`
appends at that point (`:92`), an index that addresses a node without an `elements` array throws `[append] path
does not address a node with an elements array` (`:95-97`), and the rebuilt path is a `map` producing copies at
every level (`:98-104`). `insertchildbytoken` (`:166-183`) is the same idea keyed on `stage.token`, returning the
input object itself when nothing changed (`:175`, `:178`) and a rebuilt ancestor only when a descendant changed
(`:177-182`).

*`nodeat`.* `nodeat(p, path)` (`:107-109`) delegates to `nodeatat` (`:111-114`), which descends
`node.elements[path[index]]` and returns at the end of the path. There is no bounds test and no existence test:
an out-of-range index or a missing `elements` throws a `TypeError` from the property access at `:113`, not a
`[nodeat]` message. This is the reader counterpart of `appendpipelineelement`, and it is the only way to walk a
path without rebuilding it.

*The seam.* `createpersistentelementwrapper(compiledelement, elementdef, stagepath, pipelinename, options)`
(`:314-441`) is the ONE place a compiled element is wrapped, and the two call sites both go through it:
`js/factory/pipelineorchestration.js:124` (every compiled block) and `js/factory/blockcompilers.js:268` (the
captureerror retry path, which re-enters `compileblock` and re-wraps rather than reusing the inner wrapper). The
body is one closure in five phases:

| phase | line | what it does |
|---|---|---|
| identity | `:315` | `elementid = elementdef.id || compiledelement.id || 'elementunknown'` |
| descriptor | `:327-337` | `PIPELINEID`, `PATH`, `ELEMENTID`, `ENV`, `SIGNATURE: { INPUTS, OUTPUTS }`, `EXECUTOR`, `PROPERTIES`, `ORIGIN: compiledelement.origin`, `TOKEN: elementdef.token` |
| submit | `:339-349` | wait duration from `elementdef.timeout` or `mailboxresolve('mailboxwaittimeout')` (`:339-341`), `catchtimeout` flag (`:342`), then `exchange('EXECUTIONACTOR', ELEMENT, descriptor, waitduration, RESPONSE, tag)` (`:349`) |
| result | `:350-414` | envelope unwrap (`:356-359`), failure re-raise (`:360-388`), carrier refusal (`:389-402`), single-key wrap (`:403-406`), output binding (`:407-411`) |
| failure | `:415-435` | diagnostic completion (`:416-423`), caught-timeout branch (`:425-434`) |

The result phase is the contract. `SIGNATURE` is taken from `elementdef.inputs`/`elementdef.outputs` (`:323-324`),
not from `SIGNATURE` of the compiled function, so the declaration on the block value is what the execution actor
sees. When the block declared outputs and the result is not a plain object, the seam refuses at `:392-402` with
`block "<id>" declared outputs [<keys joined by ", ">] but returned <kind>` (`:393-394`) and
`KIND: 'output-carrier-not-object'` (`:396`); this is decision 7 of `ANALYSIS_documentation-system-r2.md:461`
enforced at exactly one line. When exactly one output is declared and it is missing from the carrier, the seam
wraps the whole carrier under that key via `wrapblockresult` (`:403-406`); then every *defined* declared key is
copied into the element's env (`:407-411`). A declared output that is absent is therefore not written at all —
no `undefined` key is created.

The failure phase re-raises whatever came back, after filling `PIPELINEID`, `STAGEPATH`, `ELEMENTID` when absent
(`:420-422`), and copies ten diagnostic fields from a nested `ERROR.DIAGNOSTIC` when present (`:376-386`). The
timeout branch is opt-in twice over: `catchtimeout` must be true on the element (`:342`) *and* the error's
`KIND` must be `'mailbox-wait-timeout'` (`:425-428`); only then is every declared output replaced by
`{ ERROR: 'timeout', TAG, KIND: 'mailbox-wait-timeout' }` (`:430-434`) instead of a rejection.

**Contract.** The wrapper's own identity is tagged for the caller: `wrapper.id` (`:437`), `wrapper.kind =
'element'` (`:438`), and `wrapper.blockmeta` copied from the compiled function when it has one (`:439`). The
descriptor is the only payload the execution actor ever sees from this layer, so a field added to it is a change
to that actor's input shape, and a field removed is a loss no later stage can recover.

**Arguments.** Three choices are visible as branches. *Values travel through the env*: outputs are written into
the `execenv` object (`:411`) rather than returned to the caller, which is why the wrapper's return value
(`:413`) is the raw result and not the projection — the env is the channel (`blockcompilers.js:1-49`,
`ANALYSIS_documentation-system-r2.md:458`). *A non-object carrier is refused, not coerced* (`:389-402`): the
alternative, wrapping a string under a single declared key, is exactly what `wrapblockresult` does when the
outputs are consistent (`:403-406`), so the refusal is reserved for the case where a projection could not be
built. *Timeouts are opt-in* (`:342`, `:425`): the default is to reject, because a caught timeout still returns
a value that every downstream block will read as a result.

---

### factory/blockcompilers.js

**Surface.** Two advertised names (`js/bootloader.js:293-295`): `buildblockproperties` and `wrapblockresult`.
The file defines eleven more that the group calls directly: `buildproperties` (`:1`), `buildpayload` (`:80`),
`buildresponse` (`:91`), `createerrorcontext` (`:102`), `unwrap` (`:118`), `makecaptureerror` (`:145`),
`submitwrapped` (`:262`), `compilehttpblock` (`:278`), `loaderexpressionsignature` (`:365`),
`compileloaderblock` (`:385`).

**Workings.** *The property bag.* `buildblockproperties(merged, inherited, io, env)` (`:9-78`) assembles the
object a behaviour receives as its third argument (`js/factory/blockcompilersblocks.js:43`,
`js/factory/blockcompilersblocks.js:590`). Four keys, in this order:

| key | line | content |
|---|---|---|
| inherited | `:16` via `buildproperties` (`:1-7`) | `cloneobject(inherited)` with every own key of `merged` copied over except `fn` and `behaviour` (`:4`) |
| `inputs` | `:27-31` | one key per declared input name, value = `compilepathaccessor(name)(env)` (`:28`) |
| `outputs` | `:32` | `io.outputs || {}` — the declaration, not a value |
| `deps` | `:34-53` | an array is resolved name by name against `window`/`globalThis` (`:36-45`) and refuses on any miss (`:46-48`); a non-array is copied as-is (`:51`) |

Before the inputs are read, `assertdefinedinputs` is called with the block id, the input list, the env, the
accessor and `merged.allowundefinedinputs === true` (`:19-25`) — the gate that refuses an undefined input lives
in `fnblock.js` and this is the only call site in this group that arms it.

`buildproperties` (`:1-7`) is the smaller, inherited-only form: same clone-and-copy, used when a compiler wants
the merged block fields without inputs, outputs or deps.

*The `[FN_CONTRACT]` gate.* Only `fn` and `writer` blocks are checked (`:55`) — three shape refusals, then the
analyser:

| line | message |
|---|---|
| `:57` | `[FN_CONTRACT] block "<id>" must declare "inputs" as an array of strings` |
| `:60` | `[FN_CONTRACT] block "<id>" must declare "outputs" as an object` |
| `:63` | `[FN_CONTRACT] block "<id>" must declare "deps" as an array of strings` |
| `:70-71` | `[FN_ANALYSIS_FAILED] block "<id>" analysis could not complete (<kind>): <violations joined by ", ">` — raised when `analysis.diagnostics.kind` is `parser-rejected` or `parser-absent` (`:69`) |
| `:73` | `[FN_PURITY_VIOLATION] block "<id>" has undeclared free identifiers: <violations joined by ", ">` — every other invalid analysis |

The analyser is `analyzefnblock(merged, properties.deps || {}, env, blockcompilertools.parsesource)` (`:65`), and
the parser it uses is the group's single tool slot, so `options.tools` at compile time
(`js/factory/blockcompiler.js:123`) changes this gate's verdict without changing this file.

*The projection.* `wrapblockresult(response, sig)` (`:130-139`) has three outcomes and no fourth:

| declared outputs | line | result |
|---|---|---|
| none | `:132` | `{}` — the response is discarded |
| one | `:133-136` | `{ <thatKey>: response }` |
| two or more | `:138` | `response`, unchanged — the response is assumed to already be a keyed object |

*The error context.* `createerrorcontext(id, stagetype)` (`:102-116`) returns an error continuation: it stamps
`BLOCKID` and `STAGETYPE` (`:105-106`), and when the error carries `contractfail.element === 'CONTRACT_FAIL'`
it adds `KIND: 'contract-fail'`, `CONTEXT` (the first failing assertion's `desc`), `CONTRACT_FAIL` with the same
string, `values` and `table` (`:107-113`), then always rethrows (`:114`). It is the bridge between an assertion
block's structured refusal (`js/factory/blockcompilersblocks.js:619`) and the element seam's diagnostics
(`js/factory/pipelinecompilers.js:376-386`).

**Contract.** The bag's key set is a contract in both directions: `fn`, `writer`, `theory` and
`assertion` behaviours all read `properties.inputs` and `properties.deps`
(`js/factory/blockcompilersblocks.js:41-43`, `:133-135`, `:446-447`, `:590`), and `fn` blocks receive the whole
object as their third argument. The inherited half of the bag is whatever `constants.inheritedkeys` names —
`authsessionaccesstoken`, `currenttheme`, `themetokens`, `cssprefix`, `agents`
(`js/factory/blockcompiler.js:30`) — cloned per element, so a behaviour that mutates `properties.agents` mutates
its own copy only.

The bag is built at *element execution* time, not at compile time: every caller passes an `env` and the calls sit
inside an `innerfn` (`js/factory/blockcompilersblocks.js:40`, `:132`, `:445`, `:590`). The `[buildblockproperties]
Missing dependencies for block "<id>": <names joined by ", ">` refusal (`:47`) therefore fires when the element
runs, long after `compileblock` returned.

**Arguments.** *Why `deps` resolve from the global root* (`:36-37`): a dependency is a host-exposed function, not
a pipeline value, so it is looked up once on `window`/`globalThis` and captured into the bag; the alternative,
resolving through `env`, would let a block shadow a dependency with an input. *Why the analyser gate lives here
and not in every compiler* (`:55-74`): the gate needs the same three things every time — the merged block, the
resolved deps and the parser tool — and both `fn` and `writer` produce them identically. The cost is that a new
block type carrying a `behaviour` function gets no purity check at all unless it is added to the condition at
`:55`; six of the fourteen registered types are not covered.

---

### factory/blockcompilersblocks.js

**Surface.** Two advertised names (`js/bootloader.js:298-300`): `buildtheoriesdebug_full` and
`createblockcompilers`. `createblockcompilers(blocktypes, inheritedkeys, options)` (`:14`) returns a plain object
keyed by the block-type strings; it registers nothing itself. The object is merged into the effective table by
`js/factory/blockcompiler.js:106-107`, which is why this file can be a table and the extension files can be calls.

**Workings.** Fourteen block types, one compiler each, in the order the file assigns them:

Seven of the fourteen call the adapter; the other seven do not. `wrapblockresult` (`js/factory/blockcompilers.js:130-139`) is a
single-output adapter: no declared outputs yields `{}`; exactly one yields `{that key: response}`; two or more are
returned unchanged. It is not the projection — `mapoutputs` at the element seam is (`js/factory/pipelinecompilers.js:403-410`) —
and the difference decides what an author may return. For `fn` there is no adapter anywhere in its compile path: a
bare return value reaches the element seam as a non-object carrier and is refused there
(`js/factory/pipelinecompilers.js:390-402`).

| type (`blocktypes.*`) | compiler | line | what it returns | projection |
|---|---|---|---|---|
| `fn` | `compilefnblock(merged, id, sig, inheritedproperties, options, runtime)` | `:17-28` | delegates, passing a `runtime` of six group names (`:18-26`) | does not — returns the behaviour's value (`js/factory/fnblock.js:618`) |
| `api` | `compilehttpblock(..., false, options)` | `:30` | `wrapcompiledfn(innerfn, 'api', id)` (`:362`) | calls it (`js/factory/blockcompilers.js:358`) |
| `fetch` | `compilehttpblock(..., true, options)` | `:31` | `wrapcompiledfn(innerfn, 'fetch', id)` (`:362`) | calls it (`js/factory/blockcompilers.js:358`) |
| `writer` | inline | `:33-124` | DOM write whose proof text the actor wraps into a hidden span | does not — writes the declared key itself (`:114`) |
| `io` | inline | `:193-208` | the behaviour's promise, projected | calls it (`:205`) |
| `domquery` | inline | `:210-378` | a `RENDERACTOR` message round trip | calls it (`:371-374`) |
| `crypto` | inline | `:380-393` | `RENDERACTOR` `CRYPTO` | calls it (`:390`) |
| `wait` | inline | `:395-403` | `{}` after a delay | calls it (`:400`) |
| `executionquery` | inline | `:405-428` | an `EXECUTIONACTOR` query | calls it (`:425`) |
| `loader` | `compileloaderblock(merged, id, sig)` | `:430-433` | a polling overlay | does not — returns `{}` (`js/factory/blockcompilers.js:471`) |
| `captureerror` | `wrapcompiledfn(merged.behaviour, 'captureerror', id)` | `:435-437` | the raw behaviour, no `innerfn` | does not — the author's function is the element (`:436`) |
| `theory` | inline | `:439-584` | one of four theory commands | does not — `out` (`:460`, `:480`, `:492`, `:576`) |
| `assertion` | inline | `:586-625` | `{ assert_ok, assert_table }` | does not — bypasses the adapter (`:622`) |

The key set is exactly `createblockcompilerconstants().blocktypes` (`js/factory/blockcompiler.js:20-29`), fourteen
strings, so every built-in type has a compiler and no compiler has a type.

*The two round trips.* `io` and `domquery` are the pair the author is most likely to confuse, and they are not
alike. `io` sends nothing: it resolves its inputs (`:201`), calls the behaviour inside `callwithstack`
(`:202-204`) with `errk: createerrorcontext(id, 'io')` (`:204`) and projects the result (`:205`). `domquery` is
the message path: the command string is mapped to a `RENDERACTORNAMES()` type through a 41-arm switch
(`:261-303`, `default` → `[DOMQUERY] unknown COMMAND: <cmd>` at `:302`), the property object is resolved field by
field (ten optional path-resolved fields, `:217-256`), a fixed outbound envelope is built (`:305-324`) with two
per-command additions (`:325-335`), and the trip is
`sendandawait('RENDERACTOR', msgtype, outbound, mailboxresolve('mailboxwaittimeout'), RNAMES.DOMRESULT)`
(`:337`). The reply is checked before projection: the render-actor env-slice signature is refused at `:339-354`
with `[RESPONSE-SHAPE-VIOLATION] DOMQUERY <cmd> received the RENDERACTOR env slice for id "<id>" — the response
chain has been corrupted` (`:344-346`), an `ERROR` field is refused at `:355-360`, and only then is the payload
projected (`:371-374`), with `palettegenerate` unwrapping `r.PALETTE` first (`:371-373`).

*Messages raised in this file.* Grouped, with the raising line:

| line | literal |
|---|---|
| `:39` | `[WRITER] Block "<id>" failed validation` |
| `:45` | `[WRITER] Block "<id>" returned invalid result` |
| `:48` | `[WRITER] missing targetlabel/approot` |
| `:89-90` | `[WRITER] HTML action failed for "<target>": <ERROR>` |
| `:101-102` | `[WRITER-WRITE-PROOF-FAILED] writer "<id>" reported success but the proof text was not found in #<target>` |
| `:198` | `io block "<id>" must declare a behaviour` |
| `:214` | `[DOMQUERY] requires COMMAND` |
| `:302` | `[DOMQUERY] unknown COMMAND: <cmd>` |
| `:344-346` | `[RESPONSE-SHAPE-VIOLATION] DOMQUERY <cmd> received the RENDERACTOR env slice for id "<id>" — the response chain has been corrupted` |
| `:356-357` | `[DOMQUERY] <cmd> failed for id "<id>": <ERROR>` |
| `:383` | `[crypto] requires outputs` |
| `:385` | `[crypto] bytes must be a positive number` |
| `:398` | `[wait] invalid ms` |
| `:422` | `[executionquery] unknown command: <cmd>` |
| `:453` | `[theory] invalid-inittheory-shape` |
| `:467` | `[theory] invalid-accumulator-shape` |
| `:497`, `:502`, `:508`, `:525`, `:532`, `:538` | `[theory] invalid-runtheories-shape` — six distinct `REASON` values: `too-few-inputs` (`:498`), `leafinput-not-in-inputs` (`:503`), `statekey-equals-leafinput` (`:509`), `missing-required-output` (`:526`), `unexpected-output-keys` (`:533`), `theoriesdebug-output-requires-debug-true` (`:539`) |
| `:516` | `[theory] unknown-mode` |
| `:579` | `[theory] invalid-command: <cmd>` |
| `:593` | `[ASSERTION] block "<id>" must declare assertions from makecontract(...)` |
| `:618` | `[CONTRACT_FAIL:<desc>]` |

*`buildtheoriesdebug_full`.* `buildtheoriesdebug_full(theories_block, original_input, deps, mode, fixpoint_result)`
(`:1-12`) is a thin decorator over `buildtheoriesdebug` (`js/factory/blockcompilerstheory.js:1`): it first
unwraps a `mode === 'name'` leaf array when the input is an array of arrays (`:3-5`), then copies the snapshot and
adds `mode` (`:8`), `iterations` (`:9`) and `iteration_trace` (`:10`) from the fixpoint result. It returns the
snapshot unchanged when the inner call is not an object (`:7`). It is called once (`:554`).

**Contract.** The compiler signature is fixed at four arguments everywhere in the table —
`(merged, id, sig, inheritedproperties)` — even where the fourth is unused (`:30-31`, `:193`, `:210`, `:380`,
`:395`, `:405`, `:435`), because `compileblock` calls positionally
(`js/factory/blockcompiler.js:148`). The three exceptions are documented in the signatures: `fn` and `writer`
add a fifth (`:17`, `:33` via closure `options`), `captureerror` ignores `sig` entirely and wraps the author's
function directly (`:436`), which is the only type whose compiler performs no property resolution at all.

**Arguments.** *Why the theory block is one type with four commands* (`:439-584`) rather than four types: the
three accumulation commands must share one accumulator value in the env and the shape rules are stated per
command, so a single compiler can refuse a wrong shape once (`:451-541`) instead of four registrations each
carrying a fragment of the same invariant. The cost is a 145-line compiler and a `switch` by string. *Why the
writer proves its own write* (`:50-52`, `:99-110`): the sentinel is inserted into the markup and then searched
for in the target after `sendandawait` resolves; the alternative — trusting `response.ERROR === undefined` —
cannot distinguish "rendered into the wrong node" from success. *Why `captureerror` re-enters the seam*
(`:262-272`): it needs a fresh element id and a fresh descriptor for every attempt, so it compiles and wraps
rather than capturing the compiled function.

---

### factory/blockcompilerstheory.js

**Surface.** Five advertised names (`js/bootloader.js:303-306`): `buildtheoriesdebug`, `removenodefromast`,
`countnodes`, `runregionfixpoint`, `runnamefixpoint`.

**Workings.** *`buildtheoriesdebug(block, leafast)`* (`:1-126`) is a read-only report over a theory block
value. It refuses a non-block with a *returned* object, not a throw:
`{ schema: 'theoriesdebug.v1', error: 'invalid-theory-block', received_type: <typeof block> }` (`:2-8`). Each
witness is evaluated once (`:28-47`), a witness whose `theoryfunction.fn` is not callable is recorded as
`threw: true, error_message: 'witness fn not callable'` (`:35-39`), a throwing witness is recorded rather than
propagated (`:42-45`), and each theory's score is the sum of fired weights (`:52-54`). The winner is the first
maximum: `if (te.score > tentries[winner_idx].score)` keeps the earlier theory on a tie (`:73-76`). Only the
winner's extractor is run (`:84-99`), and a non-array extraction still marks the winner (`:88`). The returned
snapshot has six top-level keys: `schema`, `leafinput_count`, `leafinput_summary`, `theories`, `winner`,
`winner_names_verbatim`, `totals` (`:117-125`).

*`removenodefromast(ast, node)`* (`:140-172`) removes by **identity**, `n === node` (`:147`), not by equality of
shape: a structurally identical copy is kept. Ancestors are rebuilt only along the changed path (`:161-165`), and
an unchanged child array returns the original node (`:163-164`), so the function is share-preserving.

*`countnodes(ast)`* (`:177-189`) counts every entry of the list, descending into `children` when the entry has a
string `tag` and an array `children` (`:183-185`). Siblings iterate via `step` (`:179-187`); children recurse
(`:184`). This is the only measure the file uses for its loops.

*`runregionfixpoint(theories, initial_ast, deps)`* (`:197-235`) is the region pass. It returns
`{ regions: [], iterations: 0, iteration_trace: [] }` for a non-array input (`:198-200`), and its bound is
**computed, not a constant**: `max_iterations = countnodes(initial_ast) + 1` (`:201`), which is exactly the
number of removals that can occur, plus one for the terminal pass. One iteration (`:206-232`):

1. `runtheories(theories, current)` (`:208`);
2. stop when the pass scored nothing — `!rr || rr.score === 0` (`:209-213`), or projected no names (`:214-218`),
   or projected a region that is neither a tagged nor a text node (`:220-225`) — each writes a terminal trace row
   and returns;
3. otherwise push the region (`:226`), trace it (`:227`), remove it from the working tree (`:228`), stop when the
   tree is empty (`:229`), else recurse (`:231`).

The accumulator is therefore a list of *regions in the order they were peeled*, and the pass is a peel loop: one
region per iteration, one removal per iteration, bounded by the node count.

*`runnamefixpoint(theories, leaf_value, deps)`* (`:242-316`) is the name pass, and it differs in three ways.
First it normalises its input into a list of regions (`:244-248`): an empty array is no regions, an array whose
first element is an array is already a list of regions, anything else is one region. Then each region runs its own
peel loop with its own `countnodes(region) + 1` bound (`:254`), and iterations are summed across regions (`:307`).
Second, it reads a handshake channel the theory functions share: `THEORYCONSUMECHANNEL.active` is set before the
pass and cleared after (`:259-266`), and the names are only accepted when the channel reports what was consumed
(`:283-291`) — a theory that names something but consumes nothing ends that region (`:287-291`). Third, names are
de-duplicated across the whole run through `all_seen` (`:292-297`), so the returned `names` is an ordered set.
Removal is over the consumed nodes, not the nominated ones (`:299-301`), and the region ends when it is empty
(`:302`).

**Contract.** Both passes return the same triple shape — `{ regions | names, iterations, iteration_trace }`
(`:234`, `:315`) — and that triple is consumed in exactly one place: the `runtheories` command of the theory block
compiler, which reads `.regions`/`.regions.length` or `.names`/`.names.length` and passes the whole object to
`buildtheoriesdebug_full` (`js/factory/blockcompilersblocks.js:547-554`). The trace rows are the only observability
this layer has, and their key sets differ between the two passes (`region_count` vs `names_count`/`consumed_count`,
`:210` vs `:268`), so a consumer may not treat them uniformly.

**Arguments.** *Why the bound is the node count* (`:201`, `:254`): every productive iteration removes at least one
node and the removal is by identity (`:147`, `:228`), so `countnodes + 1` is a true upper bound with no constant to
tune; the alternative — a fixed maximum — would either truncate a large tree or loop on a pass that never removes.
The cost is that a pass which nominates a region already removed spends the whole budget on no-ops. *Why a
zero-score pass ends the loop* (`:209-213`): a theory set that fires nothing cannot nominate a region, so further
iterations would be identical. *Why the winner is the first maximum* (`:73-76`) rather than the last: the tie-break
is declaration order, which makes a report reproducible from the block value alone.

---

### factory/pipelineorchestration.js

**Surface.** Twelve advertised names (`js/bootloader.js:309-315`): `run`, `compile`, `sendandawait`,
`wrapcompiledfn`, `orchestratepipeline`, `loadpipelineresources`, `resolvenextelement`, `orchestratestage`,
`processelement`, `processpipelineelement`, `registereventstage`, `processnestedstage`. The file also defines the
message primitive `exchange` (`:1`), the four stage runners `runstage` (`:360`), `runloop` (`:397`),
`runrecovery` (`:259`), `orchestratestage` (`:418`), and the loader chain `loadscripts` (`:78`),
`loadscriptssequentially` (`:487`), `waitforwitness` (`:471`), `normalizeentries` (`:503`).

**Workings.** *The two entry points.* `run(p, options)` (`:539-552`) loads resources (`:543`), optionally emits a
roster (`:544`), takes `p.env || options.baseenv || {}` as the working env (`:545`), calls
`orchestratepipeline(p, 0, cenv, options, true)` with `runblocks` true (`:546`), writes the final env back onto the
pipeline value (`:547`) and returns it (`:549`). `compile(p, options)` (`:554-561`) loads the same resources and
**returns `p` unchanged** (`:559`) — no element is compiled, no constant is built, so "compile" in this file means
"make the declared libs and programs available", nothing more. `run` has exactly one call site in the tree: its own
nested-pipeline path at `:180`. Neither `run` nor `compile` is called from outside this file.

`loadpipelineresources` (`:535-537`) is a rename of `loadpipelinedependencies` (`:127-138`), which loads
`libs` against `pipelinesbase` and then `programs` against `frontendbase` (`:130-137`), sequentially, each with a
witness wait (`:72-75`, `:471-485`).

*`orchestratepipeline`.* `(p, stageindex, env, options, runblocks)` (`:522-533`) walks `p.elements` by index,
skips any element that is not a `STAGE` (`:525-527`), builds `stagepath = ['elements', stageindex]` (`:528`) and
calls `runstage` (`:529`), then recurses (`:530-532`). The recursion is sequential — a stage never starts before
the previous resolves.

*The four stage classes and the dispatch.* `runstage` (`:360-395`) reads `kind = stage.control.command` (`:362`)
and selects exactly one runner. There is no class, no prototype and no registry: the "classes" are four shapes of
`stage.control` and four branches.

| stage class | selected by | dispatch line | runner | returns |
|---|---|---|---|---|
| orchestration (the default) | anything not EVENT/LOOP/RECOVERY, and `stage.async !== true` | `:394` | `orchestratestage` (`:418`) | `Promise<env>` |
| orchestration, async | `stage.async === true` | `:377-392` | `orchestratestage` inside `callwithstack`, result discarded (`:386-387`) | `undefined` from the closure; failures only logged (`:384-386`) |
| event | `control.command === 'EVENT'` | `:364-367` | `registereventstage` (`:192`) | `env`, unchanged |
| loop | `control.command === 'LOOP'` | `:369-371` | `runloop` (`:397`) | `Promise<env>` |
| recovery | `control.command === 'RECOVERY'` | `:373-375` | `runrecovery` (`:259`) | `Promise<env>` |

The async branch is the one asymmetry worth naming: at `:377-392` the stage runs detached, `attachcontinuation:
false` (`:390`), and any rejection is swallowed into `logwarn(blockcompilerstate, '[BLOCKCOMPILER]', 'async
nested stage failed:', err)` (`:385`). A failing async stage therefore never fails the pipeline.

*`orchestratestage`.* `(stage, pipelinename, env, stagepath, options, runblocks)` (`:418-465`) builds constants
per stage from `options` (`:419`), sets `execute = runblocks === true` (`:420`), and walks the stage's elements
with `runnext` (`:425-462`): skip past the end (`:426-428`), skip an element that is not there (`:431-434`), skip
a `BLOCK` when `execute` is false (`:436-439`), otherwise choose element kind (`:441-450`), call the compiled
function with the env (`:452-454`), advance (`:455-456`). A failure cancels the stage token (`:458`), logs
`'Element failed:'` with the element id (`:459`) and rethrows (`:460`). An unknown element kind throws
`[orchestratestage] unexpected element type: <element>` (`:449`).

*`processelement` vs `processpipelineelement`.* These are the two ways an element becomes a function, and the
difference is what kind of value the author declared.

| | `processelement` (`:117-125`) | `processpipelineelement` (`:140-190`) |
|---|---|---|
| input | a `BLOCK` value | a `PIPELINE` value |
| compiles a behaviour | yes — `compileblock(el, inherited, constants, options)` (`:118`) | no — the child pipeline is built at run time |
| tags the function | `tagfn` with `blockmeta { id, type, replace, sync }`, `originalfn`, `kind: 'element'` (`:119-123`) | `wrapcompiledfn(innerfn, 'pipeline', elementid, 'pipeline')` (`:189`) |
| wrapping | `createpersistentelementwrapper(fn, el, stagepath, pipelinename, options)` (`:124`) | the `innerfn` is returned directly |
| env | reads the element's env | clones parent keys into `childstate.env` for every key the child has not set (`:160-164`) |
| output | writes declared outputs into `execenv` inside the seam (`js/factory/pipelinecompilers.js:411`) | writes `mapoutputs(wrapped, keys, el.outputs)` into the *parent* env (`:181-184`) |

`processpipelineelement` requires `el.childstate` to be a zero-argument function and refuses otherwise with
`[processpipelineelement] PIPELINE element "<id>" must declare "childstate" as a zero-argument function` (`:144`)
plus `KIND: 'childstate-thunk-required'` (`:145`); a child state that is not an object is refused with
`[processpipelineelement] PIPELINE element "<id>" childstate() returned invalid state` (`:154`). The child run is
`run(childstate, childoptions)` (`:180`) with `autorun` defaulted to true (`:175`) and `strictrefonly` inherited
from the parent options (`:176-178`); the pipeline name is `el.nameoverride || childstate.name || 'pipeline' + id`
(`:166`) and the container is `el.container` (`:170-172`).

*`sendandawait`.* `sendandawait(recipient, type, payload, timeout, responsetype)` (`:24-54`) is `exchange` plus two
refusals. `exchange` (`:1-22`) decides the transport from the response type: when `GETRESPONSETYPES()[responsetype]
=== true` it sends as `'promise'` and unwraps `RESOLVED.RESPONSE` (`:5-16`), otherwise it sends as `'mailbox'` and
waits on `WAITFORMAILBOX({ TAG, SENDER: recipient, TYPE: responsetype }, timeout)` (`:17-21`). The tag defaults to
a fresh `GENERATETAG()` (`:2`). Then:

| line | check |
|---|---|
| `:27` | `undefined` → `[RESPONSE-SHAPE-VIOLATION] undefined response for responsetype <responsetype>`, `KIND: 'response-shape-violation'` (`:28-33`) |
| `:36-40` | an object carrying all four of `GC`, `HTML`, `VIEWPORT`, `TRIGGEROBSERVERINSTALLED` → `[RESPONSE-SHAPE-VIOLATION] response for responsetype <responsetype> is the RENDERACTOR env slice (the response chain has been corrupted)` (`:41-42`), with `RECEIVED_KEYS` (`:48`) |
| `:52` | otherwise `unwrap(V)` (defined at `js/factory/blockcompilers.js:118`) |

The four-key test is a fingerprint of one specific corruption — the render actor's env slice arriving where a
reply was expected — and it is the same four keys the domquery compiler repeats at
`js/factory/blockcompilersblocks.js:339-343`.

*`registereventstage`.* `(stage, pipelinename, stagepath, env, options)` (`:193-247`) dispatches on `stage.control.trigger`: when present it must be a block value (`element: 'BLOCK'`), is compiled through `compileblock` and must yield a frozen trigger value, else the returned promise rejects with `[registereventstage] …` (`:193-211`); when absent the legacy branch still requires `sourceid` and `event`, else rejects with `[registereventstage] EVENT stage missing sourceid/event` (`:212-215`). It sends the payload to `RENDERACTOR` `REGISTEREVENTLISTENER` (`:216-232`) carrying `TRIGGER`, `CONTROL`, the unevaluated `ELEMENTS`, the whole `STAGE` and `ENV`; a reply with `error` throws `[registereventstage] Registration failed for <stageid>: <error>`; anything else resolves `RESULT`, `result` or `true`. The five trigger block types and their compilers live in `js/factory/blockcompilerstriggers.js` (manifest row `js/bootloader.js:336-343`); they extend the compiler table at boot without changing the fourteen base types listed above.

*`processnestedstage`.* `(childstage, ...)` (`:227-231`) returns a one-argument closure that calls `runstage` on
the child with the same env — the adapter that lets a `STAGE` element sit in an element list.

*`runloop` and `runrecovery`.* `runloop` (`:397-409`) copies `control.inputs` out of the env into a state object
(`:399-400`), calls `stage.control.fn(stage.control, state)` (`:402`), returns the env unchanged when the predicate
is falsy (`:403`), else re-orchestrates the stage and recurses with `loopcount + 1` (`:405-408`) — `loopcount` is
carried but never read, and there is no cap in this file. `runrecovery` (`:259-358`) runs the stage's children in
order until one fails (`:281-316`), increments `env[<failingid> + 'retrycount']` (`:352`), builds an error state
(`:353`, via `buildrecoveryerrorstate`, `:233-243`) and calls the predicate with `{ error, ...inputs }`
(`:266-279`, `:322`); `'retry'` re-enters `runrecovery` (`:330-332`), `'continue'` resolves the env (`:338`),
anything else — including a throwing predicate (`:323-324`) — rejects with the error message or `'recovery abort'`
(`:343-344`). The three CCC dispatches (`:245-257`) fire only when the failure came from a captured continuation
(`:327`, `:335`, `:340`).

**Contract.** The stage tree is walked by index with `stagepath` of the form `['elements', i, id, ...]`, and that
path reaches the seam's diagnostics verbatim (`js/factory/pipelinecompilers.js:329`, `:421`), so it is a stable
identifier in every failure a caller sees. `wrapcompiledfn(innerfn, kind, id, blockkind)` (`:86-99`) is the other
contract: everything user-authored runs inside `callwithstack` with `capturecontinuation: true` (`:92`),
`suppressshow` taken from the env (`:92`) and `errk: createerrorcontext(id, kind)` (`:93`) — a compiler that
returns a bare `innerfn` (as `processpipelineelement` does at `:189`) loses the error context, and a compiler that
calls `wrapcompiledfn` without an `innerfn` (as `captureerror` does) loses the continuation capture.

**Arguments.** *Why `compile` does not compile* (`:554-561`): the only compile that can be validated before run is
the load of declared scripts, because a block's `behaviour` is a function on the block value already — compiling
it earlier would produce a closure with no env to bind outputs into. The cost is that a pipeline can "compile"
successfully and fail on its first element. *Why async stages are detached and swallowed* (`:377-392`): an async
stage is declared to run alongside the sequence, so its failure cannot be allowed to fail the sequence; the cost is
exactly the one named above — silence. *Why the recovery predicate gets `state`, not `env`* (`:266-279`): the
predicate is the only code that must not be able to write the env, so it sees a copy of the named inputs plus
`error`.

---

### factory/pipelinediagnostics.js

**Surface.** Three advertised names (`js/bootloader.js:318-321`): `setaccent`, `showbootloader`,
`hidebootloader`. The file also defines `emitinitializationroster` (`:132-168`), which `run` calls when
`options.roster === true` (`js/factory/pipelineorchestration.js:544`). None of the three advertised functions has a
call site anywhere in this tree: the only references outside this file are the manifest row
(`js/bootloader.js:319-320`).

**Workings.** `setaccent(selector, accentref, palette, prop)` (`:1-69`) is a synchronous accent sender with five
gates: the selector must be an object with at least one of `id`/`tag`/`class` (`:2-7`), the palette must be an
object (`:8-10`), `accentref` must be a number or a string (`:14-45`), the entry must resolve (`:47-49`), and the
entry must carry a `#`-prefixed hex (`:51-54`). Resolution order differs by type — a number tries
`palette.accents[n]` then `palette.warm[n]` (`:14-19`); a string tries `accents[].name`, then
`neutrals[<name>]`, then a direct `palette[<name>]`, then `warm[].name` (`:20-42`). The CSS property defaults to
`'color'` (`:56`) and the send is one instruction, tag `GENERATETAG()` (`:63-68`).

`showbootloader()` (`:98-120`) builds an eleven-line inline markup string — a `@keyframes bootloaderpulse` block
plus a `role="status"` overlay holding three pulsing dots (`:100-114`) — and sends it to `RENDERACTOR`
`LOADINGINDICATOR` with `ACTION: 'SHOW'` and `ID: 'bootloadingindicator'` (`:115-119`). `hidebootloader()`
(`:122-128`) sends `ACTION: 'HIDE'` for the same id and no markup. Both return early when `SENDINSTRUCTION` is not
a function (`:99`, `:123`).

**Contract.** The debug surface is one-way by construction: all three functions call `SENDINSTRUCTION` with a
`null` tag and no waiter (`:63-68`, `:115-119`, `:124-127`), and all three return `undefined`. Nothing can be
awaited on them, no reply is checked, and a render actor that never answers cannot stall a boot. The overlay id
`'bootloadingindicator'` is a literal at three lines (`:117`, `:126`) and is the only thing tying show to hide.

**Arguments.** *Why fire-and-forget* (`:63-68`, `:115-119`): the boot sequence calls these before any actor is
guaranteed live, so a waiter would be a wait on a mailbox that may not exist; the cost is that a failed send is
indistinguishable from a successful one. *Why the markup is inline in the sender* (`:100-114`): the overlay must
be visible while the page is still initialising, so it cannot depend on a template or a style sheet that a later
script provides.

---

### factory/theory.js

**Surface.** Seven advertised names (`js/bootloader.js:22-23`): `maketheoryfunction`, `makewitness`, `maketheory`,
`maketheoryblock`, `addtheoryfunction`, `addtheory`, `runtheories`. This is the only one of the eight elements with
no `source:` key, so it is its own script. It also defines six predicates and one refuse-and-throw helper that are
not advertised: `isvalidtheoryfunction` (`:33-39`), `isvalidwitness` (`:41-50`), `isvalidtheory` (`:52-61`),
`isvalidtheoryblock` (`:63-68`), `failtheorycontract` (`:70-74`).

**Workings.** The layer is an executable-specification vocabulary: a *theory function* is a named predicate, a
*witness* is a weighted callback on a predicate, a *theory* is a set of witnesses plus an extractor, and a *theory
block* is a list of theories.

| maker | line | shape it returns | what it refuses |
|---|---|---|---|
| `maketheoryfunction(name, fn)` | `:76-86` | `{ name, fn }` | non-string/empty name and non-function `fn` → `invalid-theory-function` with `FIELD`/`RECEIVED_TYPE` (`:78-84`) |
| `makewitness(name, weight, theoryfunction)` | `:88-102` | `{ name, weight, theoryfunction }` | bad name (`:90-92`), non-finite or `<= 0` weight (`:93-96`), invalid function (`:97-100`) → `invalid-witness` |
| `maketheory(theoryid, witnesses, extractor)` | `:104-126` | `{ theoryid, witnesses, extractor }` | bad id (`:105-108`), non-array (`:109-112`), empty (`:113-116`), a bad member (`:117-120`), bad extractor (`:121-124`) → `invalid-theory` |
| `maketheoryblock()` | `:128-130` | `{ functions: [], theories: [] }` | nothing |
| `addtheoryfunction(block, theoryfunction)` | `:132-145` | new block, `functions` extended | non-block (`:133-136`), invalid function (`:137-140`) |
| `addtheory(block, theory)` | `:147-160` | new block, `theories` extended | non-block (`:148-151`), invalid theory (`:152-155`) |

Every refusal is one literal and one diagnostic: `failtheorycontract(kind, details)` raises
`[theory] <kind>` with `err.diagnostic = { KIND: kind, DETAILS: details }` (`:70-74`). Both adders are
copy-on-append (`:141-144`, `:156-159`), so a block value is never mutated.

*`runtheories(block, leafast)`* (`:162-197`) is the only execution in the file: witnesses and the winning extractor
are called with the leaf alone — theory functions are bound by value, never resolved from a `deps` map — and it refuses a non-block
(`invalid-block`, `:163-166`) and an empty theory list (`no-theories`, `:167-169`), scores every theory by summing
the weights of the witnesses that fire (`:171-179`), picks the first maximum (`:181-190`, strict `>`), runs the
winner's extractor on the leaf (`:191`) and returns `{ theoryname, score, names }` (`:192-196`). The extractor's
return type is not checked — a non-array propagates as `names`, which the two fixpoint passes then reject one level
up (`js/factory/blockcompilerstheory.js:214`, `:272`).

`functions` is required by the block validator (`:66`), written by `addtheoryfunction` (`:142`), carried by
`addtheory` (`:157`) — and read by nothing. Scoring reads `theories` only (`:187-189`), so the function list on a
block is a registry that no consumer in this tree consults.

**Contract.** Theory functions reach the block **as values**: `addtheoryfunction` reads
`command.properties.fn`, `addtheory` reads `command.properties.witnesses[].fn` and
`command.properties.extractorfn`. There is no name-to-`deps` resolution in the theory block compiler, and the
theory block declares no `deps` of its own — a missing or non-function value refuses through the makers
(`invalid-theory-function` / `invalid-witness` / `invalid-theory`), never as an unresolved global. At execution
`runtheories` calls each witness and the winning extractor with the leaf AST alone.

The vocabulary is consumed in exactly three places: the four `theory` block commands build values
with these makers (`js/factory/blockcompilersblocks.js:459`, `:476-488`), the debug report reads the shapes
directly (`js/factory/blockcompilerstheory.js:35-41`, `:84-86`), and the two fixpoint passes call `runtheories`
(`js/factory/blockcompilerstheory.js:208`, `:263`). Nothing else in the tree names these symbols.

**Arguments — whether any pipeline runs the theory layer.** No pipeline in this tree does. The call census, read
rather than estimated:

- `runtheories` is called at exactly two sites, both in the region/name passes:
  `js/factory/blockcompilerstheory.js:208` and `:263`.
- Those passes are called at exactly two sites, both inside the `runtheories` command of the theory block
  compiler: `js/factory/blockcompilersblocks.js:547` and `:550`.
- That command is reachable only through a block of type `theory` (`js/factory/blockcompilersblocks.js:439`,
  key `blocktypes.theory` at `js/factory/blockcompiler.js:27`), and no such block exists anywhere in the tree: no
  `type: 'theory'` block value, no call to `makeblock`, `makestage`, `appendblock`, `appendstage` or `pipeline(`
  outside the definitions themselves, and no pipeline definition file at all — the repository is the framework
  (`js/`) and its documents (`docs/`).
- `run` has one call site, its own nested-pipeline path (`js/factory/pipelineorchestration.js:180`); neither `run`
  nor `compile` is called from outside this file.

So the layer is *declared and dispatchable but unexercised here*: `theory.js` is advertised as a global library
(`js/bootloader.js:21-24`), one block type compiles against it, and no pipeline in this repository composes that
block type. The two choices the file records are visible as branches: *a weight must be positive and finite*
(`:93`), so a zero-weight witness is refused at construction rather than silently contributing nothing; and
*`runtheories` refuses an empty theory list* (`:167-169`) rather than returning a null winner, so a caller cannot
mistake "no theory" for "a theory that scored nothing".

### Trigger block types (P1–P9)

Six trigger types plus the container, animation, layout, ascii, legibility, optimizer and `writerapply` types are registered by extension (`blockinterface`, `js/parser.js:1587`) rather than by the base table: `triggerelement` (`sourceid` non-empty string, `event` in `click|input|change|hover|mouseexit`), `triggerwindow` (`event` in `resize|orientationchange|popstate|hashchange`), `triggerlocation` (no attrs), `triggerviewport` (`minwidthdelta` default 8, `minheightdelta` default 0, both finite >= 0) and `triggertime` (`delay` finite > 0, `repeat` default false). Each has a 4-argument compiler in `js/factory/blockcompilerstriggers.js` returning a frozen trigger value; `registerblockcompilerextension` is called ten times (five `blocktypes`, five `compilers`) in that file, which provides eleven globals and whose manifest row is `js/bootloader.js:336-343`. `control.trigger` is a block value; legacy `{sourceid, event}` control remains accepted. Variant `validateeventstage` accepts block-trigger controls with known type and `validateblocktype` admits the five type names (`js/typesystem.js:325,380-402`).
