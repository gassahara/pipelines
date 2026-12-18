# USER-APP-GUIDE — build an application on FRAMEWORK

## 0 AUDIENCE AND SCOPE

This guide is for the application designer and implementer who builds a web application on FRAMEWORK. It covers
the host page, the host bootstrap (APPINIT), the application programs, and the validators the host runs. It does
not describe framework internals; those are in the DEV documents (`docs/README.md`).

## 1 WHAT AN APP IS

An application on FRAMEWORK has three parts:

- the host page (`kitchen/frontend/index.html:18-33`) — the markup and the script order;
- the host bootstrap, APPINIT (`kitchen/frontend/appinit.js:242-277` boots; `:186-210` starts the application);
- the application programs — pipeline scripts evaluated after the framework boot that build blocks, stages and
  pipelines and call `run` (`docs/AUTHORING-COOKBOOK.md:26-29`).

FRAMEWORK itself is loaded by its bootloader from the manifest (`js/bootloader.js:1-467`, `:571-595`). Loading
`js/bootloader.js` alone leaves a page with no application: the loader defines the framework globals and runs the
boot gates, but it loads no application module and invokes no program.

## 2 THE HOST PAGE

The host page carries a mount element and exactly three script steps in this order:

```html
<div id="approot"></div>
<script src="<framework-base>/js/bootloader.js"></script>
<script>window.pipelinesbase = '<framework-base>/js/';</script>
<script src="appinit.js"></script>
```

- `#approot` is the mount element the reference page uses (`kitchen/frontend/index.html:18`); its id is the
  default `approot` that writer blocks fall back to (`docs/AUTHORING-COOKBOOK.md:133`).
- The loader script (`kitchen/frontend/index.html:31`) evaluates `js/bootloader.js`; the loader declares
  `var pipelinesbase = "js/"` (`js/bootloader.js:571`).
- The assignment line (`kitchen/frontend/index.html:32`) re-points `window.pipelinesbase` at the framework `js/`
  base before the bootstrap runs. It is not optional when the loader is served from another base: the reference
  bootstrap's comment records that both its preload and `bootpipeline` read the value at call time
  (`kitchen/frontend/appinit.js:48-51`).
- The bootstrap script (`kitchen/frontend/index.html:33`) loads `appinit.js`; the reference page also shows an
  optional boot overlay (`kitchen/frontend/index.html:13-15,18,34`) and a host API-config script block
  (`kitchen/frontend/index.html:19-25`).

## 3 THE BOOTLOADER CONTRACT

`js/bootloader.js` holds `pipelinesmanifest` (`js/bootloader.js:1-467`), an ordered array of rows. A row carries
`src` and `provides`, and optionally `requires`, `owner`, `types` and `source`
(`js/bootloader.js:2-4,115,126,283-289,444-466`). Each row is loaded as `<script src="<pipelinesbase><src>">`
(`js/bootloader.js:574-585`).

`bootpipeline(ondone, options)` (`js/bootloader.js:572-595`) loads the rows one at a time in manifest order,
advances on `onload`, records `onerror`, and applies `options.mailboxconfig` once on the first script's `onload`
through `bootloadermailboxconfig` (`js/bootloader.js:573-581`). The callback receives `{ok, failures, loaded}`
(`js/bootloader.js:550-551`). `ok` is false when any of the four gates fails: `checkexistence` (`:473-480`),
`checkregistration` (`:482-492`), `checkstateregistration` (`:494-499`), `checkrequirements` (`:501-526`); the
failures are aggregated once (`:535-552`). On success the loader logs the loaded count; on failure it logs the
serialised failures (`:587-592`).

## 4 APPINIT — THE HOST BOOTSTRAP

`appinit.js` is host-side code and is not a manifest row (see `docs/DEV-BOOTSTRAP.md:7-11`). The reference
bootstrap contains the whole contract:

- Default mailbox values: `appinitmailboxdefaults` (`kitchen/frontend/appinit.js:1-7`): `expectationtimeout: 20000`,
  `pollinterval: 100`, `mailboxwaittimeout: 25000`, `scriptwitnesstimeout: 5000`, `storewaittimeout: 20000`.
- Base derivation: `appinitbase` is the directory of the current script (`kitchen/frontend/appinit.js:21-29`).
- Boot entry: on DOM readiness (`:275-277`, `:212-240`) the bootstrap loads `factory/mailboxconfig.js` from
  `pipelinesbase` and, when `appinitmailboxconfig` exists, applies `appinitmailboxdefaults` (`:242-247`). It passes
  `options.mailboxconfig` to `bootpipeline` only when `window.APPINITBOOTLOADERMAILBOXCONFIG` is set (`:248-253`).
- Boot result: when `result.ok` it logs success, shows the overlay, waits for DOM readiness, starts the
  application, and hides the overlay when it settles; otherwise it logs `[appinit] shared boot failed:` with the
  failures (`:255-271`).
- Start sequence: `startapp` calls `STARTWORLDMAPACTOR()` first (`:186-187`), then `loadfrontmodules` (`:117-152`),
  then `loadrootpipeline` (`:154-167`), then `runrootprogram` (`:176-184`).
- Front modules: `frontmodules` is an array of `{src, testname}` entries (`:54-95`). Each `src` is loaded after the
  base (`appinitbase`) and the load fails with `FRONT module did not define: <testname> (src: <src>)` when
  `window[testname]` is not a function (`:142-146`); a top-level exception in any module accumulates into
  `[loadfrontmodules] top-level exceptions in front modules: ...` (`:118-131`).
- Root program: `rootpipelinefile`, `rootpipelineinitname` and `rootpipelineprobename` name the root program
  script and the two functions it must define (`:96-98`); `loadrootpipeline` refuses with
  `Root pipeline program did not define: <name>` or `Root pipeline did not define: <name>` when either witness is
  missing (`:157-164`).
- Program invocation: `runrootprogram` calls the initialiser with
  `{autorun: true, baseenv: {}, frontendbase: appinitbase, strictrefonly: true, roster: readinitloaderconfig().debug !== false}`
  (`:176-184`); `APPINITINITLOADER.debug === true` is what turns the roster on (`:169-174`).

## 5 THE APPLICATION PROGRAM

An application program is a script evaluated after the boot. It builds a pipeline value with
`pipeline(type, name, {baseenv: …})`, stages with `makestage(id, control)`, blocks with
`makeblock(id, type, behaviour, attrs)`, attaches blocks with `appendblock(stage, block)` and stages at the root
with `appendstage(p, null, stage)`, then calls `run(p, options)`
(`js/factory/pipelinecompilers.js:65-82,9-11,14-24,190-201,116-135`;
`js/factory/pipelineorchestration.js:539-552`; see `docs/AUTHORING-COOKBOOK.md:26-29` for the worked chain).

The root program is the function named by `rootpipelineinitname`: it receives the options object from
`runrootprogram` and does the above. Its script must also define the witness function named by
`rootpipelineprobename`.

## 6 VALIDATORS AND FAILURE MESSAGES

The host path runs these checks and reports these exact messages:

- Front-module witness: `FRONT module did not define: <testname> (src: <src>)`
  (`kitchen/frontend/appinit.js:142-146`).
- Load-time exceptions: `[loadfrontmodules] top-level exceptions in front modules: <json>` (`:118-131`).
- Root-program witnesses: `Root pipeline program did not define: <name>` and
  `Root pipeline did not define: <name>` (`:157-164`).
- Boot failure log: `[bootloader] boot failed after <n> programs: <failures>` (`js/bootloader.js:587-592`).
- Application failure log: `[appinit] application initialization failed:` (`kitchen/frontend/appinit.js:207-209`).

The framework type-system validators are exported globals (`js/bootloader.js:88-94`) and are not called by APPINIT.

## 7 API CONFIGURATION

The framework reads host API endpoints through `createapiconstants()` (`js/utils.js:79-99`). It reads
`window.__API_CONFIG__` when it is an object (`:80-82`) and each of the camelCase keys `authUrl`, `routerUrl`,
`apiBase` when it is a non-empty string; an absent key yields `''` (`:83-90`). The one call site is
`js/actors/apiactor.js:98-99`. On an empty constant APIActor refuses with `AUTH_URL_ABSENT`, `ROUTER_URL_ABSENT`
or `API_BASE_ABSENT` (`js/actors/apiactor.js:116,120,124`); a network or HTTP failure is returned as
`{ERROR: message}` (`:141-145`).

## 8 PRE-BOOT CHECKLIST

1. `#approot` exists.
2. The bootloader script is followed by the `window.pipelinesbase` assignment and then `appinit.js`.
3. Every `frontmodules` entry has a `src` that loads and a `testname` function defined.
4. The root program script defines both `rootpipelineinitname` and `rootpipelineprobename`.
5. `bootpipeline` reports `ok: true` before the root program runs.

## 9 STAGES AND TRIGGERS — USER REFERENCE

This section is the full application-author reference for stages and for the trigger block types that start an
EVENT stage. Stages are built with `makestage(id, control)`; blocks with `makeblock(id, type, behaviour, attrs)`;
stages and blocks are attached with `appendstage(p, null, stage)` and `appendblock(stage, block)`; the pipeline runs
with `run(p, options)` (`js/factory/pipelinecompilers.js:9-11,14-24,190-201,116-135`;
`js/factory/pipelineorchestration.js:539-552`).

### 9.1 The stage classes

`runstage` dispatches on `stage.control.command` (`js/factory/pipelineorchestration.js:382-417`):

| `control.command` | control keys | what the stage does |
|---|---|---|
| absent | `{}` (or any keys except the three commands) | runs its blocks in order and resolves with the env it mutated |
| `'EVENT'` | `trigger: <trigger block value>` **or** legacy `sourceid` + `event` | registers the trigger with the RENDERACTOR and resolves at once with the env unchanged; when the trigger fires, the stage's blocks run on an env copy |
| `'LOOP'` | `inputs: [names]`, `fn: function (control, state) { return boolean; }` | copies the named env inputs into `state` and repeats the stage while the predicate is truthy |
| `'RECOVERY'` | `inputs: [names]`, `fn: function (control, state) { return 'retry' | 'continue' | 'abort'; }` | runs the stage; on a failure builds an error state (`BLOCKID`, `ELEMENTID`, `PIPELINEID`, `STAGEPATH`, `KIND`, `MESSAGE`) and asks the predicate; the predicate also runs after a clean pass with `error: null` |

A plain stage with `async: true` runs detached: failures are logged and dropped (`js/factory/pipelineorchestration.js:399-414`).

```js
// plain stage
var greet = appendblock(makestage('main', {}),
  makeblock('say', 'fn', function (inputs) { return { hi: 'hello ' + inputs.who }; },
    { inputs: ['who'], outputs: { hi: 'string' } }));

// LOOP stage
var poll = appendblock(makestage('poll', {
  command: 'LOOP', inputs: ['attempt', 'done'],
  fn: function (control, state) { return state.done !== true && state.attempt < 5; }
}), checkblock);
```

### 9.2 Trigger block types

An EVENT stage is started by one of five trigger block types. A trigger is a block value built with `null`
behaviour and its attributes as the fourth argument:

```js
var trigger = makeblock('anyId', 'triggerelement', null, { sourceid: 'editor', event: 'hover' });
```

| block type | required attributes | optional (default) | legal values | when it fires |
|---|---|---|---|---|
| `triggerelement` | `sourceid`, `event` | — | `sourceid` non-empty string; `event` one of `click`, `input`, `change`, `hover`, `mouseexit` | `click`/`input`/`change`: document capture on the element with id `sourceid`; `hover`: `mouseenter` on that element; `mouseexit`: `mouseleave` on that element |
| `triggerwindow` | `event` | — | `resize`, `orientationchange`, `popstate`, `hashchange` | that window event |
| `triggerlocation` | — | — | — | `popstate` or `hashchange` on `window` (note: `history.pushState`/`replaceState` fire neither) |
| `triggerviewport` | — | `minwidthdelta` (8), `minheightdelta` (0) | finite numbers >= 0 | `resize`/`orientationchange` when the width or height changed by at least the threshold (`|Δw| >= minwidthdelta` OR `|Δh| >= minheightdelta`); the first resize only records the baseline |
| `triggertime` | `delay` | `repeat` (false) | `delay` finite number > 0; `repeat` boolean | after `delay` milliseconds; one-shot by default (record removed after firing), or every `delay` ms when `repeat: true` |

Notes for application authors:

- `triggerviewport` uses OR on the two thresholds. With the default `minheightdelta: 0`, every resize fires because
  `|Δh| >= 0` always holds; pass an explicit `minheightdelta` (for example `24`) when you want both axes gated.
- `hover`/`mouseexit` are bound directly on `document.getElementById(sourceid)`; if the element does not exist at
  registration time the registration replies with `element not found: <sourceid>` and the promise rejects with
  `[registereventstage] Registration failed for <stageid>: element not found: <sourceid>`. Click/input/change use
  document capture delegation and do not need the element to exist yet.
- `triggertime` timers are owned by RENDERACTOR (the render actor); a pipeline never owns a timer itself.
- Trigger blocks are values on `stage.control.trigger`; do not append them to `stage.elements`.
- The legacy form `{ command: 'EVENT', sourceid, event }` without `control.trigger` is still accepted and behaves as
  an element trigger; new code should use the trigger blocks.

### 9.3 Worked example — all five triggers in one pipeline

```js
// 1. element hover on #panel-heading
var trgHover = makeblock('trgHover', 'triggerelement', null, { sourceid: 'panel-heading', event: 'hover' });
var hoverStage = appendblock(makestage('onHover', { command: 'EVENT', trigger: trgHover }),
  makeblock('recordHover', 'fn', function (inputs) {
    return { hoverTarget: inputs.triggerevent.TARGETID, hoverAt: inputs.triggerevent.TIMESTAMP };
  }, { inputs: ['triggerevent'], outputs: { hoverTarget: 'string', hoverAt: 'number' } }));

// 2. window hash change
var trgWindow = makeblock('trgHash', 'triggerwindow', null, { event: 'hashchange' });
var hashStage = appendblock(makestage('onHash', { command: 'EVENT', trigger: trgWindow }),
  makeblock('recordHash', 'fn', function (inputs) {
    return { hashEvent: inputs.triggerevent.TYPE };
  }, { inputs: ['triggerevent'], outputs: { hashEvent: 'string' } }));

// 3. location change (popstate / hashchange)
var trgLoc = makeblock('trgLoc', 'triggerlocation', null, {});
var locStage = appendblock(makestage('onLoc', { command: 'EVENT', trigger: trgLoc }),
  makeblock('recordHref', 'fn', function (inputs) {
    return { currentHref: inputs.triggerevent.LOCATION.HREF };
  }, { inputs: ['triggerevent'], outputs: { currentHref: 'string' } }));

// 4. viewport resize beyond 24px on either axis
var trgView = makeblock('trgView', 'triggerviewport', null, { minwidthdelta: 24, minheightdelta: 24 });
var viewStage = appendblock(makestage('onView', { command: 'EVENT', trigger: trgView }),
  makeblock('recordView', 'fn', function (inputs) {
    return { size: inputs.triggerevent.VIEWPORT };
  }, { inputs: ['triggerevent'], outputs: { size: 'object' } }));

// 5. one-shot timer after 2000 ms, and a repeating timer every 1000 ms
var trgOnce = makeblock('trgOnce', 'triggertime', null, { delay: 2000 });
var onceStage = appendblock(makestage('onOnce', { command: 'EVENT', trigger: trgOnce }),
  makeblock('recordOnce', 'fn', function (inputs) {
    return { firedAfter: inputs.triggerevent.DELAY };
  }, { inputs: ['triggerevent'], outputs: { firedAfter: 'number' } }));

var trgTick = makeblock('trgTick', 'triggertime', null, { delay: 1000, repeat: true });
var tickStage = appendblock(makestage('onTick', { command: 'EVENT', trigger: trgTick }),
  makeblock('recordTick', 'fn', function (inputs) {
    return { tickCount: inputs.triggerevent.FIRECOUNT };
  }, { inputs: ['triggerevent'], outputs: { tickCount: 'number' } }));

var p = pipeline('frontend', 'withTriggers', { baseenv: { who: 'Ada' } });
appendstage(p, null, hoverStage);
appendstage(p, null, hashStage);
appendstage(p, null, locStage);
appendstage(p, null, viewStage);
appendstage(p, null, onceStage);
appendstage(p, null, tickStage);
appendstage(p, null, greet);          // the plain stage from section 9.1
run(p).then(function (env) { console.log(env.hi); });
```

`run(p)` registers every EVENT stage (each stage returns immediately, so the promise resolves after registration), runs
the plain stage in order, and the registered triggers fire later as DOM, window, viewport or timer events occur.

### 9.4 What the fired stage receives

Every fire delivers `EVENTTRIGGERED` to the hypervisor, which runs the stage on an env copy whose key
`triggerevent` is a shallow copy of the payload (`js/actors/hypervisoractor.js:280-304`). Read it by declaring
`inputs: ['triggerevent']` on a block in the fired stage.

| trigger | payload fields inside `inputs.triggerevent` |
|---|---|
| `triggerelement` (click/input/change) | `KIND: 'element'`, `TYPE`, `DOMEVENT`, `TARGETID`, `TIMESTAMP` |
| `triggerelement` (hover/mouseexit) | `KIND: 'element'`, `TYPE: 'hover'/'mouseexit'`, `DOMEVENT: 'mouseenter'/'mouseleave'`, `TARGETID: <sourceid>`, `TIMESTAMP` |
| `triggerwindow` | `KIND: 'window'`, `TYPE`, `TIMESTAMP` |
| `triggerlocation` | `KIND: 'location'`, `TYPE: 'popstate'/'hashchange'`, `LOCATION: { HREF }`, `TIMESTAMP` |
| `triggerviewport` | `KIND: 'viewport'`, `TYPE: 'resize'/'orientationchange'`, `VIEWPORT: { WIDTH, HEIGHT }`, `TIMESTAMP` |
| `triggertime` | `KIND: 'time'`, `TYPE: 'time'`, `DELAY`, `FIRECOUNT` (starts at 1), `TIMESTAMP` |

`TIMESTAMP` is `Date.now()` in milliseconds. The fired stage starts from a shallow copy of the env captured at
registration time plus `triggerevent`; its own writes are discarded and the original pipeline env is not mutated.
Writes made to the pipeline env before the fire are visible in the copy.

### 9.5 Registration result, release, and error messages

- Registration resolves with `{ REGISTERED: true, SOURCEID: <id or null>, EVENT, KIND, KEY }`; `SOURCEID` is `null` for
  non-element triggers.
- The record is keyed by pipeline id, stage id and the trigger block id joined with NUL characters. Registering the
  same stage/block again replaces (cancels) the previous record.
- A one-shot timer removes itself after firing. A record can be released explicitly by sending the RENDERACTOR
  message `UNREGISTERTRIGGER` with `{ PIPELINEID, STAGEID, BLOCKID }` (reply `{ RELEASED, KEY }`).
- Compile-time validation errors (thrown when the trigger block is compiled, surfaced as a rejected
  `registereventstage` promise prefixed with `[registereventstage] `):
  - `[trigger:element] sourceid must be a non-empty string`
  - `[trigger:element] event must be one of click, input, change, hover, mouseexit`
  - `[trigger:window] event must be one of resize, orientationchange, popstate, hashchange`
  - `[trigger:viewport] minwidthdelta must be a finite number >= 0`
  - `[trigger:viewport] minheightdelta must be a finite number >= 0`
  - `[trigger:time] delay must be a finite number > 0`
  - `[trigger:time] repeat must be a boolean`
- Stage-level errors: `[registereventstage] EVENT stage control.trigger must be a block value`,
  `[registereventstage] trigger block <id> produced no trigger`, `[registereventstage] EVENT stage missing
  sourceid/event` (legacy form), `[registereventstage] Registration failed for <stageid>: <error>`.
- Host validators: `validateeventstage(stage)` returns an array of these messages for a stage (`js/typesystem.js:381-403`);
  `validateblocktype(block)` accepts the five trigger block type names (`js/typesystem.js:324-327`).

Developer internals for stages and triggers are in `docs/DEV-STAGES.md`; worked block-level examples are in `docs/AUTHORING-COOKBOOK.md` §7 and §7b.

### 9.6 fnencapsulation — defining a named function as a value

`fnencapsulation` is a block type compiled by the blockcompiler. It declares `name`, `behaviour`, `inputs` (ordered array of names), `returns` (return key -> type spec), `outputs` (exactly one output key), and optional `deps`. Its single output variable holds a frozen capsule:

    makeblock('addDef', 'fnencapsulation', function (inputs) { return { sum: inputs.a + inputs.b }; }, {
      name: 'add', inputs: ['a', 'b'], returns: { sum: 'number' }, outputs: { adder: 'object' }
    })

The capsule has lowercase properties `contract` and `call`. `contract` is the JSON-safe metadata object `{ name, id, type: 'fn', inputs, outputs, deps }`; read `env.adder.contract.inputs` before invoking. `call` is the function value invoked positionally in `contract.inputs` order: `env.adder.call(2, 3)` returns a Promise of the validated return contract.

Validation errors are exact `[fnencapsulation] block "<id>" must declare name as a non-empty string`, `must have a behaviour function`, `must declare "inputs" as an array of non-empty strings`, `must declare "returns" as an object`, `must declare "outputs" as an object`, `must declare exactly one output`, `must declare "deps" as an array of non-empty strings`; the arity error is `[fnencapsulation] function "<name>" expects <n> arguments (<names>), received <m>`. CCC diagnostics carry BLOCKID/STAGETYPE `fn` and CONTINUATION on failure. The compiler and `makefncapsulecallable` are nested in `js/factory/blockcompilersblocks.js` inside `createblockcompilers`; no new global is added.

## 10 VOCABULARY EXPOSITION — valid values as JS data

FRAMEWORK exposes the valid vocabulary of vocabulary-dependent functions and block types as frozen JS data (no text to parse). Call the global `blockvocabulary(NAME)` — it returns the frozen entry for that block type or function, or `null` when the name is unknown; `blockvocabularynames()` returns the list of published names; `BLOCKVOCABULARY` is the whole frozen table. The manifest row is `factory/blockvocabulary.js` (`SYSTEM-MAP.md`).

Entries include `layoutrules` (the `rules` schema for `layoutrectify`: `keys`, `defaults`, `numbers`, `enums.overlap`, `enums.axis`, `bounds`, `rect`, `relations`, `obligation`), `layoutrectify`, `domquery` (commands with `properties`, `required`, `fields`, `idexempt`), the five trigger block types (attributes with `type`, `required`, `values`, `default`/`min`/`exclusiveMin`, plus payload fields), `animation` (motion vocabulary from `factory/motionvocabulary.js`), the container block types, `legibilityaudit`, `asciilayout` and `executionquery`.

```js
var vocab = blockvocabulary('layoutrectify');
var overlap = vocab.rules.enums.overlap.indexOf('ban') !== -1
  ? 'ban' : vocab.rules.defaults.overlap;
```

An application that builds a `rules` object, a `domquery` command, or a trigger reads the legal values from this table (typically through a module helper bound as a block `dep`) instead of copying literals, so a vocabulary change is visible to the consumer without a custom parser per block. See `AUTHORING-COOKBOOK.md` §6c for the worked example.

## HOST BOOT UPDATE — inline descriptor (C1/C2/C5 revision)

The astro host declares one inline `bootapplication({...})` call in `index.html` with `rootpipelinefile`, `rootpipelineinitname`, `rootpipelineprobename`, `frontmodules`, `apiconfig: { authurl, routerurl }`, and `label`. `appinit.js` was removed by consolidation; no `window.pipelinesbase` and no `window.__API_CONFIG__` page global remain for this host. Earlier APPINIT/window-global instructions in this guide are superseded for the astro host; framework legacy fallbacks remain only for other hosts/setup paths. Line-range citations predating C1-C5 are superseded by symbol names.
