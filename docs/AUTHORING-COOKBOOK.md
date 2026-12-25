# AUTHORING COOKBOOK

Every example below is built only from symbols that exist in this tree — `pipeline`, `makestage`, `makeblock`, `makepipelineelement`, `makecontract`, `makecaptureerror`, `appendblock`, `appendstage`, `appendpipelineelement`, `run` — and every claim names the file and symbol in `./js/` that makes it true. Paths are relative to the repository root.

There are no classes and no modules. A pipeline is a plain object (`js/factory/pipelinecompilers.js`, `pipeline`), a stage is a plain object (`makestage`), a block is a plain object (`makeblock`).

> **Consumer vs FRAMEWORK Boundary (Read First):**
> Application authors (**consumers**) interact with FRAMEWORK **exclusively** through the declarative block-compiler constructs (`pipeline`, `makestage`, `makeblock`, `makepipelineelement`, `makecontract`, `makecaptureerror`, `makelib`, `makeprogram`, `append*`, `run`, `compile` — `js/parser.js:3611`, `:3429`, `:3571`, `:3604`, `:49`, `:5673`, `:3421`, `:3425`, `:3670`/`:3728`/`:3738`, `:5506`, `:5521`) plus the host boot entrypoints (`bootapplication` = `boot`, `js/bootloader.js:1554`/`:1602`; `bootpipeline` `:1285`; `bootloadermailboxconfig` `js/parser.js:45`; `STARTWORLDMAPACTOR` `js/actors/runtimeactors.js:155`).
> Consumers **never** call or access FRAMEWORK internals (actors, mailbox tags, `SENDINSTRUCTION`, `EVALSTACK`, registries, or raw DOM primitives). Everything marked **`[FRAMEWORK internal]`** below explains what the runtime does under the hood so you understand why contracts and error messages behave as they do — not APIs for your application to call.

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
## 0 FROM AN EMPTY PAGE — THE BOOT HANDSHAKE

Booting splits cleanly between what **you (the consumer)** provide on the host side and what **FRAMEWORK** executes internally:

```html
<!-- [Consumer — Host Page] — this is docs/example/index.html verbatim -->
<div id="bootloader">loading the framework</div>
<div id="approot"></div>
<script src="<framework-base>/js/bootloader.js"></script>
<script>
  bootapplication({
    rootpipelinefile: 'pipelines/hello.js',
    rootpipelineinitname: 'helloprogram',
    rootpipelineprobename: 'helloprobe',
    frontmodules: [
      { src: 'pipelines/hellostyle.js', testname: 'hellostyle' }
    ],
    label: 'example app'
  }, function (result) { if (!result || result.ok !== true) { console.error('[boot] ' + String((result && result.error) || 'unknown')); } });
</script>
```

The descriptor may sit inline as above or in a script of the application's choosing; the framework only requires
that it runs after `bootloader.js` has defined `bootapplication` (`js/bootloader.js:1812`). Names, file layout and
how many front modules an application splits into belong to the application.

### What the consumer provides and invokes

- **Host Page (`index.html`, `[Consumer]`):**
  - Provides the element that becomes the page's root board (`#approot` by convention) — see
    `docs/COMPOSITION.md` §2 for `domquery boardof`.
  - Loads `<framework-base>/js/bootloader.js` and calls `bootapplication(config, ondone)` (`js/bootloader.js:1554`,
    aliased `:1602`). Nothing else is required of the page: no separate bootstrap file, no
    `window.pipelinesbase` assignment (that global only re-points the framework base, `:1276-1280`).
- **Inline Boot (`bootapplication`, `[Consumer]`):**
  - Passes root file, init/probe names, frontmodules roster, label and optional lowercase `apiconfig`; `bootapplication` internally runs `bootpipeline`, mailbox layering, front-module witnesses, root program load and invocation with `{autorun, baseenv, frontendbase, strictrefonly, roster}`; the second argument `ondone(result)` receives `{ok, phase, failures, loaded, manifestdrift, appresult, error}`.
- **Application Program (`[Consumer]`):**
  - Evaluated after boot. Uses only block-compiler builders (`pipeline`, `makestage`, `makeblock`, `appendblock`, `appendstage`, etc.) to construct a pipeline value, then invokes `run(p, options)` and reads the resolved `env` or observes DOM/network effects.
  - No `appendblock` or `appendstage` call executes anything: both return pure copies (`js/factory/pipelinecompilers.js`).

### What FRAMEWORK handles internally

- **Bootloader (`js/bootloader.js`, `[FRAMEWORK internal]`):**
  - Initializes `var pipelinesbase = "js/"` (`:603`) and loads every row of `pipelinesmanifest` (`:1-472`) sequentially as `<script src="<pipelinesbase><src>">` (`:607-617`).
  - Applies `options.mailboxconfig` once on the first script `onload` via `bootloadermailboxconfig` (`:605,610-613`).
  - Runs the four boot gates (`checkexistence`, `checkregistration`, `checkstateregistration`, `checkrequirements`) plus `checkmanifesttypes`, passing `{ok, failures, loaded, manifestdrift}` to your callback (`runpipelineboot`, `:560-601`).
- **Actor & Orchestration Runtime (`[FRAMEWORK internal]`):**
  - `STARTWORLDMAPACTOR` restores persisted `WORLDMAPACTOR` state.
  - `run(p, options)` loads any declared `libs`/`programs` on `p` (`loadpipelinedependencies`, `waitforwitness`), walks stages sequentially (`orchestratepipeline`), compiles blocks via `compileblock` (`js/factory/blockcompiler.js`), dispatches execution through `EXECUTIONACTOR` / `RENDERACTOR` / `APIACTOR` / `HYPERVISORACTOR`, stores final `env` on `p.env`, and resolves `run(p)` with that `env` (`js/factory/pipelineorchestration.js`).

---

## 1 THE SMALLEST PIPELINE

**Consumer code:**

```js
var greet = makeblock('greet', 'fn', function (inputs) {
  return { greeting: 'hello ' + inputs.who };
}, { inputs: ['who'], outputs: { greeting: 'string' } });

var stage = appendblock(makestage('main', {}), greet);

var p = appendstage(
  pipeline('frontend', 'hello', { baseenv: { who: 'Ada' } }),
  null, stage);

run(p).then(function (env) { console.log(env.greeting); });   // "hello Ada"
```

- **Consumer builders:**
  - `pipeline(type, name, options)` creates a pipeline value with `env` initialized to `options.baseenv || {}` (`js/factory/pipelinecompilers.js`).
  - `makestage(id, control)` creates `{ element: 'STAGE', id, control, elements: [], token }`.
  - `makeblock(id, type, behaviour, attrs)` copies `attrs`, stamps `element: 'BLOCK'`, `id`, `type`, `token`, and sets `behaviour` only when non-null/defined.
  - `appendblock` and `appendstage` are pure — always capture the returned copy. Three-argument `appendstage(p, null, stage)` attaches at the pipeline root (a non-root `parentref` attaches inside the stage matching `parentref.token`).
  - `run(p, options)` executes the pipeline and resolves with the final `env` (also storing it on `p.env`).
- **Authoring discipline:** Write all consumer programs and `fn`/`writer` bodies in **ES5** (`var`, `function`) with **no comments inside `fn`/`writer` behaviour functions** (see §2 and `docs/DESIGN-PHILOSOPHY.md` §3).

---

## 2 AN fn BLOCK

**Consumer contract:** A pure `fn` block receives `(inputs, deps, properties)` and must return a plain object holding its declared outputs.

```js
var compose = makeblock('composeLabel', 'fn', function (inputs) {
  var label = inputs.first + ' ' + inputs.last;
  return { label: label, length: label.length };
}, { inputs: ['first', 'last'], outputs: { label: 'string', length: 'number' } });
```

**What you must obey (Consumer):**
- **Return a plain object, not a scalar or array.** `[FRAMEWORK internal]` `callwithstack` (`js/evalstack.js`) enforces a `resultrule` on `'fn:'` calls requiring `v != null && typeof v === 'object' && !Array.isArray(v)`, throwing `[CCC:TYPEVIOLATION] return value failed type check` before the element seam runs.
- **Declare `inputs` as an array, `outputs` as a plain object, and `deps` (if used) as an array** (`[FN_CONTRACT]` in `js/factory/blockcompilers.js`, `buildblockproperties`).
- **No free identifiers, `this`, or DOM/style access.** `[FRAMEWORK internal]` `analyzefnblock` (`js/parser.js:2031`) parses `fn.toString()` via `parsesource` (`js/parser.js:1517`) and rejects any free variable not in `deps`, `inputs`, the builtin list (`:2112`) or `frameworkblockids()` (`:2115-2117`). Because `createblockanalyzers` (`:2148`) scans the raw source text for `document.` and `containsstyleaccess` (`:1740`), never write `document.` or `.style` even inside a comment in an `fn` or `writer` body. Source text is capped at `fnmaxsourcechars` (50000, `js/parser.js:47`, checked at `:2055`). A helper a block needs travels as a declared input — some block produced it — or is written inline in the block's own body; never as a closure over authoring-time variables and never as a call to a function defined outside the block. The same discipline covers trigger `condition` functions, which the gate does not check: write them as literal function expressions whose keys and paths are literals in the body.
- **Inputs must be defined before the block runs,** else `[BLOCK_INPUT_UNDEFINED]` is thrown unless you set `allowundefinedinputs: true` (`assertdefinedinputs`, `js/factory/fnblock.js`).
- **`strictinputs: true` checks `properties.inputs.<key>`, not `inputs.<key>`.** `[FRAMEWORK internal]` `analyzeinputusage` (`js/parser.js:2023`, message at `:2129`) scans for `properties.inputs.<name>` reads; enabling `strictinputs: true` while reading the first parameter `inputs.first` triggers `[FN_INPUT_UNUSED]`.
- **Type vocabulary** (enforced at Seam B): `'string'`, `'number'`, `'boolean'`, `'object'` (non-null, non-array), `'array'`, `'any'`, and any of these with a trailing `?`.
- **Framework block registry:** `registerframeworkblock`/`frameworkblockfn`/`frameworkblockids` (`js/core.js`) are
  the gate by which a framework function becomes a name a block body may use; their validation refuses anything not
  pure, not typed, or carrying deps. Since the `tx`/canonical removal the registry is **empty** — no primitive is
  blessed, and a body reaches no framework helper except through a block output. `escapehtml` stays
  framework-internal and must not be re-registered (`docs/DECISIONS.md` §21–§22).

**How FRAMEWORK projects your return value (`[FRAMEWORK internal]`):**
- **Seam A (block inside a stage, `createpersistentelementwrapper`, `js/parser.js:3801`):** keeps only declared keys that are present on the returned object (`carriershape[k] !== undefined`), wraps a single declared output if absent on an object carrier (`wrapblockresult`), and calls `mapoutputs(carriershape, demandkeys)` *without* `outputtypes` — so undeclared keys are dropped and type specs are not checked at Seam A.
- **Seam B (nested `PIPELINE` element, `processpipelineelement`, `js/parser.js:5016`):** calls `mapoutputs(wrapped, Object.keys(el.outputs || {}), el.outputs)` with the type map, checking every non-optional key for presence and type.

---

## 3 AN fn BLOCK WITH AN OPTIONAL OUTPUT

Put `?` on the **type spec string** (e.g., `pane: 'object?'`), not on the key name:

```js
var maybePane = makeblock('maybePane', 'fn', function (inputs) {
  var out = { note: 'checked ' + inputs.target };
  if (inputs.wantpane === true) {
    out.pane = { id: inputs.target };
  }
  return out;
}, {
  inputs: ['target', 'wantpane'],
  outputs: { note: 'string', pane: 'object?' }
});
```

- `[FRAMEWORK internal]` `MATCHESTYPES(VALUE, SPEC)` (`js/factory/fnblock.js`) reads `SPEC.charAt(SPEC.length - 1) === '?'`, strips `?`, and accepts `undefined` or `null` only when `?` is present.
- `[FRAMEWORK internal]` `mapoutputs` skips an absent key only when `DECLARED !== null && MATCHESTYPES(undefined, DECLARED) === true` (i.e., at Seam B with a `?` type spec); otherwise an absent required key throws `missing required output "<key>" from block result`, and a wrong type throws `[RESPONSE-SHAPE-VIOLATION]`.
- When an optional key is omitted, it is not bound into `env`, so downstream consumers reading it must set `allowundefinedinputs: true` or produce a default upstream.
- **Single-output caveat at Seam A:** if a block declares *only one* output key (`outputs: { pane: 'object?' }`) and returns `{}`, Seam A wraps `{}` into `{ pane: {} }`. Declare a required companion output (like `note: 'string'`) when an output may be omitted.

---

## 2b BLOCKS AND THEIR RELATIONSHIPS

```
block A (outputs: {k: 'string'}) ──► env['k'] ──► block B (inputs: ['k'])
```

- **The `env` is the only data channel.** Blocks communicate solely through `env` keys (`docs/DESIGN-PHILOSOPHY.md` §5). Dotted/bracketed paths (`'user.name'`, `'items[0]'`) in `inputs` are resolved by `[FRAMEWORK internal]` `compilepathaccessor`.
- **`deps` are host globals, not `env` values.** Any helper declared in `deps: [...]` is resolved from `window`/`globalThis` at execution time (`[buildblockproperties] Missing dependencies...` on miss).
- **Nested `PIPELINE` elements (`[Consumer]`):** Use `makepipelineelement(id, childstateThunk, { outputs, ... })` and `appendpipelineelement(p, [stageIndex], el)` (`js/factory/pipelinecompilers.js`). `childstateThunk` is a zero-argument function returning a `pipeline(...)`. `[FRAMEWORK internal]` `processpipelineelement` copies parent `env` keys into `childstate.env` where unset, runs the child, and projects declared `outputs` into the parent `env` via Seam B.

```js
var childEl = makepipelineelement('childFlow', function () {
  var cStage = appendblock(makestage('cMain', {}),
    makeblock('buildNote', 'fn', function (inputs) {
      return { note: 'for ' + inputs.who };
    }, { inputs: ['who'], outputs: { note: 'string' } }));
  return appendstage(pipeline('frontend', 'childPipe', {}), null, cStage);
}, { outputs: { note: 'string', extra: 'string?' } });

var parentStage = makestage('host', {});
var pWithHost = appendstage(pipeline('frontend', 'hostPipe', { baseenv: { who: 'Ada' } }), null, parentStage);
pWithHost = appendpipelineelement(pWithHost, [0], childEl);
```

---

## 4 A WRITER BLOCK

**Consumer contract:** A `writer` returns `{ html, id }` (no direct DOM calls).

```js
var write = makeblock('writeGreeting', 'writer', function (inputs) {
  return { html: '<p class="greet">' + inputs.greeting + '</p>', id: 'approot' };
}, { inputs: ['greeting'], outputs: { written: 'object' }, targetlabel: 'approot', replace: true });

run(appendstage(
  pipeline('frontend', 'hello', { baseenv: { greeting: 'hello Ada' } }),
  null, appendblock(makestage('render', {}), write)
)).then(function (env) { console.log(env.approot); });   // domref effect
```

- **Consumer rules:**
  - Same purity rules as `fn` (`no document.`, `no .style`, no comments referencing them).
  - Target resolution fallback: `result.id`, then `block.targetlabel`, then `env.approot` (else `[WRITER] missing targetlabel/approot`).
  - Pass `replace: true` to replace target contents; omit it to append (`APPEND = !merged.replace`).
  - Optionally supply `transformers` on `block.transformers` (or `options.writertransformers`).
  - The first declared output key receives the `{ html, id }` object itself (declare `'object'`, not `'string'`), and `env[target]` is also bound to the element handle.
- **What FRAMEWORK does (`[FRAMEWORK internal]`, `js/factory/blockcompilersblocks.js`):**
  1. Injects a hidden sentinel `<span>` carrying the text token `writerproof:<id>` and dispatches `HTML` to `RENDERACTOR`.
  2. Re-queries `#<target>` for the sentinel; if absent, fails with `[WRITER-WRITE-PROOF-FAILED]`.
  3. Awaits `EXPECTELEMENT(target, 5000, 500)` and binds outputs.

---

## 5 A DOMQUERY BLOCK

**Consumer contract:** Declare `behaviour: null` and `command: { COMMAND, properties }`:

```js
var readHtml = makeblock('readAppHtml', 'domquery', null, {
  inputs: [], outputs: { reply: 'object' },
  command: { COMMAND: 'gethtml', properties: { id: 'approot' } }
});
```

- **Consumer rules:**
  - `COMMAND` must be a valid command in `DOMQUERYCOMMANDS` (`js/actors/renderactorprimitives.js`), and `command.properties` may contain only keys declared for that command (`DOMQUERYBLOCKPROPERTIES`).
  - String values in `value`, `classname`, `rules`, `ruleset`, `overrides`, `axes`, `sources`, `transducers`, `safeprops`, `themestyles`, `options`, `viewport` that contain path characters (`.`, `[`, `]`) or match a declared `inputs` entry are resolved from `env` automatically.
  - `palettegenerate` requires `command.properties.ruleset` to be a function (or path/input resolving to one).
  - With a single declared output, that key receives the whole reply object (or `r.PALETTE` for `palettegenerate`).
- **What FRAMEWORK does (`[FRAMEWORK internal]`, `js/factory/blockcompilersblocks.js`):**
  - Validates `COMMAND`, `properties`, and the `RENDERACTOR` message type at compile time (`domquery-command-unknown`, `domquery-block-property`, `domquery-message-contract`).
  - Projects `DOMQUERYMESSAGEFIELDS[cmd]` and calls `sendandawait('RENDERACTOR', ...)` at run time, rejecting actor errors or corrupted env-slice replies.

---

## 6 A COMPOSITION BLOCK

**Consumer contract:** element and container blocks (`board`, `modal`, the `make*` kinds) take `behaviour: null`
and produce **objects** through `command.properties` (`js/actors/composition.js`). Every producer publishes the
same envelope plus the derived names; `insertelement` then places objects into container objects:

```js
var board = makeblock('mainBoard', 'board', null, {
  command: { properties: { objectname: 'mainsurface', id: 'mainboard', label: 'Main', width: 720 } },
  outputs: { mainsurface: 'object', mainsurfaceid: 'string', mainsurfacehtml: 'string' }
});

var glyph = makeblock('loadGlyph', 'makeanimation', null, {
  command: { properties: {
    objectname: 'loadglyph', graphic: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle></svg>',
    motion: { kind: 'spin', duration: 1800, loop: true }
  } },
  outputs: {
    loadglyph: 'object', loadglyphid: 'string', loadglyphhtml: 'string',
    loadglyphstart: 'callable', loadglyphupdate: 'callable', loadglyphmotionids: 'array'
  }
});

var place = makeblock('placeGlyph', 'insertelement', null, {
  command: { properties: { target: 'mainsurface', elements: 'glyphs' } },
  inputs: ['mainsurface', 'glyphs'],
  outputs: { insertion: 'object' }
});
```

- **Consumer rules:**
  - `objectname` is mandatory and must appear in `outputs` (`COMPNAME` refuses otherwise —
    `[COMPOSITION] block "<id>" must declare <name> as an output …`).
  - Declare the envelope set in `outputs`: `<objectname>`, `<objectname>id`, `<objectname>html`, and for an
    animation also `<name>start`, `<name>update`, `<name>motionids` (`COMPREQUIREDOUTPUTS`), for a modal also
    `<name>open`, `<name>close`, `<name>shown`, `<name>isshown`. There are no `<kind>element`/`<kind>layout`/
    `<kind>settle` keys and no shared `modalparts` — the retired binder published those.
  - Recognized `command.properties` keys per kind are in `docs/BLOCK-CONTRACTS.md` Part D and
    `docs/COMPOSITION.md`; objects travel as **values** — `insertelement` names a container object and an array
    of objects, never ids. The root of the page is adopted at boot (`ENSURESHELL`), and a root board or plate is
    inserted against the shell resolved as an object (`docs/example/compose/pipelines/compose.js` reads
    `shellroot` with a `domquery` and uses that as the target).
- **What FRAMEWORK does (`[FRAMEWORK internal]`):** compiles markup from the spec (hygiene normalised again at
  the actor seam), builds exactly-one-element objects via `ELEMENTBUILD`, inserts via `ELEMENTINSERT` reporting
  `{applied, targetid, inserted, replaced, refused, started}`, and starts autostart animations on insertion.
  Nothing wraps replies in reflective handles — that family is gone.

---

## 6b OTHER BUILT-IN & EXTENSION BLOCK TYPES

All remaining consumer-facing block types (`js/factory/blockcompiler.js`, `js/factory/blockcompilers*.js`):

- **`api` and `fetch`** (`compilehttpblock`, `js/factory/blockcompilers.js`):
  - `api` uses `{ route, router?, method, mapping?: { payload, response }, validate? }` against `window.__API_CONFIG__.authUrl` / `routerUrl`; `fetch` uses `{ endpoint, method, mapping?, validate? }` against `window.__API_CONFIG__.apiBase` (`js/utils.js`). `[FRAMEWORK internal]` Dispatches through `APIACTOR` and injects `env.authsessionaccesstoken` as Bearer token.
- **`io`** (`js/factory/blockcompilersblocks.js`):
  - `makeblock(id, 'io', function (inputs, e) { ... }, { inputs, outputs })`. Receives only `(inputs, e)` (no `deps` or `properties`).
- **`crypto`** (`js/factory/blockcompilersblocks.js`):
  - `makeblock(id, 'crypto', null, { bytes: 16, outputs: { entropy: 'array' } })` (requires at least one output; default `512` bytes).
- **`wait`** (`js/factory/blockcompilersblocks.js`):
  - `makeblock(id, 'wait', null, { ms: 100, outputs: {} })` (`ms` may also be an env path string).
- **`executionquery`** (`js/factory/blockcompilersblocks.js`):
  - `command: { COMMAND: 'get' | 'tasks' | 'taskstatus' | 'awaittask' | 'canceltask' | 'stoptask', args }` (`[FRAMEWORK internal]` queries `EXECUTIONACTOR`).
- **`loader`** (`compileloaderblock`, `js/factory/blockcompilers.js`):
  - `makeblock(id, 'loader', function (properties, state) { return keepPolling; }, { inputs, interval, timeout, markup })`. `[FRAMEWORK internal]` Shows `LOADINGINDICATOR`, polls in background, hides when predicate returns falsy or `timeout` elapses.
- **`captureerror`** (`makecaptureerror(wrappedBlock, policyFn)`, `js/factory/blockcompilers.js`):
  - Wraps a block with a policy receiving `{ ERROR, DIAGNOSTIC, ENV, ATTEMPT, TARGETID }` and returning `'retry'`, `'continue'`, or anything else to abort.
  - Every failed attempt writes `msg.DIAGNOSTIC` into the pipeline env as `<blockid>refusal` before the policy decides — a triggervalue monitor watching that name can show a failure region (remember to clear it, or an identical later failure will not re-fire). A `'continue'` resolves the block with an empty result, so the stage's later blocks run with the wrapped block's outputs undefined — guard their inputs. **Only a failure that happens while the block runs is reachable this way**: a block that will not *compile* (a bad argument type, an output the author forgot to declare) aborts the stage, and no policy sees it. Authoring errors belong to the compile gate, value errors to `captureerror`. The diagnostic can be circular (a debug trace may reference the env): compare a flat signature of its fields, never a serialization of the whole object.
- **`assertion`** (`js/factory/blockcompilersblocks.js` + `makecontract` in `js/factory/contract.js`):
  - `makeblock(id, 'assertion', null, { assertions: makecontract([{ desc, input, test, fields }]), mode?, outputs: { assert_ok: 'boolean', assert_table: 'array' } })`. Supported `fields`: `'receivedtype'`, `'isnull'`, `'isundef'`, `'isarray'`, `'length'`, `'value'`, `'path'`. Fails with `[CONTRACT_FAIL:<desc>]` unless `mode: 'data'`.
- **`makeanimation`** (`js/actors/composition.js`):
  - `command.properties` declares `objectname` (in `outputs`), `graphic` (exactly one element), `motion` (framework grammar), optional `id`, `condition: { inputs, fn }`, `interval` ≥16, `timeout`, `dwell`, `autostart`. Outputs the envelope plus `<name>start`, `<name>update`, `<name>motionids`. The old `paneanimation`/`modalanimation`/`animationupdate` kinds and their `startname`/`status`/`completion` contract are retired — `<name>update` replaces `animationupdate`.
- **`legibilityaudit`** (`js/factory/blockcompilerslegibility.js`):
  - `command.properties` takes one of `id:`, `value:`, `fn:`, plus `options: { profile: 'aa' | 'aaa' | 'compound' }` and `correct`. Outputs `auditid`, `auditobject`, `auditreport`.
- **`layoutrectify`** (`js/factory/blockcompilerslayout.js`):
  - `command.properties` takes one of `id:` or `value:`, plus `rules`. Outputs `rectifiedid`, `rectifiedobject`, `rectifiedcontext`, `rectifiedrelations`, `rectifiedreport`.
  - The `rules` object is validated by `layoutrules` (`js/actors/layoutengine.js`, used from `js/actors/drawing.js:310`); every field is optional and omitted fields take `LAYOUTRULEDEFAULTS`:
    - `minwidth`, `minheight`, `maxwidth`, `maxheight`, `gap`: non-negative numbers (defaults `0, 0, Infinity, Infinity, 0`); `minwidth <= maxwidth`, `minheight <= maxheight`.
    - `overlap`: the enum string `'ban'` or `'allow'` (default `'ban'`) — a boolean is rejected with `RULES_INVALID: overlap must be "ban" or "allow"`.
    - `overlapallow`: array of element ids exempt from the overlap ban (default `[]`).
    - `axis`: the enum string `'x-first'` or `'y-first'` (default `'x-first'`).
    - `bounds`: `{ left?, top?, right?, bottom? }` numbers (defaults `-Infinity, -Infinity, Infinity, Infinity`), or an id string naming a census element that is expanded to its box before validation. Every bound must be a number after resolution.
    - `others`: array of rect objects `{ left, top, width, height, z? }` (alias spellings `LEFT/TOP/WIDTH/HEIGHT/Z`, `X/Y` are accepted, and conflicting aliases are `RECT_INCONSISTENT`), or id strings resolved from the census.
    - `obligations`: array of `{ relation, target, gap? }` where `relation` is one of `left-of`, `right-of`, `above`, `below`, `next-to`, `behind`, `front-of`; `target` is a rect object or an id string resolved from `others`/census; `gap` is a non-negative number. A missing or unknown `relation` is `OBLIGATION_INVALID`.
  - For a single subject box, put size minimums and the overlap ban at the top level (`{ minwidth: number, gap: number, overlap: 'ban' }`); `obligations` express relations between two rects only, never a size minimum.
  - The same schema is published as JS data by `blockvocabulary('layoutrectify')` / `blockvocabulary('layoutrules')` (see §6c) so a consumer can read the valid vocabulary instead of hardcoding it.
- **`asciilayout`** (`js/factory/blockcompilersascii.js`):
  - `command.properties` takes `design` and one of `objects:` or `id:`, plus optional `bounds`, `cells`, `relations`. Outputs `asciifield`, `asciiobjects`, `asciitokens`, `asciicontainers`, `asciirelations`, `asciimeasured`.

---

## 6c VOCABULARY EXPLORATION — where the legal values actually live

There is no `blockvocabulary(NAME)` and no `BLOCKVOCABULARY` table (FILEMAP §3 lists it among symbols documents
invented). The vocabulary each area accepts **is** plain JS data, but you read it from the frozen tables where it
is defined:

| area | real source (this tree) | what it publishes |
|---|---|---|
| layout rules | `LAYOUTRULEDEFAULTS`, `layoutrules` (`js/actors/layoutengine.js`) | defaults, enums (`overlap: 'ban' | 'allow'`, `axis: 'x-first' | 'y-first'`), number keys, relation names |
| motion | `MOTIONKINDS`, `MOTIONCMDS`, `MOTIONCLOCKS`, `MOTIONEASINGS`, `MOTIONDEFAULTS`, `MOTIONCOMMANDSPEC` (`js/factory/design.js`) | the animation grammar the compiler enforces via `ANIMATIONMOTION` |
| domquery commands | `DOMQUERYCOMMANDS` (`js/actors/renderactors.js`) | every command and its accepted properties — 42 keys, incl. `boardof` |
| composition kinds | `COMPINSERTABLE`, `COMPSHAPES` (`js/actors/composition.js`) | which kinds are containers and which objects can be inserted |

```js
var ban = LAYOUTRULEDEFAULTS.overlap;              // 'ban' — the schema itself, not a copy
var make = makeblock('myRect', 'layoutrectify', null, {
  command: { properties: { id: 'boardroot', rules: { minwidth: 320, gap: 8, overlap: ban } } },
  inputs: [], outputs: { rectifiedreport: 'object' }
});
```

A `fn` block that needs a legal value reads it through a declared dep or input, exactly as before — but the dep's
helper names the real constant. The behaviour itself keeps to `inputs`, `outputs` and `deps`.

## 7 STAGES: ORCHESTRATION, EVENT, LOOP, RECOVERY, ASYNC

Consumers choose stage behavior via `makestage(id, control)` (and optional `stage.async = true`); `[FRAMEWORK internal]` `runstage` (`js/factory/pipelineorchestration.js`) dispatches on `stage.control.command`:

| Consumer stage declaration | What FRAMEWORK does |
|---|---|
| `makestage('s', {})` | Runs elements sequentially (`orchestratestage`), mutating `env`. |
| `stage.async = true` (plain stage) | Runs detached in `callwithstack`; failures logged and swallowed. |
| `{ command: 'EVENT', trigger: <triggerBlock> }` | Compiles trigger block, registers listener/timer with `RENDERACTOR`, resolves immediately with `env` unchanged; fires stage blocks later on an isolated `env` copy. |
| `{ command: 'LOOP', inputs, fn }` | Copies `inputs` into `state`, repeats stage while `fn(control, state)` is truthy (`runloop`). |
| `{ command: 'RECOVERY', inputs, fn }` | Runs stage; on failure increments `env[<failingid>+'retrycount']` and calls `fn(control, state)` returning `'retry' | 'continue' | 'abort'` (`runrecovery`). |

**Nested stage (`[Consumer]`):** Use 2-arg `appendstage(parentStage, childStage)` to nest a stage inside a stage, or 3-arg `appendstage(p, parentStage, childStage)` to attach to a stage already inside pipeline `p`.

**EVENT:**

```js
// preferred: trigger as a block value on control.trigger
var hoverTrigger = makeblock('trgHover', 'triggerelement', null, { sourceid: 'editor', event: 'hover' });

var onHover = appendblock(
  makestage('onHover', { command: 'EVENT', trigger: hoverTrigger }),
  auditblock);   // any existing block; this one takes inputs: ['triggerevent']

// legacy form, still accepted: sourceid + event on control
var legacyClick = appendblock(
  makestage('onClick', { command: 'EVENT', sourceid: 'editor', event: 'click' }),
  auditblock);
```

**LOOP:**

```js
var poll = appendblock(makestage('poll', {
  command: 'LOOP',
  inputs: ['attempt', 'done'],
  fn: function (control, state) { return state.done !== true && (state.attempt || 0) < 5; }
}), checkblock);
```

**RECOVERY:**

```js
var recover = appendblock(makestage('recover', {
  command: 'RECOVERY',
  inputs: ['flakyblockretrycount', 'error'],
  fn: function (control, state) {
    if (!state.error) return 'continue';
    return (state.flakyblockretrycount || 0) < 3 ? 'retry' : 'continue';
  }
}), flakyblock);
```

**Critical `RECOVERY` rule:** `runrecovery` also evaluates `control.fn(control, state)` once after a **clean** pass with `state.error === null`, so always return `'continue'` when `!state.error` (`'retry'` there loops forever).

---

## 7b TRIGGERS

**Consumer surface:** Build a trigger block with `makeblock(id, type, null, attrs)` and place it on `stage.control.trigger` of an `EVENT` stage (never append trigger blocks to `stage.elements`). Inside the fired stages blocks, declare `inputs: ['triggerevent']` to read the event payload.

| block type | attrs | legal values / defaults | fires on |
|---|---|---|---|
| `triggerelement` | `sourceid`, `event` (required) | `sourceid` non-empty string; `event` one of `click`, `input`, `change`, `hover`, `mouseexit` | document capture for `click`/`input`/`change`: the target resolves up to the nearest id-bearing ancestor-or-self, so clicks on the markup inside a button fire the button's trigger; element-bound `mouseenter`/`mouseleave` for `hover`/`mouseexit` |
| `triggerwindow` | `event` (required) | `resize`, `orientationchange`, `popstate`, `hashchange` | that window event |
| `triggerlocation` | none | — | `popstate`, `hashchange` (`history.pushState`/`replaceState` fire neither) |
| `triggerviewport` | `minwidthdelta`, `minheightdelta` (optional) | finite >= 0; defaults `8` and `0` | `resize`/`orientationchange` when `|Δw| >= minwidthdelta` OR `|Δh| >= minheightdelta` (first event only seeds the baseline) |
| `triggertime` | `delay` (required), `repeat` (optional) | `delay` finite > 0; `repeat` boolean default `false` | `setTimeout` timer owned by `RENDERACTOR`: one-shot by default, repeats at `delay` ms when `repeat: true` |
| `triggervalue` | `variable` (required), `interval` (required), `condition` (optional), `timeout` (optional) | `variable` non-empty path string; `interval` finite > 0; `timeout` finite > 0; `condition` `(value, env) => boolean` (absent = value is not null/undefined/false) | `EVENTACTOR` samples `variable` inside the pipeline's env — the `PIPELINES.<pipeline>` slot the block compiler keeps current in the world map — every `interval` ms and fires the stage on each false→true transition of `condition`; with `timeout` the monitor cancels itself `timeout` ms after registration |

Example — element hover (`#editor` must exist in DOM when the stage registers):

```js
var trg = makeblock('trgEditorHover', 'triggerelement', null, { sourceid: 'editor', event: 'hover' });

var showHover = makeblock('showHover', 'fn', function (inputs) {
  return { hovered: inputs.triggerevent.TARGETID, at: inputs.triggerevent.TIMESTAMP };
}, { inputs: ['triggerevent'], outputs: { hovered: 'string', at: 'number' } });

var onHover = appendblock(makestage('onHover', { command: 'EVENT', trigger: trg }), showHover);
```

Example — one-shot and repeating time triggers:

```js
var trgOnce = makeblock('trgOnce', 'triggertime', null, { delay: 1500 });
var trgTick = makeblock('trgTick', 'triggertime', null, { delay: 500, repeat: true });
var logTick = makeblock('logTick', 'fn', function (inputs) {
  return { ticks: inputs.triggerevent.FIRECOUNT };
}, { inputs: ['triggerevent'], outputs: { ticks: 'number' } });
var onTick = appendblock(makestage('onTick', { command: 'EVENT', trigger: trgTick }), logTick);
```

Recipe — value-driven redraw (`triggervalue` + stamp). A visible region draws when its
ledger value changes, never on a clock: the monitor watches the variable, the stage
draws, and a stamp block writes back what was drawn so the monitor goes quiet until the
value changes again. The monitor fires on the false→true edge of the condition, so the
condition compares the sampled value against the stamp — and because the stage writes
the stamp, the next tick is false.

**Discipline (this is the block contract, not advice):** the condition and the stamp
body are self-contained. A key a block needs — the stamp name, the watched path — is a
literal written in that block's own body. Never close over authoring-time variables,
never call a helper function from a block body: `analyzefnblock` rejects free
identifiers in `fn`/`writer` bodies at compile time (`[FN_PURITY_VIOLATION]`), and
trigger conditions carry behaviour functions that the gate does **not** check — the
self-containment of a condition is on the author, so write it as a literal function
expression in the trigger block, exactly like the one below.

```js
// the pane draws when ledger.site changes (fires on the edge, not on every sample)
var placeview = makestage('placeview', {
  command: 'EVENT', name: 'placeview', substages: ['watch', 'draw'],
  trigger: makeblock('placeviewtrigger', 'triggervalue', null, {
    variable: 'ledger.site',
    condition: function (value, env) {
      var now = '';
      try { now = JSON.stringify(value === undefined ? null : value); } catch (e) { now = ''; }
      var last = '';
      try { last = String(env.placestamp === undefined ? '' : env.placestamp); } catch (e) { last = ''; }
      return now !== last;
    },
    interval: 300
  })
});
placeview = appendblock(placeview, makeblock('placeviewstamp', 'fn', function (inputs) {
  var l = inputs.ledger && typeof inputs.ledger === 'object' ? inputs.ledger : {};
  var drawn = '';
  try { drawn = JSON.stringify(l.site === undefined ? null : l.site); } catch (e) { drawn = ''; }
  return { placestamp: drawn };
}, { inputs: ['ledger'], outputs: { placestamp: 'string' }, allowundefinedinputs: true }));
placeview = appendblock(placeview, makeblock('placeviewdraw', 'writer', panewriter, {
  targetlabel: 'place', replace: true, panetarget: 'place',
  inputs: ['ledger'], outputs: {}, allowundefinedinputs: true
}));
```

One region, one monitor, one stamp key. Two regions watching the same variable (for
example `ledger.site` feeding both a place pane and a coordinates pane) are two stages
with two stamp keys; their walks are independent, each sees the other's stamp through
the shared env, and a redraw is idempotent so a colliding settle costs one extra draw,
never a lost one.

Example — viewport with explicit thresholds (note the test is an **OR**, so set `minheightdelta` > 0 if gating height too):

```js
var trgResize = makeblock('trgWide', 'triggerviewport', null, { minwidthdelta: 24, minheightdelta: 24 });
var onResize = appendblock(makestage('onResize', { command: 'EVENT', trigger: trgResize }),
  makeblock('noteSize', 'fn', function (inputs) {
    return { lastSize: inputs.triggerevent.VIEWPORT };
  }, { inputs: ['triggerevent'], outputs: { lastSize: 'object' } }));
```

Example — location and window triggers:

```js
var trgLoc = makeblock('trgLoc', 'triggerlocation', null, {});
var trgHash = makeblock('trgHash', 'triggerwindow', null, { event: 'hashchange' });

var onNavigate = appendblock(makestage('onNavigate', { command: 'EVENT', trigger: trgLoc }),
  makeblock('noteHref', 'fn', function (inputs) {
    return { href: inputs.triggerevent.LOCATION.HREF, type: inputs.triggerevent.TYPE };
  }, { inputs: ['triggerevent'], outputs: { href: 'string', type: 'string' } }));
```

**What `inputs.triggerevent` contains when fired:**
Common fields: `KIND`, `TYPE`, `TIMESTAMP`.
- `triggerelement`: adds `DOMEVENT`, `TARGETID`
- `triggerlocation`: adds `LOCATION: { HREF }`
- `triggerviewport`: adds `VIEWPORT: { WIDTH, HEIGHT }`
- `triggertime`: adds `DELAY`, `FIRECOUNT` (starts at `1`)
- `triggervalue`: adds `VARIABLE`, `VALUE` (the sampled value from the pipeline's env slot)

**What FRAMEWORK owns (`[FRAMEWORK internal]`):**
- `js/factory/blockcompilerstriggers.js` compiles trigger blocks purely into frozen `TRIGGER` specs.
- `RENDERACTOR` / `EVENTACTOR` (trigger listening and watches live in `js/actors/renderactors.js`: `ENSUREEVENTOBSERVER` `:386`, element registration `:498-542`, window/location/viewport listeners `:353-371`, watches `:601-710`; the DOM verbs are in `js/actors/renderactorhandlers.js`) owns all `document`, `window`, element, and `setTimeout` listeners, keyed by `PIPELINEID + '\u0000' + STAGEID + '\u0000' + BLOCKID` (re-registering replaces the prior record; one-shot `triggertime` timers auto-remove after firing; `RENDERACTOR` also exposes `UNREGISTERTRIGGER` at the actor/host level for explicit cancellation).
- Every fire sends `EVENTTRIGGERED` to `HYPERVISORACTOR` (`js/actors/drawing.js`), which runs the stage on a shallow copy of the **pipeline's env slot** (`ISOLATEDENV`, read at fire time) with `triggerevent` attached — the trigger record holds no env copy, so the fired stage sees prior pipeline writes; the walk's own writes are published back to the pipeline slot when it settles.
- `triggervalue` monitors are owned by `EVENTACTOR` (`js/actors/renderactors.js` `REGISTERVARIABLEMONITOR`): the record is armed only when the trigger registers (no boot timer), each tick is a `setTimeout` task that reads the world snapshot `WORLDMAPACTOR` pushes to registered observers (requested once by `OBSERVE` message at first registration) and evaluates `condition` against the pipeline's env slot, and `timeout` cancels the monitor.
- Layout triggers (`RENDERRELAYOUTAFTER` `js/actors/renderactor.js:543` and `RENDERRELAYOUTWATCH` `:562`) are a separate `RENDERACTOR` internal mechanism and do not fire pipeline `EVENT` stages.

**Failure messages you can meet:**
- `[trigger:element] sourceid must be a non-empty string`
- `[trigger:element] event must be one of click, input, change, hover, mouseexit`
- `[trigger:window] event must be one of resize, orientationchange, popstate, hashchange`
- `[trigger:viewport] minwidthdelta must be a finite number >= 0` / `minheightdelta must be a finite number >= 0`
- `[trigger:time] delay must be a finite number > 0` / `repeat must be a boolean`
- `[trigger:value] variable must be a non-empty string` / `condition must be a function (value, env) => boolean` / `interval is required and must be a finite number > 0` / `timeout must be a finite number > 0`
- `[registereventstage] EVENT stage control.trigger must be a block value`
- `[registereventstage] trigger block <id> produced no trigger`
- `[registereventstage] EVENT stage missing sourceid/event` (legacy form)
- `[registereventstage] Registration failed for <stageid>: element not found: <sourceid>`

---

## 8 THE ENV, AND WHAT A BLOCK MAY READ

`[FRAMEWORK internal]` `buildblockproperties` (`js/factory/blockcompilers.js`) builds what your behaviour receives:

- **`inputs`** — each name in `block.inputs`, resolved from `env` via `compilepathaccessor(name)(env)`.
- **`deps`** — each name in `block.deps`, resolved from `window`/`globalThis` (missing global throws `[buildblockproperties] Missing dependencies for block "<id>": <names>`).
- **`properties`** — every other key of the block except `fn` and `behaviour`, merged over framework-inherited keys, plus `inputs`, `outputs`, and resolved `deps`.

Invocation signatures by block type:
- **`fn`, `writer`:** `fn(inputs, deps, properties)`
- **`io`:** `io(inputs, e)` (no `deps` or `properties` arguments)
- **`captureerror`:** `behaviour(env)`
- **`theory`, `assertion`:** command interpreter / contract table (no user `behaviour`)

`[FRAMEWORK internal]` Each block is dispatched to `EXECUTIONACTOR` with the pipeline `env`, and only declared, present outputs are written back (`createpersistentelementwrapper`). `run` writes the final env back onto `p.env`, so a second `run(p)` starts from the first runs env.

---

## 9 FAILURE MODES AND WHAT THEY LOOK LIKE

**Structure**
- `[compileblock] Unknown block type: <type>` (`js/factory/blockcompiler.js`)
- `[appendblock] first argument must be a stage value` / `[appendblock] second argument must be a block value` (`js/factory/pipelinecompilers.js`)
- `[appendstage] expects 2 or 3 arguments, received <n>` (`js/factory/pipelinecompilers.js`)
- `[orchestratestage] unexpected element type: <element>` (`js/factory/pipelineorchestration.js`)

**Block contracts & execution**
- `[BLOCK_INPUT_UNDEFINED] block "<id>" has undefined inputs: <names>` (`js/factory/fnblock.js`)
- `[FN_CONTRACT] block "<id>" must declare "inputs" as an array of strings` / `"outputs" as an object` / `"deps" as an array of strings` (`js/factory/blockcompilers.js`)
- `[FN_PURITY_VIOLATION] block "<id>" has undeclared free identifiers: <names>` (`js/factory/blockcompilers.js`)
- `[FN_ANALYSIS_FAILED] block "<id>" analysis could not complete (<kind>): ...` (`js/factory/blockcompilers.js`)
- `[KLEISLI VIOLATION] fn block accesses DOM directly` / `[REVIVABILITY]` (`js/factory/fnblock.js`)
- `[CCC:TYPEVIOLATION] return value failed type check` (`js/evalstack.js`) — `fn` returned a non-object
- `[buildblockproperties] Missing dependencies for block "<id>": <names>` (`js/factory/blockcompilers.js`)

**Results**
- `missing required output "<key>" from block result` (Seam B, `js/factory/fnblock.js`)
- `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <kind>` (`js/factory/fnblock.js`)
- `block "<id>" declared outputs [<keys>] but returned <kind>` (`KIND: 'output-carrier-not-object'`, `js/factory/pipelinecompilers.js`)

**Render-actor / domain blocks**
- `[DOMQUERY] requires COMMAND`, `[DOMQUERY] block "<id>" unknown COMMAND: <cmd>`, `[DOMQUERY] block "<id>" command "<cmd>" rejects property "<prop>"...`, `[DOMQUERY] <cmd> failed for id "<id>": <error>` (`js/factory/blockcompilersblocks.js`), and `DOMQUERY: block "<id>" <error>` (`js/typesystem.js`)
- `[WRITER] Block "<id>" returned invalid result`, `[WRITER-WRITE-PROOF-FAILED] writer "<id>" reported success but the sentinel was not found in #<target>` (`js/factory/blockcompilersblocks.js`)
- `[PANEL] block "<id>" must declare objectname as a non-empty string`, `[PANEL] block "<id>" declares objectname "<name>" but its outputs do not`, `[PANEL] objectname "<name>" already bound in this pipeline` (`js/factory/parser.js`)
- `[CONTRACT_FAIL:<desc>]` (`js/factory/blockcompilersblocks.js`)

**Stages & triggers**
- `[registereventstage] EVENT stage missing sourceid/event`, `[registereventstage] EVENT stage control.trigger must be a block value`, `[registereventstage] trigger block <id> produced no trigger`, `[registereventstage] Registration failed for <stageid>: <error>` (`js/factory/pipelineorchestration.js`)
- `[trigger:<kind>] ...` (`js/factory/blockcompilerstriggers.js`)

Errors raised while a block runs carry a `diagnostic` with `BLOCKID`/`ELEMENTID`, `KIND`, `PIPELINEID`, and `STAGEPATH`, which a `RECOVERY` stage reads as `state.error.KIND` and `state.error.MESSAGE`.

---

## 10 CHECKLIST BEFORE A BOOT

Six things that fail silently or late:

1. **A misspelt `control.command`, or a `hover`/`mouseexit` trigger whose target is not yet in the DOM.** `runstage` treats an unknown `control.command` as a plain stage. `click`/`input`/`change` use document capture delegation, whereas `hover`/`mouseexit` bind directly to `document.getElementById(sourceid)` at registration time and fail if the element is not rendered yet (`js/actors/renderactors.js:510-542`).
2. **The two-argument `appendstage`.** `appendstage(stage, child)` nests a stage inside a stage; nothing enters the pipeline. Use `appendstage(p, parentref, stage)` to attach to a pipeline.
3. **Keys you did not declare, or `?` on the key instead of the type spec.** Put `?` on the *type* (`pane: 'object?'`), never on the key (`pane?`), and remember an absent optional key surfaces downstream as `[BLOCK_INPUT_UNDEFINED]`. (`pane` here is just a key name — the `pane` block kind was retired 2026-12-25; pick a key like `plate` in new work.)
4. **A writer without `replace: true`.** Omitting `replace: true` appends markup on every run while the sentinel proof keeps passing.
5. **An `fn` block returning a bare value, or containing a comment mentioning `document.` / `.style`.** `callwithstack` throws `[CCC:TYPEVIOLATION]` on any non-object `fn` return, and `createblockanalyzers` scans the raw function string.
6. **A host that skips `window.pipelinesbase` or the APPINIT probe witnesses.** `pipelinesbase` defaults to `"js/"` (`js/bootloader.js:603`); a front module missing its `testname` function or a root program missing `initname`/`probename` is refused by APPINIT (`docs/USER-APP-GUIDE.md` §4, §6).

---

## 11 END-TO-END: THE RUNNABLE EXAMPLE

The full worked application is **`docs/example/`** — `index.html`, `pipelines/hello.js`,
`pipelines/hellostyle.js`. It is not a sketch: it was booted in Chromium (1180x820) on 2026-12-25 with zero page
errors and zero contract faults, and `docs/example/README.md` records the observed DOM, the measured status line
and the result of typing, clicking and resizing. Read those three files instead of a transcription of them here:
a copy of an application inside a document is the thing that goes stale.

What the example is organised to show, stage by stage:

| stage | kind | shows |
|---|---|---|
| `content` | EVENT `triggervalue contentboolean` | a `writer` reading the ledger, escaping its own text, returning `{id, html}` |
| `typed` | EVENT `triggerelement namefield input` | reading a field with `domquery getvalue`, because the trigger payload carries no value |
| `clicked` | EVENT `triggerelement again click` | a pure `fn` fold into the ledger, then a cue |
| `boot` | BOOT | an `io` block for `Date.now()`, a `fn` that declares the whole ledger shape |
| `shell` | BOOT | the scaffold `writer`, and the first cues — emitted after the DOM exists |
| `look` | EVENT `triggervalue lookboolean` | `getviewport` → authored rule table → `styler` → `verifycontrast` + `checkfocusvisibility` → a writer that prints what was measured → `relayout` |

### 11.1 The boundary, which is the actual lesson

`docs/example/` contains no framework internals. No `SENDINSTRUCTION`, no actor names, no mailbox calls, no
`document.*` inside a block body, no `while`, no `for`, no `this`. Everything the application does goes through
`pipeline`, `makestage`, `appendstage`, `makeblock`, `run`, and the block types' own declarative properties. The
purity analyzer is what makes that enforceable rather than stylistic: a body that references anything undeclared
fails with `[FN_PURITY_VIOLATION] block "<id>" has undeclared free identifiers: <names>`
(`js/parser.js:2045`, whitelist `:2112`) and a body containing `document.` fails with
`[KLEISLI VIOLATION] fn block accesses DOM directly` (`:2155`).

Consequences worth internalising before writing a stage:

* **Helpers do not exist.** A `fn` cannot import a formatting function. It can receive one as a declared input
  (which means some block produced it) or state its logic inline. The example's two writers each carry their own
  three-line escape function rather than sharing one — that repetition is deliberate and cheaper than a global.
* **Host operations are blocks.** `localStorage`, `navigator`, `crypto`, `fetch` and friends are not in the
  whitelist, so they belong in `io` blocks (`js/parser.js:6293`) or in `api`/`fetch`/`domquery` blocks. The
  example's only impure reads are `bootnow` (`io`) and the DOM commands.
* **A value moves only through declared outputs.** F22-style: nothing is read from `window`, nothing is
  remembered in a module variable; `ledger` is produced by `bootstate` and consumed by name.

### 11.2 Ordering rules that are real, and one that is not

* **Real.** A `triggervalue` stage registers its watched variable when the stage is visited
  (`js/parser.js:5171`), so declare responders before the stage that emits their cue, and remember the emitted
  value must be literal `true` (`:3902-3903`).
* **Real.** `hover`/`mouseexit` need the element at registration time and refuse with
  `[registereventstage] Registration failed for <stage>: element not found: <id>` (`js/parser.js:5189`,
  `js/actors/renderactors.js:517`).
* **Not real.** "`click` needs the element to exist first." It does not: `js/actors/renderactors.js:510-515`
  installs a delegated observer when the element is absent, which is precisely why a responder can be registered
  before the `shell` stage writes the button it listens for. Earlier revisions of this cookbook claimed the
  opposite and demonstrated it with a stage order that only worked by accident.
* **Not real.** "Every chain must end with a `relayout`." The render actor already schedules a pass after each
  DOM-touching message (`js/actors/renderactor.js:4-14`, `:543-560`), rooted at that message's own id
  (`:554`). Add an explicit pass only when the chain changed a surface whose id was not the last message's target
  — e.g. after writing into a card, a `relayout` on the containing surface.

## Embedded function encapsulation

Use an fnencapsulation block to wrap a function under a contract {name, id, type, inputs, outputs, deps}. A consumer fn block calls inputs.<name>capsule.call(...) with positional arguments in contract order. Mismatched arity is refused with the framework message [fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>.

## Style and layout feature map

Styles use rewritestyleattrs with rules or axes paths and transforms (style, stylefn, tag, attrs, wrap, unwrap, text, children, replace); selectors use id, tag or category predicate including attribute state. Palette changes use palettegenerate with a function ruleset returning a palette object. Optimizers and verifiers are optimizecontrast, optimizeharmony, verifycontrast (minratio), verifyharmony and checkfocusvisibility; legibilityaudit reports contrast profiles; layoutrectify applies layoutrules (minwidth, gap, overlap); panel creates a panel id from block id plus -panel; asciilayout requires a walled ASCII design with bracketed alnum labels matching object ids.

## Trigger vocabulary gap

Focus, blur and keydown are not members of TRIGGERELEMENTEVENTS; they remain legacy EVENT forms until the framework adds those trigger events. Element triggers are click, input, change, hover and mouseexit.
