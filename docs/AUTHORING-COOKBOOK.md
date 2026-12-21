# AUTHORING COOKBOOK

Every example below is built only from symbols that exist in this tree — `pipeline`, `makestage`, `makeblock`, `makepipelineelement`, `makecontract`, `makecaptureerror`, `appendblock`, `appendstage`, `appendpipelineelement`, `run` — and every claim names the file and symbol in `./js/` that makes it true. Paths are relative to the repository root.

There are no classes and no modules. A pipeline is a plain object (`js/factory/pipelinecompilers.js`, `pipeline`), a stage is a plain object (`makestage`), a block is a plain object (`makeblock`).

> **Consumer vs FRAMEWORK Boundary (Read First):**
> Application authors (**consumers**) interact with FRAMEWORK **exclusively** through the declarative block-compiler constructs (`pipeline`, `makestage`, `makeblock`, `makepipelineelement`, `makecontract`, `makecaptureerror`, `makelib`, `makeprogram`, `append*`, `run`, `compile`) plus the host boot entrypoints (`bootpipeline`, `appinitmailboxconfig`, `STARTWORLDMAPACTOR`).
> Consumers **never** call or access FRAMEWORK internals (actors, mailbox tags, `SENDINSTRUCTION`, `EVALSTACK`, registries, or raw DOM primitives). Everything marked **`[FRAMEWORK internal]`** below explains what the runtime does under the hood so you understand why contracts and error messages behave as they do — not APIs for your application to call.

---

## 0 FROM AN EMPTY PAGE — THE BOOT HANDSHAKE

Booting splits cleanly between what **you (the consumer)** provide on the host side and what **FRAMEWORK** executes internally:

```html
<!-- [Consumer — Host Page] -->
<div id="approot"></div>
<script src="<framework-base>/js/bootloader.js"></script>
<script>
  bootapplication({
    rootpipelinefile: 'pipelines/astro.js',
    rootpipelineinitname: 'astroprogram',
    rootpipelineprobename: 'astroprobe',
    frontmodules: [
      { src: 'pipelines/astroview.js', testname: 'astroview' },
      { src: 'pipelines/astroanim.js', testname: 'astroanim' }
    ],
    label: 'astro frontend'
  }, function (result) { if (!result || result.ok !== true) { console.error('[boot] ' + String((result && result.error) || 'unknown')); } });
</script>
```

### What the consumer provides and invokes

- **Host Page (`index.html`, `[Consumer]`):**
  - Provides a mount element (conventionally `#approot`).
  - Loads `<framework-base>/js/bootloader.js` and calls the inline `bootapplication(config, ondone)` descriptor directly; the astro and kitchen hosts have no `appinit.js` file and no `window.pipelinesbase` assignment.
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
- **No free identifiers, `this`, or DOM/style access.** `[FRAMEWORK internal]` `analyzefnblock` (`js/factory/fnblock.js`) parses `fn.toString()` via `parsesource` (`js/factory/parser.js`) and rejects any free variable not in `deps`, `inputs`, host builtins, or `frameworkblockids()`. Because `createblockanalyzers` scans the raw source text for `document.` and `containsstyleaccess`, never write `document.` or `.style` even inside a comment in an `fn` or `writer` body. Source text is capped at `fnmaxsourcechars` (`50000`, `js/factory/mailboxconfig.js`). A helper a block needs travels as a declared input (see `inputs.writemonitorwidget` in a kitchen pipeline) or is written inline in the block's own body — never as a closure over authoring-time variables and never as a call to a function defined outside the block. The same discipline covers trigger `condition` functions, which the gate does not check: write them as literal function expressions whose keys and paths are literals in the body.
- **Inputs must be defined before the block runs,** else `[BLOCK_INPUT_UNDEFINED]` is thrown unless you set `allowundefinedinputs: true` (`assertdefinedinputs`, `js/factory/fnblock.js`).
- **`strictinputs: true` checks `properties.inputs.<key>`, not `inputs.<key>`.** `[FRAMEWORK internal]` `analyzeinputusage` (`js/factory/fnblock.js`) scans for `properties.inputs.<name>` reads; enabling `strictinputs: true` while reading the first parameter `inputs.first` triggers `[FN_INPUT_UNUSED]`.
- **Type vocabulary** (enforced at Seam B): `'string'`, `'number'`, `'boolean'`, `'object'` (non-null, non-array), `'array'`, `'any'`, and any of these with a trailing `?`.
- **Framework signature primitives:** `yjnodekind`, `yjtagof`, `yjattrsof`, `yjtextof`, `yjsubnodes` (`js/frameworkblocks.js`) are registered with `fn: null` — they are pure helper functions and type signatures, not standalone runnable blocks.

**How FRAMEWORK projects your return value (`[FRAMEWORK internal]`):**
- **Seam A (block inside a stage, `createpersistentelementwrapper` in `js/factory/pipelinecompilers.js`):** keeps only declared keys that are present on the returned object (`carriershape[k] !== undefined`), wraps a single declared output if absent on an object carrier (`wrapblockresult`), and calls `mapoutputs(carriershape, demandkeys)` *without* `outputtypes` — so undeclared keys are dropped and type specs are not checked at Seam A.
- **Seam B (nested `PIPELINE` element, `processpipelineelement` in `js/factory/pipelineorchestration.js`):** calls `mapoutputs(wrapped, Object.keys(el.outputs || {}), el.outputs)` with the type map, checking every non-optional key for presence and type.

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

## 6 A CONSTRUCTION BLOCK

**Consumer contract:** Construction blocks (`panel`, `pane`, `modalpanel`, `modalform`) take `behaviour: null` and bind reflective layout handles via `command.properties` (`js/factory/parser.js`):

```js
var panel = makeblock('mainPanel', 'panel', null, {
  command: { properties: { objectname: 'hostpanel', shape: 'row', parent: 'approot', columns: 2 } },
  outputs: {
    hostpanel: 'object', panelid: 'string', panelelement: 'any',
    panelobject: 'object', panellayout: 'any', panelsettle: 'any'
  }
});

var pane = makeblock('buildMain', 'pane', null, {
  command: { properties: { objectname: 'mainpane', spec: 'panespec', panel: 'mainPanel-panel' } },
  outputs: {
    mainpane: 'object', paneid: 'string', paneelement: 'any',
    paneobject: 'object', panelayout: 'any', panesettle: 'any',
    panelid: 'any', panecontext: 'any', panecontent: 'any'
  }
});
```

- **Consumer rules:**
  - `objectname` is mandatory, must appear in `outputs`, and must not already exist in `env` (`[PANEL] ...`).
  - Declare the compilers key set in `outputs`: `<objectname>`, `<kind>id`, `<kind>element`, `<kind>object`, `<kind>layout`, `<kind>settle` (`<kind>` = `panel` | `pane` | `modalpanel` | `modalform`), plus `panelid`, `panelayout`, `panecontext`, `panecontent` for `pane`, and `modalparts` for `modalpanel`/`modalform`.
  - Recognized `command.properties` keys: `objectname`, `spec`, `rect`, `against`, `relation`, `stack`, `viewport`, `transformers`, `panel`, `sibling`, `expectfollowing`, `open`, `closeon`, `focus`, `inert`, `backdrop`, `dimension`, `bg`, `background`, `parent`, `paneid`, `reserve`. Modalform: `dimension` chooses the form box (a width number, `narrow`/`normal`/`wide`/`full`, or `{width, height}` in px or `'full'`), `bg` fills the full-screen backdrop behind the modal and `background` fills the modal form itself. An object is placed by an explicit `rect` (`x`, `y`, `width`, `height`) or relative to another object (`against` + `relation`: `below`, `beside`, `inside`, `over`); `stack` (`column` | `row`) arranges its children.
- **What FRAMEWORK does (`[FRAMEWORK internal]`):** Resolves string properties matching paths/inputs, sends `PANELBUILD`/`PANEBUILD`/`MODALPANEL`/`MODALFORM` to `RENDERACTOR`, wraps the reply in `REFLECTIVEOBJECT`, and runs `settleNow()` when present (`REFLECTIVECONVERGE`).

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
  - Every failed attempt writes `msg.DIAGNOSTIC` into the pipeline env as `<blockid>refusal` before the policy decides — a triggervalue monitor watching that name can show a failure region (remember to clear it, or an identical later failure will not re-fire). A `'continue'` resolves the block with an empty result, so the stage's later blocks run with the wrapped block's outputs undefined — guard their inputs. The diagnostic can be circular (a debug trace may reference the env): compare a flat signature of its fields, never a serialization of the whole object.
- **`canonical`** (`js/factory/blockcompilersblocks.js`):
  - Behaviour returns `{ values: [...], format?, rules? }`. `[FRAMEWORK internal]` Converts via `RENDERACTOR` `CANONICAL`, converges via `txconvert` (<= 8 passes), and asserts `tx.assertnormal`.
- **`assertion`** (`js/factory/blockcompilersblocks.js` + `makecontract` in `js/factory/contract.js`):
  - `makeblock(id, 'assertion', null, { assertions: makecontract([{ desc, input, test, fields }]), mode?, outputs: { assert_ok: 'boolean', assert_table: 'array' } })`. Supported `fields`: `'receivedtype'`, `'isnull'`, `'isundef'`, `'isarray'`, `'length'`, `'value'`, `'path'`. Fails with `[CONTRACT_FAIL:<desc>]` unless `mode: 'data'`.
- **`modalanimation` / `paneanimation` / `animationupdate`** (`js/factory/blockcompilersanimation.js`):
  - `command.properties` declares `id`, `startname` (in `outputs`, unbound in `env`), `status: { html }`, `completion: { html }`, `condition: { inputs, fn }`, optional `motion`, `interval`, `timeout`, `dwell`, `autostart`. Outputs `<prefix>id`, `<prefix>object`, `<prefix>report`, and `<startname>`.
- **`legibilityaudit`** (`js/factory/blockcompilerslegibility.js`):
  - `command.properties` takes one of `id:`, `value:`, `fn:`, plus `options: { profile: 'aa' | 'aaa' | 'compound' }` and `correct`. Outputs `auditid`, `auditobject`, `auditreport`.
- **`layoutrectify`** (`js/factory/blockcompilerslayout.js`):
  - `command.properties` takes one of `id:` or `value:`, plus `rules`. Outputs `rectifiedid`, `rectifiedobject`, `rectifiedcontext`, `rectifiedrelations`, `rectifiedreport`.
  - The `rules` object is validated by `layoutrules` (`js/actors/renderactorhandlerlayout.js`); every field is optional and omitted fields take `LAYOUTRULEDEFAULTS`:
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

## 6c VOCABULARY EXPOSITION — exploring valid values as JS data

FRAMEWORK publishes the vocabulary its vocabulary-dependent functions and block types accept as plain JS data, not as text to parse. Load it from the global `blockvocabulary(NAME)` (manifest row `factory/blockvocabulary.js`); `blockvocabularynames()` lists the names, and `BLOCKVOCABULARY` is the frozen table.

```js
var rulesVocab = blockvocabulary('layoutrules');
// rulesVocab.rules.defaults   -> LAYOUTRULEDEFAULTS (overlap: 'ban', axis: 'x-first', ...)
// rulesVocab.rules.enums      -> { overlap: ['ban', 'allow'], axis: ['x-first', 'y-first'] }
// rulesVocab.rules.numbers    -> ['minwidth', 'minheight', 'maxwidth', 'maxheight', 'gap']
// rulesVocab.rules.relations  -> ['left-of', 'right-of', 'above', 'below', 'next-to', 'behind', 'front-of']

var rectVocab = blockvocabulary('layoutrectify');
var overlap = rectVocab.rules.enums.overlap[0];   // 'ban' — the first legal value
var spec = makeblock('myRect', 'layoutrectify', null, {
  command: { properties: { id: 'boardroot', rules: { minwidth: 320, gap: 8, overlap: overlap } } },
  inputs: [], outputs: { rectifiedreport: 'object' }
});
```

Names published:

- Blocks: `layoutrectify`, `domquery` (every command with its accepted `properties`, `required`, `fields`, `idexempt`), `triggerelement`, `triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime` (attribute types, required flags, enum `values`, defaults, payload fields), `panel`, `pane`, `modalpanel`, `modalform`, `legibilityaudit`, `asciilayout`, `executionquery`.
- Functions / domain vocabularies: `layoutrules` (the `rules` schema above), `animation` (motion `kinds`, `commands`, `clocks`, `easings`, `defaults`, `commandspec`, and the `modalanimation`/`paneanimation`/`animationupdate` property lists).

A vocabulary entry is frozen plain JS data — arrays of enum values, objects of defaults and key lists, never a string. A `fn` block that needs a legal value reads it through a declared dep whose helper calls `blockvocabulary(...)`; the behaviour itself keeps to `inputs`, `outputs` and `deps`.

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
- `RENDERACTOR` (`js/actors/renderactorevents.js`, `js/actors/renderactorhandlerio.js`) owns all `document`, `window`, element, and `setTimeout` listeners, keyed by `PIPELINEID + '\u0000' + STAGEID + '\u0000' + BLOCKID` (re-registering replaces the prior record; one-shot `triggertime` timers auto-remove after firing; `RENDERACTOR` also exposes `UNREGISTERTRIGGER` at the actor/host level for explicit cancellation).
- Every fire sends `EVENTTRIGGERED` to `HYPERVISORACTOR` (`js/actors/drawing.js`), which runs the stage on a shallow copy of the **pipeline's env slot** (`ISOLATEDENV`, read at fire time) with `triggerevent` attached — the trigger record holds no env copy, so the fired stage sees prior pipeline writes; the walk's own writes are published back to the pipeline slot when it settles.
- `triggervalue` monitors are owned by `EVENTACTOR` (`js/actors/renderactors.js` `REGISTERVARIABLEMONITOR`): the record is armed only when the trigger registers (no boot timer), each tick is a `setTimeout` task that reads the world snapshot `WORLDMAPACTOR` pushes to registered observers (requested once by `OBSERVE` message at first registration) and evaluates `condition` against the pipeline's env slot, and `timeout` cancels the monitor.
- Layout triggers (`RENDERRELAYOUTAFTER` / `RENDERRELAYOUTWATCH` in `js/actors/renderactorrelayout.js`) are a separate `RENDERACTOR` internal mechanism and do not fire pipeline `EVENT` stages.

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
- **`fn`, `writer`, `canonical`:** `fn(inputs, deps, properties)`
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

1. **A misspelt `control.command`, or a `hover`/`mouseexit` trigger whose target is not yet in the DOM.** `runstage` treats an unknown `control.command` as a plain stage. `click`/`input`/`change` use document capture delegation, whereas `hover`/`mouseexit` bind directly to `document.getElementById(sourceid)` at registration time and fail if the element is not rendered yet (`js/actors/renderactorhandlerio.js`).
2. **The two-argument `appendstage`.** `appendstage(stage, child)` nests a stage inside a stage; nothing enters the pipeline. Use `appendstage(p, parentref, stage)` to attach to a pipeline.
3. **Keys you did not declare, or `?` on the key instead of the type spec.** Put `?` on the *type* (`pane: 'object?'`), never on the key (`'pane?'`), and remember an absent optional key surfaces downstream as `[BLOCK_INPUT_UNDEFINED]`.
4. **A writer without `replace: true`.** Omitting `replace: true` appends markup on every run while the sentinel proof keeps passing.
5. **An `fn` block returning a bare value, or containing a comment mentioning `document.` / `.style`.** `callwithstack` throws `[CCC:TYPEVIOLATION]` on any non-object `fn` return, and `createblockanalyzers` scans the raw function string.
6. **A host that skips `window.pipelinesbase` or the APPINIT probe witnesses.** `pipelinesbase` defaults to `"js/"` (`js/bootloader.js:603`); a front module missing its `testname` function or a root program missing `initname`/`probename` is refused by APPINIT (`docs/USER-APP-GUIDE.md` §4, §6).

---

## 11 END-TO-END ANNOTATED "HELLO WORLD" APPLICATION

This walkthrough separates **what the consumer authors** from **what FRAMEWORK executes internally**:

```
CONSUMER FILES                               FRAMEWORK INTERNALS (./js/)
──────────────                               ──────────────────────────────
index.html
  ├─ #approot + window.__API_CONFIG__
  ├─ <script src="js/bootloader.js"> ──────► defines pipelinesmanifest + bootpipeline()
  ├─ window.pipelinesbase = 'js/'
  └─ <script src="appinit.js">
        ├─ preload factory/mailboxconfig ──► appinitmailboxconfig() writes APPINIT*
        ├─ bootpipeline(...) ──────────────► loads 75 manifest rows + 4 boot gates + manifestdrift
        ├─ STARTWORLDMAPACTOR() ───────────► WORLDMAPACTOR restores persisted state
        ├─ load hello-blocks.js (witness)
        ├─ load hello-app.js (init/probe)
        └─ initHelloApp(options)
              └─ pipeline + makestage + makeblock + append* + run(p, options)
                    │
                    ├──► FRAMEWORK compiles, analyzes purity, routes via MAILACTOR/EXECUTIONACTOR,
                    │    executes DOM/crypto/canonical via RENDERACTOR, binds triggers on RENDERACTOR,
                    │    runs triggered stages via HYPERVISORACTOR on isolated env copies
                    ▼
              consumer observes: resolved `finalEnv` + rendered DOM in #approot / #hello-status
```

### 11.1 `index.html` — `[Consumer]` Host Page

Contract source: `docs/USER-APP-GUIDE.md` §2 & §7; `js/bootloader.js:603`; `js/utils.js` (`createapiconstants`).

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>FRAMEWORK Hello World</title>
</head>
<body>
  <!--
    [Consumer] Mount element: writer blocks fall back to env.approot or
    targetlabel; #approot is the conventional host root.
  -->
  <div id="approot"></div>

  <!--
    [Consumer] Neutral host API config: read internally by FRAMEWORK's
    createapiconstants() (js/utils.js) if your pipeline runs `api`/`fetch` blocks.
  -->
  <script>
    window.__API_CONFIG__ = {
      apiBase: '/api',
      authUrl: '/auth',
      routerUrl: '/router'
    };
  </script>

  <!--
    [Consumer -> FRAMEWORK boundary] Load bootloader.js FIRST (not a manifest row).
    Defines `var pipelinesbase = "js/"` (js/bootloader.js:603) and `bootpipeline`.
  -->
  <script src="js/bootloader.js"></script>

  <!--
    [Consumer] Re-point window.pipelinesbase if `js/` lives elsewhere
    (e.g. '/framework/js/') BEFORE loading appinit.js.
  -->
  <script>
    window.pipelinesbase = 'js/';
  </script>

  <!--
    [Consumer] Host bootstrap: drives bootpipeline(), STARTWORLDMAPACTOR(),
    application script loading, and root pipeline invocation.
  -->
  <script src="appinit.js"></script>
</body>
</html>
```

### 11.2 `appinit.js` — `[Consumer]` Host Bootstrap (APPINIT)

Contract source: `docs/USER-APP-GUIDE.md` §4 & §6; `js/bootloader.js` (`bootpipeline`); `js/factory/mailboxconfig.js` (`appinitmailboxconfig`); `js/actors/worldmapactor.js` (`STARTWORLDMAPACTOR`).

```js
(function () {
  // [Consumer] Mailbox timing overrides applied via appinitmailboxconfig().
  // Valid keys: expectationtimeout, pollinterval, mailboxwaittimeout,
  // scriptwitnesstimeout, storewaittimeout (js/factory/mailboxconfig.js).
  var appinitmailboxdefaults = {
    expectationtimeout: 20000,
    pollinterval: 100,
    mailboxwaittimeout: 25000,
    scriptwitnesstimeout: 5000,
    storewaittimeout: 20000
  };

  // [Consumer] Application module and root program declarations.
  var appinitbase = './';
  var frontmodules = [
    { src: 'hello-blocks.js', testname: 'helloblockstest' }
  ];
  var rootpipelinefile = 'hello-app.js';
  var rootpipelineinitname = 'initHelloApp';
  var rootpipelineprobename = 'probeHelloApp';

  function loadscript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('Failed to load script: ' + src)); };
      document.head.appendChild(s);
    });
  }

  function loadfrontmodules() {
    var chain = Promise.resolve();
    frontmodules.forEach(function (mod) {
      chain = chain.then(function () {
        return loadscript(appinitbase + mod.src).then(function () {
          if (typeof window[mod.testname] !== 'function') {
            throw new Error('FRONT module did not define: ' + mod.testname + ' (src: ' + mod.src + ')');
          }
        });
      });
    });
    return chain;
  }

  function loadrootpipeline() {
    return loadscript(appinitbase + rootpipelinefile).then(function () {
      if (typeof window[rootpipelineinitname] !== 'function') {
        throw new Error('Root pipeline program did not define: ' + rootpipelineinitname);
      }
      if (typeof window[rootpipelineprobename] !== 'function') {
        throw new Error('Root pipeline did not define: ' + rootpipelineprobename);
      }
    });
  }

  function startapp() {
    // [Consumer -> FRAMEWORK] Restore persisted state before running pipelines.
    return STARTWORLDMAPACTOR()
      .then(loadfrontmodules)
      .then(loadrootpipeline)
      .then(function () {
        // [Consumer] Invoke the root program with the APPINIT options contract.
        return window[rootpipelineinitname]({
          autorun: true,
          baseenv: { who: 'Ada', minWidth: 24 },
          frontendbase: appinitbase,
          strictrefonly: true,
          roster: true
        });
      })
      .catch(function (err) {
        console.error('[appinit] application initialization failed:', err);
      });
  }

  function boot() {
    // [Consumer] Preload mailboxconfig.js so appinitmailboxconfig exists before boot.
    loadscript(window.pipelinesbase + 'factory/mailboxconfig.js')
      .then(function () {
        if (typeof appinitmailboxconfig === 'function') {
          appinitmailboxconfig(appinitmailboxdefaults);
        }

        // [Consumer -> FRAMEWORK] Hand off to bootloader; FRAMEWORK loads all 75 rows.
        bootpipeline(function (result) {
          if (!result.ok) {
            console.error('[appinit] shared boot failed:', result.failures);
            return;
          }
          if (result.manifestdrift && result.manifestdrift.length > 0) {
            console.warn('[appinit] manifest drift:', result.manifestdrift);
          }
          if (typeof showbootloader === 'function') showbootloader();
          startapp().then(function () {
            if (typeof hidebootloader === 'function') hidebootloader();
          });
        }, { mailboxconfig: window.APPINITBOOTLOADERMAILBOXCONFIG || null });
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
```

### 11.3 `hello-blocks.js` — `[Consumer]` Front Module (Globals + `deps`)

```js
// Required witness for appinit.js `frontmodules` check:
function helloblockstest() {
  return true;
}

// Application helper exposed to `fn` blocks via `deps: ['formatGreetingBadge']`:
function formatGreetingBadge(name, timestamp) {
  return 'Hello, ' + String(name) + ' @ ' + String(timestamp);
}
```

### 11.4 `hello-app.js` — `[Consumer]` Application Pipeline

Notice that **nothing in `hello-app.js` calls FRAMEWORK internals** (`SENDINSTRUCTION`, `RENDERACTORNAMES`, `GENERATETAG`, actors, mailbox, or DOM APIs). It only constructs values using the block-compiler surface (`pipeline`, `makestage`, `makeblock`, `makepipelineelement`, `makecontract`, `append*`) and calls `run(p, opts)`.

```js
// Required probe witness for appinit.js:
function probeHelloApp() {
  return { name: 'helloWorld', ready: true };
}

// Required initializer invoked by appinit.js:
function initHelloApp(options) {
  var opts = options || {};

  // =========================================================================
  // STAGE 1: ORDINARY ORCHESTRATION (fn, writer, domquery, crypto, wait,
  //          canonical, assertion)
  // =========================================================================

  // 1a. `fn` block: pure ES5, no comments inside the body, no `this`, no `document.`/`.style`.
  //     Must return a plain non-null, non-array object.
  //     Optional output syntax puts `?` on the TYPE SPEC (`note: 'string?'`).
  var buildGreeting = makeblock('buildGreeting', 'fn', function (inputs, deps) {
    var text = deps.formatGreetingBadge(inputs.who, Date.now());
    var out = { greeting: text };
    if (inputs.who === 'Ada') {
      out.note = 'pioneer';
    }
    return out;
  }, {
    inputs: ['who'],
    deps: ['formatGreetingBadge'],
    outputs: { greeting: 'string', note: 'string?' }
  });

  // 1b. `writer` block: returns `{ html, id }`; `replace: true` replaces #approot.
  //     FRAMEWORK handles sentinel write-proof verification internally.
  //     First output (`written`) receives `{ html, id }` (declare `'object'`, not `'string'`).
  var writeHello = makeblock('writeHello', 'writer', function (inputs) {
    var html =
      '<div id="hello-card">' +
        '<h2>' + inputs.greeting + '</h2>' +
        '<p id="hello-status">Waiting for interaction...</p>' +
        '<button id="hello-btn" type="button">Ping Trigger</button>' +
      '</div>';
    return { html: html, id: 'approot' };
  }, {
    inputs: ['greeting'],
    outputs: { written: 'object' },
    targetlabel: 'approot',
    replace: true
  });

  // 1c. `domquery` block: reads rendered HTML through the declarative command surface.
  var readCard = makeblock('readCard', 'domquery', null, {
    inputs: [],
    outputs: { cardHtml: 'object' },
    command: { COMMAND: 'gethtml', properties: { id: 'hello-card' } }
  });

  // 1d. `crypto` block: requests 4 random bytes.
  var genEntropy = makeblock('genEntropy', 'crypto', null, {
    bytes: 4,
    outputs: { entropy: 'array' }
  });

  // 1e. `wait` block: non-blocking 25 ms delay.
  var shortPause = makeblock('shortPause', 'wait', null, {
    ms: 25,
    outputs: {}
  });

  // 1f. `canonical` block: converts markdown/json/html into a converged `tx-tree@1`.
  var buildCanonical = makeblock('buildCanonical', 'canonical', function (inputs) {
    return {
      values: ['# Status\n- greeted: ' + inputs.who],
      format: 'md'
    };
  }, {
    inputs: ['who'],
    outputs: { canonicalTree: 'object' }
  });

  // 1g. `assertion` block: declarative runtime contract via `makecontract(...)`.
  var helloContract = makecontract([
    {
      desc: 'greeting is non-empty string',
      input: 'greeting',
      test: function (v) { return typeof v === 'string' && v.length > 0; },
      fields: ['receivedtype', 'length']
    },
    {
      desc: 'entropy has 4 bytes',
      input: 'entropy',
      test: function (v) { return Array.isArray(v) && v.length === 4; },
      fields: ['isarray', 'length']
    }
  ]);

  var verifyHello = makeblock('verifyHello', 'assertion', null, {
    assertions: helloContract,
    outputs: { assert_ok: 'boolean', assert_table: 'array' }
  });

  var stage1 = makestage('stageMain', {});
  stage1 = appendblock(stage1, buildGreeting);
  stage1 = appendblock(stage1, writeHello);
  stage1 = appendblock(stage1, readCard);
  stage1 = appendblock(stage1, genEntropy);
  stage1 = appendblock(stage1, shortPause);
  stage1 = appendblock(stage1, buildCanonical);
  stage1 = appendblock(stage1, verifyHello);

  // =========================================================================
  // STAGE 2: NESTED PIPELINE ELEMENT (Seam B type & optional `?` validation)
  // =========================================================================

  var childEl = makepipelineelement('childSummary', function () {
    var cBlock = makeblock('computeSummary', 'fn', function (inputs) {
      return { summary: inputs.greeting + ' (bytes=' + inputs.entropy.length + ')' };
    }, {
      inputs: ['greeting', 'entropy'],
      outputs: { summary: 'string' }
    });
    var cStage = appendblock(makestage('childStage', {}), cBlock);
    return appendstage(pipeline('frontend', 'helloChild', {}), null, cStage);
  }, {
    outputs: { summary: 'string', optionalTag: 'string?' }
  });

  // =========================================================================
  // STAGE 3: LOOP STAGE
  // =========================================================================

  var incAttempt = makeblock('incAttempt', 'fn', function (inputs) {
    return { attempt: (inputs.attempt || 0) + 1 };
  }, {
    inputs: ['attempt'],
    allowundefinedinputs: true,
    outputs: { attempt: 'number' }
  });

  var loopStage = appendblock(makestage('stageLoop', {
    command: 'LOOP',
    inputs: ['attempt'],
    fn: function (control, state) {
      return (state.attempt || 0) < 2;
    }
  }), incAttempt);

  // =========================================================================
  // STAGE 4: RECOVERY STAGE (`!state.error` must return `'continue'`)
  // =========================================================================

  var maybeFlaky = makeblock('flakyStep', 'fn', function (inputs) {
    if ((inputs.flakyStepretrycount || 0) < 1) {
      throw new Error('simulated transient failure');
    }
    return { recovered: true };
  }, {
    inputs: ['flakyStepretrycount'],
    allowundefinedinputs: true,
    outputs: { recovered: 'boolean' }
  });

  var recoveryStage = appendblock(makestage('stageRecover', {
    command: 'RECOVERY',
    inputs: ['flakyStepretrycount', 'error'],
    fn: function (control, state) {
      if (!state.error) return 'continue';
      return (state.flakyStepretrycount || 0) < 2 ? 'retry' : 'abort';
    }
  }), maybeFlaky);

  // =========================================================================
  // STAGE 5: ASYNC STAGE (detached background work)
  // =========================================================================

  var bgBlock = makeblock('bgLog', 'fn', function (inputs) {
    console.log('[helloWorld async]', inputs.summary);
    return { bgDone: true };
  }, {
    inputs: ['summary'],
    outputs: { bgDone: 'boolean' }
  });

  var asyncStage = appendblock(makestage('stageAsync', {}), bgBlock);
  asyncStage.async = true;

  // =========================================================================
  // STAGES 6–8: EVENT STAGES WITH TRIGGER BLOCKS
  // =========================================================================
  // Triggered stages receive `inputs.triggerevent` on an isolated env copy.
  // Effects are expressed via `writer` / `domquery` blocks, never direct DOM calls.

  // 6. Element `click` trigger on #hello-btn
  var trgClick = makeblock('trgBtnClick', 'triggerelement', null, {
    sourceid: 'hello-btn',
    event: 'click'
  });

  var formatClick = makeblock('formatClick', 'fn', function (inputs) {
    return {
      statusHtml: 'Clicked #' + inputs.triggerevent.TARGETID +
        ' at ' + inputs.triggerevent.TIMESTAMP
    };
  }, { inputs: ['triggerevent'], outputs: { statusHtml: 'string' } });

  var writeStatus = makeblock('writeStatus', 'writer', function (inputs) {
    return { html: inputs.statusHtml, id: 'hello-status' };
  }, {
    inputs: ['statusHtml'],
    outputs: { statusWritten: 'object' },
    targetlabel: 'hello-status',
    replace: true
  });

  var onClickStage = makestage('onBtnClick', { command: 'EVENT', trigger: trgClick });
  onClickStage = appendblock(onClickStage, formatClick);
  onClickStage = appendblock(onClickStage, writeStatus);

  // 7. Element `hover` trigger (#hello-btn exists in DOM because Stage 1 rendered it)
  var trgHover = makeblock('trgBtnHover', 'triggerelement', null, {
    sourceid: 'hello-btn',
    event: 'hover'
  });

  var logHover = makeblock('logHover', 'fn', function (inputs) {
    console.log('[hover]', inputs.triggerevent.DOMEVENT, inputs.triggerevent.TARGETID);
    return { hoveredAt: inputs.triggerevent.TIMESTAMP };
  }, { inputs: ['triggerevent'], outputs: { hoveredAt: 'number' } });

  var onHoverStage = appendblock(
    makestage('onBtnHover', { command: 'EVENT', trigger: trgHover }),
    logHover
  );

  // 8. One-shot `triggertime` trigger (1500 ms; FRAMEWORK auto-removes after firing)
  var trgOnce = makeblock('trgWelcomeDelay', 'triggertime', null, {
    delay: 1500
  });

  var formatReady = makeblock('formatReady', 'fn', function (inputs) {
    return {
      readyHtml: 'Ready after ' + inputs.triggerevent.DELAY + 'ms (fire #' +
        inputs.triggerevent.FIRECOUNT + ')'
    };
  }, { inputs: ['triggerevent'], outputs: { readyHtml: 'string' } });

  var writeReady = makeblock('writeReady', 'writer', function (inputs) {
    return { html: inputs.readyHtml, id: 'hello-status' };
  }, {
    inputs: ['readyHtml'],
    outputs: { readyWritten: 'object' },
    targetlabel: 'hello-status',
    replace: true
  });

  var onTimerStage = makestage('onWelcomeTimer', { command: 'EVENT', trigger: trgOnce });
  onTimerStage = appendblock(onTimerStage, formatReady);
  onTimerStage = appendblock(onTimerStage, writeReady);

  // =========================================================================
  // ASSEMBLE AND RUN THE PIPELINE
  // =========================================================================

  var p = pipeline('frontend', 'helloWorld', {
    baseenv: opts.baseenv || { who: 'Ada' }
  });

  p = appendstage(p, null, stage1);
  p = appendstage(p, null, makestage('stageNested', {}));
  p = appendpipelineelement(p, [1], childEl);
  p = appendstage(p, null, loopStage);
  p = appendstage(p, null, recoveryStage);
  p = appendstage(p, null, asyncStage);
  p = appendstage(p, null, onClickStage);
  p = appendstage(p, null, onHoverStage);
  p = appendstage(p, null, onTimerStage);

  return run(p, opts).then(function (finalEnv) {
    // Consumer observes the resolved finalEnv and rendered DOM effects.
    console.log('[helloWorld] boot run complete:', {
      greeting: finalEnv.greeting,
      summary: finalEnv.summary,
      attempt: finalEnv.attempt,
      recovered: finalEnv.recovered,
      assert_ok: finalEnv.assert_ok
    });
    return finalEnv;
  });
}
```

### 11.5 Why Stage Order & Boundary Separation Matter Here

1. **No FRAMEWORK internals in `hello-app.js`:** Every block uses `makeblock` / `makestage` / `makepipelineelement` / `makecontract` / `append*` / `run`, and one-shot `triggertime` self-releases without calling `SENDINSTRUCTION`.
2. **Stage 1 (`writeHello`) runs before Stage 7 (`onBtnHover`):** `triggerelement` with `event: 'hover'` binds to `document.getElementById('hello-btn')` inside `RENDERACTOR` at registration time. Registering `onBtnHover` before `#hello-btn` exists rejects with `[registereventstage] Registration failed for onBtnHover: element not found: hello-btn`.
3. **Stage 2 uses `makepipelineelement` to demonstrate Seam B:** Unlike Seam A (Stage 1), Seam B runs 3-argument `mapoutputs`, enforcing `'string'` on `summary` and honoring `'string?'` on the omitted `optionalTag`.

## Embedded function encapsulation

Use an fnencapsulation block to wrap a function under a contract {name, id, type, inputs, outputs, deps}. A consumer fn block calls inputs.<name>capsule.call(...) with positional arguments in contract order. Mismatched arity is refused with the framework message [fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>.

## Style and layout feature map

Styles use rewritestyleattrs with rules or axes paths and transforms (style, stylefn, tag, attrs, wrap, unwrap, text, children, replace); selectors use id, tag or category predicate including attribute state. Palette changes use palettegenerate with a function ruleset returning a palette object. Optimizers and verifiers are optimizecontrast, optimizeharmony, verifycontrast (minratio), verifyharmony and checkfocusvisibility; legibilityaudit reports contrast profiles; layoutrectify applies layoutrules (minwidth, gap, overlap); panel creates a panel id from block id plus -panel; asciilayout requires a walled ASCII design with bracketed alnum labels matching object ids.

## Trigger vocabulary gap

Focus, blur and keydown are not members of TRIGGERELEMENTEVENTS; they remain legacy EVENT forms until the framework adds those trigger events. Element triggers are click, input, change, hover and mouseexit.
