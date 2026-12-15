# AUTHORING COOKBOOK

Every example below is built only from symbols that exist in this tree — `pipeline`, `makestage`, `makeblock`, `appendblock`, `appendstage`, `run` — and every claim carries the `file:line` that makes it true. Paths are relative to the repository root.

There are no classes and no modules. A pipeline is a plain object (`js/factory/pipelinecompilers.js:65-82`), a stage is a plain object (`js/factory/pipelinecompilers.js:9-11`), a block is a plain object (`js/factory/pipelinecompilers.js:14-24`). At run time the compiler is chosen from `block.type` (`js/factory/blockcompiler.js:140-148`).

---

## 0 FROM AN EMPTY PAGE — THE BOOT HANDSHAKE

A pipeline system starts on a host page that loads the framework loader, assigns the framework base, and then loads the host bootstrap (APPINIT) that boots the framework and starts the user's programs.

```html
<div id="approot"></div>
<script src="<framework-base>/js/bootloader.js"></script>
<script>window.pipelinesbase = '<framework-base>/js/';</script>
<script src="appinit.js"></script>
```

The loader hardcodes `pipelinesbase = "js/"` (`js/bootloader.js:571`); a host serving it from another base must assign `window.pipelinesbase` after the loader and before the bootstrap (`kitchen/frontend/index.html:31-33`; `kitchen/frontend/appinit.js:48-51`).

- The loader's `pipelinesbase` is `"js/"`; each manifest row is loaded as `<script src="js/<src>">` (`js/bootloader.js:571-576`).
- After the loader script is evaluated the bootstrap calls `bootpipeline(function (result) { … }, options)` (`js/bootloader.js:572-595`). Scripts are loaded one at a time in manifest order; an `onload` advances to the next row and an `onerror` records `{src, error}` (`js/bootloader.js:554-568,574-586`).
- The boot result is `{ok, failures, loaded}` (`js/bootloader.js:550-551`). `ok` is false when any gate failed: existence (`checkexistence`, `js/bootloader.js:473-480`), registration (`checkregistration`, `:482-492`), state registration (`checkstateregistration`, `:494-499`) or requirements (`checkrequirements`, `:510-526`); the four failure lists are concatenated once (`:535-552`) and logged in `bootpipeline` (`:588-592`).
- `options.mailboxconfig` is applied once, on the first script `onload`, through `bootloadermailboxconfig` (`js/bootloader.js:573-581`).
- The host bootstrap (APPINIT) is host-side, not a manifest row: it preloads `factory/mailboxconfig.js` and applies `appinitmailboxconfig`, calls `bootpipeline` with optional `window.APPINITBOOTLOADERMAILBOXCONFIG`, waits for DOM readiness, calls `STARTWORLDMAPACTOR`, loads the front modules with per-entry `testname` witnesses, loads the root program with `initname`/`probename` witnesses and runs it with `{autorun, baseenv, frontendbase, strictrefonly, roster}` (`kitchen/frontend/appinit.js:1-7,117-210,242-277`). The full APP/APPINIT contract is `docs/USER-APP-GUIDE.md` §4.

After `ok`, the framework exposes `STARTWORLDMAPACTOR(options)`, which restores the world-map actor's state (`js/actors/worldmapactor.js:230-247`). A program is invoked with `run(p, options)`: `options.baseenv` is the env fallback when `p.env` is unset, `options.frontendbase` is the base for a pipeline's `programs` entries, `options.roster === true` emits the initialization roster, and `options.strictrefonly` is propagated to nested pipeline elements (`js/factory/pipelineorchestration.js:131,174-178,544-545`).

A pipeline file is a script evaluated after the boot. It builds a pipeline value with `pipeline(type, name, {baseenv: …})`, stages with `makestage(id, control)`, blocks with `makeblock(id, type, behaviour, attrs)`, attaches blocks with `appendblock(stage, block)` and stages at the root with `appendstage(p, null, stage)`, then calls `run(p, options)` (`js/factory/pipelinecompilers.js:65-82,9-11,14-24,190-201,116-135`; `js/factory/pipelineorchestration.js:539-552`).
A pipeline's own `libs` and `programs` entries are loaded by `run` — libs against `pipelinesbase`, programs against `options.frontendbase` — with a `provides` witness wait (`js/factory/pipelineorchestration.js:127-138,510-516,471-485`).

No `appendblock` or `appendstage` call executes anything: both return copies, and the only walk is the one `run` performs (`js/factory/pipelinecompilers.js:116-135,190-201`; `js/factory/pipelineorchestration.js:546`).

---

## 1 THE SMALLEST PIPELINE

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

- `pipeline(type, name, options)` returns `{ type, name, libs, programs, elements, env, compileonly, pending, compilerconstants, dnaconstants, compileroptions }`; `env` is `options.baseenv` or `{}`, which is how inputs get their first values (`js/factory/pipelinecompilers.js:65-82`, `js/factory/pipelinecompilers.js:75`).
- `makestage(id, control)` returns `{ element: 'STAGE', id, control, elements: [], token }`; `control: {}` is an ordinary stage, section 7 covers the three reserved shapes (`js/factory/pipelinecompilers.js:9-11`).
- `makeblock(id, type, behaviour, attrs)` copies `attrs`, stamps `element`, `id`, `type`, `token`, and only sets `behaviour` when it is neither `null` nor `undefined` (`js/factory/pipelinecompilers.js:14-24`, `js/factory/pipelinecompilers.js:22`).
- `appendblock` and `appendstage` are pure — they return a copy, so use the return value (`js/factory/pipelinecompilers.js:190-201`).
- `appendstage(p, parentref, stage)` with three arguments is `execappend` (`js/factory/pipelinecompilers.js:131-133`); a `null` parentref attaches at the root and returns `scheduleexecution(...)`, the attached pipeline itself (`js/factory/pipelinecompilers.js:146-151`, `js/factory/pipelinecompilers.js:163`, `js/factory/pipelinecompilers.js:186-188`).
- `run(p, options)` loads `libs`/`programs`, walks the stages with `runblocks` true, resolves with the final env and stores it back on `p.env` (`js/factory/pipelineorchestration.js:539-552`). Both lists are empty here, so loading is a no-op (`js/factory/pipelineorchestration.js:127-138`).

---

## 2 AN fn BLOCK

A behaviour receives `(inputs, deps, properties)` and its return value is passed through as `result || {}` — no key filtering happens inside the compiler (`js/factory/fnblock.js:600-620`, coercion at `js/factory/fnblock.js:608`).

```js
var compose = makeblock('composeLabel', 'fn', function (inputs) {
  var label = inputs.first + ' ' + inputs.last;
  return { label: label, length: label.length };
}, { inputs: ['first', 'last'], outputs: { label: 'string', length: 'number' } });
```

- Declare the keys you return and return the keys you declare. `inputs` must be an array and `outputs` an object, or compilation fails (`js/factory/blockcompilers.js:55-64`).
- Inputs are resolved from the env before the behaviour runs; an `undefined` name throws before your code is entered (`js/factory/blockcompilers.js:19-29`).
- The keys that reach the env are the declared ones the carrier actually has: `outputkeys` are filtered to present keys, then copied into the env (`js/factory/pipelinecompilers.js:389-411`). A returned-but-undeclared key is dropped silently.
- Type vocabulary is `'string'`, `'number'`, `'boolean'`, `'object'` (non-null, non-array), `'array'`, `'any'`, and any of these with a trailing `?`; the test is `MATCHESTYPES` (`js/factory/fnblock.js:265-274`).
- The result must be object-like: a string or array carrier throws `block "<id>" declared outputs [...] but returned <kind>` (`js/factory/pipelinecompilers.js:392-401`). One exception: with exactly one declared output the bare value is wrapped as `{ <key>: value }` (`js/factory/pipelinecompilers.js:403-406`, `js/factory/blockcompilers.js:130-139`).
- The five framework ids (`yjnodekind`, `yjtagof`, `yjattrsof`, `yjtextof`, `yjsubnodes`) are registered as `fn` blocks with fixed signatures and `purity: 'pure'` (`js/frameworkblocks.js:118-131`), but with no `fn`: the registry stores `fn: null` when the spec has none (`js/frameworkblocks.js:48`) and `frameworkblockfn` returns null for them (`js/frameworkblocks.js:52-55`). They are signatures, not behaviour — you still supply the function.
- Key and type checks live in `mapoutputs` (`js/factory/fnblock.js:283-323`) and run where results become env bindings: a PIPELINE element boundary (`js/factory/pipelineorchestration.js:180-184`) and the element wrapper (`js/factory/pipelinecompilers.js:410`). The wrapper demands only keys that are present (`js/factory/pipelinecompilers.js:407-409`); at a pipeline-element boundary every declared key is demanded, and an absent one raises `missing required output "<key>" from block result` (`js/factory/fnblock.js:302`).

---

## 3 AN fn BLOCK WITH AN OPTIONAL OUTPUT

Put `?` on the type spec. This block always returns `note`, and `pane` only sometimes:

```js
var maybePane = makeblock('maybePane', 'fn', function (inputs) {
  var out = { note: 'checked ' + inputs.target };
  if (inputs.wantpane === true) {
    out.pane = { id: inputs.target };
  }
  return out;
}, { inputs: ['target', 'wantpane'],
     outputs: { note: 'string', 'pane?': 'object' } });
```

- `MATCHESTYPES` strips the `?` to get the expected type and returns `true` for `undefined` or `null` when the marker is present; without the marker a `null` value fails the check (`js/factory/fnblock.js:267-269`).
- `mapoutputs` skips an absent key only when its spec matches `undefined` — with `MATCHESTYPES` that means only when the spec ends in `?` (`js/factory/fnblock.js:298-303`). When the key is present it must match the base type, else `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <kind>` (`js/factory/fnblock.js:304-317`).
- **Plainly: `pane` may be absent only because the spec is `'pane?'`.** Write `pane: 'object'` and return just `note`, and a pipeline-element boundary raises `missing required output "pane" from block result` (`js/factory/fnblock.js:302`).
- An absent optional key is not bound at all — it never enters `Object.keys(mapped)` (`js/factory/pipelinecompilers.js:410-411`). A downstream block listing `pane` in `inputs` then fails with `[BLOCK_INPUT_UNDEFINED]` (`js/factory/fnblock.js:340-341`) unless it sets `allowundefinedinputs: true` (`js/factory/blockcompilers.js:19-25`) or guards the value. The `?` is a promise about this block only; every consumer still has to cope with the hole.

---

## 2b BLOCKS AND THEIR RELATIONSHIPS

```
block A (outputs: {k: 'string'}) ──► env['k'] ──► block B (inputs: ['k'])
```

- **The env is the only channel.** No value passes from one block to another except as an env key (`docs/DESIGN-PHILOSOPHY.md:141-165`). Each block writes its declared, present outputs into the exec env (`js/factory/pipelinecompilers.js:407-411`); a consumer reads each declared input out of the env through `compilepathaccessor(name)(env)` (`js/factory/pipelinecompilers.js:277-287`).
- **An input is a promise.** A declared input must be produced by an earlier block of the same run, because the stage walk is sequential (`js/factory/pipelineorchestration.js:418-465`). An input that resolves to `undefined` throws `[BLOCK_INPUT_UNDEFINED]` before the body runs unless `allowundefinedinputs: true` (`docs/AUTHORING-COOKBOOK.md:46,263`).
- **`deps` are globals, not values.** Each name is resolved against `window`/`globalThis` at apply time and a miss refuses the block (`docs/DEV-DECLARATION.md:270-271`; `docs/AUTHORING-COOKBOOK.md:197-201`).
- **Two output seams.** Seam A — the block element wrapper — keeps only declared keys present on the carrier, then projects them (`js/factory/pipelinecompilers.js:407-411`). Seam B — the `PIPELINE` element — passes every declared key and writes the mapped values into the parent env (`js/factory/pipelineorchestration.js:181-184`); a missing required output throws there (`docs/COMPILER-PIPELINE.md:123-128`).
- **A nested `PIPELINE` element** takes `childstate` as a zero-argument function, copies parent env keys into the child only where the child has not set them, and writes its declared outputs into the parent (`js/factory/pipelineorchestration.js:143-147,159-164,181-184`).

---

## 4 A WRITER BLOCK

A writer returns `{ html, id }`. That is the whole contract:

```js
var write = makeblock('writeGreeting', 'writer', function (inputs) {
  return { html: '<p class="greet">' + inputs.greeting + '</p>', id: 'app' };
}, { inputs: ['greeting'], outputs: { written: 'object' }, targetlabel: 'app' });

run(appendstage(
  pipeline('frontend', 'hello', { baseenv: { greeting: 'hello Ada' } }),
  null, appendblock(makestage('render', {}), write)
)).then(function (env) { console.log(env.app); });   // the dom ref
```

The compiler, in order (`js/factory/blockcompilersblocks.js:33-124`):

1. Requires `html` and `id`, else `[WRITER] Block "<id>" returned invalid result` (`js/factory/blockcompilersblocks.js:43-46`).
2. Resolves the target as `result.id`, then `merged.targetlabel`, then `env.approot`; none of the three gives `[WRITER] missing targetlabel/approot` (`js/factory/blockcompilersblocks.js:47-48`).
3. Adds a hidden sentinel `<span data-writer-proof-id="<id>">` (`js/factory/blockcompilersblocks.js:50-52`) and sends `{ ID, MARKUP, APPEND: !merged.replace, SENTINEL }` to the RENDERACTOR (`js/factory/blockcompilersblocks.js:76-86`).
4. Re-reads `document.getElementById(target)` and looks for its own sentinel; if the sentinel is not in the page the success is not believed: `[WRITER-WRITE-PROOF-FAILED] writer "<id>" reported success but the sentinel was not found in #<target>` (`js/factory/blockcompilersblocks.js:98-110`).
5. Binds `env[<first declared output key>] = result` and `env[target] = domref` (`js/factory/blockcompilersblocks.js:112-118`) — so the first output is the writer's own `{ html, id }` object, not a string; do not declare it `'string'`.

`replace` decides `APPEND` (`js/factory/blockcompilersblocks.js:79`): omit it and every run appends.

---

## 5 A DOMQUERY BLOCK

A domquery block carries a command instead of a behaviour, so the behaviour argument is `null` and `command` goes in `attrs`:

```js
var readHtml = makeblock('readAppHtml', 'domquery', null, {
  inputs: [], outputs: { reply: 'any' },
  command: { COMMAND: 'gethtml', properties: { id: 'app' } }
});
```

- `COMMAND` selects the render-actor message through a switch; an unknown name throws `[DOMQUERY] unknown COMMAND: <cmd>` (`js/factory/blockcompilersblocks.js:261-303`), a missing one `[DOMQUERY] requires COMMAND` (`js/factory/blockcompilersblocks.js:213-214`).
- `command.properties` must be an object and `COMMAND` a registered command. The type system has that check — `validatedomqueryblock` calls `VALIDATEDOMQUERYCOMMAND(cmd, props)` and prefixes failures with `DOMQUERY: block "<id>"` (`js/typesystem.js:338-351`); the validator demands `COMMAND`, membership in the command registry, `properties.id` unless the command is id-exempt, and each setter's required string properties (`js/actors/renderactorprimitives.js:48-78`). It is defined and exported (`js/bootloader.js:92-93`), but nothing in this tree calls it before a run — the errors you meet first are the compiler's own, below.
- A string property that looks like a path, or equals a declared input name, is resolved against the env before sending (`js/factory/blockcompilersblocks.js:217-256`); a literal that happens to look like a path is looked up instead.
- One round trip: the compiler builds `outbound` (ID, VALUE, CLASSNAME, RULES, OPTIONS, …) (`js/factory/blockcompilersblocks.js:305-335`) and calls `sendandawait('RENDERACTOR', msgtype, outbound, mailboxresolve('mailboxwaittimeout'), RNAMES.DOMRESULT)` (`js/factory/blockcompilersblocks.js:337`). A reply carrying `ERROR` becomes `[DOMQUERY] <cmd> failed for id "<id>": <error>` (`js/factory/blockcompilersblocks.js:355-359`); a reply that is the render actor's whole env slice is rejected as `[RESPONSE-SHAPE-VIOLATION] DOMQUERY <cmd> received the RENDERACTOR env slice ...` (`js/factory/blockcompilersblocks.js:339-354`).
- The reply is wrapped by `wrapblockresult` (`js/factory/blockcompilersblocks.js:371-374`, `js/factory/blockcompilers.js:130-139`), so a single declared output receives the **entire reply** — hence `'reply': 'any'` above rather than a guessed type. The one command that unwraps a field is `palettegenerate`, which returns `r.PALETTE` (`js/factory/blockcompilersblocks.js:371-373`).

---

## 6 A CONSTRUCTION BLOCK

Construction blocks (`panelcontainer`, `panecontainer`, `modalpanel`, `modalform`) have no behaviour: `makeblock` omits the key when you pass `null` (`js/factory/pipelinecompilers.js:22`) and the compiler never asks for it — it binds the render actor's reply into an object graph instead (`js/factory/blockcompilerscontainers.js:153-179`).

```js
var pane = makeblock('buildMain', 'panecontainer', null, {
  command: { properties: { objectname: 'mainpane', spec: 'panespec', panel: 'host' } },
  outputs: { mainpane: 'object', paneid: 'string', paneelement: 'any',
             paneobject: 'object', panelayout: 'object', panesettle: 'any',
             panelid: 'any', panecontext: 'any', panecontent: 'any' }
});
```

- `objectname` is mandatory **and must be a declared output key**: `[PANEL] block "<id>" must declare objectname as a non-empty string` (`js/factory/blockcompilerscontainers.js:77-83`) and `[PANEL] block "<id>" declares objectname "<name>" but its outputs do not` (`js/factory/blockcompilerscontainers.js:84-89`). It must also be unused in the env: `[PANEL] objectname "<name>" already bound in this pipeline` (`js/factory/blockcompilerscontainers.js:90-94`).
- `command.properties` is renamed into the payload through a fixed map — `spec`, `shape`, `height`, `viewport`, `transformers`, `relayout`→`OPTIONS`, `panel`, `sibling`, `open`, `closeon`, `backdrop`, `parent`, `columns`, `span`, `paneid`, `distribute`, `gap`, `reserve` (`js/factory/blockcompilerscontainers.js:24-47`).
- The declared key set is the compiler's, not yours: `<objectname>`, `<kind>id`, `<kind>element`, `<kind>object`, `<kind>layout`, `<kind>settle` (`js/factory/blockcompilerscontainers.js:135-142`), plus `panelid`, `panelayout`, `panecontext`, `panecontent` for a pane (`js/factory/blockcompilerscontainers.js:143-148`). Declare those names or the values land in the env unreferenced.
- `<kind>settle` is `null` when the object has no `settleNow`, otherwise the settle result (`js/factory/blockcompilerscontainers.js:160-170`) — which is why `panesettle` and `paneelement` are declared `'any'` instead of a guessed type.

---

## 7 STAGES: ORCHESTRATION, EVENT, LOOP, RECOVERY

`runstage` picks the class from `stage.control.command` and nothing else (`js/factory/pipelineorchestration.js:360-362`):

```js
if (kind === 'EVENT')     return registereventstage(...);
if (kind === 'LOOP')      return runloop(...);
if (kind === 'RECOVERY')  return runrecovery(...);
if (stage.async === true) { /* fire and forget */ }
return orchestratestage(...);
```

The dispatch sites are `js/factory/pipelineorchestration.js:364-367` (EVENT), `js/factory/pipelineorchestration.js:369-371` (LOOP), `js/factory/pipelineorchestration.js:373-375` (RECOVERY), `js/factory/pipelineorchestration.js:377-392` (`async: true`, logged and dropped on failure) and `js/factory/pipelineorchestration.js:394` (everything else).

**Ordinary orchestration.** No `control.command`: elements run in order, each block compiled and awaited, and the stage resolves with the env it mutated (`js/factory/pipelineorchestration.js:418-465`). This is the stage in sections 1, 4 and 5: `appendblock(makestage('plain', {}), greet)`.

**EVENT.**

```js
// preferred: trigger as a block value, on control.trigger
var hoverTrigger = makeblock('trgHover', 'triggerelement', null, { sourceid: 'editor', event: 'hover' });

var onSave = appendblock(
  makestage('onSave', { command: 'EVENT', trigger: hoverTrigger }),
  auditblock);   // any existing block; this one takes inputs: ['triggerevent']

// legacy form, still accepted: sourceid + event on control
var legacyClick = appendblock(
  makestage('onClick', { command: 'EVENT', sourceid: 'editor', event: 'click' }),
  auditblock);
```

The stage does not run its blocks in-line. It compiles `control.trigger` with `compileblock` when present, or
builds the legacy element descriptor from `sourceid`/`event`, then sends `REGISTEREVENTLISTENER` to the RENDERACTOR
with `{ PIPELINEID, STAGEID, STAGEPATH, SOURCEID, EVENT, TRIGGER, CONTROL, ELEMENTS, STAGE, ENV, BRIEFCASE, OPTIONS }`
and resolves at once with the env unchanged (`js/factory/pipelineorchestration.js:193-247,386-389`). A missing
legacy id is refused with `[registereventstage] EVENT stage missing sourceid/event`; a non-block `control.trigger`
with `[registereventstage] EVENT stage control.trigger must be a block value`.

**LOOP.**

```js
var poll = appendblock(makestage('poll', {
  command: 'LOOP',
  inputs: ['attempt', 'done'],
  fn: function (control, state) { return state.done !== true && state.attempt < 5; }
}), checkblock);
```

- `runloop` copies the named inputs into `state`, calls `control.fn(control, state)` with two arguments, and on a falsy answer resolves with the env untouched; otherwise it orchestrates the stage once and recurses (`js/factory/pipelineorchestration.js:397-409`). `loopcount` is carried in the recursion but never passed to the predicate and never read (`js/factory/pipelineorchestration.js:397,402`); the predicate is the only stop condition.

**RECOVERY.**

```js
var recover = appendblock(makestage('recover', {
  command: 'RECOVERY',
  inputs: ['attempt', 'error'],
  fn: function (control, state) { return state.attempt < 3 ? 'retry' : 'continue'; }
}), flakyblock);
```

The stage runs its elements; on the first failure it builds `{ BLOCKID, ELEMENTID, PIPELINEID, STAGEPATH, KIND, MESSAGE }` (`js/factory/pipelineorchestration.js:233-243`), binds `error` to that and the other listed inputs from the env, and calls the predicate with `(control, state)` (`js/factory/pipelineorchestration.js:266-279`, `js/factory/pipelineorchestration.js:318-325`). The predicate also runs once after a clean pass, with `error` null (`js/factory/pipelineorchestration.js:347-349`), so it must answer `'continue'` (or `'abort'`) in that case — `'retry'` there loops forever. `'retry'` re-runs the whole stage (`js/factory/pipelineorchestration.js:326-333`), `'continue'` resolves with the env (`js/factory/pipelineorchestration.js:334-338`), and anything else — including a throwing predicate, which is caught (`js/factory/pipelineorchestration.js:322-325`) — rejects with the failure message (`js/factory/pipelineorchestration.js:340-344`). Each failure also bumps `env[<blockid> + 'retrycount']` before the predicate runs (`js/factory/pipelineorchestration.js:351-355`).

---

## 7b TRIGGERS

**Stage triggers.** `runstage` selects the runner from `(stage.control && stage.control.command) || null` and, for
the default class, from `stage.async === true` (`js/factory/pipelineorchestration.js:382-417`): `EVENT` registers;
`LOOP` tests its predicate at each pass; `RECOVERY` catches a failing element; any other value is the ordinary walk;
`stage.async === true` runs detached and only logs a failure.

**The five trigger block types.** A trigger is a block value whose `type` is one of `triggerelement`,
`triggerwindow`, `triggerlocation`, `triggerviewport`, `triggertime` (compilers in
`js/factory/blockcompilerstriggers.js`, manifest row `js/bootloader.js:336-343`). Build it with
`makeblock(id, type, null, attrs)` (no behaviour) and put it on `stage.control.trigger` of an `EVENT` stage.

| block type | attrs | legal values / defaults | fires on |
|---|---|---|---|
| `triggerelement` | `sourceid`, `event` (required) | `sourceid` non-empty string; `event` one of `click`, `input`, `change`, `hover`, `mouseexit` | document capture for click/input/change on matching target id; element-bound `mouseenter`/`mouseleave` for hover/mouseexit |
| `triggerwindow` | `event` (required) | `resize`, `orientationchange`, `popstate`, `hashchange` | that window event |
| `triggerlocation` | none | — | `popstate`, `hashchange` (`history.pushState`/`replaceState` fire neither) |
| `triggerviewport` | `minwidthdelta`, `minheightdelta` (optional) | finite >= 0; defaults 8 and 0 | `resize`/`orientationchange` when `|Δw| >= minwidthdelta` OR `|Δh| >= minheightdelta` (first event only seeds the baseline) |
| `triggertime` | `delay` (required), `repeat` (optional) | `delay` finite > 0; `repeat` boolean default false | `setTimeout` timer owned by RENDERACTOR: one-shot by default, repeats at the same delay when `repeat: true` |

Example — element hover, reading the payload in the fired stage:

```js
var trg = makeblock('trgEditorHover', 'triggerelement', null, { sourceid: 'editor', event: 'hover' });

var showHover = makeblock('showHover', 'fn', function (inputs) {
  return { hovered: inputs.triggerevent.TARGETID, at: inputs.triggerevent.TIMESTAMP };
}, { inputs: ['triggerevent'], outputs: { hovered: 'string', at: 'number' } });

var onHover = appendblock(makestage('onHover', { command: 'EVENT', trigger: trg }), showHover);
```

Example — time trigger, repeating every 500 ms:

```js
var tick = makeblock('trgTick', 'triggertime', null, { delay: 500, repeat: true });
var logTick = makeblock('logTick', 'fn', function (inputs) {
  return { ticks: inputs.triggerevent.FIRECOUNT };
}, { inputs: ['triggerevent'], outputs: { ticks: 'number' } });
var onTick = appendblock(makestage('onTick', { command: 'EVENT', trigger: tick }), logTick);
```

Example — viewport with an explicit threshold (readers `SUDETECTVIEWPORTWIDTH`/`SUDETECTVIEWPORTHEIGHT`):

```js
var trgResize = makeblock('trgWide', 'triggerviewport', null, { minwidthdelta: 24, minheightdelta: 24 });
var onResize = appendblock(makestage('onResize', { command: 'EVENT', trigger: trgResize }),
  makeblock('noteSize', 'fn', function (inputs) {
    return { lastSize: inputs.triggerevent.VIEWPORT };
  }, { inputs: ['triggerevent'], outputs: { lastSize: 'object' } }));
```

Note the threshold test is an OR: with the default `minheightdelta: 0` every resize qualifies (`|Δh| >= 0`); give
`minheightdelta` an explicit value when you want height gated too.

Example — location and window triggers:

```js
var trgLoc = makeblock('trgLoc', 'triggerlocation', null, {});
var trgHash = makeblock('trgHash', 'triggerwindow', null, { event: 'hashchange' });

var onNavigate = appendblock(makestage('onNavigate', { command: 'EVENT', trigger: trgLoc }),
  makeblock('noteHref', 'fn', function (inputs) {
    return { href: inputs.triggerevent.LOCATION.HREF, type: inputs.triggerevent.TYPE };
  }, { inputs: ['triggerevent'], outputs: { href: 'string', type: 'string' } }));
```

**Payload delivered to the fired stage.** Every fire sends `EVENTTRIGGERED` to `HYPERVISORACTOR`; the fired walk
runs on an env copy with the key `triggerevent` set to a shallow copy of `EVENTPAYLOAD`
(`js/actors/hypervisoractor.js:280-304`). The common fields are `KIND`, `TYPE`, `TIMESTAMP`; per kind,
`triggerelement` adds `DOMEVENT`, `TARGETID`; `triggerlocation` adds `LOCATION: { HREF }`; `triggerviewport` adds
`VIEWPORT: { WIDTH, HEIGHT }`; `triggertime` adds `DELAY`, `FIRECOUNT` (from 1). The fired stage's own writes are
discarded; writes made to the pipeline env before the fire are visible in the copy.

**Legacy DOM-event form.** `{ command: 'EVENT', sourceid, event }` without `control.trigger` stays accepted as an
element trigger with the same listener semantics; see §7.

**Release.** Each registration returns `{ REGISTERED, SOURCEID, EVENT, KIND, KEY }`; the record is keyed
`PIPELINEID`, `STAGEID`, `BLOCKID` joined by NUL. A second registration with the same stage/block cancels the
previous record, a one-shot timer removes itself, and the RENDERACTOR command `UNREGISTERTRIGGER` with
`{ PIPELINEID, STAGEID, BLOCKID }` cancels and removes the record, replying `{ RELEASED, KEY }`
(`js/actors/renderactorhandlerio.js:331-351`).

**Failure messages you can meet.**

- `[trigger:element] sourceid must be a non-empty string`
- `[trigger:element] event must be one of click, input, change, hover, mouseexit`
- `[trigger:window] event must be one of resize, orientationchange, popstate, hashchange`
- `[trigger:viewport] minwidthdelta must be a finite number >= 0` / `minheightdelta must be a finite number >= 0`
- `[trigger:time] delay must be a finite number > 0` / `repeat must be a boolean`
- `[registereventstage] EVENT stage control.trigger must be a block value`
- `[registereventstage] trigger block <id> produced no trigger`
- `[registereventstage] EVENT stage missing sourceid/event` (legacy form)
- `[registereventstage] Registration failed for <stageid>: element not found: <sourceid>`

**Layout triggers (separate mechanism).** `RENDERRELAYOUTAFTER` is registered as a RENDERACTOR after-hook
(`js/actors/renderactor.js:116-117`) and schedules a pass when the message type is in `RELAYOUTTRIGGERTYPES`
(`js/actors/renderactorrelayout.js:4-14,560-577`), skipping while `document.readyState === 'loading'` (`:567`).
`RENDERRELAYOUTWATCH` binds `resize` and `orientationchange` on `window` with an 8px width threshold (`:579-593`).
Scheduling is single-flight (`:541-556`).

**Actor extension registries.** `REGISTERACTORAFTERHOOK`, `GETACTORAFTERHOOKS` and `DISPATCHAFTERHOOKS` are defined
at `js/actors/actorcore.js:51-84`; `CREATETRIGGERREGISTRY`, `REGISTERTRIGGER`, `UNREGISTERTRIGGER`, `GETTRIGGERMAP`
and `REVALIDATEALL` at `js/actors/actorcore.js:240-284`. The call site of `DISPATCHAFTERHOOKS` is not documented
here.

---

## 8 THE ENV, AND WHAT A BLOCK MAY READ

`buildblockproperties` decides exactly what a block sees (`js/factory/blockcompilers.js:9-77`):

- **inputs** — each name in `block.inputs`, resolved from the env with `compilepathaccessor(name)(env)` into `properties.inputs` (`js/factory/blockcompilers.js:27-31`), after the undefined check (`js/factory/blockcompilers.js:19-25`). An input is a value the pipeline carries.
- **deps** — each name in `block.deps`, resolved from `window`/`globalThis` as a script global; a name that is not a global aborts with `[buildblockproperties] Missing dependencies for block "<id>": <names>` (`js/factory/blockcompilers.js:34-53`). A dep already exists on the page; an input was produced by some stage.
- **properties** — every other key of the block object except `fn` and `behaviour`, merged over the inherited object (`js/factory/blockcompilers.js:1-7`, `js/factory/blockcompilers.js:16`), plus `inputs`, `outputs` and the resolved `deps` (`js/factory/blockcompilers.js:31-32`, `js/factory/blockcompilers.js:49`). That is how a behaviour reads its own `id`, `replace`, `timeout` or any attribute you added.

Behaviours are called with one of four shapes, and which one you get is decided by the block type, not by you:

- **`fn`, `writer`, `canonical`** — `fn(inputs, deps, properties)`: the declared inputs, the resolved globals, and the
  whole property bag (`js/factory/fnblock.js:608`; `js/factory/blockcompilersblocks.js:40-43`, `:132-135`).
- **`io`** — `io(inputs, e)`: the declared inputs as one object, and the error continuation the call stack hands the
  body (`js/factory/blockcompilersblocks.js:201-204`). There is no `deps` argument and no `properties` argument; a
  third parameter receives nothing.
- **`captureerror`** — your function is the element: it is wrapped directly, with no property bag built
  (`js/factory/blockcompilersblocks.js:436`).
- **`theory`, `assertion`** — no user function is called at all: their work is a command interpreter and a contract
  table (`js/factory/blockcompilersblocks.js:439-584`, `:586-625`).

An `fn` block may not touch the DOM: the analyzer rejects `document.` and style access with `[KLEISLI VIOLATION] fn block accesses DOM directly` (`js/factory/fnblock.js:573-576`).

Each block is dispatched with the pipeline env as its descriptor's `ENV` (`js/factory/pipelinecompilers.js:327-337`) and only declared, present outputs are copied back (`js/factory/pipelinecompilers.js:407-411`). Stage blocks are compiled with an empty inherited object (`js/factory/pipelineorchestration.js:443` → `js/factory/pipelineorchestration.js:117-118`), and `run` writes the final env back onto the pipeline, so a second `run` of the same value starts from the first run's leftovers (`js/factory/pipelineorchestration.js:546-550`).

An **EVENT** stage's registration carries the live env reference (`js/factory/pipelineorchestration.js:207`). At firing time the hypervisor takes a shallow copy of that env's current keys into `ISOLATEDENV` and walks the stage on the copy (`js/actors/hypervisoractor.js:286-295`); the result becomes the actor's next state and is not merged into the pipeline env (`js/actors/actorcore.js:129-148,180-184`). So writes made to the pipeline env before firing are visible to the fired read, and the fired run's own writes are discarded.

---

## 9 FAILURE MODES AND WHAT THEY LOOK LIKE

Every message is quoted from the line that raises it.

**Structure**
- `[compileblock] Unknown block type: <type>` — no compiler for that type (`js/factory/blockcompiler.js:140-141`). The base table is `js/factory/blockcompiler.js:18-32`; `panelcontainer`, `panecontainer`, `modalpanel` and `modalform` are added later as extensions (`js/factory/blockcompilerscontainers.js:186-193`).
- `[appendblock] first argument must be a stage value` / `[appendblock] second argument must be a block value` — you passed something that is not a `makestage`/`makeblock` product (`js/factory/pipelinecompilers.js:190-196`).
- `[appendstage] expects 2 or 3 arguments, received <n>` (`js/factory/pipelinecompilers.js:134`).
- `[orchestratestage] unexpected element type: <element>` — a stage holds something that is neither BLOCK, PIPELINE nor STAGE (`js/factory/pipelineorchestration.js:448-450`).

**Block contracts**
- `[BLOCK_INPUT_UNDEFINED] block "<id>" has undefined inputs: <names>` (`js/factory/fnblock.js:340-341`).
- `[FN_CONTRACT] block "<id>" must declare "inputs" as an array of strings` (`js/factory/blockcompilers.js:56-58`), `[FN_CONTRACT] block "<id>" must declare "outputs" as an object` (`js/factory/blockcompilers.js:59-61`), `[FN_CONTRACT] block "<id>" must declare "deps" as an array of strings` (`js/factory/blockcompilers.js:62-64`).
- `[FN_PURITY_VIOLATION] block "<id>" has undeclared free identifiers: <names>` — the behaviour mentions something that is neither input, dep nor property (`js/factory/blockcompilers.js:66-74`).
- `[buildblockproperties] Missing dependencies for block "<id>": <names>` (`js/factory/blockcompilers.js:46-48`).

**Results**
- `missing required output "<key>" from block result` — a declared key the result does not carry (`js/factory/fnblock.js:298-303`).
- `[RESPONSE-SHAPE-VIOLATION] output "<key>" expected <spec>, observed <kind>` — present with the wrong type, kind coming from `DESCRIBEOBSERVED` (`js/factory/fnblock.js:304-317`, `js/factory/fnblock.js:276-281`).
- `block "<id>" declared outputs [<keys>] but returned <kind>` (`js/factory/pipelinecompilers.js:392-401`).

**Render-actor blocks**
- `[DOMQUERY] requires COMMAND` (`js/factory/blockcompilersblocks.js:213-214`), `[DOMQUERY] unknown COMMAND: <cmd>` (`js/factory/blockcompilersblocks.js:302`), `[DOMQUERY] <cmd> failed for id "<id>": <error>` (`js/factory/blockcompilersblocks.js:355-359`), and the type-system form `DOMQUERY: block "<id>" <error>` (`js/typesystem.js:338-351`), which is exported but not called on the compile path in this tree.
- `[WRITER] Block "<id>" returned invalid result` — no `html` or no `id` (`js/factory/blockcompilersblocks.js:43-46`).
- `[WRITER-WRITE-PROOF-FAILED] writer "<id>" reported success but the sentinel was not found in #<target>` (`js/factory/blockcompilersblocks.js:100-110`).
- `[PANEL] block "<id>" must declare objectname as a non-empty string` and `[PANEL] block "<id>" declares objectname "<name>" but its outputs do not` (`js/factory/blockcompilerscontainers.js:77-89`).

**Stages**
- `[registereventstage] EVENT stage missing sourceid/event` (`js/factory/pipelineorchestration.js:195-197`).

Errors raised while a block is built or run carry or acquire a `diagnostic` with `BLOCKID`/`ELEMENTID`, `KIND`, `PIPELINEID` and `STAGEPATH` (`js/factory/blockcompilers.js:102-116`, `js/factory/pipelinecompilers.js:415-423`) — which is what a RECOVERY stage reads back as `state.error.KIND` and `state.error.MESSAGE` (`js/factory/pipelineorchestration.js:233-243`). The builder errors above (`appendstage`, `appendblock`) are plain `Error`s with no diagnostic.

---

## 10 CHECKLIST BEFORE A BOOT

Six things that fail without an error:

1. **A misspelt `control.command`, or an event the observer does not bind.** `runstage` treats `control.command` as an opaque string and falls through to ordinary orchestration when nothing matches (`js/factory/pipelineorchestration.js:360-362`, `js/factory/pipelineorchestration.js:394`), so `'Loop'` is silently a plain stage. The observer binds only `click`, `input` and `change` (`js/actors/renderactorevents.js:93-95`), and only when the event target has an `id` (`:42-46`); an EVENT stage on any other event registers and never fires.
2. **The two-argument `appendstage`.** `appendstage(stage, child)` returns a *stage* with the child attached (`js/factory/pipelinecompilers.js:116-130`); nothing enters the pipeline. Only the three-argument form attaches to one (`js/factory/pipelinecompilers.js:131-133`).
3. **Keys you did not declare, or declared and did not return.** Only declared, present keys are copied (`js/factory/pipelinecompilers.js:407-411`), so extras evaporate and a missing key simply never appears — the failure surfaces much later as `[BLOCK_INPUT_UNDEFINED]` in a downstream block (`js/factory/fnblock.js:340-341`). See §2b.
4. **A writer without `replace: true`.** `APPEND` is `!merged.replace` (`js/factory/blockcompilersblocks.js:76-81`), so markup is appended on every run and duplicates pile up while the sentinel proof keeps passing.
5. **A `ref:` block whose name is wrong.** `compileblock` assigns `block.behaviour` from `window[block.ref]` only when that is a function (`js/factory/blockcompiler.js:135-138`); with a typo it compiles and fails only on execution, as `fn block must have a behaviour function: <id>` (`js/factory/fnblock.js:602-603`).
6. **A host that skips the base assignment or the probe witnesses.** `pipelinesbase` stays `"js/"` until the host assigns `window.pipelinesbase` (`js/bootloader.js:571`; `kitchen/frontend/index.html:31-33`); a front module with no function named by its `testname`, or a root program missing `initname`/`probename`, is refused by APPINIT (`kitchen/frontend/appinit.js:142-146,157-164`).

Last look: declare exactly what you return (section 2), give optional outputs the `?` marker (section 3), and declare the whole construction key set (section 6).
